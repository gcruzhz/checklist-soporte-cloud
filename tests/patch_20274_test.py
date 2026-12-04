# Parche de pruebas 2.5.24: test20273.js -> test20274.js.
# 1) Extrae el <script> actual de www/index.html a
# tests/checklist20274.js. 2) Copia test20273.js a test20274.js y
# actualiza la versión (2.5.23 -> 2.5.24, 2.5.22 -> 2.5.23, gradle
# 77 -> 78, n271 cuenta 2 -> 3: la tercera es 'Versión 2.5.24' del
# resumen de Solucionar problemas). 3) firebase.js NO cambia en
# 2.5.24: el bundle sigue c4fb1cce…, así que las etiquetas 273A
# quedan como «bundle sin cambio». 4) Agrega la serie 274 (chat
# Solucionar problemas): matcher, preguntas, diagnósticos, arreglos
# con confirmación, Desktop simulado, sugerencias y resumen.
# Uso: python3 patch_20274_test.py (corre desde tests/)
import os
import shutil

BASE = '/home/hatch/workspace/android/checklist-cloud'
TESTS = os.path.join(BASE, 'tests')
SRC = os.path.join(TESTS, 'test20273.js')
P = os.path.join(TESTS, 'test20274.js')

# --- Extraer el <script> actual de www/index.html.
html = open(os.path.join(BASE, 'www/index.html'), encoding='utf-8').read()
i = html.index('<script>', html.index('firebase-config'))
j = html.index('</script>', i)
open(os.path.join(TESTS, 'checklist20274.js'), 'w', encoding='utf-8').write(html[i + len('<script>'):j])
print('checklist20274.js extraido:', j - i - len('<script>'), 'bytes')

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


# --- SRC y versión 2.5.24.
rep("const SRC = fs.readFileSync(__dirname + '/checklist20273.js', 'utf8');",
    "const SRC = fs.readFileSync(__dirname + '/checklist20274.js', 'utf8');")
repall('2.5.23', '2.5.24')
repall('2.5.22', '2.5.23')
repall('versionCode 77', 'versionCode 78')
# --- El contador n271: ahora hay 3 '2.5.24' (2 sitios + resumen del
# chat); el regex ya apunta a 2.5.24 por el repall de arriba.
BS = chr(92)
rep("var n271 = (html.match(/2" + BS + ".5" + BS + ".23/g) || []).length;",
    "var n271 = (html.match(/2" + BS + ".5" + BS + ".24/g) || []).length;")
repall('n271 === 2', 'n271 === 3')

