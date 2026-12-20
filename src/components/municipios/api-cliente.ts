/** fetch a las API de Municipios desde el navegador, con timeout y errores por campo. */

// Arranque en frío del GAS (8–30 s): margen antes de cortar.
const TIMEOUT_MS = 45000

export class ErrorApi extends Error {
  constructor(message: string, readonly errores: Record<string, string> = {}) {
    super(message)
    this.name = 'ErrorApi'
  }
}

/** `cuerpo` viaja como JSON, salvo FormData (archivos). */
export async function pedirApi<T>(
  url: string,
  metodo: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'GET',
  cuerpo?: unknown,
  timeoutMs = TIMEOUT_MS,
): Promise<T> {
  const esArchivo = cuerpo instanceof FormData
  const res = await fetch(url, {
    method: metodo,
    headers: cuerpo && !esArchivo ? { 'Content-Type': 'application/json' } : undefined,
    body: esArchivo ? cuerpo : cuerpo ? JSON.stringify(cuerpo) : undefined,
    signal: AbortSignal.timeout(timeoutMs),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new ErrorApi(json.error ?? 'No se pudo completar la operación.', json.errores)
  return json.data as T
}
