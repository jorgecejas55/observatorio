/** POST — suma una foto (multipart, campo `archivo`). El cargador, solo a lo que cargó. */

import { NextRequest, NextResponse } from 'next/server'
import { MAX_BYTES_FOTO, TIPOS_FOTO } from '@/lib/municipios/alojamientos'
import { MAX_ESCRITURAS_PADRON, respuestaDeErrorMunicipios } from '@/lib/municipios/api-respuestas'
import { requireMunicipioApi } from '@/lib/municipios/gates'
import { subirFoto } from '@/lib/municipios/padron-service'
import { puedeEnMunicipio } from '@/lib/municipios/permisos'
import { limitarRrhh as limitar } from '@/lib/rrhh/api-respuestas'

export const maxDuration = 60

type Contexto = { params: Promise<{ slug: string; id: string }> }

export async function POST(req: NextRequest, { params }: Contexto) {
  const { slug, id } = await params
  const acceso = await requireMunicipioApi(slug, 'cargar')
  if (acceso instanceof NextResponse) return acceso
  const limitado = limitar(req, MAX_ESCRITURAS_PADRON)
  if (limitado) return limitado

  const archivo = (await req.formData().catch(() => null))?.get('archivo')
  if (!(archivo instanceof File) || !TIPOS_FOTO.includes(archivo.type) || archivo.size > MAX_BYTES_FOTO) {
    return NextResponse.json({ error: 'La foto tiene que ser JPG, PNG o WEBP de hasta 3 MB.' }, { status: 400 })
  }

  const { user, municipio } = acceso
  try {
    const base64 = Buffer.from(await archivo.arrayBuffer()).toString('base64')
    const soloPropios = !puedeEnMunicipio(user, municipio, 'gestionar')
    const objetivo = { municipioId: municipio.id, id, actor: user.email }
    return NextResponse.json({ data: await subirFoto(objetivo, { base64, mime: archivo.type }, soloPropios) })
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'fotos POST', 'No se pudo subir la foto.')
  }
}
