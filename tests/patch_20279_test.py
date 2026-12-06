# Parche de pruebas 2.5.29: test20278.js -> test20279.js.
# 1) Extrae el <script> actual de www/index.html a
# tests/checklist20279.js. 2) Copia test20278.js a test20279.js y
# actualiza la versión (2.5.28 -> 2.5.29, 2.5.27 -> 2.5.28,
# gradle 82 -> 83, 81 -> 82; bundle md5 644f4ddd… -> bc4d5e99… porque
# firebase.js SÍ cambia en 2.5.29). 3) Los checks de escritorio de
# 277A/278A pasan a 2.5.29 (esta entrega SÍ actualiza el escritorio,
# a diferencia de la 2.5.28). 4) Stub de Cloud con getModulos /
# setModulo / subscribeModulos. 5) Agrega la serie 279 (panel de
# módulos: oculto para analista, atenuado para admin, guarda de ruta,
# interruptor con merge, expulsión en vivo, caché sin conexión,
# suscripción en vivo; remoto como noveno módulo).
# Uso: python3 patch_20279_test.py (corre desde tests/, DESPUÉS de
# patch_20279_web.py y de pnpm build:cloud)
import hashlib
import os
import shutil

BASE = '/home/hatch/workspace/android/checklist-cloud'
TESTS = os.path.join(BASE, 'tests')
SRC = os.path.join(TESTS, 'test20278.js')
P = os.path.join(TESTS, 'test20279.js')

# --- Extraer el <script> actual de www/index.html.
html = open(os.path.join(BASE, 'www/index.html'), encoding='utf-8').read()
i = html.index('<script>', html.index('firebase-config'))
j = html.index('</script>', i)
open(os.path.join(TESTS, 'checklist20279.js'), 'w', encoding='utf-8').write(html[i + len('<script>'):j])
print('checklist20279.js extraido:', j - i - len('<script>'), 'bytes')
md5html = hashlib.md5(open(os.path.join(BASE, 'www/index.html'), 'rb').read()).hexdigest()
print('md5 www/index.html:', md5html)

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


# --- SRC y versión 2.5.29.
rep("const SRC = fs.readFileSync(__dirname + '/checklist20278.js', 'utf8');",
    "const SRC = fs.readFileSync(__dirname + '/checklist20279.js', 'utf8');")
# Bundle nuevo 2.5.29 (firebase.js con módulos): md5 bc4d5e99…
repall('644f4dddfb52426a0504f5829403cccf', 'bc4d5e99ba4b244750b950787086de8e')
repall('2.5.28', '2.5.29')
repall('2.5.27', '2.5.28')
repall('2.5.26', '2.5.27')
repall('versionCode 82', 'versionCode 83')
repall('versionCode 81', 'versionCode 82')
# Etiquetas «bundle sin cambio» (8 series + 277A + 278A): el bundle SÍ
# cambió en 2.5.29.
repall('bundle 2.5.28 (sin cambio) (644f4ddd…)', 'bundle 2.5.29 (bc4d5e99…)')
repall('bundle nuevo 2.5.28 (sin cambio)', 'bundle nuevo 2.5.29 (bc4d5e99…)')
rep("'| bundle sin cambio 2.5.28 (644f4ddd…):'", "'| bundle nuevo 2.5.29 (bc4d5e99…):'")
# El contador n271: el regex lleva los puntos escapados, así que el
# repall de arriba no lo toca; se cambia explícito (sigue habiendo
# 3 '2.5.29': 2 sitios + resumen del chat).
BS = chr(92)
rep("var n271 = (html.match(/2" + BS + ".5" + BS + ".28/g) || []).length;",
    "var n271 = (html.match(/2" + BS + ".5" + BS + ".29/g) || []).length;")
# 277A/278A: el escritorio AHORA va en 2.5.29 (esta entrega lo actualiza).
rep("var a277desk = pkgDesk277.indexOf('\"version\": \"2.5.28\"') !== -1; // (278) escritorio sigue en 2.5.28: lo actualiza otro agente.",
    "var a277desk = pkgDesk277.indexOf('\"version\": \"2.5.29\"') !== -1; // (279) escritorio en 2.5.29: esta entrega lo actualiza.")
rep("'| desktop package sigue 2.5.28 (otro agente):'", "'| desktop package 2.5.29:'")
rep("var a278desk = pkgDesk278.indexOf('\"version\": \"2.5.28\"') !== -1 && pkgDesk278.indexOf('\"version\": \"2.5.29\"') === -1;",
    "var a278desk = pkgDesk278.indexOf('\"version\": \"2.5.29\"') !== -1;")
