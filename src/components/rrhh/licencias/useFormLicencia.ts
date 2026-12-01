'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { calcularDiasCorridos, esFechaIsoValida } from '@/lib/rrhh/fechas'
import { licenciaSchema, type LicenciaEntrada } from '@/lib/rrhh/licencia-schema'
import { erroresPorCampo } from '@/lib/rrhh/ficha-schema'
import type { Licencia } from '@/lib/rrhh/tipos'
import { ErrorApiRrhh, mensajeDeError, pedirApiRrhh } from '../api-cliente'

const API = '/api/rrhh/admin/licencias'
const VACIA: LicenciaEntrada = { id_agente: '', articulo_codigo: '', fecha_inicio: '', fecha_fin: '', observaciones: '' }

function desdeLicencia(l: Licencia): LicenciaEntrada {
  const { id_agente, articulo_codigo, fecha_inicio, fecha_fin, observaciones } = l
  return { id_agente, articulo_codigo, fecha_inicio, fecha_fin, observaciones }
}

async function subirArchivo(idLicencia: string, archivo: File) {
  const cuerpo = new FormData()
  cuerpo.append('archivo', archivo)
  const res = await fetch(`${API}/${idLicencia}/constancia`, { method: 'POST', body: cuerpo, signal: AbortSignal.timeout(60000) })
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? 'No se pudo subir la constancia.')
}

/** Días corridos para mostrar mientras se cargan las fechas (null si todavía no se puede calcular). */
export function diasPrevios(inicio: string, fin: string): number | null {
  if (!esFechaIsoValida(inicio) || !esFechaIsoValida(fin) || fin < inicio) return null
  return calcularDiasCorridos(inicio, fin)
}

/** Alta y edición de una licencia; si hay archivo, la constancia se sube después de guardar. */
export function useFormLicencia(inicial: Licencia | null) {
  const router = useRouter()
  const [datos, setDatos] = useState<LicenciaEntrada>(inicial ? desdeLicencia(inicial) : VACIA)
  const [archivo, setArchivo] = useState<File | null>(null)
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [enviando, setEnviando] = useState(false)
  const [mensaje, setMensaje] = useState('')

  function cambiar(campo: keyof LicenciaEntrada, valor: string) {
    setDatos((d) => ({ ...d, [campo]: valor }))
    setErrores((e) => ({ ...e, [campo]: '' }))
  }

  async function guardar() {
    const validado = licenciaSchema.safeParse(datos)
    if (!validado.success) {
      setErrores(erroresPorCampo(validado.error))
      setMensaje('Revisá los campos marcados en rojo.')
      return
    }
    setEnviando(true)
    setMensaje('')
    let idGuardada = inicial?.id_licencia
    try {
      const guardada = await pedirApiRrhh<Licencia>(inicial ? `${API}/${inicial.id_licencia}` : API, inicial ? 'PUT' : 'POST', datos)
      idGuardada = guardada.id_licencia
      if (archivo) await subirArchivo(guardada.id_licencia, archivo)
      router.push('/rrhh/admin/licencias')
      router.refresh()
    } catch (error) {
      setEnviando(false)
      if (error instanceof ErrorApiRrhh && error.errores) setErrores(error.errores)
      // Si la licencia nueva ya se creó y falló solo la constancia, se pasa a editarla para no duplicarla.
      if (!inicial && idGuardada) {
        router.replace(`/rrhh/admin/licencias/${idGuardada}?constancia=error`)
        return
      }
      setMensaje(mensajeDeError(error))
    }
  }

  return { datos, archivo, errores, enviando, mensaje, cambiar, setArchivo, guardar }
}
