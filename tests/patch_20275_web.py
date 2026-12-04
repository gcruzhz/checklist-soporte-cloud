# Parche web 2.5.25: chat "Solucionar problemas" MAS LISTO (275).
# - La IA lleva la conversacion: el prompt trae el HISTORIAL (ultimos
#   mensajes) + el estado (area, programa/impresora, ultimo diagnostico
#   con sus hallazgos reales, arreglos ya intentados) y devuelve una
#   decision estructurada (area + pregunta de aclaracion). Si no hay
#   clave, si la IA esta ocupada o si falla, el chat sigue con el
#   matcher ampliado. La IA nunca ejecuta arreglos.
# - Matcher tolerante a faltas de ortografia (Levenshtein) y a formas
#   variadas de decir lo mismo; nuevas intenciones: internet, sonido,
#   pantalla azul/reinicios, inicio lento, virus/malware, pantalla negra.
# - Escalera de soluciones: registro de arreglos ya intentados; "sigue
#   igual" ofrece el SIGUIENTE paso, nunca repite uno fallido; "ya
#   quedo" cierra la conversacion; "era la otra impresora/programa"
#   corrige la entidad y vuelve a diagnosticar.
# - Diagnosticos nuevos en lenguaje claro con datos reales de la PC
#   (solDiagInternet/Sonido/PantallaAzul/InicioLento/Virus/PantallaNegra)
#   y arreglos seguros nuevos con confirmacion (renovarIp, limpiarDns,
#   reiniciarAdaptador, reiniciarAudio, actualizarAntivirus,
#   activarProteccion, escaneoRapido). En telefono, guia manual.
# - Sugerencias rapidas: se mantienen las 3 y se agregan sin internet,
#   sin sonido y pantalla azul.
# - Version 2.5.25 (versionCode 79). firebase.js NO cambia.
# Uso: python3 patch_20275_web.py (corre desde tests/)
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


# --- Version 2.5.24 -> 2.5.25 (2 sitios visibles) y gradle 78 -> 79.
# 'Versión 2.5.24' x2 = login + resumen del chat (el resumen se
# reescribe luego en el bloque nuevo, ya con 2.5.25); Acerca lleva ':'.
rep('Versión 2.5.24', 'Versión 2.5.25', 2)
rep('Versión: 2.5.24', 'Versión: 2.5.25')
repg('versionCode 78', 'versionCode 79')
repg('versionName "2.5.24"', 'versionName "2.5.25"')

# --- Sugerencias rapidas: 3 nuevas (internet, sonido, pantalla azul).
rep('        <button class="chip" data-sol-sug="programa">📦 No abre un programa</button>\n',
    '        <button class="chip" data-sol-sug="programa">📦 No abre un programa</button>\n'
    '        <button class="chip" data-sol-sug="internet">🌐 Sin internet</button>\n'
    '        <button class="chip" data-sol-sug="sonido">🔇 Sin sonido</button>\n'
    '        <button class="chip" data-sol-sug="pantallaAzul">🔵 Pantalla azul</button>\n')

