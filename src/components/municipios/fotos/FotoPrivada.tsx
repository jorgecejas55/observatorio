'use client'

import { useState } from 'react'
import { mensajeDeError } from '@/components/rrhh/api-cliente'
import { pedirApi } from '../api-cliente'

interface Props {
  src: string
  numero: number
  /** Sin valor = no se puede quitar. */
  urlQuitar?: string
  onQuitada: (fotos: string[]) => void
}

export default function FotoPrivada({ src, numero, urlQuitar, onQuitada }: Props) {
  const [estado, setEstado] = useState<'cargando' | 'lista' | 'error'>('cargando')
  const [confirmando, setConfirmando] = useState(false)
  const [quitando, setQuitando] = useState(false)
  const [error, setError] = useState('')

  async function quitar(url: string) {
    setQuitando(true)
    setError('')
    try {
      const { fotos } = await pedirApi<{ fotos: string[] }>(url, 'DELETE')
      onQuitada(fotos)
    } catch (e) {
      setError(mensajeDeError(e))
      setQuitando(false)
      setConfirmando(false)
    }
  }

  return (
    <li className="space-y-1">
      <div className={`relative aspect-[4/3] rounded-lg overflow-hidden bg-gray-100 ${estado === 'cargando' ? 'animate-pulse' : ''}`}>
        {estado === 'error'
          ? <p className="p-3 text-xs text-red-600">No se pudo mostrar la foto. Actualizá la página.</p>
          : (
            <a href={src} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element -- ruta privada con sesión: next/image no la puede optimizar */}
              <img
                src={src} alt={`Foto ${numero}`} loading="lazy" className="h-full w-full object-cover"
                onLoad={() => setEstado('lista')} onError={() => setEstado('error')}
              />
            </a>
          )}
      </div>
      {urlQuitar && !confirmando && (
        <button type="button" onClick={() => setConfirmando(true)} className="text-sm text-text-secondary py-1">Quitar</button>
      )}
      {urlQuitar && confirmando && (
        <div className="flex gap-3 text-sm py-1">
          <button type="button" disabled={quitando} onClick={() => quitar(urlQuitar)} className="text-red-600 font-medium">
            {quitando ? 'Quitando…' : 'Sí, quitar'}
          </button>
          {!quitando && <button type="button" onClick={() => setConfirmando(false)}>Cancelar</button>}
        </div>
      )}
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
    </li>
  )
}
