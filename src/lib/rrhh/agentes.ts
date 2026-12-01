/** Reglas del panel admin de agentes (plan-rrhh.md F3). Funciones puras. */

import { fichaSchema } from './ficha-schema'
import { capacitacionesDesactualizadas } from './ficha'
import type { AgenteResumen, Dependencia } from './tipos'

export interface EstadoFicha {
  /** Pasa toda la validación de la ficha (mismo criterio que al guardar). */
  completa: boolean
  capacitacionesDesactualizadas: boolean
  /** Modalidad del último guardado, o null si nunca se guardó. */
  modalidad: 'propia' | 'asistida' | null
}

export function estadoFicha(agente: AgenteResumen, hoy: string): EstadoFicha {
  const guardada = !!agente.ddjj_fecha
  return {
    completa: guardada && fichaSchema.safeParse(agente).success,
    capacitacionesDesactualizadas: capacitacionesDesactualizadas(agente.fecha_revision_capacitaciones, guardada, hoy),
    modalidad: guardada ? (agente.ddjj_modalidad === 'asistida' ? 'asistida' : 'propia') : null,
  }
}

export interface FiltrosAgentes {
  texto: string
  dependenciaId: string
  situacion: string
  estado: '' | 'activo' | 'baja'
}

export const FILTROS_AGENTES_VACIOS: FiltrosAgentes = { texto: '', dependenciaId: '', situacion: '', estado: 'activo' }

/** Normaliza para buscar sin tildes ni mayúsculas. */
export function normalizarBusqueda(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

/** Busca por apellido, nombres, DNI o email. */
export function coincideTexto(agente: { apellido: string; nombres: string; dni: string; email?: string }, texto: string): boolean {
  const buscado = normalizarBusqueda(texto)
  if (!buscado) return true
  const campos = [agente.apellido, agente.nombres, agente.dni, agente.email ?? ''].map(normalizarBusqueda)
  return campos.some((c) => c.includes(buscado)) || normalizarBusqueda(`${agente.apellido} ${agente.nombres}`).includes(buscado)
}

export function filtrarAgentes(agentes: AgenteResumen[], f: FiltrosAgentes): AgenteResumen[] {
  return agentes
    .filter((a) => coincideTexto(a, f.texto))
    .filter((a) => !f.dependenciaId || a.dependencia_id === f.dependenciaId)
    .filter((a) => !f.situacion || a.situacion_revista === f.situacion)
    .filter((a) => !f.estado || (a.estado || 'activo') === f.estado)
    .sort((a, b) => nombreAgente(a).localeCompare(nombreAgente(b), 'es'))
}

/** "Apellido, Nombres" o el email si la ficha todavía no tiene nombre. */
export function nombreAgente(a: { apellido: string; nombres: string; email?: string }): string {
  return [a.apellido, a.nombres].filter(Boolean).join(', ') || a.email || '(sin nombre)'
}

export function nombreDependencia(dependencias: Dependencia[], id: string): string {
  return dependencias.find((d) => d.id === id)?.nombre ?? ''
}
