# Parche web 2.5.27: AnyDesk (conectar por ID) + pantalla remota
# (SOLO VER, SIN controlar) por WebRTC con señalización en Firestore.
# - AnyDesk: anydeskValido/anydeskUrl/conectarAnydesk; botón «Conectar
#   por AnyDesk» en Equipos detectados y en la tarjeta del equipo; en
#   escritorio usa el IPC nuevo (window.Desktop.conectarAnydesk), en el
#   teléfono abre anydesk:<id> y copia el ID al portapapeles; la
#   conexión se registra en la colección conexionesAnydesk.
# - Pantalla remota: vista viewRemoto (botón en Inicio + sugerencia en
#   el chat «Solucionar problemas»); la PC comparte con getDisplayMedia
#   (en escritorio Electron sirve la pantalla), el visor solo recibe el
#   video en un <video>. NUNCA se crea un DataChannel ni se envían
#   eventos de mouse/teclado. Señalización en sesionesRemotas (código
#   de 6 dígitos, offer/answer/ICE, estados esperando/activa/terminada),
#   solo STUN públicos, sin TURN. Consentimiento: la sesión solo se
#   inicia al pulsar «Compartir mi pantalla» y la PC muestra el aviso
#   permanente «Tu pantalla está siendo vista por <nombre>» con Detener.
# - firebase.js: crearSesionRemota/obtenerSesionRemota/
#   actualizarSesionRemota/agregarCandidatoRemoto (arrayUnion)/
#   subscribeSesionRemota/subscribeSesionesRemotas/
#   registrarConexionAnydesk. firestore.rules: los dos matches nuevos.
# - Versión 2.5.27 (versionCode 81). firebase.js CAMBIA: hay que
#   reconstruir el bundle con `pnpm build:cloud` (el test 267A lleva
#   el md5 nuevo) y `npx cap sync`.
# Uso: python3 patch_20277_web.py (corre desde tests/)
import os

BASE = '/home/hatch/workspace/android/checklist-cloud'
P = os.path.join(BASE, 'www/index.html')
G = os.path.join(BASE, 'android/app/build.gradle')
FB = os.path.join(BASE, 'www/cloud/firebase.js')
RULES = os.path.join(BASE, 'firestore.rules')
s = open(P, encoding='utf-8').read()
g = open(G, encoding='utf-8').read()
fb = open(FB, encoding='utf-8').read()
ru = open(RULES, encoding='utf-8').read()


