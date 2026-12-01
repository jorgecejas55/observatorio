// ==============================================================================
// FICHA.GS — Ficha del agente y Declaración Jurada (plan-rrhh.md §4, §5, §10.1)
//
// La clave de la ficha es el email de la sesión (Agentes.email). Next valida
// formato y condicionales con zod; acá se valida lo que necesita la planilla:
// DNI único, dependencia y agrupamiento existentes, y lista blanca de campos.
// ==============================================================================

var DDJJ_VERSION_VIGENTE = 'v1';
var CLAVE_CACHE_CATALOGOS = 'rrhh_catalogos_v2';

// Lo único que la ficha puede escribir en Agentes (nunca ddjj_*, estado, etc.).
var CAMPOS_FICHA_EDITABLES = [
  'apellido', 'nombres', 'dni', 'cuil', 'fecha_nac', 'domicilio_real', 'domicilio_actual',
  'celular', 'ref_nombre', 'ref_vinculo', 'ref_vinculo_otro', 'ref_celular', 'nivel_estudios',
  'titulo', 'dependencia_id', 'situacion_revista', 'categoria', 'legajo', 'agrupamiento'
];
var CAMPOS_FAMILIAR = ['apellido_nombre', 'dni', 'fecha_nac', 'vinculo'];
var CAMPOS_CAPACITACION = ['nombre', 'institucion', 'fecha_fin', 'carga_horaria'];

// ── Catálogos (dependencias + agrupamientos, caché 6 h) ───────────────────────

function getCatalogos() {
  var enCache = cacheLeer(CLAVE_CACHE_CATALOGOS);
  if (enCache) return enCache;
  var catalogos = {
    dependencias: activosOrdenados(leerHoja(SHEETS.DEPENDENCIAS).filas).map(function (d) {
      return { id: d.id, nombre: d.nombre, padre_id: d.padre_id, nivel: Number(d.nivel) || 0 };
    }),
    agrupamientos: activosOrdenados(leerHoja(SHEETS.CATALOGOS).filas)
      .filter(function (c) { return c.tipo === 'agrupamiento'; })
      .map(function (c) { return c.valor; }),
    articulos: activosOrdenados(leerHoja(SHEETS.ARTICULOS).filas).map(function (a) {
      return { codigo: a.codigo, etiqueta: a.etiqueta, descripcion: a.descripcion, tipo: a.tipo };
    })
  };
  cacheGuardar(CLAVE_CACHE_CATALOGOS, catalogos);
  return catalogos;
}

function activosOrdenados(filas) {
  return filas
    .filter(function (f) { return esVerdadero(f.activo); })
    .sort(function (a, b) { return (Number(a.orden) || 0) - (Number(b.orden) || 0); });
}

// ── Lectura ───────────────────────────────────────────────────────────────────

/** Por id (panel admin, carga asistida) o por email (la propia ficha). */
function buscarAgente(filas, data) {
  if (data.idAgente) {
    for (var i = 0; i < filas.length; i++) if (filas[i].id_agente === data.idAgente) return filas[i];
    return null;
  }
  return buscarAgentePorEmail(filas, data.email);
}

function buscarAgentePorEmail(filas, email) {
  var buscado = normalizarEmail(email);
  for (var i = 0; i < filas.length; i++) {
    if (normalizarEmail(filas[i].email) === buscado) return filas[i];
  }
  return null;
}

function filasDelAgente(nombreHoja, idAgente, campos) {
  return leerHoja(nombreHoja).filas
    .filter(function (f) { return f.id_agente === idAgente; })
    .map(function (f) { return elegirCampos(f, campos); });
}

function elegirCampos(origen, campos) {
  var obj = {};
  campos.forEach(function (c) { obj[c] = origen[c] === undefined ? '' : String(origen[c]); });
  return obj;
}

function sinFilaInterna(fila) {
  var copia = {};
  // Una ficha recién creada no trae todas las columnas: lo que falta va como '' (JSON no omite nada).
  HEADERS[SHEETS.AGENTES].forEach(function (h) { copia[h] = fila[h] === undefined ? '' : String(fila[h]); });
  return copia;
}

/** Ficha vacía para un admin RRHH que entra por primera vez a "Mi ficha" (§9.5 bis). */
function crearFichaVacia(email, actor) {
  var ahora = ahoraIso();
  var ficha = { id_agente: nuevoId(), email: normalizarEmail(email), estado: 'activo', fecha_alta: ahora, fecha_actualizacion: ahora };
  agregarFilas(SHEETS.AGENTES, [ficha]);
  registrarAuditoria(actor, 'crear_ficha', 'agente', ficha.id_agente, { motivo: 'primer_ingreso_admin' });
  return ficha;
}

/** Ficha + familiares + capacitaciones + catálogos en una sola llamada (plan §9.4). */
function bootstrapFicha(data) {
  var agente = buscarAgente(leerHoja(SHEETS.AGENTES).filas, data);
  if (!agente && (!data.crearSiFalta || data.idAgente)) throw new Error('agente_inexistente');
  if (!agente) {
    agente = conLock(function () {
      return buscarAgentePorEmail(leerHoja(SHEETS.AGENTES).filas, data.email) ||
        crearFichaVacia(data.email, data.email);
    });
  }
  return {
    ficha: sinFilaInterna(agente),
    familiares: filasDelAgente(SHEETS.GRUPO_FAMILIAR, agente.id_agente, CAMPOS_FAMILIAR),
    capacitaciones: filasDelAgente(SHEETS.CAPACITACIONES, agente.id_agente, CAMPOS_CAPACITACION),
    licencias: licenciasDelAgente(agente.id_agente),
    catalogos: getCatalogos()
  };
}

