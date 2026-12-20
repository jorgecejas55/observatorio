// ==============================================================================
// CONFIG.GS — Módulo Municipios del interior (claude/docs/plan-municipios.md, §4)
//
// - Un único proyecto GAS atiende a todos los municipios. Cada municipio tiene su
//   planilla, copiada de "Plantilla Municipio"; el registro guarda los IDs.
// - Todo vive en Script Properties (NUNCA en el repo) y lo carga setupMunicipios().
// - Nada de esto toca las planillas ni los GAS de Capital.
// ==============================================================================

var PROPS = {
  TOKEN: 'MUNICIPIOS_GAS_TOKEN', // mismo valor que MUNICIPIOS_GAS_TOKEN en Next.js
  CARPETA_RAIZ: 'MUNICIPIOS_CARPETA_RAIZ_ID',
  REGISTRO: 'MUNICIPIOS_REGISTRO_ID',
  PLANTILLA: 'MUNICIPIOS_PLANTILLA_ID'
};

var NOMBRES = {
  CARPETA_RAIZ: 'Observatorio — Municipios',
  REGISTRO: 'Registro Municipios',
  PLANTILLA: 'Plantilla Municipio'
};

var LOCALE_PLANILLAS = 'es_AR';
var ESTILO_HEADER = { fondo: '#4285f4', texto: '#ffffff' };

var LOCK_ESPERA_MS = 10000;

// 6 h es el máximo de CacheService y el estándar del proyecto (claude/rules/gas-sheets.md).
var CACHE_TTL_S = 21600;
var CACHE_LIMITE_BYTES = 100000;

var CALENTAMIENTO = { FUNCION: 'calentar', CADA_MINUTOS: 15, HORA_DESDE: 7, HORA_HASTA: 22 };

// ── Planilla "Registro Municipios" (plan §4.2) ────────────────────────────────

var HEADERS_REGISTRO = {
  Municipios: [
    'id', 'slug', 'nombre', 'departamento', 'spreadsheet_id', 'carpeta_id',
    'carpeta_fotos_id', 'logo_file_id', 'color_primario', 'modulos', 'activo',
    'fecha_alta', 'creado_por'
  ],
  UsuariosMunicipales: [
    'email', 'password_hash', 'nombre', 'municipio_id', 'rol', 'activo',
    'intentos_fallidos', 'bloqueado', 'ultimo_acceso', 'creado_por', 'fecha_alta'
  ],
  Auditoria: [
    'timestamp', 'usuario', 'municipio_id', 'accion', 'entidad', 'id_entidad', 'detalle'
  ]
};

// ── Planilla de cada municipio (plan §4.3) ────────────────────────────────────
// Relevamientos, CargasOH e IndicadoresOH repiten los encabezados y el orden de
// Capital (gas/ocupacion/) para reutilizar el mismo cálculo y la misma presentación.

var HEADERS_MUNICIPIO = {
  Alojamientos: [
    'id', 'nombre', 'tipo', 'categoria', 'direccion', 'localidad', 'lat', 'lng',
    'telefono', 'email', 'web', 'capacidad_hab', 'capacidad_plazas', 'accesible',
    'fotos', 'estado', 'observaciones', 'creado_por', 'fecha_alta',
    'actualizado_por', 'fecha_actualizacion'
  ],
  Relevamientos: [
    'ID', 'Tipo', 'Nombre', 'FechaInicio', 'FechaFin', 'Estado', 'FechaCreacion',
    'UsuarioCreador', 'FechaCierre', 'UsuarioCierre', 'OHTotal', 'OHMin', 'OHMax',
    'OHModa', 'CantidadRelevados'
  ],
  CargasOH: [
    'ID', 'RelevamientoID', 'AlojamientoID', 'AlojamientoNombre', 'Tipo', 'Categoria',
    'PorcentajeOH', 'FechaCarga', 'HoraCarga', 'UsuarioCarga', 'CapacidadHab',
    'id_local'
  ],
  IndicadoresOH: [
    'RelevamientoID', 'FechaCalculo', 'OHPonderada', 'OHMediaSimple', 'OHMediana',
    'OHMediaRecortada', 'NRecortados', 'OHMin', 'OHMax', 'OHModa', 'DesvioEstandar',
    'CoefVariacion', 'CantidadRelevados', 'BajaActividadCant', 'BajaActividadPct',
    'UmbralBajaActividad', 'Cobertura', 'HabRelevadas', 'HabOcupadas', 'DatosJSON',
    'Origen', 'TipoPeriodo', 'Nombre', 'FechaInicio', 'FechaFin'
  ],
  // Núcleo fijo (§6.1) con las mismas claves que la encuesta de Capital.
  Encuestas: [
    'id', 'id_local', 'fecha', 'encuestador', 'version_config', 'procedencia',
    'pais_origen', 'provincia_origen', 'departamento_origen', 'motivo_visita',
    'grupo_viaje', 'cantidad_personas', 'tipo_alojamiento', 'cantidad_noches',
    'medio_transporte', 'primera_vez', 'edad', 'sat_estadia_general', 'recomendaria',
    'lugar_captado', 'comentarios'
  ],
  RespuestasExtra: ['id_encuesta', 'pregunta_id', 'valor'],
  PreguntasConfig: [
    'pregunta_id', 'tipo', 'texto', 'opciones', 'obligatoria', 'orden', 'activa',
    'tiene_respuestas', 'creada_por', 'fecha'
  ],
  Auditoria: ['timestamp', 'usuario', 'accion', 'entidad', 'id_entidad', 'detalle']
};

// Todo se guarda como TEXTO salvo estas columnas: son las que conviene poder sumar
// y promediar en la planilla para verificar los indicadores a mano.
var COLUMNAS_NUMERICAS = {
  Alojamientos: ['capacidad_hab', 'capacidad_plazas'],
  Relevamientos: ['OHTotal', 'OHMin', 'OHMax', 'OHModa', 'CantidadRelevados'],
  CargasOH: ['PorcentajeOH', 'CapacidadHab'],
  IndicadoresOH: [
    'OHPonderada', 'OHMediaSimple', 'OHMediana', 'OHMediaRecortada', 'NRecortados',
    'OHMin', 'OHMax', 'OHModa', 'DesvioEstandar', 'CoefVariacion', 'CantidadRelevados',
    'BajaActividadCant', 'BajaActividadPct', 'UmbralBajaActividad', 'Cobertura',
    'HabRelevadas', 'HabOcupadas'
  ],
  Encuestas: ['cantidad_personas', 'cantidad_noches', 'edad', 'sat_estadia_general']
};

var FORMATO_TEXTO = '@';
var FORMATO_NUMERO = '0.######';

// ── Acceso a propiedades ──────────────────────────────────────────────────────

function getToken() {
  return PropertiesService.getScriptProperties().getProperty(PROPS.TOKEN);
}

/** ID guardado por setupMunicipios(); sin él, el módulo todavía no está instalado. */
function getIdConfigurado(propiedad) {
  var id = PropertiesService.getScriptProperties().getProperty(propiedad);
  if (!id) throw new Error('modulo_no_configurado: ejecutar setupMunicipios()');
  return id;
}
