# Parche web 2.5.24: "Solucionar problemas" COMO UN CHAT (274).
# El usuario escribe el problema con sus palabras y el chat responde,
# pregunta lo que falta, corre el diagnóstico en el escritorio y ofrece
# cada arreglo como botón dentro del chat. Sugerencias rápidas al abrir
# (las 3 áreas). Matcher por palabras clave + Gemini/DeepSeek (askAI)
# como ayuda cuando el matcher no reconoce el mensaje. En el teléfono
# el chat guía con pasos manuales; en el escritorio corre diagnóstico
# y arreglos de verdad por window.Desktop. Seguridad: TODOS los
# arreglos piden confirmación (modal showConfirm, nunca confirm()
# nativo); solo acciones seguras y reversibles; nunca se borran
# archivos del usuario; UAC/admin donde el sistema lo exija; si algo
# no se puede hacer desde la app, el chat lo dice con pasos manuales.
# Nada del chat se guarda ni se manda a la nube.
# Uso: python3 patch_20274_web.py (corre desde tests/)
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


# --- Versión 2.5.23 -> 2.5.24 (2 sitios) y gradle 77 -> 78.
rep('Versión 2.5.23', 'Versión 2.5.24')
rep('Versión: 2.5.23', 'Versión: 2.5.24')
repg('versionCode 77', 'versionCode 78')
repg('versionName "2.5.23"', 'versionName "2.5.24"')

# --- CSS del chat de Solucionar problemas (reutiliza .chat-box/.msg).
rep("""  .chat-box { background: #fff; border: 1px solid #e3e3e3; border-radius: 12px; padding: 10px; margin-top: 8px; max-height: 320px; overflow-y: auto; }""",
    """  .chat-box { background: #fff; border: 1px solid #e3e3e3; border-radius: 12px; padding: 10px; margin-top: 8px; max-height: 320px; overflow-y: auto; }
  .msg.bot .txt { background: #eef1ec; border-radius: 10px; padding: 6px 9px; display: inline-block; }
  .sol-sug { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; }
  .sol-sug .chip { cursor: pointer; }""")

# --- Botón en Inicio (después de Carta Responsiva).
rep("""      <button class="menu-btn green" id="btnGoCarta"><span class="ic">📑</span><span>Carta Responsiva<small>resguardo de equipo de cómputo</small></span></button>""",
    """      <button class="menu-btn green" id="btnGoCarta"><span class="ic">📑</span><span>Carta Responsiva<small>resguardo de equipo de cómputo</small></span></button>
      <button class="menu-btn dark" id="btnGoSolucionar"><span class="ic">🛠️</span><span>Solucionar problemas<small>chat de ayuda para la PC</small></span></button>""")

# --- Vista del chat (después de viewCarta, antes de viewUsuarios).
rep("""  <div id="viewUsuarios" hidden>""",
    """  <div id="viewSolucionar" hidden>
    <div class="card">
      <b>🛠️ Solucionar problemas</b>
      <div class="share-note">Cuéntame qué le pasa a la computadora con tus palabras. Yo reviso, pregunto lo que falte y te ofrezco los arreglos. En el teléfono te guío con los pasos; en la app de escritorio reviso y arreglo la PC de verdad.</div>
    </div>
    <div class="panel">
      <div class="chat-box" id="solChatBox" style="max-height:420px"></div>
      <div class="sol-sug" id="solSugRow">
        <button class="chip" data-sol-sug="lenta">🐢 Mi PC está lenta</button>
        <button class="chip" data-sol-sug="impresora">🖨️ No funciona la impresora</button>
        <button class="chip" data-sol-sug="programa">📦 No abre un programa</button>
      </div>
      <div class="row" style="margin-top:10px">
        <input id="solChatInput" type="text" placeholder="Escribe el problema…" maxlength="500" style="flex:1">
        <button class="btn-dark" id="btnSolChatSend">Enviar</button>
      </div>
      <div class="actions">
        <button class="btn-ghost" id="btnSolNueva">🔄 Nueva conversación</button>
        <button class="btn-dark" id="btnSolWa">💬 Compartir resumen por WhatsApp</button>
        <button class="btn-dark" id="btnSolMail">✉️ Compartir resumen por correo</button>
        <button class="btn-ghost" id="btnSolVolver">← Volver a Inicio</button>
      </div>
    </div>
  </div>
  <div id="viewUsuarios" hidden>""")

# --- showVista: la vista solucionar + saludo al abrirla.
rep("""  document.getElementById('viewCarta').hidden = v !== 'carta';""",
    """  document.getElementById('viewCarta').hidden = v !== 'carta';
  document.getElementById('viewSolucionar').hidden = v !== 'solucionar';""")
