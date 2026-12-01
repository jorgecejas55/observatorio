'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { esFechaIsoValida } from '@/lib/rrhh/fechas'
import {
  calcularIndicadores, evolucionMensual, filtrarLicencias, filtrosDelAnio, porArticulo, porDependencia, porTipo,
  type FiltrosMetricas as Filtros, type NivelAgregacion,
} from '@/lib/rrhh/metricas'
import type { BootstrapLicencias } from '@/lib/rrhh/tipos'
import FiltrosMetricas from './FiltrosMetricas'
import GraficoBarras, { type Medida } from './GraficoBarras'

function Indicador({ etiqueta, valor }: { etiqueta: string; valor: string | number }) {
  return (
    <div className="card p-4">
      <p className="text-xs text-text-secondary">{etiqueta}</p>
      <p className="text-2xl font-bold text-text-primary">{valor}</p>
    </div>
  )
}

/** Métricas de licencias (plan-rrhh.md §8). Todo se recalcula en el navegador al cambiar un filtro. */
export default function PanelMetricas({ datos, hoy }: { datos: BootstrapLicencias; hoy: string }) {
  const router = useRouter()
  const [filtros, setFiltros] = useState<Filtros>(() => filtrosDelAnio(hoy))
  const [nivel, setNivel] = useState<NivelAgregacion>('n1')
  const [medida, setMedida] = useState<Medida>('dias')
  const { articulos, dependencias } = datos.catalogos

  // Mientras una fecha se está tipeando, se usa el rango del año para no vaciar todo.
  const anio = filtrosDelAnio(hoy)
  const efectivos = {
    ...filtros,
    desde: esFechaIsoValida(filtros.desde) ? filtros.desde : anio.desde,
    hasta: esFechaIsoValida(filtros.hasta) ? filtros.hasta : anio.hasta,
  }
  const lista = useMemo(() => filtrarLicencias(datos.licencias, articulos, efectivos),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [datos.licencias, articulos, JSON.stringify(efectivos)])
  const indicadores = calcularIndicadores(lista)
  const categorias = useMemo(
    () => [...new Set(datos.licencias.map((l) => l.snap_categoria).filter(Boolean))].sort((a, b) => Number(a) - Number(b)),
    [datos.licencias],
  )

  return (
    <div className="space-y-4">
      <FiltrosMetricas
        filtros={filtros} catalogos={datos.catalogos} categorias={categorias} nivel={nivel} medida={medida}
        onFiltros={setFiltros} onNivel={setNivel} onMedida={setMedida}
      />
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
        <p>Una licencia cuenta en el período si su <strong>fecha de inicio</strong> cae dentro del rango. No incluye anuladas.</p>
        <button type="button" onClick={() => router.refresh()} className="btn-ghost text-sm">
          <i className="fa-solid fa-rotate" /> Actualizar datos
        </button>
      </div>

      {!indicadores ? (
        <p className="card p-6 text-center text-text-secondary">Sin datos para los filtros seleccionados.</p>
      ) : (
        <>
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-5">
            <Indicador etiqueta="Licencias" valor={indicadores.cantidad} />
            <Indicador etiqueta="Días totales" valor={indicadores.dias} />
            <Indicador etiqueta="Duración media (días)" valor={indicadores.duracionMedia.toLocaleString('es-AR')} />
            <Indicador etiqueta="Mediana (días)" valor={indicadores.mediana.toLocaleString('es-AR')} />
            <Indicador etiqueta="Agentes con licencia" valor={indicadores.agentes} />
          </div>
          <GraficoBarras titulo="Por dependencia" grupos={porDependencia(lista, nivel, dependencias)} medida={medida} />
          <GraficoBarras titulo="Licencias y franquicias" grupos={porTipo(lista, articulos)} medida={medida} />
          <GraficoBarras titulo="Por artículo" grupos={porArticulo(lista, articulos)} medida={medida} />
          <GraficoBarras
            titulo="Duración media por artículo (días)"
            grupos={porArticulo(lista, articulos).sort((a, b) => b.duracionMedia - a.duracionMedia)}
            medida="duracionMedia"
          />
          <GraficoBarras
            titulo={medida === 'dias' ? 'Días de licencia iniciados por mes' : 'Licencias iniciadas por mes'}
            grupos={evolucionMensual(lista, efectivos.desde, efectivos.hasta)} medida={medida} horizontal={false}
          />
        </>
      )}
    </div>
  )
}
