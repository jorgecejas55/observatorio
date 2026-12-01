/**
 * Fechas del módulo RRHH (plan-rrhh.md §9.2): se guardan como texto `yyyy-MM-dd`
 * y se muestran `dd/mm/aaaa`. Todo se calcula con Date.UTC para que la zona
 * horaria no corra los días.
 */

const RE_ISO = /^(\d{4})-(\d{2})-(\d{2})$/
const RE_AR = /^(\d{2})\/(\d{2})\/(\d{4})$/
const MS_POR_DIA = 86_400_000
const ZONA_ARGENTINA = 'America/Argentina/Catamarca'

/** true si el texto es `yyyy-MM-dd` y la fecha existe (descarta 31/02, etc.). */
export function esFechaIsoValida(texto: string): boolean {
  const m = RE_ISO.exec(texto)
  if (!m) return false
  const [anio, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const fecha = new Date(Date.UTC(anio, mes - 1, dia))
  return fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia
}

/** `dd/mm/aaaa` → `yyyy-MM-dd`, o null si no es una fecha real. */
export function arAIso(texto: string): string | null {
  const m = RE_AR.exec(texto)
  if (!m) return null
  const iso = `${m[3]}-${m[2]}-${m[1]}`
  return esFechaIsoValida(iso) ? iso : null
}

/** `yyyy-MM-dd` → `dd/mm/aaaa`; cualquier otro texto se devuelve igual. */
export function isoAAr(texto: string): string {
  const m = RE_ISO.exec(texto)
  return m ? `${m[3]}/${m[2]}/${m[1]}` : texto
}

/** Fecha de hoy en Argentina como `yyyy-MM-dd` (igual en el servidor y en el celular). */
export function hoyIsoArgentina(ahora: Date = new Date()): string {
  // en-CA formatea como yyyy-MM-dd.
  return new Intl.DateTimeFormat('en-CA', { timeZone: ZONA_ARGENTINA }).format(ahora)
}

function aUtc(iso: string): number {
  const [anio, mes, dia] = iso.split('-').map(Number)
  return Date.UTC(anio, mes - 1, dia)
}

/** Días entre dos fechas `yyyy-MM-dd` (hasta − desde). */
export function diasEntre(desde: string, hasta: string): number {
  return Math.round((aUtc(hasta) - aUtc(desde)) / MS_POR_DIA)
}

/** Timestamp ISO del GAS (`2026-11-18T13:29:15-03:00`, ya en hora argentina) → `18/11/2026 13:29`. */
export function formatearFechaHora(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso)
  return m ? `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}` : ''
}

/**
 * Días de licencia: corridos e inclusivos (D6). 03/11 → 07/11 = 5; mismo día = 1.
 * Devuelve 0 si fin < inicio (el formulario lo marca como error).
 */
export function calcularDiasCorridos(inicio: string, fin: string): number {
  const dias = diasEntre(inicio, fin) + 1
  return dias > 0 ? dias : 0
}

/** Art. 98 "c": true si la fecha cae el día y mes del cumpleaños. */
export function esDiaDeCumpleanios(fechaNac: string, fecha: string): boolean {
  return !!fechaNac && fechaNac.slice(5, 10) === fecha.slice(5, 10)
}
