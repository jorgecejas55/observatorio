import Link from 'next/link'
import { requireMunicipioPage } from '@/lib/municipios/gates'
import { puedeEnMunicipio } from '@/lib/municipios/permisos'
import { MODULOS_MUNICIPIO } from '@/lib/municipios/tipos'

interface AccesoDirectoProps {
  href: string
  icono: string
  titulo: string
  descripcion: string
}

function AccesoDirecto({ href, icono, titulo, descripcion }: AccesoDirectoProps) {
  return (
    <Link href={href} className="card p-5 flex items-center gap-4 hover:bg-gray-50">
      <i className={`fa-solid ${icono} text-2xl text-primary w-8 text-center`} aria-hidden />
      <span>
        <span className="block font-semibold">{titulo}</span>
        <span className="block text-sm text-text-secondary">{descripcion}</span>
      </span>
    </Link>
  )
}

type Props = { params: Promise<{ slug: string }> }

export default async function InicioMunicipioPage({ params }: Props) {
  const { user, municipio } = await requireMunicipioPage((await params).slug)
  return (
    <div className="space-y-5">
      <h1 className="section-title">Hola, {user.name || user.email}</h1>
      <AccesoDirecto
        href={`/m/${municipio.slug}/admin/alojamientos`} icono="fa-bed" titulo="Alojamientos"
        descripcion="Padrón de hoteles, cabañas, campings y otros del municipio."
      />
      {puedeEnMunicipio(user, municipio, 'administrar') && (
        <AccesoDirecto
          href={`/m/${municipio.slug}/admin/usuarios`} icono="fa-users" titulo="Usuarios"
          descripcion="Dar de alta a las personas que van a cargar o ver datos."
        />
      )}
      <section className="card p-5">
        <h2 className="font-semibold mb-2">En preparación</h2>
        <p className="text-sm text-text-secondary mb-2">Estas secciones todavía no están disponibles:</p>
        <ul className="list-disc pl-5 text-sm">
          {municipio.modulos.map((m) => <li key={m}>{MODULOS_MUNICIPIO[m]}</li>)}
        </ul>
      </section>
    </div>
  )
}
