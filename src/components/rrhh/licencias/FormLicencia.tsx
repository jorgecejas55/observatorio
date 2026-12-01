'use client'

import { esDiaDeCumpleanios, esFechaIsoValida } from '@/lib/rrhh/fechas'
import type { BootstrapLicencias, Licencia } from '@/lib/rrhh/tipos'
import { Campo, CampoFecha } from '../ficha/Campo'
import { claseInput } from '../ficha/estilos-campo'
import { diasPrevios, useFormLicencia } from './useFormLicencia'
import SelectorAgente from './SelectorAgente'
import TarjetaAgente from './TarjetaAgente'
import SubidaConstancia from './SubidaConstancia'

interface Props {
  datos: Pick<BootstrapLicencias, 'agentes' | 'catalogos'>
  inicial: Licencia | null
}

const ARTICULO_CUMPLEANIOS = '98-c'

/** Alta / edición de licencias y franquicias (plan-rrhh.md §6). */
export default function FormLicencia({ datos, inicial }: Props) {
  const f = useFormLicencia(inicial)
  const { agentes, catalogos } = datos
  const agente = agentes.find((a) => a.id_agente === f.datos.id_agente)
  const dias = diasPrevios(f.datos.fecha_inicio, f.datos.fecha_fin)
  const avisoCumpleanios = f.datos.articulo_codigo === ARTICULO_CUMPLEANIOS && !!agente &&
    esFechaIsoValida(f.datos.fecha_inicio) && !esDiaDeCumpleanios(agente.fecha_nac, f.datos.fecha_inicio)
  const grupos = [
    { tipo: 'licencia', label: 'Licencias' },
    { tipo: 'franquicia', label: 'Franquicias' },
  ]

  return (
    <form onSubmit={(e) => { e.preventDefault(); f.guardar() }} noValidate className="card p-4 space-y-4">
      {agente ? (
        <TarjetaAgente agente={agente} dependencias={catalogos.dependencias} onCambiar={() => f.cambiar('id_agente', '')} />
      ) : (
        <SelectorAgente agentes={agentes} onElegir={(id) => f.cambiar('id_agente', id)} error={f.errores.id_agente} />
      )}

      <Campo id="lic-articulo" label="Artículo" obligatorio error={f.errores.articulo_codigo}>
        <select id="lic-articulo" value={f.datos.articulo_codigo} onChange={(e) => f.cambiar('articulo_codigo', e.target.value)}
          className={claseInput(f.errores.articulo_codigo)}>
          <option value="">Elegí un artículo</option>
          {grupos.map((g) => (
            <optgroup key={g.tipo} label={g.label}>
              {catalogos.articulos.filter((a) => a.tipo === g.tipo).map((a) => (
                <option key={a.codigo} value={a.codigo}>{`${a.etiqueta} — ${a.descripcion}`}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </Campo>

      <div className="grid gap-4 grid-cols-2 sm:grid-cols-3">
        <CampoFecha id="lic-inicio" label="Fecha de inicio" obligatorio valor={f.datos.fecha_inicio}
          onCambio={(v) => f.cambiar('fecha_inicio', v)} error={f.errores.fecha_inicio} />
        <CampoFecha id="lic-fin" label="Fecha de fin" obligatorio valor={f.datos.fecha_fin}
          onCambio={(v) => f.cambiar('fecha_fin', v)} error={f.errores.fecha_fin} />
        <div className="col-span-2 sm:col-span-1">
          <p className="label">Cantidad de días</p>
          <p className="input bg-gray-100" aria-live="polite">{dias === null ? '—' : `${dias} ${dias === 1 ? 'día' : 'días'} corridos`}</p>
        </div>
      </div>

      {avisoCumpleanios && (
        <p role="status" className="text-sm text-amber-800 bg-amber-50 rounded-lg px-3 py-2">
          <i className="fa-solid fa-triangle-exclamation mr-2" aria-hidden />
          La fecha de inicio no coincide con el cumpleaños del agente. Revisala (no impide guardar).
        </p>
      )}

      <Campo id="lic-obs" label="Observaciones" error={f.errores.observaciones}>
        <textarea id="lic-obs" rows={3} maxLength={500} value={f.datos.observaciones}
          onChange={(e) => f.cambiar('observaciones', e.target.value)} className={claseInput(f.errores.observaciones)} />
      </Campo>

      <SubidaConstancia archivo={f.archivo} onCambiar={f.setArchivo} existente={!!inicial?.constancia_file_id} />

      {f.mensaje && <p role="alert" className="text-sm text-red-600">{f.mensaje}</p>}
      <button type="submit" disabled={f.enviando} className="btn-primary w-full sm:w-auto disabled:opacity-50">
        <i className="fa-solid fa-floppy-disk" />
        {f.enviando ? 'Guardando…' : inicial ? 'Guardar cambios' : 'Cargar licencia'}
      </button>
    </form>
  )
}
