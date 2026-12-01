/**
 * Validación de la ficha (plan-rrhh.md §4). Es la MISMA en el formulario y en la
 * API: el cliente la usa para mostrar errores por campo y el servidor para no
 * confiar en el cliente. La salida ya viene normalizada (solo dígitos en DNI,
 * CUIL y celulares; condicionales vacíos cuando no aplican).
 */

import { z } from 'zod'
import { esFechaIsoValida, hoyIsoArgentina } from './fechas'
import { cuilCoincideConDni, esCelularValido, esCuilValido, esDniValido, soloDigitos } from './validaciones'
import {
  NIVELES_ESTUDIOS,
  SITUACIONES_REVISTA,
  VINCULOS_FAMILIAR,
  VINCULOS_REFERENTE,
  requiereCategoriaYLegajo,
  requiereTitulo,
} from './ficha'

const OBLIGATORIO = 'Obligatorio'
const FECHA_MINIMA = '1900-01-01'
export const MAX_FAMILIARES = 30
export const MAX_CAPACITACIONES = 50

const texto = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres`)
const obligatorio = (max: number) => texto(max).min(1, OBLIGATORIO)

const opcionDe = (opciones: readonly string[]) =>
  z.string().min(1, OBLIGATORIO).refine((v) => opciones.includes(v), 'Elegí una opción de la lista')

const dni = z.string().transform(soloDigitos)
  .pipe(z.string().min(1, OBLIGATORIO).refine(esDniValido, 'DNI de 7 u 8 dígitos, sin puntos'))

const celular = z.string().transform(soloDigitos)
  .pipe(z.string().min(1, OBLIGATORIO).refine(esCelularValido, 'Código de área sin 0 y número sin 15 (10 dígitos). Ej.: 3834123456'))

/** Fecha `yyyy-MM-dd` real, entre 1900 y hoy (el input entrega el texto crudo si está incompleta). */
const fechaPasada = z.string().trim().min(1, OBLIGATORIO)
  .refine(esFechaIsoValida, 'Fecha inválida (dd/mm/aaaa)')
  .refine((v) => v >= FECHA_MINIMA && v <= hoyIsoArgentina(), 'La fecha no puede ser futura ni anterior a 1900')

const fichaBase = z.object({
  apellido: obligatorio(80),
  nombres: obligatorio(80),
  dni,
  cuil: z.string().transform(soloDigitos)
    .pipe(z.string().min(1, OBLIGATORIO).refine(esCuilValido, 'CUIL inválido: revisá los 11 dígitos')),
  fecha_nac: fechaPasada,
  domicilio_real: obligatorio(200),
  domicilio_actual: obligatorio(200),
  celular,
  ref_nombre: obligatorio(120),
  ref_vinculo: opcionDe(VINCULOS_REFERENTE),
  ref_vinculo_otro: texto(60),
  ref_celular: celular,
  nivel_estudios: opcionDe(NIVELES_ESTUDIOS),
  titulo: texto(150),
  dependencia_id: z.string().min(1, OBLIGATORIO),
  situacion_revista: opcionDe(SITUACIONES_REVISTA),
  categoria: texto(3),
  legajo: texto(20),
  agrupamiento: texto(80),
})

type FichaBase = z.output<typeof fichaBase>

function agregarError(ctx: z.RefinementCtx, campo: keyof FichaBase, message: string) {
  ctx.addIssue({ code: 'custom', path: [campo], message })
}

/** Reglas que dependen de otros campos (§4.1 y §4.2). */
function validarCondicionales(f: FichaBase, ctx: z.RefinementCtx) {
  if (esCuilValido(f.cuil) && esDniValido(f.dni) && !cuilCoincideConDni(f.cuil, f.dni)) {
    agregarError(ctx, 'cuil', 'El CUIL no corresponde al DNI ingresado')
  }
  if (f.ref_vinculo === 'Otro' && !f.ref_vinculo_otro) agregarError(ctx, 'ref_vinculo_otro', 'Especificá el vínculo')
  if (requiereTitulo(f.nivel_estudios) && !f.titulo) agregarError(ctx, 'titulo', OBLIGATORIO)
  if (!requiereCategoriaYLegajo(f.situacion_revista)) return
  const categoria = Number(f.categoria)
  if (!/^\d{1,3}$/.test(f.categoria) || categoria > 100) agregarError(ctx, 'categoria', 'Número entero de 0 a 100')
  if (!f.legajo) agregarError(ctx, 'legajo', OBLIGATORIO)
}

/** Lo que no aplica se guarda vacío (al pasar a Contratados se limpian categoría y legajo). */
function limpiarCondicionales(f: FichaBase): FichaBase {
  const conCategoria = requiereCategoriaYLegajo(f.situacion_revista)
  return {
    ...f,
    ref_vinculo_otro: f.ref_vinculo === 'Otro' ? f.ref_vinculo_otro : '',
    categoria: conCategoria ? String(Number(f.categoria)) : '',
    legajo: conCategoria ? f.legajo : '',
  }
}

export const fichaSchema = fichaBase.superRefine(validarCondicionales).transform(limpiarCondicionales)

export const familiarSchema = z.object({
  apellido_nombre: obligatorio(150),
  dni,
  fecha_nac: fechaPasada,
  vinculo: opcionDe(VINCULOS_FAMILIAR),
})

export const capacitacionSchema = z.object({
  nombre: obligatorio(200),
  institucion: obligatorio(150),
  fecha_fin: fechaPasada,
  carga_horaria: z.string().transform(soloDigitos)
    .pipe(z.string().max(4, 'Máximo 9999 horas')),
})

export const guardarFichaSchema = z.object({
  ficha: fichaSchema,
  familiares: z.array(familiarSchema).max(MAX_FAMILIARES, `Máximo ${MAX_FAMILIARES} familiares`),
  capacitaciones: z.array(capacitacionSchema).max(MAX_CAPACITACIONES, `Máximo ${MAX_CAPACITACIONES} capacitaciones`),
  ddjjAceptada: z.literal(true, { error: 'Para guardar tenés que aceptar la Declaración Jurada' }),
})

export type CampoFicha = keyof z.input<typeof fichaBase>
export type FichaEntrada = z.input<typeof fichaBase>
export type FamiliarEntrada = z.input<typeof familiarSchema>
export type CapacitacionEntrada = z.input<typeof capacitacionSchema>
export type GuardarFichaEntrada = z.input<typeof guardarFichaSchema>
export type GuardarFichaValida = z.output<typeof guardarFichaSchema>

/** Errores de zod como { 'ficha.dni': 'mensaje' } (el primero de cada campo). */
export function erroresPorCampo(error: z.ZodError): Record<string, string> {
  const errores: Record<string, string> = {}
  for (const issue of error.issues) {
    const clave = issue.path.map(String).join('.')
    errores[clave] ??= issue.message
  }
  return errores
}
