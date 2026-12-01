'use client'

import { VINCULOS_FAMILIAR } from '@/lib/rrhh/ficha'
import { MAX_FAMILIARES } from '@/lib/rrhh/ficha-schema'
import type { Familiar } from '@/lib/rrhh/tipos'
import { CampoFecha, CampoSelect, CampoTexto } from './Campo'
import FilaEditable from './FilaEditable'
import type { ConClave } from './useFilasEditables'

interface Props {
  filas: ConClave<Familiar>[]
  errores: Record<string, string>
  onAgregar: () => void
  onCambiar: (clave: number, campo: keyof Familiar, valor: string) => void
  onQuitar: (clave: number) => void
}

export default function TablaFamiliares({ filas, errores, onAgregar, onCambiar, onQuitar }: Props) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-text-secondary">
        Personas de tu grupo familiar. Si no corresponde, dejá la lista vacía.
      </p>
      {filas.length === 0 && <p className="text-sm text-text-secondary italic">No cargaste familiares.</p>}

      <ul className="space-y-3">
        {filas.map((f, i) => {
          const props = (campo: keyof Familiar) => ({
            id: `familiar-${f._clave}-${campo}`,
            valor: f[campo],
            onCambio: (v: string) => onCambiar(f._clave, campo, v),
            error: errores[`familiares.${i}.${campo}`],
          })
          return (
            <FilaEditable key={f._clave} titulo={`Familiar ${i + 1}`} onQuitar={() => onQuitar(f._clave)}>
              <CampoTexto {...props('apellido_nombre')} label="Apellido y nombre" obligatorio maxLength={150} className="sm:col-span-2" />
              <CampoTexto {...props('dni')} label="DNI" obligatorio inputMode="numeric" ayuda="Sin puntos" maxLength={10} />
              <CampoFecha {...props('fecha_nac')} label="Fecha de nacimiento" obligatorio />
              <CampoSelect {...props('vinculo')} label="Vínculo" obligatorio opciones={VINCULOS_FAMILIAR} />
            </FilaEditable>
          )
        })}
      </ul>

      {filas.length < MAX_FAMILIARES && (
        <button type="button" onClick={onAgregar} className="btn-outline text-sm w-full sm:w-auto">
          <i className="fa-solid fa-plus" /> Agregar familiar
        </button>
      )}
    </div>
  )
}
