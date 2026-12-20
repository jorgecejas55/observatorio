'use client'

import { useState } from 'react'
import Button from '@/components/ui/Button'
import type { Municipio } from '@/lib/municipios/tipos'
import { pedirApi } from '../api-cliente'
import { useEnvio } from './useEnvio'

/** Activar o desactivar, con confirmación en la misma pantalla. */
export default function EstadoMunicipio({ municipio }: { municipio: Municipio }) {
  const [activo, setActivo] = useState(municipio.activo)
  const [confirmando, setConfirmando] = useState(false)
  const { enviando, error, enviar } = useEnvio()

  async function cambiarEstado() {
    const actualizado = await enviar(() =>
      pedirApi<Municipio>(`/api/admin/municipios/${municipio.id}`, 'PATCH', { activo: !activo }))
    if (actualizado) setActivo(actualizado.activo)
    setConfirmando(false)
  }

  return (
    <section className="card p-5">
      <h3 className="font-semibold mb-1">Estado: {activo ? 'activo' : 'inactivo'}</h3>
      <p className="text-sm text-text-secondary mb-3">
        {activo
          ? 'Si lo desactivás, sus usuarios dejan de poder entrar. No se borra ningún dato.'
          : 'Al activarlo, sus usuarios vuelven a poder entrar.'}
      </p>
      {confirmando ? (
        <div className="flex flex-wrap gap-2">
          <Button type="button" loading={enviando} onClick={cambiarEstado}>
            Sí, {activo ? 'desactivar' : 'activar'}
          </Button>
          <Button type="button" variant="ghost" disabled={enviando} onClick={() => setConfirmando(false)}>Cancelar</Button>
        </div>
      ) : (
        <Button type="button" variant="outline" onClick={() => setConfirmando(true)}>
          {activo ? 'Desactivar municipio' : 'Activar municipio'}
        </Button>
      )}
      {error && <p role="alert" className="text-sm text-red-600 mt-3">{error}</p>}
    </section>
  )
}
