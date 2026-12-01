'use client'

import { useState } from 'react'
import {
  guardarFichaSchema, erroresPorCampo, type CampoFicha, type FichaEntrada, type GuardarFichaValida,
} from '@/lib/rrhh/ficha-schema'
import { requiereCategoriaYLegajo } from '@/lib/rrhh/ficha'
import type { BootstrapFicha, Capacitacion, FichaAgente, Familiar, ResultadoGuardarFicha } from '@/lib/rrhh/tipos'
import { ErrorApiRrhh, mensajeDeError, pedirApiRrhh } from '../api-cliente'
import { useFilasEditables } from './useFilasEditables'
import { pestaniaDeError, type Pestania } from './pestanias'

const FAMILIAR_VACIO: Familiar = { apellido_nombre: '', dni: '', fecha_nac: '', vinculo: '' }
const CAPACITACION_VACIA: Capacitacion = { nombre: '', institucion: '', fecha_fin: '', carga_horaria: '' }

export type CambiarCampo = (campo: CampoFicha, valor: string) => void

const CAMPOS_EDITABLES: CampoFicha[] = [
  'apellido', 'nombres', 'dni', 'cuil', 'fecha_nac', 'domicilio_real', 'domicilio_actual', 'celular',
  'ref_nombre', 'ref_vinculo', 'ref_vinculo_otro', 'ref_celular', 'nivel_estudios', 'titulo',
  'dependencia_id', 'situacion_revista', 'categoria', 'legajo', 'agrupamiento',
]

/** Siempre strings: un campo ausente quedaría `undefined` y React lo trata como input no controlado. */
function fichaEditable(f: Partial<FichaAgente>): FichaEntrada {
  return Object.fromEntries(CAMPOS_EDITABLES.map((c) => [c, f[c] ?? ''])) as FichaEntrada
}

/** Efectos de un cambio sobre otros campos (§4.2: al pasar a Contratados se limpian categoría y legajo). */
function aplicarCambio(f: FichaEntrada, campo: CampoFicha, valor: string, igualDomicilio: boolean): FichaEntrada {
  const nueva = { ...f, [campo]: valor }
  if (campo === 'situacion_revista' && !requiereCategoriaYLegajo(valor)) {
    nueva.categoria = ''
    nueva.legajo = ''
  }
  if (campo === 'domicilio_real' && igualDomicilio) nueva.domicilio_actual = valor
  return nueva
}

function sinErroresDe(errores: Record<string, string>, prefijo: string): Record<string, string> {
  return Object.fromEntries(Object.entries(errores).filter(([clave]) => !clave.startsWith(prefijo)))
}

/** La ficha tal como quedó guardada: con esto la pantalla vuelve al modo vista sin recargar. */
function fichaGuardada(inicial: BootstrapFicha, datos: GuardarFichaValida, r: ResultadoGuardarFicha): BootstrapFicha {
  return {
    ...inicial,
    ficha: { ...inicial.ficha, ...datos.ficha, ...r },
    familiares: datos.familiares,
    capacitaciones: datos.capacitaciones,
  }
}

export function useFormFicha(
  inicial: BootstrapFicha,
  onGuardado: (guardada: BootstrapFicha) => void,
  apiUrl: string,
  pestaniaInicial: Pestania = 'personal',
) {
  const [ficha, setFicha] = useState(() => fichaEditable(inicial.ficha))
  const [igualDomicilio, setIgualDomicilio] = useState(
    () => !!inicial.ficha.domicilio_real && inicial.ficha.domicilio_real === inicial.ficha.domicilio_actual,
  )
  const familiares = useFilasEditables(inicial.familiares, FAMILIAR_VACIO)
  const capacitaciones = useFilasEditables(inicial.capacitaciones, CAPACITACION_VACIA)
  const [ddjjAceptada, setDdjjAceptada] = useState(false)
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [pestania, setPestania] = useState<Pestania>(pestaniaInicial)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState('')

  function marcarEditado(prefijoError: string) {
    setErrores((e) => sinErroresDe(e, prefijoError))
  }

  const cambiarCampo: CambiarCampo = (campo, valor) => {
    setFicha((f) => aplicarCambio(f, campo, valor, igualDomicilio))
    marcarEditado(`ficha.${campo}`)
  }

  function cambiarIgualDomicilio(igual: boolean) {
    setIgualDomicilio(igual)
    if (igual) setFicha((f) => ({ ...f, domicilio_actual: f.domicilio_real }))
  }

  function mostrarErrores(nuevos: Record<string, string>, texto = 'Revisá los campos marcados en rojo.') {
    setErrores(nuevos)
    setMensaje(texto)
    const primera = Object.keys(nuevos).map(pestaniaDeError).find(Boolean)
    if (primera) setPestania(primera)
  }

  async function guardar() {
    const datos = { ficha, familiares: familiares.filas, capacitaciones: capacitaciones.filas, ddjjAceptada }
    const validado = guardarFichaSchema.safeParse(datos)
    if (!validado.success) return mostrarErrores(erroresPorCampo(validado.error))

    setGuardando(true)
    setMensaje('')
    try {
      const r = await pedirApiRrhh<ResultadoGuardarFicha>(apiUrl, 'PUT', datos)
      onGuardado(fichaGuardada(inicial, validado.data, r))
    } catch (error) {
      setGuardando(false)
      if (error instanceof ErrorApiRrhh && error.errores) mostrarErrores(error.errores, error.message)
      else setMensaje(mensajeDeError(error))
    }
  }

  return {
    ficha, igualDomicilio, familiares, capacitaciones, ddjjAceptada, errores, pestania, guardando, mensaje,
    cambiarCampo, cambiarIgualDomicilio, setPestania, guardar,
    cambiarFamiliares: () => marcarEditado('familiares'),
    cambiarCapacitaciones: () => marcarEditado('capacitaciones'),
    aceptarDdjj: (acepta: boolean) => {
      setDdjjAceptada(acepta)
      marcarEditado('ddjjAceptada')
    },
  }
}
