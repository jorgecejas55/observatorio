// ==============================================================================
// CONFIGURACION.GS — Artículos y catálogos (plan-rrhh.md §3 "Configuración", F4)
// Alta y edición con upsert; nunca se borra (se desactiva con activo = FALSE).
// Cada cambio invalida la caché de catálogos.
// ==============================================================================

var TIPOS_ARTICULO = ['licencia', 'franquicia'];
var TIPOS_CATALOGO = ['agrupamiento'];

/** Todo, incluidos los inactivos (la pantalla de configuración los muestra). */
function getConfiguracion() {
  var ordenar = function (filas) {
    return filas.sort(function (a, b) { return (Number(a.orden) || 0) - (Number(b.orden) || 0); });
  };
  return {
    articulos: ordenar(leerHoja(SHEETS.ARTICULOS).filas).map(function (a) {
      return elegirCampos(a, HEADERS[SHEETS.ARTICULOS]);
    }),
    catalogos: ordenar(leerHoja(SHEETS.CATALOGOS).filas).map(function (c) {
      return elegirCampos(c, HEADERS[SHEETS.CATALOGOS]);
    })
  };
}

/** Actualiza la fila que cumple `coincide` o agrega una nueva al final. */
function upsertFila(nombreHoja, coincide, valores) {
  var existente = leerHoja(nombreHoja).filas.filter(coincide)[0];
  if (existente) actualizarFila(nombreHoja, existente, valores);
  else agregarFilas(nombreHoja, [valores]);
  return existente ? 'editar' : 'crear';
}

/** data: { codigo, etiqueta, descripcion, tipo, orden, activo, actor } */
function guardarArticulo(data) {
  if (!data.codigo || !data.etiqueta || TIPOS_ARTICULO.indexOf(data.tipo) < 0) throw new Error('datos_invalidos');
  return conLock(function () {
    var valores = elegirCampos(data, HEADERS[SHEETS.ARTICULOS]);
    valores.activo = data.activo ? 'TRUE' : 'FALSE';
    var operacion = upsertFila(SHEETS.ARTICULOS, function (a) { return a.codigo === data.codigo; }, valores);
    cacheInvalidar([CLAVE_CACHE_CATALOGOS]);
    registrarAuditoria(data.actor, operacion + '_articulo', 'articulo', data.codigo, valores);
    return valores;
  });
}

/** data: { tipo, valor, orden, activo, actor } — la clave es tipo + valor. */
function guardarCatalogo(data) {
  if (!data.valor || TIPOS_CATALOGO.indexOf(data.tipo) < 0) throw new Error('datos_invalidos');
  return conLock(function () {
    var valores = elegirCampos(data, HEADERS[SHEETS.CATALOGOS]);
    valores.activo = data.activo ? 'TRUE' : 'FALSE';
    var operacion = upsertFila(SHEETS.CATALOGOS, function (c) {
      return c.tipo === data.tipo && c.valor === data.valor;
    }, valores);
    cacheInvalidar([CLAVE_CACHE_CATALOGOS]);
    registrarAuditoria(data.actor, operacion + '_catalogo', 'catalogo', data.tipo + ':' + data.valor, valores);
    return valores;
  });
}
