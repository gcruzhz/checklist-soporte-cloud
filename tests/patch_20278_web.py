# Parche web 2.5.28: (1) PDF de la Carta Responsiva con el texto legal
# de la página 2 JUSTIFICADO (wrap por ancho real + Tw por palabra);
# (2) «Crear Carta Responsiva» desde la Responsiva (formulario y
# responsivas guardadas) con los 6 datos ya prellenados.
# - Justificación: nuevo wrapTextWidth (wrap por ancho real de
#   Helvetica vía pdfTextWidth) + soporte de op.tw (operador Tw de
#   PDF) en assemblePdfOps + la T de buildPdfCarta acepta tw. La
#   última línea de cada párrafo queda a la izquierda, como es
#   costumbre. Texto verbatim: solo cambian los cortes de línea
#   (39 líneas en vez de 41; la firma de p2 sube 22 pt: título 518,
#   línea 603; el hueco limpio sigue en 75 pt; el PDF sigue en
#   2 páginas). El Acuse y el resto del PDF no se tocan.
# - Pase Responsiva -> Carta: respLeerForm/respDatosCompletos/
#   respActualizarBtnCarta/respACarta; botón btnRespACarta en el
#   formulario (visible solo con los 6 datos llenos) y botón
#   data-resp-carta en cada responsiva llenada de la lista. El pase
#   abre la Carta por su vía normal (showVista('carta') asigna el
#   folio al abrir) y luego prellena los 6 campos; es una carta
#   nueva (cartaEditId null), con equipo/Ip/Observaciones limpios.
#   La Responsiva en sí no cambia.
# - Versión 2.5.28 (versionCode 82). firebase.js NO cambia: no hay
#   que reconstruir el bundle.
# Uso: python3 patch_20278_web.py (corre desde tests/)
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


# --- Versión 2.5.27 -> 2.5.28 (3 sitios) y gradle 81 -> 82.
rep('Versión 2.5.27', 'Versión 2.5.28', 2)
rep('Versión: 2.5.27', 'Versión: 2.5.28')
repg('versionCode 81', 'versionCode 82')
repg('versionName "2.5.27"', 'versionName "2.5.28"')

# --- (1a) assemblePdfOps: soporte de op.tw (operador Tw de PDF).
rep(
    "// {k:'img', name, x, y, w, h} imagen (y = borde inferior).",
    "// {k:'img', name, x, y, w, h} imagen (y = borde inferior).\n"
    "// (278) {k:'t'} admite además tw: espaciado extra por palabra en\n"
    "// pt (operador Tw de PDF) para justificar una línea: se emite\n"
    "// antes del texto y se restablece a 0 justo después, así no\n"
    "// afecta a las demás líneas del documento.")
rep(
    "      if (op.k === 't') {\n"
    "        var tx = op.x;\n"
    "        if (op.a === 'R') tx = op.x - pdfTextWidth(op.str, op.f, op.s);\n"
    "        else if (op.a === 'C') tx = op.x - pdfTextWidth(op.str, op.f, op.s) / 2;\n"
    "        if (op.color === 'red') cs += '1 0 0 rg ';\n"
    "        else if (typeof op.color === 'number') cs += op.color + ' g ';\n"
    "        else if (Array.isArray(op.color)) cs += op.color.join(' ') + ' rg ';\n"
    "        cs += 'BT /' + op.f + ' ' + op.s + ' Tf ' + tx.toFixed(1) + ' ' + op.y.toFixed(1) + ' Td (' + pdfEsc(op.str) + ') Tj ET\\n';\n"
    "        if (op.color != null) cs += '0 g\\n';",
    "      if (op.k === 't') {\n"
    "        var tx = op.x;\n"
    "        if (op.a === 'R') tx = op.x - pdfTextWidth(op.str, op.f, op.s);\n"
    "        else if (op.a === 'C') tx = op.x - pdfTextWidth(op.str, op.f, op.s) / 2;\n"
    "        if (op.tw != null) cs += op.tw.toFixed(2) + ' Tw ';\n"
    "        if (op.color === 'red') cs += '1 0 0 rg ';\n"
    "        else if (typeof op.color === 'number') cs += op.color + ' g ';\n"
    "        else if (Array.isArray(op.color)) cs += op.color.join(' ') + ' rg ';\n"
    "        cs += 'BT /' + op.f + ' ' + op.s + ' Tf ' + tx.toFixed(1) + ' ' + op.y.toFixed(1) + ' Td (' + pdfEsc(op.str) + ') Tj ET\\n';\n"
    "        if (op.color != null) cs += '0 g\\n';\n"
    "        if (op.tw != null) cs += '0 Tw\\n';")

