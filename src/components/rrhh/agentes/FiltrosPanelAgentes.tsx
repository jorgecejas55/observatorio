'use client'

import { SITUACIONES_REVISTA } from '@/lib/rrhh/ficha'
import type { FiltrosAgentes } from '@/lib/rrhh/agentes'
import type { Dependencia } from '@/lib/rrhh/tipos'
import OpcionesDependencias from '../OpcionesDependencias'

interface Props {
  filtros: FiltrosAgentes
  dependencias: Dependencia[]
  onCambiar: (f: FiltrosAgentes) => void
}

export default function FiltrosPanelAgentes({ filtros, dependencias, onCambiar }: Props) {
  const cambiar = (campo: keyof FiltrosAgentes) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => onCambiar({ ...filtros, [campo]: e.target.value })

  return (
    <div className="card p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <label htmlFor="f-texto" className="label">Buscar</label>
        <input id="f-texto" type="search" value={filtros.texto} onChange={cambiar('texto')} placeholder="Apellido, nombre, DNI o email" className="input" />
      </div>
      <div>
        <label htmlFor="f-dependencia" className="label">Dependencia</label>
        <select id="f-dependencia" value={filtros.dependenciaId} onChange={cambiar('dependenciaId')} className="input">
          <option value="">Todas</option>
          <OpcionesDependencias dependencias={dependencias} />
        </select>
      </div>
      <div>
        <label htmlFor="f-situacion" className="label">Situación de revista</label>
        <select id="f-situacion" value={filtros.situacion} onChange={cambiar('situacion')} className="input">
          <option value="">Todas</option>
          {SITUACIONES_REVISTA.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="f-estado" className="label">Estado</label>
        <select id="f-estado" value={filtros.estado} onChange={cambiar('estado')} className="input">
          <option value="activo">Activos</option>
          <option value="baja">De baja</option>
          <option value="">Todos</option>
        </select>
      </div>
    </div>
  )
}
