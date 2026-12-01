/**
 * Ver una constancia (plan-rrhh.md §7): la puede ver un admin RRHH o el agente
 * dueño de la licencia. Respuesta privada, sin caché (pueden ser certificados médicos).
 */

import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { esAdminRrhh, esAgenteRrhh } from '@/lib/rrhh/gates'
import { obtenerConstancia } from '@/lib/rrhh/admin-service'
import { RrhhGasError } from '@/lib/rrhh/gasClient'
import type { SessionUser } from '@/lib/permisos'

const NO_ENCONTRADA = () => NextResponse.json({ error: 'Constancia no encontrada' }, { status: 404 })

export async function GET(_req: Request, { params }: { params: Promise<{ idLicencia: string }> }) {
  const session = await auth()
  const user = session?.user as SessionUser | undefined
  if (!user?.email) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  const esAdmin = esAdminRrhh(user)
  if (!esAdmin && !esAgenteRrhh(user)) return NextResponse.json({ error: 'Acceso restringido' }, { status: 403 })

  const { idLicencia } = await params
  try {
    const constancia = await obtenerConstancia(idLicencia)
    // Al agente que no es dueño se le responde igual que si no existiera: no se confirma nada.
    if (!esAdmin && constancia.id_agente !== user.idAgente) return NO_ENCONTRADA()
    return new NextResponse(new Uint8Array(Buffer.from(constancia.base64, 'base64')), {
      headers: {
        'Content-Type': constancia.mime,
        'Content-Disposition': 'inline',
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    if (error instanceof RrhhGasError && error.codigo === 'conflicto') return NO_ENCONTRADA()
    console.error('[rrhh constancias GET]', error)
    return NextResponse.json({ error: 'No se pudo obtener la constancia.' }, { status: 500 })
  }
}
