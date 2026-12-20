import Link from 'next/link'
import ListaMunicipios from '@/components/municipios/admin/ListaMunicipios'
import { requireAccesoPage } from '@/lib/permisos'

export default async function MunicipiosPage() {
  await requireAccesoPage('municipios')

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="section-title mb-3">
            <i className="fa-solid fa-city text-primary mr-2" />
            Municipios
          </h2>
          <p className="text-sm text-text-secondary">Municipios del interior adheridos al convenio de gestión de datos.</p>
        </div>
        <Link href="/admin/municipios/nuevo" className="btn-primary">
          <i className="fa-solid fa-plus" /> Nuevo municipio
        </Link>
      </div>
      <ListaMunicipios />
    </div>
  )
}
