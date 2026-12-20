'use client'

import CampoTexto from '../admin/CampoTexto'
import { useUbicacion } from './useUbicacion'

interface Props {
  valor: string
  error?: string
  onCambio: (ubicacion: string) => void
}

export default function CampoUbicacion({ valor, error, onCambio }: Props) {
  const { buscando, aviso, buscar } = useUbicacion(onCambio)
  return (
    <div className="space-y-2">
      <CampoTexto
        id="ubicacion" etiqueta="Ubicación (coordenadas)" placeholder="-28.4696, -65.7795" value={valor} error={error}
        ayuda="Si estás en el lugar, usá el botón. Si no, copiá las coordenadas de Google Maps."
        onChange={(e) => onCambio(e.target.value)}
      />
      <button type="button" onClick={buscar} disabled={buscando} className="btn-outline text-sm disabled:opacity-60">
        <i className={`fa-solid ${buscando ? 'fa-spinner fa-spin' : 'fa-location-crosshairs'}`} aria-hidden />
        {buscando ? 'Buscando tu ubicación…' : 'Usar mi ubicación'}
      </button>
      {aviso && <p role="status" className="text-xs text-text-secondary">{aviso}</p>}
    </div>
  )
}
