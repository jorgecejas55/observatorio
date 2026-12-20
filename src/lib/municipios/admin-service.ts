/** Gestión de municipios por el Observatorio (superadmin). Solo servidor. */

import { generarPasswordLegible, hashearPassword } from '@/lib/rrhh/passwords'
import { llamarMunicipios } from './gasClient'
import type { AltaMunicipio, EdicionMunicipio } from './municipio-schema'
import { invalidarRegistro } from './registro'
import type { Municipio } from './tipos'
import { exigirEmailFueraDeOtrosPadrones } from './unicidad-email'

// Copiar la plantilla y crear carpetas en Drive es lo más lento del módulo.
const TIMEOUT_ALTA_MS = 50000

export function listarMunicipios(): Promise<Municipio[]> {
  return llamarMunicipios<Municipio[]>('municipios/listar')
}

export async function obtenerMunicipio(id: string): Promise<Municipio | null> {
  return (await listarMunicipios()).find((m) => m.id === id) ?? null
}

/** Escritura en el registro: invalida la caché de /m, también si falla a mitad. */
async function escribir(accion: string, payload: Record<string, unknown>, timeoutMs?: number): Promise<Municipio> {
  try {
    return await llamarMunicipios<Municipio>(accion, payload, timeoutMs)
  } finally {
    invalidarRegistro()
  }
}

/** Crea el municipio y su primer admin. La contraseña se devuelve UNA sola vez. */
export async function crearMunicipio(
  datos: AltaMunicipio,
  actor: string,
): Promise<{ municipio: Municipio; password: string }> {
  await exigirEmailFueraDeOtrosPadrones(datos.admin_email)
  const password = generarPasswordLegible()
  const municipio = await escribir(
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
  return escribir('municipios/editar', { ...aPayload(datos), id, actor })
}

export function cambiarEstadoMunicipio(id: string, activo: boolean, actor: string): Promise<Municipio> {
  return escribir('municipios/set-activo', { id, activo, actor })
}

export function subirLogoMunicipio(
  id: string,
  archivo: { base64: string; mime: string },
  actor: string,
): Promise<Municipio> {
  return escribir('municipios/subir-logo', { ...archivo, id, actor })
}

export function obtenerLogoMunicipio(id: string): Promise<{ base64: string; mime: string }> {
  return llamarMunicipios('municipios/logo', { id })
}

function aPayload({ nombre, departamento, color_primario, modulos }: EdicionMunicipio) {
  return { nombre, departamento, color_primario, modulos: modulos.join(',') }
}
