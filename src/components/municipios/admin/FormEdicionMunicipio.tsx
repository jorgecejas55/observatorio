'use client'

import { useState } from 'react'
import Toast from '@/components/shared/Toast'
import Button from '@/components/ui/Button'
import type { Municipio } from '@/lib/municipios/tipos'
import { pedirApi } from '../api-cliente'
import CamposMunicipio, { type ValoresMunicipio } from './CamposMunicipio'
import { useEnvio } from './useEnvio'

export default function FormEdicionMunicipio({ municipio }: { municipio: Municipio }) {
  const [valores, setValores] = useState<ValoresMunicipio>({
    nombre: municipio.nombre,
    departamento: municipio.departamento,
    color_primario: municipio.color_primario,
    modulos: municipio.modulos,
  })
  const [guardado, setGuardado] = useState(false)
  const { enviando, error, errores, enviar } = useEnvio()

  async function alEnviar(e: React.FormEvent) {
    e.preventDefault()
    const ok = await enviar(() => pedirApi<Municipio>(`/api/admin/municipios/${municipio.id}`, 'PUT', valores))
    if (ok) setGuardado(true)
  }

  return (
    <form onSubmit={alEnviar} noValidate className="card p-5 space-y-5">
      {guardado && <Toast message="Datos guardados" onClose={() => setGuardado(false)} />}
      <h3 className="font-semibold">Datos del municipio</h3>
      <CamposMunicipio
        valores={valores} errores={errores} onCambio={(cambios) => setValores((v) => ({ ...v, ...cambios }))}
      />
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <Button type="submit" loading={enviando} className="w-full sm:w-auto disabled:opacity-60">Guardar datos</Button>
    </form>
  )
}
