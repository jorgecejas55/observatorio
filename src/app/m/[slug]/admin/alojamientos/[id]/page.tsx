import { notFound } from 'next/navigation'
import EstadoAlojamiento from '@/components/municipios/alojamientos/EstadoAlojamiento'
import SeccionDatos from '@/components/municipios/alojamientos/SeccionDatos'
import VolverAlojamientos from '@/components/municipios/alojamientos/VolverAlojamientos'
import Fotos from '@/components/municipios/fotos/Fotos'
import { MAX_FOTOS } from '@/lib/municipios/alojamientos'
import { requireMunicipioPage } from '@/lib/municipios/gates'
import { obtenerAlojamiento } from '@/lib/municipios/padron-service'
import { puedeEnMunicipio } from '@/lib/municipios/permisos'

type Props = {
  params: Promise<{ slug: string; id: string }>
  searchParams: Promise<{ nuevo?: string }>
}

export default async function AlojamientoPage({ params, searchParams }: Props) {
  const { slug, id } = await params
  const { user, municipio } = await requireMunicipioPage(slug)
  const alojamiento = await obtenerAlojamiento(municipio.id, id)
  if (!alojamiento) notFound()

  const gestiona = puedeEnMunicipio(user, municipio, 'gestionar')
  const esPropio = puedeEnMunicipio(user, municipio, 'cargar') && alojamiento.creado_por === user.email
  const recienCreado = (await searchParams).nuevo === '1'
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <VolverAlojamientos slug={slug} />
        <h1 className="section-title mt-2">{alojamiento.nombre}</h1>
      </div>
      {recienCreado && (
        <p role="status" className="card p-4 text-sm border-2 border-green-600">
          <i className="fa-solid fa-circle-check text-green-600 mr-2" aria-hidden />
          <strong>Alojamiento guardado.</strong> Los datos ya están en el padrón. Si tenés fotos, sumalas acá abajo.
        </p>
      )}
      <Fotos
        urlSubida={`/api/m/${slug}/alojamientos/${id}/fotos`} urlFotos={`/api/m/${slug}/fotos`}
        iniciales={alojamiento.fotos} maximo={MAX_FOTOS} puedeSubir={gestiona || esPropio} puedeQuitar={gestiona}
      />
      <SeccionDatos slug={slug} inicial={alojamiento} puedeEditar={gestiona} />
      {gestiona && <EstadoAlojamiento slug={slug} id={id} inicial={alojamiento.activo} />}
    </div>
  )
}
