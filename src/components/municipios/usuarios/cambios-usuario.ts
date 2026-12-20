import { ROLES_MUNICIPALES, type RolMunicipal, type UsuarioMunicipal } from '@/lib/municipios/tipos'
import type { AccionUsuario } from '@/lib/municipios/usuario-schema'

/** Cambio a confirmar, con los textos de cada momento. */
export interface CambioUsuario {
  accion: AccionUsuario
  pregunta: string
  enCurso: string
  hecho: string
}

export function cambioPassword({ email, nombre, bloqueado }: UsuarioMunicipal): CambioUsuario {
  return {
    accion: { accion: 'reset', email },
    pregunta: `¿Generar una contraseña nueva para ${nombre}? La actual deja de funcionar${bloqueado ? ' y el usuario se desbloquea' : ''}.`,
    enCurso: 'Generando contraseña…',
    hecho: 'Contraseña nueva generada',
  }
}

export function cambioEstado({ email, nombre, activo }: UsuarioMunicipal): CambioUsuario {
  return {
    accion: { accion: 'estado', email, activo: !activo },
    pregunta: activo
      ? `¿Desactivar a ${nombre}? No va a poder entrar. Si tiene la sesión abierta, se cierra en unos 10 minutos.`
      : `¿Activar a ${nombre}? Va a poder entrar con su contraseña.`,
    enCurso: activo ? 'Desactivando…' : 'Activando…',
    hecho: activo ? 'Usuario desactivado' : 'Usuario activado',
  }
}

export function cambioRol({ email, nombre }: UsuarioMunicipal, rol: RolMunicipal): CambioUsuario {
  return {
    accion: { accion: 'rol', email, rol },
    pregunta: `¿Cambiar el rol de ${nombre} a ${ROLES_MUNICIPALES[rol]}? Si tiene la sesión abierta, se aplica en unos 10 minutos.`,
    enCurso: 'Cambiando el rol…',
    hecho: 'Rol actualizado',
  }
}
