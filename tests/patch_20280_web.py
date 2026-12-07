# Parche web 2.5.30: nuevo módulo "Creación de usuarios de Alfalab",
# espejo del módulo de Responsivas (262-265).
# 1) www/index.html: botón en Inicio tras btnGoResp, vista viewAlfalab
#    espejo de viewResp, JS espejo con prefijo `alf`, décima entrada en
#    MODULOS, guarda de ruta genérica (solo línea hidden + hook), y
#    versión 2.5.29 -> 2.5.30 en los 3 sitios.
# 2) www/cloud/firebase.js: crearUsuarioAlfalab /
#    subscribeUsuariosAlfalab / archivarUsuarioAlfalab + exports
#    (colección usuariosAlfalab, estado 'pendiente', datos null).
# 3) firestore.rules: match /usuariosAlfalab/{id} espejo de
#    /responsivas/{id} con los 5 campos no vacíos en el llenado público.
# 4) hosting/public/alfalab.html: clon de responsiva.html con los
#    5 campos en dos secciones y textos adaptados.
# 5) Versionado: gradle versionCode 84 / "2.5.30", desktop package.json
#    "2.5.30". No se toca ios/App/App.xcodeproj/project.pbxproj.
# Uso: python3 patch_20280_web.py (corre desde tests/)
import os

BASE = '/home/hatch/workspace/android/checklist-cloud'
DESK = '/home/hatch/workspace/android/checklist-desktop'


def rep(path, old, new, n=1):
    s = open(path, encoding='utf-8').read()
    c = s.count(old)
    assert c == n, 'NO ENCONTRADO x%d (esperado %d) en %s: %r' % (c, n, path, old[:120])
    open(path, 'w', encoding='utf-8').write(s.replace(old, new))


def ins_after(path, anchor, block, n=1):
    s = open(path, encoding='utf-8').read()
    c = s.count(anchor)
    assert c == n, 'ANCLA x%d (esperado %d) en %s: %r' % (c, n, path, anchor[:120])
    open(path, 'w', encoding='utf-8').write(s.replace(anchor, anchor + block, 1))


def ins_before(path, anchor, block, n=1):
    s = open(path, encoding='utf-8').read()
    c = s.count(anchor)
    assert c == n, 'ANCLA x%d (esperado %d) en %s: %r' % (c, n, path, anchor[:120])
    open(path, 'w', encoding='utf-8').write(s.replace(anchor, block + anchor, 1))


IDX = os.path.join(BASE, 'www/index.html')

# --- (0) Versión 2.5.29 -> 2.5.30 en los 3 sitios.
s = open(IDX, encoding='utf-8').read()
assert s.count('2.5.29') == 3, 'sitios de versión: %d' % s.count('2.5.29')
assert '2.5.30' not in s
open(IDX, 'w', encoding='utf-8').write(s.replace('2.5.29', '2.5.30'))
print('versión 2.5.30 en 3 sitios')

# --- (1) Botón en Inicio tras btnGoResp.
ins_after(IDX,
    '      <button class="menu-btn green" id="btnGoResp"><span class="ic">📋</span><span>Responsiva<small>formulario para el colaborador</small></span></button>\n',
    '      <button class="menu-btn green" id="btnGoAlfalab"><span class="ic">👤</span><span>Creación de usuarios de Alfalab<small>alta de usuario con referencia</small></span></button>\n')

