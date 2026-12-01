import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { esAdminRrhh } from '@/lib/rrhh/gates'
import type { SessionUser } from '@/lib/permisos'

/** Punto de entrada: cada uno a su pantalla. */
export default async function RrhhInicioPage() {
  const session = await auth()
  if (!session?.user?.email) redirect('/rrhh/login')
  redirect(esAdminRrhh(session.user as SessionUser) ? '/rrhh/admin' : '/rrhh/mi-ficha')
}
