# Parche de pruebas 2.5.30: test20279.js -> test20280.js.
# 1) Extrae el <script> actual de www/index.html a
# tests/checklist20280.js. 2) Copia test20279.js a test20280.js y
# actualiza la versión (2.5.29 -> 2.5.30, 2.5.28 -> 2.5.29,
# 2.5.27 -> 2.5.28, 2.5.26 -> 2.5.27; gradle 83 -> 84, 82 -> 83;
# bundle md5 bc4d5e99… -> d3daeb10… porque firebase.js SÍ cambia en
# 2.5.30). 3) La serie 279 pasa de 9 a 10 módulos (alfalab es el
# décimo). 4) Stub de Cloud con crearUsuarioAlfalab /
# subscribeUsuariosAlfalab / archivarUsuarioAlfalab. 5) Agrega la serie
# 280 (módulo Alfalab: vista y funciones, envío en blanco por WhatsApp
# con enlace alfalab.html, lista suscrita pendiente/llenada, compartir
# WA/correo, Excel, archivar/restaurar, formulario directo con
# borrador, módulo apagable nº 10).
# Uso: python3 patch_20280_test.py (corre desde tests/, DESPUÉS de
# patch_20280_web.py y de pnpm build:cloud)
import hashlib
import os
import shutil

BASE = '/home/hatch/workspace/android/checklist-cloud'
TESTS = os.path.join(BASE, 'tests')
SRC = os.path.join(TESTS, 'test20279.js')
P = os.path.join(TESTS, 'test20280.js')

# --- Extraer el <script> actual de www/index.html.
html = open(os.path.join(BASE, 'www/index.html'), encoding='utf-8').read()
i = html.index('<script>', html.index('firebase-config'))
j = html.index('</script>', i)
open(os.path.join(TESTS, 'checklist20280.js'), 'w', encoding='utf-8').write(html[i + len('<script>'):j])
print('checklist20280.js extraido:', j - i - len('<script>'), 'bytes')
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


# --- SRC y versión 2.5.30.
rep("const SRC = fs.readFileSync(__dirname + '/checklist20279.js', 'utf8');",
    "const SRC = fs.readFileSync(__dirname + '/checklist20280.js', 'utf8');")
# Bundle nuevo 2.5.30 (firebase.js con Alfalab): md5 d3daeb10…
repall('bc4d5e99ba4b244750b950787086de8e', 'd3daeb10d9e26f51ab308aed939c1457')
repall('2.5.29', '2.5.30')
repall('2.5.28', '2.5.29')
repall('2.5.27', '2.5.28')
repall('2.5.26', '2.5.27')
repall('versionCode 83', 'versionCode 84')
repall('versionCode 82', 'versionCode 83')
# El contador n271: el regex lleva los puntos escapados, así que el
# repall de arriba no lo toca; se cambia explícito (sigue habiendo
# 3 '2.5.30': 2 sitios + resumen del chat).
BS = chr(92)
rep("var n271 = (html.match(/2" + BS + ".5" + BS + ".29/g) || []).length;",
    "var n271 = (html.match(/2" + BS + ".5" + BS + ".30/g) || []).length;")

# --- Serie 279: de 9 a 10 módulos (alfalab es el décimo).
rep("  var MOD279_BTN = { preparar: 'btnGoPreparar', rec: 'btnGoRec', for: 'btnGoFor', mant: 'btnGoMant', resp: 'btnGoResp', acuse: 'btnGoAcuse', carta: 'btnGoCarta', solucionar: 'btnGoSolucionar', remoto: 'btnGoRemoto' };",
    "  var MOD279_BTN = { preparar: 'btnGoPreparar', rec: 'btnGoRec', for: 'btnGoFor', mant: 'btnGoMant', resp: 'btnGoResp', alfalab: 'btnGoAlfalab', acuse: 'btnGoAcuse', carta: 'btnGoCarta', solucionar: 'btnGoSolucionar', remoto: 'btnGoRemoto' };")
rep("  // 279B: por defecto TODO activo: 9 módulos, vistas y botones.",
    "  // 279B: por defecto TODO activo: 10 módulos, vistas y botones.")
rep("  var b279allOn = MODULOS.length === 9 && MODULOS.map(function (m) { return m.id; }).join(',') === 'preparar,rec,for,mant,resp,acuse,carta,solucionar,remoto' &&",
    "  var b279allOn = MODULOS.length === 10 && MODULOS.map(function (m) { return m.id; }).join(',') === 'preparar,rec,for,mant,resp,alfalab,acuse,carta,solucionar,remoto' &&")
rep("  var b279remoto = MODULOS.some(function (m) { return m.id === 'remoto' && m.vista === 'remoto' && m.btn === 'btnGoRemoto' && m.nombre === 'Ver pantalla remota'; });",
    "  var b279alfalab = MODULOS.some(function (m) { return m.id === 'alfalab' && m.vista === 'alfalab' && m.btn === 'btnGoAlfalab' && m.nombre === 'Creación de usuarios de Alfalab'; });")
