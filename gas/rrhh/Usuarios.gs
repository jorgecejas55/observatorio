// ==============================================================================
// USUARIOS.GS — Padrón de agentes con acceso (plan-rrhh.md §9.5 bis)
// Solo agentes: los admins RRHH viven en OBS_Admin (módulo `rrhh`).
// Las contraseñas llegan ya hasheadas con bcrypt desde Next: GAS nunca ve texto plano.
// ==============================================================================

var MAX_INTENTOS_FALLIDOS = 5;

function normalizarEmail(email) {
  return String(email || '').toLowerCase().trim();
}

function esVerdadero(valor) {
  return String(valor).toUpperCase() === 'TRUE';
}

/** Busca el usuario por email. Devuelve la fila (con _fila) o null. */
function buscarUsuario(email) {
  var buscado = normalizarEmail(email);
  var filas = leerHoja(SHEETS.USUARIOS).filas;
  for (var i = 0; i < filas.length; i++) {
    if (normalizarEmail(filas[i].email) === buscado) return filas[i];
  }
  return null;
}

/** Reescribe una fila completa con los cambios aplicados (un solo setValues). */
function actualizarFila(nombreHoja, fila, cambios) {
  var headers = HEADERS[nombreHoja];
  var nueva = {};
  headers.forEach(function (h) { nueva[h] = fila[h]; });
  Object.keys(cambios).forEach(function (k) { nueva[k] = cambios[k]; });
  escribirFilasTexto(getSheet(nombreHoja), fila._fila, [objetoAFila(headers, nueva)]);
}

function exigirUsuario(email) {
  var usuario = buscarUsuario(email);
  if (!usuario) throw new Error('usuario_inexistente');
  return usuario;
}

// ── Acciones ──────────────────────────────────────────────────────────────────

/** Datos para el login (incluye el hash: solo lo usa el servidor de Next). */
function getCredenciales(data) {
  var u = buscarUsuario(data.email);
  if (!u) return null;
  return {
    email: normalizarEmail(u.email),
    password_hash: u.password_hash,
    id_agente: u.id_agente,
    activo: esVerdadero(u.activo),
    bloqueado: esVerdadero(u.bloqueado)
  };
}

/** Registra el resultado de un intento de login; bloquea al llegar al máximo. */
function registrarLogin(data) {
  return conLock(function () {
    var u = buscarUsuario(data.email);
    if (!u) return { bloqueado: false };
    if (data.ok) {
      actualizarFila(SHEETS.USUARIOS, u, { intentos_fallidos: '0', ultimo_acceso: ahoraIso() });
      return { bloqueado: false };
    }
    var intentos = (parseInt(u.intentos_fallidos, 10) || 0) + 1;
    var bloqueado = intentos >= MAX_INTENTOS_FALLIDOS;
    actualizarFila(SHEETS.USUARIOS, u, {
      intentos_fallidos: String(intentos),
      bloqueado: bloqueado ? 'TRUE' : u.bloqueado || 'FALSE'
    });
    if (bloqueado && !esVerdadero(u.bloqueado)) {
      registrarAuditoria('sistema', 'bloqueo_por_intentos', 'usuario', u.email, null);
    }
    return { bloqueado: bloqueado };
  });
}

/** Listado para el admin, con apellido y nombres del agente. Sin hash. */
function listarUsuarios() {
  var agentes = indexarPor(leerHoja(SHEETS.AGENTES).filas, 'id_agente');
  return leerHoja(SHEETS.USUARIOS).filas.map(function (u) {
    var agente = agentes[u.id_agente] || {};
    return {
      email: normalizarEmail(u.email),
      id_agente: u.id_agente,
      apellido: agente.apellido || '',
      nombres: agente.nombres || '',
      activo: esVerdadero(u.activo),
      bloqueado: esVerdadero(u.bloqueado),
      ultimo_acceso: u.ultimo_acceso,
      fecha_alta: u.fecha_alta
    };
  });
}

/** Alta de usuario + ficha de agente vacía (solo apellido, nombres y email). */
function crearUsuario(data) {
  var email = normalizarEmail(data.email);
  return conLock(function () {
    if (buscarUsuario(email)) throw new Error('email_duplicado');
    var ahora = ahoraIso();
    var idAgente = nuevoId();
    agregarFilas(SHEETS.AGENTES, [{
      id_agente: idAgente, email: email, apellido: data.apellido, nombres: data.nombres,
      estado: 'activo', fecha_alta: ahora, fecha_actualizacion: ahora
    }]);
    agregarFilas(SHEETS.USUARIOS, [{
      email: email, password_hash: data.passwordHash, id_agente: idAgente, activo: 'TRUE',
      intentos_fallidos: '0', bloqueado: 'FALSE', creado_por: data.actor, fecha_alta: ahora
    }]);
    registrarAuditoria(data.actor, 'crear_usuario', 'usuario', email, { id_agente: idAgente });
    return { email: email, id_agente: idAgente };
  });
}

/** Nueva contraseña; además desbloquea y reinicia los intentos. */
function resetPassword(data) {
  return conLock(function () {
    var u = exigirUsuario(data.email);
    actualizarFila(SHEETS.USUARIOS, u, {
      password_hash: data.passwordHash, intentos_fallidos: '0', bloqueado: 'FALSE'
    });
    registrarAuditoria(data.actor, 'reset_password', 'usuario', u.email, null);
    return { email: normalizarEmail(u.email) };
  });
}

function setActivo(data) {
  return conLock(function () {
    var u = exigirUsuario(data.email);
    actualizarFila(SHEETS.USUARIOS, u, { activo: data.activo ? 'TRUE' : 'FALSE' });
    registrarAuditoria(data.actor, data.activo ? 'activar_usuario' : 'desactivar_usuario', 'usuario', u.email, null);
    return { email: normalizarEmail(u.email), activo: !!data.activo };
  });
}
