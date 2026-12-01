/**
 * Panel admin de agentes (plan-rrhh.md F3). Solo admin RRHH.
 * PATCH — { idAgente, estado: 'activo' | 'baja' } (baja lógica del padrón; no borra nada)
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminRrhhApi } from '@/lib/rrhh/gates'
import { cambiarEstadoFicha } from '@/lib/rrhh/admin-service'
import { leerJson, limitarRrhh, respuestaDeErrorRrhh } from '@/lib/rrhh/api-respuestas'

const estadoSchema = z.object({ idAgente: z.string().min(1), estado: z.enum(['activo', 'baja']) })

export async function PATCH(req: NextRequest) {
  const session = await requireAdminRrhhApi()
  if (session instanceof NextResponse) return session
  const limitado = limitarRrhh(req, 20)
  if (limitado) return limitado

  const datos = estadoSchema.safeParse(await leerJson(req))
  if (!datos.success) return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
  try {
    const { idAgente, estado } = datos.data
    return NextResponse.json({ data: await cambiarEstadoFicha(idAgente, estado, session.user!.email!) })
  } catch (error) {
    return respuestaDeErrorRrhh(error, 'agentes PATCH')
  }
}
