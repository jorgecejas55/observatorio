/**
 * Descarga conjunta de visitas de un museo: un solo Excel con las ocasionales y
 * las institucionales en hojas separadas, más un resumen con los totales.
 */

import * as XLSX from 'xlsx'

export interface VisitaOcasional {
  id?: string
  Fecha: string
  'Procedencia '?: string
  'Lugar de procedencia '?: string
  'Total de personas': number
  motivo_visita?: string
  canal_difusion?: string
}

export interface VisitaInstitucional {
  id?: string
  fecha_visita: string
  procedencia_institucion: string
  tipo_institucion: string
  subtipo_institucion: string
  nombre_institucion: string
  cantidad_asistentes: number
}

export interface DatosDescarga {
  museo: string
  periodo: string
  ocasionales: VisitaOcasional[]
  institucionales: VisitaInstitucional[]
}

const COLUMNAS_OCASIONALES = ['Fecha', 'Procedencia', 'Lugar de Procedencia', 'Total Personas', 'Motivo Visita', 'Canal Difusión']
const COLUMNAS_INSTITUCIONALES = ['Fecha Visita', 'Procedencia Institución', 'Tipo Institución', 'Subtipo Institución', 'Nombre Institución', 'Cantidad Asistentes']

const formatearFecha = (iso: string) => iso.split('-').reverse().join('/')

export function describirPeriodo(ano: string, desde: string, hasta: string): string {
  const partes: string[] = []
  if (ano !== 'todos') partes.push(`Año ${ano}`)
  if (desde) partes.push(`desde ${formatearFecha(desde)}`)
  if (hasta) partes.push(`hasta ${formatearFecha(hasta)}`)
  return partes.join(', ') || 'Todos los registros'
}

function filasResumen({ museo, periodo, ocasionales, institucionales }: DatosDescarga) {
  const personasOcasionales = ocasionales.reduce((suma, v) => suma + (Number(v['Total de personas']) || 0), 0)
  const personasInstitucionales = institucionales.reduce((suma, v) => suma + (Number(v.cantidad_asistentes) || 0), 0)
  return [
    ['Museo', museo],
    ['Período', periodo],
    [],
    ['Tipo de visita', 'Registros', 'Personas'],
    ['Ocasionales', ocasionales.length, personasOcasionales],
    ['Institucionales', institucionales.length, personasInstitucionales],
    ['Total', ocasionales.length + institucionales.length, personasOcasionales + personasInstitucionales],
  ]
}

function filasOcasionales(visitas: VisitaOcasional[]) {
  return visitas.map(v => [
    v.Fecha || '',
    String(v['Procedencia '] ?? '').trim(),
    String(v['Lugar de procedencia '] ?? '').trim(),
    v['Total de personas'] || 0,
    v.motivo_visita || '',
    v.canal_difusion || '',
  ])
}

function filasInstitucionales(visitas: VisitaInstitucional[]) {
  return visitas.map(v => [
    v.fecha_visita || '',
    v.procedencia_institucion || '',
    v.tipo_institucion || '',
    v.subtipo_institucion || '',
    v.nombre_institucion || '',
    v.cantidad_asistentes || 0,
  ])
}

function crearHoja(filas: unknown[][], anchos: number[]) {
  const hoja = XLSX.utils.aoa_to_sheet(filas)
  hoja['!cols'] = anchos.map(wch => ({ wch }))
  return hoja
}

export function armarLibroVisitas(datos: DatosDescarga): XLSX.WorkBook {
  const libro = XLSX.utils.book_new()
  const ocasionales = [COLUMNAS_OCASIONALES, ...filasOcasionales(datos.ocasionales)]
  const institucionales = [COLUMNAS_INSTITUCIONALES, ...filasInstitucionales(datos.institucionales)]

  XLSX.utils.book_append_sheet(libro, crearHoja(filasResumen(datos), [18, 34, 12]), 'Resumen')
  XLSX.utils.book_append_sheet(libro, crearHoja(ocasionales, [12, 15, 25, 14, 20, 30]), 'Ocasionales')
  XLSX.utils.book_append_sheet(libro, crearHoja(institucionales, [12, 22, 25, 25, 35, 18]), 'Institucionales')
  return libro
}
