/**
 * Una licencia (plan-rrhh.md §6). Solo admin RRHH.
 * PUT   — editar (mismo cuerpo que el alta)
 * PATCH — anular { motivo } (baja lógica; nunca se borra la fila)
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAdminRrhhApi } from '@/lib/rrhh/gates'
import { anulacionSchema, licenciaSchema } from '@/lib/rrhh/licencia-schema'
import { anularLicencia, editarLicencia } from '@/lib/rrhh/admin-service'
import { erroresPorCampo } from '@/lib/rrhh/ficha-schema'
import { leerJson, limitarRrhh, respuestaDeErrorRrhh, respuestaInvalida } from '@/lib/rrhh/api-respuestas'

type Ctx = { params: Promise<{ id: string }> }

export async function PUT(req: NextRequest, { params }: Ctx) {
  const session = await requireAdminRrhhApi()
  if (session instanceof NextResponse) return session
  const limitado = limitarRrhh(req, 30)
  if (limitado) return limitado

  const datos = licenciaSchema.safeParse(await leerJson(req))
  if (!datos.success) return respuestaInvalida(erroresPorCampo(datos.error))
  const { id } = await params
  try {
    return NextResponse.json({ data: await editarLicencia(id, datos.data, session.user!.email!) })
  } catch (error) {
    return respuestaDeErrorRrhh(error, 'licencias PUT')
  }
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const session = await requireAdminRrhhApi()
  if (session instanceof NextResponse) return session
  const limitado = limitarRrhh(req, 30)
  if (limitado) return limitado

  const datos = anulacionSchema.safeParse(await leerJson(req))
  if (!datos.success) return respuestaInvalida(erroresPorCampo(datos.error))
  const { id } = await params
  try {
    return NextResponse.json({ data: await anularLicencia(id, datos.data.motivo, session.user!.email!) })
  } catch (error) {
    return respuestaDeErrorRrhh(error, 'licencias PATCH')
  }
}
