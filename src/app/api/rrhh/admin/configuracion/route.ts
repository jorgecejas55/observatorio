/**
 * Configuración RRHH (artículos y catálogos). Solo admin RRHH.
 * POST — { entidad: 'articulo', codigo, etiqueta, descripcion, tipo, orden, activo }
 *      | { entidad: 'catalogo', tipo: 'agrupamiento', valor, orden, activo }
 * Alta o edición (upsert); nunca se borra: se desactiva.
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminRrhhApi } from '@/lib/rrhh/gates'
import { guardarArticulo, guardarCatalogo } from '@/lib/rrhh/admin-service'
import { erroresPorCampo } from '@/lib/rrhh/ficha-schema'
import { leerJson, limitarRrhh, respuestaDeErrorRrhh, respuestaInvalida } from '@/lib/rrhh/api-respuestas'

const orden = z.string().trim().regex(/^\d{1,4}$/, 'Número de orden')

const articuloSchema = z.object({
  entidad: z.literal('articulo'),
  codigo: z.string().trim().min(1, 'Obligatorio').max(20).regex(/^[\w-]+$/, 'Solo letras, números y guiones'),
  etiqueta: z.string().trim().min(1, 'Obligatorio').max(40),
  descripcion: z.string().trim().min(1, 'Obligatorio').max(150),
  tipo: z.enum(['licencia', 'franquicia']),
  orden,
  activo: z.boolean(),
})

const catalogoSchema = z.object({
  entidad: z.literal('catalogo'),
  tipo: z.literal('agrupamiento'),
  valor: z.string().trim().min(1, 'Obligatorio').max(80),
  orden,
  activo: z.boolean(),
})

const cuerpoSchema = z.discriminatedUnion('entidad', [articuloSchema, catalogoSchema])

export async function POST(req: NextRequest) {
  const session = await requireAdminRrhhApi()
  if (session instanceof NextResponse) return session
  const limitado = limitarRrhh(req, 30)
  if (limitado) return limitado

  const datos = cuerpoSchema.safeParse(await leerJson(req))
  if (!datos.success) return respuestaInvalida(erroresPorCampo(datos.error))

  const { entidad, ...valores } = datos.data
  const actor = session.user!.email!
  try {
    const data = entidad === 'articulo' ? await guardarArticulo(valores, actor) : await guardarCatalogo(valores, actor)
    return NextResponse.json({ data })
  } catch (error) {
    return respuestaDeErrorRrhh(error, 'configuracion POST')
  }
}
