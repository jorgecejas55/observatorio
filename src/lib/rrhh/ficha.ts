/** Reglas de dominio de la ficha del agente (plan-rrhh.md §4). Funciones puras. */

import { diasEntre } from './fechas'

export const SECRETARIA = 'Secretaría de Turismo y Desarrollo Económico'

export const SITUACIONES_REVISTA = [
  'Planta Permanente', 'Becados', 'Contratados', 'Prácticas Rentadas', 'Funcionarios',
] as const

// D2: Contratados y Prácticas Rentadas no tienen categoría ni legajo.
const SITUACIONES_CON_CATEGORIA: readonly string[] = ['Planta Permanente', 'Becados', 'Funcionarios']

export const VINCULOS_REFERENTE = [
  'Padre/Madre', 'Cónyuge/Pareja', 'Hijo/a', 'Hermano/a', 'Abuelo/a', 'Amigo/a', 'Otro',
] as const

export const VINCULOS_FAMILIAR = ['Padre/Madre', 'Cónyuge', 'Hijo/a', 'Hermano/a', 'Abuelo/a'] as const

export const NIVELES_ESTUDIOS = [
  'Primario incompleto', 'Primario completo',
  'Secundario incompleto', 'Secundario completo',
  'Terciario incompleto', 'Terciario completo',
  'Universitario incompleto', 'Universitario completo',
  'Posgrado incompleto', 'Posgrado completo',
] as const

const NIVELES_CON_TITULO: readonly string[] = ['Terciario completo', 'Universitario completo', 'Posgrado completo']

// §4.4: las capacitaciones se revisan cada 3 meses.
export const DIAS_REVISION_CAPACITACIONES = 90

export function requiereCategoriaYLegajo(situacion: string): boolean {
  return SITUACIONES_CON_CATEGORIA.includes(situacion)
}

export function requiereTitulo(nivel: string): boolean {
  return NIVELES_CON_TITULO.includes(nivel)
}

/**
 * true si corresponde avisar que revise las capacitaciones. Una ficha que nunca
 * se guardó no recibe el aviso: primero tiene que completarla.
 */
export function capacitacionesDesactualizadas(fechaRevision: string, fichaGuardada: boolean, hoy: string): boolean {
  if (!fichaGuardada) return false
  if (!fechaRevision) return true
  return diasEntre(fechaRevision.slice(0, 10), hoy) > DIAS_REVISION_CAPACITACIONES
}
