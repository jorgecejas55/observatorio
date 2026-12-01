import Link from 'next/link'
import { requireAdminRrhhPage } from '@/lib/rrhh/gates'
import UsuariosAgentes from '@/components/rrhh/UsuariosAgentes'

export default async function RrhhUsuariosPage() {
  await requireAdminRrhhPage()

  return (
    <div>
      <Link href="/rrhh/admin" className="text-sm text-primary">
        <i className="fa-solid fa-arrow-left mr-1" /> Administración
      </Link>
      <h1 className="section-title mt-2 mb-1">Usuarios</h1>
      <p className="text-sm text-text-secondary mb-5">
        Agentes que completan su ficha. Los administradores de RRHH se gestionan en el Observatorio (módulo RRHH).
      </p>
      <UsuariosAgentes />
    </div>
  )
}
