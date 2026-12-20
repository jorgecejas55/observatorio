// Prueba de punta a punta de F3 (alojamientos y fotos) contra el servidor local y el GAS real.
// Solo escribe en `prueba-tecnica`; al final quita las fotos, inactiva el alojamiento, los
// usuarios de prueba y el municipio. No correr a la vez que municipios-e2e.mjs.
// Uso: node --env-file=.env.local scripts/municipios-padron-e2e.mjs [puerto]

import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { ACTOR, asegurarUsuario, crearNavegador, gas, SLUG, terminar, verificar } from './municipios-e2e-comun.mjs'

const SLUG_AJENO = 'las-juntas'
const USUARIOS = { cargador: 'e2e-cargador@example.com', operador: 'e2e-operador@example.com', lector: 'e2e-lector@example.com' }
// Fijos: el alta es idempotente por id, así las corridas no acumulan filas.
const ID = 'e2e00000-0000-4000-8000-000000000001'
const ID_OTRO = 'e2e00000-0000-4000-8000-000000000002'
// Nunca se llega a crear: solo para los rechazos.
const ID_RECHAZADO = 'e2e00000-0000-4000-8000-000000000003'
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
const DATOS = {
  nombre: 'E2E Domos de prueba', tipo: 'Glamping', categoria: 'Sin categoría', localidad: 'Prueba', direccion: '',
  ubicacion: '-28.4696, -65.7795', telefono: '', email: '', web: '', capacidad_hab: '4', capacidad_plazas: '8', accesible: '', observaciones: '',
}

const base = `/api/m/${SLUG}/alojamientos`
const json = (method, cuerpo) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) })
const estado = async (promesa) => (await promesa).status

function conFoto(tipo = 'image/png') {
  const body = new FormData()
  body.append('archivo', new Blob([PNG], { type: tipo }), 'foto.png')
  return { method: 'POST', body }
}

async function probarAlta({ cargador, operador, lector }) {
  const alta = await cargador.pedir(base, json('POST', { ...DATOS, id: ID }))
  verificar('el cargador da de alta', alta.status, 201)
  await cargador.pedir(base, json('POST', { ...DATOS, id: ID }))
  const { data: lista } = await (await cargador.pedir(base)).json()
  const filas = lista.filter((a) => a.id === ID)
  verificar('repetir el alta no duplica y guarda las coordenadas', filas.map((a) => [a.lat, a.lng]), [['-28.4696', '-65.7795']])
  verificar('el mismo nombre con otro id se rechaza', await estado(cargador.pedir(base, json('POST', { ...DATOS, id: ID_RECHAZADO }))), 409)
  verificar('datos inválidos', await estado(cargador.pedir(base, json('POST', { ...DATOS, id: ID_RECHAZADO, capacidad_hab: '0' }))), 400)
  verificar('las plazas son obligatorias', await estado(cargador.pedir(base, json('POST', { ...DATOS, id: ID_RECHAZADO, capacidad_plazas: '' }))), 400)
  verificar('el cargador no edita', await estado(cargador.pedir(`${base}/${ID}`, json('PUT', DATOS))), 403)
  verificar('el lector no da de alta', await estado(lector.pedir(base, json('POST', { ...DATOS, id: ID_RECHAZADO }))), 403)
  verificar('otro municipio está vedado', await estado(operador.pedir(`/api/m/${SLUG_AJENO}/alojamientos`)), 403)
  const edicion = await operador.pedir(`${base}/${ID}`, json('PUT', { ...DATOS, capacidad_plazas: '9' }))
  verificar('el operador edita', (await edicion.json()).data?.capacidad_plazas, '9')
}

