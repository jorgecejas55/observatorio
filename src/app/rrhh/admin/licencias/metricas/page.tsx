import { requireAdminRrhhPage } from '@/lib/rrhh/gates'
import { obtenerBootstrapLicencias } from '@/lib/rrhh/admin-service'
import { hoyIsoArgentina } from '@/lib/rrhh/fechas'
import type { BootstrapLicencias } from '@/lib/rrhh/tipos'
import VolverAdmin from '@/components/rrhh/VolverAdmin'
import ErrorCargaRrhh from '@/components/rrhh/ErrorCargaRrhh'
import PanelMetricas from '@/components/rrhh/metricas/PanelMetricas'

export default async function MetricasLicenciasPage() {
  await requireAdminRrhhPage()

  let datos: BootstrapLicencias
  try {
    datos = await obtenerBootstrapLicencias()
  } catch (error) {
    console.error('[rrhh/admin/licencias/metricas]', error)
    return <ErrorCargaRrhh href="/rrhh/admin/licencias/metricas" />
  }

  // Las métricas no necesitan datos personales de los agentes: no se mandan al navegador.
  return (
    <div>
      <VolverAdmin titulo="Métricas de licencias" href="/rrhh/admin/licencias" volver="Licencias" />
      <PanelMetricas datos={{ licencias: datos.licencias, agentes: [], catalogos: datos.catalogos }} hoy={hoyIsoArgentina()} />
    </div>
  )
}
