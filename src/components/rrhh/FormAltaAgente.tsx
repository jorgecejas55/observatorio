'use client'

import { useState } from 'react'

interface Props {
  onCrear: (datos: { email: string; apellido: string; nombres: string }) => Promise<boolean>
  enviando: boolean
}

const VACIO = { email: '', apellido: '', nombres: '' }

export default function FormAltaAgente({ onCrear, enviando }: Props) {
  const [datos, setDatos] = useState(VACIO)

  function cambiar(campo: keyof typeof VACIO) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setDatos((d) => ({ ...d, [campo]: e.target.value }))
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    if (await onCrear(datos)) setDatos(VACIO)
  }

  return (
    <form onSubmit={enviar} className="card p-4">
      <h2 className="font-semibold text-text-primary mb-3">Nuevo agente</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="alta-apellido" className="label">Apellido</label>
          <input id="alta-apellido" required value={datos.apellido} onChange={cambiar('apellido')} className="input" />
        </div>
        <div>
          <label htmlFor="alta-nombres" className="label">Nombres</label>
          <input id="alta-nombres" required value={datos.nombres} onChange={cambiar('nombres')} className="input" />
        </div>
        <div>
          <label htmlFor="alta-email" className="label">Email</label>
          <input
            id="alta-email" type="email" required inputMode="email" autoComplete="off"
            value={datos.email} onChange={cambiar('email')} className="input"
          />
        </div>
      </div>
      <p className="text-xs text-text-secondary mt-3">
        La contraseña se genera automáticamente y se muestra una sola vez para que se la pases al agente.
      </p>
      <button type="submit" disabled={enviando} className="btn-primary mt-3 w-full sm:w-auto disabled:opacity-50">
        <i className="fa-solid fa-user-plus" />
        {enviando ? 'Creando…' : 'Dar de alta'}
      </button>
    </form>
  )
}
