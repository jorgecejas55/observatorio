/** Logo del municipio para su propio panel. */

import { NextResponse } from 'next/server'
import { obtenerLogoMunicipio } from '@/lib/municipios/admin-service'
import { respuestaDeErrorMunicipios, respuestaLogo } from '@/lib/municipios/api-respuestas'
import { requireMunicipioApi } from '@/lib/municipios/gates'

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const acceso = await requireMunicipioApi((await params).slug)
    if (acceso instanceof NextResponse) return acceso
    return respuestaLogo(await obtenerLogoMunicipio(acceso.municipio.id))
  } catch (error) {
    return respuestaDeErrorMunicipios(error, 'm/logo GET', 'No se pudo obtener el logo.')
  }
}
