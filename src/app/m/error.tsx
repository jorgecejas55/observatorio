'use client'

export default function ErrorMunicipio({ reset }: { reset: () => void }) {
  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div role="alert" className="card p-6 text-sm text-center">
        <p className="text-red-600 mb-3">No se pudo conectar con el servidor de datos. Probá de nuevo en unos segundos.</p>
        <button type="button" onClick={reset} className="btn-outline">Reintentar</button>
      </div>
    </main>
  )
}
