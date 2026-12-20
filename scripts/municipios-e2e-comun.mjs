// Utilidades de las pruebas de punta a punta de Municipios (servidor local + GAS real).

import assert from 'node:assert/strict'
import bcrypt from 'bcryptjs'

export const BASE = `http://localhost:${process.argv[2] ?? 3003}`
export const SLUG = 'prueba-tecnica'
export const ACTOR = 'municipios-e2e'

export async function gas(accion, data = {}) {
  const res = await fetch(process.env.MUNICIPIOS_GAS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey: process.env.MUNICIPIOS_GAS_TOKEN, path: accion, data }),
  })
  return res.json()
}

export async function asegurarUsuario(municipioId, email, rol, password) {
  const passwordHash = await bcrypt.hash(password, 10)
  const datos = { municipioId, email, actor: ACTOR }
  const creado = await gas('usuarios/crear', { ...datos, nombre: `Prueba ${rol}`, rol, passwordHash })
  if (creado.success) return
  assert.equal(creado.error, 'email_duplicado')
  assert.ok((await gas('usuarios/reset-password', { ...datos, passwordHash })).success)
  assert.ok((await gas('usuarios/set-activo', { ...datos, activo: true })).success)
}

/** Navegador mínimo: guarda cookies y no sigue redirecciones. */
export function crearNavegador() {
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

let fallidos = 0
export function verificar(nombre, obtenido, esperado) {
  const ok = JSON.stringify(obtenido) === JSON.stringify(esperado)
  if (!ok) fallidos += 1
  console.log(`  ${ok ? 'ok ' : 'MAL'} ${nombre}${ok ? '' : `\n      esperado ${JSON.stringify(esperado)}, obtenido ${JSON.stringify(obtenido)}`}`)
}

/** Muestra el resultado y termina el proceso. */
export function terminar() {
  console.log(fallidos ? `\n${fallidos} verificación(es) fallaron` : '\nTodo OK')
  process.exit(fallidos ? 1 : 0)
}
