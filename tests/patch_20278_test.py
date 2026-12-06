# Parche de pruebas 2.5.28: test20277.js -> test20278.js.
# 1) Extrae el <script> actual de www/index.html a
# tests/checklist20278.js. 2) Copia test20277.js a test20278.js y
# actualiza la versión (2.5.27 -> 2.5.28, 2.5.26 -> 2.5.27,
# 2.5.25 -> 2.5.26, gradle 81 -> 82, 80 -> 81). 3) firebase.js NO
# cambia en 2.5.28 (bundle sigue md5 644f4dddfb52426a0504f5829403cccf):
# las etiquetas «bundle 2.5.28» que deja el cascadeo se corrigen a
# «bundle 2.5.27 (sin cambio)». El escritorio TAMPOCO cambia (lo
# actualiza otro agente): el check de desktop de 277A vuelve a
# 2.5.27. 4) Tests heredados 272B/273B/273C/273D con los valores
# nuevos de la firma de p2 (título 518, línea 603, última legal 493,
# bloque termina 616): CAMBIO INTENCIONADO de 2.5.28 — el re-wrap por
# ancho real para justificar deja 39 líneas legales en vez de 41, la
# firma sube 22 pt; el hueco limpio sigue en 75 pt y el PDF sigue en
# 2 páginas. 5) Agrega la serie 278 (PDF justificado + pase
# Responsiva -> Carta con datos prellenados). 6) Agrega la entrada
# 2.5.28 al docs/CHANGELOG.md con el md5 real de www/index.html.
# Uso: python3 patch_20278_test.py (corre desde tests/, DESPUÉS de
# patch_20278_web.py)
import hashlib
import os
import shutil

BASE = '/home/hatch/workspace/android/checklist-cloud'
TESTS = os.path.join(BASE, 'tests')
SRC = os.path.join(TESTS, 'test20277.js')
P = os.path.join(TESTS, 'test20278.js')
CL = os.path.join(BASE, 'docs/CHANGELOG.md')

# --- Extraer el <script> actual de www/index.html.
html = open(os.path.join(BASE, 'www/index.html'), encoding='utf-8').read()
i = html.index('<script>', html.index('firebase-config'))
j = html.index('</script>', i)
open(os.path.join(TESTS, 'checklist20278.js'), 'w', encoding='utf-8').write(html[i + len('<script>'):j])
print('checklist20278.js extraido:', j - i - len('<script>'), 'bytes')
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


# --- SRC y versión 2.5.28.
rep("const SRC = fs.readFileSync(__dirname + '/checklist20277.js', 'utf8');",
    "const SRC = fs.readFileSync(__dirname + '/checklist20278.js', 'utf8');")
repall('2.5.27', '2.5.28')
repall('2.5.26', '2.5.27')
repall('2.5.25', '2.5.26')
repall('versionCode 81', 'versionCode 82')
repall('versionCode 80', 'versionCode 81')
# --- El contador n271: el regex lleva los puntos escapados, así que
# el repall de arriba no lo toca; se cambia explícito (sigue habiendo
# 3 '2.5.28': 2 sitios + resumen del chat).
BS = chr(92)
rep("var n271 = (html.match(/2" + BS + ".5" + BS + ".27/g) || []).length;",
    "var n271 = (html.match(/2" + BS + ".5" + BS + ".28/g) || []).length;")
# --- Bundle SIN cambio en 2.5.28 (firebase.js no se toca): las
# etiquetas que el cascadeo dejó como «bundle 2.5.28» vuelven a
# «bundle 2.5.27 (sin cambio)» con el mismo md5 644f4ddd…
repall('bundle 2.5.28', 'bundle 2.5.27 (sin cambio)')
repall('bundle nuevo 2.5.28', 'bundle nuevo 2.5.27 (sin cambio)')
repall('bundle 2.5.27 (sin cambio) 2.5.27', 'bundle 2.5.27 (sin cambio)')
# --- Escritorio sin cambio en 2.5.28 (lo actualiza otro agente):
# el check de desktop de 277A vuelve a 2.5.27.
rep("var a277desk = pkgDesk277.indexOf('\"version\": \"2.5.28\"') !== -1;",
    "var a277desk = pkgDesk277.indexOf('\"version\": \"2.5.27\"') !== -1; // (278) escritorio sigue en 2.5.27: lo actualiza otro agente.")
rep("'| desktop package 2.5.28:'", "'| desktop package sigue 2.5.27 (otro agente):'")

