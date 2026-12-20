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
        <div className="flex flex-wrap gap-2 mt-3">
          {/* <a> y no <Link>: la carga completa habilita la geolocalización, permitida solo en /m */}
          <a href={`/m/${municipio.slug}/admin`} className="btn-outline">Abrir el panel del municipio</a>
          <a href={`/m/${municipio.slug}/admin/usuarios`} className="btn-outline">Usuarios y contraseñas</a>
        </div>
      </div>
      <FormEdicionMunicipio municipio={municipio} />
      <LogoMunicipio municipio={municipio} />
      <EstadoMunicipio municipio={municipio} />
    </div>
  )
}
