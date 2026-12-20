/**
 * Municipios del interior (superadmin, módulo `municipios`).
 *
 * GET  — listado
 * POST — alta: carpeta, planilla y primer admin → devuelve la contraseña UNA vez
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAcceso, requireGestion } from '@/lib/permisos'
import { crearMunicipio, listarMunicipios } from '@/lib/municipios/admin-service'
import { respuestaDeErrorMunicipios } from '@/lib/municipios/api-respuestas'
import { altaMunicipioSchema, erroresPorCampo } from '@/lib/municipios/municipio-schema'
import { leerJson, limitarRrhh as limitar, respuestaInvalida } from '@/lib/rrhh/api-respuestas'

export const maxDuration = 60

export async function GET() {
  const session = await requireAcceso('municipios')
  if (session instanceof NextResponse) return session
  try {
    return NextResponse.json({ data: await listarMunicipios() })
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'GET', 'No se pudieron cargar los municipios.')
  }
}

export async function POST(req: NextRequest) {
  const session = await requireGestion('municipios')
  if (session instanceof NextResponse) return session
  const limitado = limitar(req, 10)
  if (limitado) return limitado

  const datos = altaMunicipioSchema.safeParse(await leerJson(req))
  if (!datos.success) return respuestaInvalida(erroresPorCampo(datos.error))

  try {
    const { municipio, password } = await crearMunicipio(datos.data, session.user!.email!)
    return NextResponse.json({ data: { municipio, email: datos.data.admin_email, password } }, { status: 201 })
  } catch (error) {
    return respuestaDeErrorMunicipios(
      error,
      'POST',
      'No se pudo confirmar el alta. Volvé al listado: si figura incompleta, completala desde ahí.',
    )
  }
}
