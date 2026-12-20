'use client'

import Link from 'next/link'
import type { Municipio } from '@/lib/municipios/tipos'
import PasswordUnaVez from '../PasswordUnaVez'

export interface ResultadoAlta {
  municipio: Municipio
  email: string
  password: string
}

export default function AltaExitosa({ municipio, email, password }: ResultadoAlta) {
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
      <PasswordUnaVez password={password} />
      <p className="text-sm">Entra por <strong>/m/login</strong>.</p>
      <div className="flex flex-wrap gap-2">
        <Link href={`/admin/municipios/${municipio.id}`} className="btn-primary">Cargar el logo</Link>
        <Link href="/admin/municipios" className="btn-ghost">Volver al listado</Link>
      </div>
    </div>
  )
}