# --- Heredados 272B/273B/273C/273D: CAMBIO INTENCIONADO de 2.5.28.
# El re-wrap por ancho real para justificar deja 39 líneas legales
# en vez de 41: la firma de la página 2 sube 22 pt (título 540→518,
# línea 625→603, última legal 515→493, bloque termina 638→616). El
# hueco limpio título→línea sigue en 75 pt y el PDF sigue en
# 2 páginas; la página 1 no se mueve (326/411).
rep(
    "  // 272B: la firma de la página 1 quedó más abajo, con hueco limpio\n"
    "  // de 25–35 mm para firmar (2 equipos, caso 266H).",
    "  // 272B: la firma de la página 1 quedó más abajo, con hueco limpio\n"
    "  // de 25–35 mm para firmar (2 equipos, caso 266H). (278) La firma\n"
    "  // de p2 sube de 540/625 a 518/603 por el re-wrap al justificar el\n"
    "  // texto legal (39 líneas en vez de 41); el hueco limpio sigue en\n"
    "  // 75 pt y la página 1 no se mueve.")
rep("    lines272.length === 2 && titulo2272 === 540 && linea2272 === 625 &&",
    "    lines272.length === 2 && titulo2272 === 518 && linea2272 === 603 &&")
rep("'| 2 páginas y firma p2 también baja (título 540, línea 625, hueco limpio 75):'",
    "'| 2 páginas y firma p2 también baja (título 518, línea 603, hueco limpio 75):'")
rep("titulo2272 === 540 && linea2272 === 625", "titulo2272 === 518 && linea2272 === 603")
rep("    titulo2273 === 540 && linea2273 === 625 && limpio2273 === 75 &&",
    "    titulo2273 === 518 && linea2273 === 603 && limpio2273 === 75 &&")
rep("'| p2 título 540, línea 625:', titulo2273 === 540 && linea2273 === 625 && limpio2273 === 75,",
    "'| p2 título 518, línea 603:', titulo2273 === 518 && linea2273 === 603 && limpio2273 === 75,")
rep(
    "  // 273C: la firma de la página 2 no se solapa con el texto legal:\n"
    "  // la última línea de RESPONSABILIDADES termina en ytop 515 y el\n"
    "  // título de la firma está en 540 (25 pt después); el bloque\n"
    "  // termina en 638 pt de 720 útiles, sin empujar a una tercera página.",
    "  // 273C: la firma de la página 2 no se solapa con el texto legal:\n"
    "  // (278) la última línea de RESPONSABILIDADES termina en ytop 493\n"
    "  // (antes 515 por el re-wrap al justificar) y el título de la\n"
    "  // firma está en 518 (25 pt después); el bloque termina en 616 pt\n"
    "  // de 720 útiles, sin empujar a una tercera página.")
rep("  var c273ok = idxP2273 !== -1 && lastLegal273 === 515 && titulo2273 - lastLegal273 === 25 && titulo2273 + 98 === 638 && titulo2273 + 98 <= 720;",
    "  var c273ok = idxP2273 !== -1 && lastLegal273 === 493 && titulo2273 - lastLegal273 === 25 && titulo2273 + 98 === 616 && titulo2273 + 98 <= 720;")
rep("  console.log('273C) sin solape: última línea legal ytop 515, título firma 540 (+25 pt):', idxP2273 !== -1 && lastLegal273 === 515 && titulo2273 - lastLegal273 === 25, '| bloque p2 termina en 638 ≤ 720:', titulo2273 + 98 === 638 && titulo2273 + 98 <= 720);",
    "  console.log('273C) sin solape: última línea legal ytop 493, título firma 518 (+25 pt):', idxP2273 !== -1 && lastLegal273 === 493 && titulo2273 - lastLegal273 === 25, '| bloque p2 termina en 616 ≤ 720:', titulo2273 + 98 === 616 && titulo2273 + 98 <= 720);")
rep("  // firma de la página 2 queda en el mismo sitio (línea 625); la",
    "  // (278) firma de la página 2 queda en el mismo sitio (línea 603); la")
repall("(756 - sigLines273(pdf273d1)[1]) === 625", "(756 - sigLines273(pdf273d1)[1]) === 603")
repall("(756 - sigLines273(pdf273d10)[1]) === 625", "(756 - sigLines273(pdf273d10)[1]) === 603")
repall("(756 - sigLines273(pdf273d20)[1]) === 625", "(756 - sigLines273(pdf273d20)[1]) === 603")
rep("  console.log('273D) 1 equipo: 2 páginas, líneas p1 395 / p2 625:', d273a, '| 10 equipos: 2 páginas, líneas p1 539 / p2 625:', d273b, '| 20 equipos: 2 páginas, líneas p1 699 / p2 625:', d273c);",
    "  console.log('273D) 1 equipo: 2 páginas, líneas p1 395 / p2 603:', d273a, '| 10 equipos: 2 páginas, líneas p1 539 / p2 603:', d273b, '| 20 equipos: 2 páginas, líneas p1 699 / p2 603:', d273c);")

