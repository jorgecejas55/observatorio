// ==============================================================================
// SISTEMA.GS — Verificación de la instalación y trigger de calentamiento (§4.8)
// ==============================================================================

/** Hojas y encabezados reales, para verificar la instalación sin abrir el Drive. */
function getEstadoSistema() {
  return {
    registro: describirPlanilla(getRegistro(), HEADERS_REGISTRO),
    plantilla: describirPlanilla(abrirPlanilla(getIdConfigurado(PROPS.PLANTILLA)), HEADERS_MUNICIPIO),
    calentamiento: getTriggersCalentamiento().length > 0
  };
}

function describirPlanilla(ss, headersPorHoja) {
  return ss.getSheets().map(function (sheet) {
    var esperados = headersPorHoja[sheet.getName()];
    var actuales = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0].map(String);
    return {
      hoja: sheet.getName(),
      columnas: actuales.length,
      headersOk: !!esperados && actuales.join('|') === esperados.join('|')
    };
  });
}

/** data: { activo }. Aparte del setup, para poder medir tiempos con y sin trigger. */
function configurarCalentamiento(data) {
  return conLock(function () {
    getTriggersCalentamiento().forEach(function (t) { ScriptApp.deleteTrigger(t); });
    if (data.activo === true) {
      ScriptApp.newTrigger(CALENTAMIENTO.FUNCION)
        .timeBased()
        .everyMinutes(CALENTAMIENTO.CADA_MINUTOS)
        .create();
    }
    return { activo: data.activo === true };
  });
}

function getTriggersCalentamiento() {
  return ScriptApp.getProjectTriggers().filter(function (t) {
    return t.getHandlerFunction() === CALENTAMIENTO.FUNCION;
  });
}

/** La ejecuta el trigger. Fuera del horario de carga no hace nada, para cuidar la cuota. */
function calentar() {
  var hora = Number(Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'H'));
  if (hora < CALENTAMIENTO.HORA_DESDE || hora >= CALENTAMIENTO.HORA_HASTA) return;
  getRegistro().getSheets();
}
