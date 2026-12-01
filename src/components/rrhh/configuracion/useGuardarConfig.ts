'use client'

import { useState } from 'react'
import { ErrorApiRrhh, mensajeDeError, pedirApiRrhh } from '../api-cliente'

const API = '/api/rrhh/admin/configuracion'

/** Guarda un artículo o un ítem de catálogo y expone estado de envío y errores por campo. */
export function useGuardarConfig() {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [guardado, setGuardado] = useState(false)

  async function guardar(cuerpo: Record<string, unknown>): Promise<boolean> {
    setEnviando(true)
    setError('')
    setErrores({})
    setGuardado(false)
    try {
      await pedirApiRrhh(API, 'POST', cuerpo)
      setGuardado(true)
      return true
    } catch (e) {
      setError(mensajeDeError(e))
      if (e instanceof ErrorApiRrhh && e.errores) setErrores(e.errores)
      return false
    } finally {
      setEnviando(false)
    }
  }

  return { guardar, enviando, error, errores, guardado }
}
