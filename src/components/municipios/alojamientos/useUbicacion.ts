'use client'

import { useState } from 'react'

const TIMEOUT_MS = 20000
// Unos 10 cm: más decimales no aportan.
const DECIMALES = 6

const MENSAJES: Record<number, string> = {
  1: 'El navegador no tiene permiso para usar tu ubicación. Habilitalo, o pegá las coordenadas de Google Maps.',
  2: 'No se pudo obtener la ubicación. Probá al aire libre, o pegá las coordenadas de Google Maps.',
  3: 'La ubicación tardó demasiado. Probá de nuevo.',
}

/** Lee la posición del dispositivo y la entrega como "lat, lng". */
export function useUbicacion(onUbicacion: (ubicacion: string) => void) {
  const [buscando, setBuscando] = useState(false)
  const [aviso, setAviso] = useState('')

  function buscar() {
    if (!navigator.geolocation) {
      setAviso(MENSAJES[2])
      return
    }
    setBuscando(true)
    setAviso('')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        onUbicacion(`${coords.latitude.toFixed(DECIMALES)}, ${coords.longitude.toFixed(DECIMALES)}`)
        setAviso(`Ubicación tomada, con un margen de ${Math.round(coords.accuracy)} m.`)
        setBuscando(false)
      },
      (error) => {
        setAviso(MENSAJES[error.code] ?? MENSAJES[2])
        setBuscando(false)
      },
      { enableHighAccuracy: true, timeout: TIMEOUT_MS, maximumAge: 0 },
    )
  }

  return { buscando, aviso, buscar }
}
