// ==============================================================================
// DRIVE.GS — Carpetas y archivos de cada municipio (plan §4.1)
// Todo queda privado en el Drive de Jorge: nada se comparte por enlace (D2).
// ==============================================================================

var CARPETAS_MUNICIPIO = { MARCA: 'Marca', FOTOS: 'Fotos', ALOJAMIENTOS: 'alojamientos' };
var EXTENSIONES_IMAGEN = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
var MAX_BYTES_LOGO = 2 * 1024 * 1024;

/** Busca por nombre antes de crear, para que reintentar un alta no duplique nada. */
function asegurarSubcarpeta(padre, nombre) {
  var existentes = padre.getFoldersByName(nombre);
  return existentes.hasNext() ? existentes.next() : padre.createFolder(nombre);
}

function prepararDriveMunicipio(slug, nombre) {
  var raiz = DriveApp.getFolderById(getIdConfigurado(PROPS.CARPETA_RAIZ));
  var carpeta = asegurarSubcarpeta(raiz, slug);
  asegurarSubcarpeta(carpeta, CARPETAS_MUNICIPIO.MARCA);
  var fotos = asegurarSubcarpeta(
    asegurarSubcarpeta(carpeta, CARPETAS_MUNICIPIO.FOTOS), CARPETAS_MUNICIPIO.ALOJAMIENTOS
  );
  return {
    carpetaId: carpeta.getId(),
    carpetaFotosId: fotos.getId(),
    spreadsheetId: asegurarPlanillaMunicipio(carpeta, nombre).getId()
  };
}

function asegurarPlanillaMunicipio(carpeta, nombre) {
  var existentes = carpeta.getFilesByType(MimeType.GOOGLE_SHEETS);
  if (existentes.hasNext()) return existentes.next();
  return DriveApp.getFileById(getIdConfigurado(PROPS.PLANTILLA))
    .makeCopy(nombre + ' — Observatorio', carpeta);
}

function moverAPapelera(fileId) {
  try {
    DriveApp.getFileById(fileId).setTrashed(true);
  } catch (err) {
    // El reemplazo ya quedó guardado: un archivo viejo de más no justifica fallar.
    console.warn('No se pudo mover a la papelera ' + fileId + ': ' + err);
  }
}
