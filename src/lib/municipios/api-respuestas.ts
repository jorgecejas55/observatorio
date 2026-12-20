/** Errores de las API de Municipios en español, con el campo cuando corresponde. */

import { NextResponse } from 'next/server'
import { MunicipiosGasError } from './gasClient'
import { EmailEnOtroPadronError } from './unicidad-email'

// El mismo conflicto de email se muestra en el alta de municipios y en la de usuarios.
const CAMPOS_EMAIL = ['admin_email', 'email']

const MENSAJES_CONFLICTO: Record<string, { error: string; campos?: string[] }> = {
  datos_invalidos: { error: 'Faltan datos obligatorios.' },
  slug_duplicado: { error: 'Ya existe un municipio con esa dirección.', campos: ['slug'] },
  email_duplicado: { error: 'Ese email ya es usuario de un municipio.', campos: CAMPOS_EMAIL },
  alta_en_curso: { error: 'El alta de este municipio ya está en curso. Esperá un minuto y actualizá el listado.' },
  municipio_inexistente: { error: 'No se encontró el municipio.' },
  municipio_incompleto: { error: 'El alta de este municipio quedó incompleta. Completala antes de editarlo.' },
  archivo_invalido: { error: 'El logo no es válido (PNG, JPG o WEBP de hasta 2 MB).' },
  logo_inexistente: { error: 'El municipio no tiene logo.' },
  usuario_inexistente: { error: 'No se encontró el usuario. Actualizá el listado.' },
  ultimo_admin: { error: 'Es el único admin activo del municipio. Nombrá a otro antes de hacer este cambio.' },
  accion_sobre_si_mismo: { error: 'No podés quitarte a vos el rol de admin ni desactivarte. Pedíselo a otro admin.' },
}

function respuestaConflicto(error: string, campos: string[] = []) {
  return NextResponse.json({ error, errores: Object.fromEntries(campos.map((c) => [c, error])) }, { status: 409 })
}

export function respuestaLogo({ base64, mime }: { base64: string; mime: string }) {
  return new NextResponse(new Uint8Array(Buffer.from(base64, 'base64')), {
    headers: {
      'Content-Type': mime,
      // La URL lleva ?v=<logo_file_id>: al cambiar el logo, cambia la URL.
      'Cache-Control': 'private, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

/** 409 si es un error de negocio; si no, se loguea y va un 500 genérico. */
export function respuestaDeErrorMunicipios(
  error: unknown,
  contexto: string,
  generico = 'No se pudo completar la operación. Probá de nuevo.',
) {
  if (error instanceof EmailEnOtroPadronError) {
    return respuestaConflicto(`Ese email ya está en uso en el padrón de ${error.padron}. Usá otro.`, CAMPOS_EMAIL)
  }
  if (error instanceof MunicipiosGasError && error.codigo === 'conflicto') {
    const conflicto = MENSAJES_CONFLICTO[error.message] ?? { error: generico }
    return respuestaConflicto(conflicto.error, conflicto.campos)
  }
  console.error(`[municipios ${contexto}]`, error)
  return NextResponse.json({ error: generico }, { status: 500 })
}
