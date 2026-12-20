'use client'

import { useState } from 'react'
import Toast from '@/components/shared/Toast'
import { TIPOS_LOGO } from '@/lib/municipios/municipio-schema'
import type { Municipio } from '@/lib/municipios/tipos'
import { pedirApi } from '../api-cliente'
import { prepararLogo } from './prepararLogo'
import { useEnvio } from './useEnvio'

async function subir(id: string, archivo: File): Promise<Municipio> {
  if (!TIPOS_LOGO.includes(archivo.type)) throw new Error('El logo tiene que ser PNG, JPG o WEBP.')
  const cuerpo = new FormData()
  cuerpo.append('archivo', await prepararLogo(archivo))
  return pedirApi<Municipio>(`/api/admin/municipios/${id}/logo`, 'POST', cuerpo)
}

export default function LogoMunicipio({ municipio }: { municipio: Municipio }) {
  const [logoId, setLogoId] = useState(municipio.logo_file_id)
  const [guardado, setGuardado] = useState(false)
  const { enviando, error, enviar } = useEnvio()

  async function alElegir(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target
    const archivo = input.files?.[0]
    if (!archivo) return
    const actualizado = await enviar(() => subir(municipio.id, archivo))
    if (actualizado) {
      setLogoId(actualizado.logo_file_id)
      setGuardado(true)
    }
    // Permite volver a elegir el mismo archivo después de un error.
    input.value = ''
  }

  return (
    <section className="card p-5">
      {guardado && <Toast message="Logo guardado" onClose={() => setGuardado(false)} />}
      <h3 className="font-semibold mb-1">Logo o escudo</h3>
      <p className="text-sm text-text-secondary mb-3">Se guarda solo al elegir la imagen.</p>
      <div className="flex flex-wrap items-center gap-4">
        <div className="h-28 w-28 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center p-2">
          {logoId ? (
            // eslint-disable-next-line @next/next/no-img-element -- ruta privada con sesión: next/image no la puede optimizar
            <img src={`/api/admin/municipios/${municipio.id}/logo?v=${logoId}`} alt={`Logo de ${municipio.nombre}`} className="max-h-full max-w-full object-contain" />
          ) : (
            <i className="fa-solid fa-image text-3xl text-gray-300" aria-hidden />
          )}
        </div>
        <div>
          <label className="btn-outline cursor-pointer focus-within:ring-2 focus-within:ring-primary/40">
            <i className={`fa-solid ${enviando ? 'fa-spinner fa-spin' : 'fa-upload'}`} />
            {enviando ? 'Guardando…' : logoId ? 'Cambiar logo' : 'Subir logo'}
            <input type="file" accept={TIPOS_LOGO.join(',')} onChange={alElegir} disabled={enviando} className="sr-only" />
          </label>
          <p className="text-xs text-text-secondary mt-2">PNG con fondo transparente, si tenés.</p>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-red-600 mt-3">{error}</p>}
    </section>
  )
}
