/** Gestión de municipios por el Observatorio (superadmin). Solo servidor. */

import { getUsuariosAdmin } from '@/lib/permisos/obs-admin-service'
import { generarPasswordLegible, hashearPassword } from '@/lib/rrhh/passwords'
import { llamarRrhh } from '@/lib/rrhh/gasClient'
import { llamarMunicipios } from './gasClient'
import type { AltaMunicipio, EdicionMunicipio } from './municipio-schema'
import type { Municipio } from './tipos'

// Copiar la plantilla y crear carpetas en Drive es lo más lento del módulo.
const TIMEOUT_ALTA_MS = 50000

/** El email ya pertenece a otro padrón: el login lo resolvería mal (plan §3.2). */
export class EmailEnOtroPadronError extends Error {
  constructor(readonly padron: 'Observatorio' | 'RRHH') {
    super(`El email ya existe en el padrón de ${padron}`)
    this.name = 'EmailEnOtroPadronError'
  }
}

/** Incluye usuarios inactivos: podrían reactivarse. Si un padrón no responde, lanza. */
async function exigirEmailFueraDeOtrosPadrones(email: string): Promise<void> {
  const [usuariosObs, agenteRrhh] = await Promise.all([
    getUsuariosAdmin(),
    llamarRrhh<object | null>('usuarios/credenciales', { email }),
  ])
  if (usuariosObs.some((u) => u.email.toLowerCase().trim() === email)) {
    throw new EmailEnOtroPadronError('Observatorio')
  }
  if (agenteRrhh) throw new EmailEnOtroPadronError('RRHH')
}

export function listarMunicipios(): Promise<Municipio[]> {
  return llamarMunicipios<Municipio[]>('municipios/listar')
}

export async function obtenerMunicipio(id: string): Promise<Municipio | null> {
  return (await listarMunicipios()).find((m) => m.id === id) ?? null
}

/** Crea el municipio y su primer admin. La contraseña se devuelve UNA sola vez. */
export async function crearMunicipio(
  datos: AltaMunicipio,
  actor: string,
): Promise<{ municipio: Municipio; password: string }> {
  await exigirEmailFueraDeOtrosPadrones(datos.admin_email)
  const password = generarPasswordLegible()
  const municipio = await llamarMunicipios<Municipio>(
    'municipios/crear',
    {
      ...aPayload(datos),
      slug: datos.slug,
      actor,
      admin: {
        email: datos.admin_email,
        nombre: datos.admin_nombre,
        passwordHash: await hashearPassword(password),
      },
    },
    TIMEOUT_ALTA_MS,
  )
  return { municipio, password }
}

export function editarMunicipio(id: string, datos: EdicionMunicipio, actor: string): Promise<Municipio> {
  return llamarMunicipios<Municipio>('municipios/editar', { ...aPayload(datos), id, actor })
}

export function cambiarEstadoMunicipio(id: string, activo: boolean, actor: string): Promise<Municipio> {
  return llamarMunicipios<Municipio>('municipios/set-activo', { id, activo, actor })
}

export function subirLogoMunicipio(
  id: string,
  archivo: { base64: string; mime: string },
  actor: string,
): Promise<Municipio> {
  return llamarMunicipios<Municipio>('municipios/subir-logo', { ...archivo, id, actor })
}

export function obtenerLogoMunicipio(id: string): Promise<{ base64: string; mime: string }> {
  return llamarMunicipios('municipios/logo', { id })
}

function aPayload({ nombre, departamento, color_primario, modulos }: EdicionMunicipio) {
  return { nombre, departamento, color_primario, modulos: modulos.join(',') }
}
