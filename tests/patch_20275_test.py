# Parche de pruebas 2.5.25: test20274.js -> test20275.js.
# 1) Extrae el <script> actual de www/index.html a
# tests/checklist20275.js. 2) Copia test20274.js a test20275.js y
# actualiza la versión (2.5.24 -> 2.5.25, 2.5.23 -> 2.5.24,
# 2.5.22 -> 2.5.23, gradle 78 -> 79, 77 -> 78). 3) firebase.js NO
# cambia en 2.5.25: el bundle sigue c4fb1cce…, así que las etiquetas
# 273A quedan como «bundle sin cambio». 4) Agrega la serie 275 (chat
# Solucionar problemas MAS LISTO): IA con historial y estado, matcher
# tolerante a faltas de ortografía, nuevas intenciones (internet,
# sonido, pantalla azul, inicio lento, virus, pantalla negra),
# escalera de soluciones ("sigue igual" -> siguiente paso, "ya quedó"
# cierra, "era la otra impresora" corrige), respaldo sin IA,
# seguridad (confirmación en todos los arreglos nuevos, nunca se
# repite un arreglo fallido), sugerencias nuevas y guías en teléfono.
# Uso: python3 patch_20275_test.py (corre desde tests/)
import os
import shutil

BASE = '/home/hatch/workspace/android/checklist-cloud'
TESTS = os.path.join(BASE, 'tests')
SRC = os.path.join(TESTS, 'test20274.js')
P = os.path.join(TESTS, 'test20275.js')

# --- Extraer el <script> actual de www/index.html.
html = open(os.path.join(BASE, 'www/index.html'), encoding='utf-8').read()
i = html.index('<script>', html.index('firebase-config'))
j = html.index('</script>', i)
open(os.path.join(TESTS, 'checklist20275.js'), 'w', encoding='utf-8').write(html[i + len('<script>'):j])
print('checklist20275.js extraido:', j - i - len('<script>'), 'bytes')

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


# --- SRC y versión 2.5.25.
rep("const SRC = fs.readFileSync(__dirname + '/checklist20274.js', 'utf8');",
    "const SRC = fs.readFileSync(__dirname + '/checklist20275.js', 'utf8');")
repall('2.5.24', '2.5.25')
repall('2.5.23', '2.5.24')
repall('2.5.22', '2.5.23')
repall('versionCode 78', 'versionCode 79')
repall('versionCode 77', 'versionCode 78')
# --- El contador n271: el regex lleva los puntos escapados
# ('2\.5\.24'), así que el repall de arriba no lo toca; se cambia
# explícito (ahora hay 3 '2.5.25': 2 sitios + resumen del chat).
BS = chr(92)
rep("var n271 = (html.match(/2" + BS + ".5" + BS + ".24/g) || []).length;",
    "var n271 = (html.match(/2" + BS + ".5" + BS + ".25/g) || []).length;")

