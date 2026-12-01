/**
 * Contraseñas de agentes RRHH (plan-rrhh.md §9.5): las genera el servidor,
 * se muestran una sola vez al admin y solo se guarda el hash bcrypt.
 */

import { hash } from 'bcryptjs'

// Sin caracteres ambiguos (0/O, 1/l/I) para dictarla o copiarla a mano.
const ALFABETO = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const LARGO_PASSWORD = 10
const COSTO_BCRYPT = 10
// Mayor múltiplo del alfabeto que entra en 32 bits: descartar lo que sobra evita sesgo.
const LIMITE_SIN_SESGO = Math.floor(2 ** 32 / ALFABETO.length) * ALFABETO.length

/** Índice aleatorio uniforme con Web Crypto (disponible en Node y en cualquier bundle). */
function indiceAleatorio(): number {
  const buffer = new Uint32Array(1)
  do {
    crypto.getRandomValues(buffer)
  } while (buffer[0] >= LIMITE_SIN_SESGO)
  return buffer[0] % ALFABETO.length
}

export function generarPasswordLegible(largo = LARGO_PASSWORD): string {
  return Array.from({ length: largo }, () => ALFABETO[indiceAleatorio()]).join('')
}

export function hashearPassword(password: string): Promise<string> {
  return hash(password, COSTO_BCRYPT)
}