async function probarFotos({ cargador, operador, lector }) {
  const subida = await cargador.pedir(`${base}/${ID}/fotos`, conFoto())
  const fileId = (await subida.json()).data?.fotos?.at(-1)
  verificar('el cargador suma una foto a lo suyo', [subida.status, !!fileId], [200, true])
  const ruta = `/api/m/${SLUG}/fotos/${fileId}`
  const foto = await lector.pedir(ruta)
  verificar('la foto llega intacta', Buffer.from(await foto.arrayBuffer()).equals(PNG), true)
  verificar('la foto no se cachea en público', /private/.test(foto.headers.get('cache-control') ?? ''), true)
  const directa = await fetch(`https://drive.google.com/uc?id=${fileId}`)
  verificar('en Drive la foto no es pública', (directa.headers.get('content-type') ?? '').startsWith('image/'), false)
  verificar('sin sesión no hay foto', await estado(crearNavegador().pedir(ruta)), 401)
  verificar('un archivo ajeno al padrón no se entrega', await estado(lector.pedir(`/api/m/${SLUG}/fotos/archivo-ajeno`)), 409)
  verificar('se rechaza lo que no es foto', await estado(cargador.pedir(`${base}/${ID}/fotos`, conFoto('application/pdf'))), 400)
  verificar('el lector no sube', await estado(lector.pedir(`${base}/${ID}/fotos`, conFoto())), 403)
  verificar('el cargador no quita', await estado(cargador.pedir(`${base}/${ID}/fotos/${fileId}`, { method: 'DELETE' })), 403)
  const quitada = await operador.pedir(`${base}/${ID}/fotos/${fileId}`, { method: 'DELETE' })
  verificar('el operador quita la foto', (await quitada.json()).data?.fotos?.includes(fileId), false)
}

async function probarFotoAjena({ cargador, operador }) {
  const alta = await operador.pedir(base, json('POST', { ...DATOS, id: ID_OTRO, nombre: 'E2E Otro alojamiento' }))
  verificar('el operador da de alta', alta.status, 201)
  verificar('el cargador no suma fotos a lo ajeno', await estado(cargador.pedir(`${base}/${ID_OTRO}/fotos`, conFoto())), 409)
}

async function probarPaginas({ cargador, lector }) {
  const panel = `/m/${SLUG}/admin/alojamientos`
  const abrir = async (nav, ruta) => { const r = await nav.pedir(ruta); return [r, await r.text()] }
  const [[res, propia], [, ajena], [, otra]] = await Promise.all([
    abrir(cargador, `${panel}/${ID}`), abrir(lector, `${panel}/${ID}`), abrir(cargador, `${panel}/nuevo`),
  ])
  verificar('la ficha permite geolocalización', /geolocation=\(self\)/.test(res.headers.get('permissions-policy') ?? ''), true)
  verificar('el cargador ve "Sumar fotos"; el lector no', [/Sumar fotos/.test(propia), /Sumar fotos/.test(ajena)], [true, false])
  verificar('el formulario ofrece domos', /Glamping \(domos\)/.test(otra), true)
}

async function limpiar(municipioId) {
  const { data: lista = [] } = await gas('padron/listar', { municipioId })
  for (const { id, fotos } of lista.filter((a) => a.id === ID || a.id === ID_OTRO)) {
    for (const fileId of fotos) await gas('padron/quitar-foto', { municipioId, actor: ACTOR, id, fileId })
    await gas('padron/set-activo', { municipioId, actor: ACTOR, id, activo: false })
  }
  await Promise.all(Object.values(USUARIOS).map((email) => gas('usuarios/set-activo', { municipioId, email, activo: false, actor: ACTOR })))
  await gas('municipios/set-activo', { id: municipioId, activo: false, actor: ACTOR })
}

const prueba = (await gas('municipios/listar')).data.find((m) => m.slug === SLUG)
assert.ok(prueba, `No existe el municipio ${SLUG}`)
const password = randomBytes(12).toString('base64url')
try {
  assert.ok((await gas('municipios/set-activo', { id: prueba.id, activo: true, actor: ACTOR })).success)
  await Promise.all(Object.entries(USUARIOS).map(([rol, email]) => asegurarUsuario(prueba.id, email, rol, password)))
  const navs = Object.fromEntries(Object.keys(USUARIOS).map((rol) => [rol, crearNavegador()]))
  await Promise.all(Object.entries(USUARIOS).map(async ([rol, email]) =>
    assert.ok(await navs[rol].ingresar(email, password, 'municipio'), `No ingresó ${rol}`)))
  await probarAlta(navs)
  await Promise.all([probarFotos(navs), probarFotoAjena(navs), probarPaginas(navs)])
} finally {
  await limpiar(prueba.id)
}
terminar()
