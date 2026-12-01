/**
 * Métricas de licencias (plan-rrhh.md §8). Funciones puras sobre el dataset.
 * - Se excluyen las anuladas.
 * - Una licencia cuenta en el período si su FECHA DE INICIO cae en el rango.
 * - Dependencia, situación y categoría salen de la copia histórica (snap_*).
 * - Sin datos → null (la UI muestra "Sin datos", nunca 0).
 */

import type { Articulo, Dependencia, Licencia, TipoArticulo } from './tipos'

export interface FiltrosMetricas {
  desde: string
  hasta: string
  situacion: string
  categoria: string
  dependenciaId: string
  tipo: '' | TipoArticulo
  articulo: string
}

export type NivelAgregacion = 'unidad' | 'n1'

export interface Indicadores {
  cantidad: number
  dias: number
  duracionMedia: number
  mediana: number
  agentes: number
}

export interface Grupo {
  clave: string
  etiqueta: string
  cantidad: number
  dias: number
  duracionMedia: number
}

export function filtrosDelAnio(hoy: string): FiltrosMetricas {
  const anio = hoy.slice(0, 4)
  return { desde: `${anio}-01-01`, hasta: `${anio}-12-31`, situacion: '', categoria: '', dependenciaId: '', tipo: '', articulo: '' }
}

const dias = (l: Licencia) => Number(l.dias) || 0

export function filtrarLicencias(licencias: Licencia[], articulos: Articulo[], f: FiltrosMetricas): Licencia[] {
  const tipoDe = new Map(articulos.map((a) => [a.codigo, a.tipo]))
  return licencias.filter((l) =>
    l.estado !== 'anulada' &&
    (!f.desde || l.fecha_inicio >= f.desde) &&
    (!f.hasta || l.fecha_inicio <= f.hasta) &&
    (!f.situacion || l.snap_situacion_revista === f.situacion) &&
    (!f.categoria || l.snap_categoria === f.categoria) &&
    (!f.dependenciaId || l.snap_dependencia_id === f.dependenciaId || l.snap_dependencia_n1 === f.dependenciaId) &&
    (!f.tipo || tipoDe.get(l.articulo_codigo) === f.tipo) &&
    (!f.articulo || l.articulo_codigo === f.articulo),
  )
}

export function mediana(valores: number[]): number {
  if (!valores.length) return 0
  const orden = [...valores].sort((a, b) => a - b)
  const medio = Math.floor(orden.length / 2)
  return orden.length % 2 ? orden[medio] : (orden[medio - 1] + orden[medio]) / 2
}

const redondear = (n: number) => Math.round(n * 10) / 10

export function calcularIndicadores(licencias: Licencia[]): Indicadores | null {
  if (!licencias.length) return null
  const duraciones = licencias.map(dias)
  const total = duraciones.reduce((a, b) => a + b, 0)
  return {
    cantidad: licencias.length,
    dias: total,
    duracionMedia: redondear(total / licencias.length),
    mediana: mediana(duraciones),
    agentes: new Set(licencias.map((l) => l.id_agente)).size,
  }
}

/** Agrupa por una clave; ordena por días de mayor a menor. */
export function agrupar(licencias: Licencia[], clave: (l: Licencia) => string, etiqueta: (c: string) => string): Grupo[] {
  const grupos = new Map<string, { cantidad: number; dias: number }>()
  for (const l of licencias) {
    const c = clave(l)
    const g = grupos.get(c) ?? { cantidad: 0, dias: 0 }
    grupos.set(c, { cantidad: g.cantidad + 1, dias: g.dias + dias(l) })
  }
  return [...grupos.entries()]
    .map(([c, g]) => ({ clave: c, etiqueta: etiqueta(c), ...g, duracionMedia: redondear(g.dias / g.cantidad) }))
    .sort((a, b) => b.dias - a.dias)
}

export function porDependencia(licencias: Licencia[], nivel: NivelAgregacion, dependencias: Dependencia[]): Grupo[] {
  const nombres = new Map(dependencias.map((d) => [d.id, d.nombre]))
  const clave = nivel === 'n1' ? (l: Licencia) => l.snap_dependencia_n1 : (l: Licencia) => l.snap_dependencia_id
  return agrupar(licencias, (l) => clave(l) || 'sin', (c) => nombres.get(c) ?? 'Sin dependencia')
}

export function porArticulo(licencias: Licencia[], articulos: Articulo[]): Grupo[] {
  const etiquetas = new Map(articulos.map((a) => [a.codigo, `${a.etiqueta} — ${a.descripcion}`]))
  return agrupar(licencias, (l) => l.articulo_codigo, (c) => etiquetas.get(c) ?? c)
}

export function porTipo(licencias: Licencia[], articulos: Articulo[]): Grupo[] {
  const tipoDe = new Map(articulos.map((a) => [a.codigo, a.tipo]))
  return agrupar(licencias, (l) => tipoDe.get(l.articulo_codigo) ?? 'licencia', (c) => (c === 'franquicia' ? 'Franquicias' : 'Licencias'))
}

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

/** Días de licencia iniciados por mes, con todos los meses del rango (los vacíos en 0 dentro de una serie con datos). */
export function evolucionMensual(licencias: Licencia[], desde: string, hasta: string): Grupo[] {
  const porMes = agrupar(licencias, (l) => l.fecha_inicio.slice(0, 7), (c) => c)
  const indice = new Map(porMes.map((g) => [g.clave, g]))
  const meses: Grupo[] = []
  let [anio, mes] = desde.slice(0, 7).split('-').map(Number)
  const fin = hasta.slice(0, 7)
  while (`${anio}-${String(mes).padStart(2, '0')}` <= fin && meses.length < 120) {
    const clave = `${anio}-${String(mes).padStart(2, '0')}`
    const g = indice.get(clave)
    meses.push({ clave, etiqueta: `${MESES[mes - 1]} ${String(anio).slice(2)}`, cantidad: g?.cantidad ?? 0, dias: g?.dias ?? 0, duracionMedia: g?.duracionMedia ?? 0 })
    mes += 1
    if (mes > 12) { mes = 1; anio += 1 }
  }
  return meses
}
