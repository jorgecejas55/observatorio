/**
 * Respuestas comunes de las API de RRHH: errores de negocio del GAS en español
 * (con el campo del formulario cuando corresponde), errores genéricos y rate limit.
 */

import { NextRequest, NextResponse } from 'next/server'
import { RrhhGasError } from './gasClient'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'

interface MensajeConflicto {
  error: string
  campo?: string
}

const MENSAJES_CONFLICTO: Record<string, MensajeConflicto> = {
  email_duplicado: { error: 'Ya existe un usuario con ese email.' },
  usuario_inexistente: { error: 'No se encontró el usuario.' },
  agente_inexistente: { error: 'No se encontró la ficha del agente.' },
  dni_duplicado: { error: 'Ese DNI ya está cargado en la ficha de otro agente.', campo: 'ficha.dni' },
  dependencia_invalida: { error: 'La dependencia elegida no existe. Recargá la página.', campo: 'ficha.dependencia_id' },
  agrupamiento_invalido: { error: 'El agrupamiento elegido no existe. Recargá la página.', campo: 'ficha.agrupamiento' },
  estado_invalido: { error: 'Estado inválido.' },
  datos_invalidos: { error: 'Faltan datos obligatorios.' },
  licencia_inexistente: { error: 'No se encontró la licencia.' },
  licencia_anulada: { error: 'La licencia está anulada: no se puede modificar.' },
  agente_invalido: { error: 'El agente no existe o está dado de baja.', campo: 'id_agente' },
  articulo_invalido: { error: 'El artículo no existe o está inactivo.', campo: 'articulo_codigo' },
  archivo_invalido: { error: 'El archivo no es válido (imagen o PDF de hasta 4 MB).' },
  constancia_inexistente: { error: 'La licencia no tiene constancia.' },
}

/** 409 con mensaje y campo si es un error de negocio; si no, se loguea y va un 500 genérico. */
export function respuestaDeErrorRrhh(error: unknown, contexto: string, generico = 'No se pudo completar la operación. Probá de nuevo.') {
  if (error instanceof RrhhGasError && error.codigo === 'conflicto') {
    const conflicto = MENSAJES_CONFLICTO[error.message] ?? { error: generico }
    const errores = conflicto.campo ? { [conflicto.campo]: conflicto.error } : undefined
    return NextResponse.json({ error: conflicto.error, errores }, { status: 409 })
  }
  console.error(`[rrhh ${contexto}]`, error)
  return NextResponse.json({ error: generico }, { status: 500 })
}

/** null si puede seguir; si no, la respuesta 429. */
export function limitarRrhh(req: NextRequest, maxPorMinuto: number): NextResponse | null {
  if (checkRateLimit(getClientIp(req), maxPorMinuto, 60 * 1000)) return null
  return NextResponse.json({ error: 'Demasiadas solicitudes. Esperá un minuto.' }, { status: 429 })
}

/** 400 con los errores por campo de zod. */
export function respuestaInvalida(errores: Record<string, string>) {
  return NextResponse.json({ error: 'Hay datos para revisar.', errores }, { status: 400 })
}

export function leerJson(req: NextRequest): Promise<unknown> {
  return req.json().catch(() => null)
}
