/**
 * Cliente del GAS de Municipios (plan-municipios.md §4.6). Solo servidor: el
 * navegador nunca llama a GAS.
 *
 * El GAS confía en Next para el control de acceso: quien llame con `municipioId`
 * debe haberlo validado antes contra la sesión (gates de `lib/municipios`).
 */

import { createGasClient, type GasClient } from '@/lib/gas-client'

// Arranque en frío del GAS: 8 a más de 30 s (claude/rules/gas-sheets.md).
const TIMEOUT_MS = 30000

/** `conflicto` = error de negocio del GAS; el detalle va en `message`. */
export type CodigoErrorMunicipios =
  | 'no_configurado'
  | 'no_autorizado'
  | 'accion_desconocida'
  | 'conflicto'
  | 'error_gas'

export class MunicipiosGasError extends Error {
  constructor(
    message: string,
    readonly codigo: CodigoErrorMunicipios,
    options?: { cause?: unknown },
  ) {
    super(message, options)
    this.name = 'MunicipiosGasError'
  }
}

type RespuestaGas<T> =
  | { success: true; data: T }
  | { success: false; status?: number; error?: string }

const clientes = new Map<number, GasClient>()

function getCliente(timeoutMs: number): GasClient {
  const existente = clientes.get(timeoutMs)
  if (existente) return existente
  const url = process.env.MUNICIPIOS_GAS_URL
  const token = process.env.MUNICIPIOS_GAS_TOKEN
  if (!url || !token) {
    throw new MunicipiosGasError('MUNICIPIOS_GAS_URL o MUNICIPIOS_GAS_TOKEN no configuradas', 'no_configurado')
  }
  const cliente = createGasClient(url, token, { postTimeoutMs: timeoutMs })
  clientes.set(timeoutMs, cliente)
  return cliente
}

function errorDesdeRespuesta(accion: string, status?: number, detalle?: string): MunicipiosGasError {
  switch (status) {
    case 401:
      return new MunicipiosGasError(`GAS Municipios rechazó el token (${accion})`, 'no_autorizado')
    case 404:
      return new MunicipiosGasError(`GAS Municipios no conoce la acción "${accion}"`, 'accion_desconocida')
    case 409:
      return new MunicipiosGasError(detalle ?? 'conflicto', 'conflicto')
    default:
      return new MunicipiosGasError(`GAS Municipios falló en "${accion}": ${detalle ?? 'sin detalle'}`, 'error_gas')
  }
}

/** Ejecuta una acción del GAS de Municipios y devuelve `data`, o lanza MunicipiosGasError. */
export async function llamarMunicipios<T>(
  accion: string,
  payload: Record<string, unknown> = {},
  timeoutMs = TIMEOUT_MS,
): Promise<T> {
  const gas = getCliente(timeoutMs)
  let respuesta: RespuestaGas<T>
  try {
    respuesta = await gas.post(accion, payload)
  } catch (error) {
    throw new MunicipiosGasError(`No se pudo contactar al GAS Municipios (${accion})`, 'error_gas', { cause: error })
  }
  if (!respuesta.success) throw errorDesdeRespuesta(accion, respuesta.status, respuesta.error)
  return respuesta.data
}
