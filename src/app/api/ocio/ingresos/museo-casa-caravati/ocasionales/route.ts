import { NextResponse } from 'next/server'
import { VisitaOcasionalSchema } from '@/lib/schemas'
import { requireSesionApi } from '@/lib/permisos'
import { normalizarVisitas } from '@/lib/museos/normalizar-visitas'

const GAS = process.env.MUSEO_CASA_CARAVATI_SCRIPT_URL ?? ''

// Helper para POST al GAS
async function gasPost(body: object) {
  if (!GAS) {
    throw new Error('MUSEO_CASA_CARAVATI_SCRIPT_URL no está configurada en .env.local')
  }

  const res = await fetch(GAS, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    throw new Error(`Error en GAS: ${res.status} ${res.statusText}`)
  }

  const text = await res.text()
  if (!text) {
    throw new Error('GAS devolvió una respuesta vacía')
  }

  try {
    return JSON.parse(text)
  } catch (err) {
    throw new Error(`GAS devolvió respuesta inválida: ${text.substring(0, 100)}`)
  }
}

// GET /api/ocio/ingresos/museo-casa-caravati/ocasionales - Obtener todas las visitas ocasionales
export async function GET() {
  const gate = await requireSesionApi()
  if (gate instanceof NextResponse) return gate

  try {
    if (!GAS) {
      return NextResponse.json({
        success: false,
        error: 'MUSEO_CASA_CARAVATI_SCRIPT_URL no está configurada. Verificá el archivo .env.local'
      }, { status: 500 })
    }

    const url = new URL(GAS)
    url.searchParams.set('action', 'getOcasionales')
    // No usar caché de Next.js para evitar desincronización con el backend (GAS maneja su propio caché)
    const res = await fetch(url.toString(), { cache: 'no-store' })
    const response = await res.json()

    // Ordenar por fecha descendente (más recientes primero)
    if (response.success && Array.isArray(response.data)) {
      response.data = normalizarVisitas(response.data)
      response.data.sort((a: any, b: any) => {
        const fechaA = a.Fecha || a.fecha_visita || ''
        const fechaB = b.Fecha || b.fecha_visita || ''
        return fechaB.localeCompare(fechaA)
      })
    }

    return NextResponse.json(response)
  } catch (err) {
    console.error('[museo-casa-caravati/ocasionales GET]', err)
    return NextResponse.json({ success: false, error: 'Error interno del servidor' }, { status: 500 })
  }
}

// POST /api/ocio/ingresos/museo-casa-caravati/ocasionales - Crear nueva visita ocasional
export async function POST(req: Request) {
  const gate = await requireSesionApi()
  if (gate instanceof NextResponse) return gate

  try {
    const body = await req.json()
    const parsed = VisitaOcasionalSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Datos inválidos' }, { status: 400 })
    }
    const data = parsed.data

    // Agregar timestamp
    const now = new Date().toISOString()
    const dataWithTimestamp = {
      ...data,
      'Marca temporal': now,
      timestamp: now,
    }

    const result = await gasPost({ action: 'createOcasional', data: dataWithTimestamp })
    return NextResponse.json(result)
  } catch (err) {
    console.error('[museo-casa-caravati/ocasionales POST]', err)
    return NextResponse.json({ success: false, error: 'Error interno del servidor' }, { status: 500 })
  }
}
