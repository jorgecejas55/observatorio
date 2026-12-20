import Link from 'next/link'

export default function VolverAlojamientos({ slug }: { slug: string }) {
  return (
    <Link href={`/m/${slug}/admin/alojamientos`} className="text-sm text-primary">
      <i className="fa-solid fa-arrow-left mr-1" aria-hidden /> Alojamientos
    </Link>
  )
}
