import { etiquetaTipo, TIPOS_ALOJAMIENTO } from '@/lib/municipios/alojamientos'
import type { Filtros } from './filtrar'

interface Props {
  filtros: Filtros
  onCambio: (cambios: Partial<Filtros>) => void
}

export default function FiltrosAlojamientos({ filtros, onCambio }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_14rem_auto] sm:items-center">
      <input
        type="search" aria-label="Buscar por nombre o localidad" placeholder="Buscar por nombre o localidad"
        className="input" value={filtros.texto} onChange={(e) => onCambio({ texto: e.target.value })}
      />
      <select aria-label="Tipo" className="input" value={filtros.tipo} onChange={(e) => onCambio({ tipo: e.target.value })}>
        <option value="">Todos los tipos</option>
        {TIPOS_ALOJAMIENTO.map((t) => <option key={t} value={t}>{etiquetaTipo(t)}</option>)}
      </select>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox" className="h-4 w-4 accent-primary" checked={filtros.incluirInactivos}
          onChange={(e) => onCambio({ incluirInactivos: e.target.checked })}
        />
        Ver inactivos
      </label>
    </div>
  )
}
