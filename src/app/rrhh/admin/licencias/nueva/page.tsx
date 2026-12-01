import { requireAdminRrhhPage } from '@/lib/rrhh/gates'
import { obtenerBootstrapLicencias } from '@/lib/rrhh/admin-service'
import type { BootstrapLicencias } from '@/lib/rrhh/tipos'
import VolverAdmin from '@/components/rrhh/VolverAdmin'
import ErrorCargaRrhh from '@/components/rrhh/ErrorCargaRrhh'
import FormLicencia from '@/components/rrhh/licencias/FormLicencia'

export default async function NuevaLicenciaPage() {
  await requireAdminRrhhPage()

  let datos: BootstrapLicencias
  try {
    datos = await obtenerBootstrapLicencias()
  } catch (error) {
    console.error('[rrhh/admin/licencias/nueva]', error)
    return <ErrorCargaRrhh href="/rrhh/admin/licencias/nueva" />
  }

  return (
    <div className="max-w-3xl mx-auto">
      <VolverAdmin titulo="Nueva licencia" href="/rrhh/admin/licencias" volver="Licencias" />
      <FormLicencia datos={{ agentes: datos.agentes, catalogos: datos.catalogos }} inicial={null} />
    </div>
  )
}
