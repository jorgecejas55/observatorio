/**
 * Usuarios de un municipio (permiso `administrar` en ese municipio).
 *
 * GET   — listado
 * POST  — alta { nombre, email, rol } → devuelve la contraseña UNA vez
 * PATCH — { email, accion: 'reset' | 'estado' | 'rol', ... } ('reset' devuelve la contraseña)
 */

import { NextRequest, NextResponse } from 'next/server'
import { respuestaDeErrorMunicipios } from '@/lib/municipios/api-respuestas'
import { requireMunicipioApi } from '@/lib/municipios/gates'
import { erroresPorCampo } from '@/lib/municipios/municipio-schema'
import { accionUsuarioSchema, altaUsuarioSchema, type AccionUsuario } from '@/lib/municipios/usuario-schema'
import {
  cambiarEstadoUsuario, cambiarRol, crearUsuario, listarUsuarios, resetearPassword, type Objetivo,
} from '@/lib/municipios/usuarios-service'
import { leerJson, limitarRrhh as limitar, respuestaInvalida } from '@/lib/rrhh/api-respuestas'

const MAX_ESCRITURAS_POR_MINUTO = 20

export const maxDuration = 60

type Contexto = { params: Promise<{ slug: string }> }

async function accesoAdministrador({ params }: Contexto) {
  try {
    return await requireMunicipioApi((await params).slug, 'administrar')
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'usuarios acceso')
  }
}

export async function GET(_req: NextRequest, contexto: Contexto) {
  const acceso = await accesoAdministrador(contexto)
  if (acceso instanceof NextResponse) return acceso
  try {
    return NextResponse.json({ data: await listarUsuarios(acceso.municipio.id) })
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'usuarios GET', 'No se pudieron cargar los usuarios.')
  }
}

export async function POST(req: NextRequest, contexto: Contexto) {
  const acceso = await accesoAdministrador(contexto)
  if (acceso instanceof NextResponse) return acceso
  const limitado = limitar(req, MAX_ESCRITURAS_POR_MINUTO)
  if (limitado) return limitado

  const datos = altaUsuarioSchema.safeParse(await leerJson(req))
  if (!datos.success) return respuestaInvalida(erroresPorCampo(datos.error))

  try {
    const data = await crearUsuario(acceso.municipio.id, datos.data, acceso.user.email)
    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    return respuestaDeErrorMunicipios(
      error, 'usuarios POST', 'No se pudo confirmar el alta. Actualizá el listado antes de volver a intentar.',
    )
  }
}

function aplicar(accion: AccionUsuario, objetivo: Objetivo) {
  switch (accion.accion) {
    case 'reset':
      return resetearPassword(objetivo)
    case 'estado':
      return cambiarEstadoUsuario(objetivo, accion.activo).then((usuario) => ({ usuario }))
    case 'rol':
      return cambiarRol(objetivo, accion.rol).then((usuario) => ({ usuario }))
  }
}

export async function PATCH(req: NextRequest, contexto: Contexto) {
  const acceso = await accesoAdministrador(contexto)
  if (acceso instanceof NextResponse) return acceso
  const limitado = limitar(req, MAX_ESCRITURAS_POR_MINUTO)
  if (limitado) return limitado

  const datos = accionUsuarioSchema.safeParse(await leerJson(req))
  if (!datos.success) return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })

  try {
    const objetivo = { municipioId: acceso.municipio.id, email: datos.data.email, actor: acceso.user.email }
    return NextResponse.json({ data: await aplicar(datos.data, objetivo) })
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'usuarios PATCH')
  }
}
