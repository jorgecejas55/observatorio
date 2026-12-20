// ==============================================================================
// UTILS.GS — Planillas, lectura y escritura en bloque, lock y caché (plan §4.8)
// Prohibido getValue/setValue en loops: cada hoja se lee una vez y se escribe
// con setValues en bloque.
// ==============================================================================

var _planillas = {};

/** Abre cada planilla una sola vez por ejecución. */
function abrirPlanilla(id) {
  if (!_planillas[id]) _planillas[id] = SpreadsheetApp.openById(id);
  return _planillas[id];
}

function getRegistro() {
  return abrirPlanilla(getIdConfigurado(PROPS.REGISTRO));
}

function getHoja(ss, nombre) {
  var sheet = ss.getSheetByName(nombre);
  if (!sheet) throw new Error('hoja_no_encontrada: ' + nombre);
  return sheet;
}

// ── Lectura ───────────────────────────────────────────────────────────────────

/**
 * Lee toda la hoja con un único getValues().
 * Cada fila es { header: texto } más `_fila`, su número en la hoja (1-based).
 */
function leerHoja(ss, nombre) {
  var valores = getHoja(ss, nombre).getDataRange().getValues();
  var headers = valores[0].map(String);
  return valores.slice(1).map(function (valoresFila, i) {
    var fila = { _fila: i + 2 };
    headers.forEach(function (h, c) { fila[h] = aTexto(valoresFila[c]); });
    return fila;
  });
}

/** Una celda vacía queda '' (sin dato) y un 0 queda '0': "sin datos ≠ 0 %". */
function aTexto(valor) {
  if (valor === null || valor === undefined) return '';
  if (valor instanceof Date) {
    return Utilities.formatDate(valor, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return String(valor);
}

// ── Escritura ─────────────────────────────────────────────────────────────────

/** Toda escritura pasa por acá. No anidar: el finally interno soltaría el lock. */
function conLock(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(LOCK_ESPERA_MS);
  try {
    return fn();
  } finally {
    // Sin flush, otra ejecución podría tomar el lock y leer la hoja desactualizada.
    SpreadsheetApp.flush();
    lock.releaseLock();
  }
}

function esNumerica(nombreHoja, header) {
  return (COLUMNAS_NUMERICAS[nombreHoja] || []).indexOf(header) >= 0;
}

function getFormatos(nombreHoja, headers) {
  return headers.map(function (h) {
    return esNumerica(nombreHoja, h) ? FORMATO_NUMERO : FORMATO_TEXTO;
  });
}

function aCelda(nombreHoja, header, valor) {
  if (valor === null || valor === undefined || valor === '') return '';
  if (!esNumerica(nombreHoja, header)) return String(valor);
  var numero = Number(valor);
  if (!isFinite(numero)) throw new Error('numero_invalido: ' + nombreHoja + '.' + header);
  return numero;
}

/** Agrega objetos al final de la hoja en un solo bloque. Llamar dentro de conLock. */
function agregarFilas(ss, nombreHoja, headers, objetos) {
  if (!objetos.length) return;
  var sheet = getHoja(ss, nombreHoja);
  var filaInicio = sheet.getLastRow() + 1;
  var faltantes = filaInicio + objetos.length - 1 - sheet.getMaxRows();
  if (faltantes > 0) sheet.insertRowsAfter(sheet.getMaxRows(), faltantes);

  escribirFilas(sheet, filaInicio, headers, objetos);
}

/** Reescribe una fila leída con leerHoja. Devuelve la fila actualizada. Dentro de conLock. */
function actualizarFila(ss, nombreHoja, headers, fila, cambios) {
  var nueva = Object.assign({}, fila, cambios);
  escribirFilas(getHoja(ss, nombreHoja), fila._fila, headers, [nueva]);
  return nueva;
}

function escribirFilas(sheet, filaInicio, headers, objetos) {
  var nombreHoja = sheet.getName();
  var formatos = getFormatos(nombreHoja, headers);
  var rango = sheet.getRange(filaInicio, 1, objetos.length, headers.length);
  // El formato va antes que los valores para que Sheets no convierta nada.
  rango.setNumberFormats(objetos.map(function () { return formatos; }));
  rango.setValues(objetos.map(function (objeto) {
    return headers.map(function (h) { return aCelda(nombreHoja, h, objeto[h]); });
  }));
}

function esVerdadero(valor) {
  return String(valor).toUpperCase() === 'TRUE';
}

/** Timestamp ISO 8601 con offset de Argentina. */
function ahoraIso() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ssXXX");
}

// ── Caché ─────────────────────────────────────────────────────────────────────

/** Clave con prefijo de municipio: nunca se comparten datos entre municipios. */
function claveMunicipio(municipioId, nombre) {
  if (!municipioId) throw new Error('municipio_requerido');
  return 'mun:' + municipioId + ':' + nombre;
}

function cacheLeer(clave) {
  var crudo = CacheService.getScriptCache().get(clave);
  return crudo ? JSON.parse(crudo) : null;
}

function cacheGuardar(clave, datos) {
  var json = JSON.stringify(datos);
  // El límite es en bytes: con tildes y eñes, pesa más que json.length.
  var bytes = Utilities.newBlob(json).getBytes().length;
  if (bytes > CACHE_LIMITE_BYTES) {
    console.warn('cache: "' + clave + '" pesa ' + bytes + ' bytes, no se guarda');
    return;
  }
  CacheService.getScriptCache().put(clave, json, CACHE_TTL_S);
}

function cacheInvalidar(claves) {
  CacheService.getScriptCache().removeAll(claves);
}

// ── Auditoría del registro ────────────────────────────────────────────────────

/** evento: { usuario, municipio_id, accion, entidad, id_entidad, detalle }. Dentro de conLock. */
function auditarRegistro(evento) {
  agregarFilas(getRegistro(), 'Auditoria', HEADERS_REGISTRO.Auditoria, [{
    timestamp: ahoraIso(),
    usuario: evento.usuario,
    municipio_id: evento.municipio_id,
    accion: evento.accion,
    entidad: evento.entidad,
    id_entidad: evento.id_entidad,
    detalle: evento.detalle ? JSON.stringify(evento.detalle) : ''
  }]);
}
