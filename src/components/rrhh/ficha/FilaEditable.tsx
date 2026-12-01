'use client'

interface Props {
  titulo: string
  onQuitar: () => void
  children: React.ReactNode
}

/** Tarjeta de una fila de tabla editable (en el celular, una tabla de columnas no entra). */
export default function FilaEditable({ titulo, onQuitar, children }: Props) {
  return (
    <li className="rounded-xl border border-gray-200 p-3">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-semibold text-text-primary">{titulo}</p>
        <button type="button" onClick={onQuitar} className="btn-ghost text-sm text-red-600" aria-label={`Quitar ${titulo}`}>
          <i className="fa-solid fa-trash-can" /> Quitar
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </li>
  )
}