rep("'| escritorio sigue 2.5.28 (otro agente):'", "'| escritorio 2.5.29:'")
# 278A: firebase.js AHORA trae lo nuevo de módulos (antes «sin lo nuevo»).
rep("// 278A: versión 2.5.29 en 3 sitios, gradle 82, bundle SIN cambio\n  // (firebase.js no se toca), escritorio sigue en 2.5.28.",
    "// 278A: versión 2.5.29 en 3 sitios, gradle 83, bundle NUEVO 2.5.29\n  // (firebase.js con módulos), escritorio en 2.5.29.")
rep("var a278fbSin = fb278.indexOf('respACarta') === -1 && fb278.indexOf('wrapTextWidth') === -1;",
    "var a278fbSin = ['getModulos', 'setModulo', 'subscribeModulos'].every(function (f) { return fb278.indexOf(f) !== -1; });")
rep("'| firebase.js sin lo nuevo:'", "'| firebase.js con módulos:'")

# --- Stub de Cloud: funciones de módulos (almacén falso en memoria).
rep("  subscribeRenta: () => () => {}, saveRenta: async () => {}, deleteRenta: async () => {},",
    "  subscribeRenta: () => () => {}, saveRenta: async () => {}, deleteRenta: async () => {},\n"
    "  getModulos: async () => (global.__modulosDoc || {}),\n"
    "  setModulo: async (id, activo) => { global.__modulosDoc = Object.assign({}, global.__modulosDoc || {}); global.__modulosDoc[id] = !!activo; },\n"
    "  subscribeModulos: (cb) => { global.__modulosCb = cb; return () => { global.__modulosCb = null; }; },")

