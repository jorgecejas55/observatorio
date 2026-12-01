// ==============================================================================
// DRIVE.GS — Constancias de licencias (plan-rrhh.md §7)
//
// DIFERENCIA OBLIGATORIA CON EVENTOS (privacidad): pueden ser certificados médicos.
//   - Carpeta PRIVADA "RRHH-Constancias" (nunca se comparte por enlace).
//   - Nombre: {idLicencia}_{yyyyMMdd}.{ext}, sin nombre ni DNI del agente.
//   - Solo se leen a través de Next (/api/rrhh/constancias/[id]), que verifica la sesión.
//
// ⚠️ Usar DriveApp agrega un permiso nuevo: después del primer deploy con este
// archivo, Jorge ejecuta autorizarDrive() una vez desde el editor.
// ==============================================================================

var PROP_CARPETA_CONSTANCIAS = 'RRHH_CARPETA_CONSTANCIAS_ID';
var NOMBRE_CARPETA_CONSTANCIAS = 'RRHH-Constancias';
var EXTENSIONES = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
var MAX_BYTES_CONSTANCIA = 5 * 1024 * 1024;

/** Ejecutar UNA vez desde el editor para otorgar el permiso de Drive y crear la carpeta. */
function autorizarDrive() {
  Logger.log('Carpeta de constancias: ' + getCarpetaConstancias().getName() + ' (privada)');
}

function getCarpetaConstancias() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty(PROP_CARPETA_CONSTANCIAS);
  if (id) return DriveApp.getFolderById(id);
  var carpeta = DriveApp.createFolder(NOMBRE_CARPETA_CONSTANCIAS);
  carpeta.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  props.setProperty(PROP_CARPETA_CONSTANCIAS, carpeta.getId());
  return carpeta;
}

/** data: { idLicencia, base64, mime, actor }. Reemplaza la constancia anterior (va a la papelera). */
function subirConstancia(data) {
  var extension = EXTENSIONES[data.mime];
  if (!extension) throw new Error('archivo_invalido');
  var bytes = Utilities.base64Decode(data.base64);
  if (bytes.length > MAX_BYTES_CONSTANCIA) throw new Error('archivo_invalido');

  return conLock(function () {
    var licencia = exigirLicenciaVigente(data.idLicencia);
    var fecha = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd');
    var nombre = licencia.id_licencia + '_' + fecha + '.' + extension;
    var archivo = getCarpetaConstancias().createFile(Utilities.newBlob(bytes, data.mime, nombre));
    if (licencia.constancia_file_id) moverAPapelera(licencia.constancia_file_id);
    actualizarFila(SHEETS.LICENCIAS, licencia, {
      constancia_file_id: archivo.getId(), constancia_mime: data.mime,
      modificado_por: data.actor, fecha_modificacion: ahoraIso()
    });
    registrarAuditoria(data.actor, 'subir_constancia', 'licencia', licencia.id_licencia, { mime: data.mime });
    return { constancia_file_id: archivo.getId(), constancia_mime: data.mime };
  });
}

function moverAPapelera(fileId) {
  try {
    DriveApp.getFileById(fileId).setTrashed(true);
  } catch (err) {
    Logger.log('No se pudo mover a la papelera la constancia ' + fileId + ': ' + err);
  }
}

/** Dueño + archivo en base64. Next decide si la sesión puede verla. data: { idLicencia } */
function getConstancia(data) {
  var licencia = buscarLicencia(leerHoja(SHEETS.LICENCIAS).filas, data.idLicencia);
  if (!licencia || !licencia.constancia_file_id) throw new Error('constancia_inexistente');
  var blob = DriveApp.getFileById(licencia.constancia_file_id).getBlob();
  return {
    id_agente: licencia.id_agente,
    mime: licencia.constancia_mime || blob.getContentType(),
    base64: Utilities.base64Encode(blob.getBytes())
  };
}