rep("  console.log('279B) por defecto todo activo (9 módulos):', b279allOn, '| 9 botones visibles sin marca:', b279btns, '| remoto es el noveno:', b279remoto);",
    "  console.log('279B) por defecto todo activo (10 módulos):', b279allOn, '| 10 botones visibles sin marca:', b279btns, '| alfalab es el décimo:', b279alfalab);")
rep("  // 279E: panel de módulos: solo admin, 9 filas con su interruptor.",
    "  // 279E: panel de módulos: solo admin, 10 filas con su interruptor.")
rep("  var e279nombres = ['Por preparar', 'Recibir renta', 'Entrega Renta', 'Mantenimientos Preventivos', 'Responsiva', 'Acuse Sistemas', 'Carta Responsiva', 'Solucionar problemas', 'Ver pantalla remota'].every(function (n) { return e279html.indexOf(n) !== -1; });",
    "  var e279nombres = ['Por preparar', 'Recibir renta', 'Entrega Renta', 'Mantenimientos Preventivos', 'Responsiva', 'Creación de usuarios de Alfalab', 'Acuse Sistemas', 'Carta Responsiva', 'Solucionar problemas', 'Ver pantalla remota'].every(function (n) { return e279html.indexOf(n) !== -1; });")
rep("  console.log('279E) panel admin: 9 interruptores:', e279filas === 9, '| 9 nombres:', e279nombres, '| carta apagada se marca y ofrece Activar:', e279carta, '| analista: panel vacío:', e279usu);",
    "  console.log('279E) panel admin: 10 interruptores:', e279filas === 10, '| 10 nombres:', e279nombres, '| carta apagada se marca y ofrece Activar:', e279carta, '| analista: panel vacío:', e279usu);")

# --- Stub de Cloud: funciones de Alfalab.
rep("  subscribeModulos: (cb) => { global.__modulosCb = cb; return () => { global.__modulosCb = null; }; },",
    "  subscribeModulos: (cb) => { global.__modulosCb = cb; return () => { global.__modulosCb = null; }; },\n"
    "  crearUsuarioAlfalab: async () => 'ALF-STUB',\n"
    "  subscribeUsuariosAlfalab: (cb) => { global.__alfCb = cb; return () => { global.__alfCb = null; }; },\n"
    "  archivarUsuarioAlfalab: async () => {},")

