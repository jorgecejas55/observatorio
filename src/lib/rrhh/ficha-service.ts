/**
 * Servicio server-side de fichas (plan-rrhh.md §4, §5 y F3).
 * "Mi ficha" usa el email de la sesión; la carga asistida, el id del agente.
 * Sin caché en Next: son datos personales.
 */

import { llamarRrhh } from './gasClient'
import { hoyIsoArgentina } from './fechas'
import type { GuardarFichaValida } from './ficha-schema'
import type { BootstrapFicha, ModalidadDdjj, ResultadoGuardarFicha } from './tipos'

/** A quién pertenece la ficha: por email (propia) o por id (panel admin). */
export type ClaveFicha = { email: string } | { idAgente: string }

/**
 * Ficha + licencias + catálogos. `crearSiFalta` es para admins RRHH en "Mi ficha":
 * también son agentes y su ficha se crea vacía la primera vez (§9.5 bis).
 */
export function obtenerBootstrapFicha(clave: ClaveFicha, crearSiFalta = false): Promise<BootstrapFicha> {
  return llamarRrhh<BootstrapFicha>('ficha/bootstrap', { ...clave, crearSiFalta })
}

/** Guarda la ficha completa con la DDJJ. `actor` es quien firma (el agente o el admin). */
export function guardarFicha(
  clave: ClaveFicha,
  actor: string,
  modalidad: ModalidadDdjj,
  datos: GuardarFichaValida,
): Promise<ResultadoGuardarFicha> {
  return llamarRrhh<ResultadoGuardarFicha>('ficha/guardar', {
    ...clave,
    actor,
    modalidad,
    hoy: hoyIsoArgentina(),
    ficha: datos.ficha,
    familiares: datos.familiares,
    capacitaciones: datos.capacitaciones,
  })
}

export function confirmarCapacitacionesSinCambios(email: string): Promise<{ fecha_revision_capacitaciones: string }> {
  return llamarRrhh('ficha/confirmar-capacitaciones', { email, actor: email, hoy: hoyIsoArgentina() })
}

export function marcarAvisoAsistidaVisto(email: string): Promise<{ ok: boolean }> {
  return llamarRrhh('ficha/aviso-visto', { email })
}
