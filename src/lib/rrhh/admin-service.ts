/**
 * Servicio server-side del panel admin RRHH (F3–F5): agentes, configuración,
 * licencias y constancias. Todo pasa por el GAS; sin caché en Next.
 */

import { llamarRrhh } from './gasClient'
import type { LicenciaValida } from './licencia-schema'
import type {
  AgenteResumen,
  BootstrapLicencias,
  Capacitacion,
  CatalogosFicha,
  ConfiguracionRrhh,
  Familiar,
  Licencia,
} from './tipos'

// ── Agentes ───────────────────────────────────────────────────────────────────

export function listarAgentes(): Promise<AgenteResumen[]> {
  return llamarRrhh<AgenteResumen[]>('agentes/listar')
}

export function obtenerCatalogos(): Promise<CatalogosFicha> {
  return llamarRrhh<CatalogosFicha>('catalogos')
}

export function cambiarEstadoFicha(idAgente: string, estado: 'activo' | 'baja', actor: string) {
  return llamarRrhh('agentes/estado', { idAgente, estado, actor })
}

export interface DatosPadron {
  agentes: AgenteResumen[]
  familiares: (Familiar & { id_agente: string })[]
  capacitaciones: (Capacitacion & { id_agente: string })[]
  catalogos: CatalogosFicha
}

export function obtenerDatosPadron(actor: string): Promise<DatosPadron> {
  return llamarRrhh<DatosPadron>('agentes/padron', { actor })
}

// ── Configuración ─────────────────────────────────────────────────────────────

export function obtenerConfiguracion(): Promise<ConfiguracionRrhh> {
  return llamarRrhh<ConfiguracionRrhh>('config/obtener')
}

export function guardarArticulo(articulo: Record<string, unknown>, actor: string) {
  return llamarRrhh('config/articulo', { ...articulo, actor })
}

export function guardarCatalogo(item: Record<string, unknown>, actor: string) {
  return llamarRrhh('config/catalogo', { ...item, actor })
}

// ── Licencias ─────────────────────────────────────────────────────────────────

export function obtenerBootstrapLicencias(): Promise<BootstrapLicencias> {
  return llamarRrhh<BootstrapLicencias>('licencias/bootstrap')
}

export function crearLicencia(licencia: LicenciaValida, actor: string): Promise<Licencia> {
  return llamarRrhh<Licencia>('licencias/crear', { licencia, actor })
}

export function editarLicencia(idLicencia: string, licencia: LicenciaValida, actor: string): Promise<Licencia> {
  return llamarRrhh<Licencia>('licencias/editar', { idLicencia, licencia, actor })
}

export function anularLicencia(idLicencia: string, motivo: string, actor: string) {
  return llamarRrhh('licencias/anular', { idLicencia, motivo, actor })
}

export function subirConstancia(idLicencia: string, archivo: { base64: string; mime: string }, actor: string) {
  return llamarRrhh<{ constancia_file_id: string; constancia_mime: string }>(
    'licencias/subir-constancia', { idLicencia, ...archivo, actor },
  )
}

export interface Constancia {
  id_agente: string
  mime: string
  base64: string
}

export function obtenerConstancia(idLicencia: string): Promise<Constancia> {
  return llamarRrhh<Constancia>('licencias/constancia', { idLicencia })
}
