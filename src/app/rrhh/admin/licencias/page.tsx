import Link from 'next/link'
import { requireAdminRrhhPage } from '@/lib/rrhh/gates'
import { obtenerBootstrapLicencias } from '@/lib/rrhh/admin-service'
import type { BootstrapLicencias } from '@/lib/rrhh/tipos'
import VolverAdmin from '@/components/rrhh/VolverAdmin'
import ErrorCargaRrhh from '@/components/rrhh/ErrorCargaRrhh'
import PanelLicencias from '@/components/rrhh/licencias/PanelLicencias'

export default async function LicenciasPage() {
  await requireAdminRrhhPage()

  let datos: BootstrapLicencias
  try {
    datos = await obtenerBootstrapLicencias()
  } catch (error) {
    console.error('[rrhh/admin/licencias]', error)
    return <ErrorCargaRrhh href="/rrhh/admin/licencias" />
  }

  return (
    <div>
      <VolverAdmin titulo="Licencias y franquicias">
        <div className="flex gap-2">
          <Link href="/rrhh/admin/licencias/metricas" className="btn-outline text-sm">
            <i className="fa-solid fa-chart-column" /> Métricas
          </Link>
          <Link href="/rrhh/admin/licencias/nueva" className="btn-primary text-sm">
            <i className="fa-solid fa-plus" /> Nueva licencia
          </Link>
        </div>
      </VolverAdmin>
      <PanelLicencias datos={datos} />
    </div>
  )
}
