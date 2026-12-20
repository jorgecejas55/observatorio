/**
 * Gates de /m/[slug] (plan-municipios.md §3.2). El municipio sale del slug de la
 * URL y SIEMPRE se compara con la sesión: cambiar el slug a mano no da acceso.
 */

import { notFound, redirect } from 'next/navigation'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import type { SessionUser } from '@/lib/permisos'
import { respuestaDeErrorMunicipios } from './api-respuestas'
import { esUsuarioMunicipal, puedeEnMunicipio } from './permisos'
import { obtenerMunicipioPorSlug } from './registro'
import type { Municipio, PermisoMunicipal } from './tipos'

const RUTA_LOGIN = '/m/login'

export interface AccesoMunicipio {
  user: SessionUser & { email: string }
  municipio: Municipio
}

async function usuarioActual(): Promise<AccesoMunicipio['user'] | null> {
  const user = (await auth())?.user as SessionUser | undefined
  return user?.email ? { ...user, email: user.email } : null
}

/** A dónde va quien no puede entrar. Evita el bucle cuando falla su propio inicio. */
function destinoSinAcceso(user: SessionUser, slug: string, permiso?: PermisoMunicipal): string {
  if (!esUsuarioMunicipal(user)) return '/sin-acceso'
  const esSuInicio = user.municipioSlug === slug && !permiso
  return esSuInicio ? `${RUTA_LOGIN}?motivo=sin-acceso` : `/m/${user.municipioSlug}/admin`
}

export async function requireMunicipioPage(slug: string, permiso?: PermisoMunicipal): Promise<AccesoMunicipio> {
  const user = await usuarioActual()
  if (!user) redirect(RUTA_LOGIN)
  const municipio = await obtenerMunicipioPorSlug(slug)
  if (municipio && puedeEnMunicipio(user, municipio, permiso)) return { user, municipio }
  if (!municipio && !esUsuarioMunicipal(user)) notFound()
  redirect(destinoSinAcceso(user, slug, permiso))
}

export async function requireMunicipioApi(
  slug: string,
  permiso?: PermisoMunicipal,
): Promise<AccesoMunicipio | NextResponse> {
  const user = await usuarioActual()
  if (!user) return NextResponse.json({ error: 'Tu sesión venció. Volvé a ingresar.' }, { status: 401 })
  let municipio: Municipio | null
  try {
    municipio = await obtenerMunicipioPorSlug(slug)
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'acceso')
  }
  // Misma respuesta si no existe o es de otro: no se confirma nada.
  if (!municipio || !puedeEnMunicipio(user, municipio, permiso)) {
    return NextResponse.json({ error: 'No tenés permiso para hacer esto en este municipio.' }, { status: 403 })
  }
  return { user, municipio }
}
