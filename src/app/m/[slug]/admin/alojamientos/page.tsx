import Link from 'next/link'
import ListaAlojamientos from '@/components/municipios/alojamientos/ListaAlojamientos'
import { requireMunicipioPage } from '@/lib/municipios/gates'
import { puedeEnMunicipio } from '@/lib/municipios/permisos'

type Props = { params: Promise<{ slug: string }> }

export default async function AlojamientosPage({ params }: Props) {
  const { user, municipio } = await requireMunicipioPage((await params).slug)
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-5">
        <h1 className="section-title">Alojamientos</h1>
        {puedeEnMunicipio(user, municipio, 'cargar') && (
          <Link href={`/m/${municipio.slug}/admin/alojamientos/nuevo`} className="btn-primary">
            <i className="fa-solid fa-plus" aria-hidden /> Nuevo alojamiento
          </Link>
        )}
      </div>
      <ListaAlojamientos slug={municipio.slug} />
    </div>
  )
}
