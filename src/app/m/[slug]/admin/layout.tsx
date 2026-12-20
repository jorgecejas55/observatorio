import type { Metadata } from 'next'
import SessionWrapper from '@/components/layout/SessionWrapper'
import EncabezadoMunicipio from '@/components/municipios/EncabezadoMunicipio'
import { requireMunicipioPage } from '@/lib/municipios/gates'
import { esUsuarioMunicipal, puedeEnMunicipio } from '@/lib/municipios/permisos'
import { METADATA_SIN_INDEXAR } from '@/lib/seo/sin-indexar'

export const metadata: Metadata = { ...METADATA_SIN_INDEXAR, title: 'Panel del municipio' }

type Props = { children: React.ReactNode; params: Promise<{ slug: string }> }

/**
 * Shell propio, sin la barra lateral del Observatorio. El control va acá porque
 * loading.tsx transmite antes de que la página pueda redirigir; las páginas lo
 * repiten porque el layout no se re-ejecuta al navegar.
 */
export default async function MunicipioAdminLayout({ children, params }: Props) {
  const { user, municipio } = await requireMunicipioPage((await params).slug)
  return (
    // SessionProvider consulta /api/auth/session, que es lo que renueva la cookie.
    <SessionWrapper>
      <div className="min-h-screen bg-gray-50">
        <EncabezadoMunicipio
          municipio={municipio}
          nombreUsuario={user.name || user.email}
          administra={puedeEnMunicipio(user, municipio, 'administrar')}
          esSuperadmin={!esUsuarioMunicipal(user)}
        />
        <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
      </div>
    </SessionWrapper>
  )
}
