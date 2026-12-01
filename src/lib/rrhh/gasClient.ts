/**
 * Cliente del GAS de RRHH (plan-rrhh.md §9.1). Solo servidor: el navegador
 * nunca llama a GAS, todo pasa por route handlers o server actions.
 *
 * Reusa createGasClient (detección de HTML, timeouts) y usa solo POST para que
 * los datos personales no viajen en la URL. El GAS responde siempre
 * { success, data } o { success: false, status, error }.
 */

import { createGasClient, type GasClient } from '@/lib/gas-client'

// Arranque en frío del GAS: 8 a más de 30 s (claude/rules/gas-sheets.md).
const TIMEOUT_MS = 30000

/** `conflicto` = error de negocio del GAS (p. ej. email_duplicado); el detalle va en `message`. */
export type CodigoErrorRrhh = 'no_configurado' | 'no_autorizado' | 'accion_desconocida' | 'conflicto' | 'error_gas'

export class RrhhGasError extends Error {
  constructor(
    message: string,
    readonly codigo: CodigoErrorRrhh,
    options?: { cause?: unknown },
  ) {
    super(message, options)
    this.name = 'RrhhGasError'
  }
}

interface RespuestaGas<T> {
  success: boolean
  data?: T
  status?: number
  error?: string
}

let cliente: GasClient | null = null

function getCliente(): GasClient {
  if (cliente) return cliente
  const url = process.env.RRHH_GAS_URL
  const token = process.env.RRHH_GAS_TOKEN
  if (!url || !token) {
    throw new RrhhGasError('RRHH_GAS_URL o RRHH_GAS_TOKEN no configuradas', 'no_configurado')
  }
  cliente = createGasClient(url, token, { postTimeoutMs: TIMEOUT_MS })
  return cliente
}

function errorDesdeRespuesta(accion: string, r: RespuestaGas<unknown>): RrhhGasError {
  if (r.status === 401) {
    return new RrhhGasError(`GAS RRHH rechazó el token (${accion})`, 'no_autorizado')
  }
  if (r.status === 404) {
    return new RrhhGasError(`GAS RRHH no conoce la acción "${accion}"`, 'accion_desconocida')
  }
  if (r.status === 409) {
    return new RrhhGasError(r.error ?? 'conflicto', 'conflicto')
  }
  return new RrhhGasError(`GAS RRHH falló en "${accion}": ${r.error ?? 'sin detalle'}`, 'error_gas')
}

/** Ejecuta una acción del GAS de RRHH y devuelve `data`, o lanza RrhhGasError. */
export async function llamarRrhh<T>(accion: string, payload: Record<string, unknown> = {}): Promise<T> {
  let respuesta: RespuestaGas<T>
  try {
    respuesta = await getCliente().post(accion, payload)
  } catch (error) {
    if (error instanceof RrhhGasError) throw error
    throw new RrhhGasError(`No se pudo contactar al GAS RRHH (${accion})`, 'error_gas', { cause: error })
  }
  if (!respuesta.success) throw errorDesdeRespuesta(accion, respuesta)
  return respuesta.data as T
}
