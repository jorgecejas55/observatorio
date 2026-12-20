'use client'

import { signOut } from 'next-auth/react'
import { useState } from 'react'

export default function BotonSalir() {
  const [saliendo, setSaliendo] = useState(false)

  function salir() {
    setSaliendo(true)
    signOut({ callbackUrl: '/m/login' }).catch(() => setSaliendo(false))
  }

  return (
    <button type="button" onClick={salir} disabled={saliendo} className="shrink-0 text-sm px-3 py-2 rounded-lg border border-current">
      <i className={`fa-solid ${saliendo ? 'fa-spinner fa-spin' : 'fa-right-from-bracket'} mr-1.5`} aria-hidden />
      {saliendo ? 'Saliendo…' : 'Salir'}
    </button>
  )
}
