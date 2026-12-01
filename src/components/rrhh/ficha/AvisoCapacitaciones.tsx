'use client'

import { useState } from 'react'
import { mensajeDeError, pedirApiRrhh } from '../api-cliente'

interface Props {
  onRevisar: () => void
  onConfirmado: (fechaRevision: string) => void
}

/** Aviso de los 90 días (plan §4.4): revisar o confirmar las capacitaciones sin cambios. */
export default function AvisoCapacitaciones({ onRevisar, onConfirmado }: Props) {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  async function confirmar() {
    setEnviando(true)
    setError('')
    try {
      const r = await pedirApiRrhh<{ fecha_revision_capacitaciones: string }>(
        '/api/rrhh/mi-ficha', 'POST', { accion: 'confirmar-capacitaciones' },
      )
      onConfirmado(r.fecha_revision_capacitaciones)
    } catch (e) {
      setError(mensajeDeError(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div role="status" className="card p-4 border-l-4 border-l-amber-400">
      <p className="text-sm text-text-primary">
        <i className="fa-solid fa-graduation-cap text-amber-500 mr-2" aria-hidden />
        <strong>Revisá y confirmá tus capacitaciones.</strong> Pasaron más de 3 meses desde la última revisión.
      </p>
      <div className="flex flex-wrap gap-2 mt-3">
        <button type="button" onClick={onRevisar} className="btn-outline text-sm">Revisar</button>
        <button type="button" onClick={confirmar} disabled={enviando} className="btn-ghost text-sm disabled:opacity-50">
          {enviando ? 'Confirmando…' : 'Confirmar sin cambios'}
        </button>
      </div>
      {error && <p role="alert" className="text-xs text-red-600 mt-2">{error}</p>}
    </div>
  )
}
