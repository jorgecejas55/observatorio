/**
 * Servicio server-side del padrón de agentes RRHH (hoja Usuarios del GAS RRHH).
 * Los admins RRHH no están acá: viven en OBS_Admin con el módulo `rrhh`.
 */

import { compare } from 'bcryptjs'
import { llamarRrhh } from './gasClient'
import { generarPasswordLegible, hashearPassword } from './passwords'
import type { CredencialesAgente, UsuarioAgente } from './tipos'

export interface AgenteAutenticado {
  email: string
  idAgente: string
}

/**
 * Valida email + contraseña de un agente y registra el intento (bloqueo a los 5).
 * Devuelve null si no existe, está inactivo, bloqueado o la contraseña no coincide.
 */
export async function autenticarAgente(email: string, password: string): Promise<AgenteAutenticado | null> {
  const credenciales = await llamarRrhh<CredencialesAgente | null>('usuarios/credenciales', { email })
  if (!credenciales || !credenciales.activo || credenciales.bloqueado || !credenciales.password_hash) {
    return null
  }

  const esValida = await compare(password, credenciales.password_hash)
  await llamarRrhh('usuarios/registrar-login', { email, ok: esValida })
  return esValida ? { email: credenciales.email, idAgente: credenciales.id_agente } : null
}

/** true si el agente sigue habilitado (para refrescar la sesión). */
export async function agenteSigueHabilitado(email: string): Promise<boolean> {
  const credenciales = await llamarRrhh<CredencialesAgente | null>('usuarios/credenciales', { email })
  return !!credenciales && credenciales.activo && !credenciales.bloqueado
}

export function listarUsuariosAgentes(): Promise<UsuarioAgente[]> {
  return llamarRrhh<UsuarioAgente[]>('usuarios/listar')
}

/** Crea usuario + ficha vacía. Devuelve la contraseña en texto plano UNA sola vez. */
export async function crearUsuarioAgente(datos: {
  email: string
  apellido: string
  nombres: string
  actor: string
}): Promise<{ password: string }> {
  const password = generarPasswordLegible()
  await llamarRrhh('usuarios/crear', { ...datos, passwordHash: await hashearPassword(password) })
  return { password }
}

/** Genera contraseña nueva, desbloquea y reinicia intentos. */
export async function resetearPasswordAgente(email: string, actor: string): Promise<{ password: string }> {
  const password = generarPasswordLegible()
  await llamarRrhh('usuarios/reset-password', { email, actor, passwordHash: await hashearPassword(password) })
  return { password }
}

export async function cambiarEstadoAgente(email: string, activo: boolean, actor: string): Promise<void> {
  await llamarRrhh('usuarios/set-activo', { email, activo, actor })
}
