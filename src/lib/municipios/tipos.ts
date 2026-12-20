/** Tipos del módulo Municipios. Los campos coinciden con los del GAS (gas/municipios). */

export const MODULOS_MUNICIPIO = {
  oh: 'Ocupación hotelera',
  encuesta: 'Encuesta de perfil del visitante',
} as const

export type ModuloMunicipio = keyof typeof MODULOS_MUNICIPIO

export const MODULOS_MUNICIPIO_KEYS = Object.keys(MODULOS_MUNICIPIO) as ModuloMunicipio[]

export interface Municipio {
  id: string
  slug: string
  nombre: string
  departamento: string
  color_primario: string
  modulos: ModuloMunicipio[]
  logo_file_id: string
  activo: boolean
  /** false = el alta se cortó a mitad: se reintenta con el mismo slug */
  completo: boolean
  fecha_alta: string
}

// ── Usuarios municipales ──────────────────────────────────────────────────────

export const ROLES_MUNICIPALES = {
  admin_municipal: 'Admin municipal',
  operador: 'Operador',
  cargador: 'Cargador',
  lector: 'Lector',
} as const

export type RolMunicipal = keyof typeof ROLES_MUNICIPALES

export const ROLES_MUNICIPALES_KEYS = Object.keys(ROLES_MUNICIPALES) as RolMunicipal[]

export type PermisoMunicipal = 'ver' | 'cargar' | 'gestionar' | 'administrar'

/** Fila del listado de usuarios (sin hash). */
export interface UsuarioMunicipal {
  email: string
  nombre: string
  rol: RolMunicipal
  activo: boolean
  bloqueado: boolean
  ultimo_acceso: string
  fecha_alta: string
}

export interface UsuarioConPassword {
  usuario: UsuarioMunicipal
  /** En texto plano: se muestra UNA sola vez. */
  password: string
}

/** Datos de login (solo servidor: incluye el hash). */
export interface CredencialesMunicipales {
  email: string
  nombre: string
  password_hash: string
  rol: RolMunicipal
  activo: boolean
  bloqueado: boolean
  municipio_id: string
  municipio_slug: string
  municipio_activo: boolean
}

export interface UsuarioHabilitado {
  municipioId: string
  rolMunicipal: RolMunicipal
}
