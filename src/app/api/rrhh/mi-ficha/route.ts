/**
 * API de "Mi ficha" (plan-rrhh.md §4 y §5). Opera SIEMPRE sobre el email de la
 * sesión: nadie puede guardar la ficha de otro por acá (la carga asistida va
 * por /api/rrhh/admin/agentes/[id]).
 *
 * PUT  — guarda la ficha completa con la DDJJ (modalidad "propia")
 * POST — { accion: 'confirmar-capacitaciones' | 'aviso-visto' }
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireSesionRrhhApi } from '@/lib/rrhh/gates'
import { erroresPorCampo, guardarFichaSchema } from '@/lib/rrhh/ficha-schema'
import { confirmarCapacitacionesSinCambios, guardarFicha, marcarAvisoAsistidaVisto } from '@/lib/rrhh/ficha-service'
import { leerJson, limitarRrhh, respuestaDeErrorRrhh, respuestaInvalida } from '@/lib/rrhh/api-respuestas'

const accionSchema = z.object({ accion: z.enum(['confirmar-capacitaciones', 'aviso-visto']) })

export async function PUT(req: NextRequest) {
  const session = await requireSesionRrhhApi()
  if (session instanceof NextResponse) return session
  const limitado = limitarRrhh(req, 10)
  if (limitado) return limitado

  const datos = guardarFichaSchema.safeParse(await leerJson(req))
  if (!datos.success) return respuestaInvalida(erroresPorCampo(datos.error))

  const email = session.user!.email!
  try {
    return NextResponse.json({ data: await guardarFicha({ email }, email, 'propia', datos.data) })
  } catch (error) {
    return respuestaDeErrorRrhh(error, 'mi-ficha PUT', 'No se pudo guardar. Probá de nuevo en unos minutos.')
  }
}

export async function POST(req: NextRequest) {
  const session = await requireSesionRrhhApi()
  if (session instanceof NextResponse) return session
  const limitado = limitarRrhh(req, 10)
  if (limitado) return limitado

  const datos = accionSchema.safeParse(await leerJson(req))
  if (!datos.success) return NextResponse.json({ error: 'Acción inválida' }, { status: 400 })

  const email = session.user!.email!
  try {
    const data = datos.data.accion === 'aviso-visto'
      ? await marcarAvisoAsistidaVisto(email)
      : await confirmarCapacitacionesSinCambios(email)
    return NextResponse.json({ data })
  } catch (error) {
    return respuestaDeErrorRrhh(error, 'mi-ficha POST')
  }
}
