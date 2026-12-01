/** Filtros del listado de licencias (plan-rrhh.md §6). Funciones puras. */

import { coincideTexto } from './agentes'
import type { AgenteLicencias, Articulo, Licencia, TipoArticulo } from './tipos'

export interface FiltrosLicencias {
  texto: string
  dependenciaId: string
  tipo: '' | TipoArticulo
  articulo: string
  situacion: string
  desde: string
  hasta: string
  incluirAnuladas: boolean
}

export const FILTROS_LICENCIAS_VACIOS: FiltrosLicencias = {
  texto: '', dependenciaId: '', tipo: '', articulo: '', situacion: '', desde: '', hasta: '', incluirAnuladas: false,
}

/**
 * Agente por texto (apellido, nombre, DNI); dependencia y situación por la copia
 * histórica de la licencia; fechas por superposición con el rango.
 */
export function filtrarLicencias(
  licencias: Licencia[],
  agentes: Map<string, AgenteLicencias>,
  articulos: Articulo[],
  f: FiltrosLicencias,
): Licencia[] {
  const tipoDe = new Map(articulos.map((a) => [a.codigo, a.tipo]))
  return licencias
    .filter((l) => f.incluirAnuladas || l.estado !== 'anulada')
    .filter((l) => {
      const agente = agentes.get(l.id_agente)
      return !f.texto || (!!agente && coincideTexto(agente, f.texto))
    })
    .filter((l) => !f.dependenciaId || l.snap_dependencia_id === f.dependenciaId || l.snap_dependencia_n1 === f.dependenciaId)
    .filter((l) => !f.tipo || tipoDe.get(l.articulo_codigo) === f.tipo)
    .filter((l) => !f.articulo || l.articulo_codigo === f.articulo)
    .filter((l) => !f.situacion || l.snap_situacion_revista === f.situacion)
    .filter((l) => !f.desde || l.fecha_fin >= f.desde)
    .filter((l) => !f.hasta || l.fecha_inicio <= f.hasta)
    .sort((a, b) => (a.fecha_inicio < b.fecha_inicio ? 1 : -1))
}
