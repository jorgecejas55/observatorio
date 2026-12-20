'use client'

import { useEffect, useState } from 'react'

const CLAVE_MENU = 'observatorio:menu-lateral'
const ANCHO_ESCRITORIO_PX = 1024 // breakpoint lg de Tailwind

const esEscritorio = () => window.innerWidth >= ANCHO_ESCRITORIO_PX

// El navegador puede bloquear localStorage (p. ej. embebido en un iframe de WordPress).
// En ese caso el menú funciona igual, solo que no recuerda la preferencia.
function leerPreferencia(): string | null {
  try {
    return localStorage.getItem(CLAVE_MENU)
  } catch {
    return null
  }
}

function guardarPreferencia(abierto: boolean) {
  try {
    localStorage.setItem(CLAVE_MENU, abierto ? 'abierto' : 'cerrado')
  } catch {
    // Sin almacenamiento disponible: ver leerPreferencia.
  }
}

/**
 * En escritorio el menú queda como lo dejó el usuario (abierto en la primera visita).
 * En móvil tapa el contenido: arranca cerrado y se cierra al navegar.
 */
export function useMenuLateral() {
  // Cerrado en el servidor; la preferencia se aplica después de la hidratación.
  const [abierto, setAbierto] = useState(false)
  // Solo se anima cuando el usuario lo mueve, no al restaurarlo en cada carga.
  const [animado, setAnimado] = useState(false)

  useEffect(() => {
    if (esEscritorio()) setAbierto(leerPreferencia() !== 'cerrado')
  }, [])

  const alternar = () => {
    const nuevo = !abierto
    setAnimado(true)
    setAbierto(nuevo)
    if (esEscritorio()) guardarPreferencia(nuevo)
  }

  const cerrarEnMovil = () => {
    if (esEscritorio()) return
    setAnimado(true)
    setAbierto(false)
  }

  return { abierto, animado, alternar, cerrarEnMovil }
}
