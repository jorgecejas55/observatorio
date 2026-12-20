import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { esSuperadminMunicipios, esUsuarioMunicipal } from '@/lib/municipios/permisos'
import type { SessionUser } from '@/lib/permisos'

/** Punto de entrada: cada uno a su pantalla. En F7 pasa a ser el índice público de municipios. */
export default async function MunicipiosInicioPage() {
  const user = (await auth())?.user as SessionUser | undefined
  if (esUsuarioMunicipal(user)) redirect(`/m/${user?.municipioSlug}/admin`)
  redirect(esSuperadminMunicipios(user) ? '/admin/municipios' : '/m/login')
}
