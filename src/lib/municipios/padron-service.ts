/** Padrón de alojamientos de un municipio. El `municipioId` viene siempre del gate. Solo servidor. */

import { revalidateTag, unstable_cache } from 'next/cache'
import type { Alojamiento, DatosAlojamiento } from './alojamientos'
import { llamarMunicipios } from './gasClient'

const REVALIDAR_S = 1800

// Drive es lento para archivos: más margen que una lectura común.
const TIMEOUT_FOTO_MS = 50000

/** Alojamiento sobre el que se actúa y quién lo hace. */
export interface ObjetivoAlojamiento {
  municipioId: string
  id: string
  actor: string
}

export interface ArchivoBase64 {
  base64: string
  mime: string
}

const tagPadron = (municipioId: string) => `mun-${municipioId}-padron`

export function listarAlojamientos(municipioId: string): Promise<Alojamiento[]> {
  return unstable_cache(
    () => llamarMunicipios<Alojamiento[]>('padron/listar', { municipioId }),
    ['municipios-padron', municipioId],
    { revalidate: REVALIDAR_S, tags: [tagPadron(municipioId)] },
  )()
}

export async function obtenerAlojamiento(municipioId: string, id: string): Promise<Alojamiento | null> {
  return (await listarAlojamientos(municipioId)).find((a) => a.id === id) ?? null
}

/** Invalida también si falla: un timeout no dice si el GAS llegó a guardar. */
async function escribir(
  accion: string,
  objetivo: ObjetivoAlojamiento,
  payload: object,
  timeoutMs?: number,
): Promise<Alojamiento> {
  try {
    return await llamarMunicipios<Alojamiento>(accion, { ...payload, ...objetivo }, timeoutMs)
  } finally {
    revalidateTag(tagPadron(objetivo.municipioId))
  }
}

export function crearAlojamiento(objetivo: ObjetivoAlojamiento, datos: DatosAlojamiento) {
  return escribir('padron/crear', objetivo, { datos })
}

export function editarAlojamiento(objetivo: ObjetivoAlojamiento, datos: DatosAlojamiento) {
  return escribir('padron/editar', objetivo, { datos })
}

export function cambiarEstadoAlojamiento(objetivo: ObjetivoAlojamiento, activo: boolean) {
  return escribir('padron/set-activo', objetivo, { activo })
}

/** `soloPropios`: rechaza si el alojamiento lo cargó otra persona. */
export function subirFoto(objetivo: ObjetivoAlojamiento, archivo: ArchivoBase64, soloPropios: boolean) {
  return escribir('padron/subir-foto', objetivo, { ...archivo, soloPropios }, TIMEOUT_FOTO_MS)
}

export function quitarFoto(objetivo: ObjetivoAlojamiento, fileId: string) {
  return escribir('padron/quitar-foto', objetivo, { fileId })
}

export function obtenerFoto(municipioId: string, fileId: string): Promise<ArchivoBase64> {
  return llamarMunicipios<ArchivoBase64>('padron/foto', { municipioId, fileId })
}
