// ==============================================================================
// REGISTRO.GS — Alta y edición de municipios (plan §4.4). Solo superadmin:
// Next valida la sesión antes de llamar.
//
// El alta copia archivos en Drive (lento), así que esa parte corre FUERA del lock
// para no frenar las cargas de los demás municipios. Una marca en caché evita dos
// altas simultáneas del mismo slug.
// ==============================================================================

var HOJA_MUNICIPIOS = 'Municipios';
var HOJA_USUARIOS = 'UsuariosMunicipales';
var CACHE_REGISTRO = 'mun:registro';

// Margen sobre el máximo de ejecución de Apps Script (6 min).
var ALTA_EN_CURSO_TTL_S = 420;
var CAMPOS_EDITABLES = ['nombre', 'departamento', 'color_primario', 'modulos'];

/** Listado para el superadmin. Sin IDs de Drive: el navegador no los necesita. */
function listarMunicipios() {
  var enCache = cacheLeer(CACHE_REGISTRO);
  if (enCache) return enCache;
  var lista = leerHoja(getRegistro(), HOJA_MUNICIPIOS).map(presentarMunicipio);
  cacheGuardar(CACHE_REGISTRO, lista);
  return lista;
}

function presentarMunicipio(m) {
  return {
    id: m.id,
    slug: m.slug,
    nombre: m.nombre,
    departamento: m.departamento,
    color_primario: m.color_primario,
    modulos: m.modulos ? m.modulos.split(',') : [],
    logo_file_id: m.logo_file_id,
    activo: esVerdadero(m.activo),
    // Sin fecha_alta = el alta se cortó a mitad y se puede reintentar.
    completo: m.fecha_alta !== '',
    fecha_alta: m.fecha_alta
  };
}

function buscarPor(filas, campo, valor) {
  return filas.filter(function (f) { return f[campo] === valor; })[0] || null;
}

function exigirMunicipio(id) {
  var municipio = id && buscarPor(leerHoja(getRegistro(), HOJA_MUNICIPIOS), 'id', id);
  if (!municipio) throw new Error('municipio_inexistente');
  return municipio;
}

function exigirMunicipioCompleto(id) {
  var municipio = exigirMunicipio(id);
  if (!municipio.fecha_alta) throw new Error('municipio_incompleto');
  return municipio;
}

// ── Alta ──────────────────────────────────────────────────────────────────────

/**
 * data: { slug, nombre, departamento, color_primario, modulos (CSV), actor,
 *         admin: { email, nombre, passwordHash } }
 * Idempotente por slug: si se cortó, reintentar reutiliza lo ya creado.
 */
function crearMunicipio(data) {
  if (!data.slug || !data.nombre || !data.admin || !data.admin.email || !data.admin.passwordHash) {
    throw new Error('datos_invalidos');
  }
  var marca = 'mun:alta:' + data.slug;
  var id = conLock(function () { return reservarAlta(data, marca); });
  try {
    var archivos = prepararDriveMunicipio(data.slug, data.nombre);
    return conLock(function () { return completarAlta(id, data, archivos); });
  } finally {
    cacheInvalidar([marca]);
  }
}

/** Valida y deja la fila reservada (inactiva, sin fecha_alta). Devuelve el id. */
function reservarAlta(data, marca) {
  var cache = CacheService.getScriptCache();
  if (cache.get(marca)) throw new Error('alta_en_curso');

  var registro = getRegistro();
  var existente = buscarPor(leerHoja(registro, HOJA_MUNICIPIOS), 'slug', data.slug);
  if (existente && existente.fecha_alta) throw new Error('slug_duplicado');
  exigirEmailLibre(data.admin.email);

  cache.put(marca, '1', ALTA_EN_CURSO_TTL_S);
  if (existente) return existente.id;

  var id = Utilities.getUuid();
  agregarFilas(registro, HOJA_MUNICIPIOS, HEADERS_REGISTRO.Municipios, [{
    id: id, slug: data.slug, nombre: data.nombre, departamento: data.departamento,
    activo: 'FALSE', creado_por: data.actor
  }]);
  cacheInvalidar([CACHE_REGISTRO]);
  return id;
}

function exigirEmailLibre(email) {
  if (buscarPor(leerHoja(getRegistro(), HOJA_USUARIOS), 'email', email)) {
    throw new Error('email_duplicado');
  }
}

