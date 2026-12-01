'use client'

import InputFechaAR from './InputFechaAR'
import { ariaError, claseInput } from './estilos-campo'

export { ariaError, claseInput }

interface CampoProps {
  id: string
  label: string
  error?: string
  ayuda?: string
  obligatorio?: boolean
  className?: string
  children: React.ReactNode
}

/** Label + control + ayuda o error. El asterisco marca lo obligatorio (D5). */
export function Campo({ id, label, error, ayuda, obligatorio, className, children }: CampoProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
        {obligatorio && <span className="text-red-600" aria-hidden> *</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-red-600 mt-1">{error}</p>
      ) : (
        ayuda && <p className="text-xs text-text-secondary mt-1">{ayuda}</p>
      )}
    </div>
  )
}

type Base = Omit<CampoProps, 'children'> & { valor: string; onCambio: (valor: string) => void }

export function CampoTexto({
  valor, onCambio, inputMode, type = 'text', autoComplete, maxLength, ...campo
}: Base & {
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']
  type?: string
  autoComplete?: string
  maxLength?: number
}) {
  return (
    <Campo {...campo}>
      <input
        id={campo.id} type={type} value={valor} onChange={(e) => onCambio(e.target.value)}
        inputMode={inputMode} autoComplete={autoComplete ?? 'off'} maxLength={maxLength}
        className={claseInput(campo.error)} {...ariaError(campo.id, campo.error)}
      />
    </Campo>
  )
}

export function CampoSelect({ valor, onCambio, opciones, ...campo }: Base & { opciones: readonly string[] }) {
  return (
    <Campo {...campo}>
      <select
        id={campo.id} value={valor} onChange={(e) => onCambio(e.target.value)}
        className={claseInput(campo.error)} {...ariaError(campo.id, campo.error)}
      >
        <option value="">Elegí una opción</option>
        {opciones.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </Campo>
  )
}

export function CampoFecha({ valor, onCambio, ...campo }: Base) {
  return (
    <Campo {...campo} ayuda={campo.ayuda ?? 'dd/mm/aaaa'}>
      <InputFechaAR id={campo.id} valor={valor} onCambio={onCambio} error={campo.error} />
    </Campo>
  )
}
