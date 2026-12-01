'use client'

import { LEYENDA_DDJJ } from '@/lib/rrhh/ddjj'
import { formatearFechaHora } from '@/lib/rrhh/fechas'
import type { FichaAgente } from '@/lib/rrhh/tipos'

interface Props {
  ficha: FichaAgente
  editando: boolean
  onEditar: () => void
  titulo: string
}

/** Título, leyenda de DDJJ, fechas de carga y última edición, y el botón Editar. */
export default function EncabezadoFicha({ ficha, editando, onEditar, titulo }: Props) {
  const guardada = !!ficha.ddjj_fecha
  // Fichas guardadas antes de existir la columna: la primera carga cae en la última edición.
  const primeraCarga = ficha.fecha_primera_carga || ficha.ddjj_fecha

  return (
    <header className="card p-4">
      <div className="flex items-start justify-between gap-3">
        <h1 className="section-title mb-1">{titulo}</h1>
        {guardada && !editando && (
          <button type="button" onClick={onEditar} className="btn-primary text-sm shrink-0">
            <i className="fa-solid fa-pen" /> Editar
          </button>
        )}
      </div>
      <p className="text-sm text-amber-800 bg-amber-50 rounded-lg px-3 py-2">
        <i className="fa-solid fa-file-signature mr-2" aria-hidden />{LEYENDA_DDJJ}
      </p>
      {guardada ? (
        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <div>
            <dt className="text-xs text-text-secondary">Carga de datos</dt>
            <dd className="font-medium text-text-primary">{formatearFechaHora(primeraCarga)}</dd>
          </div>
          <div>
            <dt className="text-xs text-text-secondary">Última edición</dt>
            <dd className="font-medium text-text-primary">
              {formatearFechaHora(ficha.ddjj_fecha)}
              {ficha.ddjj_modalidad === 'asistida' && (
                <span className="block text-xs font-normal text-text-secondary">Carga asistida por {ficha.ddjj_usuario}</span>
              )}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="text-xs text-text-secondary mt-2">
          La ficha todavía no se guardó. Completá las cuatro secciones y guardá al final.
        </p>
      )}
      {editando && (
        <p className="text-xs text-text-secondary mt-2">
          Los campos con <span className="text-red-600">*</span> son obligatorios.
        </p>
      )}
    </header>
  )
}
