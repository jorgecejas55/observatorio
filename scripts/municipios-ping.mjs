// Verifica el criterio de cierre de la Fase F0 de Municipios (plan-municipios.md §11):
// ping con token → OK; sin token o con token falso → 401.
//
// Uso (lee las variables sin mostrarlas):
//   node --env-file=.env.local scripts/municipios-ping.mjs

const url = process.env.MUNICIPIOS_GAS_URL
const token = process.env.MUNICIPIOS_GAS_TOKEN

if (!url || !token) {
  console.error('Faltan MUNICIPIOS_GAS_URL o MUNICIPIOS_GAS_TOKEN en .env.local')
  process.exit(1)
}

async function ping(apiKey) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey, path: 'ping', data: {} }),
    redirect: 'follow',
  })
  const texto = await res.text()
  try {
    return JSON.parse(texto)
  } catch {
    return { success: false, error: `respuesta no JSON: ${texto.slice(0, 120)}` }
  }
}

const casos = [
  { nombre: 'con token', apiKey: token, esperaOk: true },
  { nombre: 'sin token', apiKey: undefined, esperaOk: false },
  { nombre: 'token falso', apiKey: 'x'.repeat(64), esperaOk: false },
]

let fallas = 0
for (const caso of casos) {
  const r = await ping(caso.apiKey)
  const paso = caso.esperaOk ? r.success === true && r.data?.mensaje === 'pong' : r.status === 401
  if (!paso) fallas++
  console.log(`${paso ? '✔' : '✘'} ${caso.nombre}: ${JSON.stringify(r)}`)
}

process.exit(fallas ? 1 : 0)
