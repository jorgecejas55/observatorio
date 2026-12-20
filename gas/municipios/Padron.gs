// ==============================================================================
// PADRON.GS — Alojamientos de cada municipio y sus fotos (plan §4.3 a §4.5)
//
// - Next valida la sesión, el permiso y los datos antes de llamar. Acá se abre solo
//   la planilla del municipioId recibido.
// - El id lo genera el navegador: reintentar un alta no duplica el alojamiento.
// - Nada se borra: un alojamiento se inactiva y una foto va a la papelera de Drive.
// ==============================================================================

var HOJA_ALOJAMIENTOS = 'Alojamientos';
var MAX_FOTOS = 6;
var MAX_BYTES_FOTO = 3 * 1024 * 1024;
var CAMPOS_ALOJAMIENTO = [
  'nombre', 'tipo', 'categoria', 'direccion', 'localidad', 'lat', 'lng', 'telefono',
  'email', 'web', 'capacidad_hab', 'capacidad_plazas', 'accesible', 'observaciones'
];

function clavePadron(municipioId) {
  return claveMunicipio(municipioId, 'padron');
}

/** data: { municipioId }. Activos e inactivos. */
function listarPadron(data) {
  var clave = clavePadron(data.municipioId);
  var enCache = cacheLeer(clave);
  if (enCache) return enCache;
  var municipio = exigirMunicipioCompleto(data.municipioId);
  var lista = leerHoja(abrirPlanilla(municipio.spreadsheet_id), HOJA_ALOJAMIENTOS).map(presentarAlojamiento);
  cacheGuardar(clave, lista);
  return lista;
}

function listaFotos(alojamiento) {
  return alojamiento.fotos ? alojamiento.fotos.split(',') : [];
}

function presentarAlojamiento(a) {
  var presentado = {
    id: a.id,
    fotos: listaFotos(a),
    activo: a.estado !== 'inactivo',
    creado_por: a.creado_por,
    fecha_alta: a.fecha_alta,
    actualizado_por: a.actualizado_por,
    fecha_actualizacion: a.fecha_actualizacion
  };
  CAMPOS_ALOJAMIENTO.forEach(function (campo) { presentado[campo] = aTexto(a[campo]); });
  return presentado;
}

// ── Alta y edición ────────────────────────────────────────────────────────────

function elegirCampos(datos) {
  var elegidos = {};
  CAMPOS_ALOJAMIENTO.forEach(function (campo) { elegidos[campo] = datos[campo]; });
  return elegidos;
}

