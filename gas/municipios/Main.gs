// ==============================================================================
// MAIN.GS — Router del módulo Municipios (plan §4.6)
//
// Protocolo común del Observatorio (src/lib/gas-client.ts):
//   POST { apiKey: <MUNICIPIOS_GAS_TOKEN>, path: <acción>, data: { municipioId?, ... } }
// Sin token válido → { success: false, status: 401 }. Apps Script no permite fijar
// el código HTTP, por eso el estado va en el cuerpo.
// ==============================================================================

// Función y no objeto global: al evaluar este archivo, las funciones de los que
// se cargan después todavía no existen.
function getAcciones() {
  return {
    'ping': function () { return { mensaje: 'pong', hora: ahoraIso() }; },
    'municipios/listar': listarMunicipios,
    'municipios/crear': crearMunicipio,
    'municipios/editar': editarMunicipio,
    'municipios/set-activo': setMunicipioActivo,
    'municipios/subir-logo': subirLogo,
    'municipios/logo': getLogo,
    'usuarios/credenciales': getCredencialesMunicipales,
    'usuarios/registrar-login': registrarLoginMunicipal,
    'usuarios/listar': listarUsuariosMunicipales,
    'usuarios/crear': crearUsuarioMunicipal,
    'usuarios/cambiar-rol': cambiarRolMunicipal,
    'usuarios/set-activo': setUsuarioMunicipalActivo,
    'usuarios/reset-password': resetPasswordMunicipal,
    'padron/listar': listarPadron,
    'padron/crear': crearAlojamiento,
    'padron/editar': editarAlojamiento,
    'padron/set-activo': setAlojamientoActivo,
    'padron/subir-foto': subirFotoAlojamiento,
    'padron/quitar-foto': quitarFotoAlojamiento,
    'padron/foto': getFotoAlojamiento,
    'sistema/estado': getEstadoSistema,
    'sistema/calentamiento': configurarCalentamiento
  };
}

// Errores esperables que se devuelven tal cual (el resto se responde genérico).
var ERRORES_DE_NEGOCIO = [
  'datos_invalidos', 'slug_duplicado', 'email_duplicado', 'alta_en_curso',
  'municipio_inexistente', 'municipio_incompleto', 'archivo_invalido', 'logo_inexistente',
  'usuario_inexistente', 'ultimo_admin', 'accion_sobre_si_mismo',
  'alojamiento_inexistente', 'alojamiento_duplicado', 'alojamiento_ajeno', 'maximo_fotos', 'foto_inexistente'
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
  if (!cuerpo || !tokenValido(cuerpo.apiKey)) return respuestaJson(noAutorizado());

  var acciones = getAcciones();
  if (!Object.prototype.hasOwnProperty.call(acciones, cuerpo.path)) {
    return respuestaJson({ success: false, status: 404, error: 'accion_desconocida' });
  }
  return respuestaJson(ejecutar(cuerpo.path, acciones[cuerpo.path], cuerpo.data || {}));
}

function ejecutar(nombre, accion, data) {
  try {
    return { success: true, data: accion(data) };
  } catch (err) {
    if (ERRORES_DE_NEGOCIO.indexOf(err.message) >= 0) {
      return { success: false, status: 409, error: err.message };
    }
    console.error('ERROR en ' + nombre + ': ' + (err.stack || err));
    return { success: false, status: 500, error: 'error_interno' };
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
