'use client'

import { signIn } from 'next-auth/react'
import { useState } from 'react'
import Button from '@/components/ui/Button'
import CampoTexto from './admin/CampoTexto'

// /m decide la pantalla según la sesión.
const DESTINO = '/m'

// Mismo mensaje para todo: no revela si el email existe, está inactivo o bloqueado.
const ERROR_CREDENCIALES =
  'No se pudo ingresar. Revisá el email y la contraseña. Tras 5 intentos fallidos el usuario se bloquea: pedile una contraseña nueva al administrador de tu municipio.'

export default function FormLoginMunicipio() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [ingresando, setIngresando] = useState(false)
  const [error, setError] = useState('')

  async function ingresar(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setIngresando(true)
    try {
      const resultado = await signIn('credentials', {
        email: email.trim().toLowerCase(), password, ambito: 'municipio', redirect: false,
      })
      if (!resultado?.error) {
        // Queda "Ingresando…" hasta que cargue la pantalla siguiente.
        window.location.href = DESTINO
        return
      }
      setError(ERROR_CREDENCIALES)
    } catch {
      setError('No se pudo conectar. Revisá tu internet y probá de nuevo.')
    }
    setIngresando(false)
  }

  return (
    <form onSubmit={ingresar} className="space-y-4">
      <CampoTexto
        id="email" etiqueta="Email" type="email" required autoComplete="email" inputMode="email"
        value={email} onChange={(e) => setEmail(e.target.value)}
      />
      <CampoTexto
        id="password" etiqueta="Contraseña" type={visible ? 'text' : 'password'} required autoComplete="current-password"
        value={password} onChange={(e) => setPassword(e.target.value)}
      />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="h-4 w-4 accent-primary" />
        Mostrar contraseña
      </label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <Button type="submit" loading={ingresando} className="w-full disabled:opacity-60">
        {ingresando ? 'Ingresando…' : 'Ingresar'}
      </Button>
      {ingresando && <p className="text-xs text-text-secondary text-center">Puede tardar unos segundos.</p>}
    </form>
  )
}
