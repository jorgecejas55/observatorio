'use client'

import { useState } from 'react'
import { MAX_BYTES_CONSTANCIA } from '@/lib/rrhh/licencia-schema'
import { prepararConstancia } from './comprimirImagen'

interface Props {
  archivo: File | null
  onCambiar: (archivo: File | null) => void
  /** Hay una constancia guardada (en edición): se reemplaza si se elige otra. */
  existente?: boolean
}

/** Constancia opcional: imagen (se comprime) o PDF de hasta 4 MB (§7). En el celular abre la cámara. */
export default function SubidaConstancia({ archivo, onCambiar, existente }: Props) {
  const [error, setError] = useState('')
  const [procesando, setProcesando] = useState(false)

  async function elegir(e: React.ChangeEvent<HTMLInputElement>) {
    const original = e.target.files?.[0]
    e.target.value = ''
    if (!original) return
    setError('')
    setProcesando(true)
    try {
      const listo = await prepararConstancia(original)
      if (listo.size > MAX_BYTES_CONSTANCIA) {
        setError('El archivo supera los 4 MB.')
        return
      }
      onCambiar(listo)
    } catch {
      setError('No se pudo leer el archivo. Probá con otra imagen o un PDF.')
    } finally {
      setProcesando(false)
    }
  }

  return (
    <div>
      <p className="label">Constancia (opcional)</p>
      {existente && !archivo && <p className="text-xs text-text-secondary mb-2">Ya tiene una constancia. Si elegís otra, la reemplaza.</p>}
      <div className="flex flex-wrap gap-2">
        <label className="btn-outline text-sm cursor-pointer">
          <i className="fa-solid fa-camera" /> Sacar foto
          <input type="file" accept="image/*" capture="environment" onChange={elegir} className="sr-only" />
        </label>
        <label className="btn-outline text-sm cursor-pointer">
          <i className="fa-solid fa-paperclip" /> Elegir archivo
          <input type="file" accept="image/*,application/pdf" onChange={elegir} className="sr-only" />
        </label>
      </div>
      {procesando && <p className="text-xs text-text-secondary mt-1">Preparando archivo…</p>}
      {archivo && (
        <p className="text-sm text-text-primary mt-2">
          <i className="fa-solid fa-file mr-1" aria-hidden />{archivo.name} ({Math.round(archivo.size / 1024)} KB)
          <button type="button" onClick={() => onCambiar(null)} className="btn-ghost text-xs ml-2">Quitar</button>
        </p>
      )}
      {error && <p role="alert" className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  )
}
