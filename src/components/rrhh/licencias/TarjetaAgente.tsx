import { nombreAgente, nombreDependencia } from '@/lib/rrhh/agentes'
import type { AgenteLicencias, Dependencia } from '@/lib/rrhh/tipos'

interface Props {
  agente: AgenteLicencias
  dependencias: Dependencia[]
  onCambiar?: () => void
}

/** Datos del agente elegido, en solo lectura (§6.1). */
export default function TarjetaAgente({ agente, dependencias, onCambiar }: Props) {
  const datos: [string, string][] = [
    ['DNI', agente.dni], ['CUIL', agente.cuil], ['Celular', agente.celular],
    ['Dependencia', nombreDependencia(dependencias, agente.dependencia_id)],
    ['Situación de revista', agente.situacion_revista], ['Categoría', agente.categoria], ['Legajo', agente.legajo],
  ]
  return (
    <div className="rounded-xl border border-primary/30 bg-primary/5 p-3">
      <div className="flex items-start justify-between gap-2">
        <p className="font-semibold text-text-primary">{nombreAgente(agente)}</p>
        {onCambiar && <button type="button" onClick={onCambiar} className="btn-ghost text-sm">Cambiar</button>}
      </div>
      <dl className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2 text-sm">
        {datos.filter(([, v]) => v).map(([k, v]) => (
          <div key={k}><dt className="text-xs text-text-secondary">{k}</dt><dd className="text-text-primary">{v}</dd></div>
        ))}
      </dl>
    </div>
  )
}
