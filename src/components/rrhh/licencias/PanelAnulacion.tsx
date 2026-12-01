'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { mensajeDeError, pedirApiRrhh } from '../api-cliente'

/** Anular = baja lógica con motivo (§6). Pide confirmación en la misma tarjeta, sin diálogos del navegador. */
export default function PanelAnulacion({ idLicencia }: { idLicencia: string }) {
  const router = useRouter()
  const [abierto, setAbierto] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  async function anular() {
    if (motivo.trim().length < 3) {
      setError('Indicá el motivo de la anulación.')
      return
    }
    setEnviando(true)
    setError('')
    try {
      await pedirApiRrhh(`/api/rrhh/admin/licencias/${idLicencia}`, 'PATCH', { motivo })
      router.push('/rrhh/admin/licencias')
      router.refresh()
    } catch (e) {
      setError(mensajeDeError(e))
      setEnviando(false)
    }
  }

  if (!abierto) {
    return (
      <button type="button" onClick={() => setAbierto(true)} className="btn-ghost text-sm text-red-600">
        <i className="fa-solid fa-ban" /> Anular licencia
      </button>
    )
  }

  return (
    <div className="card p-4 border border-red-200 space-y-3">
      <label htmlFor="motivo-anulacion" className="label">Motivo de la anulación</label>
      <textarea id="motivo-anulacion" rows={2} maxLength={300} value={motivo} onChange={(e) => setMotivo(e.target.value)} className="input" />
      <p className="text-xs text-text-secondary">La licencia no se borra: queda marcada como anulada y deja de contar en las métricas.</p>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={anular} disabled={enviando} className="btn-primary bg-red-600 hover:bg-red-700 text-sm disabled:opacity-50">
          {enviando ? 'Anulando…' : 'Confirmar anulación'}
        </button>
        <button type="button" onClick={() => setAbierto(false)} className="btn-ghost text-sm">Cancelar</button>
      </div>
    </div>
  )
}
