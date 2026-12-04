# Parche de pruebas 2.5.26: test20275.js -> test20276.js.
# 1) Extrae el <script> actual de www/index.html a
# tests/checklist20276.js. 2) Copia test20275.js a test20276.js y
# actualiza la versión (2.5.25 -> 2.5.26, 2.5.24 -> 2.5.25,
# 2.5.23 -> 2.5.24, gradle 79 -> 80, 78 -> 79). 3) firebase.js NO
# cambia en 2.5.26: el bundle sigue c4fb1cce…, así que las etiquetas
# 265A quedan como «bundle sin cambio». 4) Agrega la serie 276 (chat
# Solucionar problemas con revisión EN VIVO estilo Claude Code):
# bucle de agente (decidir -> revisar -> leer -> seguir) con el
# decisor por reglas y con la IA, rondas acotadas a 4, lista fija de
# solo lectura (la IA no puede pedir comandos ni terminal), refresco
# a pedido (botón y frases), progreso visible en el chat, teléfono
# sin revisiones en vivo (guía manual) y escritorio viejo sin
# revisarEnVivo (aviso de actualizar).
# Uso: python3 patch_20276_test.py (corre desde tests/)
import os
import shutil

BASE = '/home/hatch/workspace/android/checklist-cloud'
TESTS = os.path.join(BASE, 'tests')
SRC = os.path.join(TESTS, 'test20275.js')
P = os.path.join(TESTS, 'test20276.js')

# --- Extraer el <script> actual de www/index.html.
html = open(os.path.join(BASE, 'www/index.html'), encoding='utf-8').read()
i = html.index('<script>', html.index('firebase-config'))
j = html.index('</script>', i)
open(os.path.join(TESTS, 'checklist20276.js'), 'w', encoding='utf-8').write(html[i + len('<script>'):j])
print('checklist20276.js extraido:', j - i - len('<script>'), 'bytes')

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


# --- SRC y versión 2.5.26.
rep("const SRC = fs.readFileSync(__dirname + '/checklist20275.js', 'utf8');",
    "const SRC = fs.readFileSync(__dirname + '/checklist20276.js', 'utf8');")
repall('2.5.25', '2.5.26')
repall('2.5.24', '2.5.25')
repall('2.5.23', '2.5.24')
repall('versionCode 79', 'versionCode 80')
repall('versionCode 78', 'versionCode 79')
# --- El contador n271: el regex lleva los puntos escapados
# ('2\\.5\\.25'), así que el repall de arriba no lo toca; se cambia
# explícito (sigue habiendo 3 '2.5.26': 2 sitios + resumen del chat).
BS = chr(92)
rep("var n271 = (html.match(/2" + BS + ".5" + BS + ".25/g) || []).length;",
    "var n271 = (html.match(/2" + BS + ".5" + BS + ".26/g) || []).length;")

