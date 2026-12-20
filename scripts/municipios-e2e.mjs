// Prueba de punta a punta de F2 contra el servidor local y el GAS real.
// Solo escribe en el municipio de prueba `prueba-tecnica`: lo activa, y al final lo
// deja inactivo con sus usuarios de prueba desactivados.
// Uso (con `npm run dev` corriendo): node --env-file=.env.local scripts/municipios-e2e.mjs [puerto]

import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import bcrypt from 'bcryptjs'

const BASE = `http://localhost:${process.argv[2] ?? 3003}`
const SLUG = 'prueba-tecnica'
const SLUG_AJENO = 'las-juntas'
const ACTOR = 'municipios-e2e'
const OPERADOR = 'e2e-operador@example.com'
const ADMIN = 'e2e-admin@example.com'

async function gas(accion, data = {}) {
  const res = await fetch(process.env.MUNICIPIOS_GAS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey: process.env.MUNICIPIOS_GAS_TOKEN, path: accion, data }),
  })
  return res.json()
}

async function asegurarUsuario(municipioId, email, rol, password) {
  const passwordHash = await bcrypt.hash(password, 10)
  const datos = { municipioId, email, actor: ACTOR }
  const creado = await gas('usuarios/crear', { ...datos, nombre: `Prueba ${rol}`, rol, passwordHash })
  if (creado.success) return
  assert.equal(creado.error, 'email_duplicado')
  assert.ok((await gas('usuarios/reset-password', { ...datos, passwordHash })).success)
  assert.ok((await gas('usuarios/set-activo', { ...datos, activo: true })).success)
}

/** Navegador mínimo: guarda cookies y no sigue redirecciones. */
function crearNavegador() {
  const cookies = new Map()
  const pedir = async (ruta, opciones = {}) => {
    const res = await fetch(BASE + ruta, {
      redirect: 'manual',
      ...opciones,
      headers: { ...opciones.headers, cookie: [...cookies].map(([k, v]) => `${k}=${v}`).join('; ') },
    })
    for (const linea of res.headers.getSetCookie()) {
      const [par] = linea.split(';')
      const corte = par.indexOf('=')
      cookies.set(par.slice(0, corte), par.slice(corte + 1))
    }
    return res
  }
  const ingresar = async (email, password, ambito) => {
    const { csrfToken } = await (await pedir('/api/auth/csrf')).json()
    const campos = { csrfToken, email, password, ...(ambito && { ambito }) }
    await pedir('/api/auth/callback/credentials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Auth-Return-Redirect': '1' },
      body: new URLSearchParams(campos),
    })
    return (await (await pedir('/api/auth/session')).json())?.user ?? null
  }
  return { pedir, ingresar }
}

