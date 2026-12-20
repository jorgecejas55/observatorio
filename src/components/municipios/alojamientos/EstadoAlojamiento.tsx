'use client'

import { useState } from 'react'
import Toast from '@/components/shared/Toast'
import Button from '@/components/ui/Button'
import type { Alojamiento } from '@/lib/municipios/alojamientos'
import { useEnvio } from '../admin/useEnvio'
import { pedirApi } from '../api-cliente'

/** Inactivar en lugar de borrar: las cargas de ocupación anteriores lo siguen necesitando. */
export default function EstadoAlojamiento({ slug, id, inicial }: { slug: string; id: string; inicial: boolean }) {
  const [activo, setActivo] = useState(inicial)
  const [confirmando, setConfirmando] = useState(false)
  const [aviso, setAviso] = useState('')
  const { enviando, error, enviar } = useEnvio()

  async function cambiar() {
    const actualizado = await enviar(() =>
      pedirApi<Alojamiento>(`/api/m/${slug}/alojamientos/${id}`, 'PATCH', { activo: !activo }))
    setConfirmando(false)
    if (!actualizado) return
    setActivo(actualizado.activo)
    setAviso(actualizado.activo ? 'Alojamiento activado' : 'Alojamiento inactivado')
  }

  return (
    <section className="card p-5">
      {aviso && <Toast message={aviso} onClose={() => setAviso('')} />}
      <h2 className="font-semibold mb-1">Estado: {activo ? 'activo' : 'inactivo'}</h2>
      <p className="text-sm text-text-secondary mb-3">
        {activo
          ? 'Si cerró o ya no funciona, marcalo como inactivo. No se borra nada y se puede volver a activar.'
          : 'No aparece en el listado ni en los relevamientos nuevos.'}
      </p>
      {confirmando ? (
        <div className="flex flex-wrap gap-2">
          <Button type="button" loading={enviando} onClick={cambiar}>
            {enviando ? 'Guardando…' : `Sí, ${activo ? 'inactivar' : 'activar'}`}
          </Button>
          <Button type="button" variant="ghost" disabled={enviando} onClick={() => setConfirmando(false)}>Cancelar</Button>
        </div>
      ) : (
        <Button type="button" variant="outline" onClick={() => setConfirmando(true)}>
          {activo ? 'Marcar como inactivo' : 'Volver a activar'}
        </Button>
      )}
      {error && <p role="alert" className="text-sm text-red-600 mt-3">{error}</p>}
    </section>
  )
}