# --- (2) Vista viewAlfalab espejo de viewResp, antes de viewAcuse.
VIEW_ALF = r'''  <div id="viewAlfalab" hidden>
    <div class="card">
      <b>Creación de usuarios de Alfalab</b>
      <div class="share-note">Formulario para crear un usuario de Alfalab: se envía por WhatsApp al número configurado. No se guarda en la nube; el borrador y el número se guardan solo en este teléfono.</div>
    </div>
    <div class="panel" id="alfFormBox">
      <b>Usuario nuevo</b>
      <div class="field"><label>Nombre Completo *</label><input id="fAlf-nombre" placeholder="Nombre completo del usuario nuevo"></div>
      <div class="field"><label>Departamento *</label><input id="fAlf-departamento" placeholder="Departamento"></div>
      <div class="field"><label>Área *</label><input id="fAlf-area" placeholder="Área"></div>
      <b>Usuario de referencia</b>
      <div class="field"><label>Clave (usuario) *</label><input id="fAlf-clave" placeholder="Clave del usuario de referencia"></div>
      <div class="field"><label>Nombre completo *</label><input id="fAlf-refnombre" placeholder="Nombre completo del usuario de referencia"></div>
      <div class="field"><label>Número de WhatsApp para enviar el formulario</label><input id="fAlf-wa" type="tel" placeholder="Ej. 5512345678 (10 dígitos)"></div>
      <div class="share-note">El número de WhatsApp se guarda solo en este teléfono, no se manda a la nube. Si está vacío, al enviar se te pedirá elegir el contacto en WhatsApp.</div>
      <div class="share-note">Por favor llena tus datos para la creación de tu usuario de Alfalab</div>
      <div class="actions">
        <button class="btn-green" id="btnAlfEnviar">📲 Enviar por WhatsApp</button>
        <button class="btn-green" id="btnAlfBlanco">📤 Enviar formulario en blanco</button>
        <button class="btn-ghost" id="btnAlfGuardar">💾 Guardar y cerrar</button>
        <button class="btn-ghost" id="btnAlfLimpiar">Limpiar</button>
      </div>
    </div>
    <div class="panel">
      <b>Solicitudes enviadas</b>
      <div class="share-note">Las solicitudes en blanco que enviaste por WhatsApp. Cuando el colaborador llena el formulario en la página, aparece aquí como «Llenada» con sus datos; no hace falta recargar.</div>
      <div id="alfList"><div class="empty">Aún no hay solicitudes enviadas.</div></div>
    </div>
    <div class="panel">
      <button class="btn-ghost" id="btnAlfVerAnt">📂 Ver solicitudes anteriores</button>
      <div id="alfArchBox" hidden>
        <b>Solicitudes archivadas</b>
        <div class="share-note">Archivar no borra nada: la solicitud se puede restaurar a la lista principal.</div>
        <div id="alfArchList"></div>
      </div>
    </div>
  </div>
'''
ins_before(IDX, '  <div id="viewAcuse" hidden>', VIEW_ALF)

