'use client'

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Grupo } from '@/lib/rrhh/metricas'

export type Medida = 'dias' | 'cantidad'

const COLOR_SERIE = '#db2777' // primary del proyecto: una sola serie de magnitud, un solo tono
type Campo = Medida | 'duracionMedia'
const ETIQUETA_MEDIDA: Record<Campo, string> = { dias: 'Días', cantidad: 'Licencias', duracionMedia: 'Duración media (días)' }

interface Props {
  titulo: string
  grupos: Grupo[]
  medida: Campo
  /** Barras horizontales para etiquetas largas (dependencias, artículos); verticales para meses. */
  horizontal?: boolean
}

/** Gráfico de una serie con tooltip y tabla accesible debajo (los datos nunca quedan solo en el color). */
export default function GraficoBarras({ titulo, grupos, medida, horizontal = true }: Props) {
  const alto = horizontal ? Math.max(160, grupos.length * 36 + 40) : 260

  return (
    <section className="card p-4">
      <h2 className="font-semibold text-text-primary mb-3">{titulo}</h2>
      <div style={{ height: alto }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={grupos} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ left: 8, right: 16 }} barCategoryGap={6}>
            <CartesianGrid stroke="#e5e7eb" horizontal={!horizontal} vertical={horizontal} />
            {horizontal ? (
              <>
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <YAxis type="category" dataKey="etiqueta" width={150} tick={{ fontSize: 11, fill: '#374151' }} />
              </>
            ) : (
              <>
                <XAxis dataKey="etiqueta" tick={{ fontSize: 11, fill: '#6b7280' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#6b7280' }} width={36} />
              </>
            )}
            <Tooltip cursor={{ fill: 'rgba(0,0,0,0.04)' }} formatter={(v) => [String(v), ETIQUETA_MEDIDA[medida]]} />
            <Bar dataKey={medida} name={ETIQUETA_MEDIDA[medida]} fill={COLOR_SERIE} radius={horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-text-secondary">Ver tabla</summary>
        <table className="w-full mt-2 text-left">
          <thead className="text-xs text-text-secondary">
            <tr><th className="py-1">{horizontal ? 'Categoría' : 'Mes'}</th><th>Licencias</th><th>Días</th><th>Duración media</th></tr>
          </thead>
          <tbody className="divide-y">
            {grupos.map((g) => (
              <tr key={g.clave}><td className="py-1">{g.etiqueta}</td><td>{g.cantidad}</td><td>{g.dias}</td><td>{g.cantidad ? g.duracionMedia : '—'}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}