SERIE276 = r'''
  // 276: chat "Solucionar problemas" con revisión EN VIVO (2.5.26).
  // Bucle de agente estilo Claude Code: decidir -> revisar -> leer el
  // resultado -> seguir (máx. 4 rondas, 60 s); la IA decide con el
  // prompt en vivo o el decisor por reglas si no hay clave; lista fija
  // de solo lectura; refresco a pedido; progreso visible.
  // 276A: versión 2.5.26 en 3 sitios (2 visibles + resumen del chat),
  // sin 2.5.25; gradle 80 / 2.5.26; botón de refresco y nota en vivo.
  var html276 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle276 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var a276ver = html276.includes('Versión 2.5.26') && html276.includes('Versión: 2.5.26') && !html276.includes('2.5.25') && n271 === 3;
  var a276gradle = gradle276.indexOf('versionCode 80') !== -1 && gradle276.indexOf('versionName "2.5.26"') !== -1;
  var a276btn = html276.indexOf('id="btnSolRefrescar"') !== -1 && html276.indexOf('Revisa ahora mismo') !== -1 &&
    html276.indexOf('revisar la PC en vivo mientras hablamos') !== -1 && html276.indexOf('SOL_LIVE_IDS') !== -1 &&
    html276.indexOf('solBucleEnVivo') !== -1 && html276.indexOf('SOL_MAX_RONDAS_VIVO = 4') !== -1;
  console.log('276A) versión 2.5.26 en 3 sitios, sin 2.5.25:', a276ver, '| gradle 80 / 2.5.26:', a276gradle, '| botón refresco + nota en vivo + bucle (máx 4 rondas):', a276btn);
  // 276B: decisor sin IA (puro): itera según los hallazgos y nunca
  // repite una revisión ya hecha.
  var vivo276b = [];
  var b276l1 = solSiguienteRevisionVivo('lenta', { cpuPct: 92, ramPct: 91, discoLibreGB: 3, discoTotalGB: 256 }, vivo276b);
  var b276l1ok = b276l1 && b276l1.check === 'procesosTop';
  vivo276b.push({ check: 'procesosTop', param: '', datos: { procesos: [{ nombre: 'chrome', cpuPct: 68, memMB: 512 }] } });
  var b276l2 = solSiguienteRevisionVivo('lenta', { cpuPct: 92, ramPct: 91, discoLibreGB: 3, discoTotalGB: 256 }, vivo276b);
  var b276l2ok = b276l2 && b276l2.check === 'procesoDetalle' && b276l2.param === 'chrome';
  vivo276b.push({ check: 'procesoDetalle', param: 'chrome', datos: { nombre: 'chrome', corriendo: true } });
  var b276l3 = solSiguienteRevisionVivo('lenta', { cpuPct: 92, ramPct: 91, discoLibreGB: 3, discoTotalGB: 256 }, vivo276b);
  var b276l3ok = b276l3 && b276l3.check === 'disco';
  vivo276b.push({ check: 'disco', param: '', datos: { discos: [{ letra: 'C', libreGB: 3, totalGB: 256 }] } });
  var b276l4 = solSiguienteRevisionVivo('lenta', { cpuPct: 92, ramPct: 91, discoLibreGB: 3, discoTotalGB: 256 }, vivo276b);
  var b276l4ok = b276l4 === null;
  var b276frio = solSiguienteRevisionVivo('lenta', { cpuPct: 30, ramPct: 40, discoLibreGB: 100, discoTotalGB: 256 }, []) === null;
  var b276imp = solSiguienteRevisionVivo('impresora', { colaCorriendo: false, trabajosAtorados: 5 }, []);
  var b276impOk = b276imp && b276imp.check === 'servicios';
  var b276imp2 = solSiguienteRevisionVivo('impresora', { colaCorriendo: false, trabajosAtorados: 5 }, [{ check: 'servicios', param: '', datos: {} }]);
  var b276imp2ok = b276imp2 && b276imp2.check === 'colaImpresion';
  var b276prog = solSiguienteRevisionVivo('programa', { procesoAtorado: true, procesoNombre: 'WINWORD' }, []);
  var b276progOk = b276prog && b276prog.check === 'procesoDetalle' && b276prog.param === 'WINWORD';
  var b276net = solSiguienteRevisionVivo('internet', { pingInternet: false }, []);
  var b276netOk = b276net && b276net.check === 'red';
  var b276son = solSiguienteRevisionVivo('sonido', { servicioAudio: 'Stopped' }, []);
  var b276sonOk = b276son && b276son.check === 'servicios';
  var b276azu = solSiguienteRevisionVivo('pantallaAzul', { eventos: [{ fecha: '2026-12-03', codigo: '0x1a' }] }, []);
  var b276azuOk = b276azu && b276azu.check === 'eventosError';
  var b276ini = solSiguienteRevisionVivo('inicioLento', { inicio: [{ nombre: 'A', habilitado: true }, { nombre: 'B', habilitado: true }, { nombre: 'C', habilitado: true }, { nombre: 'D', habilitado: true }, { nombre: 'E', habilitado: true }, { nombre: 'F', habilitado: true }] }, []);
  var b276iniOk = b276ini && b276ini.check === 'inicio';
  var b276vir = solSiguienteRevisionVivo('virus', { antivirus: { definicionesViejas: true } }, []);
  var b276virOk = b276vir && b276vir.check === 'servicios';
  var b276neg = solSiguienteRevisionVivo('pantallaNegra', { video: [{ nombre: 'Intel', estado: 'OK' }] }, []) === null;
  console.log('276B) lenta CPU 92% -> procesosTop:', b276l1ok, '| -> procesoDetalle chrome:', b276l2ok, '| -> disco:', b276l3ok, '| luego null:', b276l4ok, '| CPU 30% sin seguimiento:', b276frio, '| impresora parada -> servicios -> cola:', b276impOk && b276imp2ok, '| programa atorado -> detalle WINWORD:', b276progOk, '| internet -> red:', b276netOk, '| sonido -> servicios:', b276sonOk, '| pantalla azul -> eventosError:', b276azuOk, '| inicio lento -> inicio:', b276iniOk, '| virus -> servicios:', b276virOk, '| pantalla negra sin seguimiento:', b276neg);
  // 276C: validación del parámetro de procesoDetalle: solo nombres
  // simples de procesos que la app ya haya visto.
  solEstado.ultimoDiag = { area: 'programa', hallazgos: [], datos: { procesoNombre: 'WINWORD' } };
  var vivo276c = [{ check: 'procesosTop', param: '', datos: { procesos: [{ nombre: 'chrome', cpuPct: 68 }, { nombre: 'Teams', cpuPct: 12 }] } }];
  var c276ok1 = solValidarParametroVivo('procesoDetalle', 'chrome', vivo276c) === 'chrome';
  var c276ok2 = solValidarParametroVivo('procesoDetalle', 'WINWORD', vivo276c) === 'WINWORD';
  var c276no1 = solValidarParametroVivo('procesoDetalle', 'chrome; rm -rf /', vivo276c) === null;
  var c276no2 = solValidarParametroVivo('procesoDetalle', 'cmd', vivo276c) === null;
  var c276no3 = solValidarParametroVivo('procesoDetalle', '', vivo276c) === null;
  var c276no4 = solValidarParametroVivo('procesoDetalle', 'a'.repeat(41), vivo276c) === null;
  var c276otro = solValidarParametroVivo('metricas', 'lo que sea', vivo276c) === '';
  solEstado.ultimoDiag = null;
  console.log('276C) procesoDetalle chrome (listado) ok:', c276ok1, '| WINWORD (del diagnóstico) ok:', c276ok2, '| con comando no:', c276no1, '| proceso no listado no:', c276no2, '| vacío no:', c276no3, '| 41 caracteres no:', c276no4, '| otros checks ignoran el parámetro:', c276otro);
  // 276D: parser de la decisión IA en vivo: válido, listo con resumen,
  // fuera de la lista (nunca se ejecuta) y JSON inválido.
  var d276a = solParsearDecisionVivo('{"check":"procesosTop","param":"","resumen":"","listo":false}');
  var d276aOk = d276a && d276a.check === 'procesosTop' && !d276a.listo && !d276a.fueraDeLista;
  var d276b = solParsearDecisionVivo('Claro: {"check":"","param":"","resumen":"El proceso chrome se come el CPU.","listo":true} fin');
  var d276bOk = d276b && d276b.listo === true && d276b.resumen.indexOf('chrome') !== -1;
  var d276c = solParsearDecisionVivo('{"check":"terminal","param":"","resumen":"","listo":false}');
  var d276cOk = d276c && d276c.fueraDeLista === true && d276c.pedido === 'terminal';
  var d276d = solParsearDecisionVivo('{"check":"ejecutarComando","param":"ipconfig","resumen":"","listo":false}');
  var d276dOk = d276d && d276d.fueraDeLista === true && d276d.pedido === 'ejecutarComando';
  var d276e = solParsearDecisionVivo('no es un json') === null;
  var d276f = solParsearDecisionVivo('{"check":"cmd","param":"","resumen":"","listo":false}');
  var d276fOk = d276f && d276f.fueraDeLista === true;
  var d276prompt = solPromptVivo().indexOf('Revisiones permitidas') !== -1 && solPromptVivo().indexOf('procesosTop') !== -1 &&
    solPromptVivo().indexOf('EN VIVO') !== -1 && solPromptVivo().indexOf('nunca pidas ejecutar comandos') !== -1 &&
    solPromptVivo().indexOf('Responde SOLO con este JSON') !== -1;
  console.log('276D) decisión procesosTop válida:', d276aOk, '| listo con resumen:', d276bOk, '| terminal fuera de lista:', d276cOk, '| ejecutarComando fuera de lista:', d276dOk, '| sin JSON null:', d276e, '| cmd fuera de lista:', d276fOk, '| prompt en vivo con lista fija y prohibición de comandos:', d276prompt);
  // Ayudas del 276E–276H.
  function solUltimoBot276() {
    for (var i = solMensajes.length - 1; i >= 0; i--) if (solMensajes[i].de === 'bot') return solMensajes[i];
    return null;
  }
  function solReset276() { document.getElementById('btnSolNueva')._h.click[0](); }
  var lenta276 = { cpuPct: 92, ramPct: 91, discoLibreGB: 3, discoTotalGB: 256, tempMB: 2400, inicio: [{ nombre: 'OneDrive', habilitado: true }, { nombre: 'Teams', habilitado: true }, { nombre: 'Spotify', habilitado: true }, { nombre: 'Zoom', habilitado: true }, { nombre: 'Adobe', habilitado: true }, { nombre: 'Chrome', habilitado: true }] };
  var calls276 = { diag: [], vivo: [], fix: [] };
  function mockDesktop276(cpuAhora) {
    return {
      diagnosticarProblemas: async function (area, params) {
        calls276.diag.push({ area: area, params: params });
        if (area === 'lenta') return { ok: true, datos: Object.assign({}, lenta276, { cpuPct: cpuAhora !== undefined ? cpuAhora : 92 }) };
        if (area === 'impresora') return { ok: true, datos: { colaCorriendo: false, impresoras: [{ nombre: 'HP LaserJet', predeterminada: true, estado: 'Sin conexión', trabajos: 5 }], trabajosAtorados: 5 } };
        if (area === 'programa') return { ok: true, datos: { nombre: 'Word', instalado: true, ruta: 'C:\\Office', existeRuta: true, procesoAtorado: true, procesoNombre: 'WINWORD' } };
        if (area === 'internet') return { ok: true, datos: { adaptadores: [{ nombre: 'Wi-Fi', estado: 'Up', conectado: true, ip: '192.168.1.10' }], puertaEnlace: '192.168.1.1', pingPuerta: true, pingInternet: false, dnsOk: true } };
        if (area === 'sonido') return { ok: true, datos: { dispositivos: [{ nombre: 'Realtek Audio', estado: 'OK' }], servicioAudio: 'Stopped' } };
        if (area === 'pantallaAzul') return { ok: true, datos: { eventos: [{ fecha: '2026-12-03 10:15', codigo: '0x0000001a' }], minidumps: 2 } };
        return { ok: true, datos: {} };
      },
      revisarEnVivo: async function (check, params) {
        calls276.vivo.push({ check: check, params: params });
        if (check === 'procesosTop') return { ok: true, check: check, datos: { procesos: [{ nombre: 'chrome', cpuPct: 68, memMB: 512 }, { nombre: 'Teams', cpuPct: 12, memMB: 300 }] } };
        if (check === 'procesoDetalle') return { ok: true, check: check, datos: { nombre: 'chrome', pid: 1234, cpuSeg: 42.5, memMB: 512, iniciado: '2026-12-04 08:00', corriendo: true } };
        if (check === 'servicios') return { ok: true, check: check, datos: { servicios: [{ nombre: 'Spooler', estado: 'Stopped' }, { nombre: 'Audiosrv', estado: 'Running' }] } };
        if (check === 'red') return { ok: true, check: check, datos: { adaptadores: [{ nombre: 'Wi-Fi', estado: 'Up', conectado: true, ip: '192.168.1.10' }], puertaEnlace: '192.168.1.1', pingPuerta: true, pingInternet: false, dnsOk: true } };
        if (check === 'disco') return { ok: true, check: check, datos: { discos: [{ letra: 'C', usadoGB: 253, libreGB: 3, totalGB: 256 }] } };
        if (check === 'eventosError') return { ok: true, check: check, datos: { eventos: [{ fecha: '2026-12-04 07:30', origen: 'Disk', id: '7' }] } };
        if (check === 'colaImpresion') return { ok: true, check: check, datos: { colaCorriendo: false, impresoras: [{ nombre: 'HP LaserJet', predeterminada: true, estado: 'Sin conexión', trabajos: 5 }], trabajosAtorados: 5 } };
        if (check === 'inicio') return { ok: true, check: check, datos: { arranqueSeg: 150, inicio: lenta276.inicio } };
        if (check === 'metricas') return { ok: true, check: check, datos: { cpuPct: 92, ramPct: 91, discoLibreGB: 3, discoTotalGB: 256 } };
        return { ok: false, error: 'Revisión no permitida.' };
      },
      solucionarProblemas: async function (area, accion, params) { calls276.fix.push({ area: area, accion: accion, params: params }); return { ok: true, mensaje: 'Hecho.' }; },
      abrirUbicacion: async function (ruta) { return true; },
    };
  }
  // 276E: bucle en vivo con el decisor por reglas (sin clave de IA):
  // CPU 92% -> procesosTop -> procesoDetalle chrome -> disco; el chat
  // muestra el progreso y el resumen, y ofrece cerrar el proceso.
  aiKey = ''; aiKeyDs = '';
  global.Desktop = mockDesktop276();
  calls276.diag = []; calls276.vivo = []; calls276.fix = [];
  solReset276();
  solEnviarTexto('mi pc está lenta');
  await sleep(500);
  var e276orden = calls276.vivo.map(function (c) { return c.check; }).join(',');
  var e276ordenOk = e276orden === 'procesosTop,procesoDetalle,disco';
  var e276paramOk = calls276.vivo[1] && calls276.vivo[1].params.param === 'chrome';
  var e276progreso = solMensajes.some(function (m) { return m.de === 'bot' && m.texto.indexOf('🔍 El proceso que más CPU usa es chrome (68%)') !== -1; });
  var e276progreso2 = solMensajes.some(function (m) { return m.de === 'bot' && m.texto.indexOf('Disco C: 3 GB libres') !== -1; });
  var e276resumen = solUltimoBot276() && solUltimoBot276().texto.indexOf('Revisión en vivo terminada (3 lectura(s)') !== -1;
  var e276fix = solUltimoBot276() && (solUltimoBot276().fixes || []).some(function (f) { return f.id === 'cerrarProceso' && f.param === 'chrome'; });
  var e276vivo = solEstado.vivo.length === 3 && solEstado.bucleVivo === false;
  var e276hallazgo = (solEstado.ultimoDiag.hallazgos || []).some(function (h) { return h.texto.indexOf('chrome') !== -1 && h.texto.indexOf('68%') !== -1; });
  console.log('276E) bucle sin IA en orden (procesosTop->detalle->disco):', e276ordenOk, '| detalle pide chrome:', e276paramOk, '| progreso muestra el top:', e276progreso, '| progreso muestra el disco:', e276progreso2, '| resumen 3 lecturas:', e276resumen, '| ofrece cerrarProceso chrome:', e276fix, '| vivo guarda 3 lecturas y el bucle cerró:', e276vivo, '| hallazgo del proceso fusionado:', e276hallazgo);
  // 276E2: rondas acotadas: aunque el decisor siempre pida una
  // revisión, el bucle para en 4 rondas.
  var decOrig276 = solSiguienteRevisionVivo;
  solSiguienteRevisionVivo = function () { return { check: 'metricas', param: '' }; };
  calls276.vivo = [];
  solReset276();
  solEnviarTexto('mi pc está lenta');
  await sleep(500);
  var e276tope = calls276.vivo.length === 4 && solEstado.bucleVivo === false;
  solSiguienteRevisionVivo = decOrig276;
  console.log('276E2) bucle acotado a 4 rondas aunque el decisor insista:', e276tope);
  // 276F: bucle con la IA: la IA decide procesosTop -> procesoDetalle
  // -> listo con su resumen; el prompt trae las lecturas frescas.
  var askAIorig276 = askAI;
  var calls276ia = [];
  var iaTurno276 = 0;
  aiKey = 'test';
  askAI = async function (prompt) {
    calls276ia.push(prompt);
    if (prompt.indexOf('EN VIVO') === -1) return '{"area":"lenta","programa":"","impresora":"","pregunta":""}';
    iaTurno276++;
    if (iaTurno276 === 1) return '{"check":"procesosTop","param":"","resumen":"","listo":false}';
    if (iaTurno276 === 2) return '{"check":"procesoDetalle","param":"chrome","resumen":"","listo":false}';
    return '{"check":"","param":"","resumen":"El proceso chrome se come el CPU. Ciérralo con el botón y revisa si la PC se aligera.","listo":true}';
  };
  global.Desktop = mockDesktop276();
  calls276.diag = []; calls276.vivo = [];
  solReset276();
  solEnviarTexto('mi pc está lenta');
  await sleep(500);
  var f276prompt = calls276ia.length >= 2 && calls276ia.some(function (p) { return p.indexOf('Revisiones permitidas') !== -1 && p.indexOf('procesosTop') !== -1 && p.indexOf('EN VIVO') !== -1; }) &&
    calls276ia.some(function (p) { return p.indexOf('chrome') !== -1 && p.indexOf('Lecturas en vivo') !== -1; });
  var f276orden = calls276.vivo.map(function (c) { return c.check; }).join(',') === 'procesosTop,procesoDetalle';
  var f276resumen = solUltimoBot276() && solUltimoBot276().texto.indexOf('El proceso chrome se come el CPU') !== -1;
  // La IA pide algo fuera de la lista: el chat lo dice claro y NO se
  // ejecuta nada (ni una sola llamada a revisarEnVivo con terminal).
  askAI = async function (prompt) {
    calls276ia.push(prompt);
    return '{"check":"terminal","param":"","resumen":"","listo":false}';
  };
  calls276.vivo = [];
  solReset276();
  solEnviarTexto('mi pc está lenta');
  await sleep(500);
  var f276rechazo = solUltimoBot276() && solUltimoBot276().texto.indexOf('Eso no lo puedo revisar desde aquí') !== -1 &&
    solUltimoBot276().texto.indexOf('solo lectura') !== -1 && calls276.vivo.length === 0;
  askAI = askAIorig276;
  aiKey = ''; aiKeyDs = '';
  console.log('276F) IA decide el bucle (prompt en vivo + lecturas):', f276prompt, '| orden procesosTop->detalle:', f276orden, '| resumen de la IA:', f276resumen, '| IA pide terminal -> rechazo claro y sin ejecutar:', f276rechazo);
  // 276G: refresco a pedido: "revisa ahora mismo" y el botón vuelven
  // a diagnosticar con valores actuales.
  global.Desktop = mockDesktop276(92);
  calls276.diag = []; calls276.vivo = [];
  solReset276();
  solEnviarTexto('mi pc está lenta');
  await sleep(500);
  var diagAntes276 = calls276.diag.length;
  global.Desktop = mockDesktop276(45);
  solEnviarTexto('revisa ahora mismo');
  await sleep(300);
  var g276txt = solUltimoBot276() && solUltimoBot276().texto.indexOf('CPU al 45%') !== -1;
  var g276diag = calls276.diag.length === diagAntes276 + 1;
  var diagAntesBtn276 = calls276.diag.length;
  document.getElementById('btnSolRefrescar')._h.click[0]();
  await sleep(300);
  var g276btn = calls276.diag.length === diagAntesBtn276 + 1;
  // Sin diagnóstico todavía, el refresco pide primero el problema.
  solReset276();
  solRefrescar();
  var g276vacio = solUltimoBot276() && solUltimoBot276().texto.indexOf('Cuéntame primero') !== -1;
  console.log('276G) "revisa ahora mismo" re-diagnostica con CPU 45%:', g276txt && g276diag, '| botón Revisa ahora mismo re-diagnostica:', g276btn, '| sin diagnóstico pide primero el problema:', g276vacio);
  // 276H: teléfono sin revisarEnVivo: guía manual, sin bucle y sin
  // romperse; escritorio viejo sin revisarEnVivo: aviso de actualizar.
  delete global.Desktop;
  solReset276();
  solEnviarTexto('mi pc está lenta');
  await sleep(150);
  var h276tel = solUltimoBot276() && solUltimoBot276().texto.indexOf('En el teléfono no puedo revisar esta PC') !== -1 && solEstado.vivo.length === 0;
  global.Desktop = { diagnosticarProblemas: mockDesktop276().diagnosticarProblemas, solucionarProblemas: mockDesktop276().solucionarProblemas };
  calls276.diag = [];
  solReset276();
  solEnviarTexto('mi pc está lenta');
  await sleep(300);
  document.getElementById('btnSolRefrescar')._h.click[0]();
  await sleep(150);
  var h276viejo = solUltimoBot276() && solUltimoBot276().texto.indexOf('actualiza la app de escritorio para usarlas') !== -1;
  // Hallazgos y textos en vivo (puros): servicios y eventos de error.
  var h276serv = solHallazgosVivo('servicios', { servicios: [{ nombre: 'Spooler', estado: 'Stopped' }, { nombre: 'Audiosrv', estado: 'Running' }] });
  var h276servOk = h276serv.some(function (h) { return h.arreglo === 'reiniciarCola' && h.texto.indexOf('Spooler') !== -1; });
  var h276ev = solHallazgosVivo('eventosError', { eventos: [{ fecha: '2026-12-04 07:30', origen: 'Disk', id: '7' }] });
  var h276evOk = h276ev.length === 1 && h276ev[0].texto.indexOf('Disk') !== -1;
  var h276txt = solTextoVivo('metricas', { cpuPct: 92, ramPct: 91, discoLibreGB: 3 }) === 'Ahora mismo: CPU al 92%, RAM al 91%, disco libre 3 GB.';
  var h276txt2 = solTextoVivo('procesosTop', { procesos: [{ nombre: 'chrome', cpuPct: 68 }] }) === 'El proceso que más CPU usa es chrome (68%).';
  var h276sys = solHallazgosVivo('procesosTop', { procesos: [{ nombre: 'svchost', cpuPct: 80, memMB: 120 }] });
  var h276sysOk = h276sys.length === 1 && !h276sys[0].arreglo && h276sys[0].manual && h276sys[0].manual.indexOf('proceso del sistema') !== -1;
  delete global.Desktop;
  console.log('276H) teléfono: guía manual sin bucle:', h276tel, '| escritorio viejo: aviso de actualizar a 2.5.26:', h276viejo, '| servicios: Spooler parado -> reiniciarCola:', h276servOk, '| eventosError con Disk id 7:', h276evOk, '| texto métricas:', h276txt, '| texto procesosTop:', h276txt2, '| proceso del sistema nunca se ofrece cerrar:', h276sysOk);
'''

rep("\n  process.exit(0);\n})();\n", SERIE276 + "\n  process.exit(0);\n})();\n")

open(P, 'w', encoding='utf-8').write(s)
print('test20276.js generado')