SERIE280 = '''
  // 280: serie nueva — Creación de usuarios de Alfalab, espejo del
  // módulo de Responsivas: formulario con dos secciones (Usuario nuevo
  // y Usuario de referencia, 5 campos), envío en blanco por WhatsApp
  // con enlace alfalab.html?id=<id>, lista suscrita, compartir WA /
  // correo, Excel, archivar/restaurar, y módulo apagable nº 10.
  // 280A: versión 2.5.30 en 3 sitios, gradle 84, bundle NUEVO
  // (firebase.js con crearUsuarioAlfalab / subscribeUsuariosAlfalab /
  // archivarUsuarioAlfalab) y reglas con /usuariosAlfalab; escritorio
  // en 2.5.30; alfalab.html con los 5 campos en dos secciones.
  var html280 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle280 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var pkgDesk280 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var fb280 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var rules280 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var alfHtml280 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/hosting/public/alfalab.html', 'utf8');
  var fbBundle280 = fs.readFileSync(__dirname + '/../www/cloud/firebase.bundle.js', 'utf8');
  var crypto280 = require('crypto');
  var md5bundle280 = crypto280.createHash('md5').update(fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js')).digest('hex');
  var a280ver = html280.includes('Versión 2.5.30') && html280.includes('Versión: 2.5.30') && !html280.includes('2.5.29') && n271 === 3;
  var a280gradle = gradle280.indexOf('versionCode 84') !== -1 && gradle280.indexOf('versionName "2.5.30"') !== -1;
  var a280fb = ['async function crearUsuarioAlfalab', 'function subscribeUsuariosAlfalab', 'async function archivarUsuarioAlfalab', "collection(db, 'usuariosAlfalab')"].every(function (f) { return fb280.includes(f); }) && fb280.includes('crearUsuarioAlfalab,') && fb280.includes('subscribeUsuariosAlfalab,') && fb280.includes('archivarUsuarioAlfalab,');
  var a280bundle = md5bundle280 === 'd3daeb10d9e26f51ab308aed939c1457' && ['crearUsuarioAlfalab', 'subscribeUsuariosAlfalab', 'archivarUsuarioAlfalab'].every(function (f) { return fbBundle280.includes(f); });
  var _ru280 = rules280.indexOf('match /usuariosAlfalab/{id}');
  var a280rules = _ru280 !== -1 && rules280.slice(_ru280, _ru280 + 400).indexOf('allow get: if true;') !== -1 &&
    rules280.slice(_ru280, _ru280 + 1200).indexOf("changedKeys().hasOnly(['datos', 'estado', 'llenadoEn'])") !== -1 &&
    rules280.indexOf("request.resource.data.estado == 'llenada'") !== -1 &&
    rules280.slice(_ru280, _ru280 + 1600).indexOf('request.resource.data.datos.departamento is string') !== -1 &&
    rules280.slice(_ru280, _ru280 + 1600).indexOf('request.resource.data.datos.refNombre is string') !== -1;
  var a280desk = pkgDesk280.indexOf('"version": "2.5.30"') !== -1;
  var a280alf = alfHtml280.indexOf('Creación de usuario de Alfalab') !== -1 &&
    alfHtml280.indexOf('Usuario nuevo') !== -1 && alfHtml280.indexOf('Usuario de referencia') !== -1 &&
    alfHtml280.indexOf('id="nombre"') !== -1 && alfHtml280.indexOf('id="departamento"') !== -1 &&
    alfHtml280.indexOf('id="area"') !== -1 && alfHtml280.indexOf('id="clave"') !== -1 &&
    alfHtml280.indexOf('id="refNombre"') !== -1 &&
    alfHtml280.indexOf("collection('usuariosAlfalab')") !== -1 &&
    alfHtml280.indexOf('Por favor llena tus datos para la creación de tu usuario de Alfalab') !== -1 &&
    alfHtml280.toLowerCase().indexOf('responsiva') === -1;
  console.log('280A) versión 2.5.30 en 3 sitios, sin 2.5.29:', a280ver, '| gradle 84 / 2.5.30:', a280gradle, '| firebase.js con Alfalab:', a280fb, '| bundle nuevo 2.5.30 (d3daeb10…):', a280bundle, '| reglas usuariosAlfalab:', a280rules, '| escritorio 2.5.30:', a280desk, '| alfalab.html 5 campos:', a280alf);
  // 280B: por defecto TODO activo: 10 módulos, alfalab el décimo,
  // botón visible sin marca.
  modReset279();
  doLogin('usuario');
  var b280allOn = MODULOS.length === 10 && MODULOS.map(function (m) { return m.id; }).join(',') === 'preparar,rec,for,mant,resp,alfalab,acuse,carta,solucionar,remoto' &&
    MODULOS.every(function (m) { return moduloActivo(m.id) && VISTA_MODULO[m.vista] === m.id; });
  var b280btns = MODULOS.every(function (m) { var b = document.getElementById(MOD279_BTN[m.id]); return b && b.hidden === false && !b.classList.contains('modulo-off'); });
  var b280alf = MODULOS.some(function (m) { return m.id === 'alfalab' && m.vista === 'alfalab' && m.btn === 'btnGoAlfalab' && m.view === 'viewAlfalab' && m.nombre === 'Creación de usuarios de Alfalab'; });
  console.log('280B) por defecto todo activo (10 módulos):', b280allOn, '| 10 botones visibles sin marca:', b280btns, '| alfalab es el décimo:', b280alf);
  // 280C: analista: alfalab apagado se OCULTA; admin: lo ve atenuado.
  doLogin('usuario');
  showVista('inicio');
  modulosAplicar({ alfalab: false });
  var c280usu = document.getElementById('btnGoAlfalab').hidden === true &&
    document.getElementById('btnGoResp').hidden === false && document.getElementById('btnGoAcuse').hidden === false;
  doLogin('admin');
  var c280adm = document.getElementById('btnGoAlfalab').hidden === false &&
    document.getElementById('btnGoAlfalab').classList.contains('modulo-off') &&
    !document.getElementById('btnGoResp').classList.contains('modulo-off');
  console.log('280C) analista: alfalab oculto, resto visible:', c280usu, '| admin: lo ve atenuado y marcado:', c280adm);
  modReset279();
  // 280D: guarda de ruta: el analista no entra a alfalab apagado
  // (ni por botón ni por llamada directa); el admin sí entra.
  doLogin('usuario');
  showVista('inicio');
  modulosAplicar({ alfalab: false });
  showVista('alfalab');
  var d280bloq = document.getElementById('viewAlfalab').hidden === true && document.getElementById('viewInicio').hidden === false && toastTxt().indexOf('desactivado') !== -1;
  showVista('resp');
  var d280resp = document.getElementById('viewResp').hidden === false && document.getElementById('viewInicio').hidden === true;
  doLogin('admin');
  showVista('alfalab');
  var d280adm = document.getElementById('viewAlfalab').hidden === false;
  console.log('280D) guarda: alfalab bloqueado para analista:', d280bloq, '| resp activo entra:', d280resp, '| admin entra a alfalab:', d280adm);
  modReset279();
  // 280E: panel de módulos: 10 interruptores con el nombre de Alfalab;
  // apagarlo desde el panel lo marca Deshabilitado y ofrece Activar.
  CLOUD_ENABLED = true;
  doLogin('admin');
  await loadModulos();
  var e280html = document.getElementById('modulosList').innerHTML || '';
  var e280filas = (e280html.match(/data-modulo-toggle="/g) || []).length;
  var e280nombre = e280html.indexOf('Creación de usuarios de Alfalab') !== -1 && e280html.indexOf('data-modulo-toggle="alfalab"') !== -1;
  modulosAplicar({ alfalab: false });
  var e280html2 = document.getElementById('modulosList').innerHTML || '';
  var e280apag = e280html2.indexOf('data-modulo-toggle="alfalab"') !== -1 && e280html2.indexOf('Deshabilitado') !== -1 && e280html2.indexOf('>Activar<') !== -1;
  console.log('280E) panel admin: 10 interruptores:', e280filas === 10, '| nombre y toggle de alfalab:', e280nombre, '| alfalab apagado se marca y ofrece Activar:', e280apag);
  CLOUD_ENABLED = false;
  modReset279();
  // 280F: la vista Alfalab existe en el HTML con sus dos secciones, los
  // 5 campos, el texto de invitación y los 4 botones; el código trae
  // las funciones espejo; alfalab.html se sirve en local (HTTP 200).
  var f280html = html.indexOf('id="btnGoAlfalab"') !== -1 && html.indexOf('Creación de usuarios de Alfalab') !== -1 &&
    html.indexOf('id="viewAlfalab"') !== -1 && html.indexOf('Usuario nuevo') !== -1 &&
    html.indexOf('Usuario de referencia') !== -1 &&
    html.indexOf('id="fAlf-nombre"') !== -1 && html.indexOf('id="fAlf-departamento"') !== -1 &&
    html.indexOf('id="fAlf-area"') !== -1 && html.indexOf('id="fAlf-clave"') !== -1 &&
    html.indexOf('id="fAlf-refnombre"') !== -1 && html.indexOf('id="fAlf-wa"') !== -1 &&
    html.indexOf('id="btnAlfEnviar"') !== -1 && html.indexOf('id="btnAlfBlanco"') !== -1 &&
    html.indexOf('id="btnAlfGuardar"') !== -1 && html.indexOf('id="btnAlfLimpiar"') !== -1 &&
    html.indexOf('Solicitudes enviadas') !== -1 && html.indexOf('id="alfList"') !== -1 &&
    html.indexOf('id="btnAlfVerAnt"') !== -1 && html.indexOf('Ver solicitudes anteriores') !== -1 &&
    html.indexOf('id="alfArchBox"') !== -1 && html.indexOf('id="alfArchList"') !== -1 &&
    html.indexOf('Solicitudes archivadas') !== -1 &&
    html.indexOf('Por favor llena tus datos para la creación de tu usuario de Alfalab') !== -1;
  var f280src = SRC.indexOf('function alfEnviarEnBlanco') !== -1 && SRC.indexOf('function renderAlfList') !== -1 &&
    SRC.indexOf('function alfGuardarExcel') !== -1 && SRC.indexOf('function alfXlsxBlob') !== -1 &&
    SRC.indexOf('function alfCopiarEnlace') !== -1 && SRC.indexOf('function alfEnviarCorreo') !== -1 &&
    SRC.indexOf('function alfCardHtml') !== -1 && SRC.indexOf('function alfArchivar') !== -1 &&
    SRC.indexOf('function alfListClick') !== -1 && SRC.indexOf('alfMostrarArchivadas') !== -1 &&
    SRC.indexOf('data-alf-wa') !== -1 && SRC.indexOf('data-alf-mail') !== -1 &&
    SRC.indexOf('data-alf-xlsx') !== -1 && SRC.indexOf('data-alf-copy') !== -1 &&
    SRC.indexOf('data-alf-archivar') !== -1 && SRC.indexOf('data-alf-restaurar') !== -1 &&
    SRC.indexOf('alfalab.html?id=') !== -1 && SRC.indexOf('ALF_URL_BASE') !== -1 &&
    SRC.indexOf('No hay solicitudes archivadas') !== -1 &&
    SRC.indexOf('¿Archivar esta solicitud? Podrás verla en Solicitudes anteriores.') !== -1 &&
    SRC.indexOf('Por favor llena tus datos para la creación de tu usuario de Alfalab: ') !== -1;
  var http280 = require('http');
  var srv280 = http280.createServer(function (req, res) { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(alfHtml280); });
  await new Promise(function (res2) { srv280.listen(0, '127.0.0.1', res2); });
  var port280 = srv280.address().port;
  var body280 = await new Promise(function (res2, rej) {
    http280.get({ host: '127.0.0.1', port: port280, path: '/alfalab.html' }, function (r) {
      var b = '';
      r.on('data', function (c) { b += c; });
      r.on('end', function () { res2({ status: r.statusCode, body: b }); });
    }).on('error', rej);
  });
  srv280.close();
  var f280served = body280.status === 200 && body280.body.indexOf('Por favor llena tus datos para la creación de tu usuario de Alfalab') !== -1 &&
    body280.body.indexOf('Usuario nuevo') !== -1 && body280.body.indexOf('Usuario de referencia') !== -1;
  console.log('280F) vista + 2 secciones + 5 campos + botones en HTML:', f280html, '| funciones espejo en la app:', f280src, '| alfalab.html servida en local (HTTP 200):', f280served);
  // 280G: sin nube el botón avisa con toast y no abre WhatsApp ni
  // llama a Cloud; con Cloud crea la solicitud (con el nombre del
  // técnico) y abre wa.me al número configurado; sin número cae al
  // chooser con el texto de invitación.
  // (278) reasignó global.open a open278; se restaura el stub 259.
  global.open = function (u) { opened259.push(String(u)); return null; };
  opened259.length = 0;
  document.getElementById('btnAlfBlanco')._h.click[0]();
  var g280sin = opened259.length === 0 && toastTxt().indexOf('necesita conexión a la nube') !== -1;
  doLogin('usuario');
  var cloud280 = [];
  global.Cloud.crearUsuarioAlfalab = async function (nombre) { cloud280.push(nombre); return 'ALF-ABC123'; };
  CLOUD_ENABLED = true;
  opened259.length = 0;
  document.getElementById('fAlf-wa').value = '5512345678';
  var ok280g = await alfEnviarEnBlanco();
  var url280g = opened259.length === 1 ? opened259[0] : '';
  var txt280g = url280g.indexOf('https://wa.me/525512345678?text=') === 0 ? decodeURIComponent(url280g.split('text=')[1]) : '';
  var g280con = ok280g === true && cloud280.length === 1 && cloud280[0] === 'Test User' &&
    opened259.length === 1 && url280g.indexOf('https://wa.me/525512345678?text=') === 0 &&
    txt280g.indexOf('Por favor llena tus datos para la creación de tu usuario de Alfalab: https://checklist-soporte.web.app/alfalab.html?id=ALF-ABC123') === 0 &&
    toastTxt().indexOf('Solicitud creada, enviada al número de WhatsApp.') !== -1;
  opened259.length = 0;
  document.getElementById('fAlf-wa').value = '';
  var ok280g2 = await alfEnviarEnBlanco();
  var url280g2 = opened259.length === 1 ? opened259[0] : '';
  var txt280g2 = url280g2.indexOf('https://wa.me/?text=') === 0 ? decodeURIComponent(url280g2.split('text=')[1]) : '';
  var g280chooser = ok280g2 === true && opened259.length === 1 &&
    txt280g2.indexOf('Por favor llena tus datos para la creación de tu usuario de Alfalab: https://checklist-soporte.web.app/alfalab.html?id=ALF-ABC123') === 0 &&
    toastTxt().indexOf('No hay número de WhatsApp configurado, elige el contacto.') !== -1;
  CLOUD_ENABLED = false;
  console.log('280G) sin nube: no abre WhatsApp y avisa:', g280sin, '| con número crea y abre wa.me:', g280con, '| sin número: chooser con el texto:', g280chooser);
  // 280H: la lista suscrita muestra pendientes y llenadas: la llenada
  // trae los 5 datos y los 3 botones; la pendiente trae Copiar enlace.
  // El usuario normal suscribe solo con su uid.
  var cb280 = null; var uid280 = null;
  global.Cloud.subscribeUsuariosAlfalab = function (cb, uid) { cb280 = cb; uid280 = uid; return function () {}; };
  CLOUD_ENABLED = true;
  cloudAlfUnsub = null;
  showVista('alfalab');
  var h280sub = typeof cb280 === 'function' && uid280 === 'u1';
  var r280pend = { id: 'A1', creadoPor: 'u1', creadoPorNombre: 'Test User', creadoEn: Date.now() - 60000, estado: 'pendiente', datos: null };
  var r280llen = { id: 'A2', creadoPor: 'u1', creadoPorNombre: 'Test User', creadoEn: Date.now(), estado: 'llenada', llenadoEn: Date.now(),
    datos: { nombre: 'Carlos Méndez', departamento: 'Sistemas', area: 'Soporte', clave: 'ALF-042', refNombre: 'Laura Gómez' } };
  cb280([r280pend, r280llen]);
  var list280 = document.getElementById('alfList').innerHTML;
  var h280lista = list280.indexOf('Pendiente') !== -1 && list280.indexOf('Llenada') !== -1 &&
    list280.indexOf('Carlos Méndez') !== -1 && list280.indexOf('Departamento: Sistemas') !== -1 &&
    list280.indexOf('Área: Soporte') !== -1 && list280.indexOf('Clave (usuario): ALF-042') !== -1 &&
    list280.indexOf('Nombre completo (referencia): Laura Gómez') !== -1 &&
    list280.indexOf('data-alf-copy="A1"') !== -1 && list280.indexOf('data-alf-wa="A2"') !== -1 &&
    list280.indexOf('data-alf-mail="A2"') !== -1 && list280.indexOf('data-alf-xlsx="A2"') !== -1 &&
    list280.indexOf('Copiar enlace') !== -1 && list280.indexOf('Compartir por WhatsApp') !== -1 &&
    list280.indexOf('Enviar por correo') !== -1 && list280.indexOf('Guardar en Excel') !== -1 &&
    list280.indexOf('data-alf-xlsx') < list280.indexOf('data-alf-copy');
  console.log('280H) suscribe con uid propio:', h280sub, '| lista con pendiente y llenada (5 datos):', h280lista);
  // 280I: el dispatch delegado de la lista: copiar el enlace de una
  // pendiente, compartir por WhatsApp y por correo una llenada, y
  // guardar su Excel (.xlsx real con los 5 datos); al llegar el
  // llenado, la tarjeta se actualiza sola.
  function clickAlf280(attr, id) {
    var t = { classList: { contains() { return false; } },
      closest(sel) { return sel === '[' + attr + ']' ? { getAttribute(a) { return id; } } : null; },
      hasAttribute(a) { return a === attr; },
      getAttribute(a) { return id; } };
    els['alfList']._h.click[0]({ target: t });
  }
  // (277) dejó un stub de navigator.clipboard: con él, copiar va al
  // portapapeles; sin él, cae al chooser wa.me (como 263E).
  var nClip280 = clip277.length;
  opened259.length = 0;
  clickAlf280('data-alf-copy', 'A1');
  var i280copyClip = clip277.length === nClip280 + 1 && clip277[clip277.length - 1] === 'https://checklist-soporte.web.app/alfalab.html?id=A1' && opened259.length === 0;
  global.navigator.clipboard = undefined;
  opened259.length = 0;
  clickAlf280('data-alf-copy', 'A1');
  var url280copy = opened259.length === 1 ? opened259[0] : '';
  var i280copy = opened259.length === 1 && url280copy.indexOf('https://wa.me/?text=') === 0 &&
    decodeURIComponent(url280copy.split('text=')[1]).indexOf('https://checklist-soporte.web.app/alfalab.html?id=A1') !== -1;
  opened259.length = 0;
  clickAlf280('data-alf-wa', 'A2');
  var wa280 = opened259.length === 1 && opened259[0].indexOf('https://wa.me/?text=') === 0 ? decodeURIComponent(opened259[0].split('text=')[1]) : '';
  var i280wa = opened259.length === 1 && wa280.indexOf('Creación de usuario de Alfalab — Checklist de Soporte') !== -1 &&
    wa280.indexOf('Nombre Completo: Carlos Méndez') !== -1 && wa280.indexOf('Departamento: Sistemas') !== -1 &&
    wa280.indexOf('Área: Soporte') !== -1 && wa280.indexOf('Clave (usuario): ALF-042') !== -1 &&
    wa280.indexOf('Nombre completo (referencia): Laura Gómez') !== -1;
  global.location.href = '';
  clickAlf280('data-alf-mail', 'A2');
  var mail280 = global.location.href;
  var i280mail = mail280.indexOf('mailto:?subject=Creaci%C3%B3n%20de%20usuario%20de%20Alfalab%3A%20Carlos%20M%C3%A9ndez') === 0 &&
    decodeURIComponent(mail280.split('&body=')[1]).indexOf('Nombre Completo: Carlos Méndez') !== -1 &&
    decodeURIComponent(mail280.split('&body=')[1]).indexOf('Clave (usuario): ALF-042') !== -1;
  global.location.href = '';
  var blob280 = alfXlsxBlob(r280llen);
  var txt280xlsx = Buffer.from(await blob280.arrayBuffer()).toString('utf8');
  var i280blob = txt280xlsx.indexOf('Carlos Méndez') !== -1 && txt280xlsx.indexOf('Sistemas') !== -1 &&
    txt280xlsx.indexOf('Soporte') !== -1 && txt280xlsx.indexOf('ALF-042') !== -1 &&
    txt280xlsx.indexOf('Laura Gómez') !== -1 &&
    txt280xlsx.indexOf('Nombre Completo') !== -1 && txt280xlsx.indexOf('Departamento') !== -1 &&
    txt280xlsx.indexOf('Clave (usuario)') !== -1;
  clickAlf280('data-alf-xlsx', 'A2');
  await sleep(50);
  var i280xlsx = i280blob && toastTxt().indexOf('Excel descargado: alfalab-carlos-m-ndez.xlsx') !== -1;
  var r280pendLlen = { id: 'A1', creadoPor: 'u1', creadoPorNombre: 'Test User', creadoEn: Date.now() - 60000, estado: 'llenada', llenadoEn: Date.now(),
    datos: { nombre: 'Ana Ruiz', departamento: 'Ventas', area: 'RH', clave: 'ALF-007', refNombre: 'Luis Torres' } };
  cb280([r280pendLlen, r280llen]);
  var list280b = document.getElementById('alfList').innerHTML;
  var i280vivo = list280b.indexOf('data-alf-copy="A1"') === -1 && list280b.indexOf('Ana Ruiz') !== -1 &&
    list280b.indexOf('data-alf-wa="A1"') !== -1 && list280b.indexOf('data-alf-xlsx="A1"') !== -1;
  console.log('280I) copiar enlace de pendiente (portapapeles):', i280copyClip, '| copiar enlace (chooser wa.me):', i280copy, '| WhatsApp de llenada:', i280wa, '| correo de llenada:', i280mail, '| Excel .xlsx con los 5 datos:', i280xlsx, '| al llenarse se actualiza sola:', i280vivo);
  // 280J: archivar pide confirmación: si dice que no, no archiva; si
  // dice que sí, llama a Cloud y al llegar por suscripción la tarjeta
  // sale de la principal y entra en archivadas; restaurar la devuelve.
  global.Cloud.archivarUsuarioAlfalab = async function (id, arch) { (global.__arch280 = global.__arch280 || []).push([id, arch]); return true; };
  global.__arch280 = [];
  cloudAlfUnsub = null;
  CLOUD_ENABLED = true;
  showVista('alfalab');
  var r280arch = { id: 'A3', creadoPor: 'u1', creadoPorNombre: 'Test User', creadoEn: Date.now() - 120000, estado: 'llenada', llenadoEn: Date.now() - 120000,
    archivado: true, archivadoEn: Date.now() - 10000,
    datos: { nombre: 'Ana Ruiz', departamento: 'Ventas', area: 'RH', clave: 'ALF-007', refNombre: 'Luis Torres' } };
  cb280([r280pend, r280llen, r280arch]);
  var list280j = document.getElementById('alfList').innerHTML;
  var j280main = list280j.indexOf('data-alf-archivar="A1"') !== -1 && list280j.indexOf('data-alf-archivar="A2"') !== -1 &&
    list280j.indexOf('A3') === -1 && list280j.indexOf('Ana Ruiz') === -1 &&
    list280j.indexOf('Carlos Méndez') !== -1 && list280j.indexOf('Pendiente') !== -1 &&
    document.getElementById('alfArchBox').hidden === true && document.getElementById('alfArchList').innerHTML === '';
  document.getElementById('btnAlfVerAnt')._h.click[0]();
  var arch280 = document.getElementById('alfArchList').innerHTML;
  var j280arch = document.getElementById('alfArchBox').hidden === false &&
    arch280.indexOf('Ana Ruiz') !== -1 && arch280.indexOf('Llenada') !== -1 && arch280.indexOf('Archivada') !== -1 &&
    arch280.indexOf('Departamento: Ventas') !== -1 && arch280.indexOf('Clave (usuario): ALF-007') !== -1 &&
    arch280.indexOf('data-alf-restaurar="A3"') !== -1 &&
    arch280.indexOf('data-alf-wa="A3"') !== -1 && arch280.indexOf('data-alf-xlsx="A3"') !== -1 &&
    document.getElementById('alfList').innerHTML.indexOf('A3') === -1;
  function clickAlf280b(attr, id, listId) {
    var t = { classList: { contains() { return false; } },
      closest(sel) { return sel === '[' + attr + ']' ? { getAttribute(a) { return id; } } : null; },
      hasAttribute(a) { return a === attr; },
      getAttribute(a) { return id; } };
    els[listId || 'alfList']._h.click[0]({ target: t });
  }
  global.__arch280 = [];
  clickAlf280b('data-alf-archivar', 'A2');
  await sleep(10);
  var msg280j = document.getElementById('confirmMsg').textContent || '';
  var j280preg = msg280j.indexOf('¿Archivar esta solicitud? Podrás verla en Solicitudes anteriores.') !== -1;
  answerConfirm(false);
  await sleep(10);
  var j280no = global.__arch280.length === 0;
  clickAlf280b('data-alf-archivar', 'A2');
  await sleep(10);
  answerConfirm(true);
  await sleep(50);
  var j280si = global.__arch280.length === 1 && global.__arch280[0][0] === 'A2' && global.__arch280[0][1] === true &&
    toastTxt().indexOf('Solicitud archivada.') !== -1;
  var r280llenArch = Object.assign({}, r280llen, { archivado: true, archivadoEn: Date.now() });
  cb280([r280pend, r280llenArch, r280arch]);
  var list280jd = document.getElementById('alfList').innerHTML;
  var arch280d = document.getElementById('alfArchList').innerHTML;
  var j280mueve = list280jd.indexOf('A2') === -1 && list280jd.indexOf('Carlos Méndez') === -1 &&
    list280jd.indexOf('data-alf-archivar="A1"') !== -1 &&
    arch280d.indexOf('Carlos Méndez') !== -1 && arch280d.indexOf('data-alf-restaurar="A2"') !== -1 &&
    arch280d.indexOf('Archivada') !== -1;
  clickAlf280b('data-alf-restaurar', 'A2', 'alfArchList');
  await sleep(50);
  var j280rest = global.__arch280.length === 2 && global.__arch280[1][0] === 'A2' && global.__arch280[1][1] === false &&
    toastTxt().indexOf('Solicitud restaurada.') !== -1;
  cb280([r280pend, r280llen, r280arch]);
  var list280jr = document.getElementById('alfList').innerHTML;
  var j280vuelve = list280jr.indexOf('Carlos Méndez') !== -1 && list280jr.indexOf('data-alf-archivar="A2"') !== -1;
  console.log('280J) lista principal solo activas con Archivar:', j280main, '| toggle muestra archivada con datos y Restaurar:', j280arch, '| confirmación pedida:', j280preg, '| No no archiva:', j280no, '| Sí archiva y avisa:', j280si, '| sale de principal y entra en archivadas:', j280mueve, '| restaurar vuelve a la principal:', j280rest && j280vuelve);
  CLOUD_ENABLED = false;
  modReset279();
  // 280K: el formulario directo del técnico sigue el patrón de
  // Responsivas: validación de los 5 campos, Enviar por WhatsApp con
  // número, Guardar y cerrar con borrador que se restaura al reabrir,
  // y Limpiar que vacía y borra el borrador sin tocar el número.
  var ids280 = ['fAlf-nombre', 'fAlf-departamento', 'fAlf-area', 'fAlf-clave', 'fAlf-refnombre'];
  var vals280 = ['Carlos Méndez', 'Sistemas', 'Soporte', 'ALF-042', 'Laura Gómez'];
  function setAlf280(vals) {
    ids280.forEach(function (id, k) { document.getElementById(id).value = vals[k]; });
  }
  document.getElementById('fAlf-wa').value = '5512345678';
  // El número se guarda en localStorage al teclear (evento input),
  // como en el teléfono real; así alfCargarWa lo restaura al reabrir.
  document.getElementById('fAlf-wa')._h.input[0]({ target: document.getElementById('fAlf-wa') });
  setAlf280(['Carlos Méndez', 'Sistemas', 'Soporte', 'ALF-042', '']);
  opened259.length = 0;
  document.getElementById('btnAlfEnviar')._h.click[0]();
  var k280falla = opened259.length === 0 && toastTxt().indexOf('Faltan: Nombre completo (referencia).') !== -1;
  setAlf280(vals280);
  opened259.length = 0;
  document.getElementById('btnAlfEnviar')._h.click[0]();
  var wa280k = opened259.length === 1 && opened259[0].indexOf('https://wa.me/525512345678?text=') === 0 ? decodeURIComponent(opened259[0].split('text=')[1]) : '';
  var k280enviar = opened259.length === 1 && wa280k.indexOf('Creación de usuario de Alfalab — Checklist de Soporte') !== -1 &&
    wa280k.indexOf('Nombre Completo: Carlos Méndez') !== -1 && wa280k.indexOf('Departamento: Sistemas') !== -1 &&
    wa280k.indexOf('Área: Soporte') !== -1 && wa280k.indexOf('Clave (usuario): ALF-042') !== -1 &&
    wa280k.indexOf('Nombre completo (referencia): Laura Gómez') !== -1;
  var k280limpio = ids280.every(function (id) { return document.getElementById(id).value === ''; }) &&
    global.localStorage.getItem('checklist-soporte-alf-borrador-v1') === null;
  setAlf280(vals280);
  document.getElementById('btnAlfGuardar')._h.click[0]();
  var borr280k = null;
  try { borr280k = JSON.parse(global.localStorage.getItem('checklist-soporte-alf-borrador-v1') || 'null'); } catch (e) { borr280k = null; }
  var k280guardar = !!borr280k && borr280k['fAlf-nombre'] === 'Carlos Méndez' && borr280k['fAlf-clave'] === 'ALF-042' && toastTxt().indexOf('Solicitud guardada') !== -1;
  showVista('alfalab');
  var k280restaura = document.getElementById('fAlf-nombre').value === 'Carlos Méndez' && document.getElementById('fAlf-refnombre').value === 'Laura Gómez';
  document.getElementById('btnAlfLimpiar')._h.click[0]();
  var k280limpiar = ids280.every(function (id) { return document.getElementById(id).value === ''; }) &&
    global.localStorage.getItem('checklist-soporte-alf-borrador-v1') === null &&
    document.getElementById('fAlf-wa').value === '5512345678';
  console.log('280K) validación fallida no abre WhatsApp:', k280falla, '| envío WA con número y 5 campos:', k280enviar, '| tras enviar limpia y borra borrador:', k280limpio, '| Guardar y cerrar guarda borrador:', k280guardar, '| al reabrir se restaura:', k280restaura, '| Limpiar vacía, borra borrador y conserva número:', k280limpiar);
  CLOUD_ENABLED = false;
'''

rep("\n  process.exit(0);\n})();\n", SERIE280 + "\n  process.exit(0);\n})();\n")

open(P, 'w', encoding='utf-8').write(s)
print('test20280.js generado')
