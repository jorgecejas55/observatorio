// ==============================================================================
// USUARIOS.GS — Padrón de usuarios municipales (plan §3.2 y §8)
//
// - Las contraseñas llegan hasheadas con bcrypt desde Next: GAS nunca ve texto plano.
// - Toda acción de gestión exige municipioId y solo encuentra usuarios de ese
//   municipio: un admin municipal no puede tocar usuarios de otro.
// - Sin caché: el login y el bloqueo necesitan el dato del momento.
// ==============================================================================

var MAX_INTENTOS_FALLIDOS = 5;
var ROL_ADMIN = 'admin_municipal';
var ROLES_MUNICIPALES = [ROL_ADMIN, 'operador', 'cargador', 'lector'];

function leerUsuarios() {
  return leerHoja(getRegistro(), HOJA_USUARIOS);
}

/** Usuario por email dentro de SU municipio. De otro municipio = inexistente. */
function exigirUsuarioDe(usuarios, municipioId, email) {
  var usuario = buscarPor(usuarios, 'email', email);
  if (!municipioId || !usuario || usuario.municipio_id !== municipioId) {
    throw new Error('usuario_inexistente');
  }
  return usuario;
}

/** Sin hash: es lo que ve el navegador del admin municipal. */
function presentarUsuario(u) {
  return {
    email: u.email,
    nombre: u.nombre,
    rol: u.rol,
    activo: esVerdadero(u.activo),
    bloqueado: esVerdadero(u.bloqueado),
    ultimo_acceso: u.ultimo_acceso,
    fecha_alta: u.fecha_alta
  };
}

function guardarUsuario(usuario, cambios) {
  return actualizarFila(
    getRegistro(), HOJA_USUARIOS, HEADERS_REGISTRO.UsuariosMunicipales, usuario, cambios
  );
}

function auditarUsuario(actor, municipioId, accion, email, detalle) {
  auditarRegistro({
    usuario: actor, municipio_id: municipioId, accion: accion, entidad: 'usuario',
    id_entidad: email, detalle: detalle
  });
}

// ── Login (solo lo usa el servidor de Next: incluye el hash) ──────────────────

/** data: { email }. null si no existe. */
function getCredencialesMunicipales(data) {
  var u = buscarPor(leerUsuarios(), 'email', data.email);
  if (!u) return null;
  var municipio = buscarPor(leerHoja(getRegistro(), HOJA_MUNICIPIOS), 'id', u.municipio_id);
  return {
    email: u.email,
    nombre: u.nombre,
    password_hash: u.password_hash,
    rol: u.rol,
    activo: esVerdadero(u.activo),
    bloqueado: esVerdadero(u.bloqueado),
    municipio_id: u.municipio_id,
    municipio_slug: municipio ? municipio.slug : '',
    municipio_activo: !!municipio && esVerdadero(municipio.activo)
  };
}

/** data: { email, ok }. Bloquea al llegar al máximo de intentos fallidos. */
function registrarLoginMunicipal(data) {
  return conLock(function () {
    var u = buscarPor(leerUsuarios(), 'email', data.email);
    if (!u) return { bloqueado: false };
    if (data.ok === true) {
      guardarUsuario(u, { intentos_fallidos: '0', ultimo_acceso: ahoraIso() });
      return { bloqueado: false };
    }
    var intentos = (parseInt(u.intentos_fallidos, 10) || 0) + 1;
    var bloqueado = esVerdadero(u.bloqueado) || intentos >= MAX_INTENTOS_FALLIDOS;
    guardarUsuario(u, { intentos_fallidos: String(intentos), bloqueado: bloqueado ? 'TRUE' : 'FALSE' });
    if (bloqueado && !esVerdadero(u.bloqueado)) {
      auditarUsuario('sistema', u.municipio_id, 'bloqueo_por_intentos', u.email);
    }
    return { bloqueado: bloqueado };
  });
}

// ── Gestión (admin municipal o superadmin: lo valida Next) ────────────────────

/** data: { municipioId } */
function listarUsuariosMunicipales(data) {
  exigirMunicipioCompleto(data.municipioId);
  return leerUsuarios()
    .filter(function (u) { return u.municipio_id === data.municipioId; })
    .map(presentarUsuario);
}

/** data: { municipioId, email, nombre, rol, passwordHash, actor } */
function crearUsuarioMunicipal(data) {
  if (!data.email || !data.nombre || !data.passwordHash || ROLES_MUNICIPALES.indexOf(data.rol) < 0) {
    throw new Error('datos_invalidos');
  }
  return conLock(function () {
    exigirMunicipioCompleto(data.municipioId);
    exigirEmailLibre(data.email);
    var usuario = {
      email: data.email, password_hash: data.passwordHash, nombre: data.nombre,
      municipio_id: data.municipioId, rol: data.rol, activo: 'TRUE', intentos_fallidos: '0',
      bloqueado: 'FALSE', ultimo_acceso: '', creado_por: data.actor, fecha_alta: ahoraIso()
    };
    agregarFilas(getRegistro(), HOJA_USUARIOS, HEADERS_REGISTRO.UsuariosMunicipales, [usuario]);
    auditarUsuario(data.actor, data.municipioId, 'crear_usuario', data.email, { rol: data.rol });
    return presentarUsuario(usuario);
  });
}

/** data: { municipioId, email, rol, actor } */
function cambiarRolMunicipal(data) {
  if (ROLES_MUNICIPALES.indexOf(data.rol) < 0) throw new Error('datos_invalidos');
  return modificarUsuario(data, { rol: data.rol }, 'cambiar_rol', { rol: data.rol });
}

/** data: { municipioId, email, activo, actor } */
function setUsuarioMunicipalActivo(data) {
  var activo = data.activo === true;
  return modificarUsuario(data, { activo: activo ? 'TRUE' : 'FALSE' }, activo ? 'activar_usuario' : 'desactivar_usuario');
}

/** data: { municipioId, email, passwordHash, actor }. Además desbloquea. */
function resetPasswordMunicipal(data) {
  if (!data.passwordHash) throw new Error('datos_invalidos');
  return modificarUsuario(
    data, { password_hash: data.passwordHash, intentos_fallidos: '0', bloqueado: 'FALSE' }, 'reset_password'
  );
}

function modificarUsuario(data, cambios, accion, detalle) {
  return conLock(function () {
    var usuarios = leerUsuarios();
    var usuario = exigirUsuarioDe(usuarios, data.municipioId, data.email);
    protegerAdmins(usuarios, usuario, cambios, data.actor);
    var actualizado = guardarUsuario(usuario, cambios);
    auditarUsuario(data.actor, data.municipioId, accion, usuario.email, detalle);
    return presentarUsuario(actualizado);
  });
}

function esAdminActivo(u) {
  return u.rol === ROL_ADMIN && esVerdadero(u.activo);
}

/**
 * Nadie se quita a sí mismo el rol o el acceso, y el municipio nunca queda sin
 * admin activo. Corre dentro del lock: dos bajas simultáneas no lo esquivan.
 */
function protegerAdmins(usuarios, usuario, cambios, actor) {
  var dejaDeSerAdmin = esAdminActivo(usuario) && !esAdminActivo(Object.assign({}, usuario, cambios));
  if (!dejaDeSerAdmin) return;
  if (usuario.email === actor) throw new Error('accion_sobre_si_mismo');
  var quedaOtro = usuarios.some(function (u) {
    return u.municipio_id === usuario.municipio_id && u.email !== usuario.email && esAdminActivo(u);
  });
  if (!quedaOtro) throw new Error('ultimo_admin');
}
