# Parche web 2.5.29: (1) panel «Módulos» en Usuarios: el admin
# apaga/enciende cada una de las 9 secciones de Inicio (Por preparar,
# Recibir renta, Entrega Renta, Mantenimientos Preventivos, Responsiva,
# Acuse Sistemas, Carta Responsiva, Solucionar problemas y Ver pantalla
# remota como noveno módulo); (2) módulo apagado: botón oculto para el
# analista + guarda de ruta en showVista + expulsión en vivo si estaba
# dentro; el admin lo ve atenuado y marcado «Deshabilitado»; (3) config
# en Firestore config/modulos (mapa id -> true/false, lo ausente es
# activo) con suscripción en vivo y caché en localStorage; (4) reglas
# de Firestore para config/modulos; (5) versión 2.5.29 (versionCode 83).
# firebase.js SÍ cambia: hay que reconstruir el bundle con
# pnpm build:cloud y verificar el md5.
# Uso: python3 patch_20279_web.py (corre desde tests/)
import os

BASE = '/home/hatch/workspace/android/checklist-cloud'
P = os.path.join(BASE, 'www/index.html')
F = os.path.join(BASE, 'www/cloud/firebase.js')
R = os.path.join(BASE, 'firestore.rules')
G = os.path.join(BASE, 'android/app/build.gradle')
CL = os.path.join(BASE, 'docs/CHANGELOG.md')
DM = os.path.join(BASE, 'docs/DATA_MODEL.md')
s = open(P, encoding='utf-8').read()
f = open(F, encoding='utf-8').read()
r = open(R, encoding='utf-8').read()
g = open(G, encoding='utf-8').read()


