'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { FILTROS_LICENCIAS_VACIOS, filtrarLicencias, type FiltrosLicencias } from '@/lib/rrhh/licencias'
import { nombreAgente } from '@/lib/rrhh/agentes'
import { esFechaIsoValida, isoAAr } from '@/lib/rrhh/fechas'
import type { BootstrapLicencias } from '@/lib/rrhh/tipos'
import FiltrosPanelLicencias from './FiltrosPanelLicencias'

/** Listado de licencias con filtros (plan-rrhh.md §6). */
export default function PanelLicencias({ datos }: { datos: BootstrapLicencias }) {
  const [filtros, setFiltros] = useState<FiltrosLicencias>(FILTROS_LICENCIAS_VACIOS)
  const agentes = useMemo(() => new Map(datos.agentes.map((a) => [a.id_agente, a])), [datos.agentes])
  const articulos = useMemo(() => new Map(datos.catalogos.articulos.map((a) => [a.codigo, a])), [datos.catalogos.articulos])
  // Una fecha a medio tipear no filtra: se espera a que sea válida.
  const filtrosValidos = {
    ...filtros,
    desde: esFechaIsoValida(filtros.desde) ? filtros.desde : '',
    hasta: esFechaIsoValida(filtros.hasta) ? filtros.hasta : '',
  }
  const visibles = filtrarLicencias(datos.licencias, agentes, datos.catalogos.articulos, filtrosValidos)
  const totalDias = visibles.filter((l) => l.estado !== 'anulada').reduce((s, l) => s + (Number(l.dias) || 0), 0)

  return (
    <div className="space-y-4">
      <FiltrosPanelLicencias filtros={filtros} catalogos={datos.catalogos} onCambiar={setFiltros} />
      <section className="card p-4">
        <p className="text-sm text-text-secondary mb-3">
          {visibles.length} {visibles.length === 1 ? 'licencia' : 'licencias'} · {totalDias} días
        </p>
        {visibles.length === 0 ? (
          <p className="text-sm text-text-secondary">Sin licencias para los filtros seleccionados.</p>
        ) : (
          <ul className="divide-y">
            {visibles.map((l) => {
              const agente = agentes.get(l.id_agente)
              const articulo = articulos.get(l.articulo_codigo)
              return (
                <li key={l.id_licencia}>
                  <Link href={`/rrhh/admin/licencias/${l.id_licencia}`} className="py-3 flex flex-col gap-0.5 hover:bg-gray-50 -mx-2 px-2 rounded-lg">
                    <p className="font-medium text-text-primary">
                      {agente ? nombreAgente(agente) : 'Agente desconocido'}
                      {l.estado === 'anulada' && <span className="badge bg-gray-200 text-gray-700 ml-2">Anulada</span>}
                      {l.constancia_file_id && <i className="fa-solid fa-paperclip text-text-secondary ml-2" title="Con constancia" />}
                    </p>
                    <p className="text-sm text-text-secondary">
                      {articulo ? `${articulo.etiqueta} — ${articulo.descripcion}` : l.articulo_codigo}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {isoAAr(l.fecha_inicio)} al {isoAAr(l.fecha_fin)} · {l.dias} {l.dias === '1' ? 'día' : 'días'}
                    </p>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
