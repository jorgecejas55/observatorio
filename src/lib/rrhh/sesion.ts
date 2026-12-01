/**
 * Refresco del JWT de una sesión de agente RRHH (plan-rrhh.md §9.5 bis).
 *
 * Un agente nunca tiene permisos del Observatorio: rol 'lector' sin módulos,
 * así que todos los gates RBAC lo rechazan. Cada 10 min se verifica que siga
 * activo y sin bloqueo; si no, la sesión se cierra (el callback devuelve null).
 * Una falla del GAS no cierra la sesión: se reintenta en 30 s.
 */

import type { JWT } from 'next-auth/jwt'
import { PERMISOS_REINTENTO_MS, PERMISOS_TTL_MS, debeRefrescarPermisos } from '@/lib/permisos/refresco'

export async function refrescarTokenAgente(
  token: JWT,
  ahora: number,
  esInicioSesion: boolean,
  sigueHabilitado: (email: string) => Promise<boolean>,
): Promise<JWT | null> {
  if (!token.email || !debeRefrescarPermisos(token, ahora, esInicioSesion)) return token

  const base = { ...token, rol: 'lector' as const, modulos: [] }
  // Al iniciar sesión el login acaba de validar al agente: no hace falta otra llamada.
  if (esInicioSesion) return { ...base, permisosVencenEn: ahora + PERMISOS_TTL_MS }

  try {
    if (!(await sigueHabilitado(token.email))) return null
    return { ...base, permisosVencenEn: ahora + PERMISOS_TTL_MS }
  } catch (error) {
    console.error('[rrhh] No se pudo verificar el estado del agente', error)
    return { ...base, permisosVencenEn: ahora + PERMISOS_REINTENTO_MS }
  }
}
