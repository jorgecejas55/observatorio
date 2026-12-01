'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'

const DESTINO = '/rrhh'

export default function FormLoginRrhh() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mostrarPassword, setMostrarPassword] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  async function ingresar(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      const resultado = await signIn('credentials', {
        email: email.trim().toLowerCase(),
        password,
        callbackUrl: DESTINO,
        redirect: false,
      })
      if (resultado?.error) {
        // Mismo mensaje para todo: no revela si el email existe o está bloqueado.
        setError('No se pudo ingresar. Revisá los datos; tras 5 intentos fallidos el usuario se bloquea y hay que pedir una contraseña nueva.')
        return
      }
      window.location.href = resultado?.url ?? DESTINO
    } catch {
      setError('No se pudo conectar. Probá de nuevo en unos segundos.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={ingresar} className="space-y-4">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email" type="email" required autoComplete="email" inputMode="email"
            value={email} onChange={(e) => setEmail(e.target.value)}
            className="input" placeholder="nombre@ejemplo.com"
          />
        </div>
        <div>
          <label htmlFor="password" className="label">Contraseña</label>
          <div className="relative">
            <input
              id="password" type={mostrarPassword ? 'text' : 'password'} required autoComplete="current-password"
              value={password} onChange={(e) => setPassword(e.target.value)} className="input pr-11"
            />
            <button
              type="button" onClick={() => setMostrarPassword((v) => !v)}
              aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className="absolute right-0 top-0 h-full w-11 text-gray-400 hover:text-gray-600"
            >
              <i className={`fa-solid ${mostrarPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
            </button>
          </div>
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={cargando} className="btn-primary w-full disabled:opacity-50">
          {cargando ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>

      <div className="border-t pt-4 text-center">
        <p className="text-xs text-text-secondary mb-2">¿Administrás RRHH con tu cuenta de Google?</p>
        <button onClick={() => signIn('google', { callbackUrl: DESTINO })} className="btn-outline w-full">
          <i className="fa-brands fa-google" />
          Ingresar con Google
        </button>
      </div>
    </div>
  )
}
