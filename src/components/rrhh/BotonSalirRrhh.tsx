'use client'

import { signOut } from 'next-auth/react'

export default function BotonSalirRrhh() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: '/rrhh/login' })}
      className="shrink-0 text-sm px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25"
    >
      <i className="fa-solid fa-right-from-bracket mr-1.5" />
      Salir
    </button>
  )
}
