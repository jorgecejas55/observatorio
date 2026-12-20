'use client'

import { useState } from 'react'
import Toast from '@/components/shared/Toast'
import { TIPOS_FOTO } from '@/lib/municipios/alojamientos'
import FotoPrivada from './FotoPrivada'
import { useSubidaFotos } from './useSubidaFotos'

interface Props {
  /** POST suma una foto; DELETE `${urlSubida}/${fileId}` la quita. Ambos devuelven `{ fotos }`. */
  urlSubida: string
  /** GET `${urlFotos}/${fileId}` la muestra. */
  urlFotos: string
  iniciales: string[]
  maximo: number
  puedeSubir: boolean
  puedeQuitar: boolean
}

const contar = (n: number) => (n === 1 ? '1 foto' : `${n} fotos`)

/** Galería privada con carga. No depende de alojamientos: solo de las URLs. */
export default function Fotos({ urlSubida, urlFotos, iniciales, maximo, puedeSubir, puedeQuitar }: Props) {
  const [fotos, setFotos] = useState(iniciales)
  const [aviso, setAviso] = useState('')
  const [descartadas, setDescartadas] = useState(0)
  const { progreso, fallidas, error, subir } = useSubidaFotos(urlSubida, setFotos)
  const lugares = maximo - fotos.length

  async function subirYAvisar(archivos: File[]) {
    const subidas = await subir(archivos)
    if (subidas) setAviso(subidas === 1 ? 'Foto guardada' : `${contar(subidas)} guardadas`)
  }

  function alElegir(e: React.ChangeEvent<HTMLInputElement>) {
    const elegidas = Array.from(e.target.files ?? [])
    e.target.value = ''
    setDescartadas(Math.max(0, elegidas.length - lugares))
    if (elegidas.length) subirYAvisar(elegidas.slice(0, lugares))
  }

  return (
    <section className="card p-5 space-y-4">
      {aviso && <Toast message={aviso} onClose={() => setAviso('')} />}
      <div>
        <h2 className="font-semibold">Fotos ({fotos.length} de {maximo})</h2>
        <p className="text-sm text-text-secondary">
          Son de uso interno: no se publican.{puedeSubir && ' Cada foto queda guardada apenas termina de subir: no hace falta tocar nada más.'}
        </p>
      </div>
      {fotos.length > 0 && (
        <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {fotos.map((fileId, i) => (
            <FotoPrivada
              key={fileId} src={`${urlFotos}/${fileId}`} numero={i + 1} onQuitada={(f) => { setFotos(f); setAviso('Foto quitada') }}
              urlQuitar={puedeQuitar && !progreso ? `${urlSubida}/${fileId}` : undefined}
            />
          ))}
        </ul>
      )}
      {puedeSubir && lugares > 0 && !progreso && (
        <label className="btn-outline cursor-pointer focus-within:ring-2 focus-within:ring-primary/40">
          <i className="fa-solid fa-camera" aria-hidden /> Sumar fotos
          <input type="file" multiple accept={TIPOS_FOTO.join(',')} onChange={alElegir} className="sr-only" />
        </label>
      )}
      {progreso && (
        <p role="status" className="text-sm">
          <i className="fa-solid fa-spinner fa-spin mr-2" aria-hidden />
          Subiendo foto {progreso.actual} de {progreso.total}… No cierres esta página.
        </p>
      )}
      {descartadas > 0 && <p role="status" className="text-sm text-amber-800">El máximo es {maximo}: {contar(descartadas)} sin subir.</p>}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {fallidas.length > 0 && !progreso && lugares > 0 && (
        <button type="button" onClick={() => subirYAvisar(fallidas)} className="btn-outline">Reintentar {contar(fallidas.length)}</button>
      )}
    </section>
  )
}
