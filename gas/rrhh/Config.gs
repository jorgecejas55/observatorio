// ==============================================================================
// CONFIG.GS — Módulo RRHH de la Secretaría de Turismo y Desarrollo Económico
// Ver claude/docs/plan-rrhh.md (§9).
//
// - Planilla y proyecto propios, separados del resto del Observatorio.
// - Token y ID de planilla en Script Properties (NUNCA en el repo):
//     RRHH_GAS_TOKEN        → mismo valor que RRHH_GAS_TOKEN en Next.js
//     RRHH_SPREADSHEET_ID   → lo guarda setupRrhh() al crear la planilla
// - Los headers son snake_case y coinciden char a char con las claves que usa
//   Next.js: la fila 1 la crea setupRrhh(), no a mano.
// ==============================================================================

var PROP_TOKEN = 'RRHH_GAS_TOKEN';
var PROP_SPREADSHEET_ID = 'RRHH_SPREADSHEET_ID';
var NOMBRE_PLANILLA = 'RRHH-Turismo';

// Espera máxima del lock de escritura (plan §9.4).
var LOCK_ESPERA_MS = 10000;

// CacheService: 6 h es el máximo y el estándar del proyecto (claude/rules/gas-sheets.md).
var CACHE_TTL_S = 21600;
var CACHE_LIMITE_BYTES = 100000;

var SHEETS = {
  USUARIOS: 'Usuarios',
  AGENTES: 'Agentes',
  GRUPO_FAMILIAR: 'GrupoFamiliar',
  CAPACITACIONES: 'Capacitaciones',
  LICENCIAS: 'Licencias',
  ARTICULOS: 'Articulos',
  DEPENDENCIAS: 'Dependencias',
  CATALOGOS: 'Catalogos',
  AUDITORIA: 'Auditoria'
};

// Todas las columnas se guardan como TEXTO ('@'): DNI, CUIL, celulares, legajo
// y fechas no pierden ceros ni se convierten a Date. Next.js tipa al leer.
var HEADERS = {};

// Solo agentes: los admins RRHH viven en OBS_Admin (plan §9.5 bis).
HEADERS[SHEETS.USUARIOS] = [
  'email', 'password_hash', 'id_agente', 'activo', 'intentos_fallidos',
  'bloqueado', 'ultimo_acceso', 'creado_por', 'fecha_alta'
];

HEADERS[SHEETS.AGENTES] = [
  'id_agente', 'email', 'apellido', 'nombres', 'dni', 'cuil', 'fecha_nac',
  'domicilio_real', 'domicilio_actual', 'celular', 'ref_nombre', 'ref_vinculo',
  'ref_vinculo_otro', 'ref_celular', 'nivel_estudios', 'titulo', 'dependencia_id',
  'situacion_revista', 'categoria', 'legajo', 'agrupamiento',
  'fecha_revision_capacitaciones', 'ddjj_fecha', 'ddjj_version', 'ddjj_modalidad',
  'ddjj_usuario', 'aviso_asistida_visto', 'estado', 'fecha_alta', 'fecha_actualizacion',
  // 18/11/2026: agregada por Migraciones.gs (sistema/migrar), siempre al final.
  'fecha_primera_carga'
];

HEADERS[SHEETS.GRUPO_FAMILIAR] = [
  'id', 'id_agente', 'apellido_nombre', 'dni', 'fecha_nac', 'vinculo'
];

HEADERS[SHEETS.CAPACITACIONES] = [
  'id', 'id_agente', 'nombre', 'institucion', 'fecha_fin', 'carga_horaria'
];

HEADERS[SHEETS.LICENCIAS] = [
  'id_licencia', 'id_agente', 'articulo_codigo', 'fecha_inicio', 'fecha_fin', 'dias',
  'observaciones', 'constancia_file_id', 'constancia_mime', 'snap_dependencia_id',
  'snap_dependencia_n1', 'snap_situacion_revista', 'snap_categoria', 'estado',
  'motivo_anulacion', 'cargado_por', 'fecha_carga', 'modificado_por', 'fecha_modificacion'
];

HEADERS[SHEETS.ARTICULOS] = ['codigo', 'etiqueta', 'descripcion', 'tipo', 'orden', 'activo'];

