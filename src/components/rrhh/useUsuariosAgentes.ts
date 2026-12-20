'use client'

import { useCallback, useEffect, useState } from 'react'
import type { UsuarioAgente } from '@/lib/rrhh/tipos'
import { mensajeDeError as mensajeDe, pedirApiRrhh } from './api-cliente'

const API = '/api/rrhh/admin/usuarios'

export type AccionUsuario = 'reset' | 'activar' | 'desactivar'

/** Contraseña recién generada: se muestra una sola vez. */
export interface PasswordGenerada {
  email: string
  password: string
  /** Advertencia sobre el email (p. ej., ya es usuario de un municipio). */
  aviso?: string
}

const pedir = <T,>(metodo: string, cuerpo?: unknown) => pedirApiRrhh<T>(API, metodo, cuerpo)

export function useUsuariosAgentes() {
  const [usuarios, setUsuarios] = useState<UsuarioAgente[]>([])
  const [estado, setEstado] = useState<'cargando' | 'ok' | 'error'>('cargando')
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState<string | null>(null)
  const [passwordGenerada, setPasswordGenerada] = useState<PasswordGenerada | null>(null)

  const cargar = useCallback(async () => {
    setEstado('cargando')
    try {
      setUsuarios(await pedir<UsuarioAgente[]>('GET'))
      setEstado('ok')
    } catch (e) {
      setError(mensajeDe(e))
      setEstado('error')
    }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  const ejecutar = useCallback(async (clave: string, fn: () => Promise<PasswordGenerada | void>) => {
    setOcupado(clave)
    setError('')
    try {
      const generada = await fn()
      if (generada) setPasswordGenerada(generada)
      await cargar()
      return true
    } catch (e) {
      setError(mensajeDe(e))
      return false
    } finally {
      setOcupado(null)
    }
  }, [cargar])

  const crear = (datos: { email: string; apellido: string; nombres: string }) =>
    ejecutar('alta', () => pedir<PasswordGenerada>('POST', datos))

  const aplicarAccion = (email: string, accion: AccionUsuario) =>
    ejecutar(email, async () => {
      const r = await pedir<PasswordGenerada | { email: string }>('PATCH', { email, accion })
      return 'password' in r ? r : undefined
    })

  return {
    usuarios, estado, error, ocupado, passwordGenerada,
    cargar, crear, aplicarAccion,
    cerrarPassword: () => setPasswordGenerada(null),
  }
}
