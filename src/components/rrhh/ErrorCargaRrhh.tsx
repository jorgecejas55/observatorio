import Link from 'next/link'

/** Error de carga del GAS con reintento (el arranque en frío a veces corta). */
export default function ErrorCargaRrhh({ href, texto = 'No pudimos cargar los datos. Puede ser una demora del servidor.' }: {
  href: string
  texto?: string
}) {
  return (
    <div className="card p-6 text-center">
      <p className="text-text-primary mb-3">{texto}</p>
      <Link href={href} className="btn-primary">Reintentar</Link>
    </div>
  )
}
