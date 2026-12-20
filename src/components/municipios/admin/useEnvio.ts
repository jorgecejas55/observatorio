'use client'

import { useState } from 'react'
import { mensajeDeError } from '@/components/rrhh/api-cliente'
import { ErrorApi } from '../api-cliente'

/** Estado común de un envío: en curso, error general y errores por campo. */
export function useEnvio() {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [errores, setErrores] = useState<Record<string, string>>({})

  /** Devuelve el resultado, o null si falló (el error queda en el estado). */
  async function enviar<T>(fn: () => Promise<T>): Promise<T | null> {
    setEnviando(true)
    setError('')
    setErrores({})
    try {
      return await fn()
    } catch (e) {
      setError(mensajeDeError(e))
      if (e instanceof ErrorApi) setErrores(e.errores)
      return null
    } finally {
      setEnviando(false)
    }
  }

  return { enviando, error, errores, enviar }
}
