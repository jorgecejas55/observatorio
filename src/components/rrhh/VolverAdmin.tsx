import Link from 'next/link'

/** Enlace de vuelta y título de las pantallas del panel admin RRHH. */
export default function VolverAdmin({ titulo, href = '/rrhh/admin', volver = 'Administración', children }: {
  titulo: string
  href?: string
  volver?: string
  children?: React.ReactNode
}) {
  return (
    <div className="mb-5">
      <Link href={href} className="text-sm text-primary">
        <i className="fa-solid fa-arrow-left mr-1" aria-hidden /> {volver}
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3 mt-2">
        {titulo ? <h1 className="section-title">{titulo}</h1> : <span />}
        {children}
      </div>
    </div>
  )
}
