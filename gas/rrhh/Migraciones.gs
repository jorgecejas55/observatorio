// ==============================================================================
// MIGRACIONES.GS — Cambios de estructura coordinados con Jorge
//
// Acción `sistema/migrar` (idempotente): agrega al FINAL de cada hoja las
// columnas de HEADERS que todavía no tiene y completa los datos derivados.
// Nunca reordena ni borra columnas existentes.
//
// Historial:
//   18/11/2026 — Agentes.fecha_primera_carga (primer guardado de la ficha),
//                completada desde Auditoria (primer guardar_ficha).
// ==============================================================================

var ESTILO_HEADER = { fondo: '#4285f4', texto: '#ffffff' };

/** Agrega las columnas faltantes al final de la hoja. Devuelve sus nombres. */
function asegurarColumnas(nombreHoja) {
  var sheet = getSheet(nombreHoja);
  var actuales = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
  var faltan = HEADERS[nombreHoja].filter(function (h) { return actuales.indexOf(h) < 0; });
  if (!faltan.length) return [];

  var desde = actuales.length + 1;
  var columnasExtra = desde - 1 + faltan.length - sheet.getMaxColumns();
  if (columnasExtra > 0) sheet.insertColumnsAfter(sheet.getMaxColumns(), columnasExtra);

  sheet.getRange(1, desde, sheet.getMaxRows(), faltan.length).setNumberFormat('@');
  sheet.getRange(1, desde, 1, faltan.length)
    .setValues([faltan])
    .setFontWeight('bold')
    .setBackground(ESTILO_HEADER.fondo)
    .setFontColor(ESTILO_HEADER.texto);
  return faltan;
}

/** Fichas ya guardadas sin fecha de primera carga: se toma el primer guardar_ficha de Auditoria. */
function completarPrimeraCarga() {
  var primera = {};
  leerHoja(SHEETS.AUDITORIA).filas.forEach(function (a) {
    if (a.accion === 'guardar_ficha' && !primera[a.id_entidad]) primera[a.id_entidad] = a.timestamp;
  });
  var completadas = 0;
  leerHoja(SHEETS.AGENTES).filas.forEach(function (agente) {
    if (agente.fecha_primera_carga || !agente.ddjj_fecha) return;
    actualizarFila(SHEETS.AGENTES, agente, {
      fecha_primera_carga: primera[agente.id_agente] || agente.ddjj_fecha
    });
    completadas += 1;
  });
  return completadas;
}

function migrarEstructura() {
  return conLock(function () {
    var agregadas = {};
    Object.keys(HEADERS).forEach(function (nombre) {
      var nuevas = asegurarColumnas(nombre);
      if (nuevas.length) agregadas[nombre] = nuevas;
    });
    var resultado = { agregadas: agregadas, fichas_completadas: completarPrimeraCarga() };
    registrarAuditoria('sistema', 'migrar_estructura', 'planilla', '', resultado);
    return resultado;
  });
}
