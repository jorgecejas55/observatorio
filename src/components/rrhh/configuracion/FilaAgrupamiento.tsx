'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { ConfiguracionRrhh } from '@/lib/rrhh/tipos'
import { useGuardarConfig } from './useGuardarConfig'

type ItemCatalogo = ConfiguracionRrhh['catalogos'][number]

interface Props {
  inicial: ItemCatalogo
  nuevo?: boolean
}

/** Alta o edición de un valor de agrupamiento (P2). El valor es la clave: solo se escribe al crearlo. */
export default function FilaAgrupamiento({ inicial, nuevo = false }: Props) {
  const router = useRouter()
  const [c, setC] = useState(inicial)
  const { guardar, enviando, error, errores, guardado } = useGuardarConfig()

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    const ok = await guardar({ entidad: 'catalogo', tipo: 'agrupamiento', valor: c.valor, orden: c.orden, activo: c.activo === 'TRUE' })
    if (ok && nuevo) setC(inicial)
    // Un ítem nuevo aparece en la lista recién al volver a pedir la página.
    if (ok && nuevo) router.refresh()
  }

  return (
    <form onSubmit={enviar} className="py-3 flex flex-wrap items-center gap-2">
      <input aria-label="Valor" value={c.valor} onChange={(e) => setC({ ...c, valor: e.target.value })} readOnly={!nuevo}
        placeholder="Nuevo agrupamiento" className={`input flex-1 min-w-40 ${nuevo ? '' : 'bg-gray-100'}`} />
      <input aria-label="Orden" value={c.orden} onChange={(e) => setC({ ...c, orden: e.target.value })} inputMode="numeric" className="input w-20" />
      <label className="flex items-center gap-1 text-sm">
        <input type="checkbox" checked={c.activo === 'TRUE'} onChange={(e) => setC({ ...c, activo: e.target.checked ? 'TRUE' : 'FALSE' })} />
        Activo
      </label>
      <button type="submit" disabled={enviando} className="btn-outline text-sm disabled:opacity-50">
        {enviando ? 'Guardando…' : nuevo ? 'Agregar' : 'Guardar'}
      </button>
      {guardado && !nuevo && <span className="text-xs text-green-700">Guardado</span>}
      {error && <span role="alert" className="text-xs text-red-600 w-full">{Object.values(errores)[0] ?? error}</span>}
    </form>
  )
}
