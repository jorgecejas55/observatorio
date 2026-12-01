'use client'

import { useState } from 'react'
import { formatearFechaCorta } from '@/lib/formato-fechas'
import { mensajeDeError, pedirApiRrhh } from '../api-cliente'

interface Props {
  admin: string
  fecha: string
  onVisto: () => void
}

/** §5.1: "Tu ficha fue actualizada por {admin} el {fecha}". No obliga a nada; se cierra con Entendido. */
export default function AvisoCargaAsistida({ admin, fecha, onVisto }: Props) {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  async function entendido() {
    setEnviando(true)
    try {
      await pedirApiRrhh('/api/rrhh/mi-ficha', 'POST', { accion: 'aviso-visto' })
      onVisto()
    } catch (e) {
      setError(mensajeDeError(e))
      setEnviando(false)
    }
  }

  return (
    <div role="status" className="card p-4 border-l-4 border-l-primary">
      <p className="text-sm text-text-primary">
        <i className="fa-solid fa-user-pen text-primary mr-2" aria-hidden />
        Tu ficha fue actualizada por <strong>{admin}</strong> el {formatearFechaCorta(fecha)}. Revisá los datos.
      </p>
      <button type="button" onClick={entendido} disabled={enviando} className="btn-outline text-sm mt-3 disabled:opacity-50">
        {enviando ? 'Guardando…' : 'Entendido'}
      </button>
      {error && <p role="alert" className="text-xs text-red-600 mt-2">{error}</p>}
    </div>
  )
}
