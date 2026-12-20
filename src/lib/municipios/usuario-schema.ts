/** Validación de usuarios municipales, compartida por cliente y API. */

import { z } from 'zod'
import { ROLES_MUNICIPALES_KEYS } from './tipos'

const emailSchema = z.string().trim().toLowerCase().pipe(z.email('Email inválido'))
const rolSchema = z.enum(ROLES_MUNICIPALES_KEYS, 'Elegí un rol')

export const altaUsuarioSchema = z.object({
  nombre: z.string().trim().min(2, 'Falta el nombre').max(80, 'Hasta 80 caracteres'),
  email: emailSchema,
  rol: rolSchema,
})

export const accionUsuarioSchema = z.discriminatedUnion('accion', [
  z.object({ accion: z.literal('reset'), email: emailSchema }),
  z.object({ accion: z.literal('estado'), email: emailSchema, activo: z.boolean() }),
  z.object({ accion: z.literal('rol'), email: emailSchema, rol: rolSchema }),
])

export type AltaUsuario = z.infer<typeof altaUsuarioSchema>
export type AccionUsuario = z.infer<typeof accionUsuarioSchema>
