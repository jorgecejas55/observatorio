/** Exporta el padrón a Excel (plan-rrhh.md F3). Solo admin RRHH. */

import { NextResponse } from 'next/server'
import { requireAdminRrhhApi } from '@/lib/rrhh/gates'
import { obtenerDatosPadron } from '@/lib/rrhh/admin-service'
import { generarPadronXlsx } from '@/lib/rrhh/padron-excel'
import { hoyIsoArgentina } from '@/lib/rrhh/fechas'
import { respuestaDeErrorRrhh } from '@/lib/rrhh/api-respuestas'

export async function GET() {
  const session = await requireAdminRrhhApi()
  if (session instanceof NextResponse) return session
  try {
    const archivo = generarPadronXlsx(await obtenerDatosPadron(session.user!.email!))
    return new NextResponse(new Uint8Array(archivo), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="padron-rrhh-${hoyIsoArgentina()}.xlsx"`,
        'Cache-Control': 'private, no-store',
      },
    })
  } catch (error) {
    return respuestaDeErrorRrhh(error, 'padron GET', 'No se pudo generar el Excel. Probá de nuevo.')
  }
}
