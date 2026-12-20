'use client'

import { useState } from 'react'
import Button from '@/components/ui/Button'
import { erroresPorCampo } from '@/lib/municipios/municipio-schema'
import type { RolMunicipal, UsuarioConPassword } from '@/lib/municipios/tipos'
import { altaUsuarioSchema, type AltaUsuario } from '@/lib/municipios/usuario-schema'
import CampoTexto from '../admin/CampoTexto'
import { useEnvio } from '../admin/useEnvio'
import { ErrorApi, pedirApi } from '../api-cliente'
import SelectorRol from './SelectorRol'

const VACIO: AltaUsuario = { nombre: '', email: '', rol: 'cargador' }

const AYUDA_ROL: Record<RolMunicipal, string> = {
  admin_municipal: 'Hace todo en el municipio, también dar de alta usuarios.',
  operador: 'Carga datos, los corrige y ve los tableros.',
  cargador: 'Solo carga datos nuevos.',
  lector: 'Solo ve los tableros y los informes.',
}

interface Props {
  url: string
  onCreado: (creado: UsuarioConPassword) => void
}

export default function FormAltaUsuario({ url, onCreado }: Props) {
  const [datos, setDatos] = useState(VACIO)
  const { enviando, error, errores, enviar } = useEnvio()
  const cambiar = (cambios: Partial<AltaUsuario>) => setDatos((previos) => ({ ...previos, ...cambios }))

  async function crear() {
    const validos = altaUsuarioSchema.safeParse(datos)
    if (!validos.success) throw new ErrorApi('Hay datos para revisar.', erroresPorCampo(validos.error))
    return pedirApi<UsuarioConPassword>(url, 'POST', validos.data)
  }

  async function alEnviar(e: React.FormEvent) {
    e.preventDefault()
    const creado = await enviar(crear)
    if (!creado) return
    onCreado(creado)
    setDatos(VACIO)
  }

  return (
    <form onSubmit={alEnviar} noValidate className="card p-5 space-y-4">
      <h2 className="font-semibold">Nuevo usuario</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <CampoTexto
          id="alta-nombre" etiqueta="Nombre y apellido" required value={datos.nombre} error={errores.nombre}
          onChange={(e) => cambiar({ nombre: e.target.value })}
        />
        <CampoTexto
          id="alta-email" etiqueta="Email" type="email" required autoComplete="off" value={datos.email} error={errores.email}
          onChange={(e) => cambiar({ email: e.target.value })}
        />
        <div>
          <label htmlFor="alta-rol" className="label">Rol</label>
          <SelectorRol id="alta-rol" valor={datos.rol} onCambio={(rol) => cambiar({ rol })} />
          <p className="text-xs mt-1 text-text-secondary">{AYUDA_ROL[datos.rol]}</p>
        </div>
      </div>
      <p className="text-xs text-text-secondary">El sistema genera la contraseña y la muestra una sola vez, para que se la pases.</p>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <Button type="submit" loading={enviando} className="w-full sm:w-auto disabled:opacity-60">
        {enviando ? 'Creando usuario…' : 'Crear usuario'}
      </Button>
    </form>
  )
}