rep("""  if (v === 'carta') { cartaPrefillFecha(); cartaAsignarFolio(); cartaEqRender(); renderCartaList(); cartaSuscribir(); cartaReintentarPendientes(); }""",
    """  if (v === 'carta') { cartaPrefillFecha(); cartaAsignarFolio(); cartaEqRender(); renderCartaList(); cartaSuscribir(); cartaReintentarPendientes(); }
  if (v === 'solucionar') solAbrir();""")

# --- Botón de Inicio -> vista solucionar.
rep("""document.getElementById('btnGoCarta').addEventListener('click', function () { showVista('carta'); });""",
    """document.getElementById('btnGoCarta').addEventListener('click', function () { showVista('carta'); });
document.getElementById('btnGoSolucionar').addEventListener('click', function () { showVista('solucionar'); });""")

CHAT_JS = r'''
// Solucionar problemas (274): chat de ayuda para la PC. El usuario
// escribe el problema con sus palabras y el chat entiende la intención
// (matcher por palabras clave, con Gemini/DeepSeek como ayuda cuando el
// matcher no reconoce el mensaje), pregunta lo que falta, corre el
// diagnóstico en el escritorio y ofrece cada arreglo como botón dentro
// del chat. En el teléfono el chat guía con pasos manuales (no puede
// revisar ni arreglar la PC); en el escritorio corre diagnóstico y
// arreglos de verdad por window.Desktop.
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
function solExtraerPrograma(texto) {
  var t = solNorm(texto);
  for (var i = 0; i < SOL_PROGRAMAS_CONOCIDOS.length; i++) {
    if (t.indexOf(SOL_PROGRAMAS_CONOCIDOS[i][0]) !== -1) return SOL_PROGRAMAS_CONOCIDOS[i][1];
  }
  var m = /no (?:abre|se abre|inicia|arranca|funciona)\s+(?:el\s+|la\s+)?([a-z0-9][a-z0-9 .]{1,28})/.exec(t);
  if (m) {
    var nombre = m[1].replace(/\s+$/, '').replace(/^(el|la|un|una)\s+/, '');
    if (/^(programa|aplicacion|app|software)$/.test(nombre)) return '';
    if (nombre) return nombre.charAt(0).toUpperCase() + nombre.slice(1);
  }
  return '';
}
// Intención por palabras clave. Devuelve { area, programa, conexion,
// impresora } con area 'lenta' | 'impresora' | 'programa' | null.
function solClasificar(texto) {
  var t = solNorm(texto);
  if (/imprim|impresora|no sale la hoja|atasc/.test(t)) {
    var conexion = /red|wifi|inalambr|ethernet/.test(t) ? 'red' : (/usb|cable/.test(t) ? 'usb' : '');
    var nom = '';
    var mn = /impresora\s+(hp|epson|canon|brother|kyocera|lexmark|xerox|samsung)([ a-z0-9-]*)/.exec(t);
    if (mn) nom = (mn[1] + (mn[2] || '')).trim();
    return { area: 'impresora', conexion: conexion, impresora: nom };
  }
  var prog = solExtraerPrograma(texto);
  if (/no abre|no se abre|no inicia|no arranca|no funciona|no quiere abrir|se cierra/.test(t) && (prog || /programa|aplicacion|app\b/.test(t))) {
    return { area: 'programa', programa: prog };
  }
  if (/lent|tarda|pesad|se traba|se congela|despacio|arranca lento|muy lento|demora/.test(t)) {
    return { area: 'lenta' };
  }
  if (/no abre|no se abre/.test(t)) return { area: 'programa', programa: '' };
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
};
function solFixRequiereConfirmacion(id) { return !!SOL_FIXES[id]; }
function solArreglos(area, hallazgos, datos) {
  datos = datos || {};
  var fixes = [], vistos = {};
  var add = function (id, param, etiquetaExtra) {
    var key = id + '|' + (param || '');
    if (vistos[key]) return; vistos[key] = true;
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
function solHallazgosTexto(area, hallazgos) {
  var icon = { bien: '✅', aviso: '⚠️', problema: '❌' };
  var nProb = hallazgos.filter(function (h) { return h.nivel === 'problema'; }).length;
  var nAviso = hallazgos.filter(function (h) { return h.nivel === 'aviso'; }).length;
  var titulo = area === 'lenta' ? 'Revisión de PC lenta terminada:' : area === 'impresora' ? 'Revisión de la impresora terminada:' : 'Revisión del programa terminada:';
  var resumen = nProb === 0 && nAviso === 0 ? 'Todo se ve bien.' : (nProb ? 'Encontré ' + nProb + ' problema(s)' + (nAviso ? ' y ' + nAviso + ' aviso(s)' : '') + '.' : 'Encontré ' + nAviso + ' aviso(s).');
  return titulo + '\n' + hallazgos.map(function (h) { return (icon[h.nivel] || '•') + ' ' + h.texto + (h.manual ? '\n   👉 ' + h.manual : ''); }).join('\n') + '\n' + resumen;
}
function solGuiaTelefono(area) {
  if (area === 'lenta') return 'En el teléfono no puedo revisar esta PC, pero puedes hacer esto ahora:\n1. Cierra los programas que no uses.\n2. Reinicia la computadora.\n3. Libera espacio: Configuración → Sistema → Almacenamiento → Archivos temporales → Quitar archivos.\n4. Revisa qué se inicia con Windows: Ctrl + Mayús + Esc → Inicio → desactiva lo que no necesites.\nEn la app de escritorio de la PC yo mismo reviso el CPU, la memoria, el disco y los temporales, y te ofrezco limpiarlo con un botón.';
  if (area === 'impresora') return 'En el teléfono no puedo revisar la impresora, pero prueba esto:\n1. Revisa que la impresora esté encendida y conectada (cable USB o Wi-Fi).\n2. Apágala, espera 10 segundos y vuelve a encenderla.\n3. En la PC: Configuración → Bluetooth y dispositivos → Impresoras → abre la cola y cancela los trabajos atorados.\n4. Si sigue sin imprimir, reinicia la PC.\nEn la app de escritorio de la PC yo reviso la cola, la impresora predeterminada y los trabajos atorados, y te ofrezco reiniciar la cola con un botón.';
  return 'En el teléfono no puedo revisar el programa, pero prueba esto:\n1. Reinicia la computadora.\n2. Busca el programa en el Menú Inicio y ábrelo desde ahí (no desde el acceso directo).\n3. Si se queda atorado: Ctrl + Mayús + Esc → busca el programa → Finalizar tarea, y vuelve a abrirlo.\n4. Si sigue sin abrir, reinstálalo desde su instalador oficial.\nEn la app de escritorio de la PC yo reviso si está instalado, si hay un proceso atorado y si el acceso directo apunta a algo que existe.';
}
function solGuiaReparacion(programa) {
  var n = programa || 'el programa';
  return 'Para reparar ' + n + ':\n1. Abre Configuración → Aplicaciones → Aplicaciones instaladas.\n2. Busca ' + n + ' → ⋯ → Opciones avanzadas → Reparar.\n3. Si no aparece Reparar, elige Desinstalar y vuelve a instalarlo desde su instalador oficial.\nSi es un programa de la empresa, pide el instalador a Sistemas.';
}
// Estado del chat (solo en esta sesión, nada se guarda).
var solEstado = { area: null, paso: 'inicio', programa: '', conexion: '', impresora: '', esperando: null, ultimoDiag: null };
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
  if (!solMensajes.length) solBot('Hola 👋 Cuéntame qué le pasa a la computadora con tus palabras: ¿está lenta, no imprime o no abre un programa? También puedes tocar una sugerencia de abajo.');
}
// IA (Gemini primero, DeepSeek de respaldo, misma askAI de la app):
// solo clasifica el mensaje en lenta/impresora/programa/otra. Si no
// hay clave, si la IA está ocupada o si falla, devuelve null y el chat
// sigue con el matcher y la pregunta de aclaración. La IA nunca
// ejecuta arreglos.
async function solClasificarConIA(texto) {
  if ((!aiKey && !aiKeyDs) || aiBusy) return null;
  try {
    var prompt = 'Clasifica este problema de una computadora en EXACTAMENTE una categoría: lenta, impresora, programa u otra. Responde SOLO con este JSON, sin más texto: {"area":"lenta","programa":""}. Si es un programa, pon en "programa" el nombre del programa. Problema: "' + String(texto).replace(/"/g, "'") + '"';
    var res = await askAI(prompt);
    var m = /\{[^}]*\}/.exec(res || '');
    if (!m) return null;
    var obj = JSON.parse(m[0]);
    if (obj.area === 'lenta' || obj.area === 'impresora' || obj.area === 'programa') return { area: obj.area, programa: obj.programa || '' };
    return null;
  } catch (e) { return null; }
}
function solEnviarTexto(raw) {
  var texto = String(raw || '').trim();
  if (!texto) return;
  solYo(texto);
  if (solEstado.esperando) { solResponderPregunta(texto); return; }
  var c = solClasificar(texto);
  if (!c.area) {
    solBot('Déjame ver de qué se trata…');
    solClasificarConIA(texto).then(function (ia) {
      if (ia && ia.area) solIniciarArea(ia.area, ia.programa || '', '', '');
      else solBot('No estoy seguro de qué problema es. ¿La PC está lenta, no funciona la impresora o no abre un programa? Toca una sugerencia de abajo o descríbelo de otra forma.');
    });
    return;
  }
  solIniciarArea(c.area, c.programa || '', c.conexion || '', c.impresora || '');
}
function solIniciarArea(area, programa, conexion, impresora) {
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
  if (esp === 'programa') {
    var p = solExtraerPrograma(texto);
    if (!p) { solEstado.esperando = 'programa'; solBot('No reconocí el programa. Dime solo el nombre, por ejemplo: Word.'); return; }
    solEstado.programa = p;
    solDiagnosticar('programa');
    return;
  }
  if (esp === 'impresora') {
    var t = solNorm(texto);
    if (/red|wifi|inalambr|ethernet/.test(t)) solEstado.conexion = 'red';
    else if (/usb|cable/.test(t)) solEstado.conexion = 'usb';
    var mn = /(hp|epson|canon|brother|kyocera|lexmark|xerox|samsung)([ a-z0-9-]*)/.exec(t);
    if (mn) solEstado.impresora = (mn[1] + (mn[2] || '')).trim();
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
    var hallazgos = area === 'lenta' ? solDiagLenta(datos) : area === 'impresora' ? solDiagImpresora(datos) : solDiagPrograma(datos);
    solEstado.ultimoDiag = { area: area, hallazgos: hallazgos, datos: datos };
    var fixes = solArreglos(area, hallazgos, datos);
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
        solBot('Listo ✓ Abrí la carpeta de instalación.');
      }).catch(function () { solBot('No se pudo abrir la carpeta. Puede que ya no exista.'); });
      return;
    }
    solBot('Haciendo: ' + fix.etiqueta + '…');
    Promise.resolve(window.Desktop.solucionarProblemas(fix.area, fix.id, { param: fix.param, programa: solEstado.programa, impresora: solEstado.impresora })).then(function (r) {
      if (r && r.ok) {
        solAplicados.push(fix.etiqueta);
        solBot('Listo ✓ ' + (r.mensaje || 'Arreglo terminado.') + (r.detalle ? '\n' + r.detalle : ''));
      } else {
        solBot('No se pudo hacer el arreglo: ' + ((r && r.error) || 'inténtalo de nuevo.') + ((r && r.manual) ? '\n👉 ' + r.manual : ''));
      }
    }).catch(function () { solBot('No se pudo hacer el arreglo. Inténtalo de nuevo.'); });
  });
}
function solResumenTexto() {
  var d = solEstado.ultimoDiag;
  if (!d || !d.area) return '';
  var icon = { bien: '✅', aviso: '⚠️', problema: '❌' };
  var nombre = d.area === 'lenta' ? 'PC lenta' : d.area === 'impresora' ? 'Impresora no funciona' : 'Programa no abre' + (solEstado.programa ? ' (' + solEstado.programa + ')' : '');
  var txt = '🛠️ Solucionar problemas — Checklist de Soporte\nProblema: ' + nombre + '\n';
  if (d.telefono) txt += 'Revisión guiada desde el teléfono (sin diagnóstico de la PC).\n';
  else (d.hallazgos || []).forEach(function (h) { txt += (icon[h.nivel] || '•') + ' ' + h.texto + '\n'; });
  if (solAplicados.length) txt += 'Arreglos hechos: ' + solAplicados.join(', ') + '.\n';
  txt += 'Versión 2.5.24';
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
  if (sug === 'lenta') solIniciarArea('lenta');
  else if (sug === 'impresora') solIniciarArea('impresora');
  else if (sug === 'programa') solIniciarArea('programa');
});
document.getElementById('solChatBox').addEventListener('click', function (e) {
  var b = e.target.closest('[data-sol-fix]');
  if (!b) return;
  solEjecutarArreglo({ id: b.getAttribute('data-sol-fix'), area: b.getAttribute('data-sol-area'), param: b.getAttribute('data-sol-param') || '', etiqueta: (b.textContent || '').trim() });
});
document.getElementById('btnSolNueva').addEventListener('click', function () {
  solMensajes = []; solAplicados = [];
  solEstado = { area: null, paso: 'inicio', programa: '', conexion: '', impresora: '', esperando: null, ultimoDiag: null };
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
document.getElementById('btnSolVolver').addEventListener('click', function () { showVista('inicio'); });
'''

rep("""document.getElementById('detList').addEventListener('click', function (e) {""",
    CHAT_JS + """document.getElementById('detList').addEventListener('click', function (e) {""")

open(P, 'w', encoding='utf-8').write(s)
open(G, 'w', encoding='utf-8').write(g)
print('www/index.html y android/app/build.gradle parcheados a 2.5.24 (chat Solucionar problemas)')
