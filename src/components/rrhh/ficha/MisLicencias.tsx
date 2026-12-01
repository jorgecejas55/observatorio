'use client'

import { isoAAr } from '@/lib/rrhh/fechas'
import type { Articulo, LicenciaAgente } from '@/lib/rrhh/tipos'

interface Props {
  licencias: LicenciaAgente[]
  articulos: Articulo[]
  titulo?: string
}

/** Licencias vigentes del agente en solo lectura (D4), con acceso a su constancia. */
export default function MisLicencias({ licencias, articulos, titulo = 'Mis licencias' }: Props) {
  const etiqueta = (codigo: string) => {
    const a = articulos.find((x) => x.codigo === codigo)
    return a ? `${a.etiqueta} — ${a.descripcion}` : codigo
  }

  return (
    <section className="card p-4">
      <h2 className="font-semibold text-text-primary mb-3">
        <i className="fa-solid fa-calendar-check text-primary mr-2" aria-hidden />{titulo}
      </h2>
      {licencias.length === 0 ? (
        <p className="text-sm text-text-secondary">No hay licencias registradas.</p>
      ) : (
        <ul className="divide-y">
          {licencias.map((l) => (
            <li key={l.id_licencia} className="py-2 text-sm flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium text-text-primary">{etiqueta(l.articulo_codigo)}</p>
                <p className="text-text-secondary">
                  {isoAAr(l.fecha_inicio)} al {isoAAr(l.fecha_fin)} · {l.dias} {l.dias === '1' ? 'día' : 'días'}
                </p>
              </div>
              {l.tiene_constancia && (
                <a
                  href={`/api/rrhh/constancias/${l.id_licencia}`} target="_blank" rel="noopener noreferrer"
                  className="btn-ghost text-sm"
                >
                  <i className="fa-solid fa-paperclip" /> Constancia
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
