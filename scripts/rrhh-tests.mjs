// Tests de funciones puras del módulo RRHH (plan-rrhh.md §10.1).
// Sin vitest (bloqueado por red): jiti carga los .ts y node:assert verifica.
//
// Uso: node scripts/rrhh-tests.mjs

import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const jiti = require('jiti')(import.meta.url, { alias: { '@': path.join(raiz, 'src') }, interopDefault: true })

const fechas = jiti('@/lib/rrhh/fechas')
const validaciones = jiti('@/lib/rrhh/validaciones')
const ficha = jiti('@/lib/rrhh/ficha')
const schema = jiti('@/lib/rrhh/ficha-schema')
const licenciaSchema = jiti('@/lib/rrhh/licencia-schema')
const metricas = jiti('@/lib/rrhh/metricas')

let fallidos = 0
function it(nombre, fn) {
  try {
    fn()
    console.log(`  ok  ${nombre}`)
  } catch (error) {
    fallidos += 1
    console.error(`  MAL ${nombre}\n      ${error.message}`)
  }
}

console.log('fechas')
it('should accept real dates and reject 31/02 and 29/02 of non-leap years', () => {
  assert.equal(fechas.esFechaIsoValida('2024-02-29'), true)
  assert.equal(fechas.esFechaIsoValida('2023-02-29'), false)
  assert.equal(fechas.esFechaIsoValida('2026-02-31'), false)
  assert.equal(fechas.esFechaIsoValida('2026-1-01'), false)
})
it('should convert dd/mm/aaaa to ISO and back', () => {
  assert.equal(fechas.arAIso('05/11/2026'), '2026-11-05')
  assert.equal(fechas.arAIso('31/04/2026'), null)
  assert.equal(fechas.isoAAr('2026-11-05'), '05/11/2026')
  assert.equal(fechas.isoAAr('05/11'), '05/11')
})
it('should use Argentina day even after 21:00 UTC-3', () => {
  assert.equal(fechas.hoyIsoArgentina(new Date('2026-11-19T01:30:00Z')), '2026-11-18')
})
it('should count days across month and year boundaries', () => {
  assert.equal(fechas.diasEntre('2026-01-31', '2026-03-01'), 29)
  assert.equal(fechas.diasEntre('2025-12-31', '2026-01-01'), 1)
})

it('should format GAS timestamps as dd/mm/aaaa hh:mm', () => {
  assert.equal(fechas.formatearFechaHora('2026-11-18T13:29:15-03:00'), '18/11/2026 13:29')
  assert.equal(fechas.formatearFechaHora(''), '')
})

console.log('validaciones')
it('should validate DNI length and digits', () => {
  assert.equal(validaciones.esDniValido('1234567'), true)
  assert.equal(validaciones.esDniValido('12345678'), true)
  assert.equal(validaciones.esDniValido('123456'), false)
  assert.equal(validaciones.esDniValido('12.345.678'), false)
})
it('should validate CUIL check digit and prefix', () => {
  assert.equal(validaciones.esCuilValido('20123456786'), true)
  assert.equal(validaciones.esCuilValido('20123456785'), false)
  assert.equal(validaciones.esCuilValido('30123456786'), false)
  assert.equal(validaciones.esCuilValido('2012345678'), false)
})
it('should match CUIL middle digits with DNI (7-digit DNI padded)', () => {
  assert.equal(validaciones.cuilCoincideConDni('20123456786', '12345678'), true)
  assert.equal(validaciones.cuilCoincideConDni('20012345671', '1234567'), true)
  assert.equal(validaciones.cuilCoincideConDni('20123456786', '12345679'), false)
})
it('should require 10-digit cellphones', () => {
  assert.equal(validaciones.esCelularValido('3834123456'), true)
  assert.equal(validaciones.esCelularValido('03834154123456'), false)
})

console.log('reglas de la ficha')
it('should require category and file number only for permanent staff, fellows and officials', () => {
  assert.equal(ficha.requiereCategoriaYLegajo('Planta Permanente'), true)
  assert.equal(ficha.requiereCategoriaYLegajo('Contratados'), false)
  assert.equal(ficha.requiereCategoriaYLegajo('Prácticas Rentadas'), false)
})
it('should warn about trainings only after 90 days and only if the record was saved', () => {
  assert.equal(ficha.capacitacionesDesactualizadas('', false, '2026-11-18'), false)
  assert.equal(ficha.capacitacionesDesactualizadas('2026-08-20', true, '2026-11-18'), false)
  assert.equal(ficha.capacitacionesDesactualizadas('2026-08-19', true, '2026-11-18'), true)
})

