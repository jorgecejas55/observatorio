'use client'

import { useState } from 'react'
import Badge from '@/components/ui/Badge'
import { formatearFecha } from '@/lib/formato-fechas'
import type { UsuarioMunicipal } from '@/lib/municipios/tipos'
import { useEnvio } from '../admin/useEnvio'
import { pedirApi } from '../api-cliente'
import { cambioEstado, cambioPassword, cambioRol, type CambioUsuario } from './cambios-usuario'
import ConfirmarCambio from './ConfirmarCambio'
import SelectorRol from './SelectorRol'

interface RespuestaCambio {
  usuario: UsuarioMunicipal
  password?: string
}

export interface ResultadoCambio extends RespuestaCambio {
  mensaje: string
}

interface Props {
  url: string
  usuario: UsuarioMunicipal
  esActual: boolean
  onCambio: (resultado: ResultadoCambio) => void
}

function EstadoBadge({ usuario }: { usuario: UsuarioMunicipal }) {
  if (!usuario.activo) return <Badge>Inactivo</Badge>
  return usuario.bloqueado ? <Badge color="orange">Bloqueado</Badge> : <Badge color="green">Activo</Badge>
}

function DatosUsuario({ usuario, esActual }: { usuario: UsuarioMunicipal; esActual: boolean }) {
  const ultimoIngreso = usuario.ultimo_acceso ? formatearFecha(usuario.ultimo_acceso.slice(0, 10)) : 'nunca'
  return (
    <div className="min-w-0 flex-1">
      <p className="font-semibold">{usuario.nombre}{esActual && ' (vos)'} <EstadoBadge usuario={usuario} /></p>
      <p className="text-xs text-text-secondary break-all">{usuario.email}</p>
      <p className="text-xs text-text-secondary">Último ingreso: {ultimoIngreso}</p>
    </div>
  )
}

/** Nadie puede cambiar su propio rol ni desactivarse (el GAS también lo impide). */
export default function FilaUsuario({ url, usuario, esActual, onCambio }: Props) {
  const [cambio, setCambio] = useState<CambioUsuario | null>(null)
  const { enviando, error, enviar } = useEnvio()
  const rolElegido = cambio?.accion.accion === 'rol' ? cambio.accion.rol : usuario.rol

  async function confirmar({ accion, hecho }: CambioUsuario) {
    const respuesta = await enviar(() => pedirApi<RespuestaCambio>(url, 'PATCH', accion))
    setCambio(null)
    if (respuesta) onCambio({ ...respuesta, mensaje: hecho })
  }

  return (
    <li className="p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <DatosUsuario usuario={usuario} esActual={esActual} />
        <div className="sm:w-44">
          <label htmlFor={`rol-${usuario.email}`} className="sr-only">Rol de {usuario.nombre}</label>
          <SelectorRol
            id={`rol-${usuario.email}`} valor={rolElegido} disabled={esActual || enviando}
            onCambio={(rol) => setCambio(rol === usuario.rol ? null : cambioRol(usuario, rol))}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={enviando} onClick={() => setCambio(cambioPassword(usuario))} className="btn-outline text-sm disabled:opacity-50">
            {usuario.bloqueado ? 'Desbloquear' : 'Nueva contraseña'}
          </button>
          {!esActual && (
            <button type="button" disabled={enviando} onClick={() => setCambio(cambioEstado(usuario))} className="btn-ghost text-sm disabled:opacity-50">
              {usuario.activo ? 'Desactivar' : 'Activar'}
            </button>
          )}
        </div>
      </div>
      {cambio && (
        <ConfirmarCambio
          cambio={cambio} enviando={enviando} onConfirmar={() => confirmar(cambio)} onCancelar={() => setCambio(null)}
        />
      )}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </li>
  )
}
