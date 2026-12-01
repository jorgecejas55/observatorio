'use client'

import { useMemo, useState } from 'react'
import { coincideTexto, nombreAgente } from '@/lib/rrhh/agentes'
import type { AgenteLicencias } from '@/lib/rrhh/tipos'

const MAX_RESULTADOS = 8

interface Props {
  agentes: AgenteLicencias[]
  onElegir: (idAgente: string) => void
  error?: string
}

/** Buscador por apellido, nombre o DNI; solo agentes activos (§6.1). */
export default function SelectorAgente({ agentes, onElegir, error }: Props) {
  const [texto, setTexto] = useState('')
  const resultados = useMemo(() => {
    if (texto.trim().length < 2) return []
    return agentes.filter((a) => a.estado !== 'baja' && coincideTexto(a, texto)).slice(0, MAX_RESULTADOS)
  }, [agentes, texto])

  return (
    <div>
      <label htmlFor="buscar-agente" className="label">Agente <span className="text-red-600" aria-hidden>*</span></label>
      <input
        id="buscar-agente" type="search" value={texto} onChange={(e) => setTexto(e.target.value)} autoComplete="off"
        placeholder="Apellido, nombre o DNI" className={error ? 'input border-red-500' : 'input'}
        aria-invalid={error ? true : undefined}
      />
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
      {texto.trim().length >= 2 && (
        <ul className="mt-1 rounded-xl border border-gray-200 divide-y bg-white">
          {resultados.length === 0 && <li className="px-3 py-2 text-sm text-text-secondary">Sin coincidencias entre los agentes activos.</li>}
          {resultados.map((a) => (
            <li key={a.id_agente}>
              <button type="button" onClick={() => { onElegir(a.id_agente); setTexto('') }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50">
                <span className="font-medium text-text-primary">{nombreAgente(a)}</span>
                {a.dni && <span className="text-text-secondary"> · DNI {a.dni}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