/** "Hostería  El Álamo" y "hosteria el alamo" son el mismo nombre. */
function normalizarNombre(texto) {
  return String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

/** Dos agentes cargando el mismo alojamiento duplicarían su peso en la ocupación. */
function exigirAlojamientoUnico(alojamientos, datos, idPropio) {
  var repetido = alojamientos.some(function (a) {
    return a.id !== idPropio &&
      normalizarNombre(a.nombre) === normalizarNombre(datos.nombre) &&
      normalizarNombre(a.localidad) === normalizarNombre(datos.localidad);
  });
  if (repetido) throw new Error('alojamiento_duplicado');
}

/** data: { municipioId, actor, id, datos } */
function crearAlojamiento(data) {
  if (!data.id || !data.datos || !data.datos.nombre) throw new Error('datos_invalidos');
  return conLock(function () {
    var ss = abrirPlanilla(exigirMunicipioCompleto(data.municipioId).spreadsheet_id);
    var alojamientos = leerHoja(ss, HOJA_ALOJAMIENTOS);
    var existente = buscarPor(alojamientos, 'id', data.id);
    if (existente) return presentarAlojamiento(existente);
    exigirAlojamientoUnico(alojamientos, data.datos, data.id);

    var nuevo = Object.assign(elegirCampos(data.datos), {
      id: data.id, fotos: '', estado: 'activo', creado_por: data.actor, fecha_alta: ahoraIso(),
      actualizado_por: '', fecha_actualizacion: ''
    });
    agregarFilas(ss, HOJA_ALOJAMIENTOS, HEADERS_MUNICIPIO.Alojamientos, [nuevo]);
    registrarCambioPadron(ss, data, 'crear_alojamiento');
    return presentarAlojamiento(nuevo);
  });
}

/** data: { municipioId, actor, id, datos } */
function editarAlojamiento(data) {
  if (!data.datos || !data.datos.nombre) throw new Error('datos_invalidos');
  return modificarAlojamiento(data, 'editar_alojamiento', function (alojamiento, alojamientos) {
    exigirAlojamientoUnico(alojamientos, data.datos, alojamiento.id);
    return elegirCampos(data.datos);
  });
}

/** data: { municipioId, actor, id, activo } */
function setAlojamientoActivo(data) {
  var activo = data.activo === true;
  return modificarAlojamiento(data, activo ? 'activar_alojamiento' : 'inactivar_alojamiento', function () {
    return { estado: activo ? 'activo' : 'inactivo' };
  });
}

/** `calcularCambios(alojamiento, alojamientos)` corre dentro del lock, sobre el dato del momento. */
function modificarAlojamiento(data, accion, calcularCambios) {
  return conLock(function () {
    var ss = abrirPlanilla(exigirMunicipioCompleto(data.municipioId).spreadsheet_id);
    var alojamientos = leerHoja(ss, HOJA_ALOJAMIENTOS);
    var alojamiento = exigirAlojamiento(alojamientos, data.id);
    var cambios = Object.assign(calcularCambios(alojamiento, alojamientos), {
      actualizado_por: data.actor, fecha_actualizacion: ahoraIso()
    });
    var actualizado = actualizarFila(ss, HOJA_ALOJAMIENTOS, HEADERS_MUNICIPIO.Alojamientos, alojamiento, cambios);
    registrarCambioPadron(ss, data, accion);
    return presentarAlojamiento(actualizado);
  });
}

function exigirAlojamiento(alojamientos, id) {
  var alojamiento = id && buscarPor(alojamientos, 'id', id);
  if (!alojamiento) throw new Error('alojamiento_inexistente');
  return alojamiento;
}

/** Audita en la planilla del municipio e invalida su padrón. Dentro de conLock. */
function registrarCambioPadron(ss, data, accion) {
  agregarFilas(ss, 'Auditoria', HEADERS_MUNICIPIO.Auditoria, [{
    timestamp: ahoraIso(), usuario: data.actor, accion: accion, entidad: 'alojamiento', id_entidad: data.id
  }]);
  cacheInvalidar([clavePadron(data.municipioId)]);
}

// ── Fotos ─────────────────────────────────────────────────────────────────────

/** Reglas para sumar una foto. `soloPropios`: el cargador solo suma a lo que cargó. */
function exigirPuedeSumarFoto(alojamiento, data) {
  if (data.soloPropios && alojamiento.creado_por !== data.actor) throw new Error('alojamiento_ajeno');
  if (listaFotos(alojamiento).length >= MAX_FOTOS) throw new Error('maximo_fotos');
}

/**
 * data: { municipioId, actor, id, base64, mime, soloPropios }
 * El archivo se crea fuera del lock (Drive es lento) y las reglas se repiten adentro.
 */
function subirFotoAlojamiento(data) {
  var extension = EXTENSIONES_IMAGEN[data.mime];
  if (!extension || !data.base64) throw new Error('archivo_invalido');
  var bytes = Utilities.base64Decode(data.base64);
  if (bytes.length > MAX_BYTES_FOTO) throw new Error('archivo_invalido');

  var municipio = exigirMunicipioCompleto(data.municipioId);
  var alojamientos = leerHoja(abrirPlanilla(municipio.spreadsheet_id), HOJA_ALOJAMIENTOS);
  exigirPuedeSumarFoto(exigirAlojamiento(alojamientos, data.id), data);

  var carpeta = asegurarSubcarpeta(DriveApp.getFolderById(municipio.carpeta_fotos_id), data.id);
  var fileId = carpeta.createFile(Utilities.newBlob(bytes, data.mime, 'foto.' + extension)).getId();
  try {
    return modificarAlojamiento(data, 'sumar_foto', function (alojamiento) {
      exigirPuedeSumarFoto(alojamiento, data);
      return { fotos: listaFotos(alojamiento).concat(fileId).join(',') };
    });
  } catch (err) {
    moverAPapelera(fileId);
    throw err;
  }
}

/** data: { municipioId, actor, id, fileId } */
function quitarFotoAlojamiento(data) {
  var actualizado = modificarAlojamiento(data, 'quitar_foto', function (alojamiento) {
    var fotos = listaFotos(alojamiento);
    if (fotos.indexOf(data.fileId) < 0) throw new Error('foto_inexistente');
    return { fotos: fotos.filter(function (f) { return f !== data.fileId; }).join(',') };
  });
  moverAPapelera(data.fileId);
  return actualizado;
}

/** data: { municipioId, fileId }. Solo entrega fotos que figuran en el padrón de ese municipio. */
function getFotoAlojamiento(data) {
  var esDelMunicipio = listarPadron(data).some(function (a) { return a.fotos.indexOf(data.fileId) >= 0; });
  if (!data.fileId || !esDelMunicipio) throw new Error('foto_inexistente');
  var blob = DriveApp.getFileById(data.fileId).getBlob();
  return { mime: blob.getContentType(), base64: Utilities.base64Encode(blob.getBytes()) };
}