SERIE278 = r'''
  // 278: PDF de la Carta con el texto legal JUSTIFICADO (2.5.28) +
  // pase Responsiva -> Carta Responsiva con los datos prellenados.
  // Justificación: wrapTextWidth (wrap por ancho real) + operador Tw
  // en assemblePdfOps; las líneas no-últimas de cada párrafo quedan
  // a ambos márgenes y el texto sigue verbatim. Pase: botón en el
  // formulario (visible con los 6 datos) y en cada responsiva
  // llenada; abre la Carta por su vía normal (folio al abrir) y
  // prellena los 6 campos con el mapeo Nombre→nombre,
  // Número→colaborador, Sucursal→sucursal, Puesto→puesto,
  // Jefe→jefe, Área→area.
  // 278A: versión 2.5.28 en 3 sitios, gradle 82, bundle SIN cambio
  // (firebase.js no se toca), escritorio sigue en 2.5.27.
  var html278 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle278 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var pkgDesk278 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var fb278 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var crypto278 = require('crypto');
  var md5bundle278 = crypto278.createHash('md5').update(fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js')).digest('hex');
  var a278ver = html278.includes('Versión 2.5.28') && html278.includes('Versión: 2.5.28') && !html278.includes('2.5.27') && n271 === 3;
  var a278gradle = gradle278.indexOf('versionCode 82') !== -1 && gradle278.indexOf('versionName "2.5.28"') !== -1;
  var a278bundle = md5bundle278 === '644f4dddfb52426a0504f5829403cccf';
  var a278fbSin = fb278.indexOf('respACarta') === -1 && fb278.indexOf('wrapTextWidth') === -1;
  var a278desk = pkgDesk278.indexOf('"version": "2.5.27"') !== -1 && pkgDesk278.indexOf('"version": "2.5.28"') === -1;
  console.log('278A) versión 2.5.28 en 3 sitios, sin 2.5.27:', a278ver, '| gradle 82 / 2.5.28:', a278gradle, '| bundle sin cambio 2.5.27 (644f4ddd…):', a278bundle, '| firebase.js sin lo nuevo:', a278fbSin, '| escritorio sigue 2.5.27 (otro agente):', a278desk);
  // 278B: wrapTextWidth (puro): líneas por ancho real, texto verbatim.
  var b278ok = true, b278lineas = 0, b278noUlt = 0, b278maxAncho = 0, b278minNoUlt = 999;
  CARTA_RESPONSABILIDADES.forEach(function (p) {
    var lines = wrapTextWidth(p, 528, 'F1', 9);
    b278lineas += lines.length;
    if (lines.join(' ') !== pdfSafe(p)) b278ok = false;
    lines.forEach(function (ln, i) {
      var w = pdfTextWidth(ln, 'F1', 9);
      if (w > 528 + 0.01) b278ok = false;
      if (w > b278maxAncho) b278maxAncho = w;
      if (i < lines.length - 1) {
        b278noUlt++;
        if (w < b278minNoUlt) b278minNoUlt = w;
        var sp = (ln.match(/ /g) || []).length;
        if (sp === 0) b278ok = false;
        var tw = (528 - w) / sp;
        if (tw < 0 || tw > 2.5) b278ok = false;
      }
    });
  });
  var b278vacio = JSON.stringify(wrapTextWidth('', 528, 'F1', 9)) === JSON.stringify(['']);
  var b278una = wrapTextWidth('Hola', 528, 'F1', 9).length === 1 && wrapTextWidth('Hola', 528, 'F1', 9)[0] === 'Hola';
  var b278viejo = wrapText('aa bb cc', 5).join('|') === 'aa bb|cc';
  console.log('278B) wrap por ancho: 39 líneas, verbatim, ≤528 pt, Tw 0–2,5:', b278ok && b278lineas === 39 && b278noUlt === 31, '| ancho máx:', b278maxAncho.toFixed(1), '| ancho mín no-última:', b278minNoUlt.toFixed(1), '| vacío → [\'\']:', b278vacio, '| una palabra intacta:', b278una, '| wrapText viejo sin cambio:', b278viejo);
  // 278C: el PDF de la Carta justifica la página 2: 31 operadores Tw
  // (uno por línea no-última), cada línea llega a 528 pt (±0,15),
  // nada de Tw en la página 1, texto legal verbatim en el PDF, y la
  // firma de p2 en su sitio nuevo (título 518, línea 603, hueco 75;
  // última legal 493; bloque termina 616 ≤ 720); p1 intacta (326/411).
  async function pdfStrOf278(blob) { return Buffer.from(await blob.arrayBuffer()).toString('latin1'); }
  function unesc278(t) { return t.replace(/\\\\/g, '\\').replace(/\\\(/g, '(').replace(/\\\)/g, ')'); }
  function twRows278(pdfStr) {
    var out = [], re = /([\d.]+) Tw BT \/(F\d) ([\d.]+) Tf ([\d.]+) ([\d.]+) Td \(((?:\\.|[^()\\])*)\) Tj ET\n0 Tw/g, m;
    while ((m = re.exec(pdfStr))) out.push({ tw: Number(m[1]), s: Number(m[3]), x: Number(m[4]), y: Number(m[5]), t: unesc278(m[6]) });
    return out;
  }
  function ytop278(r) { return 756 - r.y - r.s * 0.8; }
  function sigLines278(pdfStr) {
    var out = [], re = /([\d.]+) ([\d.]+) m ([\d.]+) ([\d.]+) l S/g, m;
    while ((m = re.exec(pdfStr))) {
      if (Math.abs(Number(m[1]) - 180) < 1 && Math.abs(Number(m[3]) - 432) < 1 && m[2] === m[4]) out.push(Number(m[2]));
    }
    return out;
  }
  var c278 = { id: 'CARTA-278C', folio: '00042', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', nombre: 'Juan Pérez López', colaborador: '12345', sucursal: 'Polanco', puesto: 'Técnico', area: 'Sistemas', jefe: 'María García', ip: '192.168.1.50', observaciones: 'Sin observaciones', equipos: [{ modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' }, { modelo: 'OptiPlex 7010', marca: 'Dell', serie: 'DEF456', concepto: 'CPU' }] } };
  var pdf278c = await pdfStrOf278(buildPdfCarta(c278));
  var tw278 = twRows278(pdf278c);
  var c278twOk = tw278.length === 31 && tw278.every(function (r) { return r.tw > 0 && r.tw <= 2.5 && r.x === 36 && Math.abs(pdfTextWidth(r.t, 'F1', 9) + r.tw * (r.t.match(/ /g) || []).length - 528) <= 0.15; });
  var c278twMin = Math.min.apply(null, tw278.map(function (r) { return r.tw; }));
  var c278twMax = Math.max.apply(null, tw278.map(function (r) { return r.tw; }));
  var c278p1sin = (pdf278c.slice(0, pdf278c.indexOf('Página: 2 de 2')).match(/[\d.]+ Tw/g) || []).length === 0;
  var c278reset = (pdf278c.match(/0 Tw\n/g) || []).length === 31;
  var rows278c = pdfTextRows(pdf278c);
  var idxP2278 = rows278c.findIndex(function (r) { return r.t === 'Página: 2 de 2'; });
  var legal278 = rows278c.filter(function (r, i) { return i > idxP2278 && r.t !== 'NOMBRE Y FIRMA DEL USUARIO' && r.t.indexOf('Juan P') !== 0 && r.t.indexOf('Página:') !== 0 && r.t.indexOf('RESPONSABILIDADES') !== 0; });
  legal278.forEach(function (r) { r.t = unesc278(r.t); });
  var c278verbatim = legal278.length === 39 && legal278.map(function (r) { return r.t; }).join(' ') === CARTA_RESPONSABILIDADES.map(function (p) { return pdfSafe(p); }).join(' ');
  var c278ultimas = CARTA_RESPONSABILIDADES.map(function (p) { var ls = wrapTextWidth(p, 528, 'F1', 9); return ls[ls.length - 1]; });
  var c278ultSinTw = c278ultimas.every(function (u) { return !tw278.some(function (r) { return r.t === u; }); });
  var tit278 = rows278c.filter(function (r) { return r.t === 'NOMBRE Y FIRMA DEL USUARIO'; });
  var lines278 = sigLines278(pdf278c);
  var lastLegal278 = Math.max.apply(null, legal278.map(ytop278));
  var c278firma = (pdf278c.match(/\/Type \/Page[^s]/g) || []).length === 2 &&
    ytop278(tit278[0]) === 326 && (756 - lines278[0]) === 411 &&
    ytop278(tit278[1]) === 518 && (756 - lines278[1]) === 603 &&
    (756 - lines278[1]) - ytop278(tit278[1]) === 85 && lastLegal278 === 493 &&
    ytop278(tit278[1]) - lastLegal278 === 25 && ytop278(tit278[1]) + 98 === 616;
  console.log('278C) 31 líneas con Tw 0–2,5 llegando a 528 pt:', c278twOk, '| Tw mín/máx:', c278twMin.toFixed(2) + '/' + c278twMax.toFixed(2), '| sin Tw en p1:', c278p1sin, '| Tw restablecido x31:', c278reset, '| texto legal verbatim en el PDF (39 líneas):', c278verbatim, '| últimas de párrafo sin Tw:', c278ultSinTw, '| firma p2 título 518, línea 603, hueco 75, última 493, bloque 616:', c278firma);
  // 278D: pase desde el formulario: prellena los 6 campos, folio
  // asignado al abrir (contador local 7→8, un solo folio consumido),
  // carta nueva (sin editId), equipo/Ip/Observaciones limpios.
  CLOUD_ENABLED = false;
  doLogin('usuario');
  localStorage.removeItem(RESP_BORRADOR_KEY);
  localStorage.setItem(CARTA_FOLIO_LOCAL_KEY, '7');
  cartaEditId = 'viejo';
  document.getElementById('fCa-folio').value = '';
  document.getElementById('fResp-nombre').value = 'Juan Pérez López';
  document.getElementById('fResp-colaborador').value = '12345';
  document.getElementById('fResp-sucursal').value = 'Polanco';
  document.getElementById('fResp-puesto').value = 'Técnico';
  document.getElementById('fResp-jefe').value = 'María García';
  document.getElementById('fResp-area').value = 'Sistemas';
  document.getElementById('fCa-ip').value = '10.0.0.9';
  document.getElementById('fCa-observaciones').value = 'borrador viejo';
  cartaEqFilas = [{ modelo: 'Viejo', marca: 'X', serie: 'V1', concepto: 'PC' }];
  var d278ok = await respACarta();
  var d278folio = document.getElementById('fCa-folio').value === '00007';
  var d278contador = localStorage.getItem(CARTA_FOLIO_LOCAL_KEY) === '8';
  var d278campos = document.getElementById('fCa-nombre').value === 'Juan Pérez López' &&
    document.getElementById('fCa-colaborador').value === '12345' &&
    document.getElementById('fCa-sucursal').value === 'Polanco' &&
    document.getElementById('fCa-puesto').value === 'Técnico' &&
    document.getElementById('fCa-jefe').value === 'María García' &&
    document.getElementById('fCa-area').value === 'Sistemas';
  var d278limpio = document.getElementById('fCa-ip').value === '' && document.getElementById('fCa-observaciones').value === '' &&
    cartaEqFilas.length === 1 && cartaEqFilas[0].modelo === '' && cartaEqFilas[0].serie === '' && cartaEditId === null;
  var d278vista = document.getElementById('viewCarta').hidden === false && document.getElementById('viewResp').hidden === true;
  console.log('278D) pase del formulario: ok:', d278ok === true, '| folio 00007 al abrir:', d278folio, '| contador 7→8 (un folio):', d278contador, '| 6 campos prellenados:', d278campos, '| equipo/Ip/Obs limpios, carta nueva:', d278limpio, '| vista Carta abierta:', d278vista);
  // 278E: botón en el formulario: oculto con datos incompletos,
  // visible con los 6 llenos (al escribir), clic hace el pase; al
  // Limpiar vuelve a ocultarse. Con datos incompletos el pase no
  // navega y avisa qué falta.
  var e278html = html278.indexOf('id="btnRespACarta"') !== -1 && html278.indexOf('Crear Carta Responsiva') !== -1;
  document.getElementById('fResp-nombre').value = '';
  document.getElementById('fResp-colaborador').value = '';
  document.getElementById('fResp-sucursal').value = '';
  document.getElementById('fResp-puesto').value = '';
  document.getElementById('fResp-jefe').value = '';
  document.getElementById('fResp-area').value = '';
  localStorage.removeItem(RESP_BORRADOR_KEY);
  showVista('resp');
  var e278oculto = document.getElementById('btnRespACarta').hidden === true;
  var e278noPase = await respACarta() === false && toastTxt().indexOf('Faltan:') !== -1 && document.getElementById('viewCarta').hidden === true;
  document.getElementById('fResp-nombre').value = 'Ana Ruiz';
  document.getElementById('fResp-colaborador').value = '777';
  document.getElementById('fResp-sucursal').value = 'Revolución';
  document.getElementById('fResp-puesto').value = 'Analista';
  document.getElementById('fResp-jefe').value = 'Luis Mora';
  document.getElementById('fResp-area').value = 'Sistemas';
  document.getElementById('respFormBox')._h.input[0]({ target: document.getElementById('fResp-area') });
  var e278visible = document.getElementById('btnRespACarta').hidden === false;
  localStorage.setItem(CARTA_FOLIO_LOCAL_KEY, '20');
  document.getElementById('fCa-folio').value = '';
  document.getElementById('btnRespACarta')._h.click[0]();
  await sleep(50);
  var e278clic = document.getElementById('viewCarta').hidden === false && document.getElementById('fCa-nombre').value === 'Ana Ruiz' && document.getElementById('fCa-folio').value === '00020' && document.getElementById('fCa-area').value === 'Sistemas';
  showVista('resp');
  respLimpiar();
  var e278limpio = document.getElementById('btnRespACarta').hidden === true && document.getElementById('fResp-nombre').value === '';
  console.log('278E) botón en el HTML:', e278html, '| oculto incompleto:', e278oculto, '| pase incompleto no navega y avisa:', e278noPase, '| visible con los 6 llenos al escribir:', e278visible, '| clic hace el pase (Ana, folio 00020):', e278clic, '| Limpiar lo oculta:', e278limpio);
  // 278F: botón en cada responsiva LLENADA (también archivada) y NO
  // en la pendiente; el clic hace el pase con los datos guardados.
  var r278llen = { id: 'r278', estado: 'llenada', creadoPorNombre: 'Test', creadoEn: Date.now(), llenadoEn: Date.now(), datos: { nombre: 'Beatriz Garduño', colaborador: '999', sucursal: 'Rosa Blanca', puesto: 'RH', jefe: 'Carlos Ruiz', area: 'Capital Humano' } };
  var card278llen = respCardHtml(r278llen, false);
  var f278btnLlen = card278llen.indexOf('data-resp-carta="r278"') !== -1 && card278llen.indexOf('Crear Carta Responsiva') !== -1;
  var f278btnArch = respCardHtml(r278llen, true).indexOf('data-resp-carta="r278"') !== -1;
  var r278pend = { id: 'r279', estado: 'pendiente', creadoPorNombre: 'Test', creadoEn: Date.now(), datos: null };
  var f278btnPend = respCardHtml(r278pend, false).indexOf('data-resp-carta') === -1;
  var f278otros = card278llen.indexOf('data-resp-wa="r278"') !== -1 && card278llen.indexOf('data-resp-mail="r278"') !== -1 && card278llen.indexOf('data-resp-xlsx="r278"') !== -1 && card278llen.indexOf('data-resp-archivar="r278"') !== -1;
  responsivas = [r278llen];
  localStorage.setItem(CARTA_FOLIO_LOCAL_KEY, '30');
  document.getElementById('fCa-folio').value = '';
  var tCarta278 = { closest: function (sel) { return sel === '[data-resp-carta]' ? { getAttribute: function () { return 'r278'; } } : null; } };
  respListClick({ target: tCarta278 });
  await sleep(50);
  var f278clic = document.getElementById('viewCarta').hidden === false && document.getElementById('fCa-nombre').value === 'Beatriz Garduño' && document.getElementById('fCa-colaborador').value === '999' && document.getElementById('fCa-sucursal').value === 'Rosa Blanca' && document.getElementById('fCa-puesto').value === 'RH' && document.getElementById('fCa-jefe').value === 'Carlos Ruiz' && document.getElementById('fCa-area').value === 'Capital Humano' && document.getElementById('fCa-folio').value === '00030';
  console.log('278F) botón en llenada:', f278btnLlen, '| también en archivada:', f278btnArch, '| pendiente sin botón:', f278btnPend, '| demás botones intactos:', f278otros, '| clic hace el pase (Beatriz, folio 00030):', f278clic);
  // 278G: el folio NO se reasigna si el campo ya trae uno: el pase
  // conserva el folio del borrador y no consume otro número.
  document.getElementById('fCa-folio').value = '00009';
  localStorage.setItem(CARTA_FOLIO_LOCAL_KEY, '50');
  document.getElementById('fResp-nombre').value = 'Juan Pérez López';
  document.getElementById('fResp-colaborador').value = '12345';
  document.getElementById('fResp-sucursal').value = 'Polanco';
  document.getElementById('fResp-puesto').value = 'Técnico';
  document.getElementById('fResp-jefe').value = 'María García';
  document.getElementById('fResp-area').value = 'Sistemas';
  var g278ok = await respACarta();
  var g278folio = document.getElementById('fCa-folio').value === '00009';
  var g278contador = localStorage.getItem(CARTA_FOLIO_LOCAL_KEY) === '50';
  var g278campos = document.getElementById('fCa-nombre').value === 'Juan Pérez López' && document.getElementById('fCa-area').value === 'Sistemas';
  console.log('278G) pase con folio previo: ok:', g278ok === true, '| conserva 00009:', g278folio, '| contador intacto en 50:', g278contador, '| campos prellenados igual:', g278campos);
  // 278H: la Responsiva en sí no cambió: su texto, su envío por
  // WhatsApp (con número y sin él), el enlace en blanco y su lista
  // siguen igual; y la carta creada por el pase se guarda y su PDF
  // lleva el folio y el nombre.
  var open278 = [];
  global.open = function (url) { open278.push(url); return null; };
  document.getElementById('fResp-nombre').value = 'Juan Pérez López';
  document.getElementById('fResp-colaborador').value = '12345';
  document.getElementById('fResp-sucursal').value = 'Polanco';
  document.getElementById('fResp-puesto').value = 'Técnico';
  document.getElementById('fResp-jefe').value = 'María García';
  document.getElementById('fResp-area').value = 'Sistemas';
  document.getElementById('fResp-wa').value = '5512345678';
  var h278texto = respTexto().indexOf('Nombre Completo: Juan Pérez López') !== -1 && respTexto().indexOf('Área: Sistemas') !== -1;
  respEnviar();
  var h278envio = open278.length === 1 && open278[0].indexOf('https://wa.me/525512345678?text=') === 0 && open278[0].indexOf('Juan%20P%C3%A9rez%20L%C3%B3pez') !== -1;
  var h278limpio = document.getElementById('fResp-nombre').value === '' && localStorage.getItem(RESP_BORRADOR_KEY) === null && document.getElementById('btnRespACarta').hidden === true;
  global.Cloud.crearResponsiva = async function () { return 'resp-278'; };
  CLOUD_ENABLED = true; // el enlace en blanco exige nube (278D lo deja en false)
  var h278blanco = (await respEnviarEnBlanco()) === true && open278.length === 2 && open278[1].indexOf('https://wa.me/525512345678?text=') === 0 && open278[1].indexOf('responsiva.html%3Fid%3Dresp-278') !== -1;
  CLOUD_ENABLED = false;
  var h278formBtns = html278.indexOf('id="btnRespEnviar"') !== -1 && html278.indexOf('id="btnRespBlanco"') !== -1 && html278.indexOf('id="btnRespGuardar"') !== -1 && html278.indexOf('id="btnRespLimpiar"') !== -1;
  localStorage.setItem(CARTA_FOLIO_LOCAL_KEY, '40');
  document.getElementById('fCa-folio').value = '';
  document.getElementById('fResp-nombre').value = 'Juan Pérez López';
  document.getElementById('fResp-colaborador').value = '12345';
  document.getElementById('fResp-sucursal').value = 'Polanco';
  document.getElementById('fResp-puesto').value = 'Técnico';
  document.getElementById('fResp-jefe').value = 'María García';
  document.getElementById('fResp-area').value = 'Sistemas';
  await respACarta();
  cartaEqFilas = [{ modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' }];
  var ok278h = await cartaGuardar();
  var saved278h = cartas[cartas.length - 1];
  var h278save = ok278h === true && !!saved278h && saved278h.folio === '00040' && saved278h.datos.nombre === 'Juan Pérez López' && saved278h.datos.area === 'Sistemas' && saved278h.datos.equipos.length === 1 && saved278h.datos.equipos[0].serie === 'ABC123';
  var pdf278h = await pdfStrOf278(buildPdfCarta(saved278h));
  var h278pdf = pdf278h.indexOf('FOLIO: 00040') !== -1 && pdf278h.indexOf('Juan P') !== -1 && (pdf278h.match(/\/Type \/Page[^s]/g) || []).length === 2 && twRows278(pdf278h).length === 31;
  console.log('278H) respTexto intacto:', h278texto, '| envío WA con número + texto:', h278envio, '| tras enviar limpia borrador y oculta botón:', h278limpio, '| enlace en blanco intacto:', h278blanco, '| 4 botones del formulario intactos:', h278formBtns, '| carta del pase se guarda (folio 00040 + equipo):', h278save, '| su PDF con folio, nombre y Tw x31:', h278pdf);
  // 278I: el flujo NORMAL de la Carta no cambió: abrir asigna folio,
  // Limpiar asigna el siguiente, guardar usa ese folio, y el Acuse
  // sigue intacto (1 página, sin folio, con RECIBE).
  doLogin('usuario');
  CLOUD_ENABLED = false;
  localStorage.setItem(CARTA_FOLIO_LOCAL_KEY, '60');
  cartaEditId = null;
  document.getElementById('fCa-folio').value = '';
  showVista('carta');
  var i278open = document.getElementById('fCa-folio').value === '00060';
  cartaLimpiarForm();
  var i278limpiar = document.getElementById('fCa-folio').value === '00061';
  document.getElementById('fCa-nombre').value = 'Pedro Soto';
  cartaEqFilas = [{ modelo: 'M1', marca: 'HP', serie: 'S1', concepto: 'PC' }];
  var ok278i = await cartaGuardar();
  var saved278i = cartas[cartas.length - 1];
  var i278save = ok278i === true && !!saved278i && saved278i.folio === '00061';
  var a278i = { id: 'ac278', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', para: 'Beatriz Garduño Dominguez RH - Revolución', de: 'SISTEMAS', anexo: 'Documentacion' } };
  var pdf278i = await pdfStrOf278(buildPdfAcuse(a278i));
  var i278acuse = (pdf278i.match(/\/Type \/Page[^s]/g) || []).length === 1 && pdf278i.indexOf('FOLIO:') === -1 && pdf278i.indexOf('RECIBE:') !== -1 && (pdf278i.match(/[\d.]+ Tw/g) || []).length === 0;
  console.log('278I) carta normal: folio al abrir 00060:', i278open, '| Limpiar asigna 00061:', i278limpiar, '| guardar usa 00061:', i278save, '| acuse intacto (1 pág, sin FOLIO, sin Tw):', i278acuse);
'''

