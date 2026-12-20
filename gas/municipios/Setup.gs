// ==============================================================================
// SETUP.GS — Ejecutar a mano una vez desde el editor (ver gas/municipios/DEPLOY.md)
//
// setupMunicipios() es idempotente: crea lo que falte (carpeta raíz, "Registro
// Municipios", "Plantilla Municipio", token) y no toca lo que ya existe.
// ==============================================================================

function setupMunicipios() {
  conLock(function () {
    var carpeta = asegurarCarpetaRaiz();
    var registro = asegurarPlanilla(PROPS.REGISTRO, NOMBRES.REGISTRO, carpeta);
    asegurarHojas(registro, HEADERS_REGISTRO);
    var plantilla = asegurarPlanilla(PROPS.PLANTILLA, NOMBRES.PLANTILLA, carpeta);
    asegurarHojas(plantilla, HEADERS_MUNICIPIO);
    asegurarToken();
    auditarRegistro({ usuario: 'sistema', accion: 'setup', entidad: 'modulo' });

    console.log('✅ Listo. Carpeta: ' + carpeta.getUrl());
  });
}

function asegurarCarpetaRaiz() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty(PROPS.CARPETA_RAIZ);
  if (id) return DriveApp.getFolderById(id);
  var carpeta = DriveApp.createFolder(NOMBRES.CARPETA_RAIZ);
  props.setProperty(PROPS.CARPETA_RAIZ, carpeta.getId());
  return carpeta;
}

function asegurarPlanilla(propiedad, nombre, carpeta) {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty(propiedad);
  if (!id) {
    id = SpreadsheetApp.create(nombre).getId();
    // Se guarda enseguida: si algo falla después, el reintento no crea otra planilla.
    props.setProperty(propiedad, id);
  }
  DriveApp.getFileById(id).moveTo(carpeta);
  var ss = abrirPlanilla(id);
  ss.setSpreadsheetLocale(LOCALE_PLANILLAS);
  ss.setSpreadsheetTimeZone(Session.getScriptTimeZone());
  return ss;
}

function asegurarHojas(ss, headersPorHoja) {
  Object.keys(headersPorHoja).forEach(function (nombre) {
    if (!ss.getSheetByName(nombre)) crearHoja(ss, nombre, headersPorHoja[nombre]);
  });
  borrarHojaPorDefecto(ss, headersPorHoja);
}

function crearHoja(ss, nombre, headers) {
  var sheet = ss.insertSheet(nombre, ss.getSheets().length);
  getFormatos(nombre, headers).forEach(function (formato, i) {
    sheet.getRange(1, i + 1, sheet.getMaxRows(), 1).setNumberFormat(formato);
  });
  sheet.getRange(1, 1, 1, headers.length)
    .setNumberFormat(FORMATO_TEXTO)
    .setValues([headers])
    .setFontWeight('bold')
    .setBackground(ESTILO_HEADER.fondo)
    .setFontColor(ESTILO_HEADER.texto);
  sheet.setFrozenRows(1);
}

/** La planilla nueva trae una hoja vacía cuyo nombre depende del idioma de la cuenta. */
function borrarHojaPorDefecto(ss, headersPorHoja) {
  ss.getSheets().forEach(function (sheet) {
    if (!headersPorHoja[sheet.getName()] && sheet.getLastRow() === 0) ss.deleteSheet(sheet);
  });
}

/**
 * TOKEN_INICIAL viene de TokenInicial.gs: archivo temporal, fuera de git y nunca
 * publicado en una versión, que se sube con clasp y se borra después del setup.
 */
function asegurarToken() {
  if (getToken()) return;
  if (typeof TOKEN_INICIAL === 'undefined') {
    throw new Error('Falta TokenInicial.gs: subirlo con clasp antes de ejecutar el setup (ver DEPLOY.md)');
  }
  PropertiesService.getScriptProperties().setProperty(PROPS.TOKEN, TOKEN_INICIAL);
}
