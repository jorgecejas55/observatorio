import type { InputHTMLAttributes } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  etiqueta: string
  ayuda?: string
  error?: string
}

export default function CampoTexto({ id, etiqueta, ayuda, error, ...input }: Props) {
  const mensaje = error ?? ayuda
  return (
    <div>
      <label htmlFor={id} className="label">{etiqueta}</label>
      <input
        id={id} className="input disabled:bg-gray-100" aria-invalid={!!error}
        aria-describedby={mensaje ? `${id}-mensaje` : undefined} {...input}
      />
      {mensaje && (
        <p id={`${id}-mensaje`} className={`text-xs mt-1 ${error ? 'text-red-600' : 'text-text-secondary'}`}>{mensaje}</p>
      )}
    </div>
  )
}
