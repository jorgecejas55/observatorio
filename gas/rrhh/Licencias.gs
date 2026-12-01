// ==============================================================================
// LICENCIAS.GS — Licencias y franquicias (plan-rrhh.md §6, F4)
// Solo las carga el admin. Nunca se borran: se anulan con motivo.
// Cada licencia guarda una copia histórica (snap_*) de dependencia, dependencia
// de primer nivel, situación de revista y categoría del agente al cargarla.
// `dias` lo calcula Next (corridos e inclusivos, src/lib/rrhh/fechas.ts).
// ==============================================================================

var CAMPOS_LICENCIA_EDITABLES = ['id_agente', 'articulo_codigo', 'fecha_inicio', 'fecha_fin', 'dias', 'observaciones'];

// Lo que ve el agente de sus licencias (sin observaciones internas ni datos de carga).
var CAMPOS_LICENCIA_AGENTE = ['id_licencia', 'articulo_codigo', 'fecha_inicio', 'fecha_fin', 'dias'];

function buscarLicencia(filas, idLicencia) {
  for (var i = 0; i < filas.length; i++) if (filas[i].id_licencia === idLicencia) return filas[i];
  return null;
}

function exigirLicenciaVigente(idLicencia) {
  var licencia = buscarLicencia(leerHoja(SHEETS.LICENCIAS).filas, idLicencia);
  if (!licencia) throw new Error('licencia_inexistente');
  if (licencia.estado === 'anulada') throw new Error('licencia_anulada');
  return licencia;
}

/** Ancestro de nivel 1 del árbol (la Secretaría, nivel 0, es su propio "primer nivel"). */
function dependenciaNivel1(idDependencia) {
  var porId = indexarPor(leerHoja(SHEETS.DEPENDENCIAS).filas, 'id');
  var actual = porId[idDependencia];
  while (actual && Number(actual.nivel) > 1) actual = porId[actual.padre_id];
  return actual ? actual.id : '';
}

function copiaHistorica(agente) {
  return {
    snap_dependencia_id: agente.dependencia_id,
    snap_dependencia_n1: dependenciaNivel1(agente.dependencia_id),
    snap_situacion_revista: agente.situacion_revista,
    snap_categoria: agente.categoria
  };
}

/** El agente tiene que estar activo y el artículo existir activo. */
function validarLicencia(licencia) {
  var agente = buscarAgente(leerHoja(SHEETS.AGENTES).filas, { idAgente: licencia.id_agente });
  if (!agente || agente.estado === 'baja') throw new Error('agente_invalido');
  var articuloOk = getCatalogos().articulos.some(function (a) { return a.codigo === licencia.articulo_codigo; });
  if (!articuloOk) throw new Error('articulo_invalido');
  return agente;
}

// ── Acciones ──────────────────────────────────────────────────────────────────

function listarLicencias() {
  return leerHoja(SHEETS.LICENCIAS).filas.map(function (l) {
    return elegirCampos(l, HEADERS[SHEETS.LICENCIAS]);
  });
}

/** Vigentes del agente, para "Mis licencias" (solo lectura). */
function licenciasDelAgente(idAgente) {
  return leerHoja(SHEETS.LICENCIAS).filas
    .filter(function (l) { return l.id_agente === idAgente && l.estado !== 'anulada'; })
    .map(function (l) {
      var visible = elegirCampos(l, CAMPOS_LICENCIA_AGENTE);
      visible.tiene_constancia = !!l.constancia_file_id;
      return visible;
    })
    .sort(function (a, b) { return a.fecha_inicio < b.fecha_inicio ? 1 : -1; });
}

/** data: { licencia: {CAMPOS_LICENCIA_EDITABLES}, actor } */
function crearLicencia(data) {
  return conLock(function () {
    var licencia = elegirCampos(data.licencia || {}, CAMPOS_LICENCIA_EDITABLES);
    var agente = validarLicencia(licencia);
    var ahora = ahoraIso();
    var fila = Object.assign({}, licencia, copiaHistorica(agente), {
      id_licencia: nuevoId(), estado: 'vigente', cargado_por: data.actor, fecha_carga: ahora
    });
    agregarFilas(SHEETS.LICENCIAS, [fila]);
    registrarAuditoria(data.actor, 'crear_licencia', 'licencia', fila.id_licencia, { articulo: licencia.articulo_codigo });
    return elegirCampos(fila, HEADERS[SHEETS.LICENCIAS]);
  });
}

/** data: { idLicencia, licencia, actor }. Si cambia el agente, se rehace la copia histórica. */
function editarLicencia(data) {
  return conLock(function () {
    var actual = exigirLicenciaVigente(data.idLicencia);
    var cambios = elegirCampos(data.licencia || {}, CAMPOS_LICENCIA_EDITABLES);
    var agente = validarLicencia(cambios);
    if (cambios.id_agente !== actual.id_agente) Object.assign(cambios, copiaHistorica(agente));
    cambios.modificado_por = data.actor;
    cambios.fecha_modificacion = ahoraIso();
    actualizarFila(SHEETS.LICENCIAS, actual, cambios);
    var campos = CAMPOS_LICENCIA_EDITABLES.filter(function (c) { return actual[c] !== cambios[c]; });
    registrarAuditoria(data.actor, 'editar_licencia', 'licencia', actual.id_licencia, { campos: campos });
    return elegirCampos(Object.assign({}, actual, cambios), HEADERS[SHEETS.LICENCIAS]);
  });
}

/** Baja lógica con motivo. data: { idLicencia, motivo, actor } */
function anularLicencia(data) {
  if (!data.motivo) throw new Error('datos_invalidos');
  return conLock(function () {
    var actual = exigirLicenciaVigente(data.idLicencia);
    var cambios = {
      estado: 'anulada', motivo_anulacion: data.motivo, modificado_por: data.actor, fecha_modificacion: ahoraIso()
    };
    actualizarFila(SHEETS.LICENCIAS, actual, cambios);
    registrarAuditoria(data.actor, 'anular_licencia', 'licencia', actual.id_licencia, { motivo: data.motivo });
    return { id_licencia: actual.id_licencia, estado: 'anulada' };
  });
}

// Datos de la tarjeta del agente en el formulario de licencias (§6.1).
var CAMPOS_AGENTE_LICENCIAS = [
  'id_agente', 'apellido', 'nombres', 'dni', 'cuil', 'fecha_nac', 'celular', 'dependencia_id',
  'situacion_revista', 'categoria', 'legajo', 'estado'
];

/** Todo lo que usan listado, formulario y métricas de licencias, en una sola llamada (§9.4). */
function bootstrapLicencias() {
  return {
    licencias: listarLicencias(),
    agentes: leerHoja(SHEETS.AGENTES).filas.map(function (a) { return elegirCampos(a, CAMPOS_AGENTE_LICENCIAS); }),
    catalogos: getCatalogos()
  };
}