// ── Guardado con DDJJ ─────────────────────────────────────────────────────────

function validarContraPlanilla(filasAgentes, agente, ficha) {
  if (ficha.dni) {
    var repetido = filasAgentes.some(function (f) {
      return f.id_agente !== agente.id_agente && f.dni === ficha.dni;
    });
    if (repetido) throw new Error('dni_duplicado');
  }
  var catalogos = getCatalogos();
  var dependenciaOk = catalogos.dependencias.some(function (d) { return d.id === ficha.dependencia_id; });
  if (!dependenciaOk) throw new Error('dependencia_invalida');
  if (ficha.agrupamiento && catalogos.agrupamientos.indexOf(ficha.agrupamiento) < 0) {
    throw new Error('agrupamiento_invalido');
  }
}

function camposCambiados(antes, despues) {
  return CAMPOS_FICHA_EDITABLES.filter(function (c) { return (antes[c] || '') !== despues[c]; });
}

function mismasFilas(actuales, nuevas) {
  return JSON.stringify(actuales) === JSON.stringify(nuevas);
}

function conIds(idAgente, filas, campos) {
  return (filas || []).map(function (f) {
    var obj = elegirCampos(f, campos);
    obj.id = nuevoId();
    obj.id_agente = idAgente;
    return obj;
  });
}

/**
 * Guarda la ficha completa con la DDJJ (plan §5). data:
 * { email, ficha, familiares, capacitaciones, modalidad: 'propia', actor, hoy }
 */
function guardarFicha(data) {
  return conLock(function () {
    var filasAgentes = leerHoja(SHEETS.AGENTES).filas;
    var agente = buscarAgente(filasAgentes, data);
    if (!agente) throw new Error('agente_inexistente');

    var ficha = elegirCampos(data.ficha || {}, CAMPOS_FICHA_EDITABLES);
    validarContraPlanilla(filasAgentes, agente, ficha);

    var id = agente.id_agente;
    var familiares = (data.familiares || []).map(function (f) { return elegirCampos(f, CAMPOS_FAMILIAR); });
    var capacitaciones = (data.capacitaciones || []).map(function (c) { return elegirCampos(c, CAMPOS_CAPACITACION); });
    var cambioFamilia = !mismasFilas(filasDelAgente(SHEETS.GRUPO_FAMILIAR, id, CAMPOS_FAMILIAR), familiares);
    var cambioCapacitaciones = !mismasFilas(filasDelAgente(SHEETS.CAPACITACIONES, id, CAMPOS_CAPACITACION), capacitaciones);

    var ahora = ahoraIso();
    var cambios = {
      ddjj_fecha: ahora, ddjj_version: DDJJ_VERSION_VIGENTE, ddjj_modalidad: data.modalidad,
      ddjj_usuario: normalizarEmail(data.actor), fecha_revision_capacitaciones: data.hoy,
      fecha_actualizacion: ahora,
      fecha_primera_carga: agente.fecha_primera_carga || ahora,
      // §5.1: la carga asistida deja un aviso para el agente hasta que lo marque como visto.
      aviso_asistida_visto: data.modalidad === 'asistida' ? 'FALSE' : ''
    };
    CAMPOS_FICHA_EDITABLES.forEach(function (c) { cambios[c] = ficha[c]; });
    actualizarFila(SHEETS.AGENTES, agente, cambios);

    if (cambioFamilia) reemplazarFilasDe(SHEETS.GRUPO_FAMILIAR, 'id_agente', id, conIds(id, familiares, CAMPOS_FAMILIAR));
    if (cambioCapacitaciones) reemplazarFilasDe(SHEETS.CAPACITACIONES, 'id_agente', id, conIds(id, capacitaciones, CAMPOS_CAPACITACION));

    // Solo nombres de campos: los valores personales no se duplican en Auditoria.
    registrarAuditoria(data.actor, 'guardar_ficha', 'agente', id, {
      modalidad: data.modalidad, ddjj_version: DDJJ_VERSION_VIGENTE,
      campos: camposCambiados(agente, ficha), grupo_familiar: cambioFamilia, capacitaciones: cambioCapacitaciones
    });
    return {
      ddjj_fecha: ahora,
      fecha_primera_carga: cambios.fecha_primera_carga,
      ddjj_modalidad: data.modalidad,
      ddjj_usuario: cambios.ddjj_usuario,
      aviso_asistida_visto: cambios.aviso_asistida_visto,
      fecha_revision_capacitaciones: data.hoy
    };
  });
}

/** "Confirmar sin cambios" del aviso de 90 días (plan §4.4). data: { email, actor, hoy } */
function confirmarCapacitaciones(data) {
  return conLock(function () {
    var agente = buscarAgente(leerHoja(SHEETS.AGENTES).filas, data);
    if (!agente) throw new Error('agente_inexistente');
    actualizarFila(SHEETS.AGENTES, agente, { fecha_revision_capacitaciones: data.hoy });
    registrarAuditoria(data.actor, 'confirmar_capacitaciones', 'agente', agente.id_agente, null);
    return { fecha_revision_capacitaciones: data.hoy };
  });
}

/** "Entendido" del aviso de carga asistida (§5.1). data: { email } */
function marcarAvisoAsistidaVisto(data) {
  return conLock(function () {
    var agente = buscarAgentePorEmail(leerHoja(SHEETS.AGENTES).filas, data.email);
    if (!agente) throw new Error('agente_inexistente');
    actualizarFila(SHEETS.AGENTES, agente, { aviso_asistida_visto: 'TRUE' });
    return { ok: true };
  });
}
