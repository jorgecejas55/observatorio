import { requireAdminRrhhPage } from '@/lib/rrhh/gates'
import { obtenerBootstrapFicha } from '@/lib/rrhh/ficha-service'
import { hoyIsoArgentina } from '@/lib/rrhh/fechas'
import { RrhhGasError } from '@/lib/rrhh/gasClient'
import type { BootstrapFicha } from '@/lib/rrhh/tipos'
import VolverAdmin from '@/components/rrhh/VolverAdmin'
import ErrorCargaRrhh from '@/components/rrhh/ErrorCargaRrhh'
import PantallaFicha from '@/components/rrhh/ficha/PantallaFicha'
import BotonEstadoAgente from '@/components/rrhh/agentes/BotonEstadoAgente'

/** Ficha de un agente: ver + editar en modo carga asistida (plan §5.1). */
export default async function FichaAgenteAdminPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminRrhhPage()
  const { id } = await params

  let bootstrap: BootstrapFicha
  try {
    bootstrap = await obtenerBootstrapFicha({ idAgente: id })
  } catch (error) {
    if (error instanceof RrhhGasError && error.codigo === 'conflicto') {
      return <ErrorCargaRrhh href="/rrhh/admin/agentes" texto="No existe esa ficha." />
    }
    console.error('[rrhh/admin/agentes/[id]]', error)
    return <ErrorCargaRrhh href={`/rrhh/admin/agentes/${id}`} />
  }

  return (
    <div className="max-w-3xl mx-auto">
      <VolverAdmin titulo="" href="/rrhh/admin/agentes" volver="Agentes">
        <BotonEstadoAgente idAgente={id} estadoInicial={bootstrap.ficha.estado || 'activo'} />
      </VolverAdmin>
      <PantallaFicha inicial={bootstrap} hoy={hoyIsoArgentina()} modo="asistida" />
    </div>
  )
}
