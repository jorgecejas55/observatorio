import Link from 'next/link'
import { nombreAgente, nombreDependencia, type EstadoFicha } from '@/lib/rrhh/agentes'
import type { AgenteResumen, Dependencia } from '@/lib/rrhh/tipos'

interface Props {
  agente: AgenteResumen
  estado: EstadoFicha
  dependencias: Dependencia[]
}

function Badge({ clase, children }: { clase: string; children: React.ReactNode }) {
  return <span className={`badge ${clase}`}>{children}</span>
}

/** Una fila del listado con los badges de §5.1 y F3. */
export default function FilaAgente({ agente, estado, dependencias }: Props) {
  const detalle = [agente.dni && `DNI ${agente.dni}`, nombreDependencia(dependencias, agente.dependencia_id), agente.situacion_revista]
    .filter(Boolean).join(' · ')

  return (
    <li>
      <Link href={`/rrhh/admin/agentes/${agente.id_agente}`} className="py-3 flex flex-col gap-1 hover:bg-gray-50 -mx-2 px-2 rounded-lg">
        <p className="font-medium text-text-primary">{nombreAgente(agente)}</p>
        {detalle && <p className="text-xs text-text-secondary">{detalle}</p>}
        <div className="flex flex-wrap gap-1 mt-1">
          {agente.estado === 'baja' && <Badge clase="bg-gray-200 text-gray-700">De baja</Badge>}
          {estado.modalidad === null && <Badge clase="bg-red-100 text-red-700">Sin cargar</Badge>}
          {estado.modalidad !== null && !estado.completa && <Badge clase="bg-red-100 text-red-700">Ficha incompleta</Badge>}
          {estado.capacitacionesDesactualizadas && <Badge clase="bg-amber-100 text-amber-800">Capacitaciones desactualizadas</Badge>}
          {estado.modalidad === 'asistida' && <Badge clase="bg-blue-100 text-blue-800">Carga asistida</Badge>}
          {estado.modalidad === 'propia' && <Badge clase="bg-green-100 text-green-700">Carga propia</Badge>}
          {agente.usuario_activo === null && <Badge clase="bg-gray-100 text-gray-600">Sin usuario</Badge>}
          {agente.usuario_activo === false && <Badge clase="bg-gray-100 text-gray-600">Usuario inactivo</Badge>}
        </div>
      </Link>
    </li>
  )
}