# --- (1b) wrapTextWidth: wrap por ancho real (para justificar).
rep(
    "// (267) Logo Lapi para los PDFs del Acuse y la Carta:",
    "// (278) Wrap por ANCHO REAL (para justificar): reparte las\n"
    "// palabras en líneas que no superan maxW puntos según\n"
    "// pdfTextWidth (anchos reales de Helvetica), en vez de contar\n"
    "// caracteres como wrapText. El texto sale verbatim (mismas\n"
    "// palabras, mismo orden); solo cambian los cortes de línea, y\n"
    "// cada línea queda casi llena, así el espaciado extra al\n"
    "// justificar es pequeño (décimas de punto por palabra). Lo usa\n"
    "// el texto legal de la Carta (página 2).\n"
    "function wrapTextWidth(text, maxW, f, s) {\n"
    "  var words = pdfSafe(text).split(/\\s+/).filter(Boolean);\n"
    "  var lines = [], cur = '';\n"
    "  words.forEach(function (w) {\n"
    "    var trial = cur ? cur + ' ' + w : w;\n"
    "    if (cur && pdfTextWidth(trial, f, s) > maxW) { lines.push(cur); cur = w; }\n"
    "    else cur = trial;\n"
    "  });\n"
    "  if (cur) lines.push(cur);\n"
    "  return lines.length ? lines : [''];\n"
    "}\n"
    "// (267) Logo Lapi para los PDFs del Acuse y la Carta:")

# --- (1c) La T de buildPdfCarta acepta tw (8º parámetro).
rep(
    "function buildPdfCarta(c) {\n"
    "  var d = (c && c.datos) || {};\n"
    "  var equipos = Array.isArray(d.equipos) ? d.equipos : [];\n"
    "  var W = 612, H = 792, M = 36, USABLE = H - M * 2;\n"
    "  var pages = [[]];\n"
    "  var yt = 0;\n"
    "  function cur() { return pages[pages.length - 1]; }\n"
    "  function need(h) { if (yt + h > USABLE) { pages.push([]); yt = 0; } }\n"
    "  function newPage() { pages.push([]); yt = 0; }\n"
    "  function py(ytop) { return H - M - ytop; }\n"
    "  function T(str, x, ytop, f, s, color, align) {\n"
    "    cur().push({ k: 't', x: x, y: py(ytop) - (s || 9) * 0.8, f: f || 'F1', s: s || 9, str: pdfSafe(str), color: color || null, a: align || 'L' });\n"
    "  }",
    "function buildPdfCarta(c) {\n"
    "  var d = (c && c.datos) || {};\n"
    "  var equipos = Array.isArray(d.equipos) ? d.equipos : [];\n"
    "  var W = 612, H = 792, M = 36, USABLE = H - M * 2;\n"
    "  var pages = [[]];\n"
    "  var yt = 0;\n"
    "  function cur() { return pages[pages.length - 1]; }\n"
    "  function need(h) { if (yt + h > USABLE) { pages.push([]); yt = 0; } }\n"
    "  function newPage() { pages.push([]); yt = 0; }\n"
    "  function py(ytop) { return H - M - ytop; }\n"
    "  function T(str, x, ytop, f, s, color, align, tw) {\n"
    "    cur().push({ k: 't', x: x, y: py(ytop) - (s || 9) * 0.8, f: f || 'F1', s: s || 9, str: pdfSafe(str), color: color || null, a: align || 'L', tw: (tw == null ? null : tw) });\n"
    "  }")

