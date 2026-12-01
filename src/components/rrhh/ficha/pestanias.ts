/** Pestañas de la ficha y a cuál pertenece cada error (para saltar a la que tiene problemas). */

export type Pestania = 'personal' | 'laboral' | 'familia' | 'estudios'

export const PESTANIAS: { id: Pestania; label: string; icono: string }[] = [
  { id: 'personal', label: 'Personal', icono: 'fa-user' },
  { id: 'laboral', label: 'Laboral', icono: 'fa-briefcase' },
  { id: 'familia', label: 'Familia', icono: 'fa-people-roof' },
  { id: 'estudios', label: 'Estudios', icono: 'fa-graduation-cap' },
]

const CAMPOS_LABORALES = ['dependencia_id', 'situacion_revista', 'categoria', 'legajo', 'agrupamiento']
const CAMPOS_ESTUDIOS = ['nivel_estudios', 'titulo']

/** Clave de error ('ficha.dni', 'familiares.0.dni', 'ddjjAceptada') → pestaña, o null si no es de una pestaña. */
export function pestaniaDeError(clave: string): Pestania | null {
  if (clave.startsWith('familiares')) return 'familia'
  if (clave.startsWith('capacitaciones')) return 'estudios'
  if (!clave.startsWith('ficha.')) return null
  const campo = clave.slice('ficha.'.length)
  if (CAMPOS_LABORALES.includes(campo)) return 'laboral'
  if (CAMPOS_ESTUDIOS.includes(campo)) return 'estudios'
  return 'personal'
}