# --- (3) JS espejo con prefijo `alf`, antes del comentario (268) Acuse.
JS_ALF = r'''// (280) Creación de usuarios de Alfalab: espejo del módulo de
// Responsivas (262-265). Formulario con dos secciones — Usuario nuevo
// (Nombre Completo, Departamento, Área) y Usuario de referencia
// (Clave, Nombre completo) — que se envía por WhatsApp al número
// configurado, o EN BLANCO por enlace (alfalab.html?id=<id>) para que
// el colaborador lo llene en una página pública y aparezca llenado en
// «Solicitudes enviadas». El formulario directo NO se guarda en la
// nube: solo vive en este teléfono como borrador en localStorage
// (ALF_BORRADOR_KEY), que se guarda con «Guardar y cerrar» aunque esté
// incompleto, se restaura al abrir la vista y se borra al enviar o al
// Limpiar. El número de WhatsApp persiste aparte, en su propia clave
// (ALF_WA_KEY). Los 5 campos son obligatorios; los que falten se marcan
// con .campo-falta y el toast los nombra (mismo patrón que
// Mantenimientos y Responsivas).
var ALF_WA_KEY = 'checklist-soporte-alf-wa-v1';
var ALF_BORRADOR_KEY = 'checklist-soporte-alf-borrador-v1';
var ALF_CAMPOS = [
  ['fAlf-nombre', 'Nombre Completo'],
  ['fAlf-departamento', 'Departamento'],
  ['fAlf-area', 'Área'],
  ['fAlf-clave', 'Clave (usuario)'],
  ['fAlf-refnombre', 'Nombre completo (referencia)'],
];
function alfCargarWa() {
  var el = document.getElementById('fAlf-wa');
  if (!el) return;
  try { el.value = localStorage.getItem(ALF_WA_KEY) || ''; } catch (e) { el.value = ''; }
}
function alfGuardarBorrador() {
  var d = {};
  ALF_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    d[c[0]] = el ? el.value : '';
  });
  try { localStorage.setItem(ALF_BORRADOR_KEY, JSON.stringify(d)); } catch (e) {}
}
function alfCargarBorrador() {
  var d = null;
  try { d = JSON.parse(localStorage.getItem(ALF_BORRADOR_KEY) || 'null'); } catch (e) { d = null; }
  if (!d) return;
  ALF_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    if (el) el.value = d[c[0]] || '';
  });
}
function alfBorrarBorrador() {
  try { localStorage.removeItem(ALF_BORRADOR_KEY); } catch (e) {}
}
function alfGuardarYCerrar() {
  alfGuardarBorrador();
  showToast('Solicitud guardada');
  showVista('inicio');
}
// Tras enviar (con número o sin él): la solicitud ya se fue, el
// borrador se borra y el formulario queda vacío para la próxima.
function alfDespuesDeEnviar() {
  alfBorrarBorrador();
  ALF_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    if (el) { el.value = ''; el.classList.remove('campo-falta'); }
  });
}
function alfTexto() {
  var hoy = new Date();
  var fecha = hoy.getDate() + '/' + (hoy.getMonth() + 1) + '/' + hoy.getFullYear();
  var lines = ['Creación de usuario de Alfalab — Checklist de Soporte', 'Fecha: ' + fecha];
  ALF_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    lines.push(c[1] + ': ' + (el ? el.value.trim() : ''));
  });
  return lines.join('\n');
}
function alfEnviar() {
  var faltan = [];
  ALF_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    if (!el) return;
    if (!el.value.trim()) { el.classList.add('campo-falta'); faltan.push(c[1]); }
  });
  if (faltan.length) { showToast('Faltan: ' + faltan.join(', ') + '.'); return; }
  var waEl = document.getElementById('fAlf-wa');
  var num = mantWaNumber(waEl ? waEl.value : '');
  if (waEl && waEl.value.trim() && num.length < 10) { showToast('El número de WhatsApp debe tener al menos 10 dígitos.'); return; }
  var texto = alfTexto();
  if (!num) {
    showToast('No hay número de WhatsApp guardado: elige el contacto en WhatsApp.');
    shareText(texto);
    alfDespuesDeEnviar();
    return;
  }
  window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(texto), '_blank');
  alfDespuesDeEnviar();
}
function alfLimpiar() {
  alfBorrarBorrador();
  ALF_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    if (el) { el.value = ''; el.classList.remove('campo-falta'); }
  });
}
// Solicitudes en blanco por WhatsApp: mismo patrón que la firma de
// Mantenimientos y que las Responsivas en blanco (263). Se crea el
// documento en Firestore (estado 'pendiente', sin datos) y se comparte
// el enlace público alfalab.html?id=<id>; el colaborador lo llena en
// la página web y la lista se actualiza sola por la suscripción. Nada
// de borrador local para esto: el documento vive en la nube desde que
// se crea. El enlace se manda AL NÚMERO del campo #fAlf-wa (mismo
// normalizador mantWaNumber que el envío directo: 10 dígitos →
// prefijo 52). Sin número o inválido, cae al chooser wa.me/?text=.
var ALF_URL_BASE = 'https://checklist-soporte.web.app/alfalab.html';
var alfalabSolicitudes = [];
var alfMostrarArchivadas = false;
var cloudAlfUnsub = null;
var ALF_DATOS_KEYS = {
  'fAlf-nombre': 'nombre',
  'fAlf-departamento': 'departamento',
  'fAlf-area': 'area',
  'fAlf-clave': 'clave',
  'fAlf-refnombre': 'refNombre'
};
function alfUrl(r) { return ALF_URL_BASE + '?id=' + encodeURIComponent(r.id); }
function alfDatosTexto(r) {
  var d = (r && r.datos) || {};
  var lines = ['Creación de usuario de Alfalab — Checklist de Soporte'];
  ALF_CAMPOS.forEach(function (c) {
    lines.push(c[1] + ': ' + (d[ALF_DATOS_KEYS[c[0]]] || ''));
  });
  return lines.join('\n');
}
function alfSuscribir() {
  if (!CLOUD_ENABLED || !window.Cloud || !window.Cloud.subscribeUsuariosAlfalab) return;
  if (cloudAlfUnsub) return;
  cloudAlfUnsub = window.Cloud.subscribeUsuariosAlfalab(function (docs) {
    alfalabSolicitudes = docs || [];
    renderAlfList();
  }, cloudRole === 'admin' ? null : (cloudUser ? cloudUser.uid : null));
}
function alfEnviarEnBlanco() {
  if (!CLOUD_ENABLED || !window.Cloud || !window.Cloud.crearUsuarioAlfalab) {
    showToast('La solicitud en blanco necesita conexión a la nube.');
    return Promise.resolve(false);
  }
  return Promise.resolve(window.Cloud.crearUsuarioAlfalab(technicianName())).then(function (id) {
    if (!id) { showToast('No se pudo crear la solicitud.'); return false; }
    var url = ALF_URL_BASE + '?id=' + encodeURIComponent(id);
    var texto = 'Por favor llena tus datos para la creación de tu usuario de Alfalab: ' + url;
    var waEl = document.getElementById('fAlf-wa');
    var num = mantWaNumber(waEl ? waEl.value : '');
    if (!num || num.length < 10) {
      window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
      showToast('No hay número de WhatsApp configurado, elige el contacto.');
      return true;
    }
    window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(texto), '_blank');
    showToast('Solicitud creada, enviada al número de WhatsApp.');
    return true;
  }).catch(function () {
    showToast('No se pudo crear la solicitud. Revisa tu conexión.');
    return false;
  });
}
function alfEstadoLabel(r) {
  if (r.estado === 'llenada') return 'Llenada' + (r.llenadoEn ? ' · ' + fmtDate(r.llenadoEn) : '');
  return 'Pendiente';
}
// (280) Tarjeta de solicitud: la activa trae «📥 Archivar», la
// archivada trae «↩️ Restaurar» y la fecha de archivado. Mismos datos
// y estado en ambas.
function alfCardHtml(r, archivada) {
  var llenada = r.estado === 'llenada' && r.datos;
  var html = '<div class="card"><b>Solicitud Alfalab · ' + esc(alfEstadoLabel(r)) + '</b>' +
    '<div class="sub">Creada por ' + esc(r.creadoPorNombre || '—') + (r.creadoEn ? ' · ' + fmtDate(r.creadoEn) : '') + '</div>';
  if (archivada) {
    html += '<div class="sub">Archivada' + (r.archivadoEn ? ' · ' + fmtDate(r.archivadoEn) : '') + '</div>';
  }
  var finBtn = archivada
    ? '<button class="btn-ghost" data-alf-restaurar="' + esc(r.id) + '">↩️ Restaurar</button>'
    : '<button class="btn-ghost" data-alf-archivar="' + esc(r.id) + '">📥 Archivar</button>';
  if (llenada) {
    html += '<div class="sub">' + ALF_CAMPOS.map(function (c) {
      return esc(c[1]) + ': ' + esc(r.datos[ALF_DATOS_KEYS[c[0]]] || '—');
    }).join('<br>') + '</div>';
    html += '<div class="actions"><button class="btn-green" data-alf-wa="' + esc(r.id) + '">📲 Compartir por WhatsApp</button>' +
      '<button class="btn-dark" data-alf-mail="' + esc(r.id) + '">✉️ Enviar por correo</button>' +
      '<button class="btn-dark" data-alf-xlsx="' + esc(r.id) + '">💾 Guardar en Excel</button>' + finBtn + '</div>';
  } else {
    html += '<div class="sub">Pendiente de llenar por el colaborador.</div>' +
      '<div class="actions"><button class="btn-dark" data-alf-copy="' + esc(r.id) + '">🔗 Copiar enlace</button>' + finBtn + '</div>';
  }
  return html + '</div>';
}
function renderAlfList() {
  var box = document.getElementById('alfList');
  if (!box) return;
  var activas = alfalabSolicitudes.filter(function (r) { return !r.archivado; });
  var archivadas = alfalabSolicitudes.filter(function (r) { return !!r.archivado; });
  if (!activas.length) { box.innerHTML = '<div class="empty">Aún no hay solicitudes enviadas.</div>'; }
  else {
    var list = activas.slice().sort(function (a, b) { return (b.creadoEn || 0) - (a.creadoEn || 0); });
    box.innerHTML = list.map(function (r) { return alfCardHtml(r, false); }).join('');
  }
  var archBox = document.getElementById('alfArchBox');
  var archList = document.getElementById('alfArchList');
  if (archBox) archBox.hidden = !alfMostrarArchivadas;
  if (archList) {
    if (!alfMostrarArchivadas) { archList.innerHTML = ''; }
    else if (!archivadas.length) { archList.innerHTML = '<div class="empty">No hay solicitudes archivadas.</div>'; }
    else {
      var alist = archivadas.slice().sort(function (a, b) { return (b.archivadoEn || b.creadoEn || 0) - (a.archivadoEn || a.creadoEn || 0); });
      archList.innerHTML = alist.map(function (r) { return alfCardHtml(r, true); }).join('');
    }
  }
}
function alfArchivar(id, archivado) {
  if (!CLOUD_ENABLED || !window.Cloud || !window.Cloud.archivarUsuarioAlfalab) {
    showToast('Archivar necesita conexión a la nube.');
    return Promise.resolve(false);
  }
  return Promise.resolve(window.Cloud.archivarUsuarioAlfalab(id, archivado)).then(function () {
    showToast(archivado ? 'Solicitud archivada.' : 'Solicitud restaurada.');
    return true;
  }).catch(function () {
    showToast(archivado ? 'No se pudo archivar la solicitud. Revisa tu conexión.' : 'No se pudo restaurar la solicitud. Revisa tu conexión.');
    return false;
  });
}
function alfEnviarCorreo(r) {
  var d = (r && r.datos) || {};
  window.location.href = 'mailto:?subject=' + encodeURIComponent('Creación de usuario de Alfalab: ' + (d.nombre || '')) + '&body=' + encodeURIComponent(alfDatosTexto(r));
}
function alfCopiarEnlace(r) {
  var url = alfUrl(r);
  var texto = 'Llena tus datos para la creación de tu usuario de Alfalab aquí: ' + url;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      Promise.resolve(navigator.clipboard.writeText(url)).then(function () {
        showToast('Enlace copiado.');
      }).catch(function () {
        window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
      });
      return;
    }
  } catch (e) {}
  window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
}
// Excel real (.xlsx) de una solicitud llenada, con el mismo patrón
// buildXlsxFromTable que el resto de la app: Capacitor Share si está,
// si no descarga por <a>, si no toast honesto.
function alfXlsxBlob(r) {
  var d = (r && r.datos) || {};
  var headers = ['Nombre Completo', 'Departamento', 'Área', 'Clave (usuario)', 'Nombre completo (referencia)'];
  var row = [d.nombre || '', d.departamento || '', d.area || '', d.clave || '', d.refNombre || ''];
  return buildXlsxFromTable(headers, [row], 'Alfalab');
}
async function alfGuardarExcel(r) {
  var d = (r && r.datos) || {};
  var name = 'alfalab-' + (cleanName(d.nombre) || 'usuario') + '.xlsx';
  var blob = alfXlsxBlob(r);
  try {
    var Plugins = window.Capacitor && window.Capacitor.Plugins;
    if (!Plugins || !Plugins.Filesystem || !Plugins.Share) throw new Error('share-no-disponible');
    var base64 = await blobToBase64(blob);
    var saved = await Plugins.Filesystem.writeFile({ path: name, data: base64, directory: 'CACHE' });
    await Plugins.Share.share({
      title: 'Checklist de Soporte',
      text: 'Creación de usuario de Alfalab — Checklist de Soporte.',
      url: saved.uri,
      dialogTitle: 'Guardar en Excel'
    });
  } catch (e) {
    try {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      showToast('Excel descargado: ' + name);
    } catch (e2) { showToast('No se pudo guardar el Excel.'); }
  }
}
document.getElementById('fAlf-wa').addEventListener('input', function (e) {
  try { localStorage.setItem(ALF_WA_KEY, e.target.value); } catch (err) {}
});
// Quitar la marca roja al escribir o cambiar el campo (patrón 255).
['input', 'change'].forEach(function (ev) {
  document.getElementById('alfFormBox').addEventListener(ev, function (e) {
    var t = e.target;
    if (!t || !t.classList) return;
    t.classList.remove('campo-falta');
  });
});
document.getElementById('btnAlfEnviar').addEventListener('click', function () { alfEnviar(); });
document.getElementById('btnAlfBlanco').addEventListener('click', function () { alfEnviarEnBlanco(); });
function alfListClick(e) {
  var t = e.target;
  var q = function (attr) { var el = t.closest('[' + attr + ']'); return el ? el.getAttribute(attr) : null; };
  var id = q('data-alf-wa') || q('data-alf-mail') || q('data-alf-xlsx') || q('data-alf-copy') || q('data-alf-archivar') || q('data-alf-restaurar');
  if (!id) return;
  var r = null;
  alfalabSolicitudes.forEach(function (x) { if (x.id === id) r = x; });
  if (!r) return;
  if (t.closest('[data-alf-wa]')) { shareText(alfDatosTexto(r)); return; }
  if (t.closest('[data-alf-mail]')) { alfEnviarCorreo(r); return; }
  if (t.closest('[data-alf-xlsx]')) { alfGuardarExcel(r); return; }
  if (t.closest('[data-alf-copy]')) { alfCopiarEnlace(r); return; }
  if (t.closest('[data-alf-archivar]')) {
    showConfirm('¿Archivar esta solicitud? Podrás verla en Solicitudes anteriores.').then(function (ok) {
      if (!ok) return;
      alfArchivar(id, true);
    });
    return;
  }
  if (t.closest('[data-alf-restaurar]')) { alfArchivar(id, false); return; }
}
document.getElementById('alfList').addEventListener('click', alfListClick);
document.getElementById('alfArchList').addEventListener('click', alfListClick);
document.getElementById('btnAlfVerAnt').addEventListener('click', function () {
  alfMostrarArchivadas = !alfMostrarArchivadas;
  renderAlfList();
});
document.getElementById('btnAlfGuardar').addEventListener('click', function () { alfGuardarYCerrar(); });
document.getElementById('btnAlfLimpiar').addEventListener('click', function () { alfLimpiar(); });
alfCargarWa();
'''
ins_before(IDX, '// (268) Acuse Sistemas y Carta Responsiva FO-SI-10: dos formularios', JS_ALF)

