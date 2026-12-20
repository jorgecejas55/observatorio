/** Gestión de usuarios de un municipio. El `municipioId` viene siempre del gate. Solo servidor. */

import { generarPasswordLegible, hashearPassword } from '@/lib/rrhh/passwords'
import { llamarMunicipios } from './gasClient'
import type { RolMunicipal, UsuarioConPassword, UsuarioMunicipal } from './tipos'
import { exigirEmailFueraDeOtrosPadrones } from './unicidad-email'
import type { AltaUsuario } from './usuario-schema'

/** Sobre quién se actúa y quién lo hace. */
export interface Objetivo {
  municipioId: string
  email: string
  actor: string
}

export function listarUsuarios(municipioId: string): Promise<UsuarioMunicipal[]> {
  return llamarMunicipios<UsuarioMunicipal[]>('usuarios/listar', { municipioId })
}

export async function crearUsuario(
  municipioId: string,
  datos: AltaUsuario,
  actor: string,
): Promise<UsuarioConPassword> {
  await exigirEmailFueraDeOtrosPadrones(datos.email)
  const password = generarPasswordLegible()
  const usuario = await llamarMunicipios<UsuarioMunicipal>('usuarios/crear', {
    ...datos,
    municipioId,
    actor,
    passwordHash: await hashearPassword(password),
  })
  return { usuario, password }
}

export async function resetearPassword(objetivo: Objetivo): Promise<UsuarioConPassword> {
  const password = generarPasswordLegible()
  const usuario = await llamarMunicipios<UsuarioMunicipal>('usuarios/reset-password', {
    ...objetivo,
    passwordHash: await hashearPassword(password),
  })
  return { usuario, password }
}

export function cambiarRol(objetivo: Objetivo, rol: RolMunicipal): Promise<UsuarioMunicipal> {
  return llamarMunicipios<UsuarioMunicipal>('usuarios/cambiar-rol', { ...objetivo, rol })
}

export function cambiarEstadoUsuario(objetivo: Objetivo, activo: boolean): Promise<UsuarioMunicipal> {
  return llamarMunicipios<UsuarioMunicipal>('usuarios/set-activo', { ...objetivo, activo })
}
