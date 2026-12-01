'use client'

import type { UsuarioAgente } from '@/lib/rrhh/tipos'
import type { AccionUsuario } from './useUsuariosAgentes'
import { formatearFecha } from '@/lib/formato-fechas'

interface Props {
  usuario: UsuarioAgente
  ocupado: boolean
  onAccion: (email: string, accion: AccionUsuario) => void
}

function Estado({ usuario }: { usuario: UsuarioAgente }) {
  if (!usuario.activo) return <span className="badge bg-gray-200 text-gray-700">Inactivo</span>
  if (usuario.bloqueado) return <span className="badge bg-red-100 text-red-700">Bloqueado</span>
  return <span className="badge bg-green-100 text-green-700">Activo</span>
}

export default function FilaUsuarioAgente({ usuario, ocupado, onAccion }: Props) {
  const nombre = [usuario.apellido, usuario.nombres].filter(Boolean).join(', ') || usuario.email
  const ultimoAcceso = usuario.ultimo_acceso ? formatearFecha(usuario.ultimo_acceso.slice(0, 10)) : 'nunca'

  return (
    <li className="py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
      <div className="min-w-0 flex-1">
        <p className="font-medium text-text-primary truncate">
          {nombre} <Estado usuario={usuario} />
        </p>
        <p className="text-xs text-text-secondary truncate">{usuario.email} · último acceso: {ultimoAcceso}</p>
      </div>
      <div className="flex gap-2 shrink-0">
        <button disabled={ocupado} onClick={() => onAccion(usuario.email, 'reset')} className="btn-outline text-sm disabled:opacity-50">
          <i className="fa-solid fa-key" />
          {usuario.bloqueado ? 'Desbloquear' : 'Nueva contraseña'}
        </button>
        <button
          disabled={ocupado}
          onClick={() => onAccion(usuario.email, usuario.activo ? 'desactivar' : 'activar')}
          className="btn-ghost text-sm disabled:opacity-50"
        >
          {usuario.activo ? 'Desactivar' : 'Activar'}
        </button>
      </div>
    </li>
  )
}
