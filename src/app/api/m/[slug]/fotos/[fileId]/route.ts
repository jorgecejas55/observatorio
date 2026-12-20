/** GET — una foto del padrón. El GAS la entrega solo si figura en ese municipio (D21: nunca públicas). */

import { NextResponse } from 'next/server'
import { respuestaDeErrorMunicipios, respuestaImagen } from '@/lib/municipios/api-respuestas'
import { requireMunicipioApi } from '@/lib/municipios/gates'
import { obtenerFoto } from '@/lib/municipios/padron-service'

type Contexto = { params: Promise<{ slug: string; fileId: string }> }

export async function GET(_req: Request, { params }: Contexto) {
  const { slug, fileId } = await params
  const acceso = await requireMunicipioApi(slug)
  if (acceso instanceof NextResponse) return acceso
  try {
    return respuestaImagen(await obtenerFoto(acceso.municipio.id, fileId))
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'foto GET', 'No se pudo obtener la foto.')
  }
}
