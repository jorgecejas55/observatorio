// Tests de funciones puras del módulo Municipios (mismo esquema que rrhh-tests.mjs).
// Uso: node scripts/municipios-tests.mjs

import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const jiti = require('jiti')(import.meta.url, { alias: { '@': path.join(raiz, 'src') }, interopDefault: true })
const schema = jiti('@/lib/municipios/municipio-schema')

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

const ALTA = {
  nombre: 'Belén', departamento: 'BELÉN', slug: 'belen', color_primario: '#0369a1', modulos: ['oh'],
  admin_nombre: 'Admin Prueba', admin_email: ' Admin@Example.com ',
}
const erroresDe = (cambios) => {
  const r = schema.altaMunicipioSchema.safeParse({ ...ALTA, ...cambios })
  return r.success ? {} : schema.erroresPorCampo(r.error)
}

console.log('municipio-schema')
it('should build a clean slug when the name has accents, ñ and symbols', () => {
  assert.equal(schema.sugerirSlug('Santa María de Ñandú (Centro)'), 'santa-maria-de-nandu-centro')
})
it('should not end in a dash when the slug is cut at the limit', () => {
  assert.equal(schema.sugerirSlug('a'.repeat(39) + ' bcd'), 'a'.repeat(39))
})
it('should normalize the admin email when the data is valid', () => {
  assert.equal(schema.altaMunicipioSchema.parse(ALTA).admin_email, 'admin@example.com')
})
it('should reject the slug when it is reserved or malformed', () => {
  for (const slug of ['login', 'admin', 'Belen', 'be len', '-belen', 'belen-', '../x', '']) {
    assert.ok(erroresDe({ slug }).slug, slug)
  }
})
it('should reject the data when department, modules or color are unknown', () => {
  assert.ok(erroresDe({ departamento: 'CAPITAL' }).departamento)
  assert.ok(erroresDe({ modulos: [] }).modulos)
  assert.ok(erroresDe({ modulos: ['ocupacion'] }).modulos)
  assert.ok(erroresDe({ color_primario: 'red' }).color_primario)
})

if (fallidos) {
  console.error(`\n${fallidos} test(s) fallaron`)
  process.exit(1)
}
console.log('\nTodos los tests OK')