# --- Reemplazo del bloque del chat (274) por el nuevo (275): desde el
# comentario inicial hasta (sin incluir) el listener de btnSolVolver.
INI = s.index('// Solucionar problemas (274): chat de ayuda')
FIN = s.index("document.getElementById('btnSolVolver')", INI)
NUEVO = r'''// Solucionar problemas (275): chat de ayuda para la PC. El usuario
// escribe el problema con sus palabras y el chat entiende la intención,
// pregunta lo que falta, corre el diagnóstico en el escritorio y ofrece
// cada arreglo como botón dentro del chat. En el teléfono el chat guía
// con pasos manuales (no puede revisar ni arreglar la PC); en el
// escritorio corre diagnóstico y arreglos de verdad por window.Desktop.
// (275) La IA lleva la conversación cuando el mensaje no es claro: el
// prompt trae el HISTORIAL (últimos mensajes) y el estado actual
// (área, programa/impresora, último diagnóstico con sus hallazgos
// reales, arreglos ya intentados) y la IA devuelve una decisión
// estructurada (área + pregunta de aclaración). Si no hay clave, si la
// IA está ocupada o si falla, el chat sigue con el matcher ampliado
// (tolerante a faltas de ortografía). La IA nunca ejecuta arreglos:
// solo decide área/pregunta; los arreglos siguen pasando por los
// botones + confirmación. Los hallazgos que se muestran son siempre de
// ESTA computadora, no consejos genéricos.
// (275) Escalera de soluciones: se lleva registro de los arreglos ya
// intentados en esta conversación; si el usuario dice que sigue igual,
// se ofrece el SIGUIENTE paso, nunca se repite uno fallido; si dice
// que ya quedó, la conversación se cierra ("¡Qué bueno! ¿Algo más?").
// Correcciones ("era la otra impresora") actualizan la entidad y
// vuelven a diagnosticar. Nuevas intenciones: sin internet/Wi-Fi, sin
// sonido, pantalla azul o reinicios, inicio lento, posible
// virus/malware y pantalla negra, cada una con su diagnóstico (en
// escritorio donde sea posible) o guía manual (teléfono/Linux).
// Seguridad: TODOS los arreglos piden confirmación (modal showConfirm,
// nunca el diálogo nativo de confirmación); solo acciones seguras y reversibles; nunca
// se borran archivos del usuario (solo temporales de Windows y la
// papelera, con confirmación); lo que necesita administrador usa UAC
// (como el cambio de contraseña); si algo no se puede hacer desde la
// app, el chat lo dice con los pasos manuales. Nada de esto se guarda
// ni se manda a la nube: el chat vive solo en esta sesión.
function solNorm(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
// Distancia de Levenshtein (pura): para tolerar faltas de ortografía
// en las palabras clave ("imprezora", "lentaa", "interne").
function solDistancia(a, b) {
  a = String(a || ''); b = String(b || '');
  if (a === b) return 0;
  var prev = [], cur = [], i, j;
  for (j = 0; j <= b.length; j++) prev[j] = j;
  for (i = 1; i <= a.length; i++) {
    cur[0] = i;
    for (j = 1; j <= b.length; j++) {
      var costo = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + costo);
    }
    var tmp = prev; prev = cur; cur = tmp;
  }
  return prev[b.length];
}
function solTokens(t) { return solNorm(t).split(/[^a-z0-9]+/).filter(function (w) { return !!w; }); }
// ¿La palabra (o algo muy parecido) está en el texto? Palabras cortas
// (< 4 letras) solo exactas; las demás aceptan subcadena (plurales) o
// distancia de edición 1 (cortas) / 2 (largas).
function solPalabraCercana(t, palabra) {
  var p = solNorm(palabra);
  if (!p) return false;
  var toks = solTokens(t);
  if (p.length < 4) return toks.indexOf(p) !== -1;
  for (var i = 0; i < toks.length; i++) {
    var w = toks[i];
    if (w.length < 4) continue;
    if (w === p || w.indexOf(p) !== -1 || p.indexOf(w) !== -1) return true;
    if (solDistancia(w, p) <= (p.length >= 6 ? 2 : 1)) return true;
  }
  return false;
}
// ¿Alguna frase de la lista está en el texto? Cada palabra de la frase
// debe aparecer (con tolerancia a errores de ortografía).
function solTiene(t, frases) {
  for (var i = 0; i < frases.length; i++) {
    var palabras = solNorm(frases[i]).split(/\s+/).filter(function (w) { return !!w; });
    var todas = true;
    for (var j = 0; j < palabras.length; j++) { if (!solPalabraCercana(t, palabras[j])) { todas = false; break; } }
    if (todas) return true;
  }
  return false;
}
var SOL_PROGRAMAS_CONOCIDOS = [
  ['word', 'Microsoft Word'], ['excel', 'Microsoft Excel'],
  ['powerpoint', 'PowerPoint'], ['power point', 'PowerPoint'],
  ['outlook', 'Outlook'], ['teams', 'Microsoft Teams'],
  ['chrome', 'Google Chrome'], ['firefox', 'Firefox'],
  ['edge', 'Microsoft Edge'], ['onedrive', 'OneDrive'],
  ['anydesk', 'AnyDesk'], ['winrar', 'WinRAR'],
  ['acrobat', 'Adobe Acrobat'], ['adobe', 'Adobe Acrobat'],
  ['alfaweb', 'Alfaweb'], ['alfalab', 'Alfaweb'],
  ['lapi fox', 'Lapi Fox'], ['invgate', 'Invgate'],
  ['whatsapp', 'WhatsApp'], ['zoom', 'Zoom'],
  ['sap', 'SAP'], ['autocad', 'AutoCAD'],
];
// Palabras que no son programas aunque vengan tras "no funciona": si
// el usuario dice "no funciona el wifi", es internet, no un programa.
var SOL_NO_PROGRAMAS = ['wifi', 'internet', 'sonido', 'audio', 'pantalla', 'impresora', 'computadora', 'pc', 'windows', 'equipo', 'teclado', 'mouse', 'raton', 'bocina', 'bocinas'];
function solExtraerPrograma(texto) {
  var t = solNorm(texto);
  for (var i = 0; i < SOL_PROGRAMAS_CONOCIDOS.length; i++) {
    if (t.indexOf(SOL_PROGRAMAS_CONOCIDOS[i][0]) !== -1) return SOL_PROGRAMAS_CONOCIDOS[i][1];
  }
  var m = /no (?:abre|se abre|inicia|arranca|funciona)\s+(?:el\s+|la\s+)?([a-z0-9][a-z0-9 .]{1,28})/.exec(t);
  if (m) {
    var nombre = m[1].replace(/\s+$/, '').replace(/^(el|la|un|una)\s+/, '');
    if (/^(programa|aplicacion|app|software)$/.test(nombre)) return '';
    if (SOL_NO_PROGRAMAS.indexOf(nombre) !== -1) return '';
    if (nombre) return nombre.charAt(0).toUpperCase() + nombre.slice(1);
  }
  return '';
}
// Intención por palabras clave (con tolerancia a errores de
// ortografía). Devuelve { area, programa, conexion, impresora } con
// area 'lenta' | 'impresora' | 'programa' | 'internet' | 'sonido' |
// 'pantallaAzul' | 'inicioLento' | 'virus' | 'pantallaNegra' | null.
function solClasificar(texto) {
  var t = solNorm(texto);
  if (solTiene(t, ['impresora', 'imprim', 'no sale la hoja', 'atasc'])) {
    var conexion = solTiene(t, ['red', 'wifi', 'inalambr', 'ethernet']) ? 'red' : (solTiene(t, ['usb', 'cable']) ? 'usb' : '');
    var nom = '';
    var mn = /impresora\s+(hp|epson|canon|brother|kyocera|lexmark|xerox|samsung)([ a-z0-9-]*)/.exec(t);
    if (mn) nom = (mn[1] + (mn[2] || '')).trim();
    return { area: 'impresora', conexion: conexion, impresora: nom };
  }
  var prog = solExtraerPrograma(texto);
  if (solTiene(t, ['no abre', 'no se abre', 'no inicia', 'no arranca', 'no funciona', 'no quiere abrir', 'se cierra']) && (prog || solTiene(t, ['programa', 'aplicacion', 'app']))) {
    return { area: 'programa', programa: prog };
  }
  if (solTiene(t, ['sin internet', 'no hay internet', 'no tengo internet', 'sin wifi', 'no hay wifi', 'wifi', 'internet', 'sin conexion', 'no se conecta', 'no carga la pagina', 'se va el internet', 'se desconecta'])) {
    return { area: 'internet' };
  }
  if (solTiene(t, ['sin sonido', 'sin audio', 'no se escucha', 'no se oye', 'no suena', 'no hay audio', 'no hay sonido', 'bocinas', 'auriculares', 'audifonos'])) {
    return { area: 'sonido' };
  }
  if (solTiene(t, ['pantalla azul', 'blue screen', 'bsod', 'se reinicia solo', 'se reinicia sola', 'se reinicia a cada rato', 'reinicios'])) {
    return { area: 'pantallaAzul' };
  }
  if (solTiene(t, ['pantalla negra', 'pantalla en negro', 'no se ve nada', 'se puso negra la pantalla'])) {
    return { area: 'pantallaNegra' };
  }
  if (solTiene(t, ['virus', 'malware', 'troyano', 'hackear', 'sospechoso', 'anuncios raros', 'ventanas emergentes', 'popups', 'se abren ventanas'])) {
    return { area: 'virus' };
  }
  if (solTiene(t, ['inicio lento', 'arranque lento', 'tarda en encender', 'tarda en prender', 'enciende lento', 'prende lento', 'arranca muy lento', 'inicio muy lento', 'tarda en iniciar'])) {
    return { area: 'inicioLento' };
  }
  if (solTiene(t, ['lent', 'tarda', 'pesad', 'se traba', 'se congela', 'despacio', 'arranca lento', 'muy lento', 'demora'])) {
    return { area: 'lenta' };
  }
  if (solTiene(t, ['no abre', 'no se abre'])) return { area: 'programa', programa: '' };
  return { area: null };
}
// Diagnóstico en lenguaje claro (puro, sin DOM): cada hallazgo es
// { nivel: 'bien'|'aviso'|'problema', texto, arreglo?, param?, manual? }.
function solDiagLenta(d) {
  d = d || {};
  var out = [];
  var cpu = Number(d.cpuPct), ram = Number(d.ramPct);
  var libre = Number(d.discoLibreGB), total = Number(d.discoTotalGB);
  var temp = Number(d.tempMB);
  var inicio = Array.isArray(d.inicio) ? d.inicio : [];
  var hab = inicio.filter(function (x) { return x && x.habilitado !== false; });
  if (isFinite(cpu)) out.push({ nivel: cpu >= 85 ? 'problema' : (cpu >= 60 ? 'aviso' : 'bien'), texto: 'CPU al ' + Math.round(cpu) + '% en este momento.' });
  if (isFinite(ram)) out.push({ nivel: ram >= 85 ? 'problema' : (ram >= 70 ? 'aviso' : 'bien'), texto: 'Memoria RAM al ' + Math.round(ram) + '% en uso.' });
  if (isFinite(libre) && isFinite(total) && total > 0) {
    var pct = Math.round(libre / total * 100);
    out.push({ nivel: (libre < 10 || pct < 10) ? 'problema' : (pct < 20 ? 'aviso' : 'bien'), texto: 'Espacio libre en disco: ' + libre + ' GB de ' + total + ' GB (' + pct + '% libre).' });
  }
  if (isFinite(temp) && temp > 0) out.push({ nivel: temp >= 500 ? 'aviso' : 'bien', texto: 'Archivos temporales: ' + (temp >= 1024 ? (temp / 1024).toFixed(1) + ' GB' : Math.round(temp) + ' MB') + '.', arreglo: temp >= 100 ? 'limpiarTemp' : null });
  if (inicio.length) out.push({ nivel: hab.length > 5 ? 'aviso' : 'bien', texto: hab.length + ' programa(s) se inician con Windows' + (hab.length ? ': ' + hab.slice(0, 5).map(function (x) { return x.nombre; }).join(', ') + (hab.length > 5 ? '…' : '') : '') + '.', arreglo: hab.length > 0 ? 'desactivarInicio' : null });
  if (!out.length) out.push({ nivel: 'bien', texto: 'No se pudo medir nada en esta revisión.' });
  return out;
}
function solDiagImpresora(d) {
  d = d || {};
  var out = [];
  var impresoras = Array.isArray(d.impresoras) ? d.impresoras : [];
  if (d.colaCorriendo === false) out.push({ nivel: 'problema', texto: 'El servicio de cola de impresión está detenido.', arreglo: 'reiniciarCola' });
  else if (d.colaCorriendo === true) out.push({ nivel: 'bien', texto: 'El servicio de cola de impresión está corriendo.' });
  if (!impresoras.length) out.push({ nivel: 'problema', texto: 'No hay ninguna impresora instalada en esta PC.', manual: 'Para instalarla: Configuración → Bluetooth y dispositivos → Impresoras y escáneres → Agregar dispositivo.' });
  else {
    var pred = impresoras.filter(function (p) { return p.predeterminada; })[0];
    if (!pred) out.push({ nivel: 'aviso', texto: 'No hay impresora predeterminada.', arreglo: 'ponerPredeterminada', param: impresoras[0].nombre });
    else out.push({ nivel: 'bien', texto: 'Impresora predeterminada: ' + pred.nombre + '.' });
    impresoras.forEach(function (p) {
      var est = solNorm(p.estado || '');
      if (/sin conexion|offline|error|atasc|pausa/.test(est)) out.push({ nivel: 'problema', texto: 'La impresora ' + p.nombre + ' está ' + (p.estado || 'con un problema') + '.', arreglo: 'reiniciarCola' });
    });
  }
  if (Number(d.trabajosAtorados) > 0) out.push({ nivel: 'problema', texto: 'Hay ' + d.trabajosAtorados + ' trabajo(s) atorado(s) en la cola.', arreglo: 'limpiarTrabajos' });
  if (!out.length) out.push({ nivel: 'bien', texto: 'No se pudo revisar la impresora.' });
  return out;
}
function solDiagPrograma(d) {
  d = d || {};
  var out = [];
  var nombre = d.nombre || 'El programa';
  if (d.instalado === false) {
    out.push({ nivel: 'problema', texto: nombre + ' no aparece instalado en esta PC.', manual: 'Reinstálalo desde su instalador oficial o desde la Tienda de Microsoft; si es de la empresa, pide el instalador a Sistemas.' });
    return out;
  }
  if (d.instalado === true) out.push({ nivel: 'bien', texto: nombre + ' sí está instalado' + (d.ruta ? ' (' + d.ruta + ')' : '') + '.' });
  if (d.procesoAtorado) out.push({ nivel: 'problema', texto: 'Hay un proceso atorado de ' + nombre + ' (' + (d.procesoNombre || 'proceso') + ') que impide abrirlo.', arreglo: 'cerrarProceso', param: d.procesoNombre || d.nombre });
  if (d.accesoDirectoExiste && d.accesoDirectoDestinoExiste === false) out.push({ nivel: 'problema', texto: 'El acceso directo de ' + nombre + ' apunta a un archivo que ya no existe.', manual: 'Borra el acceso directo del Escritorio y crea uno nuevo desde la carpeta de instalación, o reinstala el programa.' });
  if (d.existeRuta === true) out.push({ nivel: 'bien', texto: 'La carpeta de instalación existe.', arreglo: 'abrirUbicacion', param: d.ruta });
  if (d.existeRuta === false) out.push({ nivel: 'problema', texto: 'La carpeta de instalación no existe (' + (d.ruta || 'sin ruta') + ').', manual: 'El programa se desinstaló o se movió: reinstálalo desde su instalador oficial.' });
  if (!out.length) out.push({ nivel: 'bien', texto: 'No se pudo revisar ' + nombre + '.' });
  return out;
}
// (275) Sin internet: adaptadores, IP, puerta de enlace, ping al
// router y a internet, DNS. datos: { adaptadores: [{ nombre, estado,
// conectado, ip }], puertaEnlace, pingPuerta, pingInternet, dnsOk }.
function solDiagInternet(d) {
  d = d || {};
  var out = [];
  var adaps = Array.isArray(d.adaptadores) ? d.adaptadores : [];
  var activos = adaps.filter(function (a) { return a && (a.conectado === true || /up|conectado/i.test(String(a.estado || ''))); });
  if (!adaps.length) out.push({ nivel: 'problema', texto: 'No se detectó ningún adaptador de red en esta PC.', manual: 'Revisa que el cable de red esté bien conectado o que el Wi-Fi esté encendido (tecla de función del Wi-Fi o Configuración → Red e Internet).' });
  else if (!activos.length) out.push({ nivel: 'problema', texto: 'El adaptador de red está desconectado: ' + adaps.map(function (a) { return a.nombre; }).join(', ') + '.', arreglo: 'reiniciarAdaptador', param: adaps[0].nombre });
  else out.push({ nivel: 'bien', texto: 'Adaptador conectado: ' + activos.map(function (a) { return a.nombre; }).join(', ') + '.' });
  if (activos.length && activos.filter(function (a) { return !a.ip; }).length === activos.length) out.push({ nivel: 'problema', texto: 'El adaptador está conectado pero no tiene dirección IP.', arreglo: 'renovarIp' });
  if (d.puertaEnlace) out.push({ nivel: 'bien', texto: 'Puerta de enlace: ' + d.puertaEnlace + '.' });
  if (d.pingPuerta === false) out.push({ nivel: 'problema', texto: 'La PC no llega a su puerta de enlace (' + (d.puertaEnlace || 'router') + '): el problema puede ser el módem o el cable.', manual: 'Apaga el módem/router 30 segundos, vuelve a encenderlo y espera 2 minutos. Si sigue igual, revisa el cable de red.' });
  else if (d.pingPuerta === true) out.push({ nivel: 'bien', texto: 'La PC sí llega a su puerta de enlace.' });
  if (d.pingInternet === false) out.push({ nivel: 'problema', texto: 'La PC llega al router pero no a internet: puede ser la conexión del proveedor.', manual: 'Reinicia el módem/router. Si sigue sin internet, reporta la falla a tu proveedor de internet.' });
  else if (d.pingInternet === true) out.push({ nivel: 'bien', texto: 'La PC sí llega a internet.' });
  if (d.dnsOk === false) out.push({ nivel: 'problema', texto: 'El DNS no resuelve: las páginas no cargan aunque haya internet.', arreglo: 'limpiarDns' });
  if (!out.length) out.push({ nivel: 'bien', texto: 'No se pudo revisar la red.' });
  return out;
}
// (275) Sin sonido: dispositivos de audio, servicio de audio,
// silencio y volumen. datos: { dispositivos: [{ nombre, estado,
// predeterminado }], servicioAudio, silenciado, volumen }.
function solDiagSonido(d) {
  d = d || {};
  var out = [];
  var disps = Array.isArray(d.dispositivos) ? d.dispositivos : [];
  if (!disps.length) out.push({ nivel: 'problema', texto: 'No se detectó ningún dispositivo de audio en esta PC.', manual: 'Revisa que las bocinas o audífonos estén bien conectados y encendidos; si es una laptop, revisa que el controlador de audio esté instalado (Administrador de dispositivos → Controladoras de sonido).' });
  else {
    var malos = disps.filter(function (x) { return /deshabilitado|disabled|error/i.test(String(x.estado || '')); });
    disps.forEach(function (x) { out.push({ nivel: /deshabilitado|disabled|error/i.test(String(x.estado || '')) ? 'problema' : 'bien', texto: 'Dispositivo de audio: ' + x.nombre + (x.predeterminado ? ' (predeterminado)' : '') + ' — ' + (x.estado || 'sin estado') + '.' }); });
    if (malos.length && malos.length === disps.length) out.push({ nivel: 'problema', texto: 'Todos los dispositivos de audio están deshabilitados o con error.', manual: 'Clic derecho en el icono de sonido → Sonidos → Reproducción → clic derecho en el dispositivo → Habilitar, y ponlo como predeterminado.' });
  }
  if (d.servicioAudio === 'Stopped' || d.servicioAudio === false) out.push({ nivel: 'problema', texto: 'El servicio de audio de Windows está detenido.', arreglo: 'reiniciarAudio' });
  else if (d.servicioAudio) out.push({ nivel: 'bien', texto: 'El servicio de audio está corriendo.' });
  if (d.silenciado === true) out.push({ nivel: 'aviso', texto: 'El sonido está en silencio (mute).', manual: 'Quita el silencio con el icono de la bocina en la barra de tareas o con la tecla de silencio del teclado.' });
  if (isFinite(Number(d.volumen)) && Number(d.volumen) === 0) out.push({ nivel: 'aviso', texto: 'El volumen está en 0.', manual: 'Sube el volumen con el icono de la bocina en la barra de tareas.' });
  if (!out.length) out.push({ nivel: 'bien', texto: 'No se pudo revisar el audio.' });
  return out;
}
// (275) Pantalla azul / reinicios: últimos eventos de pantalla azul y
// minidumps. No hay arreglo automático seguro: se da el código y los
// pasos manuales. datos: { eventos: [{ fecha, codigo }], minidumps }.
function solDiagPantallaAzul(d) {
  d = d || {};
  var out = [];
  var evs = Array.isArray(d.eventos) ? d.eventos : [];
  if (!evs.length) out.push({ nivel: 'bien', texto: 'No hay registros recientes de pantalla azul en esta PC.' });
  else {
    evs.slice(0, 5).forEach(function (e) { out.push({ nivel: 'problema', texto: 'Pantalla azul el ' + (e.fecha || 'fecha desconocida') + (e.codigo ? ' — código ' + e.codigo : '') + '.' }); });
    if (Number(d.minidumps) > 0) out.push({ nivel: 'aviso', texto: 'Hay ' + d.minidumps + ' minidump(s) guardados (C:\\Windows\\Minidump) con el detalle del fallo.' });
  }
  out.push({ nivel: 'aviso', texto: 'La pantalla azul casi siempre es un controlador o la memoria RAM.', manual: 'Anota el código de arriba. Actualiza los controladores (Administrador de dispositivos) y Windows Update; si se repite, prueba la memoria con mdsched.exe (tecla Windows + R, escribe mdsched.exe). Si el código se repite, compártelo a Sistemas.' });
  return out;
}
// (275) Inicio lento: tiempo de arranque y programas de inicio.
// datos: { arranqueSeg, inicio: [{ nombre, habilitado }] }.
function solDiagInicioLento(d) {
  d = d || {};
  var out = [];
  var seg = Number(d.arranqueSeg);
  if (isFinite(seg) && seg > 0) out.push({ nivel: seg > 120 ? 'problema' : (seg > 60 ? 'aviso' : 'bien'), texto: 'La PC tarda ' + (seg >= 60 ? Math.floor(seg / 60) + ' min ' + (seg % 60) + ' s' : seg + ' s') + ' en arrancar.' });
  var inicio = Array.isArray(d.inicio) ? d.inicio : [];
  var hab = inicio.filter(function (x) { return x && x.habilitado !== false; });
  if (inicio.length) out.push({ nivel: hab.length > 5 ? 'aviso' : 'bien', texto: hab.length + ' programa(s) se inician con Windows' + (hab.length ? ': ' + hab.slice(0, 5).map(function (x) { return x.nombre; }).join(', ') + (hab.length > 5 ? '…' : '') : '') + '.', arreglo: hab.length > 0 ? 'desactivarInicio' : null });
  if (!out.length) out.push({ nivel: 'bien', texto: 'No se pudo medir el arranque.' });
  return out;
}
// (275) Posible virus: antivirus instalado, activo, protección en
// tiempo real y definiciones. datos: { antivirus: { nombre, activo,
// proteccionTiempoReal, definicionesViejas } }.
function solDiagVirus(d) {
  d = d || {};
  var out = [];
  var av = d.antivirus || null;
  if (!av) out.push({ nivel: 'problema', texto: 'No se detectó ningún antivirus en esta PC.', manual: 'Activa Windows Defender: Configuración → Privacidad y seguridad → Seguridad de Windows → Protección contra virus y amenazas. Si la empresa usa otro antivirus, pide que lo instalen en Sistemas.' });
  else {
    out.push({ nivel: av.activo === false ? 'problema' : 'bien', texto: 'Antivirus: ' + (av.nombre || 'sin nombre') + (av.activo === false ? ' (desactivado)' : ' (activo)') + '.' });
    if (av.proteccionTiempoReal === false) out.push({ nivel: 'problema', texto: 'La protección en tiempo real está apagada.', arreglo: 'activarProteccion' });
    if (av.definicionesViejas === true) out.push({ nivel: 'aviso', texto: 'Las definiciones del antivirus están desactualizadas.', arreglo: 'actualizarAntivirus' });
    if (av.activo !== false) out.push({ nivel: 'bien', texto: 'Si sospechas un virus, haz un escaneo rápido ahora.', arreglo: 'escaneoRapido' });
  }
  if (!out.length) out.push({ nivel: 'bien', texto: 'No se pudo revisar el antivirus.' });
  return out;
}
// (275) Pantalla negra: tarjeta de video y monitores detectados. Sin
// arreglo automático: pasos manuales guiados. datos: { video:
// [{ nombre, estado }], monitores }.
function solDiagPantallaNegra(d) {
  d = d || {};
  var out = [];
  var video = Array.isArray(d.video) ? d.video : [];
  if (!video.length) out.push({ nivel: 'problema', texto: 'No se detectó tarjeta de video en esta PC.', manual: 'Apaga la PC, revisa que el monitor esté bien conectado y encendido, y vuelve a encenderla. Si es de escritorio, prueba otro cable o puerto de video.' });
  else {
    video.forEach(function (v) { out.push({ nivel: /error|deshabilitado|disabled/i.test(String(v.estado || '')) ? 'problema' : 'bien', texto: 'Tarjeta de video: ' + v.nombre + ' — ' + (v.estado || 'sin estado') + '.' }); });
  }
  if (Number(d.monitores) === 0) out.push({ nivel: 'problema', texto: 'Windows no detecta ningún monitor conectado.', manual: 'Revisa el cable del monitor y que esté en la entrada correcta (HDMI/DisplayPort/VGA). Prueba con otro cable o monitor si puedes.' });
  out.push({ nivel: 'aviso', texto: 'Si la pantalla se quedó en negro con la PC encendida:', manual: 'Pulsa Windows + Ctrl + Mayús + B para reiniciar el controlador de video. Si no vuelve, apaga la PC con el botón 5 segundos, revisa el cable del monitor y vuelve a encenderla.' });
  return out;
}
function solDiagPorArea(area, datos) {
  if (area === 'lenta') return solDiagLenta(datos);
  if (area === 'impresora') return solDiagImpresora(datos);
  if (area === 'programa') return solDiagPrograma(datos);
  if (area === 'internet') return solDiagInternet(datos);
  if (area === 'sonido') return solDiagSonido(datos);
  if (area === 'pantallaAzul') return solDiagPantallaAzul(datos);
  if (area === 'inicioLento') return solDiagInicioLento(datos);
  if (area === 'virus') return solDiagVirus(datos);
  if (area === 'pantallaNegra') return solDiagPantallaNegra(datos);
  return [{ nivel: 'bien', texto: 'No se pudo revisar esta área.' }];
}
// Arreglos: id -> etiqueta y mensaje de confirmación. TODOS piden
// confirmación antes de ejecutarse (solFixRequiereConfirmacion).
var SOL_FIXES = {
  limpiarTemp: { etiqueta: '🧹 Limpiar archivos temporales', confirm: 'Voy a borrar SOLO los archivos temporales de Windows (carpeta Temp). No se borra ningún archivo tuyo. ¿Lo hago?' },
  desactivarInicio: { etiqueta: 'Desactivar inicio: ', confirm: 'Voy a desactivar el inicio automático de este programa. Se puede volver a activar cuando quieras. ¿Lo hago?' },
  vaciarPapelera: { etiqueta: '🗑️ Vaciar la papelera de reciclaje', confirm: 'Voy a vaciar la papelera de reciclaje. Lo que está ahí se borra para siempre. ¿Lo hago?' },
  reiniciarCola: { etiqueta: '🔄 Reiniciar la cola de impresión', confirm: 'Voy a reiniciar el servicio de cola de impresión. Puede pedir permiso de administrador. ¿Lo hago?' },
  ponerPredeterminada: { etiqueta: '⭐ Poner como predeterminada: ', confirm: 'Voy a poner esta impresora como predeterminada. ¿Lo hago?' },
  limpiarTrabajos: { etiqueta: '🧹 Limpiar trabajos atorados', confirm: 'Voy a borrar los trabajos atorados de la cola de impresión. Puede pedir permiso de administrador. ¿Lo hago?' },
  paginaPrueba: { etiqueta: '🧪 Imprimir página de prueba', confirm: 'Voy a mandar una página de prueba a la impresora. ¿Lo hago?' },
  cerrarProceso: { etiqueta: '✖️ Cerrar el proceso atorado', confirm: 'Voy a cerrar el proceso atorado. Si tenías el programa abierto con trabajo sin guardar, se pierde. ¿Lo hago?' },
  abrirUbicacion: { etiqueta: '📂 Abrir la ubicación de instalación', confirm: 'Voy a abrir la carpeta donde está instalado el programa. ¿La abro?' },
  guiaReparacion: { etiqueta: '🛠️ Cómo reparar el programa', manual: true },
  renovarIp: { etiqueta: '🌐 Renovar la dirección IP', confirm: 'Voy a soltar y renovar la dirección IP de esta PC. Es seguro y reversible: solo vuelve a pedir una dirección a la red. ¿Lo hago?' },
  limpiarDns: { etiqueta: '🧹 Limpiar la caché de DNS', confirm: 'Voy a limpiar la caché de DNS. Es seguro y no borra nada tuyo. ¿Lo hago?' },
  reiniciarAdaptador: { etiqueta: '🔌 Reiniciar el adaptador de red', confirm: 'Voy a apagar y volver a encender el adaptador de red. Te desconectas de internet unos segundos y puede pedir permiso de administrador. ¿Lo hago?' },
  reiniciarAudio: { etiqueta: '🔊 Reiniciar el servicio de audio', confirm: 'Voy a reiniciar el servicio de audio de Windows. El sonido se corta unos segundos y puede pedir permiso de administrador. ¿Lo hago?' },
  actualizarAntivirus: { etiqueta: '🛡️ Actualizar las definiciones del antivirus', confirm: 'Voy a actualizar las definiciones de Windows Defender. Puede pedir permiso de administrador. ¿Lo hago?' },
  activarProteccion: { etiqueta: '🛡️ Activar la protección en tiempo real', confirm: 'Voy a activar la protección en tiempo real de Windows Defender. Puede pedir permiso de administrador. ¿Lo hago?' },
  escaneoRapido: { etiqueta: '🔍 Escaneo rápido de virus', confirm: 'Voy a iniciar un escaneo rápido con Windows Defender. Tarda varios minutos y puedes seguir usando la PC. ¿Lo hago?' },
};
function solFixRequiereConfirmacion(id) { return !!SOL_FIXES[id]; }
// intentados: claves 'id|param' de arreglos ya intentados en esta
// conversación (la escalera nunca los vuelve a ofrecer).
function solArreglos(area, hallazgos, datos, intentados) {
  datos = datos || {};
  intentados = intentados || [];
  var fixes = [], vistos = {};
  var add = function (id, param, etiquetaExtra) {
    var key = id + '|' + (param || '');
    if (vistos[key] || intentados.indexOf(key) !== -1) return; vistos[key] = true;
    var def = SOL_FIXES[id]; if (!def) return;
    fixes.push({ id: id, area: area, param: param || '', etiqueta: def.etiqueta + (etiquetaExtra || '') });
  };
  (hallazgos || []).forEach(function (h) {
    if (!h.arreglo) return;
    if (h.arreglo === 'desactivarInicio') {
      (datos.inicio || []).filter(function (x) { return x && x.habilitado !== false; }).slice(0, 5).forEach(function (x) { add('desactivarInicio', x.nombre, x.nombre); });
    } else if (h.arreglo === 'ponerPredeterminada') add('ponerPredeterminada', h.param || '', h.param || '');
    else add(h.arreglo, h.param || '');
  });
  if (area === 'lenta') add('vaciarPapelera');
  if (area === 'impresora' && (datos.impresoras || []).length) add('paginaPrueba', (datos.impresoras.filter(function (p) { return p.predeterminada; })[0] || datos.impresoras[0]).nombre);
  if (area === 'programa') add('guiaReparacion');
  return fixes;
}
function solNombreArea(area) {
  var nombres = { lenta: 'PC lenta', impresora: 'Impresora no funciona', programa: 'Programa no abre', internet: 'Sin internet', sonido: 'Sin sonido', pantallaAzul: 'Pantalla azul / reinicios', inicioLento: 'Inicio lento', virus: 'Posible virus', pantallaNegra: 'Pantalla negra' };
  return nombres[area] || area || 'Problema';
}
function solTituloDiag(area) {
  if (area === 'lenta') return 'Revisión de PC lenta terminada:';
  if (area === 'impresora') return 'Revisión de la impresora terminada:';
  if (area === 'programa') return 'Revisión del programa terminada:';
  return 'Revisión de ' + solNombreArea(area) + ' terminada:';
}
function solHallazgosTexto(area, hallazgos) {
  var icon = { bien: '✅', aviso: '⚠️', problema: '❌' };
  var nProb = hallazgos.filter(function (h) { return h.nivel === 'problema'; }).length;
  var nAviso = hallazgos.filter(function (h) { return h.nivel === 'aviso'; }).length;
  var titulo = solTituloDiag(area);
  var resumen = nProb === 0 && nAviso === 0 ? 'Todo se ve bien.' : (nProb ? 'Encontré ' + nProb + ' problema(s)' + (nAviso ? ' y ' + nAviso + ' aviso(s)' : '') + '.' : 'Encontré ' + nAviso + ' aviso(s).');
  return titulo + '\n' + hallazgos.map(function (h) { return (icon[h.nivel] || '•') + ' ' + h.texto + (h.manual ? '\n   👉 ' + h.manual : ''); }).join('\n') + '\n' + resumen;
}
function solGuiaTelefono(area) {
  if (area === 'lenta') return 'En el teléfono no puedo revisar esta PC, pero puedes hacer esto ahora:\n1. Cierra los programas que no uses.\n2. Reinicia la computadora.\n3. Libera espacio: Configuración → Sistema → Almacenamiento → Archivos temporales → Quitar archivos.\n4. Revisa qué se inicia con Windows: Ctrl + Mayús + Esc → Inicio → desactiva lo que no necesites.\nEn la app de escritorio de la PC yo mismo reviso el CPU, la memoria, el disco y los temporales, y te ofrezco limpiarlo con un botón.';
  if (area === 'impresora') return 'En el teléfono no puedo revisar la impresora, pero prueba esto:\n1. Revisa que la impresora esté encendida y conectada (cable USB o Wi-Fi).\n2. Apágala, espera 10 segundos y vuelve a encenderla.\n3. En la PC: Configuración → Bluetooth y dispositivos → Impresoras → abre la cola y cancela los trabajos atorados.\n4. Si sigue sin imprimir, reinicia la PC.\nEn la app de escritorio de la PC yo reviso la cola, la impresora predeterminada y los trabajos atorados, y te ofrezco reiniciar la cola con un botón.';
  if (area === 'internet') return 'En el teléfono no puedo revisar la red, pero prueba esto:\n1. Revisa que el Wi-Fi esté encendido y conectado a tu red.\n2. Apaga el módem/router 30 segundos, vuelve a encenderlo y espera 2 minutos.\n3. En la PC: Configuración → Red e Internet → Solucionar problemas.\n4. Si solo una página no carga, prueba otra página y otro navegador.\nEn la app de escritorio de la PC yo reviso los adaptadores, la puerta de enlace y si llega a internet, y te ofrezco renovar la IP o limpiar el DNS con un botón.';
  if (area === 'sonido') return 'En el teléfono no puedo revisar el audio, pero prueba esto:\n1. Revisa que las bocinas o audífonos estén conectados y encendidos.\n2. Sube el volumen y quita el silencio (icono de la bocina en la barra de tareas).\n3. Clic derecho en la bocina → Sonidos → Reproducción → pon tu dispositivo como predeterminado.\n4. Reinicia la PC.\nEn la app de escritorio de la PC yo reviso los dispositivos de audio y el servicio de audio, y te ofrezco reiniciarlo con un botón.';
  if (area === 'pantallaAzul') return 'En el teléfono no puedo revisar la PC, pero prueba esto:\n1. Anota el código que sale en la pantalla azul (por ejemplo 0x0000001a).\n2. Reinicia la PC y actualiza Windows (Configuración → Windows Update).\n3. Actualiza los controladores en el Administrador de dispositivos.\n4. Si se repite, prueba la memoria: tecla Windows + R, escribe mdsched.exe y Enter.\nEn la app de escritorio de la PC yo leo los últimos registros de pantalla azul y te digo el código y la fecha.';
  if (area === 'inicioLento') return 'En el teléfono no puedo revisar esta PC, pero puedes hacer esto ahora:\n1. Reinicia la computadora.\n2. Desactiva programas de inicio: Ctrl + Mayús + Esc → Inicio → desactiva lo que no necesites al arrancar.\n3. Libera espacio en disco: Configuración → Sistema → Almacenamiento → Archivos temporales → Quitar archivos.\nEn la app de escritorio de la PC yo mido cuánto tarda en arrancar y qué se inicia con Windows.';
  if (area === 'virus') return 'En el teléfono no puedo revisar el antivirus, pero haz esto:\n1. No abras archivos sospechosos ni enlaces raros.\n2. Abre Seguridad de Windows → Protección contra virus y amenazas → Examen rápido.\n3. Si el examen encuentra algo, sigue lo que te diga y reinicia la PC.\n4. Si sospechas que te hackearon, cambia tus contraseñas importantes desde otra PC.\nEn la app de escritorio de la PC yo reviso si el antivirus está activo y actualizado, y te ofrezco actualizarlo o hacer el escaneo con un botón.';
  if (area === 'pantallaNegra') return 'En el teléfono no puedo revisar la PC, pero prueba esto:\n1. Revisa que el monitor esté encendido y bien conectado.\n2. Pulsa Windows + Ctrl + Mayús + B para reiniciar el controlador de video.\n3. Prueba otro cable o puerto de video (HDMI/DisplayPort/VGA).\n4. Apaga la PC con el botón 5 segundos y vuelve a encenderla.\nEn la app de escritorio de la PC yo reviso la tarjeta de video y si Windows detecta el monitor.';
  return 'En el teléfono no puedo revisar el programa, pero prueba esto:\n1. Reinicia la computadora.\n2. Busca el programa en el Menú Inicio y ábrelo desde ahí (no desde el acceso directo).\n3. Si se queda atorado: Ctrl + Mayús + Esc → busca el programa → Finalizar tarea, y vuelve a abrirlo.\n4. Si sigue sin abrir, reinstálalo desde su instalador oficial.\nEn la app de escritorio de la PC yo reviso si está instalado, si hay un proceso atorado y si el acceso directo apunta a algo que existe.';
}
function solGuiaReparacion(programa) {
  var n = programa || 'el programa';
  return 'Para reparar ' + n + ':\n1. Abre Configuración → Aplicaciones → Aplicaciones instaladas.\n2. Busca ' + n + ' → ⋯ → Opciones avanzadas → Reparar.\n3. Si no aparece Reparar, elige Desinstalar y vuelve a instalarlo desde su instalador oficial.\nSi es un programa de la empresa, pide el instalador a Sistemas.';
}
// Estado del chat (solo en esta sesión, nada se guarda).
// intentados: claves 'id|param' de arreglos ya intentados (la escalera
// nunca los vuelve a ofrecer). iaPendiente: área que la IA eligió y
// está esperando la respuesta a su pregunta.
var solEstado = { area: null, paso: 'inicio', programa: '', conexion: '', impresora: '', esperando: null, ultimoDiag: null, intentados: [], iaPendiente: null };
var solMensajes = [];
var solAplicados = [];
function solEsEscritorio() { return !!(window.Desktop && typeof window.Desktop.diagnosticarProblemas === 'function'); }
function solRender() {
  var cb = document.getElementById('solChatBox');
  if (!cb) return;
  cb.innerHTML = solMensajes.map(function (m) {
    var cls = m.de === 'yo' ? 'msg mine' : 'msg bot';
    var html = '<div class="' + cls + '"><div class="meta">' + (m.de === 'yo' ? 'Tú' : '🤖 Ayuda') + '</div><div class="txt">' + esc(m.texto).split('\n').join('<br>') + '</div>';
    if (m.fixes && m.fixes.length) {
      html += '<div class="actions">' + m.fixes.map(function (f) {
        return '<button class="btn-green" data-sol-fix="' + esc(f.id) + '" data-sol-area="' + esc(f.area) + '" data-sol-param="' + esc(f.param || '') + '">' + esc(f.etiqueta) + '</button>';
      }).join('') + '</div>';
    }
    return html + '</div>';
  }).join('');
  cb.scrollTop = cb.scrollHeight;
}
function solBot(texto, fixes) { solMensajes.push({ de: 'bot', texto: texto, fixes: fixes || [] }); solRender(); }
function solYo(texto) { solMensajes.push({ de: 'yo', texto: texto }); solRender(); }
function solAbrir() {
  if (!solMensajes.length) solBot('Hola 👋 Cuéntame qué le pasa a la computadora con tus palabras: ¿está lenta, sin internet, no imprime o no abre un programa? También puedes tocar una sugerencia de abajo.');
}
// IA (Gemini primero, DeepSeek de respaldo, misma askAI de la app):
// ahora lleva la conversación: el prompt trae el HISTORIAL y el estado
// actual (área, programa/impresora, último diagnóstico con sus
// hallazgos reales, arreglos ya intentados) y la IA devuelve una
// decisión estructurada (área + pregunta de aclaración). Si no hay
// clave, si la IA está ocupada o si falla, devuelve null y el chat
// sigue con el matcher y la pregunta de aclaración. La IA nunca
// ejecuta arreglos: solo decide área/pregunta.
var SOL_AREAS_IA = ['lenta', 'impresora', 'programa', 'internet', 'sonido', 'pantallaAzul', 'inicioLento', 'virus', 'pantallaNegra'];
function solPromptIA(texto) {
  var hist = solMensajes.slice(-8).map(function (m) { return (m.de === 'yo' ? 'Usuario: ' : 'Ayuda: ') + m.texto; }).join('\n');
  var d = solEstado.ultimoDiag;
  var estado = 'Área actual: ' + (solEstado.area || 'ninguna') +
    (solEstado.programa ? ' | Programa: ' + solEstado.programa : '') +
    (solEstado.impresora ? ' | Impresora: ' + solEstado.impresora : '') +
    (solEstado.conexion ? ' | Conexión: ' + solEstado.conexion : '') +
    (d && d.area ? ' | Último diagnóstico (' + solNombreArea(d.area) + '): ' + (d.telefono ? 'guía manual en teléfono' : (d.hallazgos || []).map(function (h) { return h.texto; }).join(' ')) : ' | Sin diagnóstico todavía') +
    (solAplicados.length ? ' | Arreglos ya hechos: ' + solAplicados.join(', ') : ' | Sin arreglos hechos');
  return 'Eres el asistente de soporte de una computadora con Windows. El usuario te escribe en español, con faltas de ortografía y a veces refiriéndose a lo dicho antes ("sigue igual", "era la otra impresora", "ya quedó").\n' +
    'Historial reciente:\n' + (hist || '(sin historial)') + '\n' +
    'Estado actual: ' + estado + '\n' +
    'El usuario acaba de decir: "' + String(texto).replace(/"/g, "'") + '"\n' +
    'Responde SOLO con este JSON, sin más texto: {"area":"lenta","programa":"","impresora":"","pregunta":""}. "area" es EXACTAMENTE una de: lenta, impresora, programa, internet, sonido, pantallaAzul, inicioLento, virus, pantallaNegra u otra. Si es un programa pon su nombre en "programa"; si es una impresora pon marca/modelo en "impresora". En "pregunta" pon UNA pregunta corta en español si te falta un dato para diagnosticar (por ejemplo el nombre del programa), o "" si ya puedes diagnosticar. Respuestas claras y cortas, sin rodeos.';
}
function solParsearRespuestaIA(res) {
  try {
    var m = /\{[^}]*\}/.exec(res || '');
    if (!m) return null;
    var obj = JSON.parse(m[0]);
    if (SOL_AREAS_IA.indexOf(obj.area) === -1) return null;
    return { area: obj.area, programa: obj.programa || '', impresora: obj.impresora || '', pregunta: obj.pregunta || '' };
  } catch (e) { return null; }
}
async function solConsultarIA(texto) {
  if ((!aiKey && !aiKeyDs) || aiBusy) return null;
  try {
    var res = await askAI(solPromptIA(texto));
    return solParsearRespuestaIA(res);
  } catch (e) { return null; }
}
// Frases de varios turnos (puras, para probarlas sin DOM): lo que el
// usuario dice después de un arreglo o refiriéndose a lo dicho antes.
function solEsSigueIgual(t) { return solTiene(solNorm(t), ['sigue igual', 'sigue sin', 'no funciono', 'no se arreglo', 'sigue lento', 'no sirvio', 'igual que antes', 'nada cambio', 'sigue fallando', 'no quedo']); }
function solEsYaQuedo(t) { return solTiene(solNorm(t), ['ya quedo', 'ya funciona', 'ya jalo', 'ya se arreglo', 'listo gracias', 'muchas gracias', 'ya esta', 'quedo bien', 'se arreglo', 'gracias']); }
function solEsOtraEntidad(t) { return /era (la |el )?otr|me equivoq|no,?\s*(era|es)\b|no es (esa|ese|el|la)\b/.test(solNorm(t)); }
function solEsYAhoraQue(t) { return solTiene(solNorm(t), ['y ahora que', 'que hago', 'que sigue', 'y luego']); }
function solMarcarIntentado(fix) {
  if (!fix) return;
  var key = fix.id + '|' + (fix.param || '');
  if (solEstado.intentados.indexOf(key) === -1) solEstado.intentados.push(key);
}
// Siguiente paso de la escalera: primer arreglo del diagnóstico actual
// que todavía no se ha intentado. null si ya no queda ninguno.
function solSiguienteArreglo() {
  var d = solEstado.ultimoDiag;
  if (!d || !d.area) return null;
  var fixes = solArreglos(d.area, d.hallazgos || [], d.datos || {}, solEstado.intentados);
  return fixes.length ? fixes[0] : null;
}
function solEscalar(motivo) {
  var sig = solSiguienteArreglo();
  if (sig) {
    solBot((motivo === 'sigue' ? 'Entendido, ese paso no lo arregló. Probemos el siguiente: ' : 'El siguiente paso es: ') + sig.etiqueta + ' (te pido confirmación antes).', [sig]);
    return;
  }
  solBot('Ya probamos todo lo que puedo hacer desde aquí para ' + solNombreArea(solEstado.area) + '. Si sigue igual, lo mejor es que lo revise un técnico con la PC enfrente: puedes compartirle el resumen con el botón de abajo 💬.');
}
function solCerrarConversacion() {
  solBot('¡Qué bueno! 🎉 Me alegra que ya quedara. ¿Algo más en lo que te ayude? Cuéntame otro problema o toca una sugerencia de abajo.');
  solEstado = { area: null, paso: 'inicio', programa: '', conexion: '', impresora: '', esperando: null, ultimoDiag: null, intentados: [], iaPendiente: null };
}
function solCorregirEntidad(texto) {
  var t = solNorm(texto);
  if (solEstado.area === 'programa') {
    var p = solExtraerPrograma(texto);
    if (p && p !== solEstado.programa) { solEstado.programa = p; solBot('Ah, era ' + p + '. Lo reviso de nuevo…'); solDiagnosticar('programa'); return; }
    solBot('¿Cuál programa era entonces? Dime solo el nombre, por ejemplo: Word.');
    solEstado.esperando = 'programa';
    return;
  }
  var mn = /(hp|epson|canon|brother|kyocera|lexmark|xerox|samsung)([ a-z0-9-]*)/.exec(t);
  if (mn) {
    var nom = (mn[1] + (mn[2] || '')).trim();
    if (nom !== solEstado.impresora) { solEstado.impresora = nom; solBot('Ah, era la impresora ' + nom + '. La reviso de nuevo…'); solDiagnosticar('impresora'); return; }
  }
  solBot('¿Cuál impresora era entonces? Dime la marca o el modelo, por ejemplo: HP LaserJet.');
  solEstado.esperando = 'impresora';
}
function solEnviarTexto(raw) {
  var texto = String(raw || '').trim();
  if (!texto) return;
  solYo(texto);
  if (solEstado.esperando) { solResponderPregunta(texto); return; }
  // Contexto de varios turnos: primero lo que se refiere a lo ya hecho.
  if (solEsSigueIgual(texto) && solEstado.ultimoDiag) { solEscalar('sigue'); return; }
  if (solEsYaQuedo(texto) && (solEstado.ultimoDiag || solAplicados.length)) { solCerrarConversacion(); return; }
  if (solEsOtraEntidad(texto) && (solEstado.area === 'programa' || solEstado.area === 'impresora')) { solCorregirEntidad(texto); return; }
  if (solEsYAhoraQue(texto) && solEstado.ultimoDiag) { solEscalar('ahora'); return; }
  var c = solClasificar(texto);
  if (!c.area) {
    solBot('Déjame ver de qué se trata…');
    solConsultarIA(texto).then(function (ia) {
      if (ia && ia.area) {
        if (ia.pregunta) {
          solEstado.iaPendiente = { area: ia.area, programa: ia.programa || '', impresora: ia.impresora || '' };
          solEstado.esperando = 'ia';
          solBot(ia.pregunta);
        } else solIniciarArea(ia.area, ia.programa || '', '', ia.impresora || '');
      }
      else solBot('No estoy seguro de qué problema es. ¿La PC está lenta, no tiene internet, no funciona la impresora o no abre un programa? Toca una sugerencia de abajo o descríbelo de otra forma.');
    });
    return;
  }
  solIniciarArea(c.area, c.programa || '', c.conexion || '', c.impresora || '');
}
function solIniciarArea(area, programa, conexion, impresora) {
  // Problema nuevo (área distinta): la escalera empieza de cero.
  if (solEstado.area !== area) solEstado.intentados = [];
  solEstado.area = area;
  if (area === 'programa') {
    solEstado.programa = programa || '';
    if (!solEstado.programa) { solEstado.esperando = 'programa'; solBot('¿Qué programa no abre? Dime el nombre, por ejemplo: Word, Excel o Chrome.'); return; }
  }
  if (area === 'impresora') {
    solEstado.conexion = conexion || solEstado.conexion || '';
    solEstado.impresora = impresora || solEstado.impresora || '';
    if (!solEstado.conexion) { solEstado.esperando = 'impresora'; solBot('¿Qué impresora es? ¿Está conectada por red (Wi-Fi o cable de red) o por USB?'); return; }
  }
  solDiagnosticar(area);
}
function solResponderPregunta(texto) {
  var esp = solEstado.esperando;
  solEstado.esperando = null;
  if (esp === 'ia') {
    var pend = solEstado.iaPendiente || {};
    solEstado.iaPendiente = null;
    if (pend.area === 'programa') {
      var p = solExtraerPrograma(texto);
      if (p) solEstado.programa = p;
    }
    if (pend.area === 'impresora') {
      var t = solNorm(texto);
      if (/red|wifi|inalambr|ethernet/.test(t)) solEstado.conexion = 'red';
      else if (/usb|cable/.test(t)) solEstado.conexion = 'usb';
      var mn = /(hp|epson|canon|brother|kyocera|lexmark|xerox|samsung)([ a-z0-9-]*)/.exec(t);
      if (mn) solEstado.impresora = (mn[1] + (mn[2] || '')).trim();
    }
    solIniciarArea(pend.area || 'lenta', solEstado.programa, solEstado.conexion, solEstado.impresora);
    return;
  }
  if (esp === 'programa') {
    var p2 = solExtraerPrograma(texto);
    if (!p2) { solEstado.esperando = 'programa'; solBot('No reconocí el programa. Dime solo el nombre, por ejemplo: Word.'); return; }
    solEstado.programa = p2;
    solDiagnosticar('programa');
    return;
  }
  if (esp === 'impresora') {
    var t2 = solNorm(texto);
    if (/red|wifi|inalambr|ethernet/.test(t2)) solEstado.conexion = 'red';
    else if (/usb|cable/.test(t2)) solEstado.conexion = 'usb';
    var mn2 = /(hp|epson|canon|brother|kyocera|lexmark|xerox|samsung)([ a-z0-9-]*)/.exec(t2);
    if (mn2) solEstado.impresora = (mn2[1] + (mn2[2] || '')).trim();
    solDiagnosticar('impresora');
    return;
  }
}
async function solDiagnosticar(area) {
  solEstado.paso = 'diagnosticando';
  if (!solEsEscritorio()) {
    solEstado.ultimoDiag = { area: area, hallazgos: [], telefono: true };
    solBot(solGuiaTelefono(area));
    solEstado.paso = 'resultados';
    return;
  }
  solBot('Revisando… esto puede tardar unos segundos.');
  try {
    var r = await window.Desktop.diagnosticarProblemas(area, { programa: solEstado.programa, conexion: solEstado.conexion, impresora: solEstado.impresora });
    if (!r || !r.ok) { solBot('No pude completar la revisión. ' + ((r && r.error) || 'Inténtalo de nuevo.') + '\n' + solGuiaTelefono(area)); solEstado.paso = 'resultados'; return; }
    var datos = r.datos || {};
    var hallazgos = solDiagPorArea(area, datos);
    solEstado.ultimoDiag = { area: area, hallazgos: hallazgos, datos: datos };
    var fixes = solArreglos(area, hallazgos, datos, solEstado.intentados);
    solBot(solHallazgosTexto(area, hallazgos) + (fixes.length ? '\nToca un arreglo para hacerlo (te pido confirmación antes):' : ''), fixes);
    solEstado.paso = 'resultados';
  } catch (e) {
    solBot('No se pudo completar la revisión. ' + solGuiaTelefono(area));
    solEstado.paso = 'resultados';
  }
}
function solEjecutarArreglo(fix) {
  if (!fix) return;
  var def = SOL_FIXES[fix.id];
  if (!def) return;
  if (def.manual) {
    solBot(solGuiaReparacion(solEstado.programa || fix.param || 'el programa'));
    return;
  }
  showConfirm(def.confirm).then(function (ok) {
    if (!ok) { solBot('De acuerdo, no hice ningún cambio.'); return; }
    if (!solEsEscritorio()) { solBot('En el teléfono no puedo hacer ese arreglo. ' + solGuiaTelefono(solEstado.area || 'lenta')); return; }
    if (fix.id === 'abrirUbicacion') {
      Promise.resolve(window.Desktop.abrirUbicacion(fix.param)).then(function () {
        solAplicados.push(fix.etiqueta);
        solMarcarIntentado(fix);
        solBot('Listo ✓ Abrí la carpeta de instalación.');
      }).catch(function () { solBot('No se pudo abrir la carpeta. Puede que ya no exista.'); });
      return;
    }
    solBot('Haciendo: ' + fix.etiqueta + '…');
    Promise.resolve(window.Desktop.solucionarProblemas(fix.area, fix.id, { param: fix.param, programa: solEstado.programa, impresora: solEstado.impresora })).then(function (r) {
      // El arreglo ya se intentó (funcione o no): la escalera nunca lo
      // vuelve a ofrecer en esta conversación.
      solMarcarIntentado(fix);
      if (r && r.ok) {
        solAplicados.push(fix.etiqueta);
        solBot('Listo ✓ ' + (r.mensaje || 'Arreglo terminado.') + (r.detalle ? '\n' + r.detalle : '') + '\n¿Ya quedó? Si sigue igual, dímelo y probamos el siguiente paso.');
      } else {
        solBot('No se pudo hacer el arreglo: ' + ((r && r.error) || 'inténtalo de nuevo.') + ((r && r.manual) ? '\n👉 ' + r.manual : ''));
      }
    }).catch(function () { solMarcarIntentado(fix); solBot('No se pudo hacer el arreglo. Inténtalo de nuevo.'); });
  });
}
function solResumenTexto() {
  var d = solEstado.ultimoDiag;
  if (!d || !d.area) return '';
  var icon = { bien: '✅', aviso: '⚠️', problema: '❌' };
  var nombre = solNombreArea(d.area) + (d.area === 'programa' && solEstado.programa ? ' (' + solEstado.programa + ')' : '');
  var txt = '🛠️ Solucionar problemas — Checklist de Soporte\nProblema: ' + nombre + '\n';
  if (d.telefono) txt += 'Revisión guiada desde el teléfono (sin diagnóstico de la PC).\n';
  else (d.hallazgos || []).forEach(function (h) { txt += (icon[h.nivel] || '•') + ' ' + h.texto + '\n'; });
  if (solAplicados.length) txt += 'Arreglos hechos: ' + solAplicados.join(', ') + '.\n';
  txt += 'Versión 2.5.25';
  return txt;
}
document.getElementById('btnSolChatSend').addEventListener('click', function () {
  var inp = document.getElementById('solChatInput');
  var v = inp.value; inp.value = '';
  solEnviarTexto(v);
});
document.getElementById('solChatInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { var v = e.target.value; e.target.value = ''; solEnviarTexto(v); } });
document.getElementById('solSugRow').addEventListener('click', function (e) {
  var b = e.target.closest('[data-sol-sug]');
  if (!b) return;
  var sug = b.getAttribute('data-sol-sug');
  solYo(b.textContent.trim());
  solEstado.esperando = null;
  solIniciarArea(sug);
});
document.getElementById('solChatBox').addEventListener('click', function (e) {
  var b = e.target.closest('[data-sol-fix]');
  if (!b) return;
  solEjecutarArreglo({ id: b.getAttribute('data-sol-fix'), area: b.getAttribute('data-sol-area'), param: b.getAttribute('data-sol-param') || '', etiqueta: (b.textContent || '').trim() });
});
document.getElementById('btnSolNueva').addEventListener('click', function () {
  solMensajes = []; solAplicados = [];
  solEstado = { area: null, paso: 'inicio', programa: '', conexion: '', impresora: '', esperando: null, ultimoDiag: null, intentados: [], iaPendiente: null };
  solAbrir();
});
document.getElementById('btnSolWa').addEventListener('click', function () {
  var txt = solResumenTexto();
  if (!txt) { showToast('Todavía no hay un diagnóstico para compartir.'); return; }
  shareText(txt);
});
document.getElementById('btnSolMail').addEventListener('click', function () {
  var txt = solResumenTexto();
  if (!txt) { showToast('Todavía no hay un diagnóstico para compartir.'); return; }
  window.location.href = 'mailto:?subject=' + encodeURIComponent('Resumen: Solucionar problemas') + '&body=' + encodeURIComponent(txt);
});
'''

s = s[:INI] + NUEVO + s[FIN:]
open(P, 'w', encoding='utf-8').write(s)
open(G, 'w', encoding='utf-8').write(g)
print('index.html:', len(s), 'bytes; chat 274 -> 275')
print('2.5.25 en index.html:', s.count('2.5.25'), '| 2.5.24 restantes:', s.count('2.5.24'))
print('gradle:', [l for l in g.splitlines() if 'version' in l])