# --- (1d) Página 2: texto legal JUSTIFICADO.
rep(
    "  CARTA_RESPONSABILIDADES.forEach(function (p) {\n"
    "    var lines = wrapLines(p, 528, 9);\n"
    "    var h = lines.length * 11 + 6;\n"
    "    need(h);\n"
    "    lines.forEach(function (ln, i) { T(ln, 36, yt + i * 11, 'F1', 9); });\n"
    "    yt += h;\n"
    "  });",
    "  // (278) Texto legal JUSTIFICADO: wrap por ancho real (528 pt)\n"
    "  // y espaciado extra por palabra (Tw) en todas las líneas menos\n"
    "  // la última de cada párrafo, así el borde derecho queda\n"
    "  // alineado como en un documento formal. La última línea de\n"
    "  // cada párrafo queda alineada a la izquierda (sin Tw), como es\n"
    "  // costumbre. El texto es el mismo verbatim: solo cambian los\n"
    "  // cortes de línea (39 líneas en total en vez de 41; la firma\n"
    "  // de la página 2 sube 22 pt pero el hueco limpio sigue en\n"
    "  // 75 pt y el PDF sigue en 2 páginas).\n"
    "  CARTA_RESPONSABILIDADES.forEach(function (p) {\n"
    "    var lines = wrapTextWidth(p, 528, 'F1', 9);\n"
    "    var h = lines.length * 11 + 6;\n"
    "    need(h);\n"
    "    lines.forEach(function (ln, i) {\n"
    "      var tw = null;\n"
    "      if (i < lines.length - 1) {\n"
    "        var espacios = (ln.match(/ /g) || []).length;\n"
    "        var extra = 528 - pdfTextWidth(ln, 'F1', 9);\n"
    "        if (espacios > 0 && extra > 0) tw = extra / espacios;\n"
    "      }\n"
    "      T(ln, 36, yt + i * 11, 'F1', 9, null, 'L', tw);\n"
    "    });\n"
    "    yt += h;\n"
    "  });")

# --- (1e) Comentarios que citaban la posición de la firma en p2.
rep(
    "// responsabilidades verbatim y la firma final.",
    "// responsabilidades verbatim (278: justificadas) y la firma final.")
rep(
    "  // (273) La firma de la página 2 baja igual que la de la página 1\n"
    "  // («Puede ser en ambas hojas»): la línea queda a y0+85 (antes\n"
    "  // y0+30), así el hueco limpio entre el título y la línea es de\n"
    "  // 75 pt (26,5 mm) en ambas hojas, con espacio para firmar a mano\n"
    "  // también el texto legal. El nombre sigue 6 pt bajo la línea. El\n"
    "  // bloque cabe en la página 2 (termina en ytop 638 de 720 útiles)\n"
    "  // con 1, 10 y 20 equipos: el texto legal no depende del número\n"
    "  // de equipos.",
    "  // (273) La firma de la página 2 baja igual que la de la página 1\n"
    "  // («Puede ser en ambas hojas»): la línea queda a y0+85 (antes\n"
    "  // y0+30), así el hueco limpio entre el título y la línea es de\n"
    "  // 75 pt (26,5 mm) en ambas hojas, con espacio para firmar a mano\n"
    "  // también el texto legal. El nombre sigue 6 pt bajo la línea. El\n"
    "  // bloque cabe en la página 2 (278: termina en ytop 616 de 720\n"
    "  // útiles, antes 638 por el re-wrap al justificar) con 1, 10 y\n"
    "  // 20 equipos: el texto legal no depende del número de equipos.")

# --- (2a) Botón «Crear Carta Responsiva» en el formulario.
rep(
    '        <button class="btn-green" id="btnRespBlanco">📤 Enviar formulario en blanco</button>\n',
    '        <button class="btn-green" id="btnRespBlanco">📤 Enviar formulario en blanco</button>\n'
    '        <button class="btn-dark" id="btnRespACarta" hidden>📑 Crear Carta Responsiva</button>\n')

