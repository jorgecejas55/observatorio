'use client'

import { useState } from 'react'

/** Fila de una tabla editable con clave estable para React (no se envía: zod la descarta). */
export type ConClave<T> = T & { _clave: number }

// Contador y no crypto.randomUUID: este último no existe en http (prueba desde el celular por IP local).
let ultimaClave = 0

function conClave<T extends object>(fila: T): ConClave<T> {
  ultimaClave += 1
  return { ...fila, _clave: ultimaClave }
}

/** Alta, edición y baja de filas (grupo familiar, capacitaciones). */
export function useFilasEditables<T extends object>(inicial: T[], vacia: T) {
  const [filas, setFilas] = useState<ConClave<T>[]>(() => inicial.map(conClave))

  return {
    filas,
    agregar: () => setFilas((actuales) => [...actuales, conClave(vacia)]),
    cambiar: (clave: number, campo: keyof T, valor: string) =>
      setFilas((actuales) => actuales.map((f) => (f._clave === clave ? { ...f, [campo]: valor } : f))),
    quitar: (clave: number) => setFilas((actuales) => actuales.filter((f) => f._clave !== clave)),
  }
}
