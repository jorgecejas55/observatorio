'use client'

import { SECRETARIA, SITUACIONES_REVISTA, requiereCategoriaYLegajo } from '@/lib/rrhh/ficha'
import type { FichaEntrada } from '@/lib/rrhh/ficha-schema'
import type { CatalogosFicha } from '@/lib/rrhh/tipos'
import { Campo, CampoSelect, CampoTexto, ariaError, claseInput } from './Campo'
import type { CambiarCampo } from './useFormFicha'
import OpcionesDependencias from '../OpcionesDependencias'

interface Props {
  ficha: FichaEntrada
  catalogos: CatalogosFicha
  errores: Record<string, string>
  onCampo: CambiarCampo
}

export default function SeccionLaboral({ ficha, catalogos, errores, onCampo }: Props) {
  const e = (campo: keyof FichaEntrada) => errores[`ficha.${campo}`]
  const props = (campo: keyof FichaEntrada) => ({
    id: `ficha-${campo}`, valor: ficha[campo], onCambio: (v: string) => onCampo(campo, v), error: e(campo),
  })

  return (
    <div className="space-y-4">
      <Campo id="ficha-secretaria" label="Secretaría">
        <input id="ficha-secretaria" value={SECRETARIA} readOnly className="input bg-gray-100 text-text-secondary" />
      </Campo>

      <Campo id="ficha-dependencia_id" label="Dependencia donde prestás servicios" obligatorio error={e('dependencia_id')}>
        <select
          id="ficha-dependencia_id" value={ficha.dependencia_id}
          onChange={(ev) => onCampo('dependencia_id', ev.target.value)}
          className={claseInput(e('dependencia_id'))} {...ariaError('ficha-dependencia_id', e('dependencia_id'))}
        >
          <option value="">Elegí una dependencia</option>
          <OpcionesDependencias dependencias={catalogos.dependencias} />
        </select>
      </Campo>

      <CampoSelect {...props('situacion_revista')} label="Situación de revista" obligatorio opciones={SITUACIONES_REVISTA} />

      {requiereCategoriaYLegajo(ficha.situacion_revista) && (
        <div className="grid gap-4 grid-cols-2">
          <CampoTexto {...props('categoria')} label="Categoría" obligatorio inputMode="numeric" ayuda="De 0 a 100" maxLength={3} />
          <CampoTexto {...props('legajo')} label="Legajo N°" obligatorio maxLength={20} />
        </div>
      )}

      {/* P2: el agrupamiento se muestra recién cuando la Secretaría cargue el catálogo. */}
      {catalogos.agrupamientos.length > 0 && (
        <CampoSelect {...props('agrupamiento')} label="Agrupamiento" opciones={catalogos.agrupamientos} />
      )}
    </div>
  )
}