/** Redirección por cabecera o, si la página ya empezó a transmitirse, dentro del HTML. */
async function destino(res) {
  const cabecera = res.headers.get('location')
  if (cabecera) return new URL(cabecera, BASE).pathname
  const html = await res.text()
  return html.match(/NEXT_REDIRECT;\w+;([^;"\\]+)/)?.[1] ?? res.status
}

let fallidos = 0
function verificar(nombre, obtenido, esperado) {
  const ok = JSON.stringify(obtenido) === JSON.stringify(esperado)
  if (!ok) fallidos += 1
  console.log(`  ${ok ? 'ok ' : 'MAL'} ${nombre}${ok ? '' : `\n      esperado ${JSON.stringify(esperado)}, obtenido ${JSON.stringify(obtenido)}`}`)
}

async function probarOperador(password) {
  const nav = crearNavegador()
  verificar('sin ambito, el login de Capital no acepta al usuario municipal', await nav.ingresar(OPERADOR, password), null)
  const user = await nav.ingresar(OPERADOR, password, 'municipio')
  verificar('sesión municipal sin permisos del Observatorio',
    [user?.origen, user?.rol, user?.modulos, user?.municipioSlug, user?.rolMunicipal],
    ['municipio', 'lector', [], SLUG, 'operador'])

  const propio = `/m/${SLUG}/admin`
  const paginas = {
    [propio]: 200, '/m': propio, [`/m/${SLUG_AJENO}/admin`]: propio, [`${propio}/usuarios`]: propio,
    '/ocio/encuesta': propio, '/casa-catamarca/encuesta': propio, '/admin/municipios': '/sin-acceso',
    '/admin/ocupacion': '/sin-acceso', '/admin/usuarios': '/sin-acceso', '/rrhh/mi-ficha': '/sin-acceso',
  }
  await Promise.all(Object.entries(paginas).map(async ([ruta, esperado]) =>
    verificar(`página ${ruta}`, await destino(await nav.pedir(ruta)), esperado)))
  const apis = {
    [`/api/m/${SLUG}/usuarios`]: 403, [`/api/m/${SLUG_AJENO}/usuarios`]: 403, [`/api/m/${SLUG_AJENO}/logo`]: 403,
    '/api/admin/usuarios': 403, '/api/admin/municipios': 403, '/api/rrhh/admin/usuarios': 403, '/api/eventos/nombres': 403,
  }
  await Promise.all(Object.entries(apis).map(async ([ruta, esperado]) =>
    verificar(`API ${ruta}`, (await nav.pedir(ruta)).status, esperado)))
}

async function probarAdmin(password) {
  const nav = crearNavegador()
  await nav.ingresar(ADMIN, password, 'municipio')
  const patch = (slug, cuerpo) => nav.pedir(`/api/m/${slug}/usuarios`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo),
  })
  const listado = await (await nav.pedir(`/api/m/${SLUG}/usuarios`)).json()
  verificar('el admin lista sus usuarios, sin hash',
    [listado.data?.some((u) => u.email === OPERADOR), JSON.stringify(listado).includes('hash')], [true, false])
  verificar('el admin no se puede desactivar', (await patch(SLUG, { accion: 'estado', email: ADMIN, activo: false })).status, 409)
  verificar('el admin no puede tocar otro municipio', (await patch(SLUG_AJENO, { accion: 'estado', email: ADMIN, activo: true })).status, 403)
  verificar('el admin cambia un rol', (await (await patch(SLUG, { accion: 'rol', email: OPERADOR, rol: 'operador' })).json()).data?.usuario?.rol, 'operador')
  const alta = await nav.pedir(`/api/m/${SLUG}/usuarios`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre: 'Email en uso', email: process.env.ADMIN_EMAIL || 'jorgecejas55@gmail.com', rol: 'lector' }),
  })
  verificar('no se puede dar de alta el email del superadmin', alta.status, 409)
}

async function probarBloqueo(password) {
  await Promise.all(Array.from({ length: 5 }, () => crearNavegador().ingresar(OPERADOR, 'incorrecta', 'municipio')))
  verificar('5 intentos fallidos bloquean', await crearNavegador().ingresar(OPERADOR, password, 'municipio'), null)
}

const { data: municipios } = await gas('municipios/listar')
const prueba = municipios.find((m) => m.slug === SLUG)
assert.ok(prueba, `No existe el municipio ${SLUG}`)
const password = randomBytes(12).toString('base64url')
try {
  assert.ok((await gas('municipios/set-activo', { id: prueba.id, activo: true, actor: ACTOR })).success)
  await Promise.all([
    asegurarUsuario(prueba.id, OPERADOR, 'operador', password),
    asegurarUsuario(prueba.id, ADMIN, 'admin_municipal', password),
  ])
  await Promise.all([probarOperador(password), probarAdmin(password)])
  await probarBloqueo(password)
} finally {
  await Promise.all([OPERADOR, ADMIN].map((email) => gas('usuarios/set-activo', { municipioId: prueba.id, email, activo: false, actor: ACTOR })))
  await gas('municipios/set-activo', { id: prueba.id, activo: false, actor: ACTOR })
}
verificar('con el municipio inactivo no se puede entrar', await crearNavegador().ingresar(ADMIN, password, 'municipio'), null)
const final = (await gas('municipios/listar')).data.find((m) => m.slug === SLUG)
verificar('el municipio de prueba quedó inactivo', final.activo, false)
console.log(fallidos ? `\n${fallidos} verificación(es) fallaron` : '\nTodo OK')
process.exit(fallidos ? 1 : 0)
