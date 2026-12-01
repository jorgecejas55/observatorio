/**
 * Excel del padrón (plan-rrhh.md F3). Se arma en Next con SheetJS (ya es
 * dependencia del proyecto) en vez de la hoja temporal en GAS del plan: mismo
 * resultado, sin escribir en la planilla. Todos los valores van como TEXTO para
 * que Excel no convierta DNI ni CUIL a número (ni les quite ceros).
 */

import * as XLSX from 'xlsx'
import { isoAAr } from './fechas'
import { nombreDependencia } from './agentes'
import type { DatosPadron } from './admin-service'

type Fila = Record<string, string>

function hojaDeTexto(filas: Fila[]): XLSX.WorkSheet {
  const hoja = XLSX.utils.json_to_sheet(filas)
  for (const celda of Object.keys(hoja)) {
    if (!celda.startsWith('!')) hoja[celda].t = 's'
  }
  return hoja
}

export function generarPadronXlsx({ agentes, familiares, capacitaciones, catalogos }: DatosPadron): Buffer {
  const porId = new Map(agentes.map((a) => [a.id_agente, `${a.apellido}, ${a.nombres}`]))
  const deAgente = (id: string) => porId.get(id) ?? ''

  const filasAgentes: Fila[] = agentes.map((a) => ({
    Apellido: a.apellido, Nombres: a.nombres, DNI: a.dni, CUIL: a.cuil,
    'Fecha de nacimiento': isoAAr(a.fecha_nac), 'E-mail': a.email, Celular: a.celular,
    'Domicilio real': a.domicilio_real, 'Domicilio actual': a.domicilio_actual,
    'Emergencia - nombre': a.ref_nombre,
    'Emergencia - vínculo': a.ref_vinculo === 'Otro' ? `Otro (${a.ref_vinculo_otro})` : a.ref_vinculo,
    'Emergencia - celular': a.ref_celular,
    'Nivel de estudios': a.nivel_estudios, Título: a.titulo,
    Dependencia: nombreDependencia(catalogos.dependencias, a.dependencia_id),
    'Situación de revista': a.situacion_revista, Categoría: a.categoria, Legajo: a.legajo,
    Agrupamiento: a.agrupamiento, Estado: a.estado,
    'Última DDJJ': a.ddjj_fecha.slice(0, 10) ? isoAAr(a.ddjj_fecha.slice(0, 10)) : '',
    'Modalidad DDJJ': a.ddjj_modalidad,
  }))
  const filasFamiliares: Fila[] = familiares.map((f) => ({
    Agente: deAgente(f.id_agente), 'Apellido y nombre': f.apellido_nombre, DNI: f.dni,
    'Fecha de nacimiento': isoAAr(f.fecha_nac), Vínculo: f.vinculo,
  }))
  const filasCapacitaciones: Fila[] = capacitaciones.map((c) => ({
    Agente: deAgente(c.id_agente), Curso: c.nombre, Institución: c.institucion,
    'Fecha de finalización': isoAAr(c.fecha_fin), 'Carga horaria': c.carga_horaria,
  }))

  const libro = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(libro, hojaDeTexto(filasAgentes), 'Agentes')
  XLSX.utils.book_append_sheet(libro, hojaDeTexto(filasFamiliares), 'Grupo familiar')
  XLSX.utils.book_append_sheet(libro, hojaDeTexto(filasCapacitaciones), 'Capacitaciones')
  return XLSX.write(libro, { type: 'buffer', bookType: 'xlsx' }) as Buffer
}
