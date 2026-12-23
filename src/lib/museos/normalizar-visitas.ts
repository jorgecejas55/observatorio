/**
 * Sheets devuelve como número cualquier celda que parezca uno (ej. un "5" cargado
 * por error en "Lugar de procedencia") y las pantallas esperan texto: un solo
 * registro así rompía el tablero completo. Se convierte todo a texto, salvo las cantidades.
 */

const CAMPOS_NUMERICOS = new Set(['Total de personas', 'cantidad_asistentes'])

export function normalizarVisitas(filas: Record<string, unknown>[]): Record<string, unknown>[] {
  return filas.map(fila =>
    Object.fromEntries(
      Object.entries(fila).map(([campo, valor]) => [
        campo,
        CAMPOS_NUMERICOS.has(campo) ? Number(valor) || 0 : String(valor ?? ''),
      ]),
    ),
  )
}
