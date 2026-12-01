/**
 * Textos de la Declaración Jurada (plan-rrhh.md §5). Pendiente P4: validar la
 * redacción con la Secretaría. Si el texto cambia, subir también
 * DDJJ_VERSION_VIGENTE en gas/rrhh/Ficha.gs para que cada guardado registre
 * qué versión aceptó el agente.
 */

export const DDJJ_VERSION = 'v1'

export const LEYENDA_DDJJ = 'Los datos consignados en este formulario revisten carácter de Declaración Jurada.'

export const TEXTO_DDJJ_PROPIA =
  'Declaro bajo juramento que los datos consignados son correctos y completos, y me comprometo a ' +
  'informar cualquier modificación. Tomo conocimiento de que la información es requerida por la ' +
  'Secretaría de Turismo y Desarrollo Económico en el marco de mis obligaciones como agente.'

// §5.1: en la carga asistida el admin tilda este texto en lugar del del agente.
export const TEXTO_DDJJ_ASISTIDA =
  'Declaro que los datos fueron cargados con la asistencia y conformidad del agente, a partir de la ' +
  'información y documentación que él/ella proporcionó.'
