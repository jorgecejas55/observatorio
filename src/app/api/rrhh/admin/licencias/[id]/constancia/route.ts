/**
 * Sube la constancia de una licencia (plan-rrhh.md §7). Solo admin RRHH.
 * multipart/form-data con `archivo` (imagen ya comprimida en el navegador, o PDF).
 * Se guarda en la carpeta PRIVADA de Drive del GAS; nunca hay enlace público.
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAdminRrhhApi } from '@/lib/rrhh/gates'
import { MAX_BYTES_CONSTANCIA, TIPOS_CONSTANCIA } from '@/lib/rrhh/licencia-schema'
import { subirConstancia } from '@/lib/rrhh/admin-service'
import { limitarRrhh, respuestaDeErrorRrhh } from '@/lib/rrhh/api-respuestas'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminRrhhApi()
  if (session instanceof NextResponse) return session
  const limitado = limitarRrhh(req, 20)
  if (limitado) return limitado

  const archivo = (await req.formData().catch(() => null))?.get('archivo')
  if (!(archivo instanceof File)) return NextResponse.json({ error: 'No se recibió el archivo.' }, { status: 400 })
  if (!TIPOS_CONSTANCIA.includes(archivo.type)) {
    return NextResponse.json({ error: 'Solo se aceptan imágenes (JPG, PNG, WEBP) o PDF.' }, { status: 400 })
  }
  if (archivo.size > MAX_BYTES_CONSTANCIA) {
    return NextResponse.json({ error: 'El archivo supera los 4 MB.' }, { status: 400 })
  }

  const { id } = await params
  try {
    const base64 = Buffer.from(await archivo.arrayBuffer()).toString('base64')
    const data = await subirConstancia(id, { base64, mime: archivo.type }, session.user!.email!)
    return NextResponse.json({ data })
  } catch (error) {
    return respuestaDeErrorRrhh(error, 'constancia POST', 'No se pudo subir la constancia. Probá de nuevo.')
  }
}