# --- (4) MODULOS: décima entrada + comentarios (279) -> (280) / 10 módulos.
rep(IDX,
    '// (279) Módulos activables por el admin: las 9 secciones de Inicio',
    '// (280) Módulos activables por el admin: las 10 secciones de Inicio')
ins_after(IDX,
    "  { id: 'resp', vista: 'resp', btn: 'btnGoResp', view: 'viewResp', nombre: 'Responsiva' },\n",
    "  { id: 'alfalab', vista: 'alfalab', btn: 'btnGoAlfalab', view: 'viewAlfalab', nombre: 'Creación de usuarios de Alfalab' },\n")
rep(IDX,
    '  // (279) Si el usuario estaba dentro de un módulo que acaban de',
    '  // (280) Si el usuario estaba dentro de un módulo que acaban de')
rep(IDX,
    '  // (279) Módulo desactivado por el admin: el usuario normal vuelve',
    '  // (280) Módulo desactivado por el admin: el usuario normal vuelve')

# --- (5) showVista: línea hidden + hook de la vista alfalab.
ins_after(IDX,
    "  document.getElementById('viewResp').hidden = v !== 'resp';\n",
    "  document.getElementById('viewAlfalab').hidden = v !== 'alfalab';\n")
ins_after(IDX,
    "  if (v === 'resp') { respCargarWa(); respCargarBorrador(); respActualizarBtnCarta(); respSuscribir(); renderRespList(); }\n",
    "  if (v === 'alfalab') { alfCargarWa(); alfCargarBorrador(); alfSuscribir(); renderAlfList(); }\n")

