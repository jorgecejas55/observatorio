'use client'

import { PESTANIAS, pestaniaDeError, type Pestania } from './pestanias'

interface Props {
  activa: Pestania
  errores: Record<string, string>
  onCambiar: (p: Pestania) => void
}

/** Barra de pestañas fija arriba; un punto rojo marca las que tienen errores. */
export default function TabsFicha({ activa, errores, onCambiar }: Props) {
  const conError = new Set(Object.keys(errores).map(pestaniaDeError))

  return (
    <div role="tablist" aria-label="Secciones de la ficha" className="sticky top-0 z-10 bg-gray-50 -mx-4 px-4 py-2 flex gap-1 overflow-x-auto">
      {PESTANIAS.map((p) => {
        const seleccionada = p.id === activa
        return (
          <button
            key={p.id}
            type="button"
            role="tab"
            id={`tab-${p.id}`}
            aria-selected={seleccionada}
            aria-controls={`panel-${p.id}`}
            onClick={() => onCambiar(p.id)}
            className={`relative shrink-0 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              seleccionada ? 'bg-primary text-white' : 'bg-white text-text-primary border border-gray-200'
            }`}
          >
            <i className={`fa-solid ${p.icono}`} aria-hidden />
            {p.label}
            {conError.has(p.id) && (
              <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-red-600" aria-label="con errores" />
            )}
          </button>
        )
      })}
    </div>
  )
}