SERIE275 = r'''
  // 275: chat "Solucionar problemas" MAS LISTO (2.5.25). La IA lleva
  // la conversación (historial + estado en el prompt, decisión
  // estructurada); matcher tolerante a faltas de ortografía; 6
  // intenciones nuevas; escalera de soluciones; respaldo sin IA;
  // seguridad intacta; 3 sugerencias nuevas.
  // 275A: versión 2.5.25 en 3 sitios (2 visibles + resumen del chat),
  // sin 2.5.24; gradle 79 / 2.5.25; vista y las 6 sugerencias;
  // ningún diálogo nativo.
  var html275 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle275 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var a275ver = html275.includes('Versión 2.5.25') && html275.includes('Versión: 2.5.25') && !html275.includes('2.5.24') && n271 === 3;
  var a275gradle = gradle275.indexOf('versionCode 79') !== -1 && gradle275.indexOf('versionName "2.5.25"') !== -1;
  var a275sug = html275.indexOf('data-sol-sug="lenta"') !== -1 && html275.indexOf('data-sol-sug="impresora"') !== -1 &&
    html275.indexOf('data-sol-sug="programa"') !== -1 && html275.indexOf('data-sol-sug="internet"') !== -1 &&
    html275.indexOf('data-sol-sug="sonido"') !== -1 && html275.indexOf('data-sol-sug="pantallaAzul"') !== -1 &&
    html275.indexOf('Sin internet') !== -1 && html275.indexOf('Sin sonido') !== -1 && html275.indexOf('Pantalla azul') !== -1;
  var a275nodial = html275.indexOf('window.confirm') === -1 && html275.indexOf('window.alert') === -1 &&
    html275.indexOf('window.prompt') === -1 && html275.indexOf('showConfirm(def.confirm)') !== -1;
  console.log('275A) versión 2.5.25 en 3 sitios, sin 2.5.24:', a275ver, '| gradle 79 / 2.5.25:', a275gradle, '| 6 sugerencias (3 viejas + internet/sonido/pantalla azul):', a275sug, '| sin diálogos nativos:', a275nodial);
  // 275B: el matcher entiende las 6 intenciones nuevas y tolera
  // faltas de ortografía; lo viejo sigue igual.
  var b275int = solClasificar('no tengo interne').area === 'internet';
  var b275int2 = solClasificar('no hay wifi en la casa').area === 'internet';
  var b275int3 = solClasificar('no funciona el wifi').area === 'internet';
  var b275imp = solClasificar('la imprezora no imprime').area === 'impresora';
  var b275len = solClasificar('mi compu esta lentaa').area === 'lenta';
  var b275len2 = solClasificar('mi pc tarda mucho en arrancar').area === 'lenta';
  var b275son = solClasificar('no se escucha nada').area === 'sonido';
  var b275azul = solClasificar('me salio la pantalla azul').area === 'pantallaAzul';
  var b275azul2 = solClasificar('la compu se reinicia sola').area === 'pantallaAzul';
  var b275vir = solClasificar('creo que tengo virus').area === 'virus';
  var b275neg = solClasificar('la pantalla se quedo negra').area === 'pantallaNegra';
  var b275ini = solClasificar('tarda mucho en encender').area === 'inicioLento';
  var b275otro = solClasificar('hola').area === null;
  var b275dis = solDistancia('imprezora', 'impresora') === 1 && solDistancia('lentaa', 'lenta') === 1 &&
    solDistancia('interne', 'internet') === 1 && solPalabraCercana('no tengo interne', 'internet') === true &&
    solPalabraCercana('la imprezora', 'impresora') === true;
  console.log('275B) internet ("interne"/sin wifi/"no funciona el wifi"):', b275int && b275int2 && b275int3, '| impresora con falta ("imprezora"):', b275imp, '| lenta ("lentaa", "tarda en arrancar" sigue lenta):', b275len && b275len2, '| sonido:', b275son, '| pantalla azul ("salio"/"se reinicia sola"):', b275azul && b275azul2, '| virus:', b275vir, '| pantalla negra:', b275neg, '| inicio lento ("tarda en encender"):', b275ini, '| "hola" no clasifica:', b275otro, '| Levenshtein 1 en los 3 ejemplos:', b275dis);
  // Ayudas del 275C–275H.
  function solUltimoBot275() {
    for (var i = solMensajes.length - 1; i >= 0; i--) if (solMensajes[i].de === 'bot') return solMensajes[i];
    return null;
  }
  function solReset275() { document.getElementById('btnSolNueva')._h.click[0](); }
  // 275C: la IA lleva la conversación: clasifica con el historial, el
  // prompt trae historial + estado + hallazgos, pregunta cuando le
  // falta un dato, y si falla el chat sigue con aclaración.
  var askAIorig275 = askAI;
  var calls275ia = [];
  aiKey = 'test';
  askAI = async function (prompt) {
    calls275ia.push(prompt);
    if (prompt.indexOf('"se ve raro"') !== -1) return '{"area":"pantallaNegra","programa":"","impresora":"","pregunta":""}';
    return '{"area":"internet","programa":"","impresora":"","pregunta":"¿La PC está conectada por Wi-Fi o por cable?"}';
  };
  delete global.Desktop;
  solReset275();
  solEnviarTexto('se ve raro');
  await sleep(100);
  var c275a = solEstado.ultimoDiag && solEstado.ultimoDiag.area === 'pantallaNegra' &&
    solUltimoBot275().texto.indexOf('Windows + Ctrl + Mayús + B') !== -1;
  var c275prompt = calls275ia.length === 1 && calls275ia[0].indexOf('Historial reciente:') !== -1 &&
    calls275ia[0].indexOf('Estado actual:') !== -1 && calls275ia[0].indexOf('"se ve raro"') !== -1 &&
    calls275ia[0].indexOf('Responde SOLO con este JSON') !== -1;
  var c275parse = (function () {
    var ok1 = solParsearRespuestaIA('Claro: {"area":"lenta","programa":"","impresora":"","pregunta":""} listo') &&
      solParsearRespuestaIA('Claro: {"area":"lenta","programa":"","impresora":"","pregunta":""} listo').area === 'lenta';
    var ok2 = solParsearRespuestaIA('{"area":"otra","programa":"","impresora":"","pregunta":""}') === null;
    var ok3 = solParsearRespuestaIA('no es un json') === null;
    var ok4 = solParsearRespuestaIA('{"area":"virus","programa":"","impresora":"","pregunta":""}').area === 'virus';
    return ok1 && ok2 && ok3 && ok4;
  })();
  solReset275();
  solEnviarTexto('no se que le pasa');
  await sleep(100);
  var c275b = solEstado.esperando === 'ia' && solUltimoBot275().texto.indexOf('¿La PC está conectada por Wi-Fi o por cable?') !== -1;
  solEnviarTexto('por Wi-Fi');
  var c275c = solEstado.ultimoDiag && solEstado.ultimoDiag.area === 'internet' &&
    solUltimoBot275().texto.indexOf('En el teléfono no puedo revisar la red') !== -1;
  solReset275();
  solEnviarTexto('la compu está lenta');
  var c275hist = solPromptIA('y ahora que').indexOf('Último diagnóstico (PC lenta)') !== -1 &&
    solPromptIA('y ahora que').indexOf('guía manual en teléfono') !== -1 &&
    solPromptIA('y ahora que').indexOf('Historial reciente:') !== -1;
  askAI = async function () { throw new Error('ia-caida'); };
  solReset275();
  solEnviarTexto('algo raro pasa');
  await sleep(100);
  var c275d = solUltimoBot275().texto.indexOf('No estoy seguro') !== -1;
  askAI = askAIorig275;
  aiKey = ''; aiKeyDs = '';
  console.log('275C) IA clasifica "se ve raro" como pantalla negra (guía en teléfono):', c275a, '| prompt con historial + estado + JSON:', c275prompt, '| parser IA (válido/otra/sin JSON/virus):', c275parse, '| IA pregunta por Wi-Fi/cable y espera:', c275b, '| al responder sigue a internet:', c275c, '| prompt con hallazgos reales del diagnóstico:', c275hist, '| IA caída -> aclaración, sin romperse:', c275d);
  // 275D: escalera de soluciones, cierre y corrección de entidad
  // (Desktop simulado, datos de PC lenta con 3 arreglos).
  var lentaMala275 = { cpuPct: 92, ramPct: 91, discoLibreGB: 3, discoTotalGB: 256, tempMB: 2400, inicio: [{ nombre: 'OneDrive', habilitado: true }, { nombre: 'Teams', habilitado: true }] };
  var impBuena275 = { colaCorriendo: true, impresoras: [{ nombre: 'Epson L3250', predeterminada: true, estado: 'Lista' }], trabajosAtorados: 0 };
  var calls275 = { diag: [], fix: [] };
  global.Desktop = {
    diagnosticarProblemas: async function (area, params) {
      calls275.diag.push({ area: area, params: params });
      if (area === 'lenta') return { ok: true, datos: lentaMala275 };
      if (area === 'impresora') return { ok: true, datos: impBuena275 };
      if (area === 'internet') return { ok: true, datos: { adaptadores: [{ nombre: 'Wi-Fi', estado: 'Up', conectado: true, ip: '' }], puertaEnlace: '192.168.1.1', pingPuerta: true, pingInternet: false, dnsOk: null } };
      if (area === 'sonido') return { ok: true, datos: { dispositivos: [{ nombre: 'Realtek Audio', estado: 'OK', predeterminado: true }], servicioAudio: 'Running' } };
      if (area === 'pantallaAzul') return { ok: true, datos: { eventos: [], minidumps: 0 } };
      return { ok: true, datos: {} };
    },
    solucionarProblemas: async function (area, accion, params) {
      calls275.fix.push({ area: area, accion: accion, params: params });
      if (accion === 'limpiarDns') return { ok: false, error: 'No se pudo limpiar.' };
      return { ok: true, mensaje: 'Hecho.', detalle: '' };
    },
    abrirUbicacion: async function (ruta) { return true; },
  };
  function solEjecutarFix275(id) {
    var f = solUltimoBot275().fixes.filter(function (x) { return x.id === id; })[0];
    if (!f) return false;
    solEjecutarArreglo(f);
    document.getElementById('confirmYes').onclick();
    return true;
  }
  solReset275();
  solEnviarTexto('la compu está lenta');
  await sleep(100);
  var d275diag = calls275.diag.length === 1 && calls275.diag[0].area === 'lenta' &&
    solUltimoBot275().fixes.some(function (f) { return f.id === 'limpiarTemp'; });
  solEjecutarFix275('limpiarTemp');
  await sleep(100);
  var d275a = calls275.fix.length === 1 && calls275.fix[0].accion === 'limpiarTemp' &&
    solEstado.intentados.indexOf('limpiarTemp|') !== -1 && solUltimoBot275().texto.indexOf('¿Ya quedó?') !== -1;
  solEnviarTexto('sigue igual');
  var d275b = solUltimoBot275().fixes.length === 1 && solUltimoBot275().fixes[0].id === 'desactivarInicio' &&
    solUltimoBot275().fixes[0].param === 'OneDrive' && solUltimoBot275().texto.indexOf('Probemos el siguiente') !== -1;
  solEjecutarFix275('desactivarInicio');
  await sleep(100);
  solEnviarTexto('sigue igual');
  var d275c = solUltimoBot275().fixes.length === 1 && solUltimoBot275().fixes[0].id === 'desactivarInicio' &&
    solUltimoBot275().fixes[0].param === 'Teams';
  solEjecutarFix275('desactivarInicio');
  await sleep(100);
  solEnviarTexto('sigue igual');
  var d275d = solUltimoBot275().fixes.length === 1 && solUltimoBot275().fixes[0].id === 'vaciarPapelera';
  solEjecutarFix275('vaciarPapelera');
  await sleep(100);
  solEnviarTexto('sigue igual');
  var d275e = solUltimoBot275().texto.indexOf('Ya probamos todo') !== -1 && (solUltimoBot275().fixes || []).length === 0;
  solEnviarTexto('ya quedó');
  var d275f = solUltimoBot275().texto.indexOf('¡Qué bueno!') !== -1 && solEstado.area === null && solEstado.intentados.length === 0;
  solReset275();
  solEnviarTexto('no imprime');
  solEnviarTexto('por red');
  await sleep(100);
  var d275g1 = calls275.diag[calls275.diag.length - 1].area === 'impresora' && calls275.diag[calls275.diag.length - 1].params.impresora === '';
  solEnviarTexto('no, era la otra impresora, la Epson');
  await sleep(100);
  var d275g2 = solEstado.impresora === 'epson' && calls275.diag[calls275.diag.length - 1].area === 'impresora' &&
    calls275.diag[calls275.diag.length - 1].params.impresora === 'epson';
  solReset275();
  solEnviarTexto('la compu está lenta');
  await sleep(100);
  solEnviarTexto('¿y ahora qué hago?');
  var d275h = solUltimoBot275().texto.indexOf('El siguiente paso es:') !== -1 &&
    solUltimoBot275().fixes.some(function (f) { return f.id === 'limpiarTemp'; });
  console.log('275D) escalera: diag lenta con limpiarTemp:', d275diag, '| limpiarTemp hecho y marcado, pregunta "¿Ya quedó?":', d275a, '| "sigue igual" -> desactivarInicio OneDrive (no repite limpiarTemp):', d275b, '| "sigue igual" -> desactivarInicio Teams:', d275c, '| "sigue igual" -> vaciarPapelera:', d275d, '| sin más pasos -> "Ya probamos todo":', d275e, '| "ya quedó" cierra con "¡Qué bueno!":', d275f, '| "no imprime" + "por red" diagnostica sin nombre:', d275g1, '| "era la otra impresora, la Epson" corrige y re-diagnostica con epson:', d275g2, '| "¿y ahora qué hago?" ofrece el siguiente paso:', d275h);
  // 275E: diagnósticos nuevos (puros, con datos reales de la PC).
  var netDesc275 = { adaptadores: [{ nombre: 'Wi-Fi', estado: 'Disconnected', conectado: false, ip: '' }], puertaEnlace: '', pingPuerta: null, pingInternet: null, dnsOk: null };
  var h275net1 = solDiagInternet(netDesc275);
  var e275a = h275net1.some(function (x) { return x.nivel === 'problema' && x.arreglo === 'reiniciarAdaptador' && x.param === 'Wi-Fi'; });
  var netSinIp275 = { adaptadores: [{ nombre: 'Ethernet', estado: 'Up', conectado: true, ip: '' }], puertaEnlace: '192.168.1.1', pingPuerta: true, pingInternet: false, dnsOk: null };
  var h275net2 = solDiagInternet(netSinIp275);
  var e275b = h275net2.some(function (x) { return x.nivel === 'problema' && x.arreglo === 'renovarIp'; }) &&
    h275net2.some(function (x) { return x.nivel === 'problema' && x.texto.indexOf('no a internet') !== -1 && x.manual; }) &&
    h275net2.some(function (x) { return x.nivel === 'bien' && x.texto.indexOf('sí llega a su puerta') !== -1; });
  var netDns275 = { adaptadores: [{ nombre: 'Wi-Fi', estado: 'Up', conectado: true, ip: '192.168.1.10' }], puertaEnlace: '192.168.1.1', pingPuerta: true, pingInternet: true, dnsOk: false };
  var h275net3 = solDiagInternet(netDns275);
  var e275c = h275net3.some(function (x) { return x.arreglo === 'limpiarDns'; }) &&
    h275net3.some(function (x) { return x.nivel === 'bien' && x.texto.indexOf('sí llega a internet') !== -1; });
  var netBien275 = { adaptadores: [{ nombre: 'Wi-Fi', estado: 'Up', conectado: true, ip: '192.168.1.10' }], puertaEnlace: '192.168.1.1', pingPuerta: true, pingInternet: true, dnsOk: true };
  var e275d = solDiagInternet(netBien275).every(function (x) { return x.nivel === 'bien'; });
  var sonMal275 = { dispositivos: [], servicioAudio: 'Stopped' };
  var h275son = solDiagSonido(sonMal275);
  var e275e = h275son.some(function (x) { return x.nivel === 'problema' && x.texto.indexOf('No se detectó ningún dispositivo') !== -1; }) &&
    h275son.some(function (x) { return x.arreglo === 'reiniciarAudio'; });
  var sonBien275 = { dispositivos: [{ nombre: 'Realtek Audio', estado: 'OK', predeterminado: true }], servicioAudio: 'Running' };
  var e275f = solDiagSonido(sonBien275).every(function (x) { return x.nivel === 'bien'; });
  var azul275 = { eventos: [{ fecha: '2026-12-03 10:15', codigo: '0x0000001a' }], minidumps: 2 };
  var h275azul = solDiagPantallaAzul(azul275);
  var e275g = h275azul.some(function (x) { return x.nivel === 'problema' && x.texto.indexOf('0x0000001a') !== -1; }) &&
    h275azul.some(function (x) { return x.texto.indexOf('2 minidump') !== -1; }) &&
    h275azul.some(function (x) { return x.manual && x.manual.indexOf('mdsched.exe') !== -1; }) &&
    !h275azul.some(function (x) { return x.arreglo; });
  var e275g2 = solDiagPantallaAzul({ eventos: [], minidumps: 0 }).some(function (x) { return x.nivel === 'bien' && x.texto.indexOf('No hay registros recientes') !== -1; });
  var ini275 = { arranqueSeg: 150, inicio: [{ nombre: 'OneDrive', habilitado: true }, { nombre: 'Teams', habilitado: true }, { nombre: 'Spotify', habilitado: true }, { nombre: 'Zoom', habilitado: true }, { nombre: 'Adobe', habilitado: true }, { nombre: 'Chrome', habilitado: true }] };
  var h275ini = solDiagInicioLento(ini275);
  var e275h = h275ini.some(function (x) { return x.nivel === 'problema' && x.texto.indexOf('2 min 30 s') !== -1; }) &&
    solArreglos('inicioLento', h275ini, ini275).filter(function (f) { return f.id === 'desactivarInicio'; }).length === 5;
  var virMal275 = { antivirus: { nombre: 'Windows Defender', activo: true, proteccionTiempoReal: false, definicionesViejas: true } };
  var h275vir = solDiagVirus(virMal275);
  var e275i = h275vir.some(function (x) { return x.arreglo === 'activarProteccion'; }) &&
    h275vir.some(function (x) { return x.arreglo === 'actualizarAntivirus'; }) &&
    solArreglos('virus', h275vir, virMal275).some(function (f) { return f.id === 'escaneoRapido'; });
  var e275i2 = solDiagVirus({ antivirus: null }).some(function (x) { return x.nivel === 'problema' && x.manual && x.manual.indexOf('Windows Defender') !== -1; });
  var neg275 = { video: [{ nombre: 'Intel UHD', estado: 'OK' }], monitores: 1 };
  var h275neg = solDiagPantallaNegra(neg275);
  var e275j = h275neg.some(function (x) { return x.nivel === 'bien' && x.texto.indexOf('Intel UHD') !== -1; }) &&
    h275neg.some(function (x) { return x.manual && x.manual.indexOf('Windows + Ctrl + Mayús + B') !== -1; });
  var e275j2 = solDiagPantallaNegra({ video: [{ nombre: 'Intel UHD', estado: 'OK' }], monitores: 0 }).some(function (x) { return x.nivel === 'problema' && x.texto.indexOf('no detecta ningún monitor') !== -1; });
  var e275k = solDiagPorArea('internet', netBien275).length > 0 && solDiagPorArea('sonido', sonBien275).length > 0 &&
    solDiagPorArea('pantallaAzul', azul275).length > 0 && solDiagPorArea('inicioLento', ini275).length > 0 &&
    solDiagPorArea('virus', virMal275).length > 0 && solDiagPorArea('pantallaNegra', neg275).length > 0 &&
    solDiagPorArea('otra', {}).some(function (x) { return x.texto.indexOf('No se pudo revisar esta área') !== -1; });
  console.log('275E) internet desconectado -> reiniciarAdaptador Wi-Fi:', e275a, '| sin IP -> renovarIp + no llega a internet con pasos:', e275b, '| DNS falla -> limpiarDns:', e275c, '| internet sana todo bien:', e275d, '| sonido sin dispositivos + servicio parado -> reiniciarAudio:', e275e, '| sonido sano todo bien:', e275f, '| pantalla azul con código + minidumps + mdsched, sin arreglo automático:', e275g, '| sin eventos de pantalla azul:', e275g2, '| inicio lento 2 min 30 s + 5 desactivarInicio:', e275h, '| virus: activarProteccion + actualizarAntivirus + escaneoRapido:', e275i, '| sin antivirus con pasos manuales:', e275i2, '| pantalla negra: video bien + atajo Win+Ctrl+Mayús+B:', e275j, '| sin monitor detectado:', e275j2, '| solDiagPorArea cubre las 6 áreas nuevas:', e275k);
  // 275F: guías en teléfono para las áreas nuevas y diagnóstico de
  // internet en escritorio simulado con arreglo y resumen.
  delete global.Desktop;
  solReset275();
  solEnviarTexto('no tengo internet');
  var f275a = solEstado.ultimoDiag && solEstado.ultimoDiag.area === 'internet' && solEstado.ultimoDiag.telefono === true &&
    solUltimoBot275().texto.indexOf('Apaga el módem/router') !== -1;
  solEnviarTexto('no se escucha nada');
  var f275b = solEstado.ultimoDiag.area === 'sonido' && solUltimoBot275().texto.indexOf('bocina') !== -1;
  solEnviarTexto('me salio la pantalla azul');
  var f275c = solEstado.ultimoDiag.area === 'pantallaAzul' && solUltimoBot275().texto.indexOf('mdsched.exe') !== -1;
  solEnviarTexto('creo que tengo virus');
  var f275d = solEstado.ultimoDiag.area === 'virus' && solUltimoBot275().texto.indexOf('Examen rápido') !== -1;
  solEnviarTexto('la pantalla se quedo negra');
  var f275e = solEstado.ultimoDiag.area === 'pantallaNegra' && solUltimoBot275().texto.indexOf('Windows + Ctrl + Mayús + B') !== -1;
  solEnviarTexto('tarda en encender');
  var f275f = solEstado.ultimoDiag.area === 'inicioLento' && solUltimoBot275().texto.indexOf('Ctrl + Mayús + Esc') !== -1;
  global.Desktop = {
    diagnosticarProblemas: async function (area, params) {
      calls275.diag.push({ area: area, params: params });
      if (area === 'internet') return { ok: true, datos: netSinIp275 };
      return { ok: true, datos: {} };
    },
    solucionarProblemas: async function (area, accion, params) {
      calls275.fix.push({ area: area, accion: accion, params: params });
      return { ok: true, mensaje: 'IP renovada.', detalle: '' };
    },
    abrirUbicacion: async function (ruta) { return true; },
  };
  solReset275();
  solEnviarTexto('sin wifi');
  await sleep(100);
  var f275g = calls275.diag[calls275.diag.length - 1].area === 'internet' &&
    solUltimoBot275().texto.indexOf('Revisión de Sin internet terminada:') !== -1 &&
    solUltimoBot275().texto.indexOf('no tiene dirección IP') !== -1 &&
    solUltimoBot275().fixes.some(function (x) { return x.id === 'renovarIp'; });
  solEjecutarFix275('renovarIp');
  await sleep(100);
  var f275h = calls275.fix[calls275.fix.length - 1].accion === 'renovarIp' &&
    solUltimoBot275().texto.indexOf('Listo ✓') !== -1 &&
    solResumenTexto().indexOf('Sin internet') !== -1 && solResumenTexto().indexOf('Versión 2.5.25') !== -1;
  console.log('275F) teléfono internet (módem/router):', f275a, '| sonido (bocina):', f275b, '| pantalla azul (mdsched):', f275c, '| virus (Examen rápido):', f275d, '| pantalla negra (Win+Ctrl+Mayús+B):', f275e, '| inicio lento (Ctrl+Mayús+Esc):', f275f, '| escritorio internet: diagnóstico real + renovarIp:', f275g, '| renovarIp ejecuta y resumen "Sin internet" 2.5.25:', f275h);
  // 275G: seguridad intacta: todos los arreglos nuevos piden
  // confirmación; un arreglo fallido queda marcado y la escalera no
  // lo vuelve a ofrecer.
  var g275a = ['renovarIp', 'limpiarDns', 'reiniciarAdaptador', 'reiniciarAudio', 'actualizarAntivirus', 'activarProteccion', 'escaneoRapido'].every(function (id) { return solFixRequiereConfirmacion(id); });
  var g275b = solArreglos('internet', solDiagInternet(netSinIp275), netSinIp275, ['renovarIp|']).every(function (f) { return f.id !== 'renovarIp'; });
  var g275c = (function () {
    var fixes = solArreglos('virus', solDiagVirus(virMal275), virMal275, ['activarProteccion|']);
    return fixes.some(function (f) { return f.id === 'actualizarAntivirus'; }) && fixes.some(function (f) { return f.id === 'escaneoRapido'; }) &&
      !fixes.some(function (f) { return f.id === 'activarProteccion'; });
  })();
  global.Desktop = {
    diagnosticarProblemas: async function (area, params) {
      if (area === 'internet') return { ok: true, datos: netDns275 };
      return { ok: true, datos: {} };
    },
    solucionarProblemas: async function (area, accion, params) {
      calls275.fix.push({ area: area, accion: accion, params: params });
      return { ok: false, error: 'No se pudo limpiar.' };
    },
    abrirUbicacion: async function (ruta) { return true; },
  };
  solReset275();
  solEnviarTexto('sin internet');
  await sleep(100);
  var g275d1 = solUltimoBot275().fixes.some(function (f) { return f.id === 'limpiarDns'; });
  solEjecutarFix275('limpiarDns');
  await sleep(100);
  var g275d2 = solEstado.intentados.indexOf('limpiarDns|') !== -1 && solUltimoBot275().texto.indexOf('No se pudo hacer el arreglo') !== -1;
  solEnviarTexto('sigue igual');
  var g275d3 = solUltimoBot275().texto.indexOf('Ya probamos todo') !== -1 && calls275.fix.filter(function (c) { return c.accion === 'limpiarDns'; }).length === 1;
  delete global.Desktop;
  console.log('275G) los 7 arreglos nuevos piden confirmación:', g275a, '| solArreglos excluye renovarIp ya intentado:', g275b, '| excluye activarProteccion pero deja los demás de virus:', g275c, '| limpiarDns ofrecido en DNS:', g275d1, '| limpiarDns fallido queda marcado:', g275d2, '| "sigue igual" no repite limpiarDns fallido:', g275d3);
  // 275H: sugerencias nuevas abren su flujo en escritorio simulado.
  global.Desktop = {
    diagnosticarProblemas: async function (area, params) {
      calls275.diag.push({ area: area, params: params });
      if (area === 'internet') return { ok: true, datos: netBien275 };
      if (area === 'sonido') return { ok: true, datos: sonBien275 };
      if (area === 'pantallaAzul') return { ok: true, datos: { eventos: [], minidumps: 0 } };
      return { ok: true, datos: {} };
    },
    solucionarProblemas: async function () { return { ok: true, mensaje: 'Hecho.' }; },
    abrirUbicacion: async function (ruta) { return true; },
  };
  solReset275();
  var sugInt275 = { target: { closest: function () { return { getAttribute: function () { return 'internet'; }, textContent: 'Sin internet' }; } } };
  document.getElementById('solSugRow')._h.click[0](sugInt275);
  await sleep(100);
  var h275a = calls275.diag[calls275.diag.length - 1].area === 'internet' &&
    solUltimoBot275().texto.indexOf('Revisión de Sin internet terminada:') !== -1;
  solReset275();
  var sugSon275 = { target: { closest: function () { return { getAttribute: function () { return 'sonido'; }, textContent: 'Sin sonido' }; } } };
  document.getElementById('solSugRow')._h.click[0](sugSon275);
  await sleep(100);
  var h275b = calls275.diag[calls275.diag.length - 1].area === 'sonido' &&
    solUltimoBot275().texto.indexOf('Revisión de Sin sonido terminada:') !== -1;
  solReset275();
  var sugAzu275 = { target: { closest: function () { return { getAttribute: function () { return 'pantallaAzul'; }, textContent: 'Pantalla azul' }; } } };
  document.getElementById('solSugRow')._h.click[0](sugAzu275);
  await sleep(100);
  var h275c = calls275.diag[calls275.diag.length - 1].area === 'pantallaAzul' &&
    solUltimoBot275().texto.indexOf('Revisión de Pantalla azul / reinicios terminada:') !== -1;
  delete global.Desktop;
  console.log('275H) sugerencia internet diagnostica:', h275a, '| sugerencia sonido diagnostica:', h275b, '| sugerencia pantalla azul diagnostica:', h275c);
'''

rep("\n  process.exit(0);\n})();\n", SERIE275 + "\n  process.exit(0);\n})();\n")

open(P, 'w', encoding='utf-8').write(s)
print('test20275.js generado')
