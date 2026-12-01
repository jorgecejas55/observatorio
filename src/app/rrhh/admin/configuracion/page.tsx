import { requireAdminRrhhPage } from '@/lib/rrhh/gates'
import { obtenerConfiguracion } from '@/lib/rrhh/admin-service'
import type { ConfiguracionRrhh } from '@/lib/rrhh/tipos'
import VolverAdmin from '@/components/rrhh/VolverAdmin'
import ErrorCargaRrhh from '@/components/rrhh/ErrorCargaRrhh'
import FilaArticulo from '@/components/rrhh/configuracion/FilaArticulo'
import FilaAgrupamiento from '@/components/rrhh/configuracion/FilaAgrupamiento'

const ARTICULO_NUEVO = { codigo: '', etiqueta: '', descripcion: '', tipo: 'licencia' as const, orden: '', activo: 'TRUE' }
const AGRUPAMIENTO_NUEVO = { tipo: 'agrupamiento', valor: '', orden: '', activo: 'TRUE' }

export default async function ConfiguracionPage() {
  await requireAdminRrhhPage()

  let config: ConfiguracionRrhh
  try {
    config = await obtenerConfiguracion()
  } catch (error) {
    console.error('[rrhh/admin/configuracion]', error)
    return <ErrorCargaRrhh href="/rrhh/admin/configuracion" />
  }
  const agrupamientos = config.catalogos.filter((c) => c.tipo === 'agrupamiento')

  return (
    <div className="space-y-5">
      <VolverAdmin titulo="Configuración" />

      <section className="card p-4">
        <h2 className="font-semibold text-text-primary">Artículos de licencias y franquicias</h2>
        <p className="text-xs text-text-secondary mb-2">
          No se borran: desactivá los que ya no se usan (las licencias cargadas los conservan).
        </p>
        <div className="divide-y">
          {config.articulos.map((a) => <FilaArticulo key={a.codigo} inicial={a} />)}
        </div>
        <h3 className="text-sm font-semibold text-text-primary mt-4">Nuevo artículo</h3>
        <FilaArticulo inicial={ARTICULO_NUEVO} nuevo />
      </section>

      <section className="card p-4">
        <h2 className="font-semibold text-text-primary">Agrupamientos</h2>
        <p className="text-xs text-text-secondary mb-2">
          Mientras no haya agrupamientos activos, el campo no aparece en la ficha (pendiente P2 con la Secretaría).
        </p>
        <div className="divide-y">
          {agrupamientos.map((c) => <FilaAgrupamiento key={c.valor} inicial={c} />)}
        </div>
        <FilaAgrupamiento inicial={AGRUPAMIENTO_NUEVO} nuevo />
      </section>
    </div>
  )
}
