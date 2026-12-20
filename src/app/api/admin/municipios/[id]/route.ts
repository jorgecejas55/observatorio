/**
 * PUT   — edita nombre, departamento, color y módulos (el slug no cambia)
 * PATCH — { activo } activa o desactiva el municipio
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireGestion } from '@/lib/permisos'
import { cambiarEstadoMunicipio, editarMunicipio } from '@/lib/municipios/admin-service'
import { respuestaDeErrorMunicipios } from '@/lib/municipios/api-respuestas'
import { edicionMunicipioSchema, erroresPorCampo } from '@/lib/municipios/municipio-schema'
import { leerJson, respuestaInvalida } from '@/lib/rrhh/api-respuestas'

type Contexto = { params: Promise<{ id: string }> }

const estadoSchema = z.object({ activo: z.boolean() })

export async function PUT(req: NextRequest, { params }: Contexto) {
  const session = await requireGestion('municipios')
  if (session instanceof NextResponse) return session

  const datos = edicionMunicipioSchema.safeParse(await leerJson(req))
  if (!datos.success) return respuestaInvalida(erroresPorCampo(datos.error))

  try {
    const { id } = await params
    return NextResponse.json({ data: await editarMunicipio(id, datos.data, session.user!.email!) })
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'PUT')
  }
}

export async function PATCH(req: NextRequest, { params }: Contexto) {
  const session = await requireGestion('municipios')
  if (session instanceof NextResponse) return session

  const datos = estadoSchema.safeParse(await leerJson(req))
  if (!datos.success) return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })

  try {
    const { id } = await params
    return NextResponse.json({ data: await cambiarEstadoMunicipio(id, datos.data.activo, session.user!.email!) })
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'PATCH')
  }
}
