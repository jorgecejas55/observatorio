// Tests de sesión y control de acceso municipal (plan-municipios.md §3.2, cierre de F2).
// Corren los gates reales; solo se reemplazan la sesión, la navegación y el registro.
// Uso: node scripts/municipios-gates-tests.mjs

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

process.env.ADMIN_EMAIL = 'jefe@example.com'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const stub = (nombre) => path.join(raiz, 'scripts/municipios-stubs', nombre)
const require = createRequire(import.meta.url)
const jiti = require('jiti')(import.meta.url, {
  alias: {
    '@/auth': stub('auth.mjs'),
    'next/navigation': stub('navigation.mjs'),
    '@/lib/municipios/registro': stub('registro.mjs'),
    './registro': stub('registro.mjs'),
    '@': path.join(raiz, 'src'),
  },
  interopDefault: true,
  cache: false,
})
const permisos = jiti('@/lib/permisos')
const gates = jiti('@/lib/municipios/gates')
const rrhh = jiti('@/lib/rrhh/gates')
const { refrescarTokenMunicipal } = jiti('@/lib/municipios/sesion')
const { textoSobre } = jiti('@/lib/municipios/marca')

const A = { id: 'id-a', slug: 'muni-a', activo: true }
const B = { id: 'id-b', slug: 'muni-b', activo: true }
const INACTIVO = { id: 'id-c', slug: 'muni-c', activo: false }
globalThis.__municipios = [A, B, INACTIVO]

const municipal = (m, rolMunicipal = 'admin_municipal', extra = {}) => ({
  email: `${rolMunicipal}@${m.slug}.example.com`, origen: 'municipio', rol: 'lector', modulos: [],
  municipioId: m.id, municipioSlug: m.slug, rolMunicipal, ...extra,
})
const PERFILES = {
  jorge: { email: 'jefe@example.com', origen: 'obs', rol: 'admin', modulos: [] },
  capital: { email: 'capital@example.com', origen: 'obs', rol: 'operador', modulos: ['ocupacion'] },
  agenteRrhh: { email: 'agente@example.com', origen: 'rrhh', rol: 'lector', modulos: [], idAgente: '1' },
  municipalA: municipal(A),
  municipalB: municipal(B),
}

let fallidos = 0
async function it(nombre, fn) {
  try {
    await fn()
    console.log(`  ok  ${nombre}`)
  } catch (error) {
    fallidos += 1
    console.error(`  MAL ${nombre}\n      ${error.message}`)
  }
}

/** 'ok', el código HTTP, o el destino de la redirección. */
async function resultado(usuario, gate) {
  globalThis.__usuario = usuario
  try {
    const r = await gate()
    return r?.status ?? 'ok'
  } catch (error) {
    return error.message
  }
}

console.log('smoke test de 5 perfiles')
const PERMITIDO_CAPITAL = { jorge: 'ok', capital: 'ok', agenteRrhh: 'ok' }
for (const [nombre, usuario] of Object.entries(PERFILES)) {
  const esMunicipal = !(nombre in PERMITIDO_CAPITAL)
  await it(`should ${esMunicipal ? 'reject' : 'keep'} Capital session gates when user is ${nombre}`, async () => {
    const pagina = await resultado(usuario, () => permisos.requireSesion())
    const api = await resultado(usuario, () => permisos.requireSesionApi())
    assert.deepEqual([pagina, api], esMunicipal ? [`redirect:/m/${usuario.municipioSlug}/admin`, 403] : ['ok', 'ok'])
  })
}
await it('should keep Capital modules as before when checking RBAC', async () => {
  const ocupacion = {}
  for (const [nombre, usuario] of Object.entries(PERFILES)) {
    ocupacion[nombre] = await resultado(usuario, () => permisos.requireAcceso('ocupacion'))
  }
  assert.deepEqual(ocupacion, { jorge: 'ok', capital: 'ok', agenteRrhh: 403, municipalA: 403, municipalB: 403 })
})
await it('should keep RRHH as before and reject municipal users', async () => {
  const miFicha = {}
  for (const [nombre, usuario] of Object.entries(PERFILES)) {
    miFicha[nombre] = await resultado(usuario, () => rrhh.requireSesionRrhhApi())
  }
  assert.deepEqual(miFicha, { jorge: 'ok', capital: 403, agenteRrhh: 'ok', municipalA: 403, municipalB: 403 })
})
await it('should only let in its own users and the superadmin when entering municipality A', async () => {
  const api = {}
  for (const [nombre, usuario] of Object.entries(PERFILES)) {
    api[nombre] = await resultado(usuario, () => gates.requireMunicipioApi('muni-a', 'administrar'))
  }
  assert.deepEqual(api, { jorge: 'ok', capital: 403, agenteRrhh: 403, municipalA: 'ok', municipalB: 403 })
})

