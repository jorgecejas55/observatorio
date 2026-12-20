'use client'

export default function ErrorMunicipios({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="card p-5 text-sm">
      <p className="text-red-600 mb-3">No se pudo conectar con el servidor de datos. Probá de nuevo.</p>
      <button type="button" onClick={reset} className="btn-outline">Reintentar</button>
    </div>
  )
}
