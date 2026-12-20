#!/usr/bin/env python3
# 2.5.39 (289): Inventarios — tipo de hardware por equipo (selector con
# Otro libre, columna Tipo en Excel, filtro, tarjeta/reporte/PDF/
# etiqueta/página pública) y observaciones editables en la app
# (agregar, editar y al verificar; refrescan el registro público).
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
HTML = ROOT / 'www/index.html'
s = HTML.read_text(encoding='utf-8')

def rep(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, f'esperaba {n} de {old[:80]!r}, hay {c}'
    s = s.replace(old, new)

# ---- Versión visible (3 sitios) ----
rep('2.5.38', '2.5.39', 3)

# ---- Formulario «Agregar equipo a mano»: tipo + otro + observaciones ----
rep("""        <div class="field"><label>Responsable</label><input id="fInvEqResponsable" placeholder="Quién lo tiene"></div>
      </div>""",
"""        <div class="field"><label>Responsable</label><input id="fInvEqResponsable" placeholder="Quién lo tiene"></div>
        <div class="field"><label>Tipo de hardware</label><select id="fInvEqTipo">
          <option value="">Sin especificar</option>
          <option>Computadora/Laptop</option>
          <option>Impresora</option>
          <option>Radio</option>
          <option>Mochila</option>
          <option>Mouse</option>
          <option>Teclado</option>
          <option>Escáner de pistola</option>
          <option>Otro</option>
        </select></div>
        <div class="field" id="fInvEqTipoOtroWrap" hidden><label>Otro tipo (escríbelo)</label><input id="fInvEqTipoOtro" placeholder="Monitor, tablet, cargador…"></div>
        <div class="field full"><label>Observaciones</label><textarea id="fInvEqObservaciones" rows="2" placeholder="Observaciones (opcional)…"></textarea></div>
      </div>""")

rep('encabezados como los de la plantilla: Serie, Equipo, Marca, Modelo, Usuario, Ubicación, Estado y Observaciones (en cualquier orden; las columnas extra se ignoran).',
    'encabezados como los de la plantilla: Serie, Tipo, Equipo, Marca, Modelo, Usuario, Ubicación, Estado y Observaciones (en cualquier orden; Tipo y Observaciones son opcionales y las columnas extra se ignoran).')

# ---- Filtro por tipo junto a los filtros de estado ----
rep("""        <button class="btn-ghost btn-mini" data-inv-filtro="no_encontrado">No encontrados</button>
      </div>""",
"""        <button class="btn-ghost btn-mini" data-inv-filtro="no_encontrado">No encontrados</button>
        <select id="invFiltroTipo" aria-label="Filtrar por tipo de hardware">
          <option value="todos">Todos los tipos</option>
          <option>Computadora/Laptop</option>
          <option>Impresora</option>
          <option>Radio</option>
          <option>Mochila</option>
          <option>Mouse</option>
          <option>Teclado</option>
          <option>Escáner de pistola</option>
          <option>Otro</option>
          <option value="__sin_tipo__">Sin tipo</option>
        </select>
      </div>""")

# ---- Estado del módulo + tipos de hardware ----
rep("""var invFiltro = 'todos';""",
"""var invFiltro = 'todos';
var invFiltroTipo = 'todos';
var invEditandoId = null;
// Ids con el campo de observaciones en pantalla: solo de esos se lee
// el valor al verificar (un equipo no renderizado conserva las suyas).
var invObsEnPantalla = {};""")

rep("""function invRegistroPublico(inv, item) {""",
"""// Tipo de hardware (289): opciones del selector; «Otro» guarda el
// texto libre tal cual (p. ej. Monitor). Los equipos viejos sin tipo
// se muestran sin tipo. En el registro público va como tipoHardware,
// porque `tipo` ya es el discriminador 'inventario-equipo'.
var INV_TIPOS_HARDWARE = ['Computadora/Laptop', 'Impresora', 'Radio',
  'Mochila', 'Mouse', 'Teclado', 'Escáner de pistola', 'Otro'];
function invNormalizarTipoHardware(v) {
  var raw = String(v == null ? '' : v).trim();
  if (!raw) return '';
  var n = raw.toLowerCase().normalize('NFD')
    .replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  var compacto = n.replace(/ /g, '');
  if (n.indexOf('escaner') !== -1 || n.indexOf('scanner') !== -1 ||
      n.indexOf('pistola') !== -1) return 'Escáner de pistola';
  if (n.indexOf('impresora') !== -1 || n.indexOf('printer') !== -1 ||
      n.indexOf('multifuncional') !== -1) return 'Impresora';
  if (n.indexOf('mochila') !== -1) return 'Mochila';
  if (n.indexOf('radio') !== -1) return 'Radio';
  if (n.indexOf('mouse') !== -1 || n.indexOf('raton') !== -1) return 'Mouse';
  if (n.indexOf('teclado') !== -1 || n.indexOf('keyboard') !== -1) return 'Teclado';
  if (n.indexOf('computadora') !== -1 || n.indexOf('laptop') !== -1 ||
      n.indexOf('notebook') !== -1 || n.indexOf('desktop') !== -1 ||
      compacto === 'pc' || compacto === 'cpu') return 'Computadora/Laptop';
  if (compacto === 'otro' || compacto === 'otra') return 'Otro';
  return raw;
}
function invTipoHardwareDe(item) {
  if (!item) return '';
  var t = item.tipoHardware || '';
  if (!t && item.tipo && item.tipo !== 'inventario-equipo') t = item.tipo;
  return invNormalizarTipoHardware(t);
}
function invTipoHardwareOpcionesHtml(actual) {
  var tipo = invNormalizarTipoHardware(actual);
  var esLibre = !!tipo && INV_TIPOS_HARDWARE.indexOf(tipo) === -1;
  var html = '<option value=""' + (!tipo ? ' selected' : '') + '>Sin especificar</option>';
  INV_TIPOS_HARDWARE.forEach(function (op) {
    var sel = (op === tipo || (op === 'Otro' && esLibre)) ? ' selected' : '';
    html += '<option' + sel + '>' + esc(op) + '</option>';
  });
  return html;
}
// Lee el selector de tipo (+ texto de «Otro») de un formulario.
function invLeerTipoHardware(selId, otroId) {
  var sel = document.getElementById(selId);
  var valor = sel ? String(sel.value || '').trim() : '';
  if (valor === 'Otro') {
    var otro = document.getElementById(otroId);
    var texto = otro ? String(otro.value || '').trim() : '';
    return texto ? invNormalizarTipoHardware(texto) : 'Otro';
  }
  return invNormalizarTipoHardware(valor);
}
// Observaciones (289): si viene un valor se aplica; si no, se lee el
// campo de la tarjeta cuando está en pantalla (al verificar).
function invAplicarObservaciones(item, observaciones) {
  if (observaciones !== undefined && observaciones !== null) {
    item.observaciones = String(observaciones).trim();
    return;
  }
  if (invObsEnPantalla[item.id]) {
    var el = document.getElementById('invObs-' + item.id);
    if (el) item.observaciones = String(el.value || '').trim();
  }
}
function invRegistroPublico(inv, item) {""")

rep("""    equipo: item.equipo || '', marca: item.marca || '', modelo: item.modelo || '',""",
"""    equipo: item.equipo || '', tipoHardware: invTipoHardwareDe(item),
    marca: item.marca || '', modelo: item.modelo || '',""")

# ---- Seleccionar inventario: reiniciar filtro por tipo y edición ----
rep("""  invSeleccionado = id;
  invFiltro = 'todos';""",
"""  invSeleccionado = id;
  invFiltro = 'todos';
  invFiltroTipo = 'todos';
  invEditandoId = null;
  var filtroTipoEl = document.getElementById('invFiltroTipo');
  if (filtroTipoEl) filtroTipoEl.value = 'todos';""")

# ---- Nuevo item: tipo de hardware ----
rep("""    equipo: String(datos.equipo || '').trim(),""",
"""    equipo: String(datos.equipo || '').trim(),
    tipoHardware: invNormalizarTipoHardware(datos.tipoHardware || datos.tipo),""")

# ---- Agregar a mano: leer tipo y observaciones del formulario ----
rep("""    ubicacion: (document.getElementById('fInvEqUbicacion') || {}).value,
    responsable: (document.getElementById('fInvEqResponsable') || {}).value
  };""",
"""    ubicacion: (document.getElementById('fInvEqUbicacion') || {}).value,
    responsable: (document.getElementById('fInvEqResponsable') || {}).value,
    tipoHardware: invLeerTipoHardware('fInvEqTipo', 'fInvEqTipoOtro'),
    observaciones: (document.getElementById('fInvEqObservaciones') || {}).value
  };""")

# ---- Editar equipo + guardar observaciones (289) ----
rep("""// Importa la lista del Excel:""",
"""// Editar un equipo ya agregado (289): solo se aplican los campos que
// vienen en datos (equipo, serie, tipoHardware/tipo, ubicación,
// responsable, marca, modelo, observaciones). Guardar refresca el
// registro público del QR vía invSubirItem, igual que verificar.
function invEditarEquipo(itemId, datos, invId) {
  var inv = invFind(invId || invSeleccionado);
  var item = inv && invItemFind(inv.id, itemId);
  if (!item || !datos) return null;
  function tiene(k) { return Object.prototype.hasOwnProperty.call(datos, k); }
  var equipo = tiene('equipo') ? String(datos.equipo || '').trim() : item.equipo;
  var serie = (tiene('serieEsperada') || tiene('serie'))
    ? String(datos.serieEsperada || datos.serie || '').trim() : item.serieEsperada;
  if (!equipo && !serie) {
    showToast('El equipo necesita nombre/modelo o serie.');
    return null;
  }
  item.equipo = equipo;
  item.serieEsperada = serie;
  if (tiene('tipoHardware') || tiene('tipo')) {
    item.tipoHardware = invNormalizarTipoHardware(datos.tipoHardware || datos.tipo);
  }
  if (tiene('ubicacion')) item.ubicacion = String(datos.ubicacion || '').trim();
  if (tiene('responsable')) item.responsable = String(datos.responsable || '').trim();
  if (tiene('marca')) item.marca = String(datos.marca || '').trim();
  if (tiene('modelo')) item.modelo = String(datos.modelo || '').trim();
  if (tiene('observaciones')) {
    item.observaciones = String(datos.observaciones || '').trim();
  }
  item.updatedAt = Date.now();
  if (CLOUD_ENABLED) item.pendienteSync = true;
  invTocar(inv, item);
  invRenderLista();
  invRenderDetalle();
  return item;
}
// Guardar solo las observaciones (botón de la tarjeta o al salir del
// campo): también refresca el registro público si ya tiene QR.
function invGuardarObservaciones(itemId, observaciones, invId) {
  var inv = invFind(invId || invSeleccionado);
  var item = inv && invItemFind(inv.id, itemId);
  if (!item) return null;
  invAplicarObservaciones(item, observaciones);
  item.updatedAt = Date.now();
  if (CLOUD_ENABLED) item.pendienteSync = true;
  invTocar(inv, item);
  invRenderLista();
  invRenderDetalle();
  return item;
}
// Importa la lista del Excel:""")

# ---- Verificar con serie/foto: guardar observaciones del momento ----
rep("""function invVerificarConSerie(itemId, serie, invId) {""",
"""function invVerificarConSerie(itemId, serie, invId, observaciones) {""")
rep("""  item.serieCapturada = serie;""",
"""  invAplicarObservaciones(item, observaciones);
  item.serieCapturada = serie;""")
rep("""function invVerificarConFoto(itemId, foto, invId) {""",
"""function invVerificarConFoto(itemId, foto, invId, observaciones) {""")
rep("""  item.foto = foto;""",
"""  invAplicarObservaciones(item, observaciones);
  item.foto = foto;""")

# ---- Excel: columna Tipo (opcional) ----
rep("""  if (n.indexOf('marca') !== -1 || n.indexOf('fabricante') !== -1) return 'marca';""",
"""  // Columna Tipo (289): tipo de hardware; opcional, la plantilla
  // anterior sin Tipo sigue subiendo tal cual.
  if (n === 'tipo' || n === 'tipohardware' || n === 'tipodehardware' ||
      n === 'tipodeequipo' || n === 'hardware' || n === 'categoria' ||
      n === 'periferico') return 'tipoHardware';
  if (n.indexOf('marca') !== -1 || n.indexOf('fabricante') !== -1) return 'marca';""")
rep("""      n === 'tipo' || n === 'activo') return 'equipo';""",
"""      n === 'activo') return 'equipo';""")
rep("""      eq = {
        equipo: partes.join(' '),""",
"""      eq = {
        // Sin columna Equipo, el Tipo nombra al equipo (p. ej. Radio).
        equipo: partes.join(' ') || celda('tipoHardware'),
        tipoHardware: invNormalizarTipoHardware(celda('tipoHardware')),""")
rep("""        inventario: '', marca: '', modelo: '', observaciones: ''""",
"""        inventario: '', marca: '', modelo: '', observaciones: '', tipoHardware: ''""")

# ---- Reporte Excel: columna Tipo tras Equipo / modelo ----
rep("""  var headers = ['Equipo / modelo', 'Serie esperada', 'Serie capturada', 'Ubicación',""",
"""  var headers = ['Equipo / modelo', 'Tipo', 'Serie esperada', 'Serie capturada', 'Ubicación',""")
rep("""    return [it.equipo || '', it.serieEsperada || '', it.serieCapturada || '',""",
"""    return [it.equipo || '', invTipoHardwareDe(it) || '—',
      it.serieEsperada || '', it.serieCapturada || '',""")

# ---- Reporte PDF: tipo en el detalle ----
rep("""    var detalle = [];
    if (it.serieEsperada) detalle.push('Serie esperada: ' + it.serieEsperada);""",
"""    var detalle = [];
    if (invTipoHardwareDe(it)) detalle.push('Tipo: ' + invTipoHardwareDe(it));
    if (it.serieEsperada) detalle.push('Serie esperada: ' + it.serieEsperada);""")

# ---- Etiqueta Word: tipo en la misma línea del equipo (sin apretar) ----
rep("""    var equipo = String(item.equipo || '').slice(0, 38);""",
"""    var tipoEtiqueta = invTipoHardwareDe(item);
    var equipo = String(item.equipo || '');
    if (tipoEtiqueta && invNormEncabezado(equipo)
        .indexOf(invNormEncabezado(tipoEtiqueta)) === -1) {
      equipo = equipo ? tipoEtiqueta + ' · ' + equipo : tipoEtiqueta;
    }
    equipo = equipo.slice(0, 38);""")

# ---- Render: filtro por tipo, tipo en tarjeta, observaciones y edición ----
rep("""  var activo = document.activeElement;
  if (activo && activo.id && activo.id.indexOf('invSerie-') === 0) return;""",
"""  var activo = document.activeElement;
  if (activo && activo.id && (activo.id.indexOf('invSerie-') === 0 ||
      activo.id.indexOf('invObs-') === 0 ||
      activo.id.indexOf('invEdit') === 0)) return;""")
rep("""  var items = invItemsDe(inv.id).filter(function (it) {
    return invFiltro === 'todos' || it.estado === invFiltro;
  });""",
"""  var items = invItemsDe(inv.id).filter(function (it) {
    if (invFiltro !== 'todos' && it.estado !== invFiltro) return false;
    if (invFiltroTipo === 'todos') return true;
    var tipo = invTipoHardwareDe(it);
    if (invFiltroTipo === '__sin_tipo__') return !tipo;
    if (invFiltroTipo === 'Otro') {
      return !!tipo && INV_TIPOS_HARDWARE.indexOf(tipo) === -1 || tipo === 'Otro';
    }
    return tipo === invFiltroTipo;
  });""")
rep("""  var box = document.getElementById('invItems');
  if (!box) return;""",
"""  var box = document.getElementById('invItems');
  if (!box) return;
  invObsEnPantalla = {};""")
rep("""  box.innerHTML = items.map(function (it) {
    var html = '<div class="card"><b>' + esc(it.equipo || 'Equipo') + '</b> ' + invEstadoBadge(it);
    var datos = [];""",
"""  box.innerHTML = items.map(function (it) {
    invObsEnPantalla[it.id] = true;
    var html = '<div class="card"><b>' + esc(it.equipo || 'Equipo') + '</b> ' + invEstadoBadge(it);
    var datos = [];
    if (invTipoHardwareDe(it)) datos.push('Tipo: ' + invTipoHardwareDe(it));""")

rep("""    html += '<div class="row" style="margin-top:8px">' +
      '<input id="invSerie-' + esc(it.id) + '" placeholder="Serie capturada" value="' +
      esc(it.serieCapturada || '') + '" style="flex:1">' +
      '<button class="btn-green" data-inv-verificar="' + esc(it.id) + '">✅ Verificar</button></div>' +
      '<div class="actions">' +
      '<button class="btn-ghost" data-inv-foto="' + esc(it.id) + '">📷 Tomar foto</button>' +
      (it.foto ? '<button class="btn-ghost" data-inv-ocr="' + esc(it.id) + '">🔍 Leer serie de la foto</button>' : '') +
      '<button class="btn-ghost" data-inv-noencontrado="' + esc(it.id) + '">🚫 No encontrado</button>' +
      (it.estado !== 'pendiente' ? '<button class="btn-ghost" data-inv-desmarcar="' + esc(it.id) + '">↩️ Desmarcar</button>' : '') +
      '<button class="btn-danger" data-inv-eliminar-equipo="' + esc(it.id) + '">Eliminar</button>' +
      '</div></div>';""",
"""    html += '<div class="row" style="margin-top:8px">' +
      '<input id="invSerie-' + esc(it.id) + '" placeholder="Serie capturada" value="' +
      esc(it.serieCapturada || '') + '" style="flex:1">' +
      '<button class="btn-green" data-inv-verificar="' + esc(it.id) + '">✅ Verificar</button></div>' +
      '<div class="field" style="margin-top:8px"><label>Observaciones</label>' +
      '<textarea id="invObs-' + esc(it.id) + '" rows="2" ' +
      'placeholder="Observaciones (opcional)…">' + esc(it.observaciones || '') +
      '</textarea></div>' +
      '<div class="actions">' +
      '<button class="btn-ghost" data-inv-obs="' + esc(it.id) + '">💾 Guardar observaciones</button>' +
      '<button class="btn-ghost" data-inv-editar="' + esc(it.id) + '">✏️ Editar equipo</button>' +
      '<button class="btn-ghost" data-inv-foto="' + esc(it.id) + '">📷 Tomar foto</button>' +
      (it.foto ? '<button class="btn-ghost" data-inv-ocr="' + esc(it.id) + '">🔍 Leer serie de la foto</button>' : '') +
      '<button class="btn-ghost" data-inv-noencontrado="' + esc(it.id) + '">🚫 No encontrado</button>' +
      (it.estado !== 'pendiente' ? '<button class="btn-ghost" data-inv-desmarcar="' + esc(it.id) + '">↩️ Desmarcar</button>' : '') +
      '<button class="btn-danger" data-inv-eliminar-equipo="' + esc(it.id) + '">Eliminar</button>' +
      '</div>';
    if (invEditandoId === it.id) {
      var tipoActual = invTipoHardwareDe(it);
      var tipoLibre = (tipoActual && INV_TIPOS_HARDWARE.indexOf(tipoActual) === -1)
        ? tipoActual : '';
      html += '<div class="panel" style="margin-top:8px"><b>Editar equipo</b>' +
        '<div class="grid2">' +
        '<div class="field"><label>Equipo / modelo</label><input id="invEditEquipo-' + esc(it.id) + '" value="' + esc(it.equipo || '') + '"></div>' +
        '<div class="field"><label>N.º de serie esperado</label><input id="invEditSerie-' + esc(it.id) + '" value="' + esc(it.serieEsperada || '') + '"></div>' +
        '<div class="field"><label>Tipo de hardware</label><select id="invEditTipo-' + esc(it.id) + '">' +
        invTipoHardwareOpcionesHtml(tipoActual) + '</select></div>' +
        '<div class="field" id="invEditTipoOtroWrap-' + esc(it.id) + '"' +
        (tipoActual === 'Otro' || tipoLibre ? '' : ' hidden') +
        '><label>Otro tipo (escríbelo)</label><input id="invEditTipoOtro-' + esc(it.id) +
        '" value="' + esc(tipoLibre) + '" placeholder="Monitor, tablet, cargador…"></div>' +
        '<div class="field"><label>Ubicación</label><input id="invEditUbicacion-' + esc(it.id) + '" value="' + esc(it.ubicacion || '') + '"></div>' +
        '<div class="field"><label>Responsable</label><input id="invEditResponsable-' + esc(it.id) + '" value="' + esc(it.responsable || '') + '"></div>' +
        '<div class="field full"><label>Observaciones</label><textarea id="invEditObs-' + esc(it.id) + '" rows="2" placeholder="Observaciones (opcional)…">' + esc(it.observaciones || '') + '</textarea></div>' +
        '</div><div class="actions">' +
        '<button class="btn-green" data-inv-editar-guardar="' + esc(it.id) + '">💾 Guardar cambios</button>' +
        '<button class="btn-ghost" data-inv-editar-cancelar="' + esc(it.id) + '">Cancelar</button>' +
        '</div></div>';
    }
    html += '</div>';""")

# ---- Handlers: limpiar formulario, filtro tipo, tarjeta ----
rep("""    ['fInvEqEquipo', 'fInvEqSerie', 'fInvEqUbicacion', 'fInvEqResponsable'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = '';
    });""",
"""    ['fInvEqEquipo', 'fInvEqSerie', 'fInvEqUbicacion', 'fInvEqResponsable',
     'fInvEqTipo', 'fInvEqTipoOtro', 'fInvEqObservaciones'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = '';
    });
    var otroWrap = document.getElementById('fInvEqTipoOtroWrap');
    if (otroWrap) otroWrap.hidden = true;""")

rep("""document.getElementById('invItems').addEventListener('click', function (e) {""",
"""document.getElementById('fInvEqTipo').addEventListener('change', function (e) {
  var wrap = document.getElementById('fInvEqTipoOtroWrap');
  if (wrap) wrap.hidden = e.target.value !== 'Otro';
});
document.getElementById('invFiltroTipo').addEventListener('change', function (e) {
  invFiltroTipo = e.target.value || 'todos';
  invRenderDetalle();
});
// Al salir del campo de observaciones se guardan solas (y al verificar
// también se leen de la tarjeta): así no se pierde lo escrito si la
// nube re-renderiza la lista.
document.getElementById('invItems').addEventListener('change', function (e) {
  var id = e.target && e.target.id ? String(e.target.id) : '';
  if (id.indexOf('invObs-') === 0) {
    invGuardarObservaciones(id.slice('invObs-'.length), e.target.value);
    return;
  }
  if (id.indexOf('invEditTipo-') === 0) {
    var itemId = id.slice('invEditTipo-'.length);
    var wrap = document.getElementById('invEditTipoOtroWrap-' + itemId);
    if (wrap) wrap.hidden = e.target.value !== 'Otro';
  }
});
document.getElementById('invItems').addEventListener('click', function (e) {""")

rep("""  if ((id = idDe('data-inv-verificar'))) { invVerificarConSerie(id); return; }""",
"""  if ((id = idDe('data-inv-verificar'))) { invVerificarConSerie(id); return; }
  if ((id = idDe('data-inv-obs'))) {
    invGuardarObservaciones(id);
    showToast('Observaciones guardadas ✓');
    return;
  }
  if ((id = idDe('data-inv-editar'))) {
    invEditandoId = invEditandoId === id ? null : id;
    invRenderDetalle();
    return;
  }
  if ((id = idDe('data-inv-editar-cancelar'))) {
    invEditandoId = null;
    invRenderDetalle();
    return;
  }
  if ((id = idDe('data-inv-editar-guardar'))) {
    var val = function (prefijo) {
      var el = document.getElementById(prefijo + id);
      return el ? el.value : '';
    };
    var guardado = invEditarEquipo(id, {
      equipo: val('invEditEquipo-'), serie: val('invEditSerie-'),
      tipoHardware: invLeerTipoHardware('invEditTipo-' + id, 'invEditTipoOtro-' + id),
      ubicacion: val('invEditUbicacion-'), responsable: val('invEditResponsable-'),
      observaciones: val('invEditObs-')
    });
    if (guardado) {
      invEditandoId = null;
      invRenderDetalle();
      showToast('Equipo actualizado ✓');
    }
    return;
  }""")

HTML.write_text(s, encoding='utf-8')
print('index.html parcheado, líneas:', s.count(chr(10)) + 1)

# ---- Página pública: tipo de hardware ----
PAG = ROOT / 'hosting/public/inventario.html'
p = PAG.read_text(encoding='utf-8')
old = "      ['Equipo', d.equipo],\n"
assert p.count(old) == 1
p = p.replace(old, old + "      ['Tipo de hardware', d.tipoHardware],\n")
PAG.write_text(p, encoding='utf-8')
print('hosting/public/inventario.html parcheado')

# ---- Versiones: gradle + desktop ----
GR = ROOT / 'android/app/build.gradle'
g = GR.read_text(encoding='utf-8')
assert g.count('versionCode 92') == 1 and g.count('versionName "2.5.38"') == 1
GR.write_text(g.replace('versionCode 92', 'versionCode 93')
               .replace('versionName "2.5.38"', 'versionName "2.5.39"'), encoding='utf-8')
DESK = ROOT.parent / 'checklist-desktop/package.json'
d = DESK.read_text(encoding='utf-8')
assert d.count('"version": "2.5.38"') == 1
DESK.write_text(d.replace('"version": "2.5.38"', '"version": "2.5.39"'), encoding='utf-8')
print('versionCode 93 / 2.5.39 en gradle y desktop package.json')
