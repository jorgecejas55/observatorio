/** Errores de las API de Municipios en español, con el campo cuando corresponde. */

import { NextResponse } from 'next/server'
import { EmailEnOtroPadronError } from './admin-service'
import { MunicipiosGasError } from './gasClient'

const MENSAJES_CONFLICTO: Record<string, { error: string; campo?: string }> = {
  datos_invalidos: { error: 'Faltan datos obligatorios.' },
  slug_duplicado: { error: 'Ya existe un municipio con esa dirección.', campo: 'slug' },
  email_duplicado: { error: 'Ese email ya es usuario de un municipio.', campo: 'admin_email' },
  alta_en_curso: { error: 'El alta de este municipio ya está en curso. Esperá un minuto y actualizá el listado.' },
  municipio_inexistente: { error: 'No se encontró el municipio.' },
  municipio_incompleto: { error: 'El alta de este municipio quedó incompleta. Completala antes de editarlo.' },
  archivo_invalido: { error: 'El logo no es válido (PNG, JPG o WEBP de hasta 2 MB).' },
  logo_inexistente: { error: 'El municipio no tiene logo.' },
}

function respuestaConflicto(error: string, campo?: string) {
  return NextResponse.json({ error, errores: campo ? { [campo]: error } : undefined }, { status: 409 })
}

/** 409 si es un error de negocio; si no, se loguea y va un 500 genérico. */
export function respuestaDeErrorMunicipios(
  error: unknown,
  contexto: string,
  generico = 'No se pudo completar la operación. Probá de nuevo.',
) {
  if (error instanceof EmailEnOtroPadronError) {
    return respuestaConflicto(`Ese email ya está en uso en el padrón de ${error.padron}. Usá otro.`, 'admin_email')
  }
  if (error instanceof MunicipiosGasError && error.codigo === 'conflicto') {
    const conflicto = MENSAJES_CONFLICTO[error.message] ?? { error: generico }
    return respuestaConflicto(conflicto.error, conflicto.campo)
  }
  console.error(`[municipios ${contexto}]`, error)
  return NextResponse.json({ error: generico }, { status: 500 })
}
