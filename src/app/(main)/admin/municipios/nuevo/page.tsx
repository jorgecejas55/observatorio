import EncabezadoMunicipios from '@/components/municipios/admin/EncabezadoMunicipios'
import FormAltaMunicipio from '@/components/municipios/admin/FormAltaMunicipio'
import { obtenerMunicipio } from '@/lib/municipios/admin-service'
import { requireAccesoPage } from '@/lib/permisos'

type Props = { searchParams: Promise<{ completar?: string }> }

export default async function NuevoMunicipioPage({ searchParams }: Props) {
  await requireAccesoPage('municipios')
  const { completar } = await searchParams
  const municipio = completar ? await obtenerMunicipio(completar) : null
  const incompleto = municipio && !municipio.completo ? municipio : undefined

  return (
    <div className="max-w-3xl mx-auto">
      <EncabezadoMunicipios titulo={incompleto ? 'Completar el alta' : 'Nuevo municipio'} />
      <FormAltaMunicipio incompleto={incompleto} />
    </div>
  )
}
