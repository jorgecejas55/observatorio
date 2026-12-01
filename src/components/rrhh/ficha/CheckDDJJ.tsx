'use client'

interface Props {
  texto: string
  aceptada: boolean
  error?: string
  onCambiar: (aceptada: boolean) => void
}

/** Checkbox obligatorio de la Declaración Jurada (plan §5). Nunca viene tildado. */
export default function CheckDDJJ({ texto, aceptada, error, onCambiar }: Props) {
  return (
    <div>
      <label
        htmlFor="ddjj"
        className={`flex items-start gap-3 rounded-xl border p-3 text-sm text-text-primary ${
          error ? 'border-red-500 bg-red-50' : 'border-amber-300 bg-amber-50'
        }`}
      >
        <input
          id="ddjj" type="checkbox" checked={aceptada} onChange={(e) => onCambiar(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0" aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'ddjj-error' : undefined}
        />
        <span>{texto}</span>
      </label>
      {error && <p id="ddjj-error" className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  )
}