def rep(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, 'NO ENCONTRADO x%d (esperado %d): %r' % (c, n, old[:140])
    s = s.replace(old, new)


def repf(old, new, n=1):
    global f
    c = f.count(old)
    assert c == n, 'FIREBASE NO ENCONTRADO x%d (esperado %d): %r' % (c, n, old[:140])
    f = f.replace(old, new)


def repr(old, new, n=1):
    global r
    c = r.count(old)
    assert c == n, 'RULES NO ENCONTRADO x%d (esperado %d): %r' % (c, n, old[:140])
    r = r.replace(old, new)


def repg(old, new, n=1):
    global g
    c = g.count(old)
    assert c == n, 'GRADLE NO ENCONTRADO x%d (esperado %d): %r' % (c, n, old[:140])
    g = g.replace(old, new)


# --- Versión 2.5.28 -> 2.5.29 (3 sitios) y gradle 82 -> 83.
rep('Versión 2.5.28', 'Versión 2.5.29', 2)
rep('Versión: 2.5.28', 'Versión: 2.5.29')
repg('versionCode 82', 'versionCode 83')
repg('versionName "2.5.28"', 'versionName "2.5.29"')

# --- (1) firebase.js: getModulos / setModulo / subscribeModulos.
repf(
    "async function setDeepseekKey(key) {\n"
    "  await setDoc(doc(db, 'config', 'ai'), { deepseekKey: key || '' }, { merge: true });\n"
    "}",
    "async function setDeepseekKey(key) {\n"
    "  await setDoc(doc(db, 'config', 'ai'), { deepseekKey: key || '' }, { merge: true });\n"
    "}\n"
    "\n"
    "// Módulos (2.5.29): el admin apaga/enciende cada sección en\n"
    "// config/modulos; todos los teléfonos leen el mismo documento. Se\n"
    "// guarda un mapa {preparar: true, rec: false, ...}; lo que no está\n"
    "// en el mapa se considera activo (por defecto todo activo).\n"
    "async function getModulos() {\n"
    "  const snap = await getDoc(doc(db, 'config', 'modulos'));\n"
    "  return snap.exists() ? (snap.data() || {}) : {};\n"
    "}\n"
    "async function setModulo(id, activo) {\n"
    "  const patch = {};\n"
    "  patch[id] = !!activo;\n"
    "  await setDoc(doc(db, 'config', 'modulos'), patch, { merge: true });\n"
    "}\n"
    "function subscribeModulos(cb) {\n"
    "  return onSnapshot(\n"
    "    doc(db, 'config', 'modulos'),\n"
    "    (snap) => cb(snap.exists() ? (snap.data() || {}) : {}),\n"
    "    (err) => console.warn('[Cloud] Error en snapshot de módulos:', err)\n"
    "  );\n"
    "}")
repf("  setDeepseekKey,\n", "  setDeepseekKey,\n  getModulos,\n  setModulo,\n  subscribeModulos,\n")

# --- (2) firestore.rules: match /config/modulos (misma forma que /config/ai).
repr(
    "    match /config/ai {\n"
    "      allow read: if isActive();\n"
    "      allow create, update: if isAdmin();\n"
    "      allow delete: if false;\n"
    "    }",
    "    match /config/ai {\n"
    "      allow read: if isActive();\n"
    "      allow create, update: if isAdmin();\n"
    "      allow delete: if false;\n"
    "    }\n"
    "\n"
    "    // Módulos (2.5.29): el admin apaga/enciende cada sección en\n"
    "    // config/modulos y todos los teléfonos leen el mismo documento.\n"
    "    match /config/modulos {\n"
    "      allow read: if isActive();\n"
    "      allow create, update: if isAdmin();\n"
    "      allow delete: if false;\n"
    "    }")

# --- (3a) CSS: botón de módulo apagado (solo lo ve el admin).
rep("  .menu-btn.dark { background: #0C322C; }",
    "  .menu-btn.dark { background: #0C322C; }\n"
    "  .menu-btn.modulo-off { opacity: .45; }\n"
    "  .menu-btn.modulo-off small::after { content: ' · Deshabilitado'; font-weight: 700; }")

# --- (3b) Panel «Módulos» en Usuarios, tras el panel de claves de IA.
rep(
    "      <div class=\"actions\"><button class=\"btn-green\" id=\"btnAiGuardarDs\">Guardar clave</button><button class=\"btn-ghost\" id=\"btnAiQuitarDs\">Quitar clave</button></div>\n"
    "    </div>",
    "      <div class=\"actions\"><button class=\"btn-green\" id=\"btnAiGuardarDs\">Guardar clave</button><button class=\"btn-ghost\" id=\"btnAiQuitarDs\">Quitar clave</button></div>\n"
    "    </div>\n"
    "    <div class=\"panel\">\n"
    "      <b>🧩 Módulos</b>\n"
    "      <div class=\"share-note\">Apaga un módulo y desaparece de Inicio para los usuarios (el administrador lo sigue viendo, atenuado y marcado «Deshabilitado»). Al volver a encenderlo aparece de nuevo en todos los teléfonos.</div>\n"
    "      <div id=\"modulosList\"><div class=\"empty\">Cargando…</div></div>\n"
    "    </div>")

# --- (3c) Lógica de módulos, tras refreshMantAccess().
rep(
    "function refreshMantAccess() {\n"
    "  var b = mantBloqueado();\n"
    "  var go = document.getElementById('btnGoMant');\n"
    "  if (go) go.disabled = b;\n"
    "  // (269) La pestaña de Mantenimientos ya no existe (barra superior\n"
    "  // solo Inicio y Equipo): el bloqueo se refleja en la tarjeta de\n"
    "  // Inicio, que es la única entrada a la sección.\n"
    "}",
    "function refreshMantAccess() {\n"
    "  var b = mantBloqueado();\n"
    "  var go = document.getElementById('btnGoMant');\n"
    "  if (go) go.disabled = b;\n"
    "  // (269) La pestaña de Mantenimientos ya no existe (barra superior\n"
    "  // solo Inicio y Equipo): el bloqueo se refleja en la tarjeta de\n"
    "  // Inicio, que es la única entrada a la sección.\n"
    "}\n"
    "// (279) Módulos activables por el admin: las 9 secciones de Inicio\n"
    "// que el admin puede apagar en Usuarios. La config vive en\n"
    "// config/modulos (mapa id -> true/false; lo que no está en el mapa\n"
    "// se considera activo, así por defecto TODO está activo). Sin\n"
    "// conexión se usa el último estado conocido en localStorage. El\n"
    "// admin ve todos los botones (el apagado, atenuado y marcado\n"
    "// «Deshabilitado»); al usuario normal el botón le desaparece y la\n"
    "// guarda de ruta en showVista lo devuelve a Inicio si intenta entrar.\n"
    "var MODULOS = [\n"
    "  { id: 'preparar', vista: 'preparar', btn: 'btnGoPreparar', view: 'viewPreparar', nombre: 'Por preparar' },\n"
    "  { id: 'rec', vista: 'rec', btn: 'btnGoRec', view: 'viewRenta-rec', nombre: 'Recibir renta' },\n"
    "  { id: 'for', vista: 'for', btn: 'btnGoFor', view: 'viewRenta-for', nombre: 'Entrega Renta' },\n"
    "  { id: 'mant', vista: 'mant', btn: 'btnGoMant', view: 'viewMant', nombre: 'Mantenimientos Preventivos' },\n"
    "  { id: 'resp', vista: 'resp', btn: 'btnGoResp', view: 'viewResp', nombre: 'Responsiva' },\n"
    "  { id: 'acuse', vista: 'acuse', btn: 'btnGoAcuse', view: 'viewAcuse', nombre: 'Acuse Sistemas' },\n"
    "  { id: 'carta', vista: 'carta', btn: 'btnGoCarta', view: 'viewCarta', nombre: 'Carta Responsiva' },\n"
    "  { id: 'solucionar', vista: 'solucionar', btn: 'btnGoSolucionar', view: 'viewSolucionar', nombre: 'Solucionar problemas' },\n"
    "  { id: 'remoto', vista: 'remoto', btn: 'btnGoRemoto', view: 'viewRemoto', nombre: 'Ver pantalla remota' },\n"
    "];\n"
    "var VISTA_MODULO = {};\n"
    "MODULOS.forEach(function (m) { VISTA_MODULO[m.vista] = m.id; });\n"
    "var MODULOS_CACHE_KEY = 'checklist-modulos-v1';\n"
    "var modulosConfig = null; // null = aún sin leer: todo activo.\n"
    "function modulosLeerCache() {\n"
    "  try {\n"
    "    var c = localStorage.getItem(MODULOS_CACHE_KEY);\n"
    "    if (c) { modulosConfig = JSON.parse(c); return true; }\n"
    "  } catch (e) { /* caché corrupta: se ignora */ }\n"
    "  return false;\n"
    "}\n"
    "modulosLeerCache();\n"
    "function moduloActivo(id) {\n"
    "  return !(modulosConfig && modulosConfig[id] === false);\n"
    "}\n"
    "function refreshModulosAccess() {\n"
    "  var isAdmin = cloudRole === 'admin';\n"
    "  MODULOS.forEach(function (m) {\n"
    "    var b = document.getElementById(m.btn);\n"
    "    if (!b) return;\n"
    "    var activo = moduloActivo(m.id);\n"
    "    if (isAdmin) {\n"
    "      b.hidden = false;\n"
    "      b.classList.toggle('modulo-off', !activo);\n"
    "    } else {\n"
    "      b.hidden = !activo;\n"
    "      b.classList.toggle('modulo-off', false);\n"
    "    }\n"
    "  });\n"
    "}\n"
    "function renderModulosPanel() {\n"
    "  var box = document.getElementById('modulosList');\n"
    "  if (!box) return;\n"
    "  if (!CLOUD_ENABLED || cloudRole !== 'admin') { box.innerHTML = ''; return; }\n"
    "  box.innerHTML = MODULOS.map(function (m) {\n"
    "    var activo = moduloActivo(m.id);\n"
    "    return '<div class=\"row\" style=\"align-items:center\"><b style=\"flex:1\">' + esc(m.nombre) + '</b>' +\n"
    "      '<span class=\"badge ' + (activo ? 'b-listo' : 'b-prep') + '\">' + (activo ? 'Activo' : 'Deshabilitado') + '</span> ' +\n"
    "      '<button class=\"btn-ghost\" data-modulo-toggle=\"' + m.id + '\">' + (activo ? 'Desactivar' : 'Activar') + '</button></div>';\n"
    "  }).join('');\n"
    "}\n"
    "function modulosAplicar(d) {\n"
    "  modulosConfig = d || {};\n"
    "  try { localStorage.setItem(MODULOS_CACHE_KEY, JSON.stringify(modulosConfig)); } catch (e) { /* sin almacenamiento */ }\n"
    "  refreshModulosAccess();\n"
    "  renderModulosPanel();\n"
    "  // (279) Si el usuario estaba dentro de un módulo que acaban de\n"
    "  // apagar, se le saca a Inicio con el aviso (igual que el bloqueo\n"
    "  // de Mantenimientos en vivo).\n"
    "  if (cloudRole !== 'admin') {\n"
    "    for (var i = 0; i < MODULOS.length; i++) {\n"
    "      var vw = document.getElementById(MODULOS[i].view);\n"
    "      if (!moduloActivo(MODULOS[i].id) && vw && !vw.hidden) {\n"
    "        showToast('Este módulo fue desactivado por el administrador.');\n"
    "        showVista('inicio');\n"
    "        break;\n"
    "      }\n"
    "    }\n"
    "  }\n"
    "}\n"
    "async function loadModulos() {\n"
    "  if (!modulosConfig) modulosLeerCache();\n"
    "  refreshModulosAccess();\n"
    "  renderModulosPanel();\n"
    "  if (CLOUD_ENABLED && window.Cloud && window.Cloud.getModulos) {\n"
    "    try { var d = await window.Cloud.getModulos(); if (d) modulosAplicar(d); } catch (e) { /* sin conexión: queda el caché */ }\n"
    "  }\n"
    "}")

# --- (3d) Guarda de ruta en showVista + refresco al volver a Inicio.
rep(
    "  if (v === 'mant' && mantBloqueado()) { showToast('El acceso a Mantenimientos está bloqueado por el administrador.'); v = 'inicio'; }",
    "  if (v === 'mant' && mantBloqueado()) { showToast('El acceso a Mantenimientos está bloqueado por el administrador.'); v = 'inicio'; }\n"
    "  // (279) Módulo desactivado por el admin: el usuario normal vuelve\n"
    "  // a Inicio con aviso; el admin sí puede entrar (lo ve atenuado\n"
    "  // en Inicio). Las entradas directas (pase Responsiva -> Carta,\n"
    "  // sugerencia del chat a remoto) pasan por aquí, así que quedan\n"
    "  // cubiertas.\n"
    "  if (VISTA_MODULO[v] && cloudRole !== 'admin' && !moduloActivo(VISTA_MODULO[v])) { showToast('Este módulo está desactivado por el administrador.'); v = 'inicio'; }\n"
    "  if (v === 'inicio') refreshModulosAccess();")

# --- (3e) applyRoleUI también refresca los módulos.
rep(
    "  if (cloudUser) document.getElementById('sessionUser').textContent = (cloudUser.nombre || cloudUser.email) + (cloudRole ? ' · ' + (cloudRole === 'admin' ? 'Administrador' : 'Usuario') : '');\n"
    "  refreshMantAccess();",
    "  if (cloudUser) document.getElementById('sessionUser').textContent = (cloudUser.nombre || cloudUser.email) + (cloudRole ? ' · ' + (cloudRole === 'admin' ? 'Administrador' : 'Usuario') : '');\n"
    "  refreshMantAccess();\n"
    "  refreshModulosAccess();")

# --- (3f) renderUsuarios carga los módulos (panel solo para admin).
rep(
    "    loadAiKey().then(refreshAiStatus);\n"
    "    refreshAiStatus();",
    "    loadAiKey().then(refreshAiStatus);\n"
    "    refreshAiStatus();\n"
    "    loadModulos();")

# --- (3g) Declaración de la suscripción de módulos.
rep("var cloudMantUnsub = null;",
    "var cloudMantUnsub = null;\n"
    "var cloudModulosUnsub = null;  // (279) suscripción en vivo a config/modulos")

# --- (3h) Baja de la suscripción al cerrar sesión (onAuthChanged).
rep(
    "    if (cloudMantUnsub) { cloudMantUnsub(); cloudMantUnsub = null; }\n"
    "    if (cloudUserUnsub) { cloudUserUnsub(); cloudUserUnsub = null; }\n"
    "    mantenimientos = [];\n"
    "    detectados = [];",
    "    if (cloudMantUnsub) { cloudMantUnsub(); cloudMantUnsub = null; }\n"
    "    if (cloudModulosUnsub) { cloudModulosUnsub(); cloudModulosUnsub = null; }\n"
    "    if (cloudUserUnsub) { cloudUserUnsub(); cloudUserUnsub = null; }\n"
    "    mantenimientos = [];\n"
    "    detectados = [];")

# --- (3i) Baja de la suscripción en el botón Salir.
rep(
    "  if (cloudMantUnsub) { cloudMantUnsub(); cloudMantUnsub = null; }\n"
    "  if (cloudUserUnsub) { cloudUserUnsub(); cloudUserUnsub = null; }\n"
    "  mantenimientos = [];\n"
    "  cloudUser = null; cloudRole = null; sessionPassword = null;",
    "  if (cloudMantUnsub) { cloudMantUnsub(); cloudMantUnsub = null; }\n"
    "  if (cloudModulosUnsub) { cloudModulosUnsub(); cloudModulosUnsub = null; }\n"
    "  if (cloudUserUnsub) { cloudUserUnsub(); cloudUserUnsub = null; }\n"
    "  mantenimientos = [];\n"
    "  cloudUser = null; cloudRole = null; sessionPassword = null;")

# --- (3j) Suscripción en vivo al entrar + primera lectura.
rep(
    "        if (!antes && cloudUser.mantBloqueado && !document.getElementById('viewMant').hidden) {\n"
    "          showToast('El acceso a Mantenimientos está bloqueado por el administrador.');\n"
    "          showVista('inicio');\n"
    "        }\n"
    "      });\n"
    "    }\n"
    "    startEquipo();",
    "        if (!antes && cloudUser.mantBloqueado && !document.getElementById('viewMant').hidden) {\n"
    "          showToast('El acceso a Mantenimientos está bloqueado por el administrador.');\n"
    "          showVista('inicio');\n"
    "        }\n"
    "      });\n"
    "    }\n"
    "    // (279) Módulos: suscripción en vivo a config/modulos; al\n"
    "    // cambiar, se aplica en todos los teléfonos al instante.\n"
    "    if (window.Cloud.subscribeModulos) {\n"
    "      if (cloudModulosUnsub) cloudModulosUnsub();\n"
    "      cloudModulosUnsub = window.Cloud.subscribeModulos(function (d) { modulosAplicar(d); });\n"
    "    }\n"
    "    loadModulos();\n"
    "    startEquipo();")

# --- (3k) Interruptor por módulo (delegado en el panel).
rep(
    "document.getElementById('btnAiQuitarDs').addEventListener('click', function () {\n"
    "  // Confirmación inline (251): solo con Sí se quita la clave de DeepSeek.\n"
    "  showConfirm('¿Quitar la clave de DeepSeek? Si Gemini falla, la IA dejará de tener respaldo.').then(function (ok) {\n"
    "    if (!ok) return;\n"
    "    window.Cloud.setDeepseekKey('').then(function () { aiKeyDs = ''; refreshAiStatus(); }).catch(function () { showToast('No se pudo quitar la clave. Revisa tu conexión.'); });\n"
    "  });\n"
    "});",
    "document.getElementById('btnAiQuitarDs').addEventListener('click', function () {\n"
    "  // Confirmación inline (251): solo con Sí se quita la clave de DeepSeek.\n"
    "  showConfirm('¿Quitar la clave de DeepSeek? Si Gemini falla, la IA dejará de tener respaldo.').then(function (ok) {\n"
    "    if (!ok) return;\n"
    "    window.Cloud.setDeepseekKey('').then(function () { aiKeyDs = ''; refreshAiStatus(); }).catch(function () { showToast('No se pudo quitar la clave. Revisa tu conexión.'); });\n"
    "  });\n"
    "});\n"
    "// (279) Módulos: interruptor por módulo (solo admin; el panel solo\n"
    "// se renderiza para el admin en renderModulosPanel).\n"
    "document.getElementById('modulosList').addEventListener('click', function (e) {\n"
    "  var b = e.target.closest('[data-modulo-toggle]');\n"
    "  if (!b) return;\n"
    "  var id = b.getAttribute('data-modulo-toggle');\n"
    "  var nuevo = !moduloActivo(id);\n"
    "  if (!window.Cloud || !window.Cloud.setModulo) { showToast('Sin conexión a la nube.'); return; }\n"
    "  window.Cloud.setModulo(id, nuevo).then(function () {\n"
    "    var patch = {};\n"
    "    patch[id] = nuevo;\n"
    "    modulosAplicar(Object.assign({}, modulosConfig || {}, patch));\n"
    "    showToast(nuevo ? 'Módulo activado: ya se ve para los usuarios.' : 'Módulo desactivado: ya no se ve para los usuarios.');\n"
    "  }).catch(function () { showToast('No se pudo cambiar el módulo. Revisa tu conexión.'); });\n"
    "});")

open(P, 'w', encoding='utf-8').write(s)
open(F, 'w', encoding='utf-8').write(f)
open(R, 'w', encoding='utf-8').write(r)
open(G, 'w', encoding='utf-8').write(g)
print('www/index.html, firebase.js, firestore.rules y build.gradle parcheados')

# --- CHANGELOG: entrada 2.5.29 (antes de 2.5.28; idempotente).
cl = open(CL, encoding='utf-8').read()
if '## 2.5.29 — 2026-12-05' in cl:
    print('CHANGELOG.md: la entrada 2.5.29 ya existe, no se duplica')
else:
    assert '\n## 2.5.28 — 2026-12-05\n' in cl, 'no se encontró el encabezado 2.5.28'
    import hashlib
    md5html = hashlib.md5(s.encode('utf-8')).hexdigest()
    entry = """## 2.5.29 — 2026-12-05

- **Módulos activables por el admin.** En Usuarios hay un panel nuevo «🧩 Módulos» con un interruptor por cada una de las 9 secciones de Inicio — Por preparar, Recibir renta, Entrega Renta, Mantenimientos Preventivos, Responsiva, Acuse Sistemas, Carta Responsiva, Solucionar problemas y Ver pantalla remota — incluida «Ver pantalla remota» como noveno módulo. Al apagar un módulo, su botón desaparece de Inicio para los usuarios normales (analistas) y la guarda de ruta lo devuelve a Inicio con aviso si intenta entrar por enlace directo (pase Responsiva → Carta, sugerencia del chat a remoto); si estaba dentro del módulo cuando se apaga, se le saca a Inicio en vivo. El admin sigue viendo todos los botones: el apagado va atenuado y marcado «Deshabilitado», y puede entrar en él. Al volver a encenderlo aparece de nuevo en todos los teléfonos al instante. La config vive en el documento nuevo `config/modulos` (mapa id → true/false; lo ausente es activo, así por defecto todo está activo; reglas publicadas: lectura para activos, escritura solo admin), con suscripción en vivo y último estado conocido en localStorage si no hay conexión.
- Tests `tests/test20279.js`: **PENDIENTE**. Bundle de Firebase CON cambio (funciones nuevas getModulos/setModulo/subscribeModulos en firebase.js), md5 PENDIENTE; `www/index.html` md5 `%s`. Versión 2.5.29 visible en los 3 sitios de la app (login, Acerca de y resumen del chat); `versionCode 83` en `android/app/build.gradle`. Nada probado aún en teléfono real: apagar un módulo y confirmar que desaparece en el teléfono de un analista, volver a activarlo desde el admin.

""" % md5html
    cl = cl.replace('\n## 2.5.28 — 2026-12-05\n', '\n' + entry + '## 2.5.28 — 2026-12-05\n', 1)
    open(CL, 'w', encoding='utf-8').write(cl)
    print('CHANGELOG.md: entrada 2.5.29 agregada (md5 html %s)' % md5html)

# --- DATA_MODEL: sección config/modulos (tras config/ai; idempotente).
dm = open(DM, encoding='utf-8').read()
if '## `config/modulos`' in dm:
    print('DATA_MODEL.md: la sección config/modulos ya existe, no se duplica')
else:
    anchor = "Lectura para activos; escritura solo admin; nunca se borra por reglas.\nVer `docs/SETUP_FIREBASE.md` § 7.\n\n## `loginAttempts/{uid}` — intentos de acceso"
    assert anchor in dm, 'no se encontró el ancla de config/ai en DATA_MODEL.md'
    sec = """Lectura para activos; escritura solo admin; nunca se borra por reglas.
Ver `docs/SETUP_FIREBASE.md` § 7.

## `config/modulos` — módulos activos (2.5.29)

| Campo | Tipo / valor |
|---|---|
| `<id de módulo>` | boolean. `false` = módulo desactivado. Claves: `preparar`, `rec`, `for`, `mant`, `resp`, `acuse`, `carta`, `solucionar`, `remoto`. Lo ausente es activo. |

Lectura para activos; escritura solo admin; nunca se borra por reglas.
El admin lo cambia desde el panel «Módulos» en Usuarios; la app se
suscribe en vivo y guarda el último estado en localStorage.

## `loginAttempts/{uid}` — intentos de acceso"""
    dm = dm.replace(anchor, sec, 1)
    open(DM, 'w', encoding='utf-8').write(dm)
    print('DATA_MODEL.md: sección config/modulos agregada')
