/**
 * Quién puede hacer qué dentro de un municipio (plan-municipios.md §3.2 y §8).
 * Funciones puras: los gates (gates.ts) solo leen la sesión y aplican el resultado.
 */

import { puedeGestionar, tieneAcceso, type SessionUser } from '@/lib/permisos'
import type { Municipio, PermisoMunicipal, RolMunicipal } from './tipos'

const PERMISOS_POR_ROL: Record<RolMunicipal, PermisoMunicipal[]> = {
  admin_municipal: ['ver', 'cargar', 'gestionar', 'administrar'],
  operador: ['ver', 'cargar', 'gestionar'],
  cargador: ['cargar'],
  lector: ['ver'],
}

export function esUsuarioMunicipal(user?: SessionUser | null): boolean {
  return user?.origen === 'municipio'
}

/** Usuario del Observatorio con el módulo `municipios`. */
export function esSuperadminMunicipios(user?: SessionUser | null): boolean {
  const esDelObservatorio = !user?.origen || user.origen === 'obs'
  return esDelObservatorio && tieneAcceso(user, 'municipios')
}

/** Permisos del usuario en ese municipio; null si no puede entrar. */
export function permisosEnMunicipio(
  user: SessionUser | null | undefined,
  municipio: Pick<Municipio, 'id' | 'activo'>,
): PermisoMunicipal[] | null {
  if (!user?.email) return null
  if (esSuperadminMunicipios(user)) {
    return puedeGestionar(user) ? PERMISOS_POR_ROL.admin_municipal : PERMISOS_POR_ROL.lector
  }
  if (!esUsuarioMunicipal(user) || !municipio.activo) return null
  if (!user.municipioId || user.municipioId !== municipio.id) return null
  return (user.rolMunicipal && PERMISOS_POR_ROL[user.rolMunicipal]) ?? null
}

/** Sin `permiso`, alcanza con pertenecer al municipio. */
export function puedeEnMunicipio(
  user: SessionUser | null | undefined,
  municipio: Pick<Municipio, 'id' | 'activo'>,
  permiso?: PermisoMunicipal,
): boolean {
  const permisos = permisosEnMunicipio(user, municipio)
  return !!permisos && (!permiso || permisos.includes(permiso))
}
