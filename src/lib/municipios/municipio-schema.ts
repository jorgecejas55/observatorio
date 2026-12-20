/** Validación del alta y la edición de municipios, compartida por cliente y API. */

import { z } from 'zod'
import { DEPARTAMENTOS_CATAMARCA } from '@/lib/geografia'
import { MODULOS_MUNICIPIO_KEYS } from './tipos'

// Colisionarían con rutas fijas de /m (p. ej. /m/login).
const SLUGS_RESERVADOS = ['login', 'admin', 'api', 'informes']
const LARGO_MAXIMO_SLUG = 40

export const COLOR_POR_DEFECTO = '#0369a1'
export const TIPOS_LOGO = ['image/png', 'image/jpeg', 'image/webp']
export const MAX_BYTES_LOGO = 2 * 1024 * 1024

/** "San José (Fray M. Esquiú)" → "san-jose-fray-m-esquiu" */
export function sugerirSlug(nombre: string): string {
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, LARGO_MAXIMO_SLUG)
    .replace(/^-+|-+$/g, '')
}

export const edicionMunicipioSchema = z.object({
  nombre: z.string().trim().min(2, 'Falta el nombre').max(80, 'Hasta 80 caracteres'),
  departamento: z.enum(DEPARTAMENTOS_CATAMARCA, 'Elegí un departamento'),
  color_primario: z.string().regex(/^#[0-9a-f]{6}$/i, 'Color inválido (formato #RRGGBB)'),
  modulos: z.array(z.enum(MODULOS_MUNICIPIO_KEYS)).min(1, 'Elegí al menos un módulo'),
})

export const altaMunicipioSchema = edicionMunicipioSchema.extend({
  slug: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Solo minúsculas, números y guiones')
    .max(LARGO_MAXIMO_SLUG, `Hasta ${LARGO_MAXIMO_SLUG} caracteres`)
    .refine((slug) => !SLUGS_RESERVADOS.includes(slug), 'Esa dirección está reservada'),
  admin_nombre: z.string().trim().min(2, 'Falta el nombre').max(80, 'Hasta 80 caracteres'),
  admin_email: z.string().trim().toLowerCase().pipe(z.email('Email inválido')),
})

export type EdicionMunicipio = z.infer<typeof edicionMunicipioSchema>
export type AltaMunicipio = z.infer<typeof altaMunicipioSchema>

/** Primer error de cada campo, para mostrarlo junto al input. */
export function erroresPorCampo(error: z.ZodError): Record<string, string> {
  const errores: Record<string, string> = {}
  for (const issue of error.issues) {
    const campo = String(issue.path[0] ?? 'general')
    errores[campo] ??= issue.message
  }
  return errores
}
