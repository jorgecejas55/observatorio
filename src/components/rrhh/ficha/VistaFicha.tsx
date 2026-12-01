'use client'

import { SECRETARIA } from '@/lib/rrhh/ficha'
import { isoAAr } from '@/lib/rrhh/fechas'
import type { BootstrapFicha } from '@/lib/rrhh/tipos'

interface Props {
  datos: BootstrapFicha
  email: string
}

function Dato({ label, valor }: { label: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs text-text-secondary">{label}</dt>
      <dd className="text-sm text-text-primary break-words">{valor || '—'}</dd>
    </div>
  )
}

function Bloque({ titulo, icono, children }: { titulo: string; icono: string; children: React.ReactNode }) {
  return (
    <section className="card p-4">
      <h2 className="font-semibold text-text-primary mb-3">
        <i className={`fa-solid ${icono} text-primary mr-2`} aria-hidden />{titulo}
      </h2>
      {children}
    </section>
  )
}

const GRILLA = 'grid gap-3 grid-cols-1 sm:grid-cols-2'

/** Ficha guardada en solo lectura: el agente la revisa y entra a editar con el botón del encabezado. */
export default function VistaFicha({ datos, email }: Props) {
  const { ficha, familiares, capacitaciones, catalogos } = datos
  const dependencia = catalogos.dependencias.find((d) => d.id === ficha.dependencia_id)?.nombre ?? ''
  const vinculo = ficha.ref_vinculo === 'Otro' ? `Otro (${ficha.ref_vinculo_otro})` : ficha.ref_vinculo

  return (
    <div className="space-y-4">
      <Bloque titulo="Datos personales" icono="fa-user">
        <dl className={GRILLA}>
          <Dato label="Apellido y nombres" valor={`${ficha.apellido}, ${ficha.nombres}`} />
          <Dato label="DNI" valor={ficha.dni} />
          <Dato label="CUIL" valor={ficha.cuil} />
          <Dato label="Fecha de nacimiento" valor={isoAAr(ficha.fecha_nac)} />
          <Dato label="Celular" valor={ficha.celular} />
          <Dato label="E-mail" valor={email} />
          <Dato label="Domicilio real (DNI)" valor={ficha.domicilio_real} />
          <Dato label="Domicilio actual" valor={ficha.domicilio_actual} />
        </dl>
        <h3 className="text-sm font-semibold text-text-primary mt-4 mb-2">Contacto de emergencia</h3>
        <dl className={GRILLA}>
          <Dato label="Nombre" valor={ficha.ref_nombre} />
          <Dato label="Vínculo" valor={vinculo} />
          <Dato label="Celular" valor={ficha.ref_celular} />
        </dl>
      </Bloque>

      <Bloque titulo="Datos laborales" icono="fa-briefcase">
        <dl className={GRILLA}>
          <Dato label="Secretaría" valor={SECRETARIA} />
          <Dato label="Dependencia" valor={dependencia} />
          <Dato label="Situación de revista" valor={ficha.situacion_revista} />
          {ficha.categoria && <Dato label="Categoría" valor={ficha.categoria} />}
          {ficha.legajo && <Dato label="Legajo N°" valor={ficha.legajo} />}
          {ficha.agrupamiento && <Dato label="Agrupamiento" valor={ficha.agrupamiento} />}
        </dl>
      </Bloque>

      <Bloque titulo="Grupo familiar" icono="fa-people-roof">
        {familiares.length === 0 ? (
          <p className="text-sm text-text-secondary">Sin familiares cargados.</p>
        ) : (
          <ul className="divide-y">
            {familiares.map((f, i) => (
              <li key={i} className="py-2 text-sm">
                <p className="font-medium text-text-primary">{f.apellido_nombre}</p>
                <p className="text-text-secondary">{f.vinculo} · DNI {f.dni} · {isoAAr(f.fecha_nac)}</p>
              </li>
            ))}
          </ul>
        )}
      </Bloque>

      <Bloque titulo="Estudios y capacitaciones" icono="fa-graduation-cap">
        <dl className={GRILLA}>
          <Dato label="Nivel de estudios" valor={ficha.nivel_estudios} />
          {ficha.titulo && <Dato label="Título" valor={ficha.titulo} />}
        </dl>
        <h3 className="text-sm font-semibold text-text-primary mt-4 mb-2">Capacitaciones y cursos</h3>
        {capacitaciones.length === 0 ? (
          <p className="text-sm text-text-secondary">Sin capacitaciones cargadas.</p>
        ) : (
          <ul className="divide-y">
            {capacitaciones.map((c, i) => (
              <li key={i} className="py-2 text-sm">
                <p className="font-medium text-text-primary">{c.nombre}</p>
                <p className="text-text-secondary">
                  {c.institucion} · finalizó {isoAAr(c.fecha_fin)}{c.carga_horaria && ` · ${c.carga_horaria} h`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Bloque>
    </div>
  )
}
