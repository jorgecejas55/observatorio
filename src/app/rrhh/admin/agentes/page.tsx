import { requireAdminRrhhPage } from '@/lib/rrhh/gates'
import { listarAgentes, obtenerCatalogos } from '@/lib/rrhh/admin-service'
import { hoyIsoArgentina } from '@/lib/rrhh/fechas'
import VolverAdmin from '@/components/rrhh/VolverAdmin'
import ErrorCargaRrhh from '@/components/rrhh/ErrorCargaRrhh'
import PanelAgentes from '@/components/rrhh/agentes/PanelAgentes'

export default async function AgentesPage() {
  await requireAdminRrhhPage()

  let datos
  try {
    const [agentes, catalogos] = await Promise.all([listarAgentes(), obtenerCatalogos()])
    datos = { agentes, catalogos }
  } catch (error) {
    console.error('[rrhh/admin/agentes]', error)
    return <ErrorCargaRrhh href="/rrhh/admin/agentes" />
  }

  return (
    <div>
      <VolverAdmin titulo="Agentes">
        <a href="/api/rrhh/admin/agentes/padron" className="btn-outline text-sm">
          <i className="fa-solid fa-file-excel" /> Exportar padrón
        </a>
      </VolverAdmin>
      <PanelAgentes agentes={datos.agentes} dependencias={datos.catalogos.dependencias} hoy={hoyIsoArgentina()} />
    </div>
  )
}
