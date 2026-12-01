/** Esqueleto mientras el GAS responde (el arranque en frío puede tardar varios segundos). */
export default function CargandoFicha() {
  return (
    <div className="max-w-3xl mx-auto space-y-4 animate-pulse" aria-busy="true" aria-label="Cargando tu ficha">
      <div className="card p-4 space-y-2">
        <div className="h-6 w-32 bg-gray-200 rounded" />
        <div className="h-8 bg-gray-100 rounded" />
      </div>
      <div className="flex gap-2">
        {[1, 2, 3, 4].map((i) => <div key={i} className="h-9 w-24 bg-gray-200 rounded-full" />)}
      </div>
      <div className="card p-4 grid gap-4 sm:grid-cols-2">
        {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-14 bg-gray-100 rounded-xl" />)}
      </div>
      <p className="text-sm text-text-secondary text-center">Cargando tu ficha…</p>
    </div>
  )
}
