# Parche de pruebas 2.5.27: test20276.js -> test20277.js.
# 1) Extrae el <script> actual de www/index.html a
# tests/checklist20277.js. 2) Copia test20276.js a test20277.js y
# actualiza la versión (2.5.26 -> 2.5.27, 2.5.25 -> 2.5.26,
# 2.5.24 -> 2.5.25, gradle 80 -> 81, 79 -> 80). 3) firebase.js SÍ
# cambia en 2.5.27 (sesionesRemotas + conexionesAnydesk): el bundle
# nuevo es md5 644f4dddfb52426a0504f5829403cccf, así que el md5 esperado
# en las series 265A-273A («bundle sin cambio») se actualiza a ese
# valor en todas. 4) Agrega la serie 277 (AnyDesk + pantalla remota
# solo-ver): validación y enlace anydesk:, conectar en escritorio y
# teléfono, botones en detectados y en la tarjeta, señalización
# offer/answer/ICE con mocks de RTCPeerConnection, visor recibe video,
# consentimiento y detener, SIN canal de control, enlace desde el chat,
# reglas y Cloud nuevos.
# Uso: python3 patch_20277_test.py (corre desde tests/, DESPUÉS de
# patch_20277_web.py y de `pnpm build:cloud`)
import os
import shutil

BASE = '/home/hatch/workspace/android/checklist-cloud'
TESTS = os.path.join(BASE, 'tests')
SRC = os.path.join(TESTS, 'test20276.js')
P = os.path.join(TESTS, 'test20277.js')
NEW_BUNDLE_MD5 = '644f4dddfb52426a0504f5829403cccf'
OLD_BUNDLE_MD5 = 'c4fb1cce63c0d71ae96b1aee931ee740'

# --- Extraer el <script> actual de www/index.html.
html = open(os.path.join(BASE, 'www/index.html'), encoding='utf-8').read()
i = html.index('<script>', html.index('firebase-config'))
j = html.index('</script>', i)
open(os.path.join(TESTS, 'checklist20277.js'), 'w', encoding='utf-8').write(html[i + len('<script>'):j])
print('checklist20277.js extraido:', j - i - len('<script>'), 'bytes')

shutil.copyfile(SRC, P)
s = open(P, encoding='utf-8').read()


