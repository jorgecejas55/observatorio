/** Tipos de alojamiento y validación del padrón, compartidos por cliente y API (plan §4.4 bis). */

import { z } from 'zod'

const SIN_CATEGORIA = 'Sin categoría'

/** Los valores coinciden con el padrón de Capital: el cálculo de ocupación los compara como texto. */
export const CATEGORIAS_POR_TIPO: Record<string, string[]> = {
  Hotel: ['1 estrella', '2 estrellas', '3 estrellas', '4 estrellas', '5 estrellas', SIN_CATEGORIA],
  'Apart Hotel': [SIN_CATEGORIA],
  Hostería: [SIN_CATEGORIA],
  Cabañas: [SIN_CATEGORIA],
  Residencial: ["Categoría 'A'", "Categoría 'B'", SIN_CATEGORIA],
  Hospedaje: [SIN_CATEGORIA],
  Hostel: [SIN_CATEGORIA],
  'Bed & Breakfast': ['Alojamiento y Desayuno'],
  Camping: [SIN_CATEGORIA],
  Glamping: [SIN_CATEGORIA],
  'Casa o departamento de alquiler': [SIN_CATEGORIA],
  'Alojamiento rural': [SIN_CATEGORIA],
}

export const TIPOS_ALOJAMIENTO = Object.keys(CATEGORIAS_POR_TIPO)

const ETIQUETAS_TIPO: Record<string, string> = { Glamping: 'Glamping (domos)' }

export const etiquetaTipo = (tipo: string) => ETIQUETAS_TIPO[tipo] ?? tipo

export const MAX_FOTOS = 6
export const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_BYTES_FOTO = 3 * 1024 * 1024

export const ACCESIBLE = { si: 'Sí', no: 'No', '': 'Sin dato' } as const

/** Fila del padrón. Todo texto: vacío = sin dato, distinto de 0. */
export interface Alojamiento {
  id: string
  nombre: string
  tipo: string
  categoria: string
  direccion: string
  localidad: string
  lat: string
  lng: string
  telefono: string
  email: string
  web: string
  capacidad_hab: string
  capacidad_plazas: string
  accesible: string
  observaciones: string
  fotos: string[]
  activo: boolean
  creado_por: string
  fecha_alta: string
  actualizado_por: string
  fecha_actualizacion: string
}

// Catamarca con un margen: detecta coordenadas invertidas o de otra provincia.
const LIMITES = { latMin: -30.5, latMax: -24.8, lngMin: -69.5, lngMax: -64.5 }
const MAX_CAPACIDAD = 5000

const textoCorto = (max: number) => z.string().trim().max(max, `Hasta ${max} caracteres`)

const capacidad = (mensajeSiFalta: string) =>
  z.string().trim()
    .refine((v) => v !== '', mensajeSiFalta)
    .refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= MAX_CAPACIDAD), 'Número entero, desde 1')

/** "-28.4696, -65.7795" (como lo copia Google Maps) → coordenadas; null si no se entiende. */
export function leerUbicacion(texto: string): { lat: string; lng: string } | null {
  const partes = texto.trim().match(/^(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/)
  if (!partes) return null
  const [, lat, lng] = partes
  const { latMin, latMax, lngMin, lngMax } = LIMITES
  const estaEnCatamarca = +lat >= latMin && +lat <= latMax && +lng >= lngMin && +lng <= lngMax
  return estaEnCatamarca ? { lat, lng } : null
}

const camposSchema = z.object({
  nombre: textoCorto(120).min(2, 'Falta el nombre'),
  tipo: z.string().refine((t) => TIPOS_ALOJAMIENTO.includes(t), 'Elegí un tipo'),
  categoria: z.string(),
  localidad: textoCorto(80).min(2, 'Falta la localidad'),
  direccion: textoCorto(150),
  ubicacion: z.string().refine(
    (u) => u.trim() === '' || leerUbicacion(u) !== null,
    'No parece una ubicación de Catamarca. Ejemplo: -28.4696, -65.7795',
  ),
  telefono: textoCorto(60),
  email: z.union([z.literal(''), z.string().trim().toLowerCase().pipe(z.email('Email inválido'))]),
  web: textoCorto(200),
  capacidad_hab: capacidad('Falta la cantidad de habitaciones o unidades'),
  capacidad_plazas: capacidad('Falta la cantidad de plazas'),
  accesible: z.enum(['si', 'no', '']),
  observaciones: textoCorto(500),
})

/** Lo que maneja el formulario: todo texto. */
export type ValoresAlojamiento = z.input<typeof camposSchema>

export const alojamientoSchema = camposSchema
  .refine((a) => CATEGORIAS_POR_TIPO[a.tipo]?.includes(a.categoria) ?? true, {
    path: ['categoria'],
    message: 'Elegí una categoría',
  })
  .transform(({ ubicacion, ...datos }) => ({ ...datos, ...(leerUbicacion(ubicacion) ?? { lat: '', lng: '' }) }))

export type DatosAlojamiento = z.output<typeof alojamientoSchema>

export const idAlojamientoSchema = z.uuid()

export const VALORES_VACIOS: ValoresAlojamiento = {
  nombre: '', tipo: '', categoria: '', localidad: '', direccion: '', ubicacion: '', telefono: '', email: '',
  web: '', capacidad_hab: '', capacidad_plazas: '', accesible: '', observaciones: '',
}

export function valoresDe(a: Alojamiento): ValoresAlojamiento {
  const { nombre, tipo, categoria, localidad, direccion, telefono, email, web, capacidad_hab, capacidad_plazas, observaciones } = a
  return {
    nombre, tipo, categoria, localidad, direccion, telefono, email, web, capacidad_hab, capacidad_plazas, observaciones,
    ubicacion: a.lat && a.lng ? `${a.lat}, ${a.lng}` : '',
    accesible: a.accesible === 'si' || a.accesible === 'no' ? a.accesible : '',
  }
}
