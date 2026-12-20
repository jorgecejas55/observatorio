/** Login de usuarios municipales. Solo servidor. */

import { compare } from 'bcryptjs'
import { esEmailSuperadmin } from '@/lib/permisos/superadmin'
import { llamarMunicipios } from './gasClient'
import type { CredencialesMunicipales, UsuarioHabilitado } from './tipos'

export interface UsuarioAutenticado extends UsuarioHabilitado {
  email: string
  nombre: string
  municipioSlug: string
}

// Solo para avisar: no puede demorar el alta de otro padrón.
const TIMEOUT_AVISO_MS = 5000

function obtenerCredenciales(email: string, timeoutMs?: number): Promise<CredencialesMunicipales | null> {
  return llamarMunicipios<CredencialesMunicipales | null>('usuarios/credenciales', { email }, timeoutMs)
}

function estaHabilitado(c: CredencialesMunicipales): boolean {
  return c.activo && !c.bloqueado && c.municipio_activo && !esEmailSuperadmin(c.email)
}

/** Valida email y contraseña y registra el intento (bloqueo a los 5). null si no puede entrar. */
export async function autenticarUsuarioMunicipal(
  email: string,
  password: string,
): Promise<UsuarioAutenticado | null> {
  const credenciales = await obtenerCredenciales(email)
  if (!credenciales?.password_hash || !estaHabilitado(credenciales)) return null

  const esValida = await compare(password, credenciales.password_hash)
  await llamarMunicipios('usuarios/registrar-login', { email, ok: esValida })
  if (!esValida) return null
  return {
    email: credenciales.email,
    nombre: credenciales.nombre,
    municipioId: credenciales.municipio_id,
    municipioSlug: credenciales.municipio_slug,
    rolMunicipal: credenciales.rol,
  }
}

/** Para refrescar la sesión: null si el usuario o su municipio ya no están habilitados. */
export async function consultarUsuarioHabilitado(email: string): Promise<UsuarioHabilitado | null> {
  const credenciales = await obtenerCredenciales(email)
  if (!credenciales || !estaHabilitado(credenciales)) return null
  return { municipioId: credenciales.municipio_id, rolMunicipal: credenciales.rol }
}

/** Aviso para las altas de Capital y RRHH. Nunca falla ni las frena. */
export async function avisoEmailMunicipal(email: string): Promise<string | undefined> {
  try {
    if (!(await obtenerCredenciales(email, TIMEOUT_AVISO_MS))) return undefined
    return 'Ese email también es usuario de un municipio: ahí entra por /m/login, con otra contraseña.'
  } catch (error) {
    console.error('[municipios] No se pudo verificar si el email es de un municipio', error)
    return undefined
  }
}
