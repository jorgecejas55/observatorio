'use client'

import { useState } from 'react'
import type { PasswordGenerada } from './useUsuariosAgentes'

interface Props extends PasswordGenerada {
  onCerrar: () => void
}

export default function AvisoPasswordGenerada({ email, password, onCerrar }: Props) {
  const [copiado, setCopiado] = useState(false)

  async function copiar() {
    try {
      await navigator.clipboard.writeText(password)
      setCopiado(true)
    } catch {
      // Sin permiso de portapapeles: la contraseña queda visible para copiarla a mano.
      setCopiado(false)
    }
  }

  return (
    <div role="status" className="card p-4 border-2 border-primary">
      <p className="text-sm text-text-primary mb-2">
        Contraseña de <strong>{email}</strong>. <strong>Se muestra una sola vez</strong>: copiala y pasásela al agente.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <code className="text-lg font-mono bg-gray-100 px-3 py-2 rounded select-all">{password}</code>
        <button onClick={copiar} className="btn-primary text-sm">
          <i className={`fa-solid ${copiado ? 'fa-check' : 'fa-copy'}`} />
          {copiado ? 'Copiada' : 'Copiar'}
        </button>
        <button onClick={onCerrar} className="btn-ghost text-sm">Listo</button>
      </div>
    </div>
  )
}
