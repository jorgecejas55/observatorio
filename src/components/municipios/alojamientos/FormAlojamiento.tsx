'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Button from '@/components/ui/Button'
import { alojamientoSchema, VALORES_VACIOS, valoresDe, type Alojamiento } from '@/lib/municipios/alojamientos'
import { erroresPorCampo } from '@/lib/municipios/municipio-schema'
import { useEnvio } from '../admin/useEnvio'
import { ErrorApi, pedirApi } from '../api-cliente'
import CamposOpcionales from './CamposOpcionales'
import CamposPrincipales from './CamposPrincipales'

interface Props {
  slug: string
  /** Sin valor = alta. */
  alojamiento?: Alojamiento
  /** Solo en edición. En el alta se pasa a la ficha del alojamiento nuevo. */
  onGuardado?: (alojamiento: Alojamiento) => void
  onCancelar?: () => void
}

export default function FormAlojamiento({ slug, alojamiento, onGuardado, onCancelar }: Props) {
  const router = useRouter()
  const [valores, setValores] = useState(() => (alojamiento ? valoresDe(alojamiento) : VALORES_VACIOS))
  // Fijo durante todo el formulario: si el alta se corta, reintentar no la duplica.
  const [idNuevo] = useState(() => crypto.randomUUID())
  const [redirigiendo, setRedirigiendo] = useState(false)
  const { enviando, error, errores, enviar } = useEnvio()
  const ocupado = enviando || redirigiendo
  const base = `/api/m/${slug}/alojamientos`

  function guardar() {
    const validos = alojamientoSchema.safeParse(valores)
    if (!validos.success) throw new ErrorApi('Hay datos para revisar.', erroresPorCampo(validos.error))
    return alojamiento
      ? pedirApi<Alojamiento>(`${base}/${alojamiento.id}`, 'PUT', valores)
      : pedirApi<Alojamiento>(base, 'POST', { ...valores, id: idNuevo })
  }

  async function alEnviar(e: React.FormEvent) {
    e.preventDefault()
    const guardado = await enviar(async () => guardar())
    if (!guardado) return
    if (alojamiento) {
      onGuardado?.(guardado)
      return
    }
    setRedirigiendo(true)
    router.replace(`/m/${slug}/admin/alojamientos/${guardado.id}?nuevo=1`)
  }

  const campos = { valores, errores, onCambio: (c: Partial<typeof valores>) => setValores((v) => ({ ...v, ...c })) }
  return (
    <form onSubmit={alEnviar} noValidate className="card p-5 space-y-5">
      <h2 className="font-semibold">{alojamiento ? 'Editar datos' : 'Datos del alojamiento'}</h2>
      <CamposPrincipales {...campos} />
      <div className="border-t border-gray-100 pt-5">
        <h3 className="font-semibold mb-3">Más datos <span className="font-normal text-sm text-text-secondary">(opcionales)</span></h3>
        <CamposOpcionales {...campos} />
      </div>
      {!alojamiento && <p className="text-sm text-text-secondary">Las fotos se suman en el paso siguiente.</p>}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex flex-col sm:flex-row gap-2">
        <Button type="submit" loading={ocupado} className="w-full sm:w-auto disabled:opacity-60">
          {ocupado ? 'Guardando…' : alojamiento ? 'Guardar cambios' : 'Guardar alojamiento'}
        </Button>
        {onCancelar && <Button type="button" variant="ghost" disabled={ocupado} onClick={onCancelar}>Cancelar</Button>}
      </div>
    </form>
  )
}
