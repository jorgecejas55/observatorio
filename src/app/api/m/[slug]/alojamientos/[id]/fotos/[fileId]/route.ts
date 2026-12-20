/** DELETE — quita una foto del alojamiento (permiso `gestionar`). Va a la papelera de Drive. */

import { NextRequest, NextResponse } from 'next/server'
import { MAX_ESCRITURAS_PADRON, respuestaDeErrorMunicipios } from '@/lib/municipios/api-respuestas'
import { requireMunicipioApi } from '@/lib/municipios/gates'
import { quitarFoto } from '@/lib/municipios/padron-service'
import { limitarRrhh as limitar } from '@/lib/rrhh/api-respuestas'

type Contexto = { params: Promise<{ slug: string; id: string; fileId: string }> }

export async function DELETE(req: NextRequest, { params }: Contexto) {
  const { slug, id, fileId } = await params
  const acceso = await requireMunicipioApi(slug, 'gestionar')
  if (acceso instanceof NextResponse) return acceso
  const limitado = limitar(req, MAX_ESCRITURAS_PADRON)
  if (limitado) return limitado
  try {
    const objetivo = { municipioId: acceso.municipio.id, id, actor: acceso.user.email }
    return NextResponse.json({ data: await quitarFoto(objetivo, fileId) })
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'fotos DELETE', 'No se pudo quitar la foto. Probá de nuevo.')
  }
}
