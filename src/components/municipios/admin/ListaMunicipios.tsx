'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { mensajeDeError } from '@/components/rrhh/api-cliente'
import Badge from '@/components/ui/Badge'
import type { Municipio } from '@/lib/municipios/tipos'
import { pedirApi } from '../api-cliente'

function EstadoBadge({ municipio }: { municipio: Municipio }) {
  if (!municipio.completo) return <Badge color="orange">Alta incompleta</Badge>
  return municipio.activo ? <Badge color="green">Activo</Badge> : <Badge>Inactivo</Badge>
}

function FilaMunicipio({ municipio }: { municipio: Municipio }) {
  const destino = municipio.completo
    ? `/admin/municipios/${municipio.id}`
    : `/admin/municipios/nuevo?completar=${municipio.id}`
  return (
    <li>
      <Link href={destino} className="flex items-center gap-3 p-4 hover:bg-gray-50">
        <span
          aria-hidden className="h-9 w-2 rounded-full flex-shrink-0"
          style={{ backgroundColor: municipio.color_primario || '#d1d5db' }}
        />
        <span className="flex-1 min-w-0">
          <span className="block font-semibold truncate">{municipio.nombre}</span>
          <span className="block text-xs text-text-secondary truncate">{municipio.departamento} · /m/{municipio.slug}</span>
        </span>
        <EstadoBadge municipio={municipio} />
        <i className="fa-solid fa-chevron-right text-xs text-gray-400" aria-hidden />
      </Link>
    </li>
  )
}

function Esqueleto() {
  return (
    <div className="card divide-y divide-gray-100" aria-label="Cargando municipios" role="status">
      {[0, 1, 2].map((i) => (
        <div key={i} className="p-4"><div className="h-9 rounded bg-gray-100 animate-pulse" /></div>
      ))}
    </div>
  )
}

export default function ListaMunicipios() {
  const [municipios, setMunicipios] = useState<Municipio[] | null>(null)
  const [error, setError] = useState('')

  const cargar = useCallback(async () => {
    setError('')
    try {
      setMunicipios(await pedirApi<Municipio[]>('/api/admin/municipios'))
    } catch (e) {
      setError(mensajeDeError(e))
    }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  if (error) {
    return (
      <div role="alert" className="card p-5 text-sm">
        <p className="text-red-600 mb-3">{error}</p>
        <button type="button" onClick={cargar} className="btn-outline">Reintentar</button>
      </div>
    )
  }
  if (!municipios) return <Esqueleto />
  if (municipios.length === 0) {
    return <p className="card p-5 text-sm text-text-secondary">Todavía no hay municipios dados de alta.</p>
  }
  return (
    <ul className="card divide-y divide-gray-100">
      {municipios.map((m) => <FilaMunicipio key={m.id} municipio={m} />)}
    </ul>
  )
}