# --- (6) Listener del botón de Inicio.
ins_after(IDX,
    "document.getElementById('btnGoResp').addEventListener('click', function () { showVista('resp'); });\n",
    "document.getElementById('btnGoAlfalab').addEventListener('click', function () { showVista('alfalab'); });\n")

print('index.html parcheado: botón, vista, JS alf, MODULOS 10, showVista, listener')

# --- firebase.js: funciones + exports.
FB = os.path.join(BASE, 'www/cloud/firebase.js')
FB_ALF = r'''// Creación de usuarios de Alfalab (2.5.30): espejo de Responsivas en
// blanco (2.5.13). El técnico crea el documento (estado 'pendiente',
// sin datos) y comparte el enlace público alfalab.html?id=<id>; el
// colaborador lo llena sin sesión y la app lo ve llegar por la
// suscripción. El id aleatorio del documento es el secreto del enlace.
// uidOpcional filtra por creadoPor (lo usan los usuarios normales para
// que las reglas permitan la lectura); sin él el admin suscribe todo.
async function crearUsuarioAlfalab(creadoPorNombre) {
  const u = auth.currentUser;
  if (!u) throw new Error('no-auth');
  const ref = doc(collection(db, 'usuariosAlfalab'));
  await setDoc(ref, {
    creadoPor: u.uid,
    creadoPorNombre: creadoPorNombre || u.email || '',
    creadoEn: Date.now(),
    estado: 'pendiente',
    datos: null
  });
  return ref.id;
}

function subscribeUsuariosAlfalab(cb, uidOpcional) {
  const q = uidOpcional
    ? query(collection(db, 'usuariosAlfalab'), where('creadoPor', '==', uidOpcional))
    : collection(db, 'usuariosAlfalab');
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => Object.assign({ id: d.id }, d.data()))),
    (err) => console.warn('[Cloud] Error en snapshot de usuariosAlfalab:', err)
  );
}

// Archivar solicitudes de Alfalab (2.5.30): espejo de archivarResponsiva
// (2.5.14): archivar NO borra nada; solo marca archivado + archivadoEn
// (restaurar pone archivado=false y archivadoEn=null).
async function archivarUsuarioAlfalab(id, archivado) {
  return updateDoc(doc(db, 'usuariosAlfalab', id), archivado
    ? { archivado: true, archivadoEn: Date.now() }
    : { archivado: false, archivadoEn: null });
}

'''
ins_before(FB, '// Acuses de Sistemas (2.5.16; SIN folio desde 2.5.20): acuse de', FB_ALF)
rep(FB, '  archivarResponsiva,\n',
    '  archivarResponsiva,\n  crearUsuarioAlfalab,\n  subscribeUsuariosAlfalab,\n  archivarUsuarioAlfalab,\n')
