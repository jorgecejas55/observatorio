/** Tipos compartidos del módulo RRHH (plan-rrhh.md). */

/** De qué padrón viene la sesión: OBS_Admin (Google o contraseña), agentes RRHH o usuarios municipales. */
export type OrigenSesion = 'obs' | 'rrhh' | 'municipio'

/** Datos de login de un agente (solo servidor: incluye el hash). */
export interface CredencialesAgente {
  email: string
  password_hash: string
  id_agente: string
  activo: boolean
  bloqueado: boolean
}

/** Fila del listado de usuarios-agentes para el admin RRHH. */
export interface UsuarioAgente {
  email: string
  id_agente: string
  apellido: string
  nombres: string
  activo: boolean
  bloqueado: boolean
  ultimo_acceso: string
  fecha_alta: string
}

/** Fila de la hoja Agentes tal como la devuelve el GAS (todo texto, plan §9.2). */
export interface FichaAgente {
  id_agente: string
  email: string
  apellido: string
  nombres: string
  dni: string
  cuil: string
  fecha_nac: string
  domicilio_real: string
  domicilio_actual: string
  celular: string
  ref_nombre: string
  ref_vinculo: string
  ref_vinculo_otro: string
  ref_celular: string
  nivel_estudios: string
  titulo: string
  dependencia_id: string
  situacion_revista: string
  categoria: string
  legajo: string
  agrupamiento: string
  fecha_revision_capacitaciones: string
  ddjj_fecha: string
  ddjj_version: string
  ddjj_modalidad: string
  ddjj_usuario: string
  aviso_asistida_visto: string
  estado: string
  fecha_alta: string
  fecha_actualizacion: string
  /** Primer guardado con DDJJ (columna agregada el 18/11/2026). */
  fecha_primera_carga: string
}

export interface Familiar {
  apellido_nombre: string
  dni: string
  fecha_nac: string
  vinculo: string
}

export interface Capacitacion {
  nombre: string
  institucion: string
  fecha_fin: string
  carga_horaria: string
}

/** Nodo del árbol de dependencias (Anexo A). nivel 0 = Secretaría. */
export interface Dependencia {
  id: string
  nombre: string
  padre_id: string
  nivel: number
}

export type TipoArticulo = 'licencia' | 'franquicia'

/** Artículo de licencia o franquicia (Anexo B). */
export interface Articulo {
  codigo: string
  etiqueta: string
  descripcion: string
  tipo: TipoArticulo
}

export interface CatalogosFicha {
  dependencias: Dependencia[]
  agrupamientos: string[]
  articulos: Articulo[]
}

/** Todo lo que necesita "Mi ficha" en una sola llamada al GAS (plan §9.4). */
export interface BootstrapFicha {
  ficha: FichaAgente
  familiares: Familiar[]
  capacitaciones: Capacitacion[]
  licencias: LicenciaAgente[]
  catalogos: CatalogosFicha
}

/** Lo que devuelve el GAS al guardar la ficha. */
export interface ResultadoGuardarFicha {
  ddjj_fecha: string
  fecha_primera_carga: string
  fecha_revision_capacitaciones: string
  ddjj_modalidad: string
  ddjj_usuario: string
  aviso_asistida_visto: string
}

export type ModalidadDdjj = 'propia' | 'asistida'

/** Fila del panel admin de agentes: ficha + si su usuario puede entrar (null = sin usuario). */
export interface AgenteResumen extends FichaAgente {
  usuario_activo: boolean | null
}

/** Licencia tal como la ve el agente en "Mis licencias" (sin observaciones internas). */
export interface LicenciaAgente {
  id_licencia: string
  articulo_codigo: string
  fecha_inicio: string
  fecha_fin: string
  dias: string
  tiene_constancia: boolean
}

/** Fila completa de la hoja Licencias (solo admin). */
export interface Licencia {
  id_licencia: string
  id_agente: string
  articulo_codigo: string
  fecha_inicio: string
  fecha_fin: string
  dias: string
  observaciones: string
  constancia_file_id: string
  constancia_mime: string
  snap_dependencia_id: string
  snap_dependencia_n1: string
  snap_situacion_revista: string
  snap_categoria: string
  estado: 'vigente' | 'anulada'
  motivo_anulacion: string
  cargado_por: string
  fecha_carga: string
  modificado_por: string
  fecha_modificacion: string
}

/** Datos del agente que muestra la tarjeta del formulario de licencias (§6.1). */
export interface AgenteLicencias {
  id_agente: string
  apellido: string
  nombres: string
  dni: string
  cuil: string
  fecha_nac: string
  celular: string
  dependencia_id: string
  situacion_revista: string
  categoria: string
  legajo: string
  estado: string
}

export interface BootstrapLicencias {
  licencias: Licencia[]
  agentes: AgenteLicencias[]
  catalogos: CatalogosFicha
}

/** Pantalla de configuración: incluye inactivos (activo = 'TRUE' | 'FALSE'). */
export interface ConfiguracionRrhh {
  articulos: (Articulo & { orden: string; activo: string })[]
  catalogos: { tipo: string; valor: string; orden: string; activo: string }[]
}
