/** Logo o escudo del municipio. GET lo muestra; POST lo reemplaza (multipart, campo `archivo`). */

import { NextRequest, NextResponse } from 'next/server'
import { requireAcceso, requireGestion } from '@/lib/permisos'
import { obtenerLogoMunicipio, subirLogoMunicipio } from '@/lib/municipios/admin-service'
import { respuestaDeErrorMunicipios } from '@/lib/municipios/api-respuestas'
import { MAX_BYTES_LOGO, TIPOS_LOGO } from '@/lib/municipios/municipio-schema'

type Contexto = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Contexto) {
  const session = await requireAcceso('municipios')
  if (session instanceof NextResponse) return session
  try {
    const logo = await obtenerLogoMunicipio((await params).id)
    return new NextResponse(new Uint8Array(Buffer.from(logo.base64, 'base64')), {
      headers: {
        'Content-Type': logo.mime,
        // La URL lleva ?v=<logo_file_id>: al cambiar el logo, cambia la URL.
        'Cache-Control': 'private, max-age=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'logo GET', 'No se pudo obtener el logo.')
  }
}

export async function POST(req: NextRequest, { params }: Contexto) {
  const session = await requireGestion('municipios')
  if (session instanceof NextResponse) return session

  const archivo = (await req.formData().catch(() => null))?.get('archivo')
  if (!(archivo instanceof File)) return NextResponse.json({ error: 'No se recibió el archivo.' }, { status: 400 })
  if (!TIPOS_LOGO.includes(archivo.type) || archivo.size > MAX_BYTES_LOGO) {
    return NextResponse.json({ error: 'El logo tiene que ser PNG, JPG o WEBP de hasta 2 MB.' }, { status: 400 })
  }

  try {
    const base64 = Buffer.from(await archivo.arrayBuffer()).toString('base64')
    const { id } = await params
    return NextResponse.json({ data: await subirLogoMunicipio(id, { base64, mime: archivo.type }, session.user!.email!) })
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'logo POST', 'No se pudo subir el logo. Probá de nuevo.')
  }
}
