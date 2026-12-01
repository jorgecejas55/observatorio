/** Alta de licencias (plan-rrhh.md §6). Solo admin RRHH. Los días los calcula el servidor. */

import { NextRequest, NextResponse } from 'next/server'
import { requireAdminRrhhApi } from '@/lib/rrhh/gates'
import { licenciaSchema } from '@/lib/rrhh/licencia-schema'
import { crearLicencia } from '@/lib/rrhh/admin-service'
import { erroresPorCampo } from '@/lib/rrhh/ficha-schema'
import { leerJson, limitarRrhh, respuestaDeErrorRrhh, respuestaInvalida } from '@/lib/rrhh/api-respuestas'

export async function POST(req: NextRequest) {
  const session = await requireAdminRrhhApi()
  if (session instanceof NextResponse) return session
  const limitado = limitarRrhh(req, 30)
  if (limitado) return limitado

  const datos = licenciaSchema.safeParse(await leerJson(req))
  if (!datos.success) return respuestaInvalida(erroresPorCampo(datos.error))
  try {
    return NextResponse.json({ data: await crearLicencia(datos.data, session.user!.email!) }, { status: 201 })
  } catch (error) {
    return respuestaDeErrorRrhh(error, 'licencias POST')
  }
}
