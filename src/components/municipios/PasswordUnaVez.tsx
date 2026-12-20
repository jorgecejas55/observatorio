'use client'

import { useState } from 'react'

/** Contraseña recién generada, con botón para copiarla. */
export default function PasswordUnaVez({ password }: { password: string }) {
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
    <div className="flex flex-wrap items-center gap-2">
      <code className="text-lg font-mono bg-gray-100 px-3 py-2 rounded select-all">{password}</code>
      <button type="button" onClick={copiar} className="btn-outline">
        <i className={`fa-solid ${copiado ? 'fa-check' : 'fa-copy'}`} />
        {copiado ? 'Copiada' : 'Copiar'}
      </button>
    </div>
  )
}
