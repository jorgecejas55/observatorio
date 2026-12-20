import { requireAccesoPage } from '@/lib/permisos'

// El control va en el layout porque loading.tsx transmite antes de que la página
// pueda redirigir. Las páginas lo repiten: el layout no se re-ejecuta al navegar.
export default async function MunicipiosLayout({ children }: { children: React.ReactNode }) {
  await requireAccesoPage('municipios')
  return children
}