print('firebase.js parcheado')

# --- firestore.rules: match /usuariosAlfalab/{id}.
RULES = os.path.join(BASE, 'firestore.rules')
RULES_ALF = r'''    // Creación de usuarios de Alfalab (2.5.30): espejo de Responsivas.
    // El técnico crea la solicitud (estado 'pendiente', sin datos) y
    // comparte el enlace público alfalab.html?id=<id>; el colaborador
    // la llena sin sesión y la app la ve llegar por la suscripción.
    // Un usuario normal solo ve las que creó (creadoPor propio); el
    // admin ve todas. La lectura por id es pública para que la página
    // (sin sesión) pueda mostrar el formulario: el id del documento
    // es el secreto. Crear: usuario activo con su propio creadoPor y
    // estado 'pendiente'. Actualizar: admin o propio, o el llenado
    // público que solo toca 'datos', 'estado' (a 'llenada') y
    // 'llenadoEn', con los 5 campos de datos no vacíos. Borrar: admin
    // o propio.
    match /usuariosAlfalab/{id} {
      allow list: if isActive() && (isAdmin() || resource.data.creadoPor == request.auth.uid);
      allow get: if true;
      allow create: if isActive() && request.resource.data.creadoPor == request.auth.uid
        && request.resource.data.estado == 'pendiente';
      allow update: if (isActive() && (isAdmin() || resource.data.creadoPor == request.auth.uid))
        || (request.resource.data.diff(resource.data).changedKeys().hasOnly(['datos', 'estado', 'llenadoEn'])
          && request.resource.data.estado == 'llenada'
          && request.resource.data.datos.nombre is string && request.resource.data.datos.nombre.size() > 0
          && request.resource.data.datos.departamento is string && request.resource.data.datos.departamento.size() > 0
          && request.resource.data.datos.area is string && request.resource.data.datos.area.size() > 0
          && request.resource.data.datos.clave is string && request.resource.data.datos.clave.size() > 0
          && request.resource.data.datos.refNombre is string && request.resource.data.datos.refNombre.size() > 0);
      allow delete: if isActive() && (isAdmin() || resource.data.creadoPor == request.auth.uid);
    }

'''
ins_before(RULES, '    // Acuses de Sistemas (2.5.16): acuse de recibido de documentos,', RULES_ALF)
print('firestore.rules parcheado')

