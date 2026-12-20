/**
 * Module augmentation para NextAuth v5 — extiende Session y JWT con claims RBAC.
 *
 * Sin esto, TypeScript no reconoce session.user.rol / session.user.modulos.
 * Se eliminan los @ts-expect-error dispersos por el código.
 */

import type { ModuloKey, Rol } from '@/lib/permisos/modulos'
import type { OrigenSesion } from '@/lib/rrhh/tipos'
import type { RolMunicipal } from '@/lib/municipios/tipos'

declare module '@auth/core/types' {
  interface User {
    /** Rol global — ver semántica de cada valor en src/lib/permisos/modulos.ts */
    rol?: Rol
    /** Lista de módulos permitidos (solo relevante para operador/cargador/lector) */
    modulos?: ModuloKey[]
    /** Padrón de origen: 'obs' (OBS_Admin), 'rrhh' (agentes) o 'municipio'. Sin valor = 'obs'. */
    origen?: OrigenSesion
    /** Solo sesiones RRHH: id de la ficha del agente */
    idAgente?: string
    /** Solo sesiones municipales */
    municipioId?: string
    municipioSlug?: string
    rolMunicipal?: RolMunicipal
  }
}

declare module '@auth/core/jwt' {
  interface DefaultJWT {
    rol?: Rol
    modulos?: ModuloKey[]
    /** Timestamp (ms) a partir del cual se vuelven a consultar los permisos */
    permisosVencenEn?: number
    origen?: OrigenSesion
    idAgente?: string
    municipioId?: string
    municipioSlug?: string
    rolMunicipal?: RolMunicipal
  }
}
