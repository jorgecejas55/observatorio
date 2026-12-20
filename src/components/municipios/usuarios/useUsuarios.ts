'use client'

import { useCallback, useEffect, useState } from 'react'
import { mensajeDeError } from '@/components/rrhh/api-cliente'
import type { UsuarioMunicipal } from '@/lib/municipios/tipos'
import { pedirApi } from '../api-cliente'

/** Listado de usuarios del municipio. `reemplazar` evita recargarlo después de cada cambio. */
export function useUsuarios(url: string) {
  const [usuarios, setUsuarios] = useState<UsuarioMunicipal[] | null>(null)
  const [error, setError] = useState('')

  const cargar = useCallback(async () => {
    setError('')
    try {
      setUsuarios(await pedirApi<UsuarioMunicipal[]>(url))
    } catch (e) {
      setError(mensajeDeError(e))
    }
  }, [url])

  useEffect(() => { cargar() }, [cargar])

  const agregar = (nuevo: UsuarioMunicipal) => setUsuarios((previos) => previos && [...previos, nuevo])
  const reemplazar = (nuevo: UsuarioMunicipal) =>
    setUsuarios((previos) => previos && previos.map((u) => (u.email === nuevo.email ? nuevo : u)))

  return { usuarios, error, cargar, agregar, reemplazar }
}
