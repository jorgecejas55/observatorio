import Link from 'next/link'
import { requireSesionRrhhPage, esAdminRrhh } from '@/lib/rrhh/gates'
import { obtenerBootstrapFicha } from '@/lib/rrhh/ficha-service'
import { hoyIsoArgentina } from '@/lib/rrhh/fechas'
import type { SessionUser } from '@/lib/permisos'
import type { BootstrapFicha } from '@/lib/rrhh/tipos'
import PantallaFicha from '@/components/rrhh/ficha/PantallaFicha'

function ErrorDeCarga() {
  return (
    <div className="card p-6 text-center">
      <p className="text-text-primary mb-3">No pudimos cargar tu ficha. Puede ser una demora del servidor.</p>
      <Link href="/rrhh/mi-ficha" className="btn-primary">Reintentar</Link>
    </div>
  )
}

/** "Mi ficha": una sola llamada al GAS (ficha + familiares + capacitaciones + catálogos). */
export default async function MiFichaPage() {
  const session = await requireSesionRrhhPage()
  const user = session.user as SessionUser
  const email = user.email!

  let bootstrap: BootstrapFicha
  try {
    bootstrap = await obtenerBootstrapFicha({ email }, esAdminRrhh(user))
  } catch (error) {
    console.error('[rrhh/mi-ficha] bootstrap', error)
    return <ErrorDeCarga />
  }

  return (
    <div className="max-w-3xl mx-auto">
      {esAdminRrhh(user) && (
        <Link href="/rrhh/admin" className="text-sm text-primary inline-block mb-3">
          <i className="fa-solid fa-arrow-left mr-1" /> Administración
        </Link>
      )}
      <PantallaFicha inicial={bootstrap} hoy={hoyIsoArgentina()} modo="propia" />
    </div>
  )
}
