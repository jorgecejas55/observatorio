'use client'

import { useEffect, useState } from 'react'
import { mensajeDeError } from '@/components/rrhh/api-cliente'
import { prepararConstancia as comprimirImagen } from '@/components/rrhh/licencias/comprimirImagen'
import { pedirApi } from '../api-cliente'

// Más que el máximo del servidor (60 s), para recibir siempre su respuesta.
const TIMEOUT_MS = 65000

export interface Progreso {
  actual: number
  total: number
}

/** Pide confirmación del navegador si se intenta salir con fotos a medio subir. */
function useAvisoAlSalir(activo: boolean) {
  useEffect(() => {
    if (!activo) return
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [activo])
}

/** Sube de a una, para no saturar el GAS ni perder todas si se corta la señal. */
export function useSubidaFotos(urlSubida: string, onSubida: (fotos: string[]) => void) {
  const [progreso, setProgreso] = useState<Progreso | null>(null)
  const [fallidas, setFallidas] = useState<File[]>([])
  const [error, setError] = useState('')
  useAvisoAlSalir(progreso !== null)

  async function subirUna(archivo: File) {
    const cuerpo = new FormData()
    cuerpo.append('archivo', await comprimirImagen(archivo))
    const { fotos } = await pedirApi<{ fotos: string[] }>(urlSubida, 'POST', cuerpo, TIMEOUT_MS)
    onSubida(fotos)
  }

  /** Devuelve cuántas se subieron. */
  async function subir(archivos: File[]): Promise<number> {
    const pendientes: File[] = []
    setError('')
    setFallidas([])
    for (const [i, archivo] of archivos.entries()) {
      setProgreso({ actual: i + 1, total: archivos.length })
      try {
        await subirUna(archivo)
      } catch (e) {
        pendientes.push(archivo)
        setError(mensajeDeError(e))
      }
    }
    setProgreso(null)
    setFallidas(pendientes)
    return archivos.length - pendientes.length
  }

  return { progreso, fallidas, error, subir }
}