SERIE279 = '''
  // Helpers 279.
  var MOD279_BTN = { preparar: 'btnGoPreparar', rec: 'btnGoRec', for: 'btnGoFor', mant: 'btnGoMant', resp: 'btnGoResp', acuse: 'btnGoAcuse', carta: 'btnGoCarta', solucionar: 'btnGoSolucionar', remoto: 'btnGoRemoto' };
  function modReset279() {
    global.__modulosDoc = {};
    modulosConfig = null;
    localStorage.removeItem(MODULOS_CACHE_KEY);
    modulosAplicar({});
  }
  function modFireToggle279(id) {
    var h = els['modulosList']._h.click[0];
    var t = { closest: function (sel) { return sel === '[data-modulo-toggle]' ? { getAttribute: function () { return id; } } : null; } };
    h({ target: t });
  }
  // 279A: versión 2.5.29 en 3 sitios, gradle 83, bundle NUEVO
  // (firebase.js con getModulos/setModulo/subscribeModulos) y reglas
  // con config/modulos; escritorio en 2.5.29 (esta entrega lo actualiza).
  var html279 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle279 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var pkgDesk279 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var fb279 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var rules279 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var fbBundle279 = fs.readFileSync(__dirname + '/../www/cloud/firebase.bundle.js', 'utf8');
  var crypto279 = require('crypto');
  var md5bundle279 = crypto279.createHash('md5').update(fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js')).digest('hex');
  var a279ver = html279.includes('Versión 2.5.29') && html279.includes('Versión: 2.5.29') && !html279.includes('2.5.28') && n271 === 3;
  var a279gradle = gradle279.indexOf('versionCode 83') !== -1 && gradle279.indexOf('versionName "2.5.29"') !== -1;
  var a279fb = ['async function getModulos', 'async function setModulo', 'function subscribeModulos', "doc(db, 'config', 'modulos')"].every(function (f) { return fb279.includes(f); }) && fb279.includes('getModulos,') && fb279.includes('setModulo,') && fb279.includes('subscribeModulos,');
  var a279bundle = md5bundle279 === 'bc4d5e99ba4b244750b950787086de8e' && ['getModulos', 'setModulo', 'subscribeModulos'].every(function (f) { return fbBundle279.includes(f); });
  var _rm279 = rules279.indexOf('match /config/modulos');
  var a279rules = _rm279 !== -1 && rules279.slice(_rm279, _rm279 + 200).indexOf('allow create, update: if isAdmin();') !== -1 && rules279.slice(_rm279, _rm279 + 200).indexOf('allow delete: if false;') !== -1;
  var a279desk = pkgDesk279.indexOf('"version": "2.5.29"') !== -1;
  console.log('279A) versión 2.5.29 en 3 sitios, sin 2.5.28:', a279ver, '| gradle 83 / 2.5.29:', a279gradle, '| firebase.js con módulos:', a279fb, '| bundle nuevo 2.5.29 (bc4d5e99…):', a279bundle, '| reglas config/modulos:', a279rules, '| escritorio 2.5.29:', a279desk);
  // 279B: por defecto TODO activo: 9 módulos, vistas y botones.
  modReset279();
  doLogin('usuario');
  var b279allOn = MODULOS.length === 9 && MODULOS.map(function (m) { return m.id; }).join(',') === 'preparar,rec,for,mant,resp,acuse,carta,solucionar,remoto' &&
    MODULOS.every(function (m) { return moduloActivo(m.id) && VISTA_MODULO[m.vista] === m.id; });
  var b279btns = MODULOS.every(function (m) { var b = document.getElementById(MOD279_BTN[m.id]); return b && b.hidden === false && !b.classList.contains('modulo-off'); });
  var b279remoto = MODULOS.some(function (m) { return m.id === 'remoto' && m.vista === 'remoto' && m.btn === 'btnGoRemoto' && m.nombre === 'Ver pantalla remota'; });
  console.log('279B) por defecto todo activo (9 módulos):', b279allOn, '| 9 botones visibles sin marca:', b279btns, '| remoto es el noveno:', b279remoto);
  // 279C: analista: módulo apagado se OCULTA; admin: lo ve atenuado.
  doLogin('usuario');
  showVista('inicio');
  modulosAplicar({ mant: false, remoto: false });
  var c279usu = document.getElementById('btnGoMant').hidden === true && document.getElementById('btnGoRemoto').hidden === true &&
    document.getElementById('btnGoResp').hidden === false && document.getElementById('btnGoCarta').hidden === false &&
    document.getElementById('btnGoPreparar').hidden === false && document.getElementById('btnGoSolucionar').hidden === false;
  doLogin('admin');
  var c279adm = document.getElementById('btnGoMant').hidden === false && document.getElementById('btnGoRemoto').hidden === false &&
    document.getElementById('btnGoMant').classList.contains('modulo-off') && document.getElementById('btnGoRemoto').classList.contains('modulo-off') &&
    !document.getElementById('btnGoResp').classList.contains('modulo-off');
  console.log('279C) analista: mant+remoto ocultos, resto visible:', c279usu, '| admin: los ve atenuados y marcados:', c279adm);
  modReset279();
  // 279D: guarda de ruta: el analista no entra al módulo apagado
  // (ni por botón ni por llamada directa); el admin sí entra.
  doLogin('usuario');
  showVista('inicio');
  modulosAplicar({ mant: false, remoto: false });
  showVista('mant');
  var d279mant = document.getElementById('viewMant').hidden === true && document.getElementById('viewInicio').hidden === false && toastTxt().indexOf('desactivado') !== -1;
  showVista('remoto');
  var d279remoto = document.getElementById('viewRemoto').hidden === true && document.getElementById('viewInicio').hidden === false && toastTxt().indexOf('desactivado') !== -1;
  showVista('resp');
  var d279resp = document.getElementById('viewResp').hidden === false && document.getElementById('viewInicio').hidden === true;
  doLogin('admin');
  showVista('mant');
  var d279adm = document.getElementById('viewMant').hidden === false;
  console.log('279D) guarda: mant bloqueado para analista:', d279mant, '| remoto bloqueado:', d279remoto, '| resp activo entra:', d279resp, '| admin entra a mant:', d279adm);
  modReset279();
  // 279E: panel de módulos: solo admin, 9 filas con su interruptor.
  CLOUD_ENABLED = true;
  doLogin('admin');
  await loadModulos();
  var e279html = document.getElementById('modulosList').innerHTML || '';
  var e279filas = (e279html.match(/data-modulo-toggle="/g) || []).length;
  var e279nombres = ['Por preparar', 'Recibir renta', 'Entrega Renta', 'Mantenimientos Preventivos', 'Responsiva', 'Acuse Sistemas', 'Carta Responsiva', 'Solucionar problemas', 'Ver pantalla remota'].every(function (n) { return e279html.indexOf(n) !== -1; });
  modulosAplicar({ carta: false });
  var e279html2 = document.getElementById('modulosList').innerHTML || '';
  var e279carta = e279html2.indexOf('data-modulo-toggle="carta"') !== -1 && e279html2.indexOf('Deshabilitado') !== -1 && e279html2.indexOf('>Activar<') !== -1;
  doLogin('usuario');
  renderModulosPanel();
  var e279usu = (document.getElementById('modulosList').innerHTML || '') === '';
  console.log('279E) panel admin: 9 interruptores:', e279filas === 9, '| 9 nombres:', e279nombres, '| carta apagada se marca y ofrece Activar:', e279carta, '| analista: panel vacío:', e279usu);
  CLOUD_ENABLED = false;
  modReset279();
  // 279F: interruptor: apaga y enciende, persiste en la nube y en caché.
  CLOUD_ENABLED = true;
  doLogin('admin');
  modReset279();
  modFireToggle279('mant');
  await sleep(50);
  var f279off = global.__modulosDoc.mant === false && moduloActivo('mant') === false &&
    JSON.parse(localStorage.getItem(MODULOS_CACHE_KEY) || '{}').mant === false;
  modFireToggle279('mant');
  await sleep(50);
  var f279on = global.__modulosDoc.mant === true && moduloActivo('mant') === true;
  // Apagar uno no toca los demás (merge).
  global.__modulosDoc = { mant: false };
  await window.Cloud.setModulo('resp', false);
  var f279merge = global.__modulosDoc.mant === false && global.__modulosDoc.resp === false;
  console.log('279F) toggle apaga mant (nube + caché):', f279off, '| toggle lo vuelve a encender:', f279on, '| setModulo hace merge:', f279merge);
  CLOUD_ENABLED = false;
  modReset279();
  // 279G: si estaba dentro de un módulo que se apaga, se le saca a Inicio.
  doLogin('usuario');
  modReset279();
  showVista('inicio');
  showVista('mant');
  var g279dentro = document.getElementById('viewMant').hidden === false;
  modulosAplicar({ mant: false });
  var g279fuera = document.getElementById('viewMant').hidden === true && document.getElementById('viewInicio').hidden === false && toastTxt().indexOf('desactivado') !== -1;
  doLogin('admin');
  showVista('mant');
  modulosAplicar({ mant: false });
  var g279adm = document.getElementById('viewMant').hidden === false;
  console.log('279G) analista dentro de mant:', g279dentro, '| al apagarlo sale a Inicio:', g279fuera, '| al admin no se le saca:', g279adm);
  modReset279();
  // 279H: sin conexión, el último estado conocido en localStorage manda;
  // caché corrupta se ignora y todo queda activo.
  CLOUD_ENABLED = false;
  doLogin('usuario');
  localStorage.setItem(MODULOS_CACHE_KEY, JSON.stringify({ resp: false, acuse: false }));
  modulosConfig = null;
  var h279lee = modulosLeerCache() === true && moduloActivo('resp') === false && moduloActivo('acuse') === false && moduloActivo('mant') === true;
  refreshModulosAccess();
  var h279btns = document.getElementById('btnGoResp').hidden === true && document.getElementById('btnGoAcuse').hidden === true && document.getElementById('btnGoMant').hidden === false;
  localStorage.setItem(MODULOS_CACHE_KEY, '{no-json');
  modulosConfig = null;
  var h279corr = modulosLeerCache() === false && moduloActivo('resp') === true;
  console.log('279H) caché sin conexión: resp+acuse apagados, resto activo:', h279lee, '| botones ocultos:', h279btns, '| caché corrupta se ignora:', h279corr);
  modReset279();
  // 279I: suscripción en vivo: al llegar la config, se aplica al instante.
  doLogin('usuario');
  modReset279();
  showVista('inicio');
  var unsub279 = window.Cloud.subscribeModulos(function (d) { modulosAplicar(d); });
  global.__modulosCb({ remoto: false, solucionar: false });
  var i279off = document.getElementById('btnGoRemoto').hidden === true && document.getElementById('btnGoSolucionar').hidden === true && document.getElementById('btnGoResp').hidden === false;
  global.__modulosCb({});
  var i279on = document.getElementById('btnGoRemoto').hidden === false && document.getElementById('btnGoSolucionar').hidden === false;
  unsub279();
  var i279unsub = global.__modulosCb === null;
  console.log('279I) suscripción apaga remoto+solucionar en vivo:', i279off, '| al vaciarse vuelven:', i279on, '| unsubscribe limpia:', i279unsub);
  modReset279();
  CLOUD_ENABLED = false;
'''

rep("\n  process.exit(0);\n})();\n", SERIE279 + "\n  process.exit(0);\n})();\n")

open(P, 'w', encoding='utf-8').write(s)
print('test20279.js generado')
