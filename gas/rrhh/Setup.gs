// ==============================================================================
// SETUP.GS — Ejecutar a mano desde el editor (ver gas/rrhh/DEPLOY.md)
//
// setupRrhh() es idempotente:
// - Crea la planilla "RRHH-Turismo" en el Drive de quien ejecuta (privada) si
//   todavía no hay RRHH_SPREADSHEET_ID en Script Properties.
// - Crea las hojas que falten con sus headers; no toca hojas existentes.
// - Precarga Dependencias y Articulos solo si están vacías.
// - Genera RRHH_GAS_TOKEN si no existe y lo muestra en el log para copiarlo.
// ==============================================================================

function setupRrhh() {
  asegurarPlanilla();
  var ss = getSpreadsheet();

  Object.keys(HEADERS).forEach(function (nombre) {
    asegurarHoja(ss, nombre, HEADERS[nombre]);
  });
  borrarHojaPorDefecto(ss);

  precargarSiVacia(SHEETS.DEPENDENCIAS, SEED_DEPENDENCIAS);
  precargarSiVacia(SHEETS.ARTICULOS, SEED_ARTICULOS);

  var token = asegurarToken();
  registrarAuditoria('sistema', 'setup', 'planilla', ss.getId(), null);

  Logger.log('✅ Planilla: ' + ss.getUrl());
  // El token completo no se loguea: el registro de ejecución queda guardado.
  Logger.log('🔑 RRHH_GAS_TOKEN configurado (termina en …' + token.slice(-6) + '). Ver Propiedades del script.');
}

function asegurarPlanilla() {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty(PROP_SPREADSHEET_ID)) return;
  var ss = SpreadsheetApp.create(NOMBRE_PLANILLA);
  props.setProperty(PROP_SPREADSHEET_ID, ss.getId());
  Logger.log('Planilla creada: ' + ss.getUrl());
}

function asegurarHoja(ss, nombre, headers) {
  if (ss.getSheetByName(nombre)) {
    Logger.log('⚠️ La hoja "' + nombre + '" ya existe: no se modifica.');
    return;
  }
  var sheet = ss.insertSheet(nombre);
  // Toda la hoja como texto: lo que se cargue a mano tampoco se convierte.
  sheet.getRange(1, 1, sheet.getMaxRows(), headers.length).setNumberFormat('@');
  sheet.getRange(1, 1, 1, headers.length)
    .setValues([headers])
    .setFontWeight('bold')
    .setBackground('#4285f4')
    .setFontColor('#ffffff');
  sheet.setFrozenRows(1);
}

/** La planilla nueva trae "Hoja 1"/"Sheet1" vacía: se elimina si quedó sola de más. */
function borrarHojaPorDefecto(ss) {
  ['Hoja 1', 'Sheet1'].forEach(function (nombre) {
    var hoja = ss.getSheetByName(nombre);
    if (hoja && hoja.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(hoja);
  });
}

function precargarSiVacia(nombre, filas) {
  var sheet = getSheet(nombre);
  if (sheet.getLastRow() > 1) {
    Logger.log('⚠️ "' + nombre + '" ya tiene datos: no se precarga.');
    return;
  }
  escribirFilasTexto(sheet, 2, filas);
}

function asegurarToken() {
  var props = PropertiesService.getScriptProperties();
  var token = props.getProperty(PROP_TOKEN);
  if (token) return token;
  // TOKEN_INICIAL viene de TokenInicial.gs: archivo temporal, fuera de git, que se
  // sube con clasp para no copiar el token a mano y se borra después del setup.
  // Sin él, dos UUID sin guiones = 64 caracteres hex aleatorios.
  token = typeof TOKEN_INICIAL !== 'undefined'
    ? TOKEN_INICIAL
    : (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  props.setProperty(PROP_TOKEN, token);
  return token;
}
