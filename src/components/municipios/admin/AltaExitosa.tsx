'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { Municipio } from '@/lib/municipios/tipos'

export interface ResultadoAlta {
  municipio: Municipio
  email: string
  password: string
}

export default function AltaExitosa({ municipio, email, password }: ResultadoAlta) {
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
    <div role="status" className="card p-5 border-2 border-primary space-y-4">
      <h3 className="font-semibold text-lg">
        <i className="fa-solid fa-circle-check text-green-600 mr-2" />
        {municipio.nombre} ya está dado de alta
      </h3>
      <p className="text-sm">
        Contraseña de <strong className="break-all">{email}</strong> (admin municipal).{' '}
        <strong>Se muestra una sola vez</strong>: copiala antes de salir.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <code className="text-lg font-mono bg-gray-100 px-3 py-2 rounded select-all">{password}</code>
        <button type="button" onClick={copiar} className="btn-outline">
          <i className={`fa-solid ${copiado ? 'fa-check' : 'fa-copy'}`} />
          {copiado ? 'Copiada' : 'Copiar'}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href={`/admin/municipios/${municipio.id}`} className="btn-primary">Cargar el logo</Link>
        <Link href="/admin/municipios" className="btn-ghost">Volver al listado</Link>
      </div>
    </div>
  )
}
