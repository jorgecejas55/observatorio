/** Registro de municipios con caché en Next: lo consulta cada pantalla y API de /m. */

import { revalidateTag, unstable_cache } from 'next/cache'
import { llamarMunicipios } from './gasClient'
import type { Municipio } from './tipos'

const TAG_REGISTRO = 'mun-registro'
const REVALIDAR_S = 1800

const listarEnCache = unstable_cache(
  () => llamarMunicipios<Municipio[]>('municipios/listar'),
  ['municipios-registro'],
  { revalidate: REVALIDAR_S, tags: [TAG_REGISTRO] },
)

/** null si no existe o si su alta quedó incompleta. */
export async function obtenerMunicipioPorSlug(slug: string): Promise<Municipio | null> {
  return (await listarEnCache()).find((m) => m.slug === slug && m.completo) ?? null
}

/** Llamar después de toda escritura en el registro: un municipio desactivado deja de entrar en el acto. */
export function invalidarRegistro(): void {
  revalidateTag(TAG_REGISTRO)
}
