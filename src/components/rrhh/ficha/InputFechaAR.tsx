'use client'

import { arAIso, isoAAr } from '@/lib/rrhh/fechas'
import { ariaError, claseInput } from './estilos-campo'

interface Props {
  id: string
  /** `yyyy-MM-dd` si la fecha es válida; si no, el texto tal como se tipeó (la validación lo marca). */
  valor: string
  onCambio: (valor: string) => void
  error?: string
}

/** "12345678" → "12/34/5678": las barras se agregan solas mientras se tipea. */
function enmascarar(texto: string): string {
  const d = texto.replace(/\D/g, '').slice(0, 8)
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/')
}

/** Fecha dd/mm/aaaa con teclado numérico (plan §6: no se usa `type="date"` nativo). */
export default function InputFechaAR({ id, valor, onCambio, error }: Props) {
  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      placeholder="dd/mm/aaaa"
      maxLength={10}
      value={isoAAr(valor)}
      onChange={(e) => {
        const texto = enmascarar(e.target.value)
        onCambio(arAIso(texto) ?? texto)
      }}
      className={claseInput(error)}
      {...ariaError(id, error)}
    />
  )
}