console.log('schema de la ficha')
const fichaValida = {
  apellido: 'Pérez', nombres: 'Ana', dni: '12.345.678', cuil: '20-12345678-6', fecha_nac: '1990-05-10',
  domicilio_real: 'Calle 1', domicilio_actual: 'Calle 1', celular: '383 412-3456', ref_nombre: 'Juan',
  ref_vinculo: 'Hermano/a', ref_vinculo_otro: 'resto', ref_celular: '3834000000',
  nivel_estudios: 'Secundario completo', titulo: '', dependencia_id: 'OBS',
  situacion_revista: 'Contratados', categoria: '15', legajo: '99', agrupamiento: '',
}
const envio = (cambios = {}, extra = {}) => ({
  ficha: { ...fichaValida, ...cambios }, familiares: [], capacitaciones: [], ddjjAceptada: true, ...extra,
})
it('should normalize digits and clear fields that do not apply', () => {
  const r = schema.guardarFichaSchema.parse(envio())
  assert.equal(r.ficha.dni, '12345678')
  assert.equal(r.ficha.cuil, '20123456786')
  assert.equal(r.ficha.celular, '3834123456')
  assert.equal(r.ficha.categoria, '')
  assert.equal(r.ficha.legajo, '')
  assert.equal(r.ficha.ref_vinculo_otro, '')
})
it('should reject when the DDJJ is not accepted', () => {
  const r = schema.guardarFichaSchema.safeParse(envio({}, { ddjjAceptada: false }))
  assert.ok(schema.erroresPorCampo(r.error).ddjjAceptada)
})
it('should reject a CUIL that belongs to another DNI', () => {
  const r = schema.guardarFichaSchema.safeParse(envio({ dni: '12345679' }))
  assert.equal(schema.erroresPorCampo(r.error)['ficha.cuil'], 'El CUIL no corresponde al DNI ingresado')
})
it('should require category 0-100 and file number for permanent staff', () => {
  const r = schema.guardarFichaSchema.safeParse(envio({ situacion_revista: 'Planta Permanente', categoria: '101', legajo: '' }))
  const errores = schema.erroresPorCampo(r.error)
  assert.ok(errores['ficha.categoria'])
  assert.ok(errores['ficha.legajo'])
})
it('should require a degree title for completed tertiary studies', () => {
  const r = schema.guardarFichaSchema.safeParse(envio({ nivel_estudios: 'Universitario completo' }))
  assert.equal(schema.erroresPorCampo(r.error)['ficha.titulo'], 'Obligatorio')
})
it('should reject future and incomplete dates with row paths', () => {
  const r = schema.guardarFichaSchema.safeParse(envio({}, {
    familiares: [{ apellido_nombre: 'X', dni: '1234567', fecha_nac: '2999-01-01', vinculo: 'Hijo/a' }],
    capacitaciones: [{ nombre: 'C', institucion: 'I', fecha_fin: '12/03', carga_horaria: '' }],
  }))
  const errores = schema.erroresPorCampo(r.error)
  assert.ok(errores['familiares.0.fecha_nac'])
  assert.equal(errores['capacitaciones.0.fecha_fin'], 'Fecha inválida (dd/mm/aaaa)')
})

console.log('licencias: días corridos (plan §6)')
it('should count inclusive calendar days (03/11 to 07/11 = 5)', () => {
  assert.equal(fechas.calcularDiasCorridos('2026-11-03', '2026-11-07'), 5)
})
it('should count 1 day when start and end are the same', () => {
  assert.equal(fechas.calcularDiasCorridos('2026-11-03', '2026-11-03'), 1)
})
it('should cross month and year boundaries', () => {
  assert.equal(fechas.calcularDiasCorridos('2026-01-30', '2026-02-02'), 4)
  assert.equal(fechas.calcularDiasCorridos('2025-12-30', '2026-01-02'), 4)
})
it('should include Feb 29 in leap years only', () => {
  assert.equal(fechas.calcularDiasCorridos('2024-02-28', '2024-03-01'), 3)
  assert.equal(fechas.calcularDiasCorridos('2026-02-28', '2026-03-01'), 2)
})
it('should not shift days across the DST-free Argentina offset (UTC math)', () => {
  assert.equal(fechas.calcularDiasCorridos('2026-03-01', '2026-03-31'), 31)
})
it('should return 0 when end is before start', () => {
  assert.equal(fechas.calcularDiasCorridos('2026-11-07', '2026-11-03'), 0)
})
it('should detect birthday by day and month', () => {
  assert.equal(fechas.esDiaDeCumpleanios('1990-05-10', '2026-05-10'), true)
  assert.equal(fechas.esDiaDeCumpleanios('1990-05-10', '2026-05-11'), false)
})

