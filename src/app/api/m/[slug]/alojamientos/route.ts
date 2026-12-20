/**
 * Padrón de alojamientos del municipio.
 *
 * GET  — listado (cualquier usuario del municipio)
 * POST — alta { id, ...datos } (permiso `cargar`). Reintentar con el mismo id no duplica.
 */

import { NextRequest, NextResponse } from 'next/server'
import { alojamientoSchema, idAlojamientoSchema } from '@/lib/municipios/alojamientos'
import { MAX_ESCRITURAS_PADRON, respuestaDeErrorMunicipios } from '@/lib/municipios/api-respuestas'
import { requireMunicipioApi } from '@/lib/municipios/gates'
import { erroresPorCampo } from '@/lib/municipios/municipio-schema'
import { crearAlojamiento, listarAlojamientos } from '@/lib/municipios/padron-service'
import { leerJson, limitarRrhh as limitar, respuestaInvalida } from '@/lib/rrhh/api-respuestas'

export const maxDuration = 60

type Contexto = { params: Promise<{ slug: string }> }

export async function GET(_req: NextRequest, { params }: Contexto) {
  const acceso = await requireMunicipioApi((await params).slug)
  if (acceso instanceof NextResponse) return acceso
  try {
    return NextResponse.json({ data: await listarAlojamientos(acceso.municipio.id) })
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'alojamientos GET', 'No se pudieron cargar los alojamientos.')
  }
}

export async function POST(req: NextRequest, { params }: Contexto) {
  const acceso = await requireMunicipioApi((await params).slug, 'cargar')
  if (acceso instanceof NextResponse) return acceso
  const limitado = limitar(req, MAX_ESCRITURAS_PADRON)
  if (limitado) return limitado

  const cuerpo = (await leerJson(req)) as { id?: unknown } | null
  const id = idAlojamientoSchema.safeParse(cuerpo?.id)
  if (!id.success) return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
  const datos = alojamientoSchema.safeParse(cuerpo)
  if (!datos.success) return respuestaInvalida(erroresPorCampo(datos.error))

  try {
    const objetivo = { municipioId: acceso.municipio.id, id: id.data, actor: acceso.user.email }
    return NextResponse.json({ data: await crearAlojamiento(objetivo, datos.data) }, { status: 201 })
  } catch (error) {
    return respuestaDeErrorMunicipios(
      error, 'alojamientos POST', 'No se pudo confirmar si se guardó. Tocá "Guardar alojamiento" de nuevo: no se va a duplicar.',
    )
  }
}
