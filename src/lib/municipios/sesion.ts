/**
 * Claims y refresco del JWT de un usuario municipal (plan-municipios.md §3.2).
 *
 * Nunca tiene permisos del Observatorio: rol 'lector' sin módulos, así que los
 * gates RBAC lo rechazan. Cada 10 min se verifica que sigan activos el usuario y
 * su municipio; si no, la sesión se cierra (el callback devuelve null). Una falla
 * del GAS no la cierra: se reintenta en 30 s.
 */

import type { JWT } from 'next-auth/jwt'
import { PERMISOS_REINTENTO_MS, PERMISOS_TTL_MS, debeRefrescarPermisos } from '@/lib/permisos/refresco'
import type { UsuarioHabilitado } from './tipos'

const SIN_PERMISOS_OBSERVATORIO = { origen: 'municipio' as const, rol: 'lector' as const, modulos: [] }

export async function refrescarTokenMunicipal(
  token: JWT,
  ahora: number,
  esInicioSesion: boolean,
  consultar: (email: string) => Promise<UsuarioHabilitado | null>,
): Promise<JWT | null> {
  const base = { ...token, ...SIN_PERMISOS_OBSERVATORIO }
  // Al iniciar sesión el login acaba de validar todo: no hace falta otra llamada.
  if (esInicioSesion) return { ...base, permisosVencenEn: ahora + PERMISOS_TTL_MS }
  if (!token.email || !debeRefrescarPermisos(token, ahora, false)) return base

  try {
    const usuario = await consultar(token.email)
    // Otro municipio = el email se reasignó: esta sesión ya no vale.
    if (!usuario || usuario.municipioId !== token.municipioId) return null
    return { ...base, rolMunicipal: usuario.rolMunicipal, permisosVencenEn: ahora + PERMISOS_TTL_MS }
  } catch (error) {
    console.error('[municipios] No se pudo verificar el estado del usuario', error)
    return { ...base, permisosVencenEn: ahora + PERMISOS_REINTENTO_MS }
  }
}