# --- (2b) Botón en cada responsiva LLENADA de la lista.
rep(
    "    html += '<div class=\"actions\"><button class=\"btn-green\" data-resp-wa=\"' + esc(r.id) + '\">📲 Compartir por WhatsApp</button>' +\n"
    "      '<button class=\"btn-dark\" data-resp-mail=\"' + esc(r.id) + '\">✉️ Enviar por correo</button>' +\n"
    "      '<button class=\"btn-dark\" data-resp-xlsx=\"' + esc(r.id) + '\">💾 Guardar en Excel</button>' + finBtn + '</div>';",
    "    html += '<div class=\"actions\"><button class=\"btn-green\" data-resp-wa=\"' + esc(r.id) + '\">📲 Compartir por WhatsApp</button>' +\n"
    "      '<button class=\"btn-dark\" data-resp-mail=\"' + esc(r.id) + '\">✉️ Enviar por correo</button>' +\n"
    "      '<button class=\"btn-dark\" data-resp-xlsx=\"' + esc(r.id) + '\">💾 Guardar en Excel</button>' +\n"
    "      '<button class=\"btn-dark\" data-resp-carta=\"' + esc(r.id) + '\">📑 Crear Carta Responsiva</button>' + finBtn + '</div>';")

# --- (2c) Funciones del pase (después de respLimpiar).
rep(
    "function respLimpiar() {\n"
    "  respBorrarBorrador();\n"
    "  RESP_CAMPOS.forEach(function (c) {\n"
    "    var el = document.getElementById(c[0]);\n"
    "    if (el) { el.value = ''; el.classList.remove('campo-falta'); }\n"
    "  });\n"
    "}",
    "function respLimpiar() {\n"
    "  respBorrarBorrador();\n"
    "  RESP_CAMPOS.forEach(function (c) {\n"
    "    var el = document.getElementById(c[0]);\n"
    "    if (el) { el.value = ''; el.classList.remove('campo-falta'); }\n"
    "  });\n"
    "  respActualizarBtnCarta();\n"
    "}\n"
    "// (278) De la Responsiva a la Carta Responsiva con los datos ya\n"
    "// llenados. respLeerForm lee los 6 campos del formulario;\n"
    "// respACarta abre la Carta por su vía normal (showVista('carta')\n"
    "// asigna el folio al abrir, como siempre) y luego prellena los\n"
    "// 6 campos con el mapeo Nombre→nombre, Número→colaborador,\n"
    "// Sucursal→sucursal, Puesto→puesto, Jefe→jefe, Área→area. Al\n"
    "// usuario solo le falta agregar el equipo (y la Ip de Red /\n"
    "// Observaciones si hace falta). Es una carta NUEVA (cartaEditId\n"
    "// = null); el equipo, la Ip y las Observaciones se limpian para\n"
    "// no arrastrar restos de un borrador anterior de la Carta. La\n"
    "// Responsiva en sí no cambia: ni su formulario, ni su enlace por\n"
    "// WhatsApp, ni su lista.\n"
    "function respLeerForm() {\n"
    "  var d = {};\n"
    "  RESP_CAMPOS.forEach(function (c) {\n"
    "    var el = document.getElementById(c[0]);\n"
    "    d[RESP_DATOS_KEYS[c[0]]] = el ? el.value.trim() : '';\n"
    "  });\n"
    "  return d;\n"
    "}\n"
    "function respDatosCompletos(d) {\n"
    "  d = d || respLeerForm();\n"
    "  return ['nombre', 'colaborador', 'sucursal', 'puesto', 'jefe', 'area'].every(function (k) { return !!(d[k] && String(d[k]).trim()); });\n"
    "}\n"
    "function respActualizarBtnCarta() {\n"
    "  var btn = document.getElementById('btnRespACarta');\n"
    "  if (!btn) return;\n"
    "  btn.hidden = !respDatosCompletos();\n"
    "}\n"
    "async function respACarta(datos) {\n"
    "  var d = datos || respLeerForm();\n"
    "  if (!respDatosCompletos(d)) {\n"
    "    var faltan = [];\n"
    "    RESP_CAMPOS.forEach(function (c) {\n"
    "      if (!d[RESP_DATOS_KEYS[c[0]]]) faltan.push(c[1]);\n"
    "    });\n"
    "    showToast('Faltan: ' + faltan.join(', ') + '.');\n"
    "    return false;\n"
    "  }\n"
    "  showVista('carta');\n"
    "  // Esperar a que el folio quede asignado por la apertura normal\n"
    "  // (cartaAsignarFolio, nube o local): NO volver a llamarla, para\n"
    "  // no consumir dos folios si la primera aún está en curso (nube).\n"
    "  // En local el folio ya está puesto al volver de showVista.\n"
    "  for (var i = 0; i < 50; i++) {\n"
    "    var fEl = document.getElementById('fCa-folio');\n"
    "    if (fEl && fEl.value) break;\n"
    "    await new Promise(function (res) { setTimeout(res, 20); });\n"
    "  }\n"
    "  function set(id, val) { var el = document.getElementById(id); if (el) el.value = val || ''; }\n"
    "  set('fCa-nombre', d.nombre);\n"
    "  set('fCa-colaborador', d.colaborador);\n"
    "  set('fCa-sucursal', d.sucursal);\n"
    "  set('fCa-puesto', d.puesto);\n"
    "  set('fCa-area', d.area);\n"
    "  set('fCa-jefe', d.jefe);\n"
    "  set('fCa-ip', '');\n"
    "  set('fCa-observaciones', '');\n"
    "  cartaEqFilas = [cartaEqFilaVacia()];\n"
    "  cartaEqRender();\n"
    "  cartaEditId = null;\n"
    "  return true;\n"
    "}")

