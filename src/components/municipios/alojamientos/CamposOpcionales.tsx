import { ACCESIBLE } from '@/lib/municipios/alojamientos'
import CampoTexto from '../admin/CampoTexto'
import type { PropsCampos } from './CamposPrincipales'
import CampoSelect from './CampoSelect'
import CampoUbicacion from './CampoUbicacion'

const opcionesAccesible = (['', 'si', 'no'] as const).map((valor) => ({ valor, etiqueta: ACCESIBLE[valor] }))

export default function CamposOpcionales({ valores, errores, onCambio }: PropsCampos) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <CampoTexto
        id="direccion" etiqueta="Dirección" value={valores.direccion} error={errores.direccion}
        onChange={(e) => onCambio({ direccion: e.target.value })}
      />
      <CampoTexto
        id="telefono" etiqueta="Teléfono" type="tel" value={valores.telefono} error={errores.telefono}
        onChange={(e) => onCambio({ telefono: e.target.value })}
      />
      <CampoTexto
        id="email" etiqueta="Email" type="email" value={valores.email} error={errores.email}
        onChange={(e) => onCambio({ email: e.target.value })}
      />
      <CampoTexto
        id="web" etiqueta="Web o red social" value={valores.web} error={errores.web}
        onChange={(e) => onCambio({ web: e.target.value })}
      />
      <CampoSelect
        id="accesible" etiqueta="¿Es accesible para personas con discapacidad?" valor={valores.accesible}
        opciones={opcionesAccesible} error={errores.accesible}
        onCambio={(valor) => onCambio({ accesible: valor as typeof valores.accesible })}
      />
      <CampoUbicacion valor={valores.ubicacion} error={errores.ubicacion} onCambio={(ubicacion) => onCambio({ ubicacion })} />
      <div>
        <label htmlFor="observaciones" className="label">Observaciones</label>
        <textarea
          id="observaciones" rows={3} className="input" value={valores.observaciones}
          onChange={(e) => onCambio({ observaciones: e.target.value })}
        />
        {errores.observaciones && <p className="text-xs mt-1 text-red-600">{errores.observaciones}</p>}
      </div>
    </div>
  )
}
