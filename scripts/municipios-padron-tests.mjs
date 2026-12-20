// Tests del padrón de alojamientos: validación, filtros y reglas del GAS (plan-municipios.md, F3).
// Uso: node scripts/municipios-padron-tests.mjs

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const jiti = require('jiti')(import.meta.url, { alias: { '@': path.join(raiz, 'src') }, interopDefault: true })
const aloj = jiti('@/lib/municipios/alojamientos')
const { erroresPorCampo } = jiti('@/lib/municipios/municipio-schema')
const { filtrarAlojamientos } = jiti('@/components/municipios/alojamientos/filtrar')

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

const VALIDO = {
  ...aloj.VALORES_VACIOS, nombre: 'Hotel Prueba', tipo: 'Hotel', categoria: '3 estrellas', localidad: 'Centro', capacidad_hab: '10', capacidad_plazas: '25',
}
const errores = (cambios) => {
  const r = aloj.alojamientoSchema.safeParse({ ...VALIDO, ...cambios })
  return r.success ? {} : erroresPorCampo(r.error)
}

console.log('validación')
it('should accept it when only the required fields are filled', () => {
  const datos = aloj.alojamientoSchema.parse(VALIDO)
  assert.deepEqual([datos.lat, datos.lng, datos.telefono, datos.ubicacion], ['', '', '', undefined])
})
it('should report each field when the required ones are missing', () => {
  const e = errores({ nombre: '', tipo: '', localidad: '', capacidad_hab: '', capacidad_plazas: '' })
  assert.deepEqual(Object.keys(e).sort(), ['capacidad_hab', 'capacidad_plazas', 'localidad', 'nombre', 'tipo'])
})
it('should reject the category when it does not belong to the type', () => {
  assert.ok(errores({ categoria: '' }).categoria)
  assert.ok(errores({ tipo: 'Glamping', categoria: '3 estrellas' }).categoria)
  assert.deepEqual(errores({ tipo: 'Glamping', categoria: 'Sin categoría' }), {})
})
it('should reject the capacity when it is zero, decimal or text', () => {
  for (const capacidad_hab of ['0', '2.5', '-3', 'diez', '999999']) assert.ok(errores({ capacidad_hab }).capacidad_hab, capacidad_hab)
})
it('should split the coordinates when they are in Catamarca', () => {
  assert.deepEqual(aloj.leerUbicacion(' -28.4696, -65.7795 '), { lat: '-28.4696', lng: '-65.7795' })
})
it('should reject the coordinates when inverted, elsewhere or malformed', () => {
  for (const ubicacion of ['-65.7795, -28.4696', '-34.6, -58.4', '28.4, 65.7', 'plaza']) assert.ok(errores({ ubicacion }).ubicacion, ubicacion)
})
it('should show domos when the type is Glamping', () => {
  assert.equal(aloj.etiquetaTipo('Glamping'), 'Glamping (domos)')
})

console.log('filtros')
it('should ignore accents and hide inactive ones when searching', () => {
  const lista = [
    { nombre: 'Hostería Álamo', localidad: 'Belén', tipo: 'Hostería', activo: true },
    { nombre: 'Alamo viejo', localidad: 'Belén', tipo: 'Hotel', activo: false },
  ]
  const nombres = (f) => filtrarAlojamientos(lista, { texto: '', tipo: '', incluirInactivos: false, ...f }).map((a) => a.nombre)
  assert.deepEqual(nombres({ texto: 'alamo' }), ['Hostería Álamo'])
  assert.equal(nombres({ texto: 'belen', incluirInactivos: true }).length, 2)
  assert.deepEqual(nombres({ tipo: 'Hotel' }), [])
})

console.log('reglas del GAS')
const gas = vm.createContext({})
for (const archivo of ['Config.gs', 'Utils.gs', 'Registro.gs', 'Drive.gs', 'Padron.gs']) {
  vm.runInContext(readFileSync(path.join(raiz, 'gas/municipios', archivo), 'utf8'), gas)
}
it('should detect the duplicate when name and locality match ignoring accents', () => {
  const existentes = [{ id: '1', nombre: 'Hostería  El Álamo', localidad: 'Belén' }]
  assert.throws(() => gas.exigirAlojamientoUnico(existentes, { nombre: 'hosteria el alamo', localidad: 'BELEN' }, '2'), /duplicado/)
  assert.doesNotThrow(() => gas.exigirAlojamientoUnico(existentes, { nombre: 'Hostería El Álamo', localidad: 'Londres' }, '2'))
  assert.doesNotThrow(() => gas.exigirAlojamientoUnico(existentes, existentes[0], '1'))
})
it('should only let the cargador add photos when it created the lodging', () => {
  const alojamiento = { creado_por: 'a@example.com', fotos: '' }
  assert.throws(() => gas.exigirPuedeSumarFoto(alojamiento, { actor: 'b@example.com', soloPropios: true }), /ajeno/)
  assert.doesNotThrow(() => gas.exigirPuedeSumarFoto(alojamiento, { actor: 'a@example.com', soloPropios: true }))
  assert.doesNotThrow(() => gas.exigirPuedeSumarFoto(alojamiento, { actor: 'b@example.com', soloPropios: false }))
})
it('should reject the photo when the maximum was reached, with the same limit as Next', () => {
  assert.equal(gas.MAX_FOTOS, aloj.MAX_FOTOS)
  assert.equal(gas.MAX_BYTES_FOTO, aloj.MAX_BYTES_FOTO)
  assert.throws(() => gas.exigirPuedeSumarFoto({ fotos: Array(aloj.MAX_FOTOS).fill('x').join(',') }, {}), /maximo_fotos/)
})
it('should have a sheet column for every field Next sends', () => {
  const enviados = Object.keys(aloj.alojamientoSchema.parse(VALIDO)).sort()
  assert.deepEqual(enviados, [...gas.CAMPOS_ALOJAMIENTO].sort())
  for (const campo of enviados) assert.ok(gas.HEADERS_MUNICIPIO.Alojamientos.includes(campo), campo)
})

if (fallidos) {
  console.error(`\n${fallidos} test(s) fallaron`)
  process.exit(1)
}
console.log('\nTodos los tests OK')