console.log('gates municipales')
await it('should send the user to its own panel when the slug is changed by hand', async () => {
  for (const slug of ['muni-b', 'no-existe']) {
    assert.equal(await resultado(PERFILES.municipalA, () => gates.requireMunicipioPage(slug)), 'redirect:/m/muni-a/admin')
  }
})
await it('should compare the municipality id when the session slug was tampered', async () => {
  const usuario = municipal(A, 'admin_municipal', { municipioSlug: 'muni-b' })
  assert.equal(await resultado(usuario, () => gates.requireMunicipioApi('muni-b')), 403)
})
await it('should ask for login when there is no session', async () => {
  assert.equal(await resultado(null, () => gates.requireMunicipioPage('muni-a')), 'redirect:/m/login')
  assert.equal(await resultado(null, () => gates.requireMunicipioApi('muni-a')), 401)
})
await it('should not loop when the municipality is inactive', async () => {
  const pagina = await resultado(municipal(INACTIVO), () => gates.requireMunicipioPage('muni-c'))
  assert.equal(pagina, 'redirect:/m/login?motivo=sin-acceso')
})
await it('should apply the permission matrix when checking each role', async () => {
  const esperado = {
    admin_municipal: ['ok', 'ok', 'ok', 'ok'],
    operador: ['ok', 'ok', 'ok', 403],
    cargador: [403, 'ok', 403, 403],
    lector: ['ok', 403, 403, 403],
  }
  for (const [rol, resultados] of Object.entries(esperado)) {
    const obtenidos = []
    for (const permiso of ['ver', 'cargar', 'gestionar', 'administrar']) {
      obtenidos.push(await resultado(municipal(A, rol), () => gates.requireMunicipioApi('muni-a', permiso)))
    }
    assert.deepEqual(obtenidos, resultados, rol)
  }
})
await it('should only allow viewing when an Observatorio reader has the municipios module', async () => {
  const lector = { email: 'l@example.com', origen: 'obs', rol: 'lector', modulos: ['municipios'] }
  assert.equal(await resultado(lector, () => gates.requireMunicipioApi('muni-a', 'ver')), 'ok')
  assert.equal(await resultado(lector, () => gates.requireMunicipioApi('muni-a', 'administrar')), 403)
})
await it('should not grant superadmin when a municipal user has the superadmin email', async () => {
  const impostor = municipal(A, 'lector', { email: 'jefe@example.com' })
  assert.equal(permisos.esAdmin(impostor), false)
  assert.equal(await resultado(impostor, () => permisos.requireAcceso('usuarios')), 403)
  assert.equal(await resultado(impostor, () => gates.requireMunicipioApi('muni-b')), 403)
})

await it('should not grant superadmin when an RRHH agent has the superadmin email', async () => {
  const impostor = { ...PERFILES.agenteRrhh, email: 'jefe@example.com' }
  assert.equal(permisos.esAdmin(impostor), false)
  assert.equal(await resultado(impostor, () => permisos.requireAcceso('usuarios')), 403)
  assert.equal(await resultado(impostor, () => rrhh.requireAdminRrhhApi()), 403)
  assert.equal(await resultado(impostor, () => rrhh.requireSesionRrhhApi()), 'ok')
})
await it('should keep superadmin when the session has no origin', () => {
  assert.equal(permisos.esAdmin({ email: 'jefe@example.com' }), true)
})

console.log('sesión')
const token = { email: 'u@example.com', origen: 'municipio', municipioId: 'id-a', rolMunicipal: 'operador', rol: 'admin', modulos: ['usuarios'], permisosVencenEn: 100 }
const refrescar = (consultar, ahora = 200, inicio = false) => refrescarTokenMunicipal(token, ahora, inicio, consultar)
await it('should strip Observatorio permissions when building the token', async () => {
  const nuevo = await refrescar(() => assert.fail('no debe consultar'), 50)
  assert.deepEqual([nuevo.rol, nuevo.modulos], ['lector', []])
})
await it('should close the session when the user is disabled or moved', async () => {
  assert.equal(await refrescar(async () => null), null)
  assert.equal(await refrescar(async () => ({ municipioId: 'id-b', rolMunicipal: 'operador' })), null)
})
await it('should update the role when it changed', async () => {
  const nuevo = await refrescar(async () => ({ municipioId: 'id-a', rolMunicipal: 'lector' }))
  assert.equal(nuevo.rolMunicipal, 'lector')
})
await it('should keep the session and retry soon when the GAS fails', async () => {
  const error = console.error
  console.error = () => {}
  const nuevo = await refrescar(async () => { throw new Error('GAS caído') })
  console.error = error
  assert.equal(nuevo.permisosVencenEn, 200 + 30000)
})

console.log('GAS: protección de admins')
const gas = vm.createContext({ esVerdadero: (v) => String(v).toUpperCase() === 'TRUE', buscarPor: (f, c, v) => f.find((x) => x[c] === v) ?? null })
vm.runInContext(readFileSync(path.join(raiz, 'gas/municipios/Usuarios.gs'), 'utf8'), gas)
const admin = (email, municipio_id = 'id-a', activo = 'TRUE') => ({ email, municipio_id, rol: 'admin_municipal', activo })
const proteger = (usuarios, cambios, actor) => () => gas.protegerAdmins(usuarios, usuarios[0], cambios, actor)
await it('should reject when it would leave the municipality without an active admin', () => {
  assert.throws(proteger([admin('a'), admin('b', 'id-b'), admin('c', 'id-a', 'FALSE')], { activo: 'FALSE' }, 'jefe'), /ultimo_admin/)
})
await it('should reject when an admin demotes or disables itself', () => {
  assert.throws(proteger([admin('a'), admin('b')], { rol: 'lector' }, 'a'), /accion_sobre_si_mismo/)
})
await it('should allow it when another active admin remains', () => {
  assert.doesNotThrow(proteger([admin('a'), admin('b')], { activo: 'FALSE' }, 'b'))
})
await it('should not find the user when it belongs to another municipality', () => {
  assert.throws(() => gas.exigirUsuarioDe([admin('a')], 'id-b', 'a'), /usuario_inexistente/)
})

console.log('marca')
await it('should pick a readable text color when the background is light or dark', () => {
  assert.equal(textoSobre('#0369a1'), '#ffffff')
  assert.equal(textoSobre('#ffe600'), '#1f2937')
})

if (fallidos) {
  console.error(`\n${fallidos} test(s) fallaron`)
  process.exit(1)
}
console.log('\nTodos los tests OK')
