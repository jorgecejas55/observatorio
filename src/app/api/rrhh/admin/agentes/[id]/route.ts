/**
 * Carga asistida (plan-rrhh.md §5.1): el admin guarda la ficha de un agente.
 * PUT — mismo cuerpo que "Mi ficha"; queda ddjj_modalidad = 'asistida' y ddjj_usuario = admin.
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAdminRrhhApi } from '@/lib/rrhh/gates'
import { erroresPorCampo, guardarFichaSchema } from '@/lib/rrhh/ficha-schema'
import { guardarFicha } from '@/lib/rrhh/ficha-service'
import { leerJson, limitarRrhh, respuestaDeErrorRrhh, respuestaInvalida } from '@/lib/rrhh/api-respuestas'

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminRrhhApi()
  if (session instanceof NextResponse) return session
  const limitado = limitarRrhh(req, 20)
  if (limitado) return limitado

  const datos = guardarFichaSchema.safeParse(await leerJson(req))
  if (!datos.success) return respuestaInvalida(erroresPorCampo(datos.error))

  const { id } = await params
  try {
    const data = await guardarFicha({ idAgente: id }, session.user!.email!, 'asistida', datos.data)
    return NextResponse.json({ data })
  } catch (error) {
    return respuestaDeErrorRrhh(error, 'agentes/[id] PUT', 'No se pudo guardar. Probá de nuevo en unos minutos.')
  }
}
