'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { ConfiguracionRrhh } from '@/lib/rrhh/tipos'
import { useGuardarConfig } from './useGuardarConfig'

type ArticuloConfig = ConfiguracionRrhh['articulos'][number]

interface Props {
  inicial: ArticuloConfig
  /** Alta: el código se puede escribir y el formulario se vacía al guardar. */
  nuevo?: boolean
}

/** Alta o edición de un artículo (§3 Configuración). Nunca se borra: se desactiva. */
export default function FilaArticulo({ inicial, nuevo = false }: Props) {
  const router = useRouter()
  const [a, setA] = useState(inicial)
  const { guardar, enviando, error, errores, guardado } = useGuardarConfig()
  const set = (campo: keyof ArticuloConfig) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setA({ ...a, [campo]: e.target.value })

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    const ok = await guardar({ entidad: 'articulo', ...a, activo: a.activo === 'TRUE' })
    if (ok && nuevo) setA(inicial)
    // Un ítem nuevo aparece en la lista recién al volver a pedir la página.
    if (ok && nuevo) router.refresh()
  }

  return (
    <form onSubmit={enviar} className="py-3 grid gap-2 grid-cols-2 sm:grid-cols-12 items-end">
      <input aria-label="Código" value={a.codigo} onChange={set('codigo')} readOnly={!nuevo} placeholder="Código"
        className={`input sm:col-span-2 ${nuevo ? '' : 'bg-gray-100'}`} />
      <input aria-label="Etiqueta" value={a.etiqueta} onChange={set('etiqueta')} placeholder="Art. 99" className="input sm:col-span-2" />
      <input aria-label="Descripción" value={a.descripcion} onChange={set('descripcion')} placeholder="Descripción"
        className="input col-span-2 sm:col-span-4" />
      <select aria-label="Tipo" value={a.tipo} onChange={set('tipo')} className="input sm:col-span-2">
        <option value="licencia">Licencia</option>
        <option value="franquicia">Franquicia</option>
      </select>
      <input aria-label="Orden" value={a.orden} onChange={set('orden')} inputMode="numeric" className="input sm:col-span-1" />
      <label className="flex items-center gap-1 text-sm sm:col-span-1">
        <input type="checkbox" checked={a.activo === 'TRUE'} onChange={(e) => setA({ ...a, activo: e.target.checked ? 'TRUE' : 'FALSE' })} />
        Activo
      </label>
      <div className="col-span-2 sm:col-span-12 flex items-center gap-3">
        <button type="submit" disabled={enviando} className="btn-outline text-sm disabled:opacity-50">
          {enviando ? 'Guardando…' : nuevo ? 'Agregar' : 'Guardar'}
        </button>
        {guardado && !nuevo && <span className="text-xs text-green-700">Guardado</span>}
        {error && <span role="alert" className="text-xs text-red-600">{Object.values(errores)[0] ?? error}</span>}
      </div>
    </form>
  )
}
