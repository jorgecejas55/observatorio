import type { Alojamiento } from '@/lib/municipios/alojamientos'

export interface Filtros {
  texto: string
  tipo: string
  incluirInactivos: boolean
}

const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

/** Busca por nombre o localidad, sin distinguir tildes. Ordena por nombre. */
export function filtrarAlojamientos(alojamientos: Alojamiento[], { texto, tipo, incluirInactivos }: Filtros) {
  const buscado = normalizar(texto)
  return alojamientos
    .filter((a) => incluirInactivos || a.activo)
    .filter((a) => !tipo || a.tipo === tipo)
    .filter((a) => normalizar(`${a.nombre} ${a.localidad}`).includes(buscado))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}
