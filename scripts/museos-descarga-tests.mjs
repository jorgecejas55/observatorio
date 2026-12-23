// Tests de la descarga conjunta y de la lectura de visitas de museos.
// Uso: node scripts/museos-descarga-tests.mjs

import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const jiti = require('jiti')(import.meta.url, { alias: { '@': path.join(raiz, 'src') }, interopDefault: true })
const XLSX = require('xlsx')
const { armarLibroVisitas, describirPeriodo } = jiti('@/lib/museos/descarga-visitas')
const { normalizarVisitas } = jiti('@/lib/museos/normalizar-visitas')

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

const ocasional = { Fecha: '2026-05-01', 'Procedencia ': 'Nacional ', 'Lugar de procedencia ': 'Salta', 'Total de personas': 3, motivo_visita: 'Ocio', canal_difusion: 'Redes' }
const institucional = { fecha_visita: '2026-05-02', procedencia_institucion: 'Capital', tipo_institucion: 'Educativa', subtipo_institucion: 'Primaria', nombre_institucion: 'Escuela 1', cantidad_asistentes: 40 }
const base = { museo: 'Museo X', periodo: 'Año 2026', ocasionales: [ocasional, ocasional], institucionales: [institucional] }

// Se escribe y se vuelve a leer: se prueba el archivo, no solo el objeto en memoria.
function hojas(datos) {
  const libro = XLSX.read(XLSX.write(armarLibroVisitas(datos), { type: 'buffer', bookType: 'xlsx' }))
  return Object.fromEntries(libro.SheetNames.map((n) => [n, XLSX.utils.sheet_to_json(libro.Sheets[n], { header: 1 })]))
}

it('separa ocasionales e institucionales en hojas propias', () => {
  const h = hojas(base)
  assert.deepEqual(Object.keys(h), ['Resumen', 'Ocasionales', 'Institucionales'])
  assert.deepEqual(h.Ocasionales[1], ['2026-05-01', 'Nacional', 'Salta', 3, 'Ocio', 'Redes'])
  assert.deepEqual(h.Institucionales[1], ['2026-05-02', 'Capital', 'Educativa', 'Primaria', 'Escuela 1', 40])
})
it('el resumen suma registros y personas por tipo y en total', () => {
  assert.deepEqual(hojas(base).Resumen.slice(-3), [['Ocasionales', 2, 6], ['Institucionales', 1, 40], ['Total', 3, 46]])
})
it('sin institucionales la hoja queda con los títulos', () => {
  assert.equal(hojas({ ...base, institucionales: [] }).Institucionales.length, 1)
})
it('describe el período según los filtros', () => {
  assert.equal(describirPeriodo('todos', '', ''), 'Todos los registros')
  assert.equal(describirPeriodo('2026', '', ''), 'Año 2026')
  assert.equal(describirPeriodo('todos', '2026-01-01', '2026-03-31'), 'desde 01/01/2026, hasta 31/03/2026')
})

it('un número cargado en un campo de texto se convierte y las cantidades siguen siendo números', () => {
  const [fila] = normalizarVisitas([{ Fecha: '2024-07-23', 'Lugar de procedencia ': 5, canal_difusion: null, 'Total de personas': 5 }])
  assert.deepEqual(fila, { Fecha: '2024-07-23', 'Lugar de procedencia ': '5', canal_difusion: '', 'Total de personas': 5 })
})

console.log(fallidos ? `\n${fallidos} fallaron` : '\nTodo OK')
process.exit(fallidos ? 1 : 0)
