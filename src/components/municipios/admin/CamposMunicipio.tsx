import { DEPARTAMENTOS_CATAMARCA } from '@/lib/geografia'
import { MODULOS_MUNICIPIO, MODULOS_MUNICIPIO_KEYS, type ModuloMunicipio } from '@/lib/municipios/tipos'
import CampoTexto from './CampoTexto'

export interface ValoresMunicipio {
  nombre: string
  departamento: string
  color_primario: string
  modulos: ModuloMunicipio[]
}

interface Props {
  valores: ValoresMunicipio
  errores: Record<string, string>
  onCambio: (cambios: Partial<ValoresMunicipio>) => void
}

function ErrorCampo({ mensaje }: { mensaje?: string }) {
  return mensaje ? <p className="text-xs text-red-600 mt-1">{mensaje}</p> : null
}

/** Campos comunes al alta y a la edición. */
export default function CamposMunicipio({ valores, errores, onCambio }: Props) {
  function alternarModulo(modulo: ModuloMunicipio) {
    const { modulos } = valores
    onCambio({ modulos: modulos.includes(modulo) ? modulos.filter((m) => m !== modulo) : [...modulos, modulo] })
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <CampoTexto
          id="nombre" etiqueta="Nombre del municipio" required value={valores.nombre}
          onChange={(e) => onCambio({ nombre: e.target.value })} error={errores.nombre}
        />
        <div>
          <label htmlFor="departamento" className="label">Departamento</label>
          <select
            id="departamento" required className="input" value={valores.departamento}
            onChange={(e) => onCambio({ departamento: e.target.value })}
          >
            <option value="">Elegí un departamento</option>
            {DEPARTAMENTOS_CATAMARCA.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <ErrorCampo mensaje={errores.departamento} />
        </div>
      </div>

      <div>
        <label htmlFor="color_primario" className="label">Color principal</label>
        <div className="flex items-center gap-3">
          <input
            id="color_primario" type="color" value={valores.color_primario}
            onChange={(e) => onCambio({ color_primario: e.target.value })}
            className="h-11 w-16 rounded-lg border border-gray-300 cursor-pointer"
          />
          <span className="text-sm font-mono text-text-secondary">{valores.color_primario}</span>
        </div>
        <ErrorCampo mensaje={errores.color_primario} />
      </div>

      <fieldset>
        <legend className="label">Módulos habilitados</legend>
        {MODULOS_MUNICIPIO_KEYS.map((modulo) => (
          <label key={modulo} className="flex items-center gap-2 py-1.5 text-sm cursor-pointer">
            <input
              type="checkbox" checked={valores.modulos.includes(modulo)} onChange={() => alternarModulo(modulo)}
              className="h-4 w-4 accent-primary"
            />
            {MODULOS_MUNICIPIO[modulo]}
          </label>
        ))}
        <ErrorCampo mensaje={errores.modulos} />
      </fieldset>
    </>
  )
}