function completarAlta(id, data, archivos) {
  exigirEmailLibre(data.admin.email);
  var registro = getRegistro();
  var ahora = ahoraIso();
  // Primero el usuario y al final el municipio: fecha_alta marca que está todo.
  agregarFilas(registro, HOJA_USUARIOS, HEADERS_REGISTRO.UsuariosMunicipales, [{
    email: data.admin.email, password_hash: data.admin.passwordHash, nombre: data.admin.nombre,
    municipio_id: id, rol: 'admin_municipal', activo: 'TRUE', intentos_fallidos: '0',
    bloqueado: 'FALSE', creado_por: data.actor, fecha_alta: ahora
  }]);
  var municipio = actualizarFila(registro, HOJA_MUNICIPIOS, HEADERS_REGISTRO.Municipios, exigirMunicipio(id), {
    nombre: data.nombre, departamento: data.departamento, color_primario: data.color_primario,
    modulos: data.modulos, spreadsheet_id: archivos.spreadsheetId, carpeta_id: archivos.carpetaId,
    carpeta_fotos_id: archivos.carpetaFotosId, activo: 'TRUE', fecha_alta: ahora
  });
  auditarRegistro({
    usuario: data.actor, municipio_id: id, accion: 'crear_municipio', entidad: 'municipio',
    id_entidad: id, detalle: { slug: data.slug }
  });
  cacheInvalidar([CACHE_REGISTRO]);
  return presentarMunicipio(municipio);
}

// ── Edición ───────────────────────────────────────────────────────────────────

/** data: { id, actor, nombre, departamento, color_primario, modulos (CSV) }. El slug no cambia: es la URL pública. */
function editarMunicipio(data) {
  var cambios = {};
  CAMPOS_EDITABLES.forEach(function (campo) {
    if (data[campo] !== undefined) cambios[campo] = data[campo];
  });
  return guardarCambios(data, cambios, 'editar_municipio');
}

/** data: { id, actor, activo } */
function setMunicipioActivo(data) {
  return guardarCambios(
    data,
    { activo: data.activo === true ? 'TRUE' : 'FALSE' },
    data.activo === true ? 'activar_municipio' : 'desactivar_municipio'
  );
}

function guardarCambios(data, cambios, accion) {
  return conLock(function () {
    var municipio = actualizarFila(
      getRegistro(), HOJA_MUNICIPIOS, HEADERS_REGISTRO.Municipios, exigirMunicipioCompleto(data.id), cambios
    );
    auditarRegistro({
      usuario: data.actor, municipio_id: data.id, accion: accion, entidad: 'municipio',
      id_entidad: data.id, detalle: { campos: Object.keys(cambios) }
    });
    cacheInvalidar([CACHE_REGISTRO]);
    return presentarMunicipio(municipio);
  });
}

// ── Logo ──────────────────────────────────────────────────────────────────────

/** data: { id, actor, base64, mime }. El logo anterior va a la papelera. */
function subirLogo(data) {
  var extension = EXTENSIONES_IMAGEN[data.mime];
  if (!extension || !data.base64) throw new Error('archivo_invalido');
  var bytes = Utilities.base64Decode(data.base64);
  if (bytes.length > MAX_BYTES_LOGO) throw new Error('archivo_invalido');

  var municipio = exigirMunicipioCompleto(data.id);
  var marca = asegurarSubcarpeta(DriveApp.getFolderById(municipio.carpeta_id), CARPETAS_MUNICIPIO.MARCA);
  var archivo = marca.createFile(Utilities.newBlob(bytes, data.mime, 'logo.' + extension));
  var actualizado = guardarCambios(data, { logo_file_id: archivo.getId() }, 'cambiar_logo');
  if (municipio.logo_file_id) moverAPapelera(municipio.logo_file_id);
  return actualizado;
}

/** data: { id }. Nunca recibe un fileId: solo se puede leer el logo del municipio. */
function getLogo(data) {
  var municipio = exigirMunicipio(data.id);
  if (!municipio.logo_file_id) throw new Error('logo_inexistente');
  var blob = DriveApp.getFileById(municipio.logo_file_id).getBlob();
  return { mime: blob.getContentType(), base64: Utilities.base64Encode(blob.getBytes()) };
}
