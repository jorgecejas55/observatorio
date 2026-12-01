'use client'

import { useMemo, useState } from 'react'
import { FILTROS_AGENTES_VACIOS, estadoFicha, filtrarAgentes, type FiltrosAgentes } from '@/lib/rrhh/agentes'
import type { AgenteResumen, Dependencia } from '@/lib/rrhh/tipos'
import FiltrosPanelAgentes from './FiltrosPanelAgentes'
import FilaAgente from './FilaAgente'

interface Props {
  agentes: AgenteResumen[]
  dependencias: Dependencia[]
  hoy: string
}

/** Listado admin de fichas con filtros y badges (plan-rrhh.md F3). */
export default function PanelAgentes({ agentes, dependencias, hoy }: Props) {
  const [filtros, setFiltros] = useState<FiltrosAgentes>(FILTROS_AGENTES_VACIOS)
  const visibles = useMemo(() => filtrarAgentes(agentes, filtros), [agentes, filtros])
  const estados = useMemo(() => new Map(agentes.map((a) => [a.id_agente, estadoFicha(a, hoy)])), [agentes, hoy])
  const incompletas = visibles.filter((a) => !estados.get(a.id_agente)?.completa).length

  return (
    <div className="space-y-4">
      <FiltrosPanelAgentes filtros={filtros} dependencias={dependencias} onCambiar={setFiltros} />

      <section className="card p-4">
        <p className="text-sm text-text-secondary mb-3">
          {visibles.length} {visibles.length === 1 ? 'agente' : 'agentes'}
          {incompletas > 0 && ` · ${incompletas} con ficha incompleta`}
        </p>
        {visibles.length === 0 ? (
          <p className="text-sm text-text-secondary">No hay agentes para los filtros elegidos.</p>
        ) : (
          <ul className="divide-y">
            {visibles.map((a) => (
              <FilaAgente key={a.id_agente} agente={a} estado={estados.get(a.id_agente)!} dependencias={dependencias} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
