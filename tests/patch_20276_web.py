# Parche web 2.5.26: chat "Solucionar problemas" con revisión EN VIVO
# estilo Claude Code (276).
# - Bucle de agente: la IA decide qué revisar después según lo que
#   encuentra (prompt con hallazgos + lecturas en vivo + lista fija),
#   corre la revisión, lee el resultado y sigue; máximo 4 rondas y 60 s.
#   Sin clave de IA, el decisor por reglas (solSiguienteRevisionVivo)
#   sigue el mismo bucle. El chat muestra lo que revisa ("Revisando
#   los procesos que más consumen…") y actualiza el mensaje con el
#   resultado.
# - Refresco a pedido: botón "Revisa ahora mismo" y frases ("revisa
#   ahora", "revisa de nuevo", "vuelve a revisar") re-diagnostican con
#   valores actuales y siguen el bucle.
# - SEGURIDAD: lista fija de consultas de SOLO LECTURA (SOL_LIVE_IDS);
#   la IA nunca ejecuta comandos ni abre una terminal. Si pide algo
#   fuera de la lista, el chat lo dice claro y ofrece los pasos
#   manuales. procesoDetalle solo acepta nombres simples de procesos
#   que la app ya haya listado. Los arreglos siguen por SOL_FIXES con
#   confirmación (showConfirm) y UAC donde haga falta.
# - En el teléfono no hay revisiones en vivo: guía manual, como antes.
# - Version 2.5.26 (versionCode 80). firebase.js NO cambia.
# Uso: python3 patch_20276_web.py (corre desde tests/)
import os

BASE = '/home/hatch/workspace/android/checklist-cloud'
P = os.path.join(BASE, 'www/index.html')
G = os.path.join(BASE, 'android/app/build.gradle')
s = open(P, encoding='utf-8').read()
g = open(G, encoding='utf-8').read()


