'use client'

import { useState } from 'react'
import Toast from '@/components/shared/Toast'
import type { UsuarioConPassword } from '@/lib/municipios/tipos'
import PasswordUnaVez from '../PasswordUnaVez'
import FilaUsuario, { type ResultadoCambio } from './FilaUsuario'
import FormAltaUsuario from './FormAltaUsuario'
import { useUsuarios } from './useUsuarios'

interface Props {
  slug: string
  emailActual: string
}

function AvisoPassword({ usuario, password, onCerrar }: UsuarioConPassword & { onCerrar: () => void }) {
  return (
    <section role="status" className="card p-5 border-2 border-primary space-y-3">
      <p className="text-sm">
        Contraseña de <strong>{usuario.nombre}</strong> (<span className="break-all">{usuario.email}</span>).{' '}
        <strong>Se muestra una sola vez</strong>: copiala y pasásela. Entra por <strong>/m/login</strong>.
      </p>
      <PasswordUnaVez key={password} password={password} />
      <button type="button" onClick={onCerrar} className="btn-ghost text-sm">Ya la copié</button>
    </section>
  )
}

export default function PanelUsuarios({ slug, emailActual }: Props) {
  const url = `/api/m/${slug}/usuarios`
  const { usuarios, error, cargar, agregar, reemplazar } = useUsuarios(url)
  const [generada, setGenerada] = useState<UsuarioConPassword | null>(null)
  const [mensaje, setMensaje] = useState('')

  function alCrear(creado: UsuarioConPassword) {
    agregar(creado.usuario)
    setGenerada(creado)
    setMensaje('Usuario creado')
  }

  function alCambiar({ usuario, password, mensaje: hecho }: ResultadoCambio) {
    reemplazar(usuario)
    if (password) setGenerada({ usuario, password })
    setMensaje(hecho)
  }

  return (
    <div className="space-y-5">
      {mensaje && <Toast message={mensaje} onClose={() => setMensaje('')} />}
      {generada && <AvisoPassword {...generada} onCerrar={() => setGenerada(null)} />}
      <FormAltaUsuario url={url} onCreado={alCrear} />
      {error && (
        <div role="alert" className="card p-5 text-sm">
          <p className="text-red-600 mb-3">{error}</p>
          <button type="button" onClick={cargar} className="btn-outline">Reintentar</button>
        </div>
      )}
      {!usuarios && !error && <p role="status" className="card p-5 text-sm text-text-secondary animate-pulse">Cargando usuarios…</p>}
      {usuarios && (
        <ul className="card divide-y divide-gray-100">
          {usuarios.map((u) => (
            <FilaUsuario key={u.email} url={url} usuario={u} esActual={u.email === emailActual} onCambio={alCambiar} />
          ))}
        </ul>
      )}
    </div>
  )
}