SERIE274 = r'''
  // 274: chat "Solucionar problemas" (2.5.24). El usuario escribe el
  // problema con sus palabras; el chat entiende la intención (matcher
  // por palabras, IA solo como ayuda), pregunta lo que falta, corre el
  // diagnóstico en el escritorio y ofrece cada arreglo como botón
  // dentro del chat. En el teléfono guía con pasos manuales.
  // 274A: versión 2.5.24 en 3 sitios (2 visibles + resumen del chat),
  // sin 2.5.23; gradle 78 / 2.5.24; vista, botón de Inicio y las 3
  // sugerencias presentes; ningún diálogo nativo (sin window.confirm,
  // window.alert ni window.prompt); los arreglos piden showConfirm.
  var html274 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle274 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var a274ver = html274.includes('Versión 2.5.24') && html274.includes('Versión: 2.5.24') && !html274.includes('2.5.23') && n271 === 3;
  var a274gradle = gradle274.indexOf('versionCode 78') !== -1 && gradle274.indexOf('versionName "2.5.24"') !== -1;
  var a274vista = html274.indexOf('id="viewSolucionar"') !== -1 && html274.indexOf('id="btnGoSolucionar"') !== -1 &&
    html274.indexOf('id="solChatBox"') !== -1 && html274.indexOf('id="solChatInput"') !== -1 &&
    html274.indexOf('data-sol-sug="lenta"') !== -1 && html274.indexOf('data-sol-sug="impresora"') !== -1 &&
    html274.indexOf('data-sol-sug="programa"') !== -1 &&
    html274.indexOf('Mi PC está lenta') !== -1 && html274.indexOf('No funciona la impresora') !== -1 &&
    html274.indexOf('No abre un programa') !== -1;
  var a274nodial = html274.indexOf('window.confirm') === -1 && html274.indexOf('window.alert') === -1 &&
    html274.indexOf('window.prompt') === -1 && html274.indexOf('showConfirm(def.confirm)') !== -1;
  console.log('274A) versión 2.5.24 en 3 sitios, sin 2.5.23:', a274ver, '| gradle 78 / 2.5.24:', a274gradle, '| vista + botón Inicio + 3 sugerencias:', a274vista, '| sin diálogos nativos, arreglos con showConfirm:', a274nodial);
  // 274B: el matcher entiende cada problema con las palabras de Gerardo.
  var b274lenta1 = solClasificar('la compu está lenta').area === 'lenta';
  var b274lenta2 = solClasificar('mi pc tarda mucho en arrancar').area === 'lenta';
  var b274lenta3 = solClasificar('se traba todo').area === 'lenta';
  var b274imp1 = solClasificar('no imprime').area === 'impresora';
  var b274imp2 = solClasificar('la impresora no imprime').area === 'impresora';
  var b274imp3 = solClasificar('no imprime, es por USB').area === 'impresora' && solClasificar('no imprime, es por USB').conexion === 'usb';
  var b274prog1 = (function () { var c = solClasificar('no abre Word'); return c.area === 'programa' && c.programa === 'Microsoft Word'; })();
  var b274prog2 = (function () { var c = solClasificar('no abre Excel'); return c.area === 'programa' && c.programa === 'Microsoft Excel'; })();
  var b274prog3 = (function () { var c = solClasificar('no abre un programa'); return c.area === 'programa' && c.programa === ''; })();
  var b274otro = solClasificar('hola').area === null;
  console.log('274B) matcher lenta ("está lenta"/"tarda"/"se traba"):', b274lenta1 && b274lenta2 && b274lenta3, '| impresora ("no imprime", USB):', b274imp1 && b274imp2 && b274imp3, '| programa Word/Excel:', b274prog1 && b274prog2, '| "no abre un programa" pide el nombre:', b274prog3, '| "hola" no clasifica:', b274otro);
  // 274C: extracción del nombre del programa.
  var c274a = solExtraerPrograma('no abre Word') === 'Microsoft Word';
  var c274b = solExtraerPrograma('no abre el Chrome') === 'Google Chrome';
  var c274c = solExtraerPrograma('no abre Photoshop') === 'Photoshop';
  var c274d = solExtraerPrograma('la compu está lenta') === '';
  console.log('274C) extrae Word:', c274a, '| Chrome:', c274b, '| programa desconocido por patrón:', c274c, '| sin programa en "lenta":', c274d);
  // Ayudas del 274D–274H.
  function solUltimoBot274() {
    for (var i = solMensajes.length - 1; i >= 0; i--) if (solMensajes[i].de === 'bot') return solMensajes[i];
    return null;
  }
  function solReset274() { document.getElementById('btnSolNueva')._h.click[0](); }
  // 274D: preguntas de aclaración en el teléfono (sin Desktop) y guía
  // con pasos manuales: sin nombre de programa pregunta; al responder
  // "Word" guía; "no imprime" pregunta red/USB; "lenta" guía directa.
  delete global.Desktop;
  solReset274();
  solEnviarTexto('no abre un programa');
  var d274a = solEstado.esperando === 'programa' && solUltimoBot274() && solUltimoBot274().texto.indexOf('¿Qué programa no abre?') !== -1;
  solEnviarTexto('Word');
  var d274b = solEstado.programa === 'Microsoft Word' && solEstado.ultimoDiag && solEstado.ultimoDiag.area === 'programa' &&
    solEstado.ultimoDiag.telefono === true && solUltimoBot274().texto.indexOf('En el teléfono no puedo revisar') !== -1 &&
    solUltimoBot274().texto.indexOf('app de escritorio') !== -1;
  solReset274();
  solEnviarTexto('no imprime');
  var d274c = solEstado.esperando === 'impresora' && solUltimoBot274() && solUltimoBot274().texto.indexOf('red') !== -1 && solUltimoBot274().texto.indexOf('USB') !== -1;
  solEnviarTexto('por USB');
  var d274d = solEstado.conexion === 'usb' && solEstado.ultimoDiag && solEstado.ultimoDiag.area === 'impresora' &&
    solUltimoBot274().texto.indexOf('En el teléfono no puedo revisar') !== -1;
  solReset274();
  solEnviarTexto('la compu está lenta');
  var d274e = solEstado.ultimoDiag && solEstado.ultimoDiag.area === 'lenta' && solEstado.ultimoDiag.telefono === true &&
    solUltimoBot274().texto.indexOf('En el teléfono no puedo revisar') !== -1 && solUltimoBot274().texto.indexOf('Ctrl + Mayús + Esc') !== -1;
  console.log('274D) sin programa pregunta "¿Qué programa no abre?":', d274a, '| al decir Word guía en teléfono:', d274b, '| "no imprime" pregunta red/USB:', d274c, '| al decir USB guía:', d274d, '| "lenta" guía directa con pasos:', d274e);
  // 274E: diagnóstico de PC lenta detecta cada problema (y el caso sano).
  var lentaMala274 = { cpuPct: 92, ramPct: 91, discoLibreGB: 3, discoTotalGB: 256, tempMB: 2400, inicio: [{ nombre: 'OneDrive', habilitado: true }, { nombre: 'Teams', habilitado: true }, { nombre: 'Spotify', habilitado: true }, { nombre: 'Zoom', habilitado: true }, { nombre: 'Adobe', habilitado: true }, { nombre: 'Chrome', habilitado: true }] };
  var h274e = solDiagLenta(lentaMala274);
  var niv274 = function (h, txt) { var f = h.filter(function (x) { return x.texto.indexOf(txt) !== -1; }); return f.length ? f[0].nivel : ''; };
  var e274a = niv274(h274e, 'CPU al 92%') === 'problema' && niv274(h274e, 'RAM al 91%') === 'problema' &&
    niv274(h274e, '3 GB de 256 GB') === 'problema' && niv274(h274e, 'Archivos temporales') === 'aviso';
  var e274arr = h274e.filter(function (x) { return x.arreglo === 'limpiarTemp'; }).length === 1 &&
    h274e.filter(function (x) { return x.arreglo === 'desactivarInicio'; }).length === 1;
  var lentaBuena274 = { cpuPct: 12, ramPct: 30, discoLibreGB: 180, discoTotalGB: 256, tempMB: 40, inicio: [{ nombre: 'OneDrive', habilitado: true }] };
  var h274eb = solDiagLenta(lentaBuena274);
  var e274b = h274eb.every(function (x) { return x.nivel === 'bien'; });
  var fixes274e = solArreglos('lenta', h274e, lentaMala274);
  var e274c = fixes274e.some(function (f) { return f.id === 'limpiarTemp'; }) &&
    fixes274e.filter(function (f) { return f.id === 'desactivarInicio'; }).length === 5 &&
    fixes274e.some(function (f) { return f.id === 'vaciarPapelera'; });
  console.log('274E) lenta mala: CPU/RAM/disco problema, temporales aviso:', e274a, '| arreglos limpiarTemp + desactivarInicio:', e274arr, '| lenta sana todo bien:', e274b, '| botones: limpiar + 5 de inicio + papelera:', e274c);
  // 274F: diagnóstico de impresora detecta cola parada, sin conexión
  // y trabajos atorados; caso sano y caso sin impresora.
  var impMala274 = { colaCorriendo: false, impresoras: [{ nombre: 'HP LaserJet', predeterminada: true, estado: 'Sin conexión' }], trabajosAtorados: 5 };
  var h274f = solDiagImpresora(impMala274);
  var f274a = h274f.filter(function (x) { return x.nivel === 'problema'; }).length === 3 &&
    h274f.some(function (x) { return x.arreglo === 'reiniciarCola'; }) &&
    h274f.some(function (x) { return x.arreglo === 'limpiarTrabajos'; });
  var impBuena274 = { colaCorriendo: true, impresoras: [{ nombre: 'HP LaserJet', predeterminada: true, estado: 'Lista' }], trabajosAtorados: 0 };
  var h274fb = solDiagImpresora(impBuena274);
  var f274b = h274fb.every(function (x) { return x.nivel === 'bien'; }) &&
    solArreglos('impresora', h274fb, impBuena274).some(function (f) { return f.id === 'paginaPrueba'; });
  var impNada274 = { colaCorriendo: true, impresoras: [], trabajosAtorados: 0 };
  var h274fc = solDiagImpresora(impNada274);
  var f274c = h274fc.some(function (x) { return x.nivel === 'problema' && x.texto.indexOf('No hay ninguna impresora') !== -1 && x.manual; });
  console.log('274F) impresora mala: 3 problemas (cola, sin conexión, atorados):', f274a, '| sana todo bien + página de prueba:', f274b, '| sin impresora: problema con pasos manuales:', f274c);
  // 274G: diagnóstico de programa: proceso atorado, no instalado y
  // acceso directo roto.
  var progAtorado274 = { nombre: 'Microsoft Word', instalado: true, ruta: 'C:\\Program Files\\Microsoft Office\\root\\Office16', existeRuta: true, procesoAtorado: true, procesoNombre: 'WINWORD' };
  var h274g = solDiagPrograma(progAtorado274);
  var g274a = h274g.some(function (x) { return x.nivel === 'problema' && x.arreglo === 'cerrarProceso' && x.param === 'WINWORD'; }) &&
    h274g.some(function (x) { return x.nivel === 'bien' && x.arreglo === 'abrirUbicacion'; });
  var progNo274 = { nombre: 'Microsoft Word', instalado: false };
  var h274gb = solDiagPrograma(progNo274);
  var g274b = h274gb.some(function (x) { return x.nivel === 'problema' && x.manual && x.texto.indexOf('no aparece instalado') !== -1; });
  var progRoto274 = { nombre: 'Excel', instalado: true, accesoDirectoExiste: true, accesoDirectoDestinoExiste: false };
  var h274gc = solDiagPrograma(progRoto274);
  var g274c = h274gc.some(function (x) { return x.nivel === 'problema' && x.texto.indexOf('acceso directo') !== -1 && x.manual; });
  var g274d = solArreglos('programa', h274g, progAtorado274).some(function (f) { return f.id === 'guiaReparacion'; }) &&
    solFixRequiereConfirmacion('limpiarTemp') && solFixRequiereConfirmacion('reiniciarCola') &&
    solFixRequiereConfirmacion('cerrarProceso') && solFixRequiereConfirmacion('vaciarPapelera') &&
    solFixRequiereConfirmacion('paginaPrueba') && solFixRequiereConfirmacion('abrirUbicacion') &&
    solFixRequiereConfirmacion('guiaReparacion') && !solFixRequiereConfirmacion('borrarTodo');
  console.log('274G) proceso atorado ofrece cerrar + abrir ubicación:', g274a, '| no instalado con pasos manuales:', g274b, '| acceso directo roto con pasos:', g274c, '| todos los arreglos piden confirmación:', g274d);
  // 274H: con Desktop simulado el chat corre el diagnóstico, ofrece
  // los arreglos como botones, pide confirmación y ejecuta; al decir
  // que no, no hace ningún cambio. Sugerencias abren su flujo.
  var calls274 = { diag: [], fix: [], abrir: [] };
  global.Desktop = {
    diagnosticarProblemas: async function (area, params) {
      calls274.diag.push({ area: area, params: params });
      if (area === 'lenta') return { ok: true, datos: lentaMala274 };
      if (area === 'programa') return { ok: true, datos: progAtorado274 };
      return { ok: true, datos: impBuena274 };
    },
    solucionarProblemas: async function (area, accion, params) {
      calls274.fix.push({ area: area, accion: accion, params: params });
      return { ok: true, mensaje: 'Temporales borrados.', detalle: 'Se liberaron 2.4 GB.' };
    },
    abrirUbicacion: async function (ruta) { calls274.abrir.push(ruta); return true; },
  };
  global.open = function (url) { calls274.wa = url; };
  solReset274();
  solEnviarTexto('la compu está lenta');
  await sleep(100);
  var h274res = solUltimoBot274();
  var h274a = calls274.diag.length === 1 && calls274.diag[0].area === 'lenta' &&
    h274res && h274res.texto.indexOf('Revisión de PC lenta terminada:') !== -1 &&
    h274res.texto.indexOf('CPU al 92%') !== -1 && h274res.fixes.some(function (f) { return f.id === 'limpiarTemp'; });
  solEjecutarArreglo({ id: 'limpiarTemp', area: 'lenta', param: '', etiqueta: '🧹 Limpiar archivos temporales' });
  var h274modal = document.getElementById('confirmModal').hidden === false &&
    document.getElementById('confirmMsg').textContent.indexOf('temporales de Windows') !== -1;
  document.getElementById('confirmYes').onclick();
  await sleep(100);
  var h274b = calls274.fix.length === 1 && calls274.fix[0].area === 'lenta' && calls274.fix[0].accion === 'limpiarTemp' &&
    solUltimoBot274().texto.indexOf('Listo ✓') !== -1 && solUltimoBot274().texto.indexOf('Temporales borrados.') !== -1;
  solEjecutarArreglo({ id: 'vaciarPapelera', area: 'lenta', param: '', etiqueta: '🗑️ Vaciar la papelera de reciclaje' });
  document.getElementById('confirmNo').onclick();
  await sleep(50);
  var h274c = calls274.fix.length === 1 && solUltimoBot274().texto.indexOf('no hice ningún cambio') !== -1;
  var h274resumen = solResumenTexto();
  var h274d = h274resumen.indexOf('PC lenta') !== -1 && h274resumen.indexOf('CPU al 92%') !== -1 &&
    h274resumen.indexOf('Arreglos hechos:') !== -1 && h274resumen.indexOf('Limpiar archivos temporales') !== -1 &&
    h274resumen.indexOf('Versión 2.5.24') !== -1;
  document.getElementById('btnSolWa')._h.click[0]();
  var h274wa = String(calls274.wa || '').indexOf('https://wa.me/?text=') === 0 &&
    decodeURIComponent(String(calls274.wa || '').split('text=')[1] || '').indexOf('PC lenta') !== -1;
  document.getElementById('btnSolMail')._h.click[0]();
  var h274mail = global.location.href.indexOf('mailto:?subject=Resumen%3A%20Solucionar%20problemas') === 0 &&
    decodeURIComponent(global.location.href.split('body=')[1] || '').indexOf('CPU al 92%') !== -1;
  // Sugerencias: 'programa' pregunta el nombre; 'lenta' diagnostica.
  solReset274();
  var sugProg274 = { target: { closest: function () { return { getAttribute: function () { return 'programa'; }, textContent: 'No abre un programa' }; } } };
  document.getElementById('solSugRow')._h.click[0](sugProg274);
  var h274sug1 = solEstado.esperando === 'programa' && solUltimoBot274().texto.indexOf('¿Qué programa no abre?') !== -1;
  solReset274();
  var sugLenta274 = { target: { closest: function () { return { getAttribute: function () { return 'lenta'; }, textContent: 'Mi PC está lenta' }; } } };
  document.getElementById('solSugRow')._h.click[0](sugLenta274);
  await sleep(100);
  var h274sug2 = calls274.diag.length === 2 && calls274.diag[1].area === 'lenta' &&
    solUltimoBot274().texto.indexOf('Revisión de PC lenta terminada:') !== -1;
  // Mensaje desconocido sin clave de IA: pide aclaración, no se rompe.
  solReset274();
  solEnviarTexto('hola');
  await sleep(50);
  var h274e = solUltimoBot274().texto.indexOf('No estoy seguro') !== -1;
  delete global.Desktop;
  delete global.open;
  console.log('274H) Desktop: diagnóstico lento en el chat con botón limpiarTemp:', h274a, '| confirm modal de temporales:', h274modal, '| al confirmar ejecuta y avisa Listo:', h274b, '| al decir que no, sin cambios:', h274c, '| resumen con hallazgos y arreglos:', h274d, '| compartir WhatsApp:', h274wa, '| compartir correo:', h274mail, '| sugerencia programa pregunta el nombre:', h274sug1, '| sugerencia lenta diagnostica:', h274sug2, '| "hola" sin IA pide aclaración:', h274e);
'''

rep("\n  process.exit(0);\n})();\n", SERIE274 + "\n  process.exit(0);\n})();\n")

open(P, 'w', encoding='utf-8').write(s)
print('test20274.js generado')
