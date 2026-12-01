/**
 * Validación de licencias (plan-rrhh.md §6). Misma en el formulario y en la API.
 * La salida trae `dias` calculado (corridos e inclusivos): el cliente nunca lo manda.
 */

import { z } from 'zod'
import { calcularDiasCorridos, esFechaIsoValida } from './fechas'

const OBLIGATORIO = 'Obligatorio'

const fecha = z.string().trim().min(1, OBLIGATORIO).refine(esFechaIsoValida, 'Fecha inválida (dd/mm/aaaa)')

export const licenciaSchema = z.object({
  id_agente: z.string().min(1, 'Elegí un agente'),
  articulo_codigo: z.string().min(1, 'Elegí un artículo'),
  fecha_inicio: fecha,
  fecha_fin: fecha,
  observaciones: z.string().trim().max(500, 'Máximo 500 caracteres'),
})
  .refine((l) => !esFechaIsoValida(l.fecha_inicio) || !esFechaIsoValida(l.fecha_fin) || l.fecha_fin >= l.fecha_inicio, {
    path: ['fecha_fin'],
    message: 'La fecha de fin no puede ser anterior a la de inicio',
  })
  .transform((l) => ({ ...l, dias: String(calcularDiasCorridos(l.fecha_inicio, l.fecha_fin)) }))

export const anulacionSchema = z.object({
  motivo: z.string().trim().min(3, 'Indicá el motivo de la anulación').max(300, 'Máximo 300 caracteres'),
})

export type LicenciaEntrada = z.input<typeof licenciaSchema>
export type LicenciaValida = z.output<typeof licenciaSchema>

// §7: imágenes comprimidas en el navegador; PDF sin compresión.
// 4 MB y no 5 (plan): el cuerpo de una request a Vercel no puede superar 4,5 MB.
export const MAX_BYTES_CONSTANCIA = 4 * 1024 * 1024
export const TIPOS_CONSTANCIA = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
