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
