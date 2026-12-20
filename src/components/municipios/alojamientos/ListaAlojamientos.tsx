'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { mensajeDeError } from '@/components/rrhh/api-cliente'
import Badge from '@/components/ui/Badge'
import { etiquetaTipo, type Alojamiento } from '@/lib/municipios/alojamientos'
import { pedirApi } from '../api-cliente'
import { filtrarAlojamientos, type Filtros } from './filtrar'
import FiltrosAlojamientos from './FiltrosAlojamientos'

const POR_PAGINA = 30

function FilaAlojamiento({ slug, alojamiento: a }: { slug: string; alojamiento: Alojamiento }) {
  return (
    <li>
      <Link href={`/m/${slug}/admin/alojamientos/${a.id}`} className="flex items-center gap-3 p-4 hover:bg-gray-50">
        <span className="flex-1 min-w-0">
          <span className="block font-semibold truncate">{a.nombre}</span>
          <span className="block text-xs text-text-secondary">
            {etiquetaTipo(a.tipo)} · {a.localidad} · {a.capacidad_hab} hab.
          </span>
        </span>
        {a.fotos.length > 0 && (
          <span className="text-xs text-text-secondary whitespace-nowrap" aria-label={`${a.fotos.length} fotos`}>
            <i className="fa-solid fa-image mr-1" aria-hidden />{a.fotos.length}
          </span>
        )}
        {!a.activo && <Badge>Inactivo</Badge>}
        <i className="fa-solid fa-chevron-right text-xs text-gray-400" aria-hidden />
      </Link>
    </li>
  )
}

export default function ListaAlojamientos({ slug }: { slug: string }) {
  const [alojamientos, setAlojamientos] = useState<Alojamiento[] | null>(null)
  const [error, setError] = useState('')
  const [filtros, setFiltros] = useState<Filtros>({ texto: '', tipo: '', incluirInactivos: false })
  const [visibles, setVisibles] = useState(POR_PAGINA)

  const cargar = useCallback(async () => {
    setError('')
    try {
      setAlojamientos(await pedirApi<Alojamiento[]>(`/api/m/${slug}/alojamientos`))
    } catch (e) {
      setError(mensajeDeError(e))
    }
  }, [slug])

  useEffect(() => { cargar() }, [cargar])

  const filtrados = useMemo(() => filtrarAlojamientos(alojamientos ?? [], filtros), [alojamientos, filtros])

  if (error) {
    return (
      <div role="alert" className="card p-5 text-sm">
        <p className="text-red-600 mb-3">{error}</p>
        <button type="button" onClick={cargar} className="btn-outline">Reintentar</button>
      </div>
    )
  }
  if (!alojamientos) return <p role="status" className="card p-5 text-sm text-text-secondary animate-pulse">Cargando alojamientos…</p>
  if (alojamientos.length === 0) {
    return <p className="card p-5 text-sm text-text-secondary">Todavía no hay alojamientos cargados.</p>
  }
  return (
    <div className="space-y-4">
      <FiltrosAlojamientos filtros={filtros} onCambio={(cambios) => setFiltros((f) => ({ ...f, ...cambios }))} />
      <p role="status" className="text-sm text-text-secondary">
        {filtrados.length === 1 ? '1 alojamiento' : `${filtrados.length} alojamientos`}
      </p>
      {filtrados.length > 0 && (
        <ul className="card divide-y divide-gray-100">
          {filtrados.slice(0, visibles).map((a) => <FilaAlojamiento key={a.id} slug={slug} alojamiento={a} />)}
        </ul>
      )}
      {filtrados.length > visibles && (
        <button type="button" onClick={() => setVisibles((v) => v + POR_PAGINA)} className="btn-outline w-full">Mostrar más</button>
      )}
    </div>
  )
}
