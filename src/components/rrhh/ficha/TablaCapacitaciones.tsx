'use client'

import { MAX_CAPACITACIONES } from '@/lib/rrhh/ficha-schema'
import type { Capacitacion } from '@/lib/rrhh/tipos'
import { CampoFecha, CampoTexto } from './Campo'
import FilaEditable from './FilaEditable'
import type { ConClave } from './useFilasEditables'

interface Props {
  filas: ConClave<Capacitacion>[]
  errores: Record<string, string>
  onAgregar: () => void
  onCambiar: (clave: number, campo: keyof Capacitacion, valor: string) => void
  onQuitar: (clave: number) => void
}

export default function TablaCapacitaciones({ filas, errores, onAgregar, onCambiar, onQuitar }: Props) {
  return (
    <div className="space-y-3">
      {filas.length === 0 && <p className="text-sm text-text-secondary italic">No cargaste capacitaciones.</p>}

      <ul className="space-y-3">
        {filas.map((c, i) => {
          const props = (campo: keyof Capacitacion) => ({
            id: `capacitacion-${c._clave}-${campo}`,
            valor: c[campo],
            onCambio: (v: string) => onCambiar(c._clave, campo, v),
            error: errores[`capacitaciones.${i}.${campo}`],
          })
          return (
            <FilaEditable key={c._clave} titulo={`Curso ${i + 1}`} onQuitar={() => onQuitar(c._clave)}>
              <CampoTexto {...props('nombre')} label="Nombre del curso" obligatorio maxLength={200} className="sm:col-span-2" />
              <CampoTexto {...props('institucion')} label="Institución" obligatorio maxLength={150} className="sm:col-span-2" />
              <CampoFecha {...props('fecha_fin')} label="Fecha de finalización" obligatorio />
              <CampoTexto {...props('carga_horaria')} label="Carga horaria (horas)" inputMode="numeric" maxLength={4} />
            </FilaEditable>
          )
        })}
      </ul>

      {filas.length < MAX_CAPACITACIONES && (
        <button type="button" onClick={onAgregar} className="btn-outline text-sm w-full sm:w-auto">
          <i className="fa-solid fa-plus" /> Agregar capacitación
        </button>
      )}
    </div>
  )
}
