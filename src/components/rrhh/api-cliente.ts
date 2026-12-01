/** fetch a las API de RRHH desde el navegador, con timeout y errores en español. */

// Arranque en frío del GAS (8–30 s): margen antes de cortar.
const TIMEOUT_MS = 45000

/** Error de la API; `errores` trae los mensajes por campo cuando el servidor los manda. */
export class ErrorApiRrhh extends Error {
  constructor(message: string, readonly errores?: Record<string, string>) {
    super(message)
    this.name = 'ErrorApiRrhh'
  }
}

export async function pedirApiRrhh<T>(url: string, metodo: string, cuerpo?: unknown): Promise<T> {
  const res = await fetch(url, {
    method: metodo,
    headers: cuerpo ? { 'Content-Type': 'application/json' } : undefined,
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new ErrorApiRrhh(json.error ?? 'No se pudo completar la operación.', json.errores)
  return json.data as T
}

export function mensajeDeError(error: unknown): string {
  if (error instanceof DOMException && error.name === 'TimeoutError') {
    return 'El servidor tardó demasiado. Probá de nuevo.'
  }
  if (error instanceof TypeError) return 'Sin conexión. Revisá tu internet y probá de nuevo.'
  return error instanceof Error ? error.message : 'Error inesperado.'
}
