'use client'

import type { BootstrapFicha } from '@/lib/rrhh/tipos'
import { useFormFicha } from './useFormFicha'
import type { Pestania } from './pestanias'
import TabsFicha from './TabsFicha'
import SeccionPersonal from './SeccionPersonal'
import SeccionLaboral from './SeccionLaboral'
import SeccionEstudios from './SeccionEstudios'
import TablaFamiliares from './TablaFamiliares'
import TablaCapacitaciones from './TablaCapacitaciones'
import CheckDDJJ from './CheckDDJJ'

interface Props {
  inicial: BootstrapFicha
  email: string
  pestaniaInicial?: Pestania
  /** PUT de "Mi ficha" o de la carga asistida. */
  apiUrl: string
  /** Texto del checkbox: DDJJ del agente o declaración de carga asistida (§5.1). */
  textoDdjj: string
  onGuardado: (guardada: BootstrapFicha) => void
  /** Solo si la ficha ya estaba guardada: vuelve a la vista sin cambios. */
  onCancelar?: () => void
}

/** Edición de la ficha (plan-rrhh.md §4 y §5). Se guarda todo junto, con la DDJJ. */
export default function FormFicha({ inicial, email, pestaniaInicial, apiUrl, textoDdjj, onGuardado, onCancelar }: Props) {
  const f = useFormFicha(inicial, onGuardado, apiUrl, pestaniaInicial)

  return (
    <form onSubmit={(e) => { e.preventDefault(); f.guardar() }} noValidate className="space-y-4">
      <TabsFicha activa={f.pestania} errores={f.errores} onCambiar={f.setPestania} />

      <section role="tabpanel" id={`panel-${f.pestania}`} aria-labelledby={`tab-${f.pestania}`} className="card p-4">
        {f.pestania === 'personal' && (
          <SeccionPersonal
            ficha={f.ficha} email={email} errores={f.errores} onCampo={f.cambiarCampo}
            igualDomicilio={f.igualDomicilio} onIgualDomicilio={f.cambiarIgualDomicilio}
          />
        )}
        {f.pestania === 'laboral' && (
          <SeccionLaboral ficha={f.ficha} catalogos={inicial.catalogos} errores={f.errores} onCampo={f.cambiarCampo} />
        )}
        {f.pestania === 'familia' && (
          <TablaFamiliares
            filas={f.familiares.filas} errores={f.errores} onAgregar={f.familiares.agregar}
            onCambiar={(clave, campo, valor) => { f.familiares.cambiar(clave, campo, valor); f.cambiarFamiliares() }}
            onQuitar={(clave) => { f.familiares.quitar(clave); f.cambiarFamiliares() }}
          />
        )}
        {f.pestania === 'estudios' && (
          <SeccionEstudios ficha={f.ficha} errores={f.errores} onCampo={f.cambiarCampo}>
            <TablaCapacitaciones
              filas={f.capacitaciones.filas} errores={f.errores} onAgregar={f.capacitaciones.agregar}
              onCambiar={(clave, campo, valor) => { f.capacitaciones.cambiar(clave, campo, valor); f.cambiarCapacitaciones() }}
              onQuitar={(clave) => { f.capacitaciones.quitar(clave); f.cambiarCapacitaciones() }}
            />
          </SeccionEstudios>
        )}
      </section>

      <div className="card p-4 space-y-3">
        <CheckDDJJ texto={textoDdjj} aceptada={f.ddjjAceptada} error={f.errores.ddjjAceptada} onCambiar={f.aceptarDdjj} />
        {f.mensaje && <p role="alert" className="text-sm text-red-600">{f.mensaje}</p>}
        <div className="flex flex-col-reverse sm:flex-row gap-2">
          {onCancelar && (
            <button type="button" onClick={onCancelar} disabled={f.guardando} className="btn-ghost w-full sm:w-auto">
              Cancelar
            </button>
          )}
          <button type="submit" disabled={f.guardando} className="btn-primary w-full sm:w-auto disabled:opacity-50">
            <i className="fa-solid fa-floppy-disk" />
            {f.guardando ? 'Guardando…' : 'Guardar ficha'}
          </button>
        </div>
      </div>
    </form>
  )
}
