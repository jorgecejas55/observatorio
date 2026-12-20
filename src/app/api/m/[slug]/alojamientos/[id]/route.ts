/**
 * Un alojamiento del padrón (permiso `gestionar`).
 *
 * PUT   — edita los datos
 * PATCH — { activo } lo activa o inactiva (nunca se borra)
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { alojamientoSchema } from '@/lib/municipios/alojamientos'
import { MAX_ESCRITURAS_PADRON, respuestaDeErrorMunicipios } from '@/lib/municipios/api-respuestas'
import { requireMunicipioApi } from '@/lib/municipios/gates'
import { erroresPorCampo } from '@/lib/municipios/municipio-schema'
import { cambiarEstadoAlojamiento, editarAlojamiento } from '@/lib/municipios/padron-service'
import { leerJson, limitarRrhh as limitar, respuestaInvalida } from '@/lib/rrhh/api-respuestas'

type Contexto = { params: Promise<{ slug: string; id: string }> }

const estadoSchema = z.object({ activo: z.boolean() })

/** Permiso y límite de solicitudes; devuelve sobre qué alojamiento se actúa. */
async function prepararEscritura(req: NextRequest, { params }: Contexto) {
  const { slug, id } = await params
  const acceso = await requireMunicipioApi(slug, 'gestionar')
  if (acceso instanceof NextResponse) return acceso
  return limitar(req, MAX_ESCRITURAS_PADRON) ?? { municipioId: acceso.municipio.id, id, actor: acceso.user.email }
}

export async function PUT(req: NextRequest, contexto: Contexto) {
  const objetivo = await prepararEscritura(req, contexto)
  if (objetivo instanceof NextResponse) return objetivo

  const datos = alojamientoSchema.safeParse(await leerJson(req))
  if (!datos.success) return respuestaInvalida(erroresPorCampo(datos.error))
  try {
    return NextResponse.json({ data: await editarAlojamiento(objetivo, datos.data) })
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'alojamiento PUT', 'No se pudieron guardar los datos. Probá de nuevo.')
  }
}

export async function PATCH(req: NextRequest, contexto: Contexto) {
  const objetivo = await prepararEscritura(req, contexto)
  if (objetivo instanceof NextResponse) return objetivo

  const datos = estadoSchema.safeParse(await leerJson(req))
  if (!datos.success) return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
  try {
    return NextResponse.json({ data: await cambiarEstadoAlojamiento(objetivo, datos.data.activo) })
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'alojamiento PATCH')
  }
}
