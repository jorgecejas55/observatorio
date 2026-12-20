import FormAlojamiento from '@/components/municipios/alojamientos/FormAlojamiento'
import VolverAlojamientos from '@/components/municipios/alojamientos/VolverAlojamientos'
import { requireMunicipioPage } from '@/lib/municipios/gates'

type Props = { params: Promise<{ slug: string }> }

export default async function NuevoAlojamientoPage({ params }: Props) {
  const { municipio } = await requireMunicipioPage((await params).slug, 'cargar')
  return (
    <div className="max-w-3xl mx-auto">
      <VolverAlojamientos slug={municipio.slug} />
      <h1 className="section-title mt-2 mb-5">Nuevo alojamiento</h1>
      <FormAlojamiento slug={municipio.slug} />
    </div>
  )
}
