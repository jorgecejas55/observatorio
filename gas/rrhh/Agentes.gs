// ==============================================================================
// AGENTES.GS — Panel admin de agentes (plan-rrhh.md F3)
// Listado, estado (activo/baja) y datos para exportar el padrón.
// La carga asistida reusa guardarFicha() con { idAgente, modalidad: 'asistida' }.
// ==============================================================================

/** Todas las fichas + estado de su usuario (si tiene). Next calcula completitud y badges. */
function listarAgentes() {
  var usuarios = {};
  leerHoja(SHEETS.USUARIOS).filas.forEach(function (u) { usuarios[u.id_agente] = u; });
  return leerHoja(SHEETS.AGENTES).filas.map(function (a) {
    var u = usuarios[a.id_agente];
    var ficha = sinFilaInterna(a);
    ficha.usuario_activo = u ? esVerdadero(u.activo) && !esVerdadero(u.bloqueado) : null;
    return ficha;
  });
}

/** Alta/baja del agente en el padrón (no borra nada). data: { idAgente, estado, actor } */
function setEstadoAgente(data) {
  if (['activo', 'baja'].indexOf(data.estado) < 0) throw new Error('estado_invalido');
  return conLock(function () {
    var agente = buscarAgente(leerHoja(SHEETS.AGENTES).filas, { idAgente: data.idAgente });
    if (!agente) throw new Error('agente_inexistente');
    actualizarFila(SHEETS.AGENTES, agente, { estado: data.estado, fecha_actualizacion: ahoraIso() });
    registrarAuditoria(data.actor, 'estado_agente', 'agente', agente.id_agente, { estado: data.estado });
    return { id_agente: agente.id_agente, estado: data.estado };
  });
}

/** Padrón completo para el Excel (lo arma Next con DNI/CUIL como texto). */
function datosPadron(data) {
  registrarAuditoria(data.actor, 'exportar_padron', 'planilla', '', null);
  return {
    agentes: listarAgentes(),
    familiares: leerHoja(SHEETS.GRUPO_FAMILIAR).filas.map(function (f) {
      return elegirCampos(f, ['id_agente'].concat(CAMPOS_FAMILIAR));
    }),
    capacitaciones: leerHoja(SHEETS.CAPACITACIONES).filas.map(function (c) {
      return elegirCampos(c, ['id_agente'].concat(CAMPOS_CAPACITACION));
    }),
    catalogos: getCatalogos()
  };
}