def rep(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, 'NO ENCONTRADO x%d (esperado %d): %r' % (c, n, old[:120])
    s = s.replace(old, new)


def repall(old, new):
    global s
    c = s.count(old)
    print('repall %r -> %r: %d ocurrencias' % (old[:60], new[:60], c))
    s = s.replace(old, new)


# --- SRC y versión 2.5.27.
rep("const SRC = fs.readFileSync(__dirname + '/checklist20276.js', 'utf8');",
    "const SRC = fs.readFileSync(__dirname + '/checklist20277.js', 'utf8');")
repall('2.5.26', '2.5.27')
repall('2.5.25', '2.5.26')
repall('2.5.24', '2.5.25')
repall('versionCode 80', 'versionCode 81')
repall('versionCode 79', 'versionCode 80')
# --- El contador n271: el regex lleva los puntos escapados, así que
# el repall de arriba no lo toca; se cambia explícito (sigue habiendo
# 3 '2.5.27': 2 sitios + resumen del chat).
BS = chr(92)
rep("var n271 = (html.match(/2" + BS + ".5" + BS + ".26/g) || []).length;",
    "var n271 = (html.match(/2" + BS + ".5" + BS + ".27/g) || []).length;")
# --- Bundle nuevo 2.5.27 en todas las series heredadas que lo esperaban
# sin cambio (265A-273A): mismo md5, nueva etiqueta.
repall(OLD_BUNDLE_MD5, NEW_BUNDLE_MD5)
repall('c4fb1cce…', '644f4ddd…')
repall('bundle sin cambio', 'bundle 2.5.27')
repall('bundle SIN cambio', 'bundle 2.5.27')

SERIE277 = r'''
  // 277: AnyDesk (conectar por ID) + pantalla remota SOLO VER (2.5.27).
  // AnyDesk: validación 9-10 dígitos, enlace anydesk:, conectar en
  // escritorio (IPC) y en teléfono (esquema + copiar ID), botones en
  // Equipos detectados y en la tarjeta. Remoto: señalización
  // offer/answer/ICE con mocks, visor recibe video, consentimiento y
  // detener, SIN canal de control (nunca createDataChannel).
  // 277A: versión 2.5.27 en 3 sitios, gradle 81, desktop 2.5.27,
  // firebase.js y reglas con las dos colecciones nuevas, bundle nuevo.
  var html277 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle277 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var pkgDesk277 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var fb277 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var rules277 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var crypto277 = require('crypto');
  var md5bundle277 = crypto277.createHash('md5').update(fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js')).digest('hex');
  var a277ver = html277.includes('Versión 2.5.27') && html277.includes('Versión: 2.5.27') && !html277.includes('2.5.26') && n271 === 3;
  var a277gradle = gradle277.indexOf('versionCode 81') !== -1 && gradle277.indexOf('versionName "2.5.27"') !== -1;
  var a277desk = pkgDesk277.indexOf('"version": "2.5.27"') !== -1;
  var a277fb = ['crearSesionRemota', 'obtenerSesionRemota', 'actualizarSesionRemota', 'agregarCandidatoRemoto', 'subscribeSesionRemota', 'subscribeSesionesRemotas', 'registrarConexionAnydesk', 'arrayUnion'].every(function (f) { return fb277.includes(f); });
  var a277rules = rules277.includes('match /sesionesRemotas/{codigo}') && rules277.includes('match /conexionesAnydesk/{id}');
  var a277bundle = md5bundle277 === '644f4dddfb52426a0504f5829403cccf';
  console.log('277A) versión 2.5.27 en 3 sitios, sin 2.5.26:', a277ver, '| gradle 81 / 2.5.27:', a277gradle, '| desktop package 2.5.27:', a277desk, '| firebase.js con remoto + anydesk:', a277fb, '| reglas con las 2 colecciones:', a277rules, '| bundle nuevo 2.5.27:', a277bundle);
  // 277B: validación y enlace AnyDesk (puros).
  var b277v9 = anydeskValido('123456789') === true;
  var b277v10 = anydeskValido('1234567890') === true;
  var b277vesp = anydeskValido('123 456 789') === true;
  var b277v8 = anydeskValido('12345678') === false;
  var b277v11 = anydeskValido('12345678901') === false;
  var b277vlet = anydeskValido('12345678a') === false;
  var b277vvac = anydeskValido('') === false;
  var b277vnul = anydeskValido(null) === false;
  var b277u9 = anydeskUrl('123456789') === 'anydesk:123456789';
  var b277uesp = anydeskUrl('123 456 789') === 'anydesk:123456789';
  var b277umal = anydeskUrl('123') === '';
  var b277d9 = anydeskDisplay('123456789') === '123 456 789';
  var b277d10 = anydeskDisplay('1234567890') === '1234567890';
  console.log('277B) válido 9:', b277v9, '| válido 10:', b277v10, '| válido con espacios:', b277vesp, '| 8 no:', b277v8, '| 11 no:', b277v11, '| con letra no:', b277vlet, '| vacío no:', b277vvac, '| null no:', b277vnul, '| url 9:', b277u9, '| url con espacios:', b277uesp, '| url inválido vacío:', b277umal, '| display 9 agrupado:', b277d9, '| display 10 tal cual:', b277d10);
  // 277C: conectarAnydesk en escritorio (IPC) y en teléfono (esquema
  // + copiar ID), con registro en conexionesAnydesk.
  cloudUser = { uid: 'u1', nombre: 'Gerardo', email: 'gerardo@checklist.local' };
  var llamadasDesk277 = [];
  var reg277 = [];
  var open277 = [];
  var clip277 = [];
  global.Cloud.registrarConexionAnydesk = async function (d) { reg277.push(d); };
  global.Desktop = { conectarAnydesk: async function (id) { llamadasDesk277.push(id); return { metodo: 'exe' }; } };
  var c277desk = await conectarAnydesk('123456789', { hostname: 'PC-01', equipoId: 'd1' });
  var c277deskOk = c277desk === true && llamadasDesk277.length === 1 && llamadasDesk277[0] === '123456789' &&
    reg277.length === 1 && reg277[0].anydeskId === '123456789' && reg277[0].usuarioUid === 'u1' && reg277[0].origen === 'escritorio';
  var c277mal = await conectarAnydesk('123');
  var c277malOk = c277mal === false && llamadasDesk277.length === 1 && reg277.length === 1;
  delete global.Desktop;
  global.open = function (url) { open277.push(url); return null; };
  global.navigator.clipboard = { writeText: async function (t) { clip277.push(t); } };
  var c277tel = await conectarAnydesk('123456789', { hostname: 'PC-01', equipoId: 'd1' });
  var c277telOk = c277tel === true && open277.length === 1 && open277[0] === 'anydesk:123456789' && clip277.length === 1 && clip277[0] === '123456789' &&
    reg277.length === 2 && reg277[1].origen === 'telefono' && reg277[1].hostname === 'PC-01';
  console.log('277C) escritorio: IPC con el ID + registro:', c277deskOk, '| ID inválido no intenta nada:', c277malOk, '| teléfono: abre anydesk: + copia ID + registro:', c277telOk);
  // 277D: botón «Conectar por AnyDesk» en Equipos detectados y en la
  // tarjeta del equipo (y sus handlers).
  detectados = [
    { id: 'd1', hostname: 'PC-01', marca: 'Dell', modelo: 'Latitude', serie: 'S1', anydeskId: '123456789', anydeskAlias: 'pc@ad', detectadoEn: Date.now(), usado: false },
    { id: 'd2', hostname: 'PC-02', marca: 'HP', modelo: 'ProBook', serie: 'S2', detectadoEn: Date.now(), usado: false }
  ];
  renderDetectados();
  var detHtml277 = document.getElementById('detList').innerHTML;
  var d277btn = detHtml277.indexOf('data-det-anydesk="123456789"') !== -1 && detHtml277.indexOf('Conectar por AnyDesk') !== -1;
  var d277linea = detHtml277.indexOf('AnyDesk: 123 456 789 (pc@ad)') !== -1;
  var d277uno = (detHtml277.match(/data-det-anydesk/g) || []).length === 1;
  cloudRole = 'admin';
  var prep277 = mkPrep({ id: 'p277', equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'Latitude', serie: 'S1', inventario: '100', hostname: 'PC-01', anydeskId: '123456789', anydeskAlias: '' } });
  var card277 = cardHtml(prep277);
  var d277card = card277.indexOf('data-anydesk="p277"') !== -1 && card277.indexOf('Conectar por AnyDesk') !== -1 && card277.indexOf('AnyDesk: 123 456 789') !== -1;
  var card277sin = cardHtml(mkPrep({ id: 'p278' }));
  var d277cardSin = card277sin.indexOf('data-anydesk') === -1;
  var llamadasDet277 = [];
  global.Desktop = { conectarAnydesk: async function (id) { llamadasDet277.push(id); return { metodo: 'exe' }; } };
  var tAdk277 = { classList: { contains: function () { return false; } }, hasAttribute: function () { return false; }, getAttribute: function () { return null; }, closest: function (sel) { return sel === '[data-det-anydesk]' ? { getAttribute: function () { return '123456789'; } } : null; } };
  document.getElementById('detList')._h.click[0]({ target: tAdk277 });
  await sleep(50);
  var d277clickDet = llamadasDet277.length === 1 && llamadasDet277[0] === '123456789';
  state.preparations.push(prep277);
  var llamadasList277 = [];
  global.Desktop = { conectarAnydesk: async function (id) { llamadasList277.push(id); return { metodo: 'exe' }; } };
  var tList277 = { classList: { contains: function () { return false; } }, hasAttribute: function (a) { return a === 'data-anydesk'; }, getAttribute: function (a) { return a === 'data-anydesk' ? 'p277' : null; }, closest: function (sel) { return sel === '[data-anydesk]' ? { getAttribute: function () { return 'p277'; } } : null; } };
  document.getElementById('list')._h.click[0]({ target: tList277 });
  await sleep(50);
  var d277clickList = llamadasList277.length === 1 && llamadasList277[0] === '123456789';
  console.log('277D) detectados: botón + línea con alias:', d277btn && d277linea, '| solo el equipo con ID tiene botón:', d277uno, '| tarjeta: botón + ID visible:', d277card, '| tarjeta sin ID: sin botón:', d277cardSin, '| clic en detectados conecta:', d277clickDet, '| clic en tarjeta conecta:', d277clickList);
  // 277E: remoto puro: código, config STUN, estados, documento, aviso,
  // disponibilidad de compartir.
  var e277cod = remotoGenerarCodigo();
  var e277codOk = /^\d{6}$/.test(e277cod) && e277cod.charAt(0) !== '0';
  var e277cod2 = remotoGenerarCodigo();
  var e277codDist = e277cod2 !== e277cod || /^\d{6}$/.test(e277cod2);
  var e277val = remotoCodigoValido('123456') === true && remotoCodigoValido('12345') === false && remotoCodigoValido('1234567') === false && remotoCodigoValido('abcdef') === false;
  var cfg277 = remotoPeerConfig();
  var e277stun = cfg277.iceServers.length === 2 && cfg277.iceServers[0].urls === 'stun:stun.l.google.com:19302' && cfg277.iceServers[1].urls === 'stun:stun1.l.google.com:19302';
  var e277noturn = JSON.stringify(cfg277).indexOf('turn:') === -1;
  var e277est = remotoEsEstadoValido('esperando') && remotoEsEstadoValido('activa') && remotoEsEstadoValido('terminada') && !remotoEsEstadoValido('borrada') && !remotoEsEstadoValido('');
  var doc277 = remotoSesionDoc('u1', 'Gerardo', 'PC-01');
  var e277doc = doc277.estado === 'esperando' && doc277.creadorUid === 'u1' && doc277.creadorNombre === 'Gerardo' && doc277.equipo === 'PC-01' && doc277.offer === null && doc277.answer === null && doc277.visorUid === '';
  var e277aviso = remotoAvisoHtml('Axel') === '🔴 Tu pantalla está siendo vista por Axel.';
  global.Desktop = { listarPantallas: async function () { return [{ id: 's0', name: 'Pantalla 1' }]; } };
  var e277puedeSi = remotoPuedeCompartir() === true;
  delete global.Desktop;
  var e277puedeNo = remotoPuedeCompartir() === false;
  console.log('277E) código 6 dígitos sin 0 inicial:', e277codOk, '| segundo código válido:', e277codDist, '| código válido/inválido:', e277val, '| STUN Google x2:', e277stun, '| sin TURN:', e277noturn, '| estados válido/inválido:', e277est, '| documento de sesión:', e277doc, '| aviso de consentimiento:', e277aviso, '| compartir con escritorio sí / sin él no:', e277puedeSi && e277puedeNo);
  // 277F: flujo completo con mocks (compartir -> unirse -> ver -> detener).
  function MockPC277(cfg) {
    this.cfg = cfg; this.tracks = []; this.ontrack = null; this.onicecandidate = null;
    this.localDescription = null; this.remoteDescription = null; this.connectionState = 'connected'; this.closed = false; this._cands = [];
  }
  MockPC277.prototype.addTrack = function (tr, st) { this.tracks.push(tr); };
  MockPC277.prototype.createOffer = async function () { return { type: 'offer', sdp: 'sdp-offer-277' }; };
  MockPC277.prototype.createAnswer = async function () { return { type: 'answer', sdp: 'sdp-answer-277' }; };
  MockPC277.prototype.setLocalDescription = async function (d) { this.localDescription = d; };
  MockPC277.prototype.setRemoteDescription = async function (d) { this.remoteDescription = d; };
  MockPC277.prototype.addIceCandidate = async function (c) { this._cands.push(c); };
  MockPC277.prototype.close = function () { this.closed = true; };
  global.RTCPeerConnection = MockPC277;
  global.navigator.mediaDevices = { getDisplayMedia: async function () { return { getTracks: function () { return [{ kind: 'video', stop: function () {} }]; } }; } };
  var sesiones277 = {};
  var subCb277 = null;
  global.Cloud.crearSesionRemota = async function (s) { sesiones277[s.codigo] = Object.assign({}, s, { iceCreador: [], iceVisor: [] }); };
  global.Cloud.obtenerSesionRemota = async function (c) { return sesiones277[c] || null; };
  global.Cloud.actualizarSesionRemota = async function (c, patch) { Object.assign(sesiones277[c], patch); };
  global.Cloud.agregarCandidatoRemoto = async function (c, lado, cand) { (lado === 'creador' ? sesiones277[c].iceCreador : sesiones277[c].iceVisor).push(cand); };
  global.Cloud.subscribeSesionRemota = function (c, cb) { subCb277 = cb; return function () { subCb277 = null; }; };
  global.Cloud.subscribeSesionesRemotas = function (cb) { cb(Object.keys(sesiones277).map(function (k) { return sesiones277[k]; })); return function () {}; };
  global.Desktop = { listarPantallas: async function () { return [{ id: 's0', name: 'Pantalla 1' }]; }, elegirPantalla: async function () { return true; } };
  remotoAbrir();
  var f277btnSi = document.getElementById('btnRemotoCompartir').disabled === false;
  var f277share = await remotoIniciarCompartir();
  var cod277 = remotoEstado.codigo;
  var pcShare277 = remotoEstado.pc;
  var f277shareOk = f277share === true && /^\d{6}$/.test(cod277) && sesiones277[cod277] && sesiones277[cod277].estado === 'esperando' &&
    sesiones277[cod277].offer && sesiones277[cod277].offer.sdp === 'sdp-offer-277' && pcShare277.tracks.length === 1 &&
    document.getElementById('remotoCodigoPropio').value === cod277 && document.getElementById('remotoEsperando').hidden === false;
  remotoCerrarLocal();
  var f277join = await remotoUnirse(cod277);
  var pcVer277 = remotoEstado.pc;
  var f277joinOk = f277join === true && pcVer277.remoteDescription && pcVer277.remoteDescription.sdp === 'sdp-offer-277' &&
    sesiones277[cod277].answer && sesiones277[cod277].answer.sdp === 'sdp-answer-277' && sesiones277[cod277].estado === 'activa' &&
    sesiones277[cod277].visorNombre === 'Gerardo' && document.getElementById('remotoPanelVer').hidden === false;
  pcVer277.ontrack({ streams: [{ id: 'stream-277' }] });
  var f277video = document.getElementById('remotoVideo').srcObject && document.getElementById('remotoVideo').srcObject.id === 'stream-277';
  var f277stop = await remotoDetener();
  var f277stopOk = f277stop === true && sesiones277[cod277].estado === 'terminada' && pcVer277.closed === true && remotoEstado.rol === null && document.getElementById('remotoPanelVer').hidden === true;
  var f277malCod = await remotoUnirse('12345');
  var f277sinSes = await remotoUnirse('999999');
  var f277red = html277.indexOf('No se pudo conectar; la red bloquea la conexión directa') !== -1;
  console.log('277F) compartir habilitado en escritorio:', f277btnSi, '| compartir crea sesión + offer + track:', f277shareOk, '| unirse: answer + activa + visor:', f277joinOk, '| el visor recibe el video:', f277video, '| detener cierra y marca terminada:', f277stopOk, '| código corto no une:', f277malCod === false, '| código sin sesión no une:', f277sinSes === false, '| aviso de red bloqueada:', f277red);
  // 277G: SIN canal de control: nunca createDataChannel, nunca eventos
  // de mouse/teclado en el código remoto; el visor solo recibe video.
  var g277html = html277.indexOf('createDataChannel') === -1;
  var g277peer = String(remotoCrearPeer).indexOf('createDataChannel') === -1;
  var g277share = String(remotoIniciarCompartir).indexOf('createDataChannel') === -1;
  var g277join = String(remotoUnirse).indexOf('createDataChannel') === -1;
  var g277cambio = String(remotoAlCambiarSesion).indexOf('createDataChannel') === -1;
  var g277mouse = String(remotoUnirse).indexOf('mousemove') === -1 && String(remotoIniciarCompartir).indexOf('keydown') === -1;
  var g277videoEl = html277.indexOf('id="remotoVideo"') !== -1 && html277.indexOf('<video') !== -1;
  var g277sinCanal = typeof pcVer277.createDataChannel === 'undefined';
  console.log('277G) sin createDataChannel en el HTML:', g277html, '| ni en crearPeer:', g277peer, '| ni en compartir:', g277share, '| ni en unirse:', g277join, '| ni en cambios de sesión:', g277cambio, '| sin mouse/teclado en remoto:', g277mouse, '| elemento <video> presente:', g277videoEl, '| el peer del visor no tiene canal:', g277sinCanal);
  // 277H: consentimiento: la PC ve quién la mira; al terminar, se cierra.
  var pcH277 = new MockPC277(remotoPeerConfig());
  remotoEstado = { rol: 'compartir', codigo: '123456', pc: pcH277, stream: null, visorNombre: '', unsub: null, unsubLista: remotoEstado.unsubLista, sesion: null, iceVistos: 0, temporizador: null };
  await remotoAlCambiarSesion({ codigo: '123456', estado: 'activa', visorUid: 'u2', visorNombre: 'Axel', answer: { type: 'answer', sdp: 'sdp-x' }, iceVisor: [{ candidate: 'cand-1', sdpMid: '0', sdpMLineIndex: 0 }] });
  await sleep(50);
  var h277ver = pcH277.remoteDescription && pcH277.remoteDescription.sdp === 'sdp-x' && pcH277._cands.length === 1;
  var h277banner = document.getElementById('remotoVisorNombre').textContent === 'Axel' && document.getElementById('remotoAviso').hidden === false && document.getElementById('remotoEsperando').hidden === true;
  var h277bannerHtml = html277.indexOf('id="remotoAviso"') !== -1 && html277.indexOf('Tu pantalla está siendo vista por') !== -1 && html277.indexOf('id="btnRemotoDetenerCompartir"') !== -1;
  await remotoAlCambiarSesion({ estado: 'terminada' });
  var h277fin = remotoEstado.rol === null && pcH277.closed === true;
  console.log('277H) al unirse el visor: answer + candidato aplicados:', h277ver, '| aviso con el nombre del visor:', h277banner, '| aviso + Detener en el HTML:', h277bannerHtml, '| al terminar se cierra el peer:', h277fin);
  // 277I: el chat «Solucionar problemas» enlaza a la vista remota.
  var i277html = html277.indexOf('data-sol-sug="remoto"') !== -1 && html277.indexOf('Ver la pantalla de esta PC') !== -1 && html277.indexOf('id="btnGoRemoto"') !== -1 && html277.indexOf('Ver pantalla remota') !== -1;
  var tRem277 = { closest: function (sel) { return sel === '[data-sol-sug]' ? { getAttribute: function () { return 'remoto'; }, textContent: '👁️ Ver la pantalla de esta PC' } : null; } };
  document.getElementById('solSugRow')._h.click[0]({ target: tRem277 });
  var i277nav = document.getElementById('viewRemoto').hidden === false && document.getElementById('viewSolucionar').hidden === true;
  console.log('277I) chip remoto + botón en Inicio en el HTML:', i277html, '| el chip lleva a la vista remota:', i277nav);
  // 277J: flujo detector -> nube y reglas de las colecciones nuevas.
  var j277rep = fb277.indexOf('const d = Object.assign({}, info || {});') !== -1;
  var j277exp = fb277.indexOf('crearSesionRemota,') !== -1 && fb277.indexOf('registrarConexionAnydesk,') !== -1;
  var j277regSes = rules277.indexOf('match /sesionesRemotas/{codigo}') !== -1 && rules277.indexOf('creadorUid == request.auth.uid') !== -1 && rules277.indexOf('request.resource.data.visorUid == request.auth.uid') !== -1;
  var j277regAdk = rules277.indexOf('match /conexionesAnydesk/{id}') !== -1 && rules277.indexOf('usuarioUid == request.auth.uid') !== -1;
  console.log('277J) reportDetected pasa el info tal cual (con anydeskId):', j277rep, '| Cloud exporta remoto + anydesk:', j277exp, '| reglas sesiones (creador/visor):', j277regSes, '| reglas conexiones (uid propio):', j277regAdk);
'''

rep("\n  process.exit(0);\n})();\n", SERIE277 + "\n  process.exit(0);\n})();\n")

open(P, 'w', encoding='utf-8').write(s)
print('test20277.js generado')
