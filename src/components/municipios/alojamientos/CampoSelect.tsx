interface Props {
  id: string
  etiqueta: string
  valor: string
  opciones: { valor: string; etiqueta: string }[]
  vacio?: string
  error?: string
  onCambio: (valor: string) => void
}

export default function CampoSelect({ id, etiqueta, valor, opciones, vacio, error, onCambio }: Props) {
  return (
    <div>
      <label htmlFor={id} className="label">{etiqueta}</label>
      <select
        id={id} className="input" value={valor} onChange={(e) => onCambio(e.target.value)}
        aria-invalid={!!error} aria-describedby={error ? `${id}-mensaje` : undefined}
      >
        {vacio && <option value="">{vacio}</option>}
        {opciones.map((o) => <option key={o.valor} value={o.valor}>{o.etiqueta}</option>)}
      </select>
      {error && <p id={`${id}-mensaje`} className="text-xs mt-1 text-red-600">{error}</p>}
    </div>
  )
}