# --- hosting/public/alfalab.html: clon de responsiva.html.
RESP = os.path.join(BASE, 'hosting/public/responsiva.html')
ALF = os.path.join(BASE, 'hosting/public/alfalab.html')
h = open(RESP, encoding='utf-8').read()
subs = [
    ('<title>Responsiva — Checklist de Soporte</title>',
     '<title>Creación de usuario de Alfalab — Checklist de Soporte</title>'),
    ('<h1>Responsiva</h1>', '<h1>Creación de usuario de Alfalab</h1>'),
    ('<p>Por favor llena tus datos para crear tu responsiva</p>',
     '<p>Por favor llena tus datos para la creación de tu usuario de Alfalab</p>'),
    ('Cargando la responsiva…', 'Cargando la solicitud…'),
    ('✔ Esta responsiva ya fue llenada. No es necesario llenarla de nuevo.',
     '✔ Esta solicitud ya fue llenada. No es necesario llenarla de nuevo.'),
    ('✔ Gracias, tu responsiva quedó registrada.',
     '✔ Gracias, tu solicitud quedó registrada.'),
    ('Tus datos solo se usan para la responsiva del equipo.',
     'Tus datos solo se usan para la creación de tu usuario de Alfalab.'),
    ("Falta el identificador de la responsiva en el enlace. Abre el enlace completo que te compartió el técnico.",
     "Falta el identificador de la solicitud en el enlace. Abre el enlace completo que te compartió el técnico."),
    ('No se pudo cargar el servicio de responsiva. Revisa tu conexión e inténtalo de nuevo.',
     'No se pudo cargar el servicio de Alfalab. Revisa tu conexión e inténtalo de nuevo.'),
    ('No se pudo iniciar el servicio de responsiva. Inténtalo de nuevo.',
     'No se pudo iniciar el servicio de Alfalab. Inténtalo de nuevo.'),
    ('No se encontró la responsiva. Es posible que el enlace esté incompleto o la responsiva ya no exista.',
     'No se encontró la solicitud. Es posible que el enlace esté incompleto o la solicitud ya no exista.'),
    ('No tienes permiso para ver esta responsiva. Pídele al técnico que te comparta de nuevo el enlace.',
     'No tienes permiso para ver esta solicitud. Pídele al técnico que te comparta de nuevo el enlace.'),
    ('No se pudo cargar la responsiva. Revisa tu conexión e inténtalo de nuevo.',
     'No se pudo cargar la solicitud. Revisa tu conexión e inténtalo de nuevo.'),
    ('No se pudo guardar tu responsiva. Revisa tu conexión e inténtalo de nuevo.',
     'No se pudo guardar tu solicitud. Revisa tu conexión e inténtalo de nuevo.'),
    ('No se pudo guardar tu responsiva (permiso denegado). Avísale al técnico para que revise el enlace.',
     'No se pudo guardar tu solicitud (permiso denegado). Avísale al técnico para que revise el enlace.'),
    ('Completa los campos marcados para poder enviar tu responsiva.',
     'Completa los campos marcados para poder enviar tu solicitud.'),
    ("console.error('[responsiva] Error al guardar:', err);",
     "console.error('[alfalab] Error al guardar:', err);"),
    ("console.error('[responsiva] Error al cargar:', err);",
     "console.error('[alfalab] Error al cargar:', err);"),
    ("db.collection('responsivas').doc(docId);",
     "db.collection('usuariosAlfalab').doc(docId);"),
    ('<form id="respForm" novalidate>', '<form id="alfForm" novalidate>'),
    ("$('respForm')", "$('alfForm')"),
    ('>Enviar responsiva<', '>Enviar solicitud<'),
    ("btn.textContent = 'Enviar responsiva';", "btn.textContent = 'Enviar solicitud';"),
    ('  // ---------- Validación (los 6 campos son obligatorios) ----------',
     '  // ---------- Validación (los 5 campos son obligatorios) ----------'),
]
for old, new in subs:
    c = h.count(old)
    assert c >= 1, 'NO ENCONTRADO en responsiva.html: %r' % old[:100]
    h = h.replace(old, new)
