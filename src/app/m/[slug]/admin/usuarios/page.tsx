import PanelUsuarios from '@/components/municipios/usuarios/PanelUsuarios'
import { requireMunicipioPage } from '@/lib/municipios/gates'

type Props = { params: Promise<{ slug: string }> }

export default async function UsuariosMunicipioPage({ params }: Props) {
  const { user, municipio } = await requireMunicipioPage((await params).slug, 'administrar')
  return (
    <div>
      <h1 className="section-title mb-3">Usuarios</h1>
      <p className="text-sm text-text-secondary mb-5">Personas de {municipio.nombre} que pueden entrar al sistema.</p>
      <PanelUsuarios slug={municipio.slug} emailActual={user.email} />
    </div>
  )
}