HEADERS[SHEETS.DEPENDENCIAS] = ['id', 'nombre', 'padre_id', 'nivel', 'orden', 'activo'];

HEADERS[SHEETS.CATALOGOS] = ['tipo', 'valor', 'orden', 'activo'];

HEADERS[SHEETS.AUDITORIA] = ['timestamp', 'usuario', 'accion', 'entidad', 'id_entidad', 'detalle'];

// ── Precargas (plan, Anexos A y B) ────────────────────────────────────────────
// Orden de columnas = HEADERS de cada hoja.

var SEED_DEPENDENCIAS = [
  ['SEC', 'Secretaría de Turismo y Desarrollo Económico', '', '0', '1', 'TRUE'],
  ['ADM-GRAL', 'Administración General', 'SEC', '1', '2', 'TRUE'],
  ['OBS', 'Observatorio de Turismo Municipal', 'SEC', '1', '3', 'TRUE'],
  ['DGT', 'Dirección General de Turismo', 'SEC', '1', '4', 'TRUE'],
  ['DGT-PROM', 'Administración de Promoción Turística', 'DGT', '2', '5', 'TRUE'],
  ['DGT-PROD', 'Administración de Desarrollo de Producto Turístico', 'DGT', '2', '6', 'TRUE'],
  ['DGDE', 'Dirección General de Desarrollo Económico', 'SEC', '1', '7', 'TRUE'],
  ['DGDE-CADE', 'Administración de Centro de Asistencia y Desarrollo Empresario', 'DGDE', '2', '8', 'TRUE'],
  ['DGDE-EMP', 'Administración de Oficina de Empleo', 'DGDE', '2', '9', 'TRUE']
];

// Arts. 94 y 97 comparten denominación: se cargan tal como los informó la Secretaría (D13).
var SEED_ARTICULOS = [
  ['77', 'Art. 77', 'Licencia ordinaria por descanso anual', 'licencia'],
  ['77-bis', 'Art. 77 bis', 'Licencia por receso invernal', 'licencia'],
  ['78', 'Art. 78', 'Licencia por accidente o enfermedad profesional', 'licencia'],
  ['79', 'Art. 79', 'Licencia por razones de salud', 'licencia'],
  ['80', 'Art. 80', 'Licencia por maternidad', 'licencia'],
  ['80-bis', 'Art. 80 bis', 'Licencia por diagnóstico y tratamiento por fertilidad', 'licencia'],
  ['81', 'Art. 81', 'Licencia por adopción', 'licencia'],
  ['82', 'Art. 82', 'Licencia por matrimonio', 'licencia'],
  ['83', 'Art. 83', 'Licencia por matrimonio de hijos', 'licencia'],
  ['84', 'Art. 84', 'Licencia por nacimiento de hijos', 'licencia'],
  ['85', 'Art. 85', 'Licencia por fallecimiento de familiar', 'licencia'],
  ['86', 'Art. 86', 'Licencia por enfermedad o accidente de familiar a cargo', 'licencia'],
  ['88', 'Art. 88', 'Licencia por capacitación', 'licencia'],
  ['89', 'Art. 89', 'Licencia por examen', 'licencia'],
  ['90', 'Art. 90', 'Licencia por estudio', 'licencia'],
  ['91', 'Art. 91', 'Licencia deportiva no rentada', 'licencia'],
  ['94', 'Art. 94', 'Licencia por razones particulares', 'licencia'],
  ['95', 'Art. 95', 'Licencia por donación de sangre', 'licencia'],
  ['96', 'Art. 96', 'Licencia por caso fortuito', 'licencia'],
  ['97', 'Art. 97', 'Licencia por razones particulares', 'licencia'],
  ['98-c', 'Art. 98 inc. c', 'Licencia por cumpleaños', 'franquicia']
].map(function (a, i) { return a.concat([String(i + 1), 'TRUE']); });

// ── Acceso a propiedades ──────────────────────────────────────────────────────

function getToken() {
  return PropertiesService.getScriptProperties().getProperty(PROP_TOKEN);
}

function getSpreadsheetId() {
  var id = PropertiesService.getScriptProperties().getProperty(PROP_SPREADSHEET_ID);
  if (!id) throw new Error('planilla_no_configurada: ejecutar setupRrhh()');
  return id;
}
