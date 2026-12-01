/** Validaciones puras de documentos (plan-rrhh.md §4.1). Sin dependencias. */

/** Deja solo los dígitos ("27.123.456" → "27123456"). */
export function soloDigitos(texto: string): string {
  return texto.replace(/\D/g, '')
}

export function esDniValido(dni: string): boolean {
  return /^\d{7,8}$/.test(dni)
}

// Prefijos de CUIL de personas humanas (20/23/24 y 27).
const PREFIJOS_CUIL = ['20', '23', '24', '27']
const PESOS_CUIL = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]

/** Dígito verificador del CUIL (módulo 11). null si el cálculo da 10: ese CUIL no existe. */
function digitoVerificadorCuil(primeros10: string): number | null {
  const suma = PESOS_CUIL.reduce((acc, peso, i) => acc + peso * Number(primeros10[i]), 0)
  const resto = 11 - (suma % 11)
  if (resto === 11) return 0
  return resto === 10 ? null : resto
}

/** CUIL de 11 dígitos con prefijo de persona y dígito verificador correcto. */
export function esCuilValido(cuil: string): boolean {
  if (!/^\d{11}$/.test(cuil)) return false
  if (!PREFIJOS_CUIL.includes(cuil.slice(0, 2))) return false
  return digitoVerificadorCuil(cuil.slice(0, 10)) === Number(cuil[10])
}

/** Los 8 dígitos centrales del CUIL son el DNI (con 0 adelante si tiene 7). */
export function cuilCoincideConDni(cuil: string, dni: string): boolean {
  return cuil.slice(2, 10) === dni.padStart(8, '0')
}

/** Celular argentino: código de área sin 0 + número sin 15 = 10 dígitos. */
export function esCelularValido(celular: string): boolean {
  return /^\d{10}$/.test(celular)
}