rep("\n  process.exit(0);\n})();\n", SERIE278 + "\n  process.exit(0);\n})();\n")

open(P, 'w', encoding='utf-8').write(s)
print('test20278.js generado')

# --- CHANGELOG: entrada 2.5.28 (antes de 2.5.27; idempotente).
cl = open(CL, encoding='utf-8').read()
if '## 2.5.28 — 2026-12-05' in cl:
    print('CHANGELOG.md: la entrada 2.5.28 ya existe, no se duplica')
else:
    assert '\n## 2.5.27 — 2026-12-04\n' in cl, 'no se encontró el encabezado 2.5.27'
    entry = """## 2.5.28 — 2026-12-05

    - **PDF de la Carta Responsiva con el texto legal JUSTIFICADO.** En la página 2, el texto de «RESPONSABILIDADES DEL USUARIO RESGUARDATARIO» y el resto del texto legal ya no va alineado solo a la izquierda con el borde derecho irregular: ahora va justificado, a ambos márgenes, como un documento formal. Se implementó con wrap por ancho real (nueva `wrapTextWidth`, que reparte las palabras por el ancho real de Helvetica en vez de contar caracteres) y el operador `Tw` de PDF (espaciado extra por palabra, con soporte nuevo `op.tw` en `assemblePdfOps`): las 31 líneas no-últimas llegan a 528 pt (±0,15 pt) con un Tw de 0,01 a 2,17 pt por espacio (el espacio normal es 2,50 pt, así que no hay ríos de blanco); la última línea de cada párrafo queda a la izquierda, como es costumbre. El contenido legal NO cambia: es el mismo verbatim, byte a byte al unir las líneas (verificado en tests y en el render de la página 2). Solo cambian los cortes de línea (39 líneas en total en vez de 41), así que la firma de la página 2 sube 22 pt (título 518, línea 603, última legal 493, bloque termina en 616 de 720 útiles); el hueco limpio para firmar sigue en 75 pt (26,5 mm) en ambas hojas y el PDF sigue en 2 páginas carta. La página 1 queda intacta (título 326, línea 411) y el Acuse no se toca (1 página, sin folio, sin Tw).
    - **De la Responsiva a la Carta Responsiva con los datos ya llenados.** En el formulario de Responsiva hay un botón nuevo «📑 Crear Carta Responsiva», visible solo cuando los 6 datos del usuario están llenos (se actualiza al escribir y al abrir la vista), y el mismo botón está en cada responsiva llenada de la lista (también en las archivadas; las pendientes no lo llevan porque aún no tienen datos). Al tocarlo abre la Carta Responsiva por su vía normal — `showVista('carta')` asigna el folio al abrir, como siempre, sin consumir un folio extra (y si el campo ya trae un folio, lo conserva) — y prellena los 6 campos con el mapeo Nombre Completo → Nombre del colaborador, Número de colaborador → Número de colaborador, Sucursal → Sucursal, Puesto → Puesto, Jefe Directo → Jefe Directo, Área → Área. Es una carta nueva (no una edición): el equipo, la Ip de Red y las Observaciones quedan limpios para que el usuario solo agregue el equipo y guarde o genere el PDF. La Responsiva en sí no cambia: su formulario, su envío por WhatsApp, su enlace en blanco y su lista siguen igual.
    - Tests `tests/test20278.js`: **PENDIENTE** (serie 278: versión y gradle, wrap por ancho con texto verbatim, Tw en el PDF con posiciones nuevas de la firma, pase desde el formulario con folio, botón en formulario y en guardadas, folio previo conservado, Responsiva intacta con guardado y PDF del pase, flujo normal de la Carta y Acuse intacto). Bundle de Firebase SIN cambio (firebase.js no se tocó), md5 `644f4dddfb52426a0504f5829403cccf`; `www/index.html` md5 `%s`. Versión 2.5.28 visible en los 3 sitios de la app (login, Acerca de y resumen del chat); `versionCode 82` en `android/app/build.gradle`. Sin builds en esta entrega (APK, escritorio, Drive y GitHub los hace otro agente). El escritorio sigue en 2.5.27 (lo actualiza otro agente). Nada probado aún en teléfono real: el PDF justificado en una impresora física ni el pase Responsiva → Carta con datos reales.

    """ % md5html
    cl = cl.replace('\n## 2.5.27 — 2026-12-04\n', '\n' + entry + '## 2.5.27 — 2026-12-04\n', 1)
    open(CL, 'w', encoding='utf-8').write(cl)
    print('CHANGELOG.md: entrada 2.5.28 agregada')
