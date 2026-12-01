// ==============================================================================
// UTILS.GS — Lectura en bloque, escritura con lock, texto y caché (plan §9.4)
// Prohibido getValue/setValue en loops: se lee una vez por hoja y se escribe
// con setValues en bloque.
// ==============================================================================

var _spreadsheet = null;

/** Abre la planilla una sola vez por ejecución (memoizada). */
function getSpreadsheet() {
  if (!_spreadsheet) _spreadsheet = SpreadsheetApp.openById(getSpreadsheetId());
  return _spreadsheet;
}

function getSheet(nombre) {
  var sheet = getSpreadsheet().getSheetByName(nombre);
  if (!sheet) throw new Error('hoja_no_encontrada: ' + nombre);
  return sheet;
}

// ── Lectura ───────────────────────────────────────────────────────────────────

/**
 * Lee toda la hoja con un único getValues().
 * Devuelve { headers, filas } donde cada fila es un objeto { header: texto }
 * con `_fila` = número de fila en la hoja (1-based), útil para reescribirla.
 */
function leerHoja(nombre) {
  var valores = getSheet(nombre).getDataRange().getValues();
  var headers = valores[0].map(String);
  var filas = [];
  for (var i = 1; i < valores.length; i++) {
    var obj = { _fila: i + 1 };
    for (var c = 0; c < headers.length; c++) {
      obj[headers[c]] = aTexto(valores[i][c]);
    }
    filas.push(obj);
  }
  return { headers: headers, filas: filas };
}

/** Índice en memoria { valorDeCampo: fila } (último gana si hay repetidos). */
function indexarPor(filas, campo) {
  var indice = {};
  filas.forEach(function (f) {
    if (f[campo] !== '') indice[f[campo]] = f;
  });
  return indice;
}

/** Normaliza lo leído a texto; filas tocadas a mano pueden traer Date o número. */
function aTexto(valor) {
  if (valor === null || valor === undefined) return '';
  if (valor instanceof Date) {
    return Utilities.formatDate(valor, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return String(valor);
}

// ── Escritura ─────────────────────────────────────────────────────────────────

/** Ejecuta fn con el lock del script (toda escritura pasa por acá). */
function conLock(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(LOCK_ESPERA_MS);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

/** Convierte un objeto a fila según los headers (faltantes = ''). */
function objetoAFila(headers, obj) {
  return headers.map(function (h) {
    var v = obj[h];
    return v === null || v === undefined ? '' : String(v);
  });
}

/**
 * Escribe filas como TEXTO en bloque desde filaInicio (1-based).
 * El formato '@' se fija antes de escribir para que Sheets no convierta nada.
 */
function escribirFilasTexto(sheet, filaInicio, filas) {
  if (!filas.length) return;
  var rango = sheet.getRange(filaInicio, 1, filas.length, filas[0].length);
  rango.setNumberFormat('@');
  rango.setValues(filas);
}

/** Agrega filas al final de la hoja, como texto y en un solo bloque. */
function agregarFilas(nombreHoja, objetos) {
  if (!objetos.length) return;
  var sheet = getSheet(nombreHoja);
  var headers = HEADERS[nombreHoja];
  var filas = objetos.map(function (o) { return objetoAFila(headers, o); });
  escribirFilasTexto(sheet, sheet.getLastRow() + 1, filas);
}

/**
 * Reemplaza todas las filas donde `campo === valor` por `objetos` (plan §9.2:
 * familiares y capacitaciones se guardan así). Reescribe el cuerpo de la hoja
 * en un bloque y limpia las filas que sobran al final. Llamar dentro de conLock.
 */
function reemplazarFilasDe(nombreHoja, campo, valor, objetos) {
  var sheet = getSheet(nombreHoja);
  var headers = HEADERS[nombreHoja];
  var actuales = leerHoja(nombreHoja).filas;
  var quedan = actuales
    .filter(function (f) { return f[campo] !== valor; })
    .map(function (f) { return objetoAFila(headers, f); });
  var todas = quedan.concat(objetos.map(function (o) { return objetoAFila(headers, o); }));
  escribirFilasTexto(sheet, 2, todas);
  var sobrantes = actuales.length - todas.length;
  if (sobrantes > 0) {
    sheet.getRange(2 + todas.length, 1, sobrantes, headers.length).clearContent();
  }
}

// ── Identificadores y fechas ──────────────────────────────────────────────────

function nuevoId() {
  return Utilities.getUuid();
}

/** Timestamp ISO 8601 con offset de Argentina (texto, plan §9.2). */
function ahoraIso() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ssXXX");
}

// ── Caché (catálogos y artículos, TTL 6 h) ────────────────────────────────────

function cacheLeer(clave) {
  var crudo = CacheService.getScriptCache().get(clave);
  return crudo ? JSON.parse(crudo) : null;
}

function cacheGuardar(clave, datos) {
  var json = JSON.stringify(datos);
  // Pasado el límite, put() falla en silencio: se loguea para enterarse.
  if (json.length > CACHE_LIMITE_BYTES) {
    Logger.log('cache: "' + clave + '" pesa ' + json.length + ' bytes, no se guarda');
    return;
  }
  CacheService.getScriptCache().put(clave, json, CACHE_TTL_S);
}

function cacheInvalidar(claves) {
  CacheService.getScriptCache().removeAll(claves);
}

// ── Auditoría ─────────────────────────────────────────────────────────────────

/** Registra una acción. detalle se guarda como JSON (campos cambiados, etc.). */
function registrarAuditoria(usuario, accion, entidad, idEntidad, detalle) {
  agregarFilas(SHEETS.AUDITORIA, [{
    timestamp: ahoraIso(),
    usuario: usuario,
    accion: accion,
    entidad: entidad,
    id_entidad: idEntidad,
    detalle: detalle ? JSON.stringify(detalle) : ''
  }]);
}
