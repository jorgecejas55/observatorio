// ==============================================================================
// CODE.GS — Router del módulo RRHH (plan §9.1 y §9.3)
//
// Protocolo (igual al resto del Observatorio, ver src/lib/gas-client.ts):
//   POST { apiKey: <RRHH_GAS_TOKEN>, path: <acción>, data: <payload> }
// Todo va por POST: los datos personales nunca viajan en la URL.
// Sin token válido → { success: false, status: 401, error: 'no_autorizado' }
// (Apps Script no permite fijar el código HTTP: el 401 va en el cuerpo).
//
// Nunca se devuelve error.toString() al cliente: se loguea y se responde genérico.
// ==============================================================================

// Acciones disponibles. Cada fase agrega las suyas (F1: auth y usuarios, etc.).
// Es una función y no un objeto global: los .gs se cargan en orden y las
// funciones de otros archivos todavía no existen al evaluar este.
function getAcciones() {
  return {
    'ping': function () { return { mensaje: 'pong', hora: ahoraIso() }; },
    'usuarios/credenciales': getCredenciales,
    'usuarios/registrar-login': registrarLogin,
    'usuarios/listar': listarUsuarios,
    'usuarios/crear': crearUsuario,
    'usuarios/reset-password': resetPassword,
    'usuarios/set-activo': setActivo,
    'ficha/bootstrap': bootstrapFicha,
    'ficha/guardar': guardarFicha,
    'ficha/confirmar-capacitaciones': confirmarCapacitaciones,
    'ficha/aviso-visto': marcarAvisoAsistidaVisto,
    'agentes/listar': listarAgentes,
    'agentes/estado': setEstadoAgente,
    'agentes/padron': datosPadron,
    'config/obtener': getConfiguracion,
    'config/articulo': guardarArticulo,
    'config/catalogo': guardarCatalogo,
    'catalogos': getCatalogos,
    'licencias/bootstrap': bootstrapLicencias,
    'licencias/listar': listarLicencias,
    'licencias/crear': crearLicencia,
    'licencias/editar': editarLicencia,
    'licencias/anular': anularLicencia,
    'licencias/subir-constancia': subirConstancia,
    'licencias/constancia': getConstancia,
    'sistema/migrar': migrarEstructura
  };
}

// Errores esperables que se devuelven tal cual (el resto se responde genérico).
var ERRORES_DE_NEGOCIO = [
  'email_duplicado', 'usuario_inexistente', 'agente_inexistente',
  'dni_duplicado', 'dependencia_invalida', 'agrupamiento_invalido', 'estado_invalido',
  'datos_invalidos', 'licencia_inexistente', 'licencia_anulada', 'agente_invalido',
  'articulo_invalido', 'archivo_invalido', 'constancia_inexistente'
];

function doGet() {
  return respuestaJson(noAutorizado());
}

function doPost(e) {
  var cuerpo;
  try {
    cuerpo = JSON.parse(e.postData.contents);
  } catch (err) {
    return respuestaJson({ success: false, status: 400, error: 'json_invalido' });
  }

  if (!tokenValido(cuerpo.apiKey)) return respuestaJson(noAutorizado());

  var accion = getAcciones()[cuerpo.path];
  if (!accion) {
    return respuestaJson({ success: false, status: 404, error: 'accion_desconocida' });
  }

  try {
    return respuestaJson({ success: true, data: accion(cuerpo.data || {}) });
  } catch (err) {
    if (ERRORES_DE_NEGOCIO.indexOf(err.message) >= 0) {
      return respuestaJson({ success: false, status: 409, error: err.message });
    }
    Logger.log('ERROR en ' + cuerpo.path + ': ' + err.toString());
    return respuestaJson({ success: false, status: 500, error: 'error_interno' });
  }
}

function tokenValido(token) {
  var esperado = getToken();
  return !!esperado && token === esperado;
}

function noAutorizado() {
  return { success: false, status: 401, error: 'no_autorizado' };
}

function respuestaJson(datos) {
  return ContentService
    .createTextOutput(JSON.stringify(datos))
    .setMimeType(ContentService.MimeType.JSON);
}
