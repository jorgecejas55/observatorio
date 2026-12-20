import Link from 'next/link'
import { requireMunicipioPage } from '@/lib/municipios/gates'
import { puedeEnMunicipio } from '@/lib/municipios/permisos'
import { MODULOS_MUNICIPIO } from '@/lib/municipios/tipos'

type Props = { params: Promise<{ slug: string }> }

export default async function InicioMunicipioPage({ params }: Props) {
  const { user, municipio } = await requireMunicipioPage((await params).slug)
  return (
    <div className="space-y-5">
      <h1 className="section-title">Hola, {user.name || user.email}</h1>
      {puedeEnMunicipio(user, municipio, 'administrar') && (
        <Link href={`/m/${municipio.slug}/admin/usuarios`} className="card p-5 flex items-center gap-4 hover:bg-gray-50">
          <i className="fa-solid fa-users text-2xl text-primary" aria-hidden />
          <span>
            <span className="block font-semibold">Usuarios</span>
            <span className="block text-sm text-text-secondary">Dar de alta a las personas que van a cargar o ver datos.</span>
          </span>
        </Link>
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
