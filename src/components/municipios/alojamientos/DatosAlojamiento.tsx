import { ACCESIBLE, etiquetaTipo, valoresDe, type Alojamiento } from '@/lib/municipios/alojamientos'

interface Props {
  alojamiento: Alojamiento
  /** Sin valor = no puede editar. */
  onEditar?: () => void
}

/** Datos guardados, en solo lectura. */
export default function DatosAlojamiento({ alojamiento, onEditar }: Props) {
  const v = valoresDe(alojamiento)
  const filas: [string, string][] = [
    ['Tipo', etiquetaTipo(v.tipo)], ['Categoría', v.categoria], ['Localidad', v.localidad], ['Dirección', v.direccion],
    ['Habitaciones o unidades', v.capacidad_hab], ['Plazas', v.capacidad_plazas], ['Teléfono', v.telefono], ['Email', v.email],
    ['Web o red social', v.web], ['Ubicación', v.ubicacion], ['Accesible', ACCESIBLE[v.accesible]], ['Observaciones', v.observaciones],
  ]
  return (
    <section className="card p-5">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="font-semibold">Datos del alojamiento</h2>
        {onEditar && (
          <button type="button" onClick={onEditar} className="btn-outline text-sm">
            <i className="fa-solid fa-pen" aria-hidden /> Editar datos
          </button>
        )}
      </div>
      <dl className="grid gap-3 sm:grid-cols-2 text-sm">
        {filas.map(([etiqueta, valor]) => (
          <div key={etiqueta}>
            <dt className="text-xs text-text-secondary">{etiqueta}</dt>
            <dd className="break-words">{valor || 'Sin dato'}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
