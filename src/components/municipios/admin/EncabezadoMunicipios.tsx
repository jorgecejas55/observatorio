import Link from 'next/link'

export default function EncabezadoMunicipios({ titulo }: { titulo: string }) {
  return (
    <>
      <Link href="/admin/municipios" className="text-sm text-primary">
        <i className="fa-solid fa-arrow-left mr-1" /> Municipios
      </Link>
      <h2 className="section-title mt-2 mb-6">{titulo}</h2>
    </>
  )
}
