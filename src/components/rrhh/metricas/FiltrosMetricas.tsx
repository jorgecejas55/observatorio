'use client'

import { SITUACIONES_REVISTA } from '@/lib/rrhh/ficha'
import type { FiltrosMetricas as Filtros, NivelAgregacion } from '@/lib/rrhh/metricas'
import type { CatalogosFicha } from '@/lib/rrhh/tipos'
import OpcionesDependencias from '../OpcionesDependencias'
import InputFechaAR from '../ficha/InputFechaAR'
import type { Medida } from './GraficoBarras'

interface Props {
  filtros: Filtros
  catalogos: CatalogosFicha
  categorias: string[]
  nivel: NivelAgregacion
  medida: Medida
  onFiltros: (f: Filtros) => void
  onNivel: (n: NivelAgregacion) => void
  onMedida: (m: Medida) => void
}

export default function FiltrosMetricas({ filtros, catalogos, categorias, nivel, medida, onFiltros, onNivel, onMedida }: Props) {
  const set = <K extends keyof Filtros>(campo: K, valor: Filtros[K]) => onFiltros({ ...filtros, [campo]: valor })
  const articulos = catalogos.articulos.filter((a) => !filtros.tipo || a.tipo === filtros.tipo)

  return (
    <div className="card p-4 grid gap-3 grid-cols-2 lg:grid-cols-4">
      <div><label htmlFor="m-desde" className="label">Desde</label><InputFechaAR id="m-desde" valor={filtros.desde} onCambio={(v) => set('desde', v)} /></div>
      <div><label htmlFor="m-hasta" className="label">Hasta</label><InputFechaAR id="m-hasta" valor={filtros.hasta} onCambio={(v) => set('hasta', v)} /></div>
      <div className="col-span-2">
        <label htmlFor="m-dep" className="label">Dependencia</label>
        <select id="m-dep" value={filtros.dependenciaId} onChange={(e) => set('dependenciaId', e.target.value)} className="input">
          <option value="">Todas</option>
          <OpcionesDependencias dependencias={catalogos.dependencias} />
        </select>
      </div>
      <div>
        <label htmlFor="m-sit" className="label">Situación de revista</label>
        <select id="m-sit" value={filtros.situacion} onChange={(e) => set('situacion', e.target.value)} className="input">
          <option value="">Todas</option>
          {SITUACIONES_REVISTA.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="m-cat" className="label">Categoría</label>
        <select id="m-cat" value={filtros.categoria} onChange={(e) => set('categoria', e.target.value)} className="input">
          <option value="">Todas</option>
          {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="m-tipo" className="label">Tipo</label>
        <select id="m-tipo" value={filtros.tipo} onChange={(e) => onFiltros({ ...filtros, tipo: e.target.value as Filtros['tipo'], articulo: '' })} className="input">
          <option value="">Todos</option>
          <option value="licencia">Licencias</option>
          <option value="franquicia">Franquicias</option>
        </select>
      </div>
      <div>
        <label htmlFor="m-art" className="label">Artículo</label>
        <select id="m-art" value={filtros.articulo} onChange={(e) => set('articulo', e.target.value)} className="input">
          <option value="">Todos</option>
          {articulos.map((a) => <option key={a.codigo} value={a.codigo}>{a.etiqueta}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="m-nivel" className="label">Agrupar dependencias</label>
        <select id="m-nivel" value={nivel} onChange={(e) => onNivel(e.target.value as NivelAgregacion)} className="input">
          <option value="unidad">Por unidad</option>
          <option value="n1">Por primer nivel</option>
        </select>
      </div>
      <div>
        <label htmlFor="m-medida" className="label">Medir por</label>
        <select id="m-medida" value={medida} onChange={(e) => onMedida(e.target.value as Medida)} className="input">
          <option value="dias">Días</option>
          <option value="cantidad">Cantidad de licencias</option>
        </select>
      </div>
    </div>
  )
}
