'use client'

import { SITUACIONES_REVISTA } from '@/lib/rrhh/ficha'
import type { FiltrosLicencias } from '@/lib/rrhh/licencias'
import type { CatalogosFicha } from '@/lib/rrhh/tipos'
import OpcionesDependencias from '../OpcionesDependencias'
import InputFechaAR from '../ficha/InputFechaAR'

interface Props {
  filtros: FiltrosLicencias
  catalogos: CatalogosFicha
  onCambiar: (f: FiltrosLicencias) => void
}

export default function FiltrosPanelLicencias({ filtros, catalogos, onCambiar }: Props) {
  const set = <K extends keyof FiltrosLicencias>(campo: K, valor: FiltrosLicencias[K]) => onCambiar({ ...filtros, [campo]: valor })
  const articulos = catalogos.articulos.filter((a) => !filtros.tipo || a.tipo === filtros.tipo)

  return (
    <div className="card p-4 grid gap-3 grid-cols-2 lg:grid-cols-4">
      <div className="col-span-2">
        <label htmlFor="fl-texto" className="label">Agente</label>
        <input id="fl-texto" type="search" value={filtros.texto} onChange={(e) => set('texto', e.target.value)}
          placeholder="Apellido, nombre o DNI" className="input" />
      </div>
      <div className="col-span-2">
        <label htmlFor="fl-dep" className="label">Dependencia</label>
        <select id="fl-dep" value={filtros.dependenciaId} onChange={(e) => set('dependenciaId', e.target.value)} className="input">
          <option value="">Todas</option>
          <OpcionesDependencias dependencias={catalogos.dependencias} />
        </select>
      </div>
      <div>
        <label htmlFor="fl-tipo" className="label">Tipo</label>
        <select id="fl-tipo" value={filtros.tipo} onChange={(e) => onCambiar({ ...filtros, tipo: e.target.value as FiltrosLicencias['tipo'], articulo: '' })} className="input">
          <option value="">Todos</option>
          <option value="licencia">Licencias</option>
          <option value="franquicia">Franquicias</option>
        </select>
      </div>
      <div>
        <label htmlFor="fl-art" className="label">Artículo</label>
        <select id="fl-art" value={filtros.articulo} onChange={(e) => set('articulo', e.target.value)} className="input">
          <option value="">Todos</option>
          {articulos.map((a) => <option key={a.codigo} value={a.codigo}>{a.etiqueta}</option>)}
        </select>
      </div>
      <div className="col-span-2">
        <label htmlFor="fl-sit" className="label">Situación de revista</label>
        <select id="fl-sit" value={filtros.situacion} onChange={(e) => set('situacion', e.target.value)} className="input">
          <option value="">Todas</option>
          {SITUACIONES_REVISTA.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="fl-desde" className="label">Desde</label>
        <InputFechaAR id="fl-desde" valor={filtros.desde} onCambio={(v) => set('desde', v)} />
      </div>
      <div>
        <label htmlFor="fl-hasta" className="label">Hasta</label>
        <InputFechaAR id="fl-hasta" valor={filtros.hasta} onCambio={(v) => set('hasta', v)} />
      </div>
      <label className="col-span-2 flex items-center gap-2 text-sm self-end pb-2">
        <input type="checkbox" checked={filtros.incluirAnuladas} onChange={(e) => set('incluirAnuladas', e.target.checked)} />
        Mostrar anuladas
      </label>
    </div>
  )
}
