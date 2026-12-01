/**
 * Gates del módulo RRHH (plan-rrhh.md §3 y §9.5 bis).
 *
 * - Admin RRHH: usuario de OBS_Admin con el módulo `rrhh` (o admin global).
 *   Un agente RRHH nunca pasa: no tiene módulos y además se chequea el origen.
 * - Sesión RRHH ("Mi ficha"): agente del padrón RRHH o admin RRHH (también tiene ficha).
 *
 * No se tocan requireSesion/requireSesionApi del resto del sistema.
 */

import { redirect } from 'next/navigation'
import { NextResponse } from 'next/server'
import type { Session } from 'next-auth'
import { auth } from '@/auth'
import { tieneAcceso, type SessionUser } from '@/lib/permisos'

const RUTA_LOGIN = '/rrhh/login'

export function esAdminRrhh(user?: SessionUser | null): boolean {
  return !!user && user.origen !== 'rrhh' && tieneAcceso(user, 'rrhh')
}

export function esAgenteRrhh(user?: SessionUser | null): boolean {
  return !!user?.email && user.origen === 'rrhh'
}

function usuarioDe(session: Session | null): SessionUser | null {
  return session?.user?.email ? (session.user as SessionUser) : null
}

export async function requireAdminRrhhPage(): Promise<Session> {
  const session = await auth()
  const user = usuarioDe(session)
  if (!user) redirect(RUTA_LOGIN)
  if (!esAdminRrhh(user)) redirect('/rrhh')
  return session as Session
}

export async function requireSesionRrhhPage(): Promise<Session> {
  const session = await auth()
  const user = usuarioDe(session)
  if (!user) redirect(RUTA_LOGIN)
  if (!esAgenteRrhh(user) && !esAdminRrhh(user)) redirect('/sin-acceso')
  return session as Session
}

/** API de "Mi ficha": agente RRHH o admin RRHH (cada uno opera solo sobre su propio email). */
export async function requireSesionRrhhApi(): Promise<Session | NextResponse> {
  const session = await auth()
  const user = usuarioDe(session)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (!esAgenteRrhh(user) && !esAdminRrhh(user)) {
    return NextResponse.json({ error: 'Acceso restringido al personal de la Secretaría' }, { status: 403 })
  }
  return session as Session
}

export async function requireAdminRrhhApi(): Promise<Session | NextResponse> {
  const session = await auth()
  const user = usuarioDe(session)
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (!esAdminRrhh(user)) {
    return NextResponse.json({ error: 'Acceso restringido a administradores de RRHH' }, { status: 403 })
  }
  return session as Session
}