# --- (2d) respDespuesDeEnviar también actualiza el botón.
rep(
    "function respDespuesDeEnviar() {\n"
    "  respBorrarBorrador();\n"
    "  RESP_CAMPOS.forEach(function (c) {\n"
    "    var el = document.getElementById(c[0]);\n"
    "    if (el) { el.value = ''; el.classList.remove('campo-falta'); }\n"
    "  });\n"
    "}",
    "function respDespuesDeEnviar() {\n"
    "  respBorrarBorrador();\n"
    "  RESP_CAMPOS.forEach(function (c) {\n"
    "    var el = document.getElementById(c[0]);\n"
    "    if (el) { el.value = ''; el.classList.remove('campo-falta'); }\n"
    "  });\n"
    "  respActualizarBtnCarta();\n"
    "}")

# --- (2e) Handler del clic en la lista: data-resp-carta.
rep(
    "  var id = q('data-resp-wa') || q('data-resp-mail') || q('data-resp-xlsx') || q('data-resp-copy') || q('data-resp-archivar') || q('data-resp-restaurar');",
    "  var id = q('data-resp-wa') || q('data-resp-mail') || q('data-resp-xlsx') || q('data-resp-copy') || q('data-resp-archivar') || q('data-resp-restaurar') || q('data-resp-carta');")
rep(
    "  if (t.closest('[data-resp-xlsx]')) { respGuardarExcel(r); return; }",
    "  if (t.closest('[data-resp-xlsx]')) { respGuardarExcel(r); return; }\n"
    "  if (t.closest('[data-resp-carta]')) { respACarta(r.datos || {}); return; }")

# --- (2f) Listeners: botón del formulario y refresco al escribir.
rep(
    "document.getElementById('btnRespBlanco').addEventListener('click', function () { respEnviarEnBlanco(); });",
    "document.getElementById('btnRespBlanco').addEventListener('click', function () { respEnviarEnBlanco(); });\n"
    "document.getElementById('btnRespACarta').addEventListener('click', function () { respACarta(); });")
rep(
    "  document.getElementById('respFormBox').addEventListener(ev, function (e) {\n"
    "    var t = e.target;\n"
    "    if (!t || !t.classList) return;\n"
    "    t.classList.remove('campo-falta');\n"
    "  });",
    "  document.getElementById('respFormBox').addEventListener(ev, function (e) {\n"
    "    var t = e.target;\n"
    "    if (!t || !t.classList) return;\n"
    "    t.classList.remove('campo-falta');\n"
    "    respActualizarBtnCarta();\n"
    "  });")

# --- (2g) Al abrir la vista Responsiva, actualizar el botón.
rep(
    "  if (v === 'resp') { respCargarWa(); respCargarBorrador(); respSuscribir(); renderRespList(); }",
    "  if (v === 'resp') { respCargarWa(); respCargarBorrador(); respActualizarBtnCarta(); respSuscribir(); renderRespList(); }")

open(P, 'w', encoding='utf-8').write(s)
open(G, 'w', encoding='utf-8').write(g)
print('web 2.5.28 parcheada: index.html, build.gradle')
