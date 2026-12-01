import { requireAdminRrhhPage } from '@/lib/rrhh/gates'
import { obtenerBootstrapLicencias } from '@/lib/rrhh/admin-service'
import { nombreAgente } from '@/lib/rrhh/agentes'
import { formatearFechaHora, isoAAr } from '@/lib/rrhh/fechas'
import type { BootstrapLicencias } from '@/lib/rrhh/tipos'
import VolverAdmin from '@/components/rrhh/VolverAdmin'
import ErrorCargaRrhh from '@/components/rrhh/ErrorCargaRrhh'
import FormLicencia from '@/components/rrhh/licencias/FormLicencia'
import PanelAnulacion from '@/components/rrhh/licencias/PanelAnulacion'

interface Props {
  params: Promise<{ id: string }>
  searchParams: Promise<{ constancia?: string }>
}

/** Ver / editar / anular una licencia (plan-rrhh.md §6). */
export default async function LicenciaPage({ params, searchParams }: Props) {
  await requireAdminRrhhPage()
  const [{ id }, { constancia }] = await Promise.all([params, searchParams])

  let datos: BootstrapLicencias
  try {
    datos = await obtenerBootstrapLicencias()
  } catch (error) {
    console.error('[rrhh/admin/licencias/[id]]', error)
    return <ErrorCargaRrhh href={`/rrhh/admin/licencias/${id}`} />
  }
  const licencia = datos.licencias.find((l) => l.id_licencia === id)
  if (!licencia) return <ErrorCargaRrhh href="/rrhh/admin/licencias" texto="No existe esa licencia." />
  const agente = datos.agentes.find((a) => a.id_agente === licencia.id_agente)
  const articulo = datos.catalogos.articulos.find((a) => a.codigo === licencia.articulo_codigo)

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <VolverAdmin titulo={licencia.estado === 'anulada' ? 'Licencia anulada' : 'Editar licencia'} href="/rrhh/admin/licencias" volver="Licencias">
        {licencia.constancia_file_id && (
          <a href={`/api/rrhh/constancias/${id}`} target="_blank" rel="noopener noreferrer" className="btn-outline text-sm">
            <i className="fa-solid fa-paperclip" /> Ver constancia
          </a>
        )}
      </VolverAdmin>

      {constancia === 'error' && (
        <p role="alert" className="card p-3 text-sm text-red-700 border-l-4 border-l-red-500">
          La licencia se guardó, pero la constancia no se pudo subir. Elegila de nuevo y guardá.
        </p>
      )}

      {licencia.estado === 'anulada' ? (
        <div className="card p-4 text-sm space-y-1">
          <p><strong>{agente ? nombreAgente(agente) : 'Agente desconocido'}</strong></p>
          <p>{articulo ? `${articulo.etiqueta} — ${articulo.descripcion}` : licencia.articulo_codigo}</p>
          <p>{isoAAr(licencia.fecha_inicio)} al {isoAAr(licencia.fecha_fin)} · {licencia.dias} días</p>
          <p className="text-red-700">Anulada por {licencia.modificado_por} el {formatearFechaHora(licencia.fecha_modificacion)}: {licencia.motivo_anulacion}</p>
        </div>
      ) : (
        <>
          <FormLicencia datos={{ agentes: datos.agentes, catalogos: datos.catalogos }} inicial={licencia} />
          <p className="text-xs text-text-secondary">
            Cargada por {licencia.cargado_por} el {formatearFechaHora(licencia.fecha_carga)}
            {licencia.modificado_por && ` · última modificación: ${licencia.modificado_por}, ${formatearFechaHora(licencia.fecha_modificacion)}`}
          </p>
          <PanelAnulacion idLicencia={id} />
        </>
      )}
    </div>
  )
}