console.log('schema de licencias')
it('should compute days on the server output and reject end before start', () => {
  const base = { id_agente: 'x', articulo_codigo: '79', fecha_inicio: '2026-11-03', fecha_fin: '2026-11-07', observaciones: '' }
  assert.equal(licenciaSchema.licenciaSchema.parse(base).dias, '5')
  const r = licenciaSchema.licenciaSchema.safeParse({ ...base, fecha_fin: '2026-11-01' })
  assert.ok(schema.erroresPorCampo(r.error).fecha_fin)
})

console.log('métricas (plan §8)')
const art = [{ codigo: '79', etiqueta: 'Art. 79', descripcion: 'Salud', tipo: 'licencia' }, { codigo: '98-c', etiqueta: 'Art. 98 c', descripcion: 'Cumple', tipo: 'franquicia' }]
const lic = (id, agente, codigo, inicio, dias, extra = {}) => ({
  id_licencia: id, id_agente: agente, articulo_codigo: codigo, fecha_inicio: inicio, fecha_fin: inicio, dias: String(dias),
  estado: 'vigente', snap_dependencia_id: 'DGT-PROM', snap_dependencia_n1: 'DGT', snap_situacion_revista: 'Planta Permanente', snap_categoria: '10', ...extra,
})
const set = [
  lic('1', 'a', '79', '2026-01-10', 5),
  lic('2', 'a', '79', '2026-02-01', 3),
  lic('3', 'b', '98-c', '2026-02-15', 1, { snap_dependencia_id: 'OBS', snap_dependencia_n1: 'OBS' }),
  lic('4', 'b', '79', '2026-03-01', 10, { estado: 'anulada' }),
  lic('5', 'c', '79', '2025-12-31', 7),
]
const f2026 = metricas.filtrosDelAnio('2026-11-18')
it('should exclude cancelled licenses and those starting outside the period', () => {
  assert.deepEqual(metricas.filtrarLicencias(set, art, f2026).map((l) => l.id_licencia), ['1', '2', '3'])
})
it('should compute count, total, mean, median and distinct agents', () => {
  assert.deepEqual(metricas.calcularIndicadores(metricas.filtrarLicencias(set, art, f2026)),
    { cantidad: 3, dias: 9, duracionMedia: 3, mediana: 3, agentes: 2 })
})
it('should return null (no data, never 0) when nothing matches', () => {
  assert.equal(metricas.calcularIndicadores(metricas.filtrarLicencias(set, art, { ...f2026, articulo: '77' })), null)
})
it('should filter by first-level dependency including its units', () => {
  assert.equal(metricas.filtrarLicencias(set, art, { ...f2026, dependenciaId: 'DGT' }).length, 2)
})
it('should aggregate by first level and by type', () => {
  const lista = metricas.filtrarLicencias(set, art, f2026)
  const n1 = metricas.porDependencia(lista, 'n1', [{ id: 'DGT', nombre: 'DG Turismo', padre_id: 'SEC', nivel: 1 }, { id: 'OBS', nombre: 'Observatorio', padre_id: 'SEC', nivel: 1 }])
  assert.deepEqual(n1.map((g) => [g.etiqueta, g.cantidad, g.dias]), [['DG Turismo', 2, 8], ['Observatorio', 1, 1]])
  assert.deepEqual(metricas.porTipo(lista, art).map((g) => [g.etiqueta, g.dias]), [['Licencias', 8], ['Franquicias', 1]])
})
it('should list every month of the range in the monthly evolution', () => {
  const meses = metricas.evolucionMensual(metricas.filtrarLicencias(set, art, f2026), '2026-01-01', '2026-03-31')
  assert.deepEqual(meses.map((m) => m.dias), [5, 4, 0])
})
it('should compute the median of even-sized samples', () => {
  assert.equal(metricas.mediana([1, 3, 5, 7]), 4)
})

if (fallidos) {
  console.error(`\n${fallidos} test(s) fallaron`)
  process.exit(1)
}
console.log('\nTodos los tests pasaron')
