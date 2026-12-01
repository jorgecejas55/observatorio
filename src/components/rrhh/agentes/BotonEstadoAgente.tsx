'use client'

import { useState } from 'react'
import { mensajeDeError, pedirApiRrhh } from '../api-cliente'

/**
 * Baja/alta del agente en el padrón. Una baja no borra datos ni licencias, y no
 * le quita el acceso: eso se hace en Usuarios (desactivar).
 */
export default function BotonEstadoAgente({ idAgente, estadoInicial }: { idAgente: string; estadoInicial: string }) {
  const [estado, setEstado] = useState(estadoInicial)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const deBaja = estado === 'baja'

  async function cambiar() {
    setEnviando(true)
    setError('')
    try {
      const nuevo = deBaja ? 'activo' : 'baja'
      await pedirApiRrhh('/api/rrhh/admin/agentes', 'PATCH', { idAgente, estado: nuevo })
      setEstado(nuevo)
    } catch (e) {
      setError(mensajeDeError(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      {deBaja && <span className="badge bg-gray-200 text-gray-700">De baja</span>}
      <button type="button" onClick={cambiar} disabled={enviando} className="btn-ghost text-sm disabled:opacity-50">
        {enviando ? 'Guardando…' : deBaja ? 'Reactivar en el padrón' : 'Dar de baja del padrón'}
      </button>
      {error && <span role="alert" className="text-xs text-red-600">{error}</span>}
    </div>
  )
}
