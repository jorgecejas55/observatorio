import type { CambioUsuario } from './cambios-usuario'

interface Props {
  cambio: CambioUsuario
  enviando: boolean
  onConfirmar: () => void
  onCancelar: () => void
}

export default function ConfirmarCambio({ cambio, enviando, onConfirmar, onCancelar }: Props) {
  return (
    <div role="group" aria-label="Confirmar cambio" className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm space-y-2">
      <p>{cambio.pregunta}</p>
      <div className="flex gap-2">
        <button type="button" disabled={enviando} onClick={onConfirmar} className="btn-primary text-sm disabled:opacity-60">
          {enviando ? cambio.enCurso : 'Sí, confirmar'}
        </button>
        <button type="button" disabled={enviando} onClick={onCancelar} className="btn-ghost text-sm">Cancelar</button>
      </div>
    </div>
  )
}
