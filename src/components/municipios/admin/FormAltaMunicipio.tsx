'use client'

import { useState } from 'react'
import Button from '@/components/ui/Button'
import { altaMunicipioSchema, COLOR_POR_DEFECTO, erroresPorCampo, sugerirSlug } from '@/lib/municipios/municipio-schema'
import { MODULOS_MUNICIPIO_KEYS, type Municipio } from '@/lib/municipios/tipos'
import { ErrorApi, pedirApi } from '../api-cliente'
import AltaExitosa, { type ResultadoAlta } from './AltaExitosa'
import CampoTexto from './CampoTexto'
import CamposMunicipio, { type ValoresMunicipio } from './CamposMunicipio'
import { useEnvio } from './useEnvio'

// Más que el máximo del servidor (60 s), para recibir siempre su respuesta.
const TIMEOUT_ALTA_MS = 65000

interface Valores extends ValoresMunicipio {
  slug: string
  admin_nombre: string
  admin_email: string
}

function valoresIniciales(incompleto?: Municipio): Valores {
  return {
    nombre: incompleto?.nombre ?? '',
    departamento: incompleto?.departamento ?? '',
    slug: incompleto?.slug ?? '',
    color_primario: COLOR_POR_DEFECTO,
    modulos: MODULOS_MUNICIPIO_KEYS,
    admin_nombre: '',
    admin_email: '',
  }
}

async function darDeAlta(valores: Valores): Promise<ResultadoAlta> {
  const datos = altaMunicipioSchema.safeParse(valores)
  if (!datos.success) throw new ErrorApi('Hay datos para revisar.', erroresPorCampo(datos.error))
  return pedirApi<ResultadoAlta>('/api/admin/municipios', 'POST', datos.data, TIMEOUT_ALTA_MS)
}

/** Con `incompleto`, retoma un alta que se cortó a mitad (mismo slug). */
export default function FormAltaMunicipio({ incompleto }: { incompleto?: Municipio }) {
  const [valores, setValores] = useState(() => valoresIniciales(incompleto))
  const [slugEditado, setSlugEditado] = useState(!!incompleto)
  const [resultado, setResultado] = useState<ResultadoAlta | null>(null)
  const { enviando, error, errores, enviar } = useEnvio()

  function cambiar(cambios: Partial<Valores>) {
    setValores((previos) => {
      const nuevos = { ...previos, ...cambios }
      if (cambios.nombre !== undefined && !slugEditado) nuevos.slug = sugerirSlug(cambios.nombre)
      return nuevos
    })
  }

  async function alEnviar(e: React.FormEvent) {
    e.preventDefault()
    setResultado(await enviar(() => darDeAlta(valores)))
  }

  if (resultado) return <AltaExitosa {...resultado} />

  return (
    <form onSubmit={alEnviar} noValidate className="card p-5 space-y-5">
      <CamposMunicipio valores={valores} errores={errores} onCambio={cambiar} />
      <CampoTexto
        id="slug" etiqueta="Dirección web" required disabled={!!incompleto} value={valores.slug} autoCapitalize="none"
        onChange={(e) => { setSlugEditado(true); cambiar({ slug: e.target.value }) }}
        ayuda={`El tablero público va a estar en /m/${valores.slug || '…'}. Después no se puede cambiar.`}
        error={errores.slug}
      />

      <div className="border-t border-gray-100 pt-5">
        <h3 className="font-semibold mb-3">Primer admin municipal</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <CampoTexto
            id="admin_nombre" etiqueta="Nombre y apellido" required value={valores.admin_nombre}
            onChange={(e) => cambiar({ admin_nombre: e.target.value })} error={errores.admin_nombre}
          />
          <CampoTexto
            id="admin_email" etiqueta="Email" type="email" required autoComplete="off" value={valores.admin_email}
            onChange={(e) => cambiar({ admin_email: e.target.value })} error={errores.admin_email}
            ayuda="No puede estar en uso en el Observatorio ni en RRHH."
          />
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <Button type="submit" loading={enviando} className="w-full sm:w-auto disabled:opacity-60">
        {enviando ? 'Creando carpeta y planilla…' : 'Dar de alta'}
      </Button>
      {enviando && <p className="text-xs text-text-secondary">Puede tardar hasta un minuto. No cierres esta página.</p>}
    </form>
  )
}
