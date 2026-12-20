import Link from 'next/link'
import { textoSobre } from '@/lib/municipios/marca'
import type { Municipio } from '@/lib/municipios/tipos'
import BotonSalir from './BotonSalir'

interface Props {
  municipio: Municipio
  nombreUsuario: string
  administra: boolean
  esSuperadmin: boolean
}

/** Encabezado con la marca del municipio. */
export default function EncabezadoMunicipio({ municipio, nombreUsuario, administra, esSuperadmin }: Props) {
  const inicio = `/m/${municipio.slug}/admin`
  const colores = { backgroundColor: municipio.color_primario, color: textoSobre(municipio.color_primario) }
  return (
    <header style={colores}>
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
        {municipio.logo_file_id && (
          // eslint-disable-next-line @next/next/no-img-element -- ruta privada con sesión: next/image no la puede optimizar
          <img src={`/api/m/${municipio.slug}/logo?v=${municipio.logo_file_id}`} alt="" className="h-11 w-11 object-contain rounded bg-white p-0.5" />
        )}
        <div className="min-w-0 flex-1">
          <p className="font-bold leading-tight truncate">{municipio.nombre}</p>
          <p className="text-xs truncate">{nombreUsuario}</p>
        </div>
        {esSuperadmin
          ? <Link href={`/admin/municipios/${municipio.id}`} className="shrink-0 text-sm underline">Volver al Observatorio</Link>
          : <BotonSalir />}
      </div>
      <nav aria-label="Secciones" className="max-w-5xl mx-auto px-4 pb-3 flex gap-4 text-sm font-medium">
        <Link href={inicio} className="underline-offset-4 hover:underline">Inicio</Link>
        <Link href={`${inicio}/alojamientos`} className="underline-offset-4 hover:underline">Alojamientos</Link>
        {administra && <Link href={`${inicio}/usuarios`} className="underline-offset-4 hover:underline">Usuarios</Link>}
      </nav>
    </header>
  )
}