def rep(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, 'NO ENCONTRADO x%d (esperado %d): %r' % (c, n, old[:140])
    s = s.replace(old, new)


def repfb(old, new, n=1):
    global fb
    c = fb.count(old)
    assert c == n, 'FB NO ENCONTRADO x%d (esperado %d): %r' % (c, n, old[:140])
    fb = fb.replace(old, new)


def repru(old, new, n=1):
    global ru
    c = ru.count(old)
    assert c == n, 'RULES NO ENCONTRADO x%d (esperado %d): %r' % (c, n, old[:140])
    ru = ru.replace(old, new)


def repg(old, new, n=1):
    global g
    c = g.count(old)
    assert c == n, 'GRADLE NO ENCONTRADO x%d (esperado %d): %r' % (c, n, old[:140])
    g = g.replace(old, new)


# --- Versión 2.5.26 -> 2.5.27 (3 sitios) y gradle 80 -> 81.
rep('Versión 2.5.26', 'Versión 2.5.27', 2)
rep('Versión: 2.5.26', 'Versión: 2.5.27')
repg('versionCode 80', 'versionCode 81')
repg('versionName "2.5.26"', 'versionName "2.5.27"')

# --- Botón en Inicio: Ver pantalla remota.
rep(
    '      <button class="menu-btn dark" id="btnGoSolucionar"><span class="ic">🛠️</span><span>Solucionar problemas<small>chat de ayuda para la PC</small></span></button>',
    '      <button class="menu-btn dark" id="btnGoSolucionar"><span class="ic">🛠️</span><span>Solucionar problemas<small>chat de ayuda para la PC</small></span></button>\n'
    '      <button class="menu-btn dark" id="btnGoRemoto"><span class="ic">👁️</span><span>Ver pantalla remota<small>solo ver, sin controlar</small></span></button>')

# --- Vista viewRemoto (antes de viewUsuarios).
rep(
    '  <div id="viewUsuarios" hidden>',
    '''  <div id="viewRemoto" hidden>
    <div class="card">
      <b>👁️ Ver pantalla remota</b>
      <div class="share-note">Solo ver, sin controlar: quien mira la pantalla no puede mover el mouse ni teclear nada en esa PC. La sesión solo empieza cuando la PC que comparte pulsa «Compartir mi pantalla», y mientras comparte se ve un aviso permanente con el nombre de quien mira. Si la red bloquea la conexión directa, la app lo dice claro.</div>
    </div>
    <div class="panel" id="remotoPanelCompartir">
      <b>Compartir mi pantalla (esta PC)</b>
      <div class="share-note" id="remotoCompartirNota">Solo en la app de escritorio de la PC. Al pulsar, se genera un código de sesión que compartes con quien va a mirar.</div>
      <div class="row" id="remotoPantallaRow" hidden><select id="remotoPantalla" style="flex:1"></select></div>
      <div class="row"><input id="remotoCodigoPropio" readonly placeholder="Código de sesión" style="flex:1"><button class="btn-green" id="btnRemotoCompartir">📺 Compartir mi pantalla</button></div>
      <div class="share-note" id="remotoAviso" hidden>🔴 <b>Tu pantalla está siendo vista por <span id="remotoVisorNombre">alguien</span>.</b> <button class="btn-danger" id="btnRemotoDetenerCompartir">⏹ Detener</button></div>
      <div class="share-note" id="remotoEsperando" hidden>Esperando a que alguien se una con el código… <button class="btn-ghost" id="btnRemotoCancelar">Cancelar</button></div>
    </div>
    <div class="panel">
      <b>Unirse a una pantalla</b>
      <div class="share-note">Escribe el código que te pasó quien comparte, o elige una sesión activa de la lista.</div>
      <div class="row"><input id="remotoCodigoUnirse" placeholder="Código de 6 dígitos" maxlength="6" inputmode="numeric" style="flex:1"><button class="btn-dark" id="btnRemotoUnirse">👁️ Ver pantalla</button></div>
      <div id="remotoSesiones"><div class="empty">No hay sesiones activas.</div></div>
    </div>
    <div class="panel" id="remotoPanelVer" hidden>
      <b>Viéndola en vivo — solo ver, sin controlar</b>
      <video id="remotoVideo" autoplay playsinline style="width:100%;background:#000;border-radius:8px"></video>
      <div class="share-note" id="remotoVerInfo"></div>
      <div class="actions"><button class="btn-danger" id="btnRemotoDetenerVer">⏹ Detener</button></div>
    </div>
    <div class="actions"><button class="btn-ghost" id="btnRemotoVolver">← Volver a Inicio</button></div>
  </div>
  <div id="viewUsuarios" hidden>''')

# --- Sugerencia nueva en el chat «Solucionar problemas».
rep(
    '        <button class="chip" data-sol-sug="pantallaAzul">🔵 Pantalla azul</button>',
    '        <button class="chip" data-sol-sug="pantallaAzul">🔵 Pantalla azul</button>\n'
    '        <button class="chip" data-sol-sug="remoto">👁️ Ver la pantalla de esta PC</button>')

# --- showVista: vista remota.
rep(
    "  document.getElementById('viewSolucionar').hidden = v !== 'solucionar';",
    "  document.getElementById('viewSolucionar').hidden = v !== 'solucionar';\n"
    "  document.getElementById('viewRemoto').hidden = v !== 'remoto';")
rep(
    "  if (v === 'solucionar') solAbrir();",
    "  if (v === 'solucionar') solAbrir();\n  if (v === 'remoto') remotoAbrir();")

# --- Sugerencia «remoto» del chat: lleva a la vista remota.
rep(
    "  var sug = b.getAttribute('data-sol-sug');\n  solYo(b.textContent.trim());",
    "  var sug = b.getAttribute('data-sol-sug');\n"
    "  if (sug === 'remoto') { solBot('Te llevo a «Ver pantalla remota»: ahí la PC comparte su pantalla y tú la ves en vivo (solo ver, sin controlar).'); showVista('remoto'); return; }\n"
    "  solYo(b.textContent.trim());")

# --- Listeners: botón de Inicio + controles de la vista remota.
rep(
    "document.getElementById('btnGoSolucionar').addEventListener('click', function () { showVista('solucionar'); });",
    "document.getElementById('btnGoSolucionar').addEventListener('click', function () { showVista('solucionar'); });\n"
    "document.getElementById('btnGoRemoto').addEventListener('click', function () { showVista('remoto'); });\n"
    "// Pantalla remota (277): controles de la vista viewRemoto.\n"
    "document.getElementById('btnRemotoCompartir').addEventListener('click', function () { remotoIniciarCompartir(); });\n"
    "document.getElementById('btnRemotoUnirse').addEventListener('click', function () { remotoUnirse(document.getElementById('remotoCodigoUnirse').value); });\n"
    "document.getElementById('btnRemotoDetenerCompartir').addEventListener('click', function () { remotoDetener(); });\n"
    "document.getElementById('btnRemotoDetenerVer').addEventListener('click', function () { remotoDetener(); });\n"
    "document.getElementById('btnRemotoCancelar').addEventListener('click', function () { remotoDetener(); });\n"
    "document.getElementById('btnRemotoVolver').addEventListener('click', function () { showVista('inicio'); });\n"
    "document.getElementById('remotoSesiones').addEventListener('click', function (e) {\n"
    "  var b = e.target.closest('[data-remoto-unirse]');\n"
    "  if (!b) return;\n"
    "  remotoUnirse(b.getAttribute('data-remoto-unirse'));\n"
    "});\n"
    "document.getElementById('remotoPantalla').addEventListener('change', function (e) {\n"
    "  if (window.Desktop && typeof window.Desktop.elegirPantalla === 'function') window.Desktop.elegirPantalla(e.target.value);\n"
    "});")

ANYDESK_Y_REMOTO = r'''
// AnyDesk (277): validar el ID (9-10 dígitos) y el enlace de conexión.
// El ID se muestra agrupado solo con 9 dígitos (anydeskDisplay); el
// enlace es siempre 'anydesk:<dígitos>' sin espacios ni alias.
function anydeskValido(id) {
  return /^\d{9,10}$/.test(String(id || '').replace(/\D/g, ''));
}
function anydeskUrl(id) {
  var d = String(id || '').replace(/\D/g, '');
  return anydeskValido(d) ? 'anydesk:' + d : '';
}
// Copiar el ID al portapapeles (teléfono, cuando AnyDesk no se abrió).
// Silencioso: el aviso lo pone conectarAnydesk, una sola vez.
function anydeskCopiarId(id) {
  var d = String(id || '').replace(/\D/g, '');
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      Promise.resolve(navigator.clipboard.writeText(d)).catch(function () {});
      return true;
    }
  } catch (e) {}
  return false;
}
// Conectar por AnyDesk (277): en escritorio usa el IPC nuevo
// (window.Desktop.conectarAnydesk) que lanza AnyDesk.exe con el ID; en
// el teléfono intenta abrir el esquema anydesk:<id> y copia el ID al
// portapapeles por si la app no se abrió. El ID inválido se rechaza sin
// intentar nada. Devuelve una promesa que resuelve true si se intentó
// la conexión. La conexión se registra en la nube (colección
// conexionesAnydesk) cuando hay Cloud y sesión; si el registro falla,
// la conexión ya se intentó igual (no bloquea).
async function conectarAnydesk(id, contexto) {
  var d = String(id || '').replace(/\D/g, '');
  if (!anydeskValido(d)) { showToast('ID de AnyDesk inválido: deben ser 9 o 10 dígitos.'); return false; }
  var ctx = contexto || {};
  try {
    if (window.Desktop && typeof window.Desktop.conectarAnydesk === 'function') {
      await window.Desktop.conectarAnydesk(d);
      showToast('Abriendo AnyDesk con el ID ' + anydeskDisplay(d) + '…');
    } else {
      var url = anydeskUrl(d);
      try { if (typeof window.open === 'function') window.open(url, '_system'); } catch (e) {}
      var copiado = anydeskCopiarId(d);
      showToast(copiado ? ('Si AnyDesk no se abrió, el ID quedó copiado: ' + anydeskDisplay(d)) : ('ID de AnyDesk: ' + anydeskDisplay(d) + ' (cópialo a mano si la app no se abrió)'));
    }
  } catch (e) {
    showToast('No se pudo abrir AnyDesk: ' + (e && e.message ? e.message : 'AnyDesk no está instalado en esta PC.'));
    return false;
  }
  try {
    if (window.Cloud && typeof window.Cloud.registrarConexionAnydesk === 'function' && cloudUser) {
      await window.Cloud.registrarConexionAnydesk({ anydeskId: d, hostname: ctx.hostname || '', equipoId: ctx.equipoId || '', usuario: technicianName(), usuarioUid: cloudUser.uid, origen: (window.Desktop ? 'escritorio' : 'telefono') });
    }
  } catch (e) { /* el registro no bloquea la conexión */ }
  return true;
}

// Pantalla remota (277): SOLO VER, SIN CONTROLAR. La PC que comparte
// captura su pantalla con getDisplayMedia (en escritorio, Electron
// sirve la pantalla elegida con setDisplayMediaRequestHandler) y la
// manda por WebRTC; el visor solo recibe el video en un <video>. NO se
// crea ningún canal de datos (nunca createDataChannel) ni se envía
// ningún evento de mouse/teclado: el visor no puede controlar nada.
// Señalización por Firestore (colección sesionesRemotas): el documento
// es el código de 6 dígitos; lleva offer/answer/candidatos ICE y el
// estado ('esperando' | 'activa' | 'terminada'). Solo STUN públicos,
// sin TURN propio: en redes que bloquean la conexión directa, la app
// lo dice claro («no se pudo conectar; la red bloquea la conexión
// directa»). Consentimiento: la sesión SOLO se inicia al pulsar
// «Compartir mi pantalla» en la PC; mientras comparte, la PC muestra
// el aviso permanente «Tu pantalla está siendo vista por <nombre>» con
// Detener. Al detener (cualquiera de los dos lados) se cierra el peer
// y la sesión queda 'terminada' en Firestore.
var REMOTO_STUN = ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'];
var REMOTO_ESTADOS = ['esperando', 'activa', 'terminada'];
var remotoEstado = { rol: null, codigo: '', pc: null, stream: null, visorNombre: '', unsub: null, unsubLista: null, sesion: null, iceVistos: 0, temporizador: null };
function remotoPeerConfig() {
  return { iceServers: REMOTO_STUN.map(function (u) { return { urls: u }; }) };
}
function remotoCodigoValido(c) { return /^\d{6}$/.test(String(c || '')); }
function remotoGenerarCodigo() {
  var c = '';
  for (var i = 0; i < 6; i++) c += String(Math.floor(Math.random() * 10));
  if (c.charAt(0) === '0') c = '1' + c.slice(1);
  return c;
}
function remotoEsEstadoValido(e) { return REMOTO_ESTADOS.indexOf(e) !== -1; }
function remotoSesionDoc(uid, nombre, equipo) {
  return { codigo: '', creadorUid: uid || '', creadorNombre: nombre || '', equipo: equipo || '', estado: 'esperando', visorUid: '', visorNombre: '', offer: null, answer: null, iceCreador: [], iceVisor: [], creadoEn: Date.now() };
}
function remotoAvisoHtml(visorNombre) {
  return '🔴 Tu pantalla está siendo vista por ' + (visorNombre || 'alguien') + '.';
}
// Compartir solo está disponible en la app de escritorio de la PC
// (getDisplayMedia con el handler de Electron); desde el teléfono
// solo se puede unir a ver una pantalla.
function remotoPuedeCompartir() { return !!window.Desktop; }
function remotoCrearPeer() {
  var PC = (typeof RTCPeerConnection !== 'undefined') ? RTCPeerConnection : null;
  if (!PC) return null;
  var pc = new PC(remotoPeerConfig());
  pc.onicecandidate = function (ev) {
    if (ev && ev.candidate && remotoEstado.codigo) remotoEnviarCandidato(ev.candidate);
  };
  return pc;
}
function remotoEnviarCandidato(cand) {
  if (!remotoEstado.codigo || !window.Cloud || typeof window.Cloud.agregarCandidatoRemoto !== 'function') return;
  var plano = { candidate: cand.candidate || '', sdpMid: (cand.sdpMid == null ? '' : cand.sdpMid), sdpMLineIndex: (cand.sdpMLineIndex == null ? 0 : cand.sdpMLineIndex) };
  window.Cloud.agregarCandidatoRemoto(remotoEstado.codigo, remotoEstado.rol === 'compartir' ? 'creador' : 'visor', plano).catch(function () {});
}
// A los 15 s, si el peer sigue sin conectar, la red probablemente
// bloquea la conexión directa (sin TURN no hay otro camino): aviso
// claro en vez de quedarse esperando en silencio.
function remotoVigilarConexion() {
  if (remotoEstado.temporizador) clearTimeout(remotoEstado.temporizador);
  remotoEstado.temporizador = setTimeout(function () {
    var pc = remotoEstado.pc;
    if (!pc || !remotoEstado.rol) return;
    var st = pc.connectionState || pc.iceConnectionState || '';
    if (st && st !== 'connected' && st !== 'completed') showToast('No se pudo conectar; la red bloquea la conexión directa.');
  }, 15000);
}
async function remotoIniciarCompartir() {
  if (!remotoPuedeCompartir()) { showToast('Compartir pantalla solo está disponible en la app de escritorio de la PC.'); return false; }
  if (remotoEstado.rol) { showToast('Ya hay una sesión remota en curso.'); return false; }
  if (!window.Cloud || typeof window.Cloud.crearSesionRemota !== 'function') { showToast('No se pudo crear la sesión remota (revisa la conexión).'); return false; }
  var codigo = remotoGenerarCodigo();
  var sesion = remotoSesionDoc(cloudUser ? cloudUser.uid : '', technicianName(), '');
  sesion.codigo = codigo;
  try {
    await window.Cloud.crearSesionRemota(sesion);
  } catch (e) { showToast('No se pudo crear la sesión remota (revisa la conexión).'); return false; }
  var stream;
  try {
    stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
  } catch (e) {
    try { await window.Cloud.actualizarSesionRemota(codigo, { estado: 'terminada' }); } catch (e2) {}
    showToast('No se pudo capturar la pantalla: cancela y vuelve a intentarlo.');
    return false;
  }
  var pc = remotoCrearPeer();
  if (!pc) {
    try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    try { await window.Cloud.actualizarSesionRemota(codigo, { estado: 'terminada' }); } catch (e2) {}
    showToast('Este dispositivo no soporta compartir la pantalla.');
    return false;
  }
  remotoEstado = { rol: 'compartir', codigo: codigo, pc: pc, stream: stream, visorNombre: '', unsub: null, unsubLista: remotoEstado.unsubLista, sesion: sesion, iceVistos: 0, temporizador: null };
  stream.getTracks().forEach(function (tr) { pc.addTrack(tr, stream); });
  try {
    var offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await window.Cloud.actualizarSesionRemota(codigo, { offer: { type: offer.type, sdp: offer.sdp } });
  } catch (e) {
    remotoCerrarLocal();
    try { await window.Cloud.actualizarSesionRemota(codigo, { estado: 'terminada' }); } catch (e2) {}
    showToast('No se pudo iniciar la sesión remota.');
    return false;
  }
  remotoEstado.unsub = window.Cloud.subscribeSesionRemota(codigo, remotoAlCambiarSesion);
  remotoVigilarConexion();
  var codEl = document.getElementById('remotoCodigoPropio');
  if (codEl) codEl.value = codigo;
  var esp = document.getElementById('remotoEsperando');
  if (esp) esp.hidden = false;
  var av = document.getElementById('remotoAviso');
  if (av) av.hidden = true;
  showToast('Comparte este código: ' + codigo);
  return true;
}
async function remotoUnirse(codigo) {
  var c = String(codigo || '').replace(/\D/g, '');
  if (!remotoCodigoValido(c)) { showToast('El código son 6 dígitos.'); return false; }
  if (remotoEstado.rol) { showToast('Ya hay una sesión remota en curso.'); return false; }
  if (!window.Cloud || typeof window.Cloud.obtenerSesionRemota !== 'function') { showToast('No se pudo buscar la sesión (revisa la conexión).'); return false; }
  var sesion;
  try {
    sesion = await window.Cloud.obtenerSesionRemota(c);
  } catch (e) { showToast('No se pudo buscar la sesión (revisa la conexión).'); return false; }
  if (!sesion || sesion.estado === 'terminada') { showToast('No hay ninguna sesión activa con ese código.'); return false; }
  if (!sesion.offer) { showToast('La PC todavía no empezó a compartir; espera unos segundos.'); return false; }
  var pc = remotoCrearPeer();
  if (!pc) { showToast('Este dispositivo no soporta ver pantallas remotas.'); return false; }
  var video = document.getElementById('remotoVideo');
  pc.ontrack = function (ev) { if (video && ev && ev.streams && ev.streams[0]) video.srcObject = ev.streams[0]; };
  remotoEstado = { rol: 'ver', codigo: c, pc: pc, stream: null, visorNombre: '', unsub: null, unsubLista: remotoEstado.unsubLista, sesion: sesion, iceVistos: 0, temporizador: null };
  try {
    await pc.setRemoteDescription(sesion.offer);
    var answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    await window.Cloud.actualizarSesionRemota(c, { answer: { type: answer.type, sdp: answer.sdp }, estado: 'activa', visorUid: cloudUser ? cloudUser.uid : '', visorNombre: technicianName() });
  } catch (e) {
    remotoCerrarLocal();
    showToast('No se pudo conectar; la red bloquea la conexión directa.');
    return false;
  }
  (sesion.iceCreador || []).forEach(function (cand) { try { pc.addIceCandidate(cand); } catch (e) {} });
  remotoEstado.iceVistos = (sesion.iceCreador || []).length;
  remotoEstado.unsub = window.Cloud.subscribeSesionRemota(c, remotoAlCambiarSesion);
  remotoVigilarConexion();
  var panel = document.getElementById('remotoPanelVer');
  if (panel) panel.hidden = false;
  var info = document.getElementById('remotoVerInfo');
  if (info) info.textContent = 'Viendo la pantalla de ' + (sesion.creadorNombre || 'la PC') + (sesion.equipo ? ' (' + sesion.equipo + ')' : '') + ' — solo ver, sin controlar.';
  return true;
}
// Cambios de la sesión (answer del visor, candidatos ICE, fin): los
// aplica el lado que corresponde. Sin answer ni candidatos nuevos no
// hace nada; si la sesión se termina, se cierra el peer local.
async function remotoAlCambiarSesion(doc) {
  if (!remotoEstado.rol) return;
  if (!doc || doc.estado === 'terminada') { remotoCerrarLocal('La sesión remota terminó.'); return; }
  var pc = remotoEstado.pc;
  if (!pc) return;
  try {
    if (remotoEstado.rol === 'compartir') {
      if (doc.answer && !pc.remoteDescription) await pc.setRemoteDescription(doc.answer);
      if (doc.visorNombre && remotoEstado.visorNombre !== doc.visorNombre) {
        remotoEstado.visorNombre = doc.visorNombre;
        var nom = document.getElementById('remotoVisorNombre');
        if (nom) nom.textContent = doc.visorNombre;
        var av = document.getElementById('remotoAviso');
        if (av) av.hidden = false;
        var esp = document.getElementById('remotoEsperando');
        if (esp) esp.hidden = true;
      }
      var nuevosV = (doc.iceVisor || []).slice(remotoEstado.iceVistos || 0);
      remotoEstado.iceVistos = (doc.iceVisor || []).length;
      for (var i = 0; i < nuevosV.length; i++) { try { await pc.addIceCandidate(nuevosV[i]); } catch (e) {} }
    } else {
      var nuevosC = (doc.iceCreador || []).slice(remotoEstado.iceVistos || 0);
      remotoEstado.iceVistos = (doc.iceCreador || []).length;
      for (var j = 0; j < nuevosC.length; j++) { try { await pc.addIceCandidate(nuevosC[j]); } catch (e) {} }
    }
  } catch (e) { /* un answer o candidato inválido no tumba la sesión */ }
}
// Detener (cualquiera de los dos lados): cierra el peer y marca la
// sesión como terminada en Firestore para que el otro lado también
// se entere y cierre.
async function remotoDetener() {
  var codigo = remotoEstado.codigo;
  remotoCerrarLocal();
  if (codigo && window.Cloud && typeof window.Cloud.actualizarSesionRemota === 'function') {
    try { await window.Cloud.actualizarSesionRemota(codigo, { estado: 'terminada', terminadoEn: Date.now() }); } catch (e) {}
  }
  showToast('Sesión remota terminada.');
  return true;
}
function remotoCerrarLocal(mensaje) {
  try { if (remotoEstado.unsub) remotoEstado.unsub(); } catch (e) {}
  try { if (remotoEstado.pc) remotoEstado.pc.close(); } catch (e) {}
  try { if (remotoEstado.stream) remotoEstado.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
  try { var v = document.getElementById('remotoVideo'); if (v) v.srcObject = null; } catch (e) {}
  if (remotoEstado.temporizador) clearTimeout(remotoEstado.temporizador);
  var lista = remotoEstado.unsubLista;
  remotoEstado = { rol: null, codigo: '', pc: null, stream: null, visorNombre: '', unsub: null, unsubLista: lista, sesion: null, iceVistos: 0, temporizador: null };
  ['remotoAviso', 'remotoEsperando', 'remotoPanelVer'].forEach(function (id) { var el = document.getElementById(id); if (el) el.hidden = true; });
  var cod = document.getElementById('remotoCodigoPropio');
  if (cod) cod.value = '';
  if (mensaje) showToast(mensaje);
}
function remotoAbrir() {
  var puede = remotoPuedeCompartir();
  var nota = document.getElementById('remotoCompartirNota');
  if (nota) nota.textContent = puede ? 'Solo en la app de escritorio de la PC. Al pulsar, se genera un código de sesión que compartes con quien va a mirar.' : 'Compartir pantalla solo está disponible en la app de escritorio de la PC. Desde el teléfono solo puedes unirte a ver una pantalla.';
  var btn = document.getElementById('btnRemotoCompartir');
  if (btn) btn.disabled = !puede;
  remotoCargarPantallas();
  remotoSuscribirSesiones();
}
function remotoCargarPantallas() {
  var row = document.getElementById('remotoPantallaRow');
  var sel = document.getElementById('remotoPantalla');
  if (!row || !sel) return;
  if (!window.Desktop || typeof window.Desktop.listarPantallas !== 'function') { row.hidden = true; return; }
  window.Desktop.listarPantallas().then(function (lista) {
    lista = lista || [];
    if (lista.length <= 1) { row.hidden = true; return; }
    row.hidden = false;
    sel.innerHTML = lista.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.name || p.id) + '</option>'; }).join('');
  }).catch(function () { row.hidden = true; });
}
function remotoSuscribirSesiones() {
  if (remotoEstado.unsubLista) return;
  if (!window.Cloud || typeof window.Cloud.subscribeSesionesRemotas !== 'function') return;
  try {
    remotoEstado.unsubLista = window.Cloud.subscribeSesionesRemotas(function (docs) { remotoRenderSesiones(docs || []); });
  } catch (e) {}
}
function remotoRenderSesiones(docs) {
  var box = document.getElementById('remotoSesiones');
  if (!box) return;
  var activas = docs.filter(function (s) { return s.estado === 'esperando' || s.estado === 'activa'; });
  if (!activas.length) { box.innerHTML = '<div class="empty">No hay sesiones activas.</div>'; return; }
  box.innerHTML = activas.map(function (s) {
    return '<div class="card"><h2>' + esc(s.creadorNombre || 'PC') + '</h2><div class="sub">Código: ' + esc(s.codigo || s.id || '') + ' · ' + (s.estado === 'activa' ? 'Alguien ya la está viendo' : 'Esperando visor') + (s.equipo ? ' · ' + esc(s.equipo) : '') + '</div><div class="actions"><button class="btn-dark" data-remoto-unirse="' + esc(s.codigo || s.id || '') + '">👁️ Ver pantalla</button></div></div>';
  }).join('');
}
'''

# --- Funciones AnyDesk + pantalla remota (después de anydeskLine).
rep(
    "function anydeskLine(eq) {\n  eq = eq || {};\n  if (!eq.anydeskId) return '';\n  var s = 'AnyDesk: ' + anydeskDisplay(eq.anydeskId);\n  if (eq.anydeskAlias) s += ' (' + eq.anydeskAlias + ')';\n  return s;\n}",
    "function anydeskLine(eq) {\n  eq = eq || {};\n  if (!eq.anydeskId) return '';\n  var s = 'AnyDesk: ' + anydeskDisplay(eq.anydeskId);\n  if (eq.anydeskAlias) s += ' (' + eq.anydeskAlias + ')';\n  return s;\n}" + ANYDESK_Y_REMOTO)

# --- Botón «Conectar por AnyDesk» en Equipos detectados.
rep(
    "      '<button class=\"btn-dark\" data-det-save=\"' + esc(d.id) + '\">💾 Guardar para después</button>' +",
    "      (adLine ? '<button class=\"btn-dark\" data-det-anydesk=\"' + esc(d.anydeskId) + '\">🖥️ Conectar por AnyDesk</button>' : '') +\n"
    "      '<button class=\"btn-dark\" data-det-save=\"' + esc(d.id) + '\">💾 Guardar para después</button>' +")

# --- Handler de Equipos detectados: conectar por AnyDesk.
rep(
    "document.getElementById('detList').addEventListener('click', function (e) {\n  var t = e.target;",
    "document.getElementById('detList').addEventListener('click', function (e) {\n  var t = e.target;\n"
    "  var adk = t.closest('[data-det-anydesk]');\n"
    "  if (adk) {\n"
    "    var dd = detectados.find(function (x) { return String(x.anydeskId) === String(adk.getAttribute('data-det-anydesk')); });\n"
    "    conectarAnydesk(adk.getAttribute('data-det-anydesk'), { hostname: dd ? dd.hostname : '', equipoId: dd ? dd.id : '' });\n"
    "    return;\n"
    "  }")

# --- Botón «Conectar por AnyDesk» en la tarjeta del equipo.
rep(
    "    if (cloudRole === 'admin') actions += '<button class=\"btn-danger\" data-del-prep=\"' + p.id + '\">Eliminar</button>';",
    "    if (cloudRole === 'admin') actions += '<button class=\"btn-danger\" data-del-prep=\"' + p.id + '\">Eliminar</button>';\n"
    "    if (p.equipo && p.equipo.anydeskId) actions += '<button class=\"btn-dark\" data-anydesk=\"' + p.id + '\">🖥️ Conectar por AnyDesk</button>';")

# --- Handler de la lista: data-anydesk en la cadena de prepId y dispatch.
rep(
    " || q('data-completar') || q('data-guardar-avance');",
    " || q('data-completar') || q('data-guardar-avance') || q('data-anydesk');")
rep(
    "  if (t.hasAttribute('data-pdf') && prep) { sharePdf(prep); return; }",
    "  if (t.hasAttribute('data-anydesk') && prep) { conectarAnydesk(prep.equipo.anydeskId, { hostname: prep.equipo.hostname, equipoId: prep.id }); return; }\n"
    "  if (t.hasAttribute('data-pdf') && prep) { sharePdf(prep); return; }")

# --- firebase.js: arrayUnion para los candidatos ICE.
repfb('  addDoc,\n  orderBy,', '  addDoc,\n  arrayUnion,\n  orderBy,')

# --- firebase.js: funciones de sesiones remotas y conexiones AnyDesk.
repfb(
    "async function markDetectadoUsado(id) {\n  return updateDoc(doc(db, 'detectados', id), { usado: true });\n}",
    "async function markDetectadoUsado(id) {\n  return updateDoc(doc(db, 'detectados', id), { usado: true });\n}\n\n"
    "// Sesiones remotas (277): señalización WebRTC solo-video. El\n"
    "// documento es el código de 6 dígitos; la PC que comparte lo crea\n"
    "// en 'esperando' y el visor se une con su answer. Sin TURN propio:\n"
    "// solo STUN públicos. La lista de sesiones activas se filtra en el\n"
    "// cliente (orderBy + limit, sin índice compuesto).\n"
    "async function crearSesionRemota(sesion) {\n"
    "  return setDoc(doc(db, 'sesionesRemotas', String(sesion.codigo)), sesion);\n"
    "}\n"
    "async function obtenerSesionRemota(codigo) {\n"
    "  const s = await getDoc(doc(db, 'sesionesRemotas', String(codigo)));\n"
    "  return s.exists() ? Object.assign({ codigo: s.id }, s.data()) : null;\n"
    "}\n"
    "async function actualizarSesionRemota(codigo, patch) {\n"
    "  return updateDoc(doc(db, 'sesionesRemotas', String(codigo)), patch);\n"
    "}\n"
    "async function agregarCandidatoRemoto(codigo, lado, candidato) {\n"
    "  const campo = lado === 'creador' ? 'iceCreador' : 'iceVisor';\n"
    "  return updateDoc(doc(db, 'sesionesRemotas', String(codigo)), { [campo]: arrayUnion(candidato) });\n"
    "}\n"
    "function subscribeSesionRemota(codigo, cb) {\n"
    "  return onSnapshot(doc(db, 'sesionesRemotas', String(codigo)),\n"
    "    (s) => cb(s.exists() ? Object.assign({ codigo: s.id }, s.data()) : null),\n"
    "    (err) => console.warn('[Cloud] Error en snapshot de sesión remota:', err));\n"
    "}\n"
    "function subscribeSesionesRemotas(cb) {\n"
    "  return onSnapshot(\n"
    "    query(collection(db, 'sesionesRemotas'), orderBy('creadoEn', 'desc'), limit(20)),\n"
    "    (snap) => cb(snap.docs.map((d) => Object.assign({ codigo: d.id }, d.data()))\n"
    "      .filter((s) => s.estado === 'esperando' || s.estado === 'activa')),\n"
    "    (err) => console.warn('[Cloud] Error en snapshot de sesiones remotas:', err));\n"
    "}\n\n"
    "// Conexiones AnyDesk (277): registro de cada conexión (ID, equipo,\n"
    "// usuario, fecha, origen). Solo lectura para activos; el borrado es\n"
    "// de admin (ver firestore.rules).\n"
    "async function registrarConexionAnydesk(d) {\n"
    "  return addDoc(collection(db, 'conexionesAnydesk'), Object.assign({}, d || {}, { fecha: serverTimestamp() }));\n"
    "}")
repfb(
    "  markDetectadoUsado,",
    "  markDetectadoUsado,\n"
    "  crearSesionRemota,\n"
    "  obtenerSesionRemota,\n"
    "  actualizarSesionRemota,\n"
    "  agregarCandidatoRemoto,\n"
    "  subscribeSesionRemota,\n"
    "  subscribeSesionesRemotas,\n"
    "  registrarConexionAnydesk,")

# --- firestore.rules: los dos matches nuevos.
repru(
    "    match /config/foliosAcuse {\n"
    "      allow read: if isActive();\n"
    "      allow create: if isActive() && request.resource.data.siguiente is int;\n"
    "      allow update: if isActive()\n"
    "        && request.resource.data.diff(resource.data).changedKeys().hasOnly(['siguiente'])\n"
    "        && request.resource.data.siguiente == resource.data.siguiente + 1;\n"
    "      allow delete: if false;\n"
    "    }",
    "    match /config/foliosAcuse {\n"
    "      allow read: if isActive();\n"
    "      allow create: if isActive() && request.resource.data.siguiente is int;\n"
    "      allow update: if isActive()\n"
    "        && request.resource.data.diff(resource.data).changedKeys().hasOnly(['siguiente'])\n"
    "        && request.resource.data.siguiente == resource.data.siguiente + 1;\n"
    "      allow delete: if false;\n"
    "    }\n\n"
    "    // Sesiones remotas (2.5.27): señalización WebRTC solo-video. La\n"
    "    // crea quien comparte con su propio uid y estado 'esperando';\n"
    "    // leer y actualizar solo el creador y quien se une (el visor\n"
    "    // se reconoce porque pone su uid en visorUid); borrar admin o\n"
    "    // creador.\n"
    "    match /sesionesRemotas/{codigo} {\n"
    "      allow list, get: if isActive();\n"
    "      allow create: if isActive() && request.resource.data.creadorUid == request.auth.uid\n"
    "        && request.resource.data.estado == 'esperando';\n"
    "      allow update: if isActive() && (resource.data.creadorUid == request.auth.uid\n"
    "        || resource.data.visorUid == request.auth.uid\n"
    "        || request.resource.data.visorUid == request.auth.uid);\n"
    "      allow delete: if isAdmin() || (isActive() && resource.data.creadorUid == request.auth.uid);\n"
    "    }\n\n"
    "    // Conexiones AnyDesk (2.5.27): registro de cada conexión (ID,\n"
    "    // equipo, usuario, fecha, origen). Crear: usuario activo con su\n"
    "    // propio uid; leer: activos; actualizar/borrar: solo admin.\n"
    "    match /conexionesAnydesk/{id} {\n"
    "      allow read: if isActive();\n"
    "      allow create: if isActive() && request.resource.data.usuarioUid == request.auth.uid;\n"
    "      allow update, delete: if isAdmin();\n"
    "    }")

open(P, 'w', encoding='utf-8').write(s)
open(G, 'w', encoding='utf-8').write(g)
open(FB, 'w', encoding='utf-8').write(fb)
open(RULES, 'w', encoding='utf-8').write(ru)
print('web 2.5.27 parcheada: index.html, build.gradle, firebase.js, firestore.rules')
