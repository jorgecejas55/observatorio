import { notFound } from 'next/navigation'
import EncabezadoMunicipios from '@/components/municipios/admin/EncabezadoMunicipios'
import EstadoMunicipio from '@/components/municipios/admin/EstadoMunicipio'
import FormEdicionMunicipio from '@/components/municipios/admin/FormEdicionMunicipio'
import LogoMunicipio from '@/components/municipios/admin/LogoMunicipio'
import { obtenerMunicipio } from '@/lib/municipios/admin-service'
import { requireAccesoPage } from '@/lib/permisos'

type Props = { params: Promise<{ id: string }> }

export default async function MunicipioPage({ params }: Props) {
  await requireAccesoPage('municipios')
  const municipio = await obtenerMunicipio((await params).id)
  if (!municipio?.completo) notFound()

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <EncabezadoMunicipios titulo={municipio.nombre} />
        <p className="text-sm text-text-secondary">Dirección web: /m/{municipio.slug}</p>
      </div>
      <FormEdicionMunicipio municipio={municipio} />
      <LogoMunicipio municipio={municipio} />
      <EstadoMunicipio municipio={municipio} />
    </div>
  )
}