def rep(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, 'NO ENCONTRADO x%d (esperado %d): %r' % (c, n, old[:140])
    s = s.replace(old, new)


def repg(old, new, n=1):
    global g
    c = g.count(old)
    assert c == n, 'GRADLE NO ENCONTRADO x%d (esperado %d): %r' % (c, n, old[:140])
    g = g.replace(old, new)


# --- Version 2.5.25 -> 2.5.26 (3 sitios visibles) y gradle 79 -> 80.
rep('Versión 2.5.25', 'Versión 2.5.26', 2)
rep('Versión: 2.5.25', 'Versión: 2.5.26')
repg('versionCode 79', 'versionCode 80')
repg('versionName "2.5.25"', 'versionName "2.5.26"')

# --- Nota (276) en la cabecera del chat.
rep('// ni se manda a la nube: el chat vive solo en esta sesión.',
    '''// ni se manda a la nube: el chat vive solo en esta sesión.
// (276) Revisión en vivo estilo Claude Code: el chat puede leer el
// estado ACTUAL de la PC cuando lo necesita (no solo el diagnóstico
// inicial) y la IA decide qué revisar después según lo que encuentra.
// Bucle de agente: decidir -> revisar -> leer el resultado -> seguir,
// con un máximo de 4 rondas y 60 s. El chat muestra lo que está
// revisando ("Revisando procesos…") y el usuario puede pedirlo con el
// botón "Revisa ahora mismo" o escribiendo "revisa ahora".
// SEGURIDAD: la IA NUNCA tiene acceso a una terminal ni ejecuta
// comandos arbitrarios. Las revisiones en vivo son una lista fija de
// consultas de SOLO LECTURA (SOL_LIVE_IDS); el escritorio
// (detect.js: revisarEnVivo) rechaza cualquier id fuera de la lista
// sin ejecutar nada, y el parámetro de procesoDetalle solo acepta
// nombres simples de procesos que la app ya haya listado. Los arreglos
// siguen pasando solo por SOL_FIXES con confirmación (showConfirm) y
// UAC donde haga falta. Si la IA pide algo fuera de la lista, el chat
// lo dice claro y ofrece los pasos manuales. En el teléfono no hay
// revisiones en vivo: el chat guía con pasos manuales.''')

# --- Nota del chat: revisión en vivo + refresco.
rep('En el teléfono te guío con los pasos; en la app de escritorio reviso y arreglo la PC de verdad.</div>',
    'En el teléfono te guío con los pasos; en la app de escritorio reviso y arreglo la PC de verdad. Puedo revisar la PC en vivo mientras hablamos y refrescar las mediciones cuando me lo pidas ("revisa ahora mismo").</div>')

# --- Botón de refresco en vivo.
rep('        <button class="btn-ghost" id="btnSolNueva">🔄 Nueva conversación</button>\n',
    '        <button class="btn-ghost" id="btnSolNueva">🔄 Nueva conversación</button>\n        <button class="btn-ghost" id="btnSolRefrescar">🔄 Revisa ahora mismo</button>\n')

# --- Estado del chat: lecturas en vivo + bucle activo (3 sitios).
rep("{ area: null, paso: 'inicio', programa: '', conexion: '', impresora: '', esperando: null, ultimoDiag: null, intentados: [], iaPendiente: null };",
    "{ area: null, paso: 'inicio', programa: '', conexion: '', impresora: '', esperando: null, ultimoDiag: null, intentados: [], iaPendiente: null, vivo: [], bucleVivo: false };", 3)

# --- Frases de refresco a pedido (antes de clasificar).
rep("  if (solEsYAhoraQue(texto) && solEstado.ultimoDiag) { solEscalar('ahora'); return; }",
    """  if (solEsYAhoraQue(texto) && solEstado.ultimoDiag) { solEscalar('ahora'); return; }
  if (solEsRefrescar(texto) && solEstado.ultimoDiag) { solRefrescar(); return; }""")

# --- Arranque automático del bucle en vivo tras el diagnóstico.
rep("""    var fixes = solArreglos(area, hallazgos, datos, solEstado.intentados);
    solBot(solHallazgosTexto(area, hallazgos) + (fixes.length ? '\\nToca un arreglo para hacerlo (te pido confirmación antes):' : ''), fixes);
    solEstado.paso = 'resultados';""",
    """    var fixes = solArreglos(area, hallazgos, datos, solEstado.intentados);
    solBot(solHallazgosTexto(area, hallazgos) + (fixes.length ? '\\nToca un arreglo para hacerlo (te pido confirmación antes):' : ''), fixes);
    solEstado.paso = 'resultados';
    // (276) Revisión en vivo: si lo que se encontró sugiere mirar más
    // (CPU alta, cola parada, proceso atorado…), la IA o el decisor por
    // reglas siguen revisando en vivo con valores actuales.
    if (solEsRevisionEnVivo() && solSiguienteRevisionVivo(area, datos, solEstado.vivo || [])) {
      solBucleEnVivo('auto');
    }""")

# --- Bloque (276): lista fija, decisor, hallazgos, prompt IA, bucle.
rep('function solEjecutarArreglo(fix) {',
    r'''// (276) Revisión en vivo: lista fija de consultas de SOLO LECTURA.
// La IA solo puede pedir una de estas; cualquier otra cosa se rechaza
// sin ejecutarse. Ninguna escribe, borra ni cambia nada.
var SOL_LIVE_IDS = ['metricas', 'procesosTop', 'procesoDetalle', 'servicios', 'red', 'disco', 'eventosError', 'colaImpresion', 'inicio'];
var SOL_LIVE = {
  metricas: { etiqueta: 'las métricas ahora mismo', descripcion: 'CPU, RAM y disco en este momento' },
  procesosTop: { etiqueta: 'los procesos que más consumen', descripcion: 'los 5 procesos que más CPU y memoria usan' },
  procesoDetalle: { etiqueta: 'los detalles del proceso', descripcion: 'detalles de un proceso concreto (memoria, CPU, inicio)' },
  servicios: { etiqueta: 'el estado de los servicios', descripcion: 'si corren los servicios clave: impresión, audio, antivirus, red' },
  red: { etiqueta: 'la red ahora mismo', descripcion: 'adaptadores, IP, puerta de enlace, ping y DNS' },
  disco: { etiqueta: 'el espacio en disco', descripcion: 'espacio libre en cada disco' },
  eventosError: { etiqueta: 'los errores recientes', descripcion: 'errores recientes del registro de Windows' },
  colaImpresion: { etiqueta: 'la cola de impresión', descripcion: 'cola de impresión y trabajos atorados ahora mismo' },
  inicio: { etiqueta: 'los programas de inicio', descripcion: 'programas que se inician con Windows' },
};
var SOL_MAX_RONDAS_VIVO = 4;
var SOL_MAX_TIEMPO_VIVO_MS = 60000;
// Procesos del sistema que el chat nunca ofrece cerrar solo: cerrarlos
// puede dejar la PC sin escritorio o sin sesión.
var SOL_PROCESOS_SISTEMA = ['system', 'registry', 'svchost', 'csrss', 'winlogon', 'lsass', 'services', 'smss', 'dwm', 'wininit', 'fontdrvhost', 'explorer'];
function solEsRevisionEnVivo() { return !!(window.Desktop && typeof window.Desktop.revisarEnVivo === 'function'); }
function solEsRefrescar(t) { return solTiene(solNorm(t), ['revisa ahora', 'revisa de nuevo', 'vuelve a revisar', 'actualiza la revision', 'comprueba ahora', 'mide ahora', 'revisa otra vez']); }
// Parámetro de procesoDetalle: nombre simple y, sobre todo, un proceso
// que la app ya haya visto (en procesosTop o en el diagnóstico del
// programa). Devuelve el nombre limpio o null si no se puede pedir.
function solValidarParametroVivo(check, param, vivo) {
  if (check !== 'procesoDetalle') return '';
  var p = String(param || '').trim();
  if (!p || p.length > 40 || !/^[A-Za-z0-9 ._\-()#]+$/.test(p)) return null;
  var norm = solNorm(p).replace(/#\d+$/, '');
  var vistos = [];
  (vivo || []).forEach(function (lec) {
    if (lec.check === 'procesosTop') (lec.datos.procesos || []).forEach(function (x) { vistos.push(solNorm(x.nombre || '').replace(/#\d+$/, '')); });
    if (lec.check === 'procesoDetalle') vistos.push(solNorm(lec.datos.nombre || ''));
  });
  var d = solEstado.ultimoDiag && solEstado.ultimoDiag.datos;
  if (d && d.procesoNombre) vistos.push(solNorm(d.procesoNombre));
  if (d && d.procesos) (d.procesos || []).forEach(function (x) { vistos.push(solNorm(x.nombre || '').replace(/#\d+$/, '')); });
  for (var i = 0; i < vistos.length; i++) {
    if (vistos[i] && (vistos[i] === norm || vistos[i].indexOf(norm) !== -1 || norm.indexOf(vistos[i]) !== -1)) return p;
  }
  return null;
}
// Decisor sin IA (puro, para probar sin clave): qué revisión en vivo
// sigue según los datos que ya hay. Devuelve { check, param } o null
// si ya no hay nada útil que revisar. Nunca repite una revisión ya
// hecha en esta conversación (salvo refresco explícito, que es otro
// flujo).
function solSiguienteRevisionVivo(area, datos, vivo) {
  datos = datos || {};
  vivo = vivo || [];
  var hecho = function (check, param) {
    for (var i = 0; i < vivo.length; i++) {
      if (vivo[i].check === check && (vivo[i].param || '') === (param || '')) return true;
    }
    return false;
  };
  var procesosTop = null;
  vivo.forEach(function (lec) { if (lec.check === 'procesosTop') procesosTop = lec.datos.procesos || []; });
  if (area === 'lenta') {
    if (Number(datos.cpuPct) >= 85 && !hecho('procesosTop')) return { check: 'procesosTop', param: '' };
    if (procesosTop && procesosTop.length) {
      var top = procesosTop[0];
      if (Number(top.cpuPct) >= 40 && !hecho('procesoDetalle', top.nombre)) return { check: 'procesoDetalle', param: top.nombre };
    }
    if (Number(datos.discoLibreGB) >= 0 && Number(datos.discoTotalGB) > 0 && (Number(datos.discoLibreGB) < 10 || Number(datos.discoLibreGB) / Number(datos.discoTotalGB) < 0.10) && !hecho('disco')) return { check: 'disco', param: '' };
    return null;
  }
  if (area === 'impresora') {
    if (datos.colaCorriendo === false && !hecho('servicios')) return { check: 'servicios', param: '' };
    if (Number(datos.trabajosAtorados) > 0 && !hecho('colaImpresion')) return { check: 'colaImpresion', param: '' };
    return null;
  }
  if (area === 'programa') {
    if (datos.procesoAtorado && datos.procesoNombre && !hecho('procesoDetalle', datos.procesoNombre)) return { check: 'procesoDetalle', param: datos.procesoNombre };
    return null;
  }
  if (area === 'internet') {
    if ((datos.pingPuerta === false || datos.pingInternet === false || datos.dnsOk === false) && !hecho('red')) return { check: 'red', param: '' };
    return null;
  }
  if (area === 'sonido') {
    if ((datos.servicioAudio === 'Stopped' || datos.servicioAudio === false) && !hecho('servicios')) return { check: 'servicios', param: '' };
    return null;
  }
  if (area === 'pantallaAzul') {
    if (Array.isArray(datos.eventos) && datos.eventos.length && !hecho('eventosError')) return { check: 'eventosError', param: '' };
    return null;
  }
  if (area === 'inicioLento') {
    var hab = (datos.inicio || []).filter(function (x) { return x && x.habilitado !== false; });
    if (hab.length > 5 && !hecho('inicio')) return { check: 'inicio', param: '' };
    return null;
  }
  if (area === 'virus') {
    var av = datos.antivirus || null;
    if (av && (av.definicionesViejas === true || av.proteccionTiempoReal === false) && !hecho('servicios')) return { check: 'servicios', param: '' };
    return null;
  }
  return null;
}
// Hallazgos en lenguaje claro de una lectura en vivo (puros, sin DOM):
// mismo formato { nivel, texto, arreglo?, param?, manual? } que los
// diagnósticos, para que el chat ofrezca los arreglos con botones.
function solHallazgosVivo(check, datos) {
  datos = datos || {};
  var out = [];
  var esSistema = function (nombre) { return SOL_PROCESOS_SISTEMA.indexOf(solNorm(nombre || '').replace(/#\d+$/, '')) !== -1; };
  if (check === 'procesosTop') {
    var procs = Array.isArray(datos.procesos) ? datos.procesos : [];
    if (!procs.length) return [{ nivel: 'bien', texto: 'No hay procesos consumiendo CPU ahora mismo.' }];
    procs.forEach(function (p) {
      var cpu = Number(p.cpuPct) || 0;
      if (cpu >= 50) out.push({ nivel: 'problema', texto: 'El proceso ' + p.nombre + ' está usando el ' + Math.round(cpu) + '% del CPU' + (Number(p.memMB) ? ' y ' + p.memMB + ' MB de memoria' : '') + '.', arreglo: esSistema(p.nombre) ? null : 'cerrarProceso', param: p.nombre, manual: esSistema(p.nombre) ? 'Es un proceso del sistema: no lo cierres desde aquí. Si es explorer.exe, reinicia la PC; si es otro proceso del sistema, anota su nombre y pásalo a Sistemas.' : null });
      else if (cpu >= 25) out.push({ nivel: 'aviso', texto: 'El proceso ' + p.nombre + ' está usando el ' + Math.round(cpu) + '% del CPU.' });
    });
    if (!out.length) out.push({ nivel: 'bien', texto: 'El proceso que más CPU usa es ' + procs[0].nombre + ' (' + Math.round(Number(procs[0].cpuPct) || 0) + '%): nada que preocupe.' });
    return out;
  }
  if (check === 'procesoDetalle') {
    if (!datos.corriendo) return [{ nivel: 'bien', texto: 'El proceso ' + (datos.nombre || '') + ' ya no está corriendo: se cerró solo.' }];
    var mem = Number(datos.memMB) || 0;
    var txt = (datos.nombre || 'El proceso') + ' sigue corriendo (PID ' + (datos.pid || '?') + ')' + (mem ? ' con ' + mem + ' MB de memoria' : '') + (Number(datos.cpuSeg) ? ' y ' + datos.cpuSeg + ' s de CPU acumulados' : '') + '.';
    if (mem >= 2000 || Number(datos.cpuSeg) >= 3600) out.push({ nivel: 'problema', texto: txt, arreglo: esSistema(datos.nombre) ? null : 'cerrarProceso', param: datos.nombre, manual: esSistema(datos.nombre) ? 'Es un proceso del sistema: no lo cierres desde aquí.' : null });
    else out.push({ nivel: 'bien', texto: txt });
    return out;
  }
  if (check === 'servicios') {
    var servs = Array.isArray(datos.servicios) ? datos.servicios : [];
    if (!servs.length) return [{ nivel: 'bien', texto: 'No se pudo leer el estado de los servicios.' }];
    var parados = servs.filter(function (s) { return /stopped/i.test(String(s.estado || '')); });
    parados.forEach(function (s) {
      if (s.nombre === 'Spooler') out.push({ nivel: 'problema', texto: 'El servicio de cola de impresión (Spooler) está detenido.', arreglo: 'reiniciarCola' });
      else if (s.nombre === 'Audiosrv') out.push({ nivel: 'problema', texto: 'El servicio de audio está detenido.', arreglo: 'reiniciarAudio' });
      else if (s.nombre === 'WinDefend') out.push({ nivel: 'problema', texto: 'El servicio de Windows Defender está detenido.', manual: 'Abre Seguridad de Windows → Protección contra virus y amenazas y revisa que esté activo; si no arranca, pásalo a Sistemas.' });
      else out.push({ nivel: 'aviso', texto: 'El servicio ' + s.nombre + ' está detenido.', manual: 'Si el problema sigue, anota este servicio y pásalo a Sistemas.' });
    });
    if (!out.length) out.push({ nivel: 'bien', texto: 'Todos los servicios clave están corriendo.' });
    return out;
  }
  if (check === 'eventosError') {
    var evs = Array.isArray(datos.eventos) ? datos.eventos : [];
    if (!evs.length) return [{ nivel: 'bien', texto: 'Sin errores recientes en el registro del sistema.' }];
    evs.slice(0, 5).forEach(function (e) { out.push({ nivel: 'aviso', texto: 'Error el ' + (e.fecha || 'fecha desconocida') + ' — ' + (e.origen || 'sistema') + ' (id ' + (e.id || '?') + ').' }); });
    return out;
  }
  if (check === 'disco') {
    var discos = Array.isArray(datos.discos) ? datos.discos : [];
    if (!discos.length) return [{ nivel: 'bien', texto: 'No se pudo leer el espacio en disco.' }];
    discos.forEach(function (x) {
      var total = Number(x.totalGB) || 0, libre = Number(x.libreGB) || 0;
      var pct = total > 0 ? Math.round(libre / total * 100) : 100;
      out.push({ nivel: (libre < 10 || pct < 10) ? 'problema' : (pct < 20 ? 'aviso' : 'bien'), texto: 'Disco ' + x.letra + ': ' + libre + ' GB libres de ' + total + ' GB (' + pct + '% libre).' });
    });
    return out;
  }
  if (check === 'colaImpresion') return solDiagImpresora(datos);
  if (check === 'metricas') return solDiagLenta(datos);
  if (check === 'red') return solDiagInternet(datos);
  if (check === 'inicio') return solDiagInicioLento(datos);
  return [{ nivel: 'bien', texto: 'Revisión terminada.' }];
}
// Resumen en una línea de una lectura en vivo (cuando el escritorio
// no trae su propio texto). Puro, sin DOM.
function solTextoVivo(check, datos) {
  datos = datos || {};
  if (check === 'metricas') {
    var partes = [];
    if (isFinite(Number(datos.cpuPct))) partes.push('CPU al ' + Math.round(Number(datos.cpuPct)) + '%');
    if (isFinite(Number(datos.ramPct))) partes.push('RAM al ' + Math.round(Number(datos.ramPct)) + '%');
    if (isFinite(Number(datos.discoLibreGB))) partes.push('disco libre ' + datos.discoLibreGB + ' GB');
    return partes.length ? 'Ahora mismo: ' + partes.join(', ') + '.' : 'No se pudo medir nada ahora mismo.';
  }
  if (check === 'procesosTop') {
    var procs = Array.isArray(datos.procesos) ? datos.procesos : [];
    if (!procs.length) return 'No hay procesos consumiendo CPU ahora mismo.';
    return 'El proceso que más CPU usa es ' + procs[0].nombre + ' (' + Math.round(Number(procs[0].cpuPct) || 0) + '%).';
  }
  if (check === 'procesoDetalle') {
    if (!datos.corriendo) return 'El proceso ' + (datos.nombre || '') + ' ya no está corriendo.';
    return (datos.nombre || 'El proceso') + ' sigue corriendo con ' + (Number(datos.memMB) || 0) + ' MB de memoria.';
  }
  if (check === 'servicios') {
    var servs = Array.isArray(datos.servicios) ? datos.servicios : [];
    var parados = servs.filter(function (s) { return /stopped/i.test(String(s.estado || '')); });
    if (!parados.length) return 'Todos los servicios clave están corriendo.';
    return 'Servicios detenidos: ' + parados.map(function (s) { return s.nombre; }).join(', ') + '.';
  }
  if (check === 'red') {
    var adaps = Array.isArray(datos.adaptadores) ? datos.adaptadores : [];
    var activos = adaps.filter(function (a) { return a && a.conectado; });
    if (!activos.length) return 'Sin adaptador de red conectado ahora mismo.';
    return 'Adaptador conectado: ' + activos.map(function (a) { return a.nombre; }).join(', ') + (datos.pingInternet === true ? ' Llega a internet.' : (datos.pingInternet === false ? ' No llega a internet.' : ''));
  }
  if (check === 'disco') {
    var discos = Array.isArray(datos.discos) ? datos.discos : [];
    if (!discos.length) return 'No se pudo leer el espacio en disco.';
    return discos.map(function (x) { return 'Disco ' + x.letra + ': ' + x.libreGB + ' GB libres'; }).join('; ') + '.';
  }
  if (check === 'eventosError') {
    var evs = Array.isArray(datos.eventos) ? datos.eventos : [];
    if (!evs.length) return 'Sin errores recientes en el registro del sistema.';
    return 'Errores recientes (' + evs.length + '): ' + evs.slice(0, 3).map(function (e) { return (e.fecha || '') + ' ' + (e.origen || ''); }).join('; ') + '.';
  }
  if (check === 'colaImpresion') return 'Cola de impresión: ' + (datos.colaCorriendo === false ? 'detenida' : 'corriendo') + (Number(datos.trabajosAtorados) > 0 ? ', ' + datos.trabajosAtorados + ' trabajo(s) atorado(s).' : '.');
  if (check === 'inicio') {
    var hab = (datos.inicio || []).filter(function (x) { return x && x.habilitado !== false; });
    return hab.length + ' programa(s) se inician con Windows.';
  }
  return 'Revisión terminada.';
}
// Prompt de la IA para decidir la siguiente revisión en vivo: trae el
// área, los hallazgos del diagnóstico y las lecturas en vivo que ya
// hay, más la lista fija de revisiones permitidas. La IA devuelve
// SOLO JSON: la siguiente revisión, o listo:true con su resumen.
function solPromptVivo() {
  var d = solEstado.ultimoDiag;
  var lecturas = (solEstado.vivo || []).map(function (l) { return '- ' + (SOL_LIVE[l.check] ? SOL_LIVE[l.check].descripcion : l.check) + ': ' + l.texto; }).join('\n');
  var lista = SOL_LIVE_IDS.map(function (id) { return '- ' + id + ': ' + SOL_LIVE[id].descripcion; }).join('\n');
  return 'Eres el asistente de soporte de una computadora con Windows. Estás revisando la PC EN VIVO, en este momento, y decides qué revisar después según lo que vas encontrando.\n' +
    'Problema: ' + solNombreArea(solEstado.area) + (solEstado.programa ? ' (' + solEstado.programa + ')' : '') + (solEstado.impresora ? ' (' + solEstado.impresora + ')' : '') + '\n' +
    'Hallazgos del diagnóstico inicial:\n' + (d && d.hallazgos ? d.hallazgos.map(function (h) { return '- ' + h.texto; }).join('\n') : '(sin diagnóstico)') + '\n' +
    'Lecturas en vivo que ya hiciste:\n' + (lecturas || '(ninguna todavía)') + '\n' +
    'Revisiones permitidas (SOLO estas, todas de solo lectura, nada se borra ni se cambia):\n' + lista + '\n' +
    'Reglas: nunca pidas ejecutar comandos, abrir una terminal ni revisar nada fuera de esta lista. Si ya tienes suficiente para resumir el problema y proponer el arreglo, responde listo:true. Si falta un dato que una de estas revisiones puede darte, pide esa revisión.\n' +
    'Responde SOLO con este JSON, sin más texto: {"check":"procesosTop","param":"","resumen":"","listo":false}. "check" es EXACTAMENTE uno de la lista o "" si ya terminaste. "param" solo se usa para procesoDetalle y debe ser el nombre de un proceso que ya apareció en las lecturas. "resumen" es un resumen corto en español del problema y qué hacer, solo cuando listo es true.';
}
function solParsearDecisionVivo(res) {
  try {
    var m = /\{[^}]*\}/.exec(res || '');
    if (!m) return null;
    var obj = JSON.parse(m[0]);
    if (obj.listo === true) return { listo: true, resumen: String(obj.resumen || '') };
    var check = String(obj.check || '');
    if (!check) return { listo: true, resumen: String(obj.resumen || '') };
    // La IA pidió algo fuera de la lista fija: se marca para que el
    // chat lo diga claro y ofrezca los pasos manuales (nunca se ejecuta).
    if (SOL_LIVE_IDS.indexOf(check) === -1) return { fueraDeLista: true, pedido: check };
    return { check: check, param: String(obj.param || ''), resumen: String(obj.resumen || '') };
  } catch (e) { return null; }
}
async function solConsultarIAVivo() {
  if ((!aiKey && !aiKeyDs) || aiBusy) return null;
  try {
    var res = await askAI(solPromptVivo());
    return solParsearDecisionVivo(res);
  } catch (e) { return null; }
}
// Decide la siguiente revisión: primero la IA (con las lecturas
// frescas), y si no hay clave, si está ocupada o si falla, el decisor
// por reglas. Devuelve null si ya no hay nada que revisar.
async function solDecidirSiguienteVivo() {
  var ia = await solConsultarIAVivo();
  if (ia) return ia;
  var d = solEstado.ultimoDiag || {};
  var m = solSiguienteRevisionVivo(solEstado.area, d.datos || {}, solEstado.vivo || []);
  if (!m) return null;
  return { check: m.check, param: m.param || '' };
}
// Mensaje de progreso del bucle en vivo: se muestra lo que se está
// revisando y se actualiza en el mismo mensaje con el resultado.
function solMostrarProgreso(texto) {
  solMensajes.push({ de: 'bot', texto: texto, progreso: true });
  solRender();
  return solMensajes.length - 1;
}
function solActualizarProgreso(idx, texto) {
  if (!solMensajes[idx]) return;
  solMensajes[idx].texto = texto;
  delete solMensajes[idx].progreso;
  solRender();
}
// Bucle de agente en vivo: decidir -> revisar -> leer el resultado ->
// seguir. Acotado: como máximo SOL_MAX_RONDAS_VIVO rondas y
// SOL_MAX_TIEMPO_VIVO_MS en total. Al final resume con los hallazgos
// frescos y ofrece los arreglos (que siguen pidiendo confirmación).
async function solBucleEnVivo(motivo) {
  if (solEstado.bucleVivo) return;
  if (!solEsRevisionEnVivo()) { solBot(solEsEscritorio() ? 'Esta versión de la app de escritorio no trae las revisiones en vivo: actualiza la app de escritorio para usarlas.' : solGuiaTelefono(solEstado.area || 'lenta')); return; }
  solEstado.bucleVivo = true;
  solBot('Voy a revisar en vivo qué está pasando…');
  var inicioMs = Date.now();
  var ronda = 0;
  var lecturas = 0;
  var rechazo = null;
  var resumenIA = '';
  try {
    while (ronda < SOL_MAX_RONDAS_VIVO && Date.now() - inicioMs < SOL_MAX_TIEMPO_VIVO_MS) {
      var dec = await solDecidirSiguienteVivo();
      if (!dec) break;
      if (dec.fueraDeLista) { rechazo = dec; break; }
      if (dec.listo || !dec.check) { if (dec.resumen) resumenIA = dec.resumen; break; }
      var param = solValidarParametroVivo(dec.check, dec.param, solEstado.vivo);
      if (param === null) { rechazo = { fueraDeLista: true, pedido: dec.check }; break; }
      ronda++;
      var etiqueta = SOL_LIVE[dec.check] ? SOL_LIVE[dec.check].etiqueta : dec.check;
      var idx = solMostrarProgreso('🔍 Revisando ' + etiqueta + '…');
      var r = null;
      try { r = await window.Desktop.revisarEnVivo(dec.check, { param: param, programa: solEstado.programa, impresora: solEstado.impresora }); } catch (e) { r = null; }
      if (!r || !r.ok) {
        solActualizarProgreso(idx, 'No pude revisar ' + etiqueta + ': ' + ((r && r.error) || 'inténtalo de nuevo.'));
        break;
      }
      var lectura = { check: dec.check, param: param, datos: r.datos || {}, texto: r.texto || solTextoVivo(dec.check, r.datos || {}) };
      solEstado.vivo.push(lectura);
      lecturas++;
      solActualizarProgreso(idx, '🔍 ' + lectura.texto);
      var d = solEstado.ultimoDiag;
      if (d) {
        d.datos = Object.assign({}, d.datos || {}, lectura.datos);
        var nuevos = solHallazgosVivo(dec.check, lectura.datos);
        nuevos.forEach(function (h) { if (!d.hallazgos.some(function (x) { return x.texto === h.texto; })) d.hallazgos.push(h); });
      }
    }
  } finally {
    solEstado.bucleVivo = false;
  }
  if (rechazo) {
    solBot('Eso no lo puedo revisar desde aquí: solo hago revisiones de solo lectura de esta lista: ' + SOL_LIVE_IDS.map(function (id) { return SOL_LIVE[id].descripcion; }).join(', ') + '. No ejecuto comandos ni abro una terminal. Si quieres revisarlo a mano, dime qué es y te digo los pasos.');
    return;
  }
  if (!lecturas && !resumenIA) return;
  var d2 = solEstado.ultimoDiag;
  if (!d2) return;
  var fixes = solArreglos(d2.area, d2.hallazgos || [], d2.datos || {}, solEstado.intentados);
  var nProb = d2.hallazgos.filter(function (h) { return h.nivel === 'problema'; }).length;
  var nAviso = d2.hallazgos.filter(function (h) { return h.nivel === 'aviso'; }).length;
  var resumen = 'Revisión en vivo terminada (' + lecturas + ' lectura(s) con valores actuales): ' + (nProb === 0 && nAviso === 0 ? 'todo se ve bien.' : (nProb ? 'hay ' + nProb + ' problema(s)' + (nAviso ? ' y ' + nAviso + ' aviso(s)' : '') + '.' : 'hay ' + nAviso + ' aviso(s).'));
  solBot((resumenIA || resumen) + (fixes.length ? '\nToca un arreglo para hacerlo (te pido confirmación antes):' : ''), fixes);
}
// Refresco a pedido: vuelve a diagnosticar con valores actuales y, si
// hace falta, sigue el bucle en vivo.
function solRefrescar() {
  if (solEstado.bucleVivo) { solBot('Ya estoy revisando, espera un momento…'); return; }
  if (!solEstado.ultimoDiag || !solEstado.area) { solBot('Cuéntame primero qué le pasa a la computadora y lo reviso.'); return; }
  if (!solEsEscritorio()) { solBot(solGuiaTelefono(solEstado.area)); return; }
  if (!solEsRevisionEnVivo()) { solBot('Esta versión de la app de escritorio no trae las revisiones en vivo: actualiza la app de escritorio para usarlas.'); return; }
  solBot('Revisando ahora mismo con los valores actuales…');
  solDiagnosticar(solEstado.area);
}
function solEjecutarArreglo(fix) {''')

# --- Resumen: lecturas en vivo + versión 2.5.26.
rep("""  if (solAplicados.length) txt += 'Arreglos hechos: ' + solAplicados.join(', ') + '.\\n';
  txt += 'Versión 2.5.26';""",
    """  if (solAplicados.length) txt += 'Arreglos hechos: ' + solAplicados.join(', ') + '.\\n';
  if (solEstado.vivo && solEstado.vivo.length) txt += 'Revisiones en vivo: ' + solEstado.vivo.map(function (l) { return l.texto; }).join(' ') + '\\n';
  txt += 'Versión 2.5.26';""")

# --- Listener del botón de refresco (tras el de Nueva conversación).
rep("""document.getElementById('btnSolNueva').addEventListener('click', function () {
  solMensajes = []; solAplicados = [];
  solEstado = { area: null, paso: 'inicio', programa: '', conexion: '', impresora: '', esperando: null, ultimoDiag: null, intentados: [], iaPendiente: null, vivo: [], bucleVivo: false };
  solAbrir();
});""",
    """document.getElementById('btnSolNueva').addEventListener('click', function () {
  solMensajes = []; solAplicados = [];
  solEstado = { area: null, paso: 'inicio', programa: '', conexion: '', impresora: '', esperando: null, ultimoDiag: null, intentados: [], iaPendiente: null, vivo: [], bucleVivo: false };
  solAbrir();
});
document.getElementById('btnSolRefrescar').addEventListener('click', function () { solRefrescar(); });""")

# --- Endurecer solArreglos: el detalle de un proceso trae `inicio`
# como texto (hora de arranque) y al fusionar datos en vivo pisaba el
# array `inicio` de programas de inicio (el campo se renombró a
# `iniciado` en detect.js, pero el arreglo ya no confía en el tipo).
rep("""    if (h.arreglo === 'desactivarInicio') {
      (datos.inicio || []).filter(function (x) { return x && x.habilitado !== false; }).slice(0, 5).forEach(function (x) { add('desactivarInicio', x.nombre, x.nombre); });""",
    """    if (h.arreglo === 'desactivarInicio') {
      (Array.isArray(datos.inicio) ? datos.inicio : []).filter(function (x) { return x && x.habilitado !== false; }).slice(0, 5).forEach(function (x) { add('desactivarInicio', x.nombre, x.nombre); });""")

open(P, 'w', encoding='utf-8').write(s)
open(G, 'w', encoding='utf-8').write(g)
print('OK parche web 2.5.26')