# Campos del formulario: 6 -> 5 en dos secciones.
OLD_FIELDS = '''        <label for="nombre">Nombre Completo <span class="req">*</span></label>
        <input type="text" id="nombre" autocomplete="name" placeholder="Nombre completo del colaborador">

        <label for="colaborador">Número de colaborador <span class="req">*</span></label>
        <input type="text" id="colaborador" autocomplete="off" placeholder="Número de colaborador">

        <label for="sucursal">Sucursal <span class="req">*</span></label>
        <input type="text" id="sucursal" autocomplete="off" placeholder="Sucursal">

        <label for="puesto">Puesto <span class="req">*</span></label>
        <input type="text" id="puesto" autocomplete="off" placeholder="Puesto">

        <label for="jefe">Jefe Directo <span class="req">*</span></label>
        <input type="text" id="jefe" autocomplete="off" placeholder="Nombre del jefe directo">

        <label for="area">Área <span class="req">*</span></label>
        <input type="text" id="area" autocomplete="off" placeholder="Área">
'''
NEW_FIELDS = '''        <h3 class="grp">Usuario nuevo</h3>
        <label for="nombre">Nombre Completo <span class="req">*</span></label>
        <input type="text" id="nombre" autocomplete="name" placeholder="Nombre completo del usuario nuevo">

        <label for="departamento">Departamento <span class="req">*</span></label>
        <input type="text" id="departamento" autocomplete="off" placeholder="Departamento">

        <label for="area">Área <span class="req">*</span></label>
        <input type="text" id="area" autocomplete="off" placeholder="Área">

        <h3 class="grp">Usuario de referencia</h3>
        <label for="clave">Clave (usuario) <span class="req">*</span></label>
        <input type="text" id="clave" autocomplete="off" placeholder="Clave del usuario de referencia">

        <label for="refNombre">Nombre completo <span class="req">*</span></label>
        <input type="text" id="refNombre" autocomplete="off" placeholder="Nombre completo del usuario de referencia">
'''
assert h.count(OLD_FIELDS) == 1, 'bloque de campos no encontrado x%d' % h.count(OLD_FIELDS)
h = h.replace(OLD_FIELDS, NEW_FIELDS)
OLD_CAMPOS = """  var CAMPOS = [
    ['nombre', 'Nombre Completo'],
    ['colaborador', 'Número de colaborador'],
    ['sucursal', 'Sucursal'],
    ['puesto', 'Puesto'],
    ['jefe', 'Jefe Directo'],
    ['area', 'Área']
  ];"""
NEW_CAMPOS = """  var CAMPOS = [
    ['nombre', 'Nombre Completo'],
    ['departamento', 'Departamento'],
    ['area', 'Área'],
    ['clave', 'Clave (usuario)'],
    ['refNombre', 'Nombre completo (referencia)']
  ];"""
assert h.count(OLD_CAMPOS) == 1, 'CAMPOS no encontrado'
h = h.replace(OLD_CAMPOS, NEW_CAMPOS)
# Estilo de los encabezados de sección.
OLD_CSS = "  .card h2{margin:0 0 10px; font-size:16px; color:var(--teal-dark);}"
assert h.count(OLD_CSS) == 1
h = h.replace(OLD_CSS, OLD_CSS + "\n  .grp{margin:16px 0 0; font-size:15px; color:var(--teal-dark);}")
assert 'responsiva' not in h.lower().replace('responsiva.html', ''), 'quedan menciones a responsiva'
assert 'colaborador' not in h.lower(), 'quedan menciones a colaborador como campo'
open(ALF, 'w', encoding='utf-8').write(h)
print('alfalab.html creado:', len(h), 'bytes')

# --- Versionado: gradle + desktop package.json.
GRADLE = os.path.join(BASE, 'android/app/build.gradle')
rep(GRADLE, 'versionCode 83', 'versionCode 84')
rep(GRADLE, 'versionName "2.5.29"', 'versionName "2.5.30"')
PKG = os.path.join(DESK, 'package.json')
s = open(PKG, encoding='utf-8').read()
assert s.count('"version": "2.5.29"') == 1
open(PKG, 'w', encoding='utf-8').write(s.replace('"version": "2.5.29"', '"version": "2.5.30"'))
print('gradle 84 / 2.5.30; desktop package.json 2.5.30')
print('OK patch_20280_web')
