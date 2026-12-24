
// Avisos y confirmaciones sin diálogos nativos (251): los diálogos
// nativos del navegador roban el foco en el escritorio y podían dejar
// los campos sin tecleo; a partir de aquí todo aviso es un toast
// in-app y toda confirmación es un modal inline propio. El toast no es
// modal, no bloquea la ejecución y nunca recibe el foco: solo se
// muestra ~3 s y se auto-oculta. El modal solo recibe el foco cuando
// el usuario hace clic en él; al cerrarlo no se fuerza el foco a
// ningún lado.
function showToast(msg) {
  var t = document.getElementById('toast');
  if (!t) return;
  t.textContent = String(msg == null ? '' : msg);
  t.hidden = false;
  if (window._toastTimer) clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(function () { t.hidden = true; }, 3000);
}
function showConfirm(msg) {
  return new Promise(function (resolve) {
    var m = document.getElementById('confirmModal');
    var msgEl = document.getElementById('confirmMsg');
    var yes = document.getElementById('confirmYes');
    var no = document.getElementById('confirmNo');
    if (!m || !msgEl || !yes || !no) { resolve(false); return; }
    msgEl.textContent = String(msg == null ? '' : msg);
    m.hidden = false;
    function done(v) { m.hidden = true; yes.onclick = null; no.onclick = null; resolve(v); }
    yes.onclick = function () { done(true); };
    no.onclick = function () { done(false); };
  });
}
function showPrompt(msg, valorInicial) {
  return new Promise(function (resolve) {
    var m = document.getElementById('promptModal');
    var msgEl = document.getElementById('promptMsg');
    var inp = document.getElementById('promptInput');
    var ok = document.getElementById('promptOk');
    var cancel = document.getElementById('promptCancel');
    if (!m || !msgEl || !inp || !ok || !cancel) { resolve(null); return; }
    msgEl.textContent = String(msg == null ? '' : msg);
    inp.value = String(valorInicial == null ? '' : valorInicial);
    m.hidden = false;
    function done(v) { m.hidden = true; ok.onclick = null; cancel.onclick = null; resolve(v); }
    ok.onclick = function () { done(inp.value); };
    cancel.onclick = function () { done(null); };
  });
}
// Diagnóstico de foco (251): línea en Acerca de que muestra si el
// documento tiene el foco y qué elemento está activo, actualizada en
// cada render y cuando el foco entra o sale de la ventana.
function updateFocusDiag() {
  var el = document.getElementById('focusDiag');
  if (!el) return;
  var has = (typeof document.hasFocus === 'function') ? document.hasFocus() : true;
  var ae = document.activeElement;
  var id = (ae && ae.id) ? ae.id : 'ninguno';
  el.textContent = 'Foco: ' + (has ? 'sí' : 'no') + ' · Elemento activo: ' + id;
}
if (typeof window.addEventListener === 'function') {
  window.addEventListener('focus', updateFocusDiag);
  window.addEventListener('blur', updateFocusDiag);
}
// (269) Al recuperar conexión, reintentar los acuses y cartas
// guardados en el teléfono y marcados pendientes de sincronizar.
if (typeof window.addEventListener === 'function') {
  window.addEventListener('online', function () { acuseReintentarPendientes(); cartaReintentarPendientes(); });
}
var LS_KEY = 'checklist-soporte-v1';
var GROUPS = { hardware: 'Equipo y hardware', software: 'Software', datos: 'Datos del usuario' };
var GROUP_ORDER = ['hardware', 'software', 'datos'];

function uid() { return 'id' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

function defaultTemplate() {
  return [
    { id: 't1', group: 'hardware', text: 'Equipo enciende y sin daños físicos' },
    { id: 't2', group: 'hardware', text: 'Teclado, pantalla y puertos funcionando' },
    { id: 't3', group: 'hardware', text: 'Batería y cargador en buen estado' },
    { id: 't4', group: 'hardware', text: 'Etiqueta de inventario y número de serie registrados' },
    { id: 't26', group: 'hardware', text: 'Limpieza física del equipo', reassignOnly: true },
    { id: 't6', group: 'software', text: 'Sistema operativo actualizado' },
    { id: 't7', group: 'software', text: 'Antivirus instalado y actualizado' },
    { id: 't8', group: 'software', text: 'Office instalado y activado', options: ['Office 365', 'LibreOffice'] },
    { id: 't9', group: 'software', text: 'Impresoras configuradas' },
    { id: 't10', group: 'software', text: 'VPN configurada (opcional)', optional: true },
    { id: 't11', group: 'software', text: 'Inicio rápido de Windows desactivado' },
    { id: 't12', group: 'software', text: 'Equipo registrado en Invgate' },
    { id: 't18', group: 'software', text: 'Google Chrome instalado' },
    { id: 't19', group: 'software', text: 'Adobe Reader instalado' },
    { id: 't20', group: 'software', text: 'WinRAR instalado' },
    { id: 't21', group: 'software', text: 'Sistema Lapi Fox configurado (opcional)', optional: true },
    { id: 't22', group: 'software', text: 'Alfaweb configurado' },
    { id: 't23', group: 'software', text: 'Alfaprinter instalado (opcional)', optional: true },
    { id: 't24', group: 'software', text: 'Accesos directos: historia clínica y estudios de gabinete' },
    { id: 't25', group: 'software', text: 'AnyDesk Gris instalado' },
    { id: 't13', group: 'datos', text: 'Cuenta de correo creada' },
    { id: 't15', group: 'datos', text: 'Contraseña inicial entregada al usuario' },
    { id: 't16', group: 'datos', text: 'Archivos y perfil del usuario migrados' },
    { id: 't17', group: 'datos', text: 'Firma de resguardo recabada' }
  ];
}

var state = load();
if (!Array.isArray(state.renta)) state.renta = [];
migrateTemplate();
function migrateTemplate() {
  if (state.templateVersion === 3) return;
  var oldIds = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10', 't11', 't12', 't13', 't14', 't15', 't16', 't17', 't18', 't19', 't20', 't21', 't22', 't23', 't24', 't25'];
  var newIds = {};
  defaultTemplate().forEach(function (t) { newIds[t.id] = true; });
  var custom = (state.template || []).filter(function (t) { return oldIds.indexOf(t.id) === -1 && !newIds[t.id]; });
  state.template = defaultTemplate().concat(custom);
  state.templateVersion = 3;
  save();
}
function load() {
  try {
    var raw = localStorage.getItem(LS_KEY);
    if (raw) { var s = JSON.parse(raw); if (s.template && s.preparations) return s; }
  } catch (e) {}
  return { template: defaultTemplate(), preparations: [] };
}
function save() { localStorage.setItem(LS_KEY, JSON.stringify(state)); }

// ---------- Nube (Firebase) ----------
// Con config real: login obligatorio y renta sincronizada. Sin config real
// (PLACEHOLDER): modo local, igual que la 1.8.
var CLOUD_ENABLED = !!(window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey && window.FIREBASE_CONFIG.apiKey !== 'TU_API_KEY');
var cloudUser = null;
var cloudRole = null;
var sessionPassword = null;
var cloudUnsub = null;
var lastUsers = [];
var MIG_KEY = 'checklist-soporte-migrado-v2';

function rentaToCloudDoc(rec) {
  return {
    id: rec.id, tipo: rec.tipo, modelo: rec.modelo || '', inventario: rec.inventario || '',
    capacidad: rec.capacidad || '', cpu: rec.cpu || '',
    accesorios: rec.accesorios || {}, sinDanos: !!rec.sinDanos, danos: rec.danos || '',
    obs: rec.obs || '', estado: rec.estado || 'recibido',
    fotoDanos: (rec.fotoDanos && rec.fotoDanos.length <= 700000) ? rec.fotoDanos : '', danosIA: rec.danosIA || '',
    entregados: rec.entregados || {}, flujo: rec.flujo || 'rec',
    recibidoPor: rec.recibidoPor || '', entregadoPor: rec.entregadoPor || '', entregadoAt: rec.entregadoAt || null,
    createdAt: rec.createdAt || Date.now(),
    creadoPor: rec.creadoPor || (cloudUser ? { uid: cloudUser.uid, email: cloudUser.email } : null),
    updatedAt: Date.now()
  };
}
function rentaFromCloud(doc) {
  return {
    id: doc.id, tipo: doc.tipo, modelo: doc.modelo || '', inventario: doc.inventario || '',
    capacidad: doc.capacidad || '', cpu: doc.cpu || '',
    accesorios: doc.accesorios || {}, sinDanos: doc.sinDanos !== false, danos: doc.danos || '',
    obs: doc.obs || '', estado: doc.estado || 'recibido',
    entregados: doc.entregados || {}, flujo: doc.flujo || 'rec',
    createdAt: doc.createdAt || 0,
    creadoPor: doc.creadoPor || null,
    recibidoPor: doc.recibidoPor || '', entregadoPor: doc.entregadoPor || '', entregadoAt: doc.entregadoAt || null
  };
}
function cloudUpsert(rec) {
  if (!CLOUD_ENABLED || !cloudUser || !window.Cloud) return;
  window.Cloud.upsertRenta(rentaToCloudDoc(rec)).catch(function (e) { console.warn('No se pudo guardar en la nube', e); });
}

// Inteligencia artificial: la app le pregunta por internet con la clave que
// el admin guarda en Usuarios. Gemini es gratis; DeepSeek es el respaldo y
// cobra por uso (muy barato). Ambos modelos tienen visión.
var AI_MODEL = 'gemini-3.8-flash';
var AI_MODEL_FALLBACK = 'gemini-flash-latest';
var aiKey = '';
var aiKeyDs = '';
// Ollama en un servidor: proveedor elegido por el admin en
// Usuarios y guardado en Firestore config/ai (provider/ollamaUrl/
// ollamaModel). 'nube' = Gemini/DeepSeek como hasta ahora.
var aiProvider = 'nube';
var ollamaUrl = '';
var ollamaModel = '';
var aiBusy = false;
var aiAnswers = {};
async function loadAiKey() {
  if (!CLOUD_ENABLED || !cloudUser || !window.Cloud || !window.Cloud.getAiKey) return;
  try { aiKey = await window.Cloud.getAiKey() || ''; } catch (e) { aiKey = ''; }
  try { if (window.Cloud.getDeepseekKey) aiKeyDs = await window.Cloud.getDeepseekKey() || ''; } catch (e) { aiKeyDs = ''; }
  try {
    if (window.Cloud.getAiProviderConfig) {
      var cfg = await window.Cloud.getAiProviderConfig();
      aiProvider = cfg && cfg.provider === 'ollama' ? 'ollama' : 'nube';
      ollamaUrl = (cfg && cfg.ollamaUrl) || '';
      ollamaModel = (cfg && cfg.ollamaModel) || '';
    }
  } catch (e) { aiProvider = 'nube'; ollamaUrl = ''; ollamaModel = ''; }
  refreshAiStatus();
}
function refreshAiStatus() {
  var el = document.getElementById('aiKeyStatus');
  if (el) el.textContent = aiKey ? 'Clave guardada ✓ — la IA ya funciona en todos los teléfonos.' : 'Sin clave guardada: la IA no funciona hasta que guardes una.';
  var elDs = document.getElementById('aiKeyDsStatus');
  if (elDs) elDs.textContent = aiKeyDs ? 'Clave de DeepSeek guardada ✓ — entra si Gemini falla.' : 'Sin clave de DeepSeek guardada.';
  var selP = document.getElementById('fAiProvider');
  if (selP) selP.value = aiProvider;
  var inUrl = document.getElementById('fOllamaUrl');
  if (inUrl && document.activeElement !== inUrl) inUrl.value = ollamaUrl;
  var inModel = document.getElementById('fOllamaModel');
  if (inModel && document.activeElement !== inModel) inModel.value = ollamaModel;
  var elOl = document.getElementById('ollamaStatus');
  if (elOl) elOl.textContent = aiProvider === 'ollama'
    ? (ollamaUrl && ollamaModel
        ? 'Ollama elegido ✓ — servidor ' + ollamaUrl + ', modelo ' + ollamaModel + '. Si no responde, cae a Gemini/DeepSeek y avisa.'
        : 'Ollama elegido, pero falta la dirección o el modelo: mientras tanto la app usa Gemini/DeepSeek.')
    : 'Ollama no está elegido: la app usa Gemini/DeepSeek.';
}
// ¿Hay alguna IA utilizable? (claves de nube u Ollama configurado)
function aiDisponible() {
  return !!(aiKey || aiKeyDs || (aiProvider === 'ollama' && ollamaUrl && ollamaModel));
}
// Dirección del servidor tal como la escribió el admin -> base limpia:
// sin espacios, con http:// si no trae esquema y sin diagonal final.
function normalizeOllamaUrl(u) {
  u = String(u || '').trim();
  if (!u) return '';
  if (!/^https?:\/\//i.test(u)) u = 'http://' + u;
  return u.replace(/\/+$/, '');
}
// fetch con límite de tiempo (el servidor local puede tardar en
// responder la primera vez que carga el modelo, pero no para siempre).
async function fetchConTimeout(url, opts, ms) {
  opts = opts || {};
  if (typeof AbortController !== 'undefined') {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, ms);
    opts.signal = ctrl.signal;
    try { return await fetch(url, opts); } finally { clearTimeout(timer); }
  }
  return fetch(url, opts);
}
// Modelos instalados en el servidor (botón «Probar conexión»).
async function ollamaListModels(url) {
  var base = normalizeOllamaUrl(url);
  if (!base) { var e0 = new Error('ollama-sin-url'); e0.provider = 'ollama'; throw e0; }
  var res;
  try {
    res = await fetchConTimeout(base + '/api/tags', { method: 'GET' }, 8000);
  } catch (e) {
    var e1 = new Error('ollama-sin-respuesta'); e1.provider = 'ollama'; throw e1;
  }
  if (!res.ok) {
    var e2 = new Error('ollama-http-' + res.status); e2.provider = 'ollama'; e2.status = res.status; throw e2;
  }
  var data = await res.json();
  var models = (data && data.models) || [];
  return models.map(function (m) { return m && (m.name || m.model); }).filter(Boolean);
}
// Pregunta al servidor Ollama (POST /api/chat, sin streaming). Si hay
// foto se manda en base64: solo la entienden los modelos con visión;
// si el modelo no la acepta, el error cae al respaldo de nube.
async function askOllama(prompt, imageDataUrl) {
  var base = normalizeOllamaUrl(ollamaUrl);
  if (!base || !ollamaModel) { var e0 = new Error('ollama-sin-config'); e0.provider = 'ollama'; throw e0; }
  var msg = { role: 'user', content: prompt };
  if (imageDataUrl) {
    var m = /^data:image\/[a-z]+;base64,(.*)$/.exec(imageDataUrl || '');
    if (m) msg.images = [m[1]];
  }
  var res;
  try {
    res = await fetchConTimeout(base + '/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: ollamaModel, messages: [msg], stream: false, options: { temperature: 0.4, num_predict: 600 } })
    }, 90000);
  } catch (e) {
    var e1 = new Error('ollama-sin-respuesta'); e1.provider = 'ollama'; throw e1;
  }
  if (!res.ok) {
    var detalle = '';
    try { var d = await res.json(); if (d && d.error) detalle = String(d.error); } catch (e3) {}
    var e2 = new Error('ollama-http-' + res.status + (detalle ? ': ' + detalle : ''));
    e2.provider = 'ollama'; e2.status = res.status; e2.apiMessage = detalle; throw e2;
  }
  var data = await res.json();
  var txt = data && data.message && data.message.content;
  txt = (txt || '').trim();
  if (!txt) { var e4 = new Error('ollama-vacio'); e4.provider = 'ollama'; throw e4; }
  return txt;
}
// Entrada única de la IA: si el admin eligió Ollama en un servidor, se
// le pregunta a él primero; si no responde (apagado, fuera de la red,
// modelo no instalado, tarda demasiado) se cae a Gemini/DeepSeek y la
// respuesta lo dice claro al principio, para nunca quedar sin ayuda ni
// duplicar respuestas. Sin Ollama elegido, todo sigue como hasta ahora.
async function askAI(prompt, imageDataUrl, retry) {
  if (aiProvider === 'ollama') {
    if (ollamaUrl && ollamaModel) {
      try {
        return await askOllama(prompt, imageDataUrl);
      } catch (eOl) {
        if (!aiKey && !aiKeyDs) throw eOl;
        var txtRespaldo = await askAINube(prompt, imageDataUrl, retry);
        return '⚠️ El servidor Ollama no respondió; esta respuesta es de Gemini/DeepSeek de respaldo.\n\n' + txtRespaldo;
      }
    }
    if (aiKey || aiKeyDs) {
      var txtSinCfg = await askAINube(prompt, imageDataUrl, retry);
      return '⚠️ Ollama está elegido pero falta su dirección o modelo (Usuarios → Inteligencia artificial); esta respuesta es de Gemini/DeepSeek.\n\n' + txtSinCfg;
    }
    var eCfg = new Error('ollama-sin-config'); eCfg.provider = 'ollama'; throw eCfg;
  }
  return askAINube(prompt, imageDataUrl, retry);
}
async function askAINube(prompt, imageDataUrl, retry) {
  if (!aiKey && !aiKeyDs) { var e0 = new Error('no-key'); throw e0; }
  if (!aiKey) return askDeepSeek(prompt, imageDataUrl, retry);
  var parts = [{ text: prompt }];
  if (imageDataUrl) {
    var m = /^data:(image\/[a-z]+);base64,(.*)$/.exec(imageDataUrl || '');
    if (m) parts.push({ inline_data: { mime_type: m[1], data: m[2] } });
  }
  var body = JSON.stringify({ contents: [{ parts: parts }], generationConfig: { temperature: 0.4, maxOutputTokens: 600 } });
  // Se prueba en cadena: si un modelo no existe, está saturado o llegó a su límite,
  // se intenta con el siguiente (cada modelo tiene su propio cupo gratis).
  var models = [AI_MODEL, 'gemini-3.5-flash-lite', AI_MODEL_FALLBACK];
  var lastErr = null;
  for (var mi = 0; mi < models.length; mi++) {
    var res;
    try {
      res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + models[mi] + ':generateContent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': aiKey },
        body: body
      });
    } catch (e) {
      // La red falló (señal, Wi-Fi): se reintenta una vez antes de avisar.
      if (!retry) { await new Promise(function (r) { setTimeout(r, 1500); }); return askAINube(prompt, imageDataUrl, true); }
      throw e;
    }
    if (res.ok) {
      var data = await res.json();
      var txt = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text;
      return (txt || '').trim();
    }
    var msg = '';
    try { var d = await res.json(); if (d && d.error && d.error.message) msg = d.error.message; } catch (e2) {}
    var e1 = new Error('ai-http-' + res.status + (msg ? ': ' + msg : ''));
    e1.status = res.status; e1.apiMessage = msg;
    lastErr = e1;
    // Solo vale la pena probar otro modelo si el error es de modelo no disponible,
    // saturado o límite de uso; con clave no válida o permisos no se reintenta.
    if (res.status !== 404 && res.status !== 503 && res.status !== 429) break;
  }
  // Gemini falló en todos sus modelos: si hay clave de DeepSeek, se usa el respaldo.
  if (aiKeyDs) return askDeepSeek(prompt, imageDataUrl, retry);
  throw lastErr;
}
// Respaldo con DeepSeek (modelo deepseek-flash, con visión): se usa solo cuando
// Gemini no responde. La clave la guarda el admin en Usuarios.
async function askDeepSeek(prompt, imageDataUrl, retry) {
  var content = prompt;
  if (imageDataUrl) content = [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: imageDataUrl } }];
  var res;
  try {
    res = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + aiKeyDs },
      body: JSON.stringify({ model: 'deepseek-flash', messages: [{ role: 'user', content: content }], temperature: 0.4, max_tokens: 600 })
    });
  } catch (e) {
    if (!retry) { await new Promise(function (r) { setTimeout(r, 1500); }); return askDeepSeek(prompt, imageDataUrl, true); }
    throw e;
  }
  if (!res.ok) {
    var msg = '';
    try { var d = await res.json(); if (d && d.error && d.error.message) msg = d.error.message; } catch (e2) {}
    var e1 = new Error('deepseek-http-' + res.status + (msg ? ': ' + msg : ''));
    e1.status = res.status; e1.apiMessage = msg; e1.provider = 'deepseek';
    throw e1;
  }
  var data = await res.json();
  var txt = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  return (txt || '').trim();
}
function aiErrorText(e) {
  if (e && e.provider === 'ollama') {
    if (e.message === 'ollama-sin-config' || e.message === 'ollama-sin-url') return 'Ollama está elegido pero falta la dirección del servidor o el modelo. El administrador lo pone en Usuarios → Inteligencia artificial.';
    if (e.status === 404) return 'El servidor Ollama respondió, pero el modelo «' + ollamaModel + '» no está instalado ahí. Descárgalo en el servidor con: ollama pull ' + ollamaModel;
    if (e.status) return 'El servidor Ollama respondió con error (código ' + e.status + ').' + (e.apiMessage ? ' ' + e.apiMessage : '');
    return 'El servidor Ollama no respondió. Revisa que esté encendido, en la misma red (o por Tailscale) y escuchando en el puerto 11434.';
  }
  if (e && e.message === 'no-key') return 'Falta la clave de la IA. El administrador la pone en Usuarios → Inteligencia artificial (o elige Ollama en un servidor).';
  if (e && e.provider === 'deepseek') {
    if (e.status === 401) return 'La clave de DeepSeek no es válida. Revisa la clave en Usuarios → Inteligencia artificial.';
    if (e.status === 402) return 'La cuenta de DeepSeek no tiene saldo. Recarga en platform.deepseek.com.';
    if (e.status === 429) return 'DeepSeek está ocupado (límite de uso). Inténtalo más tarde.';
    if (e.status === 503) return 'DeepSeek está saturado en este momento. Inténtalo de nuevo en un rato.';
    if (e.status) return 'DeepSeek respondió con error (código ' + e.status + ').' + (e.apiMessage ? ' ' + e.apiMessage : '');
    return 'No se pudo preguntar a DeepSeek. Revisa tu conexión.';
  }
  if (e && e.status === 400) return 'La clave de la IA no es válida. Revisa la clave en Usuarios → Inteligencia artificial.';
  if (e && e.status === 403) return 'Google no dejó usar la IA con esta clave: revisa en Google Cloud que la clave permita la API de Gemini (Generative Language API) y que esa API esté habilitada.';
  if (e && e.status === 404) return 'El modelo de IA no está disponible en este momento.';
  if (e && e.status === 503) return 'La IA está saturada en este momento. Inténtalo de nuevo en un rato.';
  if (e && e.status === 429) return 'La IA está ocupada (límite gratis del día). Inténtalo más tarde.';
  if (e && e.status) return 'La IA respondió con error (código ' + e.status + ').' + (e.apiMessage ? ' ' + e.apiMessage : '');
  return 'No se pudo preguntar a la IA. Revisa tu conexión.';
}
function faltaPrompt(p) {
  var items = requiredItems(p);
  var pend = items.filter(function (it) { return !p.checks[it.id]; }).map(function (it) { return it.text; });
  var opts = allItems(p).filter(function (it) { return it.optional && !p.checks[it.id]; }).map(function (it) { return it.text; });
  return 'Eres el asistente de un técnico de soporte. Este equipo está en preparación: ' +
    (p.equipo.tipo || 'equipo') + ' ' + (p.equipo.marca || '') + ' ' + (p.equipo.modelo || '') +
    ', usuario: ' + (p.usuario.nombre || 'sin asignar') + ', analista: ' + (p.tecnico || '—') +
    '. Avance: ' + progress(p) + '%. ' +
    (pend.length ? 'Puntos obligatorios pendientes: ' + pend.join('; ') + '. ' : 'No hay puntos obligatorios pendientes. ') +
    (opts.length ? 'Puntos opcionales pendientes: ' + opts.join('; ') + '. ' : '') +
    'Responde en español, en lista corta, qué falta para dejar el equipo listo para entregar y en qué orden conviene hacerlo. Si ya está listo, dilo en una línea.';
}
function danosPrompt(rec) {
  return 'Revisa esta foto de un equipo de renta (' + (rec.tipo || 'equipo') + ' ' + (rec.modelo || '') + ') que se acaba de recibir. Describe en español, en lista corta, los daños visibles: rayones, golpes, abolladuras, pantalla rota, teclas faltantes, puertos dañados. Si no se ve ningún daño, dilo en una línea. No inventes daños que no se vean.';
}
function waSummaryPrompt(p) {
  return 'Escribe un mensaje corto y amable de WhatsApp en español para avisar que este equipo ya está listo y entregado. Usa estos datos y nada más: ' + waTextOne(p).split('\n').join(' | ') + ' Empieza con un saludo, pon los datos importantes (equipo, usuario, analista y fecha de entrega) y termina ofreciendo ayuda si algo falla. Máximo 8 líneas, sin inventar datos.';
}
function cloudDelete(id) {
  if (!CLOUD_ENABLED || !cloudUser || !window.Cloud) return;
  window.Cloud.deleteRenta(id).catch(function (e) { console.warn('No se pudo borrar en la nube', e); });
}

// ---------- Por preparar sincronizado ----------
// Los equipos en preparación (nuevos o reasignados) viven en Firestore
// (colección preparations) y se ven en todos los teléfonos, igual que la
// renta. La plantilla del checklist sigue siendo local de cada teléfono.
var cloudPrepUnsub = null;
var cloudDetectadosUnsub = null;
var detectados = [];
var PREP_MIG_KEY = 'checklist-soporte-migrado-preps-v1';
var MAX_FOTO_CLOUD = 700000; // la foto de serie no viaja si pasa de ~700 KB (límite de 1 MB por documento)
// La foto del número de serie es una imagen en base64 que puede pesar
// cientos de KB; si viajara entera, el documento pasaría el límite de
// 1 MB de Firestore y la escritura fallaría sin avisar.
function prepToCloudDoc(p) {
  var eq = p.equipo || {};
  var v = p.versiones || {};
  var foto = eq.fotoSerie || null;
  if (foto && foto.length > MAX_FOTO_CLOUD) foto = null;
  return {
    id: p.id, createdAt: p.createdAt || Date.now(), deliveredAt: p.deliveredAt || null, readyAt: p.readyAt || null,
    checks: p.checks || {}, extraItems: p.extraItems || [], reasignaciones: p.reasignaciones || [],
    tecnicoUid: p.tecnicoUid || '', asignaciones: p.asignaciones || [], solicitudAsignacion: p.solicitudAsignacion || null,
    naItems: p.naItems || {}, removedItems: p.removedItems || [], noListo: p.noListo || null,
    autoDetectado: p.autoDetectado || [], borrador: p.borrador || false,
    versiones: { so: v.so || '', antivirus: v.antivirus || '', esetAgent: v.esetAgent || '', chrome: v.chrome || '' },
    equipo: { tipo: eq.tipo || '', marca: eq.marca || '', modelo: eq.modelo || '', serie: eq.serie || '', inventario: eq.inventario || '', hostname: eq.hostname || '', cpu: eq.cpu || '', ramGB: (eq.ramGB == null ? '' : eq.ramGB), discoGB: (eq.discoGB == null ? '' : eq.discoGB), discoTipo: eq.discoTipo || '', ip: eq.ip || '', ipTipo: eq.ipTipo || '', anydeskId: eq.anydeskId || '', anydeskAlias: eq.anydeskAlias || '', redes: Array.isArray(eq.redes) ? eq.redes.map(function (r) { return { nombre: r.nombre || '', ip: r.ip || '', ipTipo: r.ipTipo || '' }; }) : [], fotoSerie: foto },
    usuario: { nombre: (p.usuario && p.usuario.nombre) || '', area: (p.usuario && p.usuario.area) || '', correo: (p.usuario && p.usuario.correo) || '' },
    tecnico: p.tecnico || '',
    updatedAt: Date.now()
  };
}
function prepFromCloud(doc) {
  var eq = doc.equipo || {};
  var v = doc.versiones || {};
  return {
    id: doc.id, createdAt: doc.createdAt || 0, deliveredAt: doc.deliveredAt || null, readyAt: doc.readyAt || null,
    checks: doc.checks || {}, extraItems: doc.extraItems || [], reasignaciones: doc.reasignaciones || [],
    tecnicoUid: doc.tecnicoUid || '', asignaciones: doc.asignaciones || [], solicitudAsignacion: doc.solicitudAsignacion || null,
    naItems: doc.naItems || {}, removedItems: doc.removedItems || [], noListo: doc.noListo || null,
    autoDetectado: doc.autoDetectado || [], borrador: doc.borrador || false,
    versiones: { so: v.so || '', antivirus: v.antivirus || '', esetAgent: v.esetAgent || '', chrome: v.chrome || '' },
    equipo: { tipo: eq.tipo || '', marca: eq.marca || '', modelo: eq.modelo || '', serie: eq.serie || '', inventario: eq.inventario || '', hostname: eq.hostname || '', cpu: eq.cpu || '', ramGB: (eq.ramGB == null ? '' : eq.ramGB), discoGB: (eq.discoGB == null ? '' : eq.discoGB), discoTipo: eq.discoTipo || '', ip: eq.ip || '', ipTipo: eq.ipTipo || '', anydeskId: eq.anydeskId || '', anydeskAlias: eq.anydeskAlias || '', redes: Array.isArray(eq.redes) ? eq.redes.map(function (r) { return { nombre: r.nombre || '', ip: r.ip || '', ipTipo: r.ipTipo || '' }; }) : [], fotoSerie: eq.fotoSerie || null },
    usuario: { nombre: (doc.usuario && doc.usuario.nombre) || '', area: (doc.usuario && doc.usuario.area) || '', correo: (doc.usuario && doc.usuario.correo) || '' },
    tecnico: doc.tecnico || ''
  };
}
function cloudUpsertPrep(prep) {
  if (!CLOUD_ENABLED || !cloudUser || !window.Cloud) return;
  window.Cloud.upsertPrep(prepToCloudDoc(prep)).catch(function (e) { console.warn('No se pudo guardar el equipo en la nube', e); });
}
function cloudDeletePrep(id) {
  if (!CLOUD_ENABLED || !cloudUser || !window.Cloud) return;
  window.Cloud.deletePrep(id).catch(function (e) { console.warn('No se pudo borrar el equipo en la nube', e); });
}
function cloudMarkDetectadoUsado(id) {
  if (!CLOUD_ENABLED || !cloudUser || !window.Cloud || !window.Cloud.markDetectadoUsado) return;
  window.Cloud.markDetectadoUsado(id).catch(function (e) { console.warn('No se pudo marcar el equipo detectado como usado', e); });
}
function cloudDeleteDetectado(id) {
  if (!CLOUD_ENABLED || !cloudUser || !window.Cloud || !window.Cloud.deleteDetectado) return;
  window.Cloud.deleteDetectado(id).catch(function (e) { console.warn('No se pudo descartar el equipo detectado', e); });
}
// Estado del equipo detectado (282): pendiente | guardado | entregado.
// Vive en el documento de Firestore (campo `estado`, con
// estadoActualizadoEn/estadoActualizadoPor) para verse igual en
// teléfonos y escritorio. Documentos viejos sin estado = pendiente.
// Al redetectar, reportDetected NO reinicia un estado guardado o
// entregado (ver www/cloud/firebase.js).
var DET_ESTADOS = ['pendiente', 'guardado', 'entregado'];
var DET_ESTADO_LABEL = { pendiente: 'Pendiente', guardado: 'Guardado', entregado: 'Entregado' };
var DET_ESTADO_PLURAL = { pendiente: 'Pendientes', guardado: 'Guardados', entregado: 'Entregados' };
function detEstado(d) {
  var e = d && d.estado ? String(d.estado).trim().toLowerCase() : '';
  return DET_ESTADOS.indexOf(e) !== -1 ? e : 'pendiente';
}
// Fecha de detección robusta (283): número (lo normal), texto
// numérico/ISO o Timestamp de Firestore ({seconds} o toMillis()).
// Con un detectadoEn no numérico la resta del orden daba NaN y el
// «recién detectado» salía cualquiera: la lista se veía desorganizada.
function detTime(d) {
  var v = d && d.detectadoEn;
  if (typeof v === 'number' && isFinite(v)) return v;
  if (v && typeof v.toMillis === 'function') return v.toMillis();
  if (v && typeof v.seconds === 'number') return v.seconds * 1000;
  if (v && typeof v._seconds === 'number') return v._seconds * 1000;
  var n = Number(v);
  if (isFinite(n) && n > 0) return n;
  var t = Date.parse(v);
  return isFinite(t) ? t : 0;
}
// Visibilidad por analista (283): el admin ve todos; el analista
// solo los suyos (creadoPor == su uid). Los documentos viejos sin
// creadoPor solo los ve el admin. La suscripción ya filtra en
// Firestore y las reglas lo refuerzan; este filtro en cliente es la
// red de seguridad si llega algo de más.
function detVisiblePara(list, uid, esAdmin) {
  return (list || []).filter(function (d) {
    if (!d) return false;
    if (esAdmin) return true;
    return !!uid && d.creadoPor === uid;
  });
}
// Agrupa los detectados no usados (282): el más reciente es el
// principal («Recién detectado») y NO se duplica abajo; el resto va a
// Pendientes / Guardados / Entregados según su estado.
function agruparDetectados(list) {
  var sorted = (list || []).filter(function (d) { return d && !d.usado; }).slice()
    .sort(function (a, b) { return detTime(b) - detTime(a); });
  var grupos = { pendiente: [], guardado: [], entregado: [] };
  sorted.slice(1).forEach(function (d) { grupos[detEstado(d)].push(d); });
  return { principal: sorted.length ? sorted[0] : null, grupos: grupos, total: sorted.length };
}
function cloudSetDetectadoEstado(id, estado) {
  if (DET_ESTADOS.indexOf(estado) === -1) return Promise.resolve(false);
  var d = detectados.find(function (x) { return String(x.id) === String(id); });
  if (!d) return Promise.resolve(false);
  d.estado = estado;
  d.estadoActualizadoEn = Date.now();
  d.estadoActualizadoPor = technicianName();
  renderDetectados();
  renderMantDetectados();
  if (!CLOUD_ENABLED || !cloudUser || !window.Cloud || !window.Cloud.setDetectadoEstado) {
    showToast('Estado cambiado en esta pantalla; se sincronizará cuando haya conexión a la nube.');
    return Promise.resolve(false);
  }
  return window.Cloud.setDetectadoEstado(id, estado, technicianName()).then(function () {
    showToast('Equipo marcado como ' + DET_ESTADO_LABEL[estado].toLowerCase() + '.');
    return true;
  }).catch(function (e) {
    console.warn('No se pudo guardar el estado del equipo detectado', e);
    showToast('No se pudo guardar el estado. Revisa la conexión e inténtalo de nuevo.');
    return false;
  });
}
// BitLocker (282): el detector de escritorio lo deja en
// detalles.bitlocker (solo lectura). Sin dato no hay línea; si no se
// pudo verificar se dice claro, nunca se afirma que está apagado.
function bitlockerDe(d) {
  if (!d) return null;
  if (d.detalles && d.detalles.bitlocker) return d.detalles.bitlocker;
  if (d.bitlocker) return d.bitlocker;
  return null;
}
function bitlockerLine(d) {
  var b = bitlockerDe(d);
  if (!b) return '';
  if (b.disponible === false || b.activado == null) {
    // Motivo estructurado (283): «requiere administrador» solo si de
    // verdad faltan permisos; si la edición no trae BitLocker se
    // dice eso, y cualquier otro fallo muestra su causa real. Los
    // documentos viejos sin motivo conservan el texto de la 282.
    if (b.motivo === 'sinBitLocker') return 'BitLocker: no disponible en esta edición de Windows';
    if (b.motivo === 'sinPermisos' || (!b.motivo && b.requiereAdmin)) return 'BitLocker: no se pudo verificar (requiere administrador)';
    return 'BitLocker: no se pudo verificar' + (b.detalle ? ' (' + b.detalle + ')' : '');
  }
  var parts = [];
  if (b.activado === false) {
    parts.push('BitLocker: Desactivado');
  } else {
    parts.push('BitLocker: Activado');
    if (b.estadoProteccion === 'activada') parts.push('Protección activada');
    else if (b.estadoProteccion === 'desactivada') parts.push('Protección desactivada');
    if (b.estadoVolumen === 'cifrando') parts.push('cifrando');
    else if (b.estadoVolumen === 'descifrando') parts.push('descifrando');
  }
  if (b.porcentajeCifrado != null && b.porcentajeCifrado !== '') parts.push(b.porcentajeCifrado + '% cifrado');
  if (b.volumen) parts.push(b.volumen);
  return parts.join(' \u00b7 ');
}
// Limpiar menú Inicio de Windows 11 (282): solo en la app de
// escritorio de Windows. En teléfono/Linux el botón queda
// deshabilitado con la explicación. Siempre pide confirmación con
// showConfirm antes de ejecutar; si se cancela, no se ejecuta nada.
function limpiarInicioDisponible() {
  return !!(window.Desktop && window.Desktop.platform === 'win32' && typeof window.Desktop.limpiarMenuInicio === 'function');
}
function refreshLimpiarInicioBtn() {
  var btn = document.getElementById('btnLimpiarInicio');
  var note = document.getElementById('inicioCleanNote');
  if (!btn || !note) return;
  var ok = limpiarInicioDisponible();
  btn.disabled = !ok;
  if (ok) note.textContent = 'En esta PC con Windows 11: quita las apps ancladas (Edge, Office, Store, Xbox, Vantage/Lenovo, WhatsApp, Paint, etc.) y limpia u oculta Recomendaciones. No borra programas ni archivos y deja un respaldo recuperable.';
  else if (window.Desktop) note.textContent = 'Solo está disponible en la app de escritorio de Windows; en este sistema no aplica el menú Inicio de Windows 11.';
  else note.textContent = 'Solo está disponible en la app de escritorio de Windows; desde el teléfono no se puede limpiar el menú Inicio de la PC.';
}
async function limpiarMenuInicioUI() {
  if (!limpiarInicioDisponible()) {
    showToast(window.Desktop ? 'Limpiar el menú Inicio solo está disponible en Windows.' : 'Limpiar el menú Inicio solo se puede hacer desde la app de escritorio de Windows.');
    return false;
  }
  var ok = await showConfirm('¿Limpiar el menú Inicio de Windows 11 de esta PC? Se quitarán las apps ancladas (Edge, Office, Store, Xbox, Vantage/Lenovo, WhatsApp, Paint, etc.) y se limpiará u ocultará la sección Recomendaciones. No se borran programas ni archivos del usuario y se dejará un respaldo recuperable de lo reemplazado. Puede requerir cerrar sesión o reiniciar para verse completo.');
  if (!ok) return false;
  var btn = document.getElementById('btnLimpiarInicio');
  var resEl = document.getElementById('inicioCleanResult');
  if (btn) btn.disabled = true;
  try {
    var r = await window.Desktop.limpiarMenuInicio();
    r = r || {};
    var pasos = Array.isArray(r.pasos) ? r.pasos : [];
    var avisos = Array.isArray(r.advertencias) ? r.advertencias : [];
    var txt = r.ok ? 'Menú Inicio limpio.' : (r.parcial ? 'Menú Inicio limpio en parte.' : 'No se pudo limpiar el menú Inicio.');
    if (pasos.length) txt += ' ' + pasos.join(' ');
    if (avisos.length) txt += ' Avisos: ' + avisos.join(' ');
    if (r.requiereCerrarSesion) txt += ' Puede requerir cerrar sesión o reiniciar para verse completo.';
    if (r.error && !r.ok && !r.parcial) txt += ' ' + r.error;
    if (resEl) resEl.textContent = txt;
    showToast(r.ok ? 'Menú Inicio limpio. Puede requerir cerrar sesión para verse completo.' : (r.parcial ? 'Menú Inicio limpio en parte; revisa los avisos.' : 'No se pudo limpiar el menú Inicio.'));
    return r;
  } catch (e) {
    var msg = 'No se pudo limpiar el menú Inicio.' + (e && e.message ? ' ' + e.message : '');
    if (resEl) resEl.textContent = msg;
    showToast(msg);
    return false;
  } finally {
    refreshLimpiarInicioBtn();
  }
}
// Botón Detectar bloqueado por máquina (251): se deshabilita cuando ESTA
// máquina ya tiene una detección pendiente sin usar (un documento en
// 'detectados' con id == machineId de esta PC y usado !== true) y muestra
// 'Equipo detectado ✓'; la detección de otra PC no bloquea esta. El
// machineId lo expone el detector de escritorio (window.Desktop.
// getMachineId()); si no existe o falla, no hay bloqueo y el botón funciona
// como antes. El botón reacciona a la suscripción: al usarse o descartarse
// la entrada, la suscripción lo refleja y se vuelve a habilitar.
var machineId = null;        // id de esta máquina, si el detector lo expone
var machineIdTried = false;  // ya se pidió getMachineId a este Desktop
var machineIdDesktop = null; // Desktop al que se le pidió (si cambia, reintentar)
var detectingNow = false;    // detección en curso (progreso)
var DETECTAR_HTML = '<span class="ic">&#128187;</span><span>Detectar este equipo<small>solo en escritorio</small></span>';
var DETECTAR_MANT_HTML = '<span class="ic">🖥️</span><span>Detectar equipo<small>solo en escritorio</small></span>';
function thisMachinePending() {
  if (!machineId) return false;
  return detectados.some(function (d) { return String(d.id) === String(machineId) && !d.usado; });
}
function refreshDetectarBtn() {
  // (252) Los dos botones de detección comparten el mismo estado:
  // #btnDetectar (Por preparar) y #btnMantDetectar (Mantenimientos).
  // Cada uno conserva su propia etiqueta por defecto.
  [['btnDetectar', DETECTAR_HTML], ['btnMantDetectar', DETECTAR_MANT_HTML]].forEach(function (pair) {
    var btn = document.getElementById(pair[0]);
    if (!btn) return;
    var defHtml = pair[1];
    btn.hidden = !window.Desktop;
    if (detectingNow) {
      btn.disabled = true;
      btn.innerHTML = '<span class="ic">&#128187;</span><span>Detectando software...</span>';
      return;
    }
    if (thisMachinePending()) {
      btn.disabled = true;
      btn.innerHTML = '<span class="ic">&#128187;</span><span>Equipo detectado ✓</span>';
      return;
    }
    btn.disabled = false;
    // Solo se restaura la etiqueta por defecto si la puso este control
    // (progreso o bloqueo); si otro código puso su propio texto, se respeta.
    if (btn.innerHTML.indexOf('Detectando software...') !== -1 || btn.innerHTML.indexOf('Equipo detectado') !== -1) btn.innerHTML = defHtml;
  });
  // (257) Botón de contraseña: solo se muestra en escritorio; no depende
  // del estado de detección.
  var psBtn = document.getElementById('btnPassSistemas');
  if (psBtn) psBtn.hidden = !window.Desktop;
  // (258) Botón de actualizaciones: solo se muestra en escritorio; no
  // depende del estado de detección.
  var wuBtn = document.getElementById('btnWinUpd');
  if (wuBtn) wuBtn.hidden = !window.Desktop;
  // (282) Botón Limpiar menú Inicio: solo Windows escritorio.
  refreshLimpiarInicioBtn();
}
function loadMachineId() {
  if (window.Desktop !== machineIdDesktop) { machineIdTried = false; machineId = null; machineIdDesktop = window.Desktop || null; }
  if (machineIdTried || !window.Desktop || typeof window.Desktop.getMachineId !== 'function') { machineIdTried = true; return Promise.resolve(machineId); }
  machineIdTried = true;
  var p;
  try { p = Promise.resolve(window.Desktop.getMachineId()); } catch (e) { refreshDetectarBtn(); return Promise.resolve(null); }
  return p.then(function (id) { machineId = id ? String(id) : null; refreshDetectarBtn(); return machineId; }).catch(function () { machineId = null; refreshDetectarBtn(); return null; });
}
// Checks del detector (251): el detector de escritorio reporta qué
// software y hardware encontró (d.checks), versiones (d.versiones) y
// detalles (d.detalles, p. ej. officeDetectado, invgate, adobe).
// Solo los ids detectables de la plantilla actual pueden nacer
// marcados (t3/t4 de hardware, el software e Invgate t12); datos
// (t13-t17), t1/t2 y la limpieza (t26) nunca.
var DETECTABLE_IDS = ['t3', 't4', 't6', 't7', 't8', 't9', 't10', 't11', 't12', 't18', 't19', 't20', 't21', 't22', 't23', 't24', 't25'];
var DET_SHORT = {
  t3: 'Batería y cargador', t4: 'Etiqueta y serie',
  t6: 'SO actualizado', t7: 'Antivirus', t8: 'Office', t9: 'Impresoras',
  t10: 'VPN', t11: 'Inicio rápido desactivado', t12: 'Invgate', t18: 'Chrome',
  t19: 'Adobe Reader', t20: 'WinRAR', t21: 'Lapi Fox', t22: 'Alfaweb',
  t23: 'Alfaprinter', t24: 'Accesos directos', t25: 'AnyDesk Gris'
};
function detShortName(id, val) {
  if (id === 't8') return (typeof val === 'string' && val) ? val : 'Office';
  if (DET_SHORT[id]) return DET_SHORT[id];
  var t = defaultTemplate().find(function (x) { return x.id === id; });
  return t ? t.text : id;
}
// Filtra los checks crudos del detector contra la plantilla actual:
// t8 solo si su valor es una de sus opciones; ids desconocidos se ignoran.
function filterDetectedChecks(raw) {
  var tpl = {};
  defaultTemplate().forEach(function (t) { tpl[t.id] = t; });
  var checks = {};
  var ids = [];
  DETECTABLE_IDS.forEach(function (id) {
    var t = tpl[id];
    if (!t) return;
    var v = raw ? raw[id] : undefined;
    if (id === 't8') {
      if (typeof v === 'string' && (t.options || []).indexOf(v) !== -1) { checks[id] = v; ids.push(id); }
      return;
    }
    if (v === true) { checks[id] = true; ids.push(id); }
  });
  return { checks: checks, ids: ids };
}
function detectedNames(checks, ids) {
  var list = ids || Object.keys(checks || {});
  return list.filter(function (id) { return checks && checks[id] !== undefined && checks[id] !== false; }).map(function (id) { return detShortName(id, checks[id]); });
}
function detLineFor(d) {
  var f = filterDetectedChecks(d.checks || {});
  var parts = detectedNames(f.checks, f.ids);
  if (f.checks.t19 && d.detalles && d.detalles.adobe) {
    var ad = d.detalles.adobe === 'Acrobat' ? 'Adobe Acrobat' : 'Adobe Reader';
    for (var i = 0; i < parts.length; i++) if (parts[i] === 'Adobe Reader') parts[i] = ad;
  }
  if (d.detalles && d.detalles.officeDetectado && !f.checks.t8) parts.push('Office instalado, activación sin verificar');
  if (d.detalles && d.detalles.invgate && !f.checks.t12) parts.push('Agente de Invgate detectado');
  if (!parts.length) return '';
  return 'Detectado: ' + parts.map(function (n) { return esc(n); }).join(', ');
}
// Versiones detectadas (251): solo las conocidas, en el orden SO,
// antivirus, agente ESET, Chrome. Vacío si no se conoce ninguna.
// El agente ESET solo aparece si el detector lo encontró (nunca se
// inventa): 'Agente ESET: 11.1.1234.0'.
function versionesLine(v) {
  v = v || {};
  var parts = [];
  if (v.so) parts.push('SO: ' + v.so);
  if (v.antivirus) parts.push('Antivirus: ' + v.antivirus);
  if (v.esetAgent) parts.push('Agente ESET: ' + v.esetAgent);
  if (v.chrome) parts.push('Chrome: ' + v.chrome);
  if (!parts.length) return '';
  return 'Versiones detectadas: ' + parts.join(' • ');
}
// Línea de hardware (251): solo los datos conocidos; vacía si no hay
// ninguno. Disco con su tipo (HDD/SSD/NVMe) e IP con su tipo cuando se
// conocen ('IP: 192.168.1.45 (Dinámica)').
function hardwareLine(eq) {
  eq = eq || {};
  var parts = [];
  if (eq.cpu) parts.push('Procesador: ' + eq.cpu);
  if (eq.ramGB != null && eq.ramGB !== '') parts.push('RAM: ' + eq.ramGB + ' GB');
  if (eq.discoGB != null && eq.discoGB !== '') parts.push('Disco: ' + eq.discoGB + ' GB' + (eq.discoTipo ? ' ' + eq.discoTipo : ''));
  if (eq.ip) parts.push('IP: ' + eq.ip + (eq.ipTipo ? ' (' + eq.ipTipo + ')' : ''));
  return parts.join(' • ');
}
// AnyDesk (251): el ID de 9 dígitos se muestra agrupado ('123 456 789')
// y con su alias si se conoce. Vacío si no hay ID.
function anydeskDisplay(id) {
  var d = String(id || '').replace(/\D/g, '');
  if (d.length === 9) return d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6);
  return String(id || '');
}
function anydeskLine(eq) {
  eq = eq || {};
  if (!eq.anydeskId) return '';
  var s = 'AnyDesk: ' + anydeskDisplay(eq.anydeskId);
  if (eq.anydeskAlias) s += ' (' + eq.anydeskAlias + ')';
  return s;
}
// AnyDesk (277): validar el ID (9-10 dígitos) y el enlace de conexión.
// El ID se muestra agrupado solo con 9 dígitos (anydeskDisplay); el
// enlace es siempre 'anydesk:<dígitos>' sin espacios ni alias.
function anydeskValido(id) {
  return /^\d{9,10}$/.test(String(id || '').replace(/\D/g, ''));
}
function anydeskUrl(id) {
  var d = String(id || '').replace(/\D/g, '');
  return anydeskValido(d) ? 'anydesk:' + d : '';
}
// Copiar el ID al portapapeles (teléfono, cuando AnyDesk no se abrió).
// Silencioso: el aviso lo pone conectarAnydesk, una sola vez.
function anydeskCopiarId(id) {
  var d = String(id || '').replace(/\D/g, '');
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      Promise.resolve(navigator.clipboard.writeText(d)).catch(function () {});
      return true;
    }
  } catch (e) {}
  return false;
}
// Conectar por AnyDesk (277): en escritorio usa el IPC nuevo
// (window.Desktop.conectarAnydesk) que lanza AnyDesk.exe con el ID; en
// el teléfono intenta abrir el esquema anydesk:<id> y copia el ID al
// portapapeles por si la app no se abrió. El ID inválido se rechaza sin
// intentar nada. Devuelve una promesa que resuelve true si se intentó
// la conexión. La conexión se registra en la nube (colección
// conexionesAnydesk) cuando hay Cloud y sesión; si el registro falla,
// la conexión ya se intentó igual (no bloquea).
async function conectarAnydesk(id, contexto) {
  var d = String(id || '').replace(/\D/g, '');
  if (!anydeskValido(d)) { showToast('ID de AnyDesk inválido: deben ser 9 o 10 dígitos.'); return false; }
  var ctx = contexto || {};
  try {
    if (window.Desktop && typeof window.Desktop.conectarAnydesk === 'function') {
      await window.Desktop.conectarAnydesk(d);
      showToast('Abriendo AnyDesk con el ID ' + anydeskDisplay(d) + '…');
    } else {
      var url = anydeskUrl(d);
      try { if (typeof window.open === 'function') window.open(url, '_system'); } catch (e) {}
      var copiado = anydeskCopiarId(d);
      showToast(copiado ? ('Si AnyDesk no se abrió, el ID quedó copiado: ' + anydeskDisplay(d)) : ('ID de AnyDesk: ' + anydeskDisplay(d) + ' (cópialo a mano si la app no se abrió)'));
    }
  } catch (e) {
    showToast('No se pudo abrir AnyDesk: ' + (e && e.message ? e.message : 'AnyDesk no está instalado en esta PC.'));
    return false;
  }
  try {
    if (window.Cloud && typeof window.Cloud.registrarConexionAnydesk === 'function' && cloudUser) {
      await window.Cloud.registrarConexionAnydesk({ anydeskId: d, hostname: ctx.hostname || '', equipoId: ctx.equipoId || '', usuario: technicianName(), usuarioUid: cloudUser.uid, origen: (window.Desktop ? 'escritorio' : 'telefono') });
    }
  } catch (e) { /* el registro no bloquea la conexión */ }
  return true;
}

// Pantalla remota (277): SOLO VER, SIN CONTROLAR. La PC que comparte
// captura su pantalla con getDisplayMedia (en escritorio, Electron
// sirve la pantalla elegida con setDisplayMediaRequestHandler) y la
// manda por WebRTC; el visor solo recibe el video en un <video>. NO se
// crea ningún canal de datos ni se envía
// ningún evento de mouse/teclado: el visor no puede controlar nada.
// Señalización por Firestore (colección sesionesRemotas): el documento
// es el código de 6 dígitos; lleva offer/answer/candidatos ICE y el
// estado ('esperando' | 'activa' | 'terminada'). Solo STUN públicos,
// sin TURN propio: en redes que bloquean la conexión directa, la app
// lo dice claro («no se pudo conectar; la red bloquea la conexión
// directa»). Consentimiento: la sesión SOLO se inicia al pulsar
// «Compartir mi pantalla» en la PC; mientras comparte, la PC muestra
// el aviso permanente «Tu pantalla está siendo vista por <nombre>» con
// Detener. Al detener (cualquiera de los dos lados) se cierra el peer
// y la sesión queda 'terminada' en Firestore.
var REMOTO_STUN = ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'];
var REMOTO_ESTADOS = ['esperando', 'activa', 'terminada'];
var remotoEstado = { rol: null, codigo: '', pc: null, stream: null, visorNombre: '', unsub: null, unsubLista: null, sesion: null, iceVistos: 0, temporizador: null };
function remotoPeerConfig() {
  return { iceServers: REMOTO_STUN.map(function (u) { return { urls: u }; }) };
}
function remotoCodigoValido(c) { return /^\d{6}$/.test(String(c || '')); }
function remotoGenerarCodigo() {
  var c = '';
  for (var i = 0; i < 6; i++) c += String(Math.floor(Math.random() * 10));
  if (c.charAt(0) === '0') c = '1' + c.slice(1);
  return c;
}
function remotoEsEstadoValido(e) { return REMOTO_ESTADOS.indexOf(e) !== -1; }
function remotoSesionDoc(uid, nombre, equipo) {
  return { codigo: '', creadorUid: uid || '', creadorNombre: nombre || '', equipo: equipo || '', estado: 'esperando', visorUid: '', visorNombre: '', offer: null, answer: null, iceCreador: [], iceVisor: [], creadoEn: Date.now() };
}
function remotoAvisoHtml(visorNombre) {
  return '🔴 Tu pantalla está siendo vista por ' + (visorNombre || 'alguien') + '.';
}
// Compartir solo está disponible en la app de escritorio de la PC
// (getDisplayMedia con el handler de Electron); desde el teléfono
// solo se puede unir a ver una pantalla.
function remotoPuedeCompartir() { return !!window.Desktop; }
function remotoCrearPeer() {
  var PC = (typeof RTCPeerConnection !== 'undefined') ? RTCPeerConnection : null;
  if (!PC) return null;
  var pc = new PC(remotoPeerConfig());
  pc.onicecandidate = function (ev) {
    if (ev && ev.candidate && remotoEstado.codigo) remotoEnviarCandidato(ev.candidate);
  };
  return pc;
}
function remotoEnviarCandidato(cand) {
  if (!remotoEstado.codigo || !window.Cloud || typeof window.Cloud.agregarCandidatoRemoto !== 'function') return;
  var plano = { candidate: cand.candidate || '', sdpMid: (cand.sdpMid == null ? '' : cand.sdpMid), sdpMLineIndex: (cand.sdpMLineIndex == null ? 0 : cand.sdpMLineIndex) };
  window.Cloud.agregarCandidatoRemoto(remotoEstado.codigo, remotoEstado.rol === 'compartir' ? 'creador' : 'visor', plano).catch(function () {});
}
// A los 15 s, si el peer sigue sin conectar, la red probablemente
// bloquea la conexión directa (sin TURN no hay otro camino): aviso
// claro en vez de quedarse esperando en silencio.
function remotoVigilarConexion() {
  if (remotoEstado.temporizador) clearTimeout(remotoEstado.temporizador);
  remotoEstado.temporizador = setTimeout(function () {
    var pc = remotoEstado.pc;
    if (!pc || !remotoEstado.rol) return;
    var st = pc.connectionState || pc.iceConnectionState || '';
    if (st && st !== 'connected' && st !== 'completed') showToast('No se pudo conectar; la red bloquea la conexión directa.');
  }, 15000);
}
async function remotoIniciarCompartir() {
  if (!remotoPuedeCompartir()) { showToast('Compartir pantalla solo está disponible en la app de escritorio de la PC.'); return false; }
  if (remotoEstado.rol) { showToast('Ya hay una sesión remota en curso.'); return false; }
  if (!window.Cloud || typeof window.Cloud.crearSesionRemota !== 'function') { showToast('No se pudo crear la sesión remota (revisa la conexión).'); return false; }
  var codigo = remotoGenerarCodigo();
  var sesion = remotoSesionDoc(cloudUser ? cloudUser.uid : '', technicianName(), '');
  sesion.codigo = codigo;
  try {
    await window.Cloud.crearSesionRemota(sesion);
  } catch (e) { showToast('No se pudo crear la sesión remota (revisa la conexión).'); return false; }
  var stream;
  try {
    stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
  } catch (e) {
    try { await window.Cloud.actualizarSesionRemota(codigo, { estado: 'terminada' }); } catch (e2) {}
    showToast('No se pudo capturar la pantalla: cancela y vuelve a intentarlo.');
    return false;
  }
  var pc = remotoCrearPeer();
  if (!pc) {
    try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    try { await window.Cloud.actualizarSesionRemota(codigo, { estado: 'terminada' }); } catch (e2) {}
    showToast('Este dispositivo no soporta compartir la pantalla.');
    return false;
  }
  remotoEstado = { rol: 'compartir', codigo: codigo, pc: pc, stream: stream, visorNombre: '', unsub: null, unsubLista: remotoEstado.unsubLista, sesion: sesion, iceVistos: 0, temporizador: null };
  stream.getTracks().forEach(function (tr) { pc.addTrack(tr, stream); });
  try {
    var offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await window.Cloud.actualizarSesionRemota(codigo, { offer: { type: offer.type, sdp: offer.sdp } });
  } catch (e) {
    remotoCerrarLocal();
    try { await window.Cloud.actualizarSesionRemota(codigo, { estado: 'terminada' }); } catch (e2) {}
    showToast('No se pudo iniciar la sesión remota.');
    return false;
  }
  remotoEstado.unsub = window.Cloud.subscribeSesionRemota(codigo, remotoAlCambiarSesion);
  remotoVigilarConexion();
  var codEl = document.getElementById('remotoCodigoPropio');
  if (codEl) codEl.value = codigo;
  var esp = document.getElementById('remotoEsperando');
  if (esp) esp.hidden = false;
  var av = document.getElementById('remotoAviso');
  if (av) av.hidden = true;
  showToast('Comparte este código: ' + codigo);
  return true;
}
async function remotoUnirse(codigo) {
  var c = String(codigo || '').replace(/\D/g, '');
  if (!remotoCodigoValido(c)) { showToast('El código son 6 dígitos.'); return false; }
  if (remotoEstado.rol) { showToast('Ya hay una sesión remota en curso.'); return false; }
  if (!window.Cloud || typeof window.Cloud.obtenerSesionRemota !== 'function') { showToast('No se pudo buscar la sesión (revisa la conexión).'); return false; }
  var sesion;
  try {
    sesion = await window.Cloud.obtenerSesionRemota(c);
  } catch (e) { showToast('No se pudo buscar la sesión (revisa la conexión).'); return false; }
  if (!sesion || sesion.estado === 'terminada') { showToast('No hay ninguna sesión activa con ese código.'); return false; }
  if (!sesion.offer) { showToast('La PC todavía no empezó a compartir; espera unos segundos.'); return false; }
  var pc = remotoCrearPeer();
  if (!pc) { showToast('Este dispositivo no soporta ver pantallas remotas.'); return false; }
  var video = document.getElementById('remotoVideo');
  pc.ontrack = function (ev) { if (video && ev && ev.streams && ev.streams[0]) video.srcObject = ev.streams[0]; };
  remotoEstado = { rol: 'ver', codigo: c, pc: pc, stream: null, visorNombre: '', unsub: null, unsubLista: remotoEstado.unsubLista, sesion: sesion, iceVistos: 0, temporizador: null };
  try {
    await pc.setRemoteDescription(sesion.offer);
    var answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    await window.Cloud.actualizarSesionRemota(c, { answer: { type: answer.type, sdp: answer.sdp }, estado: 'activa', visorUid: cloudUser ? cloudUser.uid : '', visorNombre: technicianName() });
  } catch (e) {
    remotoCerrarLocal();
    showToast('No se pudo conectar; la red bloquea la conexión directa.');
    return false;
  }
  (sesion.iceCreador || []).forEach(function (cand) { try { pc.addIceCandidate(cand); } catch (e) {} });
  remotoEstado.iceVistos = (sesion.iceCreador || []).length;
  remotoEstado.unsub = window.Cloud.subscribeSesionRemota(c, remotoAlCambiarSesion);
  remotoVigilarConexion();
  var panel = document.getElementById('remotoPanelVer');
  if (panel) panel.hidden = false;
  var info = document.getElementById('remotoVerInfo');
  if (info) info.textContent = 'Viendo la pantalla de ' + (sesion.creadorNombre || 'la PC') + (sesion.equipo ? ' (' + sesion.equipo + ')' : '') + ' — solo ver, sin controlar.';
  return true;
}
// Cambios de la sesión (answer del visor, candidatos ICE, fin): los
// aplica el lado que corresponde. Sin answer ni candidatos nuevos no
// hace nada; si la sesión se termina, se cierra el peer local.
async function remotoAlCambiarSesion(doc) {
  if (!remotoEstado.rol) return;
  if (!doc || doc.estado === 'terminada') { remotoCerrarLocal('La sesión remota terminó.'); return; }
  var pc = remotoEstado.pc;
  if (!pc) return;
  try {
    if (remotoEstado.rol === 'compartir') {
      if (doc.answer && !pc.remoteDescription) await pc.setRemoteDescription(doc.answer);
      if (doc.visorNombre && remotoEstado.visorNombre !== doc.visorNombre) {
        remotoEstado.visorNombre = doc.visorNombre;
        var nom = document.getElementById('remotoVisorNombre');
        if (nom) nom.textContent = doc.visorNombre;
        var av = document.getElementById('remotoAviso');
        if (av) av.hidden = false;
        var esp = document.getElementById('remotoEsperando');
        if (esp) esp.hidden = true;
      }
      var nuevosV = (doc.iceVisor || []).slice(remotoEstado.iceVistos || 0);
      remotoEstado.iceVistos = (doc.iceVisor || []).length;
      for (var i = 0; i < nuevosV.length; i++) { try { await pc.addIceCandidate(nuevosV[i]); } catch (e) {} }
    } else {
      var nuevosC = (doc.iceCreador || []).slice(remotoEstado.iceVistos || 0);
      remotoEstado.iceVistos = (doc.iceCreador || []).length;
      for (var j = 0; j < nuevosC.length; j++) { try { await pc.addIceCandidate(nuevosC[j]); } catch (e) {} }
    }
  } catch (e) { /* un answer o candidato inválido no tumba la sesión */ }
}
// Detener (cualquiera de los dos lados): cierra el peer y marca la
// sesión como terminada en Firestore para que el otro lado también
// se entere y cierre.
async function remotoDetener() {
  var codigo = remotoEstado.codigo;
  remotoCerrarLocal();
  if (codigo && window.Cloud && typeof window.Cloud.actualizarSesionRemota === 'function') {
    try { await window.Cloud.actualizarSesionRemota(codigo, { estado: 'terminada', terminadoEn: Date.now() }); } catch (e) {}
  }
  showToast('Sesión remota terminada.');
  return true;
}
function remotoCerrarLocal(mensaje) {
  try { if (remotoEstado.unsub) remotoEstado.unsub(); } catch (e) {}
  try { if (remotoEstado.pc) remotoEstado.pc.close(); } catch (e) {}
  try { if (remotoEstado.stream) remotoEstado.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
  try { var v = document.getElementById('remotoVideo'); if (v) v.srcObject = null; } catch (e) {}
  if (remotoEstado.temporizador) clearTimeout(remotoEstado.temporizador);
  var lista = remotoEstado.unsubLista;
  remotoEstado = { rol: null, codigo: '', pc: null, stream: null, visorNombre: '', unsub: null, unsubLista: lista, sesion: null, iceVistos: 0, temporizador: null };
  ['remotoAviso', 'remotoEsperando', 'remotoPanelVer'].forEach(function (id) { var el = document.getElementById(id); if (el) el.hidden = true; });
  var cod = document.getElementById('remotoCodigoPropio');
  if (cod) cod.value = '';
  if (mensaje) showToast(mensaje);
}
function remotoAbrir() {
  var puede = remotoPuedeCompartir();
  var nota = document.getElementById('remotoCompartirNota');
  if (nota) nota.textContent = puede ? 'Solo en la app de escritorio de la PC. Al pulsar, se genera un código de sesión que compartes con quien va a mirar.' : 'Compartir pantalla solo está disponible en la app de escritorio de la PC. Desde el teléfono solo puedes unirte a ver una pantalla.';
  var btn = document.getElementById('btnRemotoCompartir');
  if (btn) btn.disabled = !puede;
  remotoCargarPantallas();
  remotoSuscribirSesiones();
}
function remotoCargarPantallas() {
  var row = document.getElementById('remotoPantallaRow');
  var sel = document.getElementById('remotoPantalla');
  if (!row || !sel) return;
  if (!window.Desktop || typeof window.Desktop.listarPantallas !== 'function') { row.hidden = true; return; }
  window.Desktop.listarPantallas().then(function (lista) {
    lista = lista || [];
    if (lista.length <= 1) { row.hidden = true; return; }
    row.hidden = false;
    sel.innerHTML = lista.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.name || p.id) + '</option>'; }).join('');
  }).catch(function () { row.hidden = true; });
}
function remotoSuscribirSesiones() {
  if (remotoEstado.unsubLista) return;
  if (!window.Cloud || typeof window.Cloud.subscribeSesionesRemotas !== 'function') return;
  try {
    remotoEstado.unsubLista = window.Cloud.subscribeSesionesRemotas(function (docs) { remotoRenderSesiones(docs || []); });
  } catch (e) {}
}
function remotoRenderSesiones(docs) {
  var box = document.getElementById('remotoSesiones');
  if (!box) return;
  var activas = docs.filter(function (s) { return s.estado === 'esperando' || s.estado === 'activa'; });
  if (!activas.length) { box.innerHTML = '<div class="empty">No hay sesiones activas.</div>'; return; }
  box.innerHTML = activas.map(function (s) {
    return '<div class="card"><h2>' + esc(s.creadorNombre || 'PC') + '</h2><div class="sub">Código: ' + esc(s.codigo || s.id || '') + ' · ' + (s.estado === 'activa' ? 'Alguien ya la está viendo' : 'Esperando visor') + (s.equipo ? ' · ' + esc(s.equipo) : '') + '</div><div class="actions"><button class="btn-dark" data-remoto-unirse="' + esc(s.codigo || s.id || '') + '">👁️ Ver pantalla</button></div></div>';
  }).join('');
}

// Escritorio revisado: el detector guarda en detalles las rutas de
// Escritorio realmente escaneadas (escritorioRutas, array de strings) y
// cuántos .lnk/.url encontró (atajosVistos, número). Solo se muestra
// cuando esos campos existen en el equipo detectado: 'Escritorio
// revisado: <ruta1, ruta2>' y, si hay conteo, '· N atajos vistos'. Sin
// rutas ni conteo no hay línea. Una ruta suelta (string) se acepta como
// una sola ruta; el conteo solo vale si es número (0 incluido).
function escritorioLine(d) {
  var det = (d && d.detalles) || {};
  var rutas = det.escritorioRutas;
  if (typeof rutas === 'string' && rutas) rutas = [rutas];
  var n = det.atajosVistos;
  var parts = [];
  if (Array.isArray(rutas) && rutas.length) parts.push('Escritorio revisado: ' + rutas.join(', '));
  if (typeof n === 'number') parts.push(parts.length ? n + ' atajos vistos' : 'Atajos vistos: ' + n);
  if (!parts.length) return '';
  return parts.join(' \u00b7 ');
}
// Redes del equipo: el detector trae redes [{nombre, ip, ipTipo}] (ipTipo
// 'Estática'|'Dinámica' o ''); la ip/ipTipo sueltas del adaptador principal
// se siguen mostrando por hardwareLine. Sin redes (o sin ip en ninguna)
// no hay línea en ningún sitio.
function redesText(eq) {
  var list = (eq && eq.redes) || [];
  if (!Array.isArray(list)) return '';
  return list.filter(function (r) { return r && r.ip; }).map(function (r) {
    return (r.nombre ? r.nombre + ': ' : '') + r.ip + (r.ipTipo ? ' (' + r.ipTipo + ')' : '');
  }).join(' \u00b7 ');
}
function redesLine(eq) {
  var t = redesText(eq);
  return t ? 'Redes: ' + t : '';
}
// Fuente del SO: el detector dice en detalles.osFuente de dónde sacó el
// nombre del sistema operativo ('registro' | 'cim' | 'computerinfo' | 'si').
function osFuenteLine(d) {
  var det = (d && d.detalles) || {};
  var v = det.osFuente;
  if (!v) return '';
  var names = { registro: 'Registro de Windows', cim: 'CIM (WMI)', computerinfo: 'Get-ComputerInfo', si: 'Información del sistema' };
  return 'SO detectado por: ' + (names[v] || v);
}
// Puntos N/A o quitados por equipo: naItems {id:true} no cuenta en el
// avance (ni numerador ni denominador) y no lo pide '¿Qué falta?';
// removedItems [id] oculta el punto de la tarjeta. Defaults {} / [] para
// equipos viejos que no traen estos campos (ver prepFromCloud).
function isNA(p, id) { return !!(p.naItems && p.naItems[id]); }
function isRemoved(p, id) { return (p.removedItems || []).indexOf(id) !== -1; }
function naText(p) {
  return allItems(p).filter(function (it) { return isNA(p, it.id); }).map(function (it) { return it.text; }).join('; ');
}
function pendingRequired(p) {
  return requiredItems(p).filter(function (it) { return !p.checks[it.id]; });
}
// El marcador 'No listo' se limpia solo al llegar al 100% (o al pulsar
// 'Listo' de nuevo, en su handler): al marcar/quitar un punto, al poner o
// quitar un N/A, o al elegir una opción, el avance puede llegar a 100%.
function clearNoListoIfDone(p) {
  if (p.noListo && progress(p) === 100) delete p.noListo;
}
// Borrador (238b): un equipo detectado guardado para después nace como
// prep en En preparación con los datos detectados (checks, hardware,
// versiones, autoDetectado) y los datos del formulario vacíos
// (inventario, usuario, área, correo), marcado borrador: true.
function prepFromDetectado(d) {
  var det = filterDetectedChecks(d.checks || {});
  var ver = d.versiones || {};
  return {
    id: uid(), createdAt: Date.now(), deliveredAt: null, readyAt: null,
    checks: det.checks, autoDetectado: det.ids, extraItems: [], reasignaciones: [], naItems: {}, removedItems: [],
    borrador: true,
    versiones: { so: (typeof ver.so === 'string' ? ver.so : ''), antivirus: (typeof ver.antivirus === 'string' ? ver.antivirus : ''), chrome: (typeof ver.chrome === 'string' ? ver.chrome : '') },
    equipo: { tipo: d.tipo || 'Desktop', marca: d.marca || '', modelo: d.modelo || '', serie: d.serie || '', inventario: '', hostname: d.hostname || '', cpu: d.cpu || '', ramGB: (d.ramGB == null ? '' : d.ramGB), discoGB: (d.discoGB == null ? '' : d.discoGB), discoTipo: d.discoTipo || '', ip: d.ip || '', ipTipo: d.ipTipo || '', anydeskId: d.anydeskId || '', anydeskAlias: d.anydeskAlias || '', redes: Array.isArray(d.redes) ? d.redes : [], fotoSerie: null },
    usuario: { nombre: '', area: '', correo: '' },
    tecnico: technicianName(),
    tecnicoUid: tecnicoUidFor(technicianName())
  };
}
// Tarjeta de un equipo detectado (282): datos, BitLocker, estado
// cambiable (Pendiente/Guardado/Entregado) y las acciones de siempre
// (Usar, AnyDesk, Guardar para después, WhatsApp, correo, Descartar).
function detEstadoHtml(d) {
  var actual = detEstado(d);
  return '<div class="det-estado" role="group" aria-label="Estado del equipo detectado">' +
    '<span class="det-estado-label">Estado:</span>' +
    DET_ESTADOS.map(function (e) {
      return '<button type="button" class="chip" data-det-estado="' + esc(d.id) + '" data-estado="' + e + '" aria-pressed="' + (e === actual ? 'true' : 'false') + '">' + DET_ESTADO_LABEL[e] + '</button>';
    }).join('') + '</div>';
}
function detCardHtml(d, esPrincipal) {
  var detLine = detLineFor(d);
  var hwLine = hardwareLine(d);
  if (d.so) hwLine = hwLine ? hwLine + ' • SO: ' + d.so : 'SO: ' + d.so;
  var verLine = versionesLine(d.versiones);
  var adLine = anydeskLine(d);
  var redesDet = redesLine(d);
  var osfLine = osFuenteLine(d);
  var escLine = escritorioLine(d);
  var blLine = bitlockerLine(d);
  var estado = detEstado(d);
  var badgeCls = estado === 'entregado' ? 'b-listo' : (estado === 'guardado' ? 'b-entr' : 'b-prep');
  return '<div class="card' + (esPrincipal ? ' det-principal' : '') + '"><h2>' + esc(d.hostname || 'Equipo') + '</h2>' +
    (esPrincipal ? '<span class="badge b-listo">🆕 Recién detectado</span> ' : '') +
    '<span class="badge ' + badgeCls + '">' + DET_ESTADO_LABEL[estado] + '</span>' +
    '<div class="sub">' + esc((d.marca || '') + ' ' + (d.modelo || '')) + ' · Serie: ' + esc(d.serie || '—') + '</div>' +
    (hwLine ? '<div class="sub">' + esc(hwLine) + '</div>' : '') +
    (blLine ? '<div class="sub">' + esc(blLine) + '</div>' : '') +
    (adLine ? '<div class="sub">' + esc(adLine) + '</div>' : '') +
    (redesDet ? '<div class="sub">' + esc(redesDet) + '</div>' : '') +
    (verLine ? '<div class="sub">' + esc(verLine) + '</div>' : '') +
    (osfLine ? '<div class="sub">' + esc(osfLine) + '</div>' : '') +
    (escLine ? '<div class="sub">' + esc(escLine) + '</div>' : '') +
    '<div class="sub">Detectado ' + timeAgo(d.detectadoEn) + (d.detectadoPor ? ' por ' + esc(d.detectadoPor) : '') + '</div>' +
    (detLine ? '<div class="sub">' + detLine + '</div>' : '') +
    detEstadoHtml(d) +
    '<div class="actions"><button class="btn-green" data-det-use="' + esc(d.id) + '">Usar este equipo</button>' +
    (adLine ? '<button class="btn-dark" data-det-anydesk="' + esc(d.anydeskId) + '">🖥️ Conectar por AnyDesk</button>' : '') +
    '<button class="btn-dark" data-det-save="' + esc(d.id) + '">💾 Guardar para después</button>' +
    '<button class="btn-dark" data-det-wa="' + esc(d.id) + '">📲 Compartir por WhatsApp</button>' +
    '<button class="btn-dark" data-det-mail="' + esc(d.id) + '">✉️ Compartir por correo</button>' +
    '<button class="btn-ghost" data-det-del="' + esc(d.id) + '">Descartar</button></div></div>';
}
// Equipos detectados (282): solo se listan los NO usados. El más
// reciente aparece solo como principal («Recién detectado») y los
// demás se organizan en Pendientes / Guardados / Entregados con
// contadores (el principal no se duplica en la lista inferior, pero
// su estado se cambia desde su propia tarjeta).
function renderDetectados() {
  var box = document.getElementById('detList');
  if (!box) return;
  refreshLimpiarInicioBtn();
  var ag = agruparDetectados(detectados);
  if (!ag.principal) { box.innerHTML = '<div class="empty">No hay equipos detectados pendientes.</div>'; refreshDetectarBtn(); return; }
  var html = '<h3 class="det-seccion">🆕 Recién detectado (1)</h3>' + detCardHtml(ag.principal, true);
  DET_ESTADOS.forEach(function (e) {
    var lista = ag.grupos[e];
    html += '<h3 class="det-seccion">' + DET_ESTADO_PLURAL[e] + ' (' + lista.length + ')</h3>';
    html += lista.length ? lista.map(function (d) { return detCardHtml(d, false); }).join('')
      : '<div class="empty">Sin equipos ' + DET_ESTADO_PLURAL[e].toLowerCase() + '.</div>';
  });
  box.innerHTML = html;
  refreshDetectarBtn();
}
async function migrateLocalPreparations() {
  try {
    var flag = PREP_MIG_KEY + ':' + cloudUser.uid;
    if (localStorage.getItem(flag)) return;
    var inCloud = await window.Cloud.getAllPreparations();
    var ids = {};
    inCloud.forEach(function (d) { ids[d.id] = true; });
    var pendientes = state.preparations.filter(function (p) { return !ids[p.id]; });
    for (var i = 0; i < pendientes.length; i++) {
      await window.Cloud.upsertPrep(prepToCloudDoc(pendientes[i]));
    }
    localStorage.setItem(flag, '1');
  } catch (e) { console.warn('Migración de preparaciones pendiente', e); }
}
// Al recibir la lista de la nube, conservar la foto de serie que cada
// teléfono ya tenía si la nube no la trae (la foto no siempre viaja).
function mergePrepsWithLocal(docs) {
  var localById = {};
  state.preparations.forEach(function (p) { localById[p.id] = p; });
  return docs.map(function (d) {
    var p = prepFromCloud(d);
    var local = localById[p.id];
    if (local && local.equipo && local.equipo.fotoSerie && !p.equipo.fotoSerie) p.equipo.fotoSerie = local.equipo.fotoSerie;
    return p;
  });
}
function technicianName() {
  return (cloudUser && (cloudUser.nombre || cloudUser.email)) || '';
}
var prefillUserName = '';
function prefillTecnico() {
  var f = document.getElementById('fTec');
  var name = technicianName();
  if (f && name && (!f.value || f.value === prefillUserName)) { f.value = name; prefillUserName = name; }
  var t = document.getElementById('tecnicoLine');
  if (t) t.textContent = name ? 'Analista: ' + name : '';
}
function applyRoleUI() {
  var isAdmin = cloudRole === 'admin';
  // (269) Usuarios ya no es pestaña: es el botón de la barra de
  // sesión, solo para el admin (la vista sigue existiendo).
  var btnUsu = document.getElementById('btnUsuarios');
  if (btnUsu) btnUsu.hidden = !isAdmin;
  var auRow = document.getElementById('adminUserRow');
  if (auRow) auRow.hidden = !isAdmin;
  if (isAdmin) refreshAdminUserFilter();
  if (!isAdmin && !document.getElementById('viewUsuarios').hidden) showVista('inicio');
  var bar = document.getElementById('sessionBar');
  bar.hidden = !cloudUser;
  if (cloudUser) document.getElementById('sessionUser').textContent = (cloudUser.nombre || cloudUser.email) + (cloudRole ? ' · ' + (cloudRole === 'admin' ? 'Administrador' : 'Usuario') : '');
  refreshMantAccess();
  refreshModulosAccess();
}
async function renderUsuarios() {
  var box = document.getElementById('userList');
  if (!CLOUD_ENABLED || cloudRole !== 'admin') { box.innerHTML = ''; return; }
  try {
    var users = await window.Cloud.listUsers();
    lastUsers = users;
    var locks = {};
    if (window.Cloud.listLoginLocks) {
      try {
        (await window.Cloud.listLoginLocks()).forEach(function (l) { locks[l.uid] = l; });
      } catch (e2) { /* sin bloqueos */ }
    }
    loadAiKey().then(refreshAiStatus);
    refreshAiStatus();
    loadModulos();
    box.innerHTML = users.map(function (u) {
      var locked = !!(locks[u.uid] && locks[u.uid].locked);
      return '<div class="card"><h2>' + esc(u.nombre || u.email) + '</h2>' +
        '<div class="sub">' + esc(u.email) + '</div>' +
        (u.usuario ? '<div class="sub">Usuario: ' + esc(u.usuario) + '</div>' : '') +
        '<span class="badge ' + (u.rol === 'admin' ? 'b-listo' : 'b-entr') + '">' + (u.rol === 'admin' ? 'Administrador' : 'Usuario') + '</span> ' +
        '<span class="badge ' + (u.activo === false ? 'b-prep' : 'b-listo') + '">' + (u.activo === false ? 'Desactivado' : 'Activo') + '</span>' +
        (locked ? ' <span class="badge b-prep">🔒 Bloqueada</span>' : '') +
        (u.mantBloqueado ? ' <span class="badge b-prep">🔧 Mantenimientos bloqueados</span>' : '') +
        '<div class="actions">' +
        '<button class="btn-ghost" data-user-toggle="' + u.uid + '">' + (u.activo === false ? 'Activar' : 'Desactivar') + '</button>' +
        '<button class="btn-ghost" data-user-role="' + u.uid + '">' + (u.rol === 'admin' ? 'Hacer usuario' : 'Hacer admin') + '</button>' +
        '<button class="btn-ghost" data-user-pass="' + u.uid + '">Contraseña</button>' +
        '<button class="btn-ghost" data-user-edit="' + u.uid + '">Editar</button>' +
        ((u.rol !== 'admin' && cloudUser && u.uid !== cloudUser.uid) ? '<button class="btn-ghost" data-user-mantblock="' + u.uid + '">' + (u.mantBloqueado ? 'Desbloquear mantenimientos' : 'Bloquear mantenimientos') + '</button>' : '') +
        (locked ? '<button class="btn-ghost" data-user-unlock="' + u.uid + '">🔓 Desbloquear</button>' : '') +
        '<button class="btn-danger" data-user-del="' + u.uid + '">Eliminar</button></div></div>';
    }).join('') || '<div class="empty">No hay usuarios.</div>';
  } catch (e) { box.innerHTML = '<div class="empty">No se pudieron cargar los usuarios.</div>'; }
}
async function migrateLocalRenta() {
  try {
    var flag = MIG_KEY + ':' + cloudUser.uid;
    if (localStorage.getItem(flag)) return;
    var inCloud = await window.Cloud.getAllRenta();
    var ids = {};
    inCloud.forEach(function (d) { ids[d.id] = true; });
    var pendientes = state.renta.filter(function (r) { return !ids[r.id]; });
    for (var i = 0; i < pendientes.length; i++) {
      await window.Cloud.upsertRenta(rentaToCloudDoc(pendientes[i]));
    }
    localStorage.setItem(flag, '1');
  } catch (e) { console.warn('Migración pendiente', e); }
}
async function checkBootstrap() {
  try {
    var done = await window.Cloud.isInitialized();
    document.getElementById('bootstrapBox').hidden = !!done;
    // El login siempre queda visible: si el admin ya se creó en Auth pero
    // su documento no se guardó, debe poder entrar para completar el alta.
    document.getElementById('loginBox').hidden = false;
  } catch (e) { /* sin conexión: mostrar el login normal */ }
}
async function onAuthChanged(user) {
  if (!user) {
    cloudUser = null; cloudRole = null;
    if (cloudUnsub) { cloudUnsub(); cloudUnsub = null; }
    if (cloudPrepUnsub) { cloudPrepUnsub(); cloudPrepUnsub = null; }
    if (cloudDetectadosUnsub) { cloudDetectadosUnsub(); cloudDetectadosUnsub = null; }
    if (cloudMantUnsub) { cloudMantUnsub(); cloudMantUnsub = null; }
    if (cloudModulosUnsub) { cloudModulosUnsub(); cloudModulosUnsub = null; }
    if (cloudUserUnsub) { cloudUserUnsub(); cloudUserUnsub = null; }
    invDesuscribir();
    mantenimientos = [];
    detectados = [];
    refreshDetectarBtn();
    document.getElementById('mainApp').hidden = true;
    document.getElementById('appHeader').hidden = true;
    document.getElementById('loginView').hidden = false;
    checkBootstrap();
    _authReady = true;
    return;
  }
  var doc = null;
  var lastReadErr = null;
  // Tres intentos: la lectura puede fallar al inicio (el documento se está
  // guardando o el token de sesión aún no llega a Firestore).
  var delays = [0, 1500, 3000];
  for (var i = 0; i < delays.length && !doc; i++) {
    if (delays[i]) await new Promise(function (r) { setTimeout(r, delays[i]); });
    try {
      doc = await window.Cloud.getUserDoc(user.uid);
    } catch (e) { lastReadErr = e; doc = null; }
  }
  if (!doc) {
    // El usuario existe en Auth pero su documento no se guardó
    // (alta de admin a medio crear). Si todavía no hay admin,
    // completar el alta como administrador en vez de quedarse trabado.
    try {
      var done = await window.Cloud.isInitialized();
      if (!done) {
        await window.Cloud.repairAdmin(user.uid, user.email);
        await new Promise(function (r) { setTimeout(r, 800); });
        doc = await window.Cloud.getUserDoc(user.uid);
      }
    } catch (e) { /* cae al mensaje de abajo */ }
  }
  if (!doc || doc.activo === false || !doc.rol) {
    if (doc && doc.activo === false) {
      document.getElementById('loginError').textContent = 'Tu usuario está desactivado. Contacta al administrador.';
      await window.Cloud.signOut();
      _authReady = true;
      return;
    }
    var codeTxt = lastReadErr && lastReadErr.code ? ' (' + lastReadErr.code + ')' : '';
    document.getElementById('loginError').textContent = 'Tu usuario no tiene rol asignado. Pide al administrador que te registre.' + codeTxt;
    // No cerrar sesión: el usuario puede reintentar sin volver a escribir
    // su contraseña (la lectura pudo fallar por red o por el token).
    document.getElementById('btnReintentarLogin').hidden = false;
    _authReady = true;
    return;
  }
  try {
    cloudUser = { uid: user.uid, email: user.email, nombre: doc.nombre || '', mantBloqueado: !!doc.mantBloqueado };
    cloudRole = doc.rol;
    document.getElementById('loginView').hidden = true;
    document.getElementById('mainApp').hidden = false;
    document.getElementById('appHeader').hidden = false;
    document.getElementById('loginError').textContent = '';
    document.getElementById('btnReintentarLogin').hidden = true;
    applyRoleUI();
    prefillTecnico();
    await migrateLocalRenta();
    await migrateLocalPreparations();
    await migrateLocalMants();
    if (cloudUnsub) cloudUnsub();
    cloudUnsub = window.Cloud.subscribeRenta(function (docs) {
      state.renta = docs.map(rentaFromCloud);
      save(); render();
    });
    if (cloudPrepUnsub) cloudPrepUnsub();
    cloudPrepUnsub = window.Cloud.subscribePreparations(function (docs) {
      state.preparations = mergePrepsWithLocal(docs);
      save(); render();
    });
    if (window.Cloud.subscribeDetectados) {
      if (cloudDetectadosUnsub) cloudDetectadosUnsub();
      cloudDetectadosUnsub = window.Cloud.subscribeDetectados(function (docs) {
        // 283: el analista solo ve los suyos (la query ya filtra por
        // creadoPor y las reglas lo refuerzan; detVisiblePara es la
        // red de seguridad en cliente). El admin ve todos.
        detectados = detVisiblePara(docs || [], cloudUser ? cloudUser.uid : null, cloudRole === 'admin');
        renderDetectados();
        // (252) Si el panel de Mantenimientos está abierto, la lista
        // se actualiza sola cuando llega la detección (la escritura
        // de reportDetected y la suscripción no son instantáneas).
        var mb = document.getElementById('mantDetBox');
        if (mb && !mb.hidden) renderMantDetectados();
      }, cloudRole === 'admin' ? null : (cloudUser ? cloudUser.uid : null));
    }
    if (window.Cloud.subscribeMantenimientos) {
      if (cloudMantUnsub) cloudMantUnsub();
      cloudMantUnsub = window.Cloud.subscribeMantenimientos(function (docs) {
        mantenimientos = mergeMantWithLocal(docs);
        saveMantLocal();
        renderMant();
        // (254) Si la vista de orden está abierta, re-renderizarla al
        // llegar cambios (p. ej. la firma del usuario por el link de
        // WhatsApp): si no, la orden se queda en "pendiente" hasta recargar.
        if (mantOrderId && !document.getElementById('mantOrderBox').hidden) {
          var mo = mantFind(mantOrderId);
          if (mo) { mantFillFromFirma(mo); renderMantOrder(mo); }
        }
      }, cloudRole === 'admin' ? null : (cloudUser ? cloudUser.uid : null));
    }
    if (window.Cloud.subscribeResponsivas) {
      if (cloudRespUnsub) cloudRespUnsub();
      cloudRespUnsub = window.Cloud.subscribeResponsivas(function (docs) {
        responsivas = docs || [];
        renderRespList();
      }, cloudRole === 'admin' ? null : (cloudUser ? cloudUser.uid : null));
    }
    if (window.Cloud.subscribeAcuses) {
      if (cloudAcuseUnsub) cloudAcuseUnsub();
      cloudAcuseUnsub = window.Cloud.subscribeAcuses(function (docs) {
        acuses = mergeAcuseWithLocal(docs);
        saveAcuseLocal();
        renderAcuseList();
      }, cloudRole === 'admin' ? null : (cloudUser ? cloudUser.uid : null));
    }
    if (window.Cloud.subscribeCartas) {
      if (cloudCartaUnsub) cloudCartaUnsub();
      cloudCartaUnsub = window.Cloud.subscribeCartas(function (docs) {
        cartas = mergeCartaWithLocal(docs);
        saveCartaLocal();
        renderCartaList();
      }, cloudRole === 'admin' ? null : (cloudUser ? cloudUser.uid : null));
    }
    if (window.Cloud.subscribeUserDoc) {
      if (cloudUserUnsub) cloudUserUnsub();
      cloudUserUnsub = window.Cloud.subscribeUserDoc(cloudUser.uid, function (d) {
        if (!d || !cloudUser) return;
        var antes = !!cloudUser.mantBloqueado;
        cloudUser.mantBloqueado = !!d.mantBloqueado;
        refreshMantAccess();
        // (254) El bloqueo llega en vivo: si estaba dentro de
        // Mantenimientos, se le saca a Inicio con el aviso.
        if (!antes && cloudUser.mantBloqueado && !document.getElementById('viewMant').hidden) {
          showToast('El acceso a Mantenimientos está bloqueado por el administrador.');
          showVista('inicio');
        }
      });
    }
    // (279) Módulos: suscripción en vivo a config/modulos; al
    // cambiar, se aplica en todos los teléfonos al instante.
    if (window.Cloud.subscribeModulos) {
      if (cloudModulosUnsub) cloudModulosUnsub();
      cloudModulosUnsub = window.Cloud.subscribeModulos(function (d) { modulosAplicar(d); });
    }
    // (287) Inventarios: analista solo los suyos, admin todos.
    invSuscribir();
    loadModulos();
    startEquipo();
    render();
    showVista('inicio');
    loadAiKey();
    _authReady = true;
  } catch (e) {
    document.getElementById('loginError').textContent = 'No se pudo verificar tu usuario. Revisa tu conexión.' + (e && e.code ? ' (' + e.code + ')' : '');
    _authReady = true;
  }
}
var _authReady = false;
async function boot() {
  if (!CLOUD_ENABLED) { document.getElementById('mainApp').hidden = false; document.getElementById('appHeader').hidden = false; _authReady = true; render(); showVista('inicio'); return; }
  var ok = false;
  try { ok = window.Cloud && await window.Cloud.init(window.FIREBASE_CONFIG); } catch (e) { ok = false; }
  if (!ok) { CLOUD_ENABLED = false; document.getElementById('mainApp').hidden = false; document.getElementById('appHeader').hidden = false; _authReady = true; render(); showVista('inicio'); return; }
  // Escritorio (251): el .exe siempre pide iniciar sesión al abrirse.
  // Se cierra cualquier sesión guardada ANTES de escuchar el estado de
  // autenticación, para que onAuthChanged nunca vea una sesión vieja ni
  // parpadee la interfaz. Si el cierre falla, se sigue al login igual.
  if (window.Desktop && window.Cloud && window.Cloud.signOut) {
    try { await window.Cloud.signOut(); } catch (e) { /* seguir al login */ }
  }
  document.getElementById('mainApp').hidden = true;
  document.getElementById('appHeader').hidden = true;
  document.getElementById('loginView').hidden = false;
  window.Cloud.onAuth(function (user) { onAuthChanged(user); });
  checkBootstrap();
  var savedId = localStorage.getItem('checklist-login-id');
  if (savedId) document.getElementById('loginEmail').value = savedId;
  if (localStorage.getItem('checklist-remember') === '0') document.getElementById('loginRemember').checked = false;
  // Escritorio (251): la sesión nunca se recuerda ni hay huella en el
  // .exe; en el teléfono todo sigue como siempre.
  if (window.Desktop) {
    var remRow = document.getElementById('loginRememberRow');
    if (remRow) remRow.hidden = true;
    document.getElementById('loginRemember').checked = false;
  } else {
    var remRow2 = document.getElementById('loginRememberRow');
    if (remRow2) remRow2.hidden = false;
  }
  refreshBioButton();
}

var filterStatus = 'todos';
var todosPage = 0;
var searchText = '';
// Ver equipos de otros analistas (238b): por defecto OCULTOS. El estado
// se recuerda por teléfono (localStorage): quien lo enciende lo vuelve a
// encontrar encendido al abrir la app; sin valor guardado, apagado.
var SHOW_OTHERS_KEY = 'checklist-soporte-ver-otros-v1';
var showOthers = false;
try { showOthers = localStorage.getItem(SHOW_OTHERS_KEY) === '1'; } catch (e) { showOthers = false; }

function allItems(prep) {
  var isRe = !!(prep.reasignaciones && prep.reasignaciones.length);
  var items = state.template.filter(function (t) { return !t.reassignOnly || isRe; }).map(function (t) { return { id: t.id, group: t.group, text: t.text, extra: false, options: t.options, optional: !!t.optional, reassignOnly: !!t.reassignOnly }; });
  (prep.extraItems || []).forEach(function (x) { items.push({ id: x.id, group: x.group, text: x.text, extra: true }); });
  return items;
}
function itemDisplayText(prep, it) {
  var txt = it.text;
  if (it.options && typeof prep.checks[it.id] === 'string' && prep.checks[it.id]) txt += ' — ' + prep.checks[it.id];
  return txt;
}
function requiredItems(prep) {
  // N/A y quitados quedan fuera: progress(), faltaPrompt(), waTextOne()
  // y avanceText() los heredan gratis al usar requiredItems().
  return allItems(prep).filter(function (it) { return !it.optional && !isNA(prep, it.id) && !isRemoved(prep, it.id); });
}
function progress(prep) {
  var all = allItems(prep);
  var items = requiredItems(prep);
  if (!all.length) return 0;
  if (!items.length) return 100;
  var done = items.filter(function (it) { return prep.checks[it.id]; }).length;
  return Math.round(done / items.length * 100);
}
function statusOf(prep) {
  if (prep.deliveredAt) return 'entregado';
  if (prep.readyAt) return 'listo';
  return progress(prep) === 100 ? 'listo' : 'preparacion';
}
function statusLabel(s) {
  return s === 'entregado' ? 'Entregado' : s === 'listo' ? 'Listo para entregar' : 'En preparación';
}
function statusClass(s) {
  return s === 'entregado' ? 'b-entr' : s === 'listo' ? 'b-listo' : 'b-prep';
}
var DELIVERED_VISIBLE_DAYS = 15;
function deliveredVisible(p) {
  if (!p.deliveredAt) return true;
  if (cloudRole === 'admin') return true;
  return (Date.now() - p.deliveredAt) <= DELIVERED_VISIBLE_DAYS * 86400000;
}
function visiblePreps() { return state.preparations.filter(deliveredVisible); }
// Permisos por analista (251): cada equipo tiene un analista responsable
// (prep.tecnicoUid + prep.tecnico). El admin puede con todos; un usuario
// normal solo edita los suyos; los de otros son solo lectura (WhatsApp y
// correo). Sin sesión (modo local) no hay restricciones.
var adminViewUid = 'todos'; // admin: 'todos' = Todos los usuarios, o el uid de un analista
function isOwnPrep(p) {
  if (!cloudUser) return true;
  if (p.tecnicoUid) return p.tecnicoUid === cloudUser.uid;
  // Equipos viejos sin tecnicoUid: respaldo por el nombre del analista.
  if (p.tecnico && (p.tecnico === technicianName() || p.tecnico === cloudUser.nombre)) return true;
  // Participó en una reasignación: fue el analista que la registró.
  var tn = technicianName();
  return (p.reasignaciones || []).some(function (r) { return r.analista === tn || r.analista === cloudUser.nombre; });
}
function isPrepOfAnalyst(p, uid) {
  if (p.tecnicoUid) return p.tecnicoUid === uid;
  var u = null;
  teamUsers.forEach(function (x) { if (x.uid === uid) u = x; });
  if (u && p.tecnico) return p.tecnico === (u.nombre || u.email);
  return false;
}
function canEditPrep(p) { return cloudRole === 'admin' || isOwnPrep(p); }
// Uid del analista responsable por su nombre: el propio usuario, o un
// compañero de teamUsers si se escribió su nombre a mano en el formulario.
function tecnicoUidFor(nombre) {
  if (!nombre) return cloudUser ? cloudUser.uid : '';
  if (cloudUser && (nombre === cloudUser.nombre || nombre === cloudUser.email)) return cloudUser.uid;
  var hit = null;
  teamUsers.forEach(function (u) { if (u.nombre === nombre || u.email === nombre) hit = u; });
  if (hit) return hit.uid;
  return '';
}
function analystOptionsHtml(excludeUid) {
  return teamUsers.filter(function (u) { return u.uid !== excludeUid; }).map(function (u) {
    return '<option value="' + esc(u.uid) + '">' + esc(u.nombre || u.email || 'Usuario') + '</option>';
  }).join('');
}
function refreshAdminUserFilter() {
  var sel = document.getElementById('adminUserFilter');
  if (!sel) return;
  var cur = adminViewUid || 'todos';
  sel.innerHTML = '<option value="todos">Todos los usuarios</option>' + teamUsers.map(function (u) {
    return '<option value="' + esc(u.uid) + '"' + (u.uid === cur ? ' selected' : '') + '>' + esc(u.nombre || u.email || 'Usuario') + '</option>';
  }).join('');
  sel.value = cur;
}
function asignacionesText(p) {
  return (p.asignaciones || []).map(function (a) { return (a.de || '—') + ' → ' + (a.a || '—') + ' (' + fmtDate(a.fecha) + ')'; }).join('; ');
}
// Asignar (251): transfiere la responsabilidad al nuevo analista y lo
// registra en prep.asignaciones (distinto de reasignaciones, que cambia el
// TITULAR del equipo). El traspaso resuelve cualquier solicitud pendiente.
function doAssign(prep, newUid, newNombre) {
  if (!prep.asignaciones) prep.asignaciones = [];
  prep.asignaciones.push({ de: prep.tecnico || '', a: newNombre, fecha: Date.now() });
  prep.tecnicoUid = newUid;
  prep.tecnico = newNombre;
  prep.solicitudAsignacion = null;
}
function reassignText(p) {
  return (p.reasignaciones || []).map(function (r) {
    return (r.de || '—') + ' → ' + (r.a || '—') + ' (' + fmtDate(r.fecha) + ')';
  }).join('; ');
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
// Fecha de un valor que puede venir como Date, número (ms), string ISO o
// Timestamp de Firestore ({seconds, nanoseconds} o con .toDate()). En
// En la versión anterior un firmadoEn Timestamp llegaba como objeto y new Date() devolvía
// "Invalid Date" en la conformidad del PDF. Devuelve null si no es válida.
function fechaDe(v) {
  if (v == null || v === '') return null;
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  if (typeof v === 'object') {
    if (typeof v.toDate === 'function') {
      try { var d0 = v.toDate(); return (d0 instanceof Date && !isNaN(d0.getTime())) ? d0 : null; } catch (e) { return null; }
    }
    if (typeof v.seconds === 'number') {
      var d1 = new Date(v.seconds * 1000);
      return isNaN(d1.getTime()) ? null : d1;
    }
    return null;
  }
  var d2 = new Date(v);
  return isNaN(d2.getTime()) ? null : d2;
}
function fmtDate(ts) {
  var d = fechaDe(ts);
  if (!d) return '-';
  return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) +
    ' ' + d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
}
function fmtTime(ts) {
  var d = fechaDe(ts);
  return d ? d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) : '-';
}
// Solo la fecha, sin hora (256): el bloque de conformidad del PDF ya no
// lleva hora; la fecha es la misma fecha válida de fechaDe, o '-'.
function fmtFecha(v) {
  var d = fechaDe(v);
  return d ? d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
}
// Fecha de hoy en formato de <input type="date"> (AAAA-MM-DD) con la
// fecha local del teléfono, sin depender de la zona horaria.
function hoyISO() {
  var d = new Date();
  function p(n) { return (n < 10 ? '0' : '') + n; }
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
// (267) Fecha larga del Acuse y la Carta, como en el formato real:
// "30 de Octubre de 2026" (día sin cero + "de" + mes CON MAYÚSCULA +
// "de" + año). Acepta 'AAAA-MM-DD' (el valor del input date) o
// cualquier valor de fechaDe. Se parsea por partes para no depender
// de la zona horaria.
var MESES_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
function fmtFechaLarga(v) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || ''));
  if (m) {
    var mi = Number(m[2]);
    if (mi < 1 || mi > 12) return '-';
    return Number(m[3]) + ' de ' + MESES_ES[mi - 1] + ' de ' + m[1];
  }
  var d = fechaDe(v);
  if (!d) return '-';
  return d.getDate() + ' de ' + MESES_ES[d.getMonth()] + ' de ' + d.getFullYear();
}
function timeAgo(ms) {
  if (!ms) return 'sin registro';
  var d = Date.now() - ms;
  if (d < 60 * 1000) return 'hace un momento';
  if (d < 60 * 60 * 1000) return 'hace ' + Math.floor(d / 60000) + ' min';
  if (d < 24 * 60 * 60 * 1000) return 'hace ' + Math.floor(d / 3600000) + ' h';
  return fmtDate(ms);
}

// Generador de PDF sin dependencias: un PDF 1.4 valido con Helvetica.
function pdfEsc(s) {
  return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}
function pdfBytes(str) {
  var b = new Uint8Array(str.length);
  for (var i = 0; i < str.length; i++) b[i] = str.charCodeAt(i) & 0xFF;
  return b;
}
function wrapText(text, maxChars) {
  var words = String(text).split(/\s+/).filter(Boolean);
  var lines = [], cur = '';
  words.forEach(function (w) {
    if ((cur + ' ' + w).trim().length > maxChars && cur) { lines.push(cur); cur = w; }
    else cur = (cur + ' ' + w).trim();
  });
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}
// (278) Wrap por ANCHO REAL (para justificar): reparte las
// palabras en líneas que no superan maxW puntos según
// pdfTextWidth (anchos reales de Helvetica), en vez de contar
// caracteres como wrapText. El texto sale verbatim (mismas
// palabras, mismo orden); solo cambian los cortes de línea, y
// cada línea queda casi llena, así el espaciado extra al
// justificar es pequeño (décimas de punto por palabra). Lo usa
// el texto legal de la Carta (página 2).
function wrapTextWidth(text, maxW, f, s) {
  var words = pdfSafe(text).split(/\s+/).filter(Boolean);
  var lines = [], cur = '';
  words.forEach(function (w) {
    var trial = cur ? cur + ' ' + w : w;
    if (cur && pdfTextWidth(trial, f, s) > maxW) { lines.push(cur); cur = w; }
    else cur = trial;
  });
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}
// (267) Logo Lapi para los PDFs del Acuse y la Carta: recortado del
// encabezado original FO-SI-10 (word/media/image1.jpeg del docx): "Lapi"
// naranja + "Salud Integral" + "Laboratorio Médico" teal. El archivo
// canónico es www/assets/logo-lapi.jpg (276x161, md5
// b9f5fb0c610a42aa47332a07d622f4c3); aquí va en base64 para que el PDF lo
// lleve incrustado sin depender de fetch (la app es un solo
// www/index.html y los tests de node evalúan este script). El logo del
// docx del Acuse (word/media/image1.png) es otra variante ("Certificado
// ISO 9001:2000") y NO se usa: el formato real que muestra la captura
// es el de "Laboratorio Médico".
var LOGO_LAPI_JPEG_B64 = '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCAChARQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD9U6KKQ9KAG474pehoJ5rkviL8RdF+GujRa1rkNxJDNOLdRAgZtxVmGQSOMKawxGJpYSk6tZ2it2aUaNTEVFTpq8nokdZkA4FLgV4b/wANb/DzH/Hhq3/fhf8A4qum+Hnx18K/EjWZdC0W2vo7iKEzkzRhV2ggdcnnkV5GG4lyvGVVRo1lKT2R6eIyHMsLTdWtRlGK3bPTqKapyetOr3jyAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKQnFAC0U3caTd70rgPopoYdzSg5pgLRRRQAUUUUAFFFFABRRRQAUh7fWlpD0oAD0rwj9rz/kn+nf9hVP/RUte7k8GvCf2vMD4fad/wBhVP8A0VLXzPF3/Imr/wCFnucM/wDI3w/+JHyI3Qn2r2r9kzCfEi7/AOwc/wD6GleKHofxr2r9k7/kpNz/ANg9/wD0Ylfz7wa/+Fuh/iP3fjBL+xq9ux9jJ2+lPpi8fyp2ecV/VCP5sFooooAKKKKACiiigAooooAKKKKACiiigAooooAKQ9KWkPSgBpIFQvcRRZaV0QDrmku7hLWCS5c7UiUuc9gBXxH8VvjP4l8ba7dwWOpXFjpFvK8MMMLlfMAONzsDznnjpgivmOJOJcPw5RVWquaUtke9w/w9iOIK7p0Xyxjuz7ciuoJiRDNG5HXBzUwJJ4HGK/O/w3478W+Er+O/0LXbuF423GNpGaJ/ZlJxg+tfb3wr8dw/EPwjZ+I44/LmkBiuY852SqcMPpkZB9DXBwzxnhuIpOiouE1rZ63R3cScI4rh5RqTkpQel10Z21FNXPenV9sfJhRRRQAUUUUAFFFFABSHt9aWkPb60AJ2P414T+17/wAk+07/ALCsf/oqWvdux/GvCf2vf+Sfad/2FY//AEVLXzXF/wDyJcR/hZ7nDH/I3w/+JHyIf4/xr2v9k7/kpF3/ANg5/wD0YleKH+P8a9r/AGTv+SkXf/YOf/0Ylfz3wb/yO6H+I/d+MP8AkS1v8P6n2Kv9aUfepF/rSj71f1Sj+bB1FFFABRTHYgcetMMuwEsenrUuSirsN3Yl69aCfaud1bx54Q0ME6t4isLUqOVkmUH8utc5/wAL7+E/mBP+E20/Ocf6zj+VcFTNcFSdp1Yp+qOunl+Lqq8KUmvRnog570p9+a53SfHvg/XQv9keIrC5LdFjmUk/hmt5JBIoZTkGumjiaOIV6UlJeTuYVaNSi7VIteqsPHTpR26UwlhjnArA8V+PPDHgm3gufE2rw2MdyxSJpTgM2M4/KnWr06EHUquyXcmnTnWmoU1dvojohxz1oBGOa84P7QPwm4x4xsj/AMCP+FbvhX4leDfG001v4a1y3vZLdQ0ix5yoPeuSjm+BxE/Z0qsXLsmjqqZdi6MHOpSkkurTOq7cUDnrXK+J/iZ4K8HAf2/4gtLV26RtIN5+ijk1z2m/tCfCzVrhbWDxNHG7navnxvGCfYsBSqZzgKVT2VSrFS7XHTyzGVoe0p0pNd7M9MFIT7VWtry3u4luLeZZI3G5XQgqw9QanLEgHFd8ZqSUou9zicXHR6Gfr1i2o6Ne2Ctj7RA8Q9tykf1r87NX0u80fV7zR9QgaK6s5nhkRs5BDH+mPriv0L8R+KNC8Kaa2q+IdThsrWPrJK2Bn+teAfEnW/2dfiJcfbrzXha6goCm7t0Icjtu4+b8ea/M/EHLKGaQgo1YxqQ6N73P0HgXNK2V1Zt0ZTpz3aTdmj5oOADvJHHXBr7O/Zh8O32h/DiKS/ieKS/ne6jjcYIjOApx7gZ/GvIvDGj/ALN+haimoan4sudVMTB0iuUxGp7ZVQM19EeD/ip4A8VznS/DetW8k8a8W4+Rgo9FOK8bgHKKGWYv6xXrRc2rKKae563HGc1c0w6oUKElBauTTR2606mKf5U4dK/aEflAtFFFMAooooAKKKKACkPb60tIelACdj+NeE/te/8AIgab/wBhVP8A0VLXu5HBrwj9rz/kn+m/9hWP/wBFS181xf8A8iXEf4We5wx/yN8P/iR8iHoT9a9r/ZO/5KRd/wDYOf8A9GJXin8J+hr2v9k7/kpF3/2Dn/8ARiV/PfBv/I7of4j934w/5Etb/D+p9ir/AFpR96kX+tKPvV/VKP5sHUh6UtIelJ7ARMeORzXx58bvjP46uPF2q+FdO1N9N0+xm8kLattklG3+J+3U8CvsVvukmvgb4n2N7qvxY8R2Wm2c91O+oukcMCF3bp27fy96/OfEXF4qhg6cMLJpylbTrp5H3XAGGwtfHTli4pqMbq+y18zi5XeaRpppHkdj8zOxZifcnrTc8c81654f/Zj+JWtQx3F5HZ6arfwXEpMmP91QR+tSa9+y98RtHtnurJ7LUQikmONmSQ/7oIwfzr8enwznlWn7eVKT6n6yuJ8lhV9hGrFa9P8AM8hhklt3E8EjxOvIeNirD6EdK9c+G37RfizwfcxWfiC5l1jSshXMjbp4l9Vb+LHoefyrye7s7uxupbO9tpbe4gYpJFKNrow6gjsf8RUXGQ2SMclu4rhy/OMdk1dSpTcWt1r+KPQx2UYDOaNqkFJNb/qmfoz4c8Q6X4p0i21nR7lLi2uUEiOpzwe31rwv9sJv+JFoeO16/P8A2zNcp+yh42uLDxBceCbmb/RL1GuLZN3CSrguAPRhk/ga6v8AbDwdA0LH/P6//oBr9ozHO1nfC1TFR0laz9T8Zy/KHk3E9PCy1Slp6any1nJAPIyOD3rqfA/xB1jwFb6q2gYW81KJIlnIB8oAnkKeCa5YdaQ4A56e/TH+ea/CcLjK+FqKpRk1Jdj9yxWDoYuk6VaKcXv2J76+utRupNQv7ma5uJyWeaZizsfcnn8Kr7c8ADLegGa7bwp8HPiB4zsDq2i6G32VhujlnbyhLjuo759TXN69oOseG9Rl0jX9Pls7qLh4pRg49VPRh05FdWJwWY06f1qvGXLL7Tuc2FxuAnUeFw8480d4q35HovwS+NOp+AtVg0nVbt59AncKyMxP2XJA3KT/AAjuPevtK3uIb63juIHDRyqGVgeoPpX5sYLYUnjjJ9MV9hfsveOJfEXgttDvZS91o7+QCxyTERlD/T8K/U/DjiWrWm8txMrq14/5H5l4h8O0qCWY4aNukv8AM4H9r++uX13QtN8wi3SCSXZ237gM/l/M189k85r379r/AB/wlOh4/wCfST/0MV4AetfEcdVZPO6uuzPseB6cf7FpWVtPv1Cug+H95PZeOfD9zbSGN01K3UMpwcNIARx1yCRXP1teCf8AkctB/wCwna/+jVr5/Kqs442k4vXmX5nv5pThLBVVJX91/kfonBkxqfVakUd6jgH7pD/sipR1xX9cUHemmz+V5fELRRRWwgooooAKKKKACkPb60tIe31oAD0P0rwj9r7/AJEDTf8AsLR/+iZa93PQ/SvCP2vefh/pv/YWj/8ARMtfNcXf8iWv/hZ7nDP/ACN6H+JHyIeh/Gva/wBk7/kpF3/2Dn/9GJXih6H8a9q/ZP8A+SkXX/YOf/0Ylfz3wb/yO6H+I/d+MP8AkS1v8P6n2Mv9aUfepF/rS/xV/VKP5sHUjdKDntSEHI5pMBknKEZ615ndWPw0+Ec+qeMNYuIYr7VrmS4kmlw8rsedkY64AHQV2ni7xJY+E/D15r+pSBYLOJpCScZIHA/E8fjXwV458b6z4/1+bW9Zmb94SLeAnKQRZ4QDp0xk9+K+C404koZJTguRSqbxT6eZ9jwjw9XzypKPM40/tNdfI+gdV/a/0aG4aPR/C15cRL/HLKsR+uAG/n+VaHh79rbwlfyCHxBpN5pm5seblZo19yV6flXydgfdwOOnA/SlCliepPryD+dflsPEXOYVOZtNdrH6ZLw9yiVLlV7977H0N+0lonhjxFolh8SfC1zbT5kW3uJISCHRgSpbHcEY55O72r54z0PrzViHUby3s57CC7kS1uT+9hUnY2DxkdMjnnrVYn1GPT6V81nuZ0s3xTxUIcjaV10v3Posgyupk+G+qznzpP3X1S7M9A+AjMPi1oO04/eSD8PKfivZf2wf+QDoQ/6fG/8ARZrxn4Cf8la0D/rrJ/6LavZv2wuNB0P2vD/6LNfcZI78I4nyZ8TnUbcW4ZeX+Z8tV2Hwn8G/8J1450/QpUJtt32i6xx+6XnH4kAfjXHg45zXv37INgkvijWr91BaG1jiGecZbP8A7LXx/CmCjjs2pUqmzep9fxTjp4DKqtWno0v+AfU1jYW+n2sdjZwpHFEgRVUYAUDAFeQ/tM+ALbxH4Ml8Q21sDqGjgzq6j5miH31/Lke4r2c9Ac89KzPFFrHeeHtRtXUMstvIpB6HINf0lnGXUcZl1TDSStZ2Xay0P54yrHVcHjqeJi/eUlr3u9T85jk4H8RPXHXmvaP2VNYNh8RLnTWYiK/s2PXqyEEfoTXjMsXkyPCM4jZkBz6Ej+lehfs/ytD8WNF2HHmNKp+hQ/4V/N/DdV4PO6XL0lb9D+heJYLFZLV5usLndftfrjxVofPBtZP/AEIV4BXv/wC19/yNWh5zg2kg/wDHhXgJHNdHHFnnda3f9Dm4Jdslo37fqJW14I/5HLQP+wna/wDo1axa2vBGP+E00D0/tS1/9GrXz+V/77S/xL8z6DM01g6v+F/kfonb48lP90VIR3qO3/1agg/dFSnpX9e0dKaR/Kkt2LRRRWxIUUUUAFFFFABSHt9aWkPb60AB6H6V4P8Ate/8k/03/sLR/wDomWveD0P0rwb9r7/kQNM/7C0f/omWvmeL/wDkS1/8LPc4Z/5G9D/Ej5GPQ/jXtX7J3/JSLv8A7Bzf+jFrxUZOQenNe1/snYHxIut3/QOb8961/PnBumdUG/5j944wd8lrf4T7FHrTv4jTB1NLz2r+qLn81ikYFISMdeaXOOtNJ5wP1o3E2eBftba7LZ+EtP0WIlRf3fz89URSfyzivk4ZJCnPQDj1719Ofth2spsNAvFTMa3MiMQeBlP/AKxr5iGDyfXnH4f/AK6/m/xEqTqZ1JT2SSP6B8PYQhk8ZR3bdz2D4GfA2P4kQy6/rlzLBpUUnlJHEcNOw+9z2A6fWvZtT/ZY+GtzatDZQ3tpNtIWVLgsV/Bsj+tH7K1/a3Hwzito5A01vczCROMgs5YHHuGr2htp5PGOtfpfDHC+VVcqp1KlNSlJXbe5+bcR8SZpHNKsI1HFRdklov8Agn56fEDwZfeAfFF34bv5RKYCHilAwJIm+6cfofcGucPTAr1r9p+/t774oypAwY21nFDIQeN2WY/j81eSkHBNfhvEGGpYPMqtGh8Kk7H7Xw/iauLy6lWr/FKKbO/+A3/JWNBx/wA9H/8ARbV7N+2D/wAgLQ/+vw/+izXjPwG/5KxoP/XST/0W1ezftg/8gHQz/wBPh/8ARZr7rI1bhLE+p8Pnf/JW4b0/zPlqvef2RtSitvGGraY7hTcWiSKD3Ktz/OvBsA5BrpPh54wn8DeMLDxHEGMcEm2dFIzJG3BUe5yK+N4Yx8ctzSlXm9E9fmfZcT4GWZZXVowXvW0P0JGax/GF/BpfhjUr6dwqQWsjEnpwpqTQPEOl+ItLg1bSb2K4t7hAysjAjGPb/PFeK/tOfE2y0/w8/gjTZ1k1DURtnVW/1cGecnsW4wPrX9H51nGGwmW1MS5Kzjp53XQ/nnKcsr4zMIYZRd+ZX8rPqfKUknmSPOV/1jMxAPQk5Ir0z9nDT3v/AIr6cVBItoJZmOOOFx/7NXmXHbHBwPTPr/Kvob9kPw69xrOseJZIz5cEaWkb/wC0Tucfotfz7wnQeOzyk0r+9d+h+98V1o4HJKqb6WXz0PT/AI3/AAcHxOtLW7sb5LTUrDf5TuhZXVh9045645GenT0+ONc0m40HWL3Rbt0aeymaCRo+VZl4JGef0Ffo6wHltzng1+e/xM/5KL4k/wCwlP8A+hV9x4n5VhsPGGNgvfk7N/I+J8NMzxNWrPBTlenFXRzmPWvePgR8C7rXrnR/H+p6lD9ghl+0wQRqd7ujcBiRjGR+leDZI6V9wfs4AH4SaKD02y/rK1fN+HmW4fMsyf1iPNyK69bn0XiBmWIy/LorDvl53Z+lj06PC/JjoKeGyaMKvOOfagAV/RsVyqx+A9R1FFFUMKKKKACiiigApD2+tLRQAh6V4N+18P8Ai3+mn/qLR/8AomWvdycAgV5Z+0T4M1Dxn8PJ4NKhM15YTJexQj/lptBDAe+1jj3FfP8AFFGpicqrUqSvJxdj1+H60MPmlCrVdoqSufEZx2rq/hh46ufh74vtfEUMDTxANFcRL1aJuuPcHBH0rlp4pbWRre5SSGRDgxyqUcdeoP8Anio96EEFwQRjqK/l/CyxeXYhVqaanF9j+lMTHDZlQlQqO8JKz9D7Stf2n/hXLBHLLqk8TMAWja1lJRu4Py9R3qb/AIad+FA/5jM+P+vSX/4mvicuh53gnp26f5NG+P8Avr+lfoMfEjOIpLkT+TPg5eHWVJ/xHb1R9rn9p34UDka1Nn/r0l/+Jq3o/wC0L8Ndf1W00bTNXkkuryZYokNtIAWPuQBXw7vQdGH6V1XwoKN8SvDYyMi/jIyR6GuvL/ELNcViqdGpBJSkk9H1ZxY/gHLMLhp1qdRtxTe6Prv4/eDJvG3w6vLWxjD3lptu4FH8RTkr+IyK+HDnJDjYQSGU8EHuPqM4r9J2QSxkNypGMf8A1q+Zvjb+ztfz6hceK/AtqJjcHfc2K4BLc5aP1J7rXs+IHC9bMUswwyvJL3kt7Hk8B8S0sucsBinaEndN9GeLeCfiF4q+H189/wCG77yvNI86GRN8cmOmR+Hbmu5uf2pPihcQyQj+y4iykb0t3DLnuMn+Yryi+sb3TJXttSsri2lQlWSWNlOfQ8U/T9K1PV51tdL025u5WO1UggLEn8OP1r8uwmZ51g4fVMPKaXbU/TMXlmS4yf1qvGEn3029Ruo6he6tez6lqF01xdXLmWaVmBLMe5xVd+nXNega78GvFHhfwZN4w8TKLIBkSK2J3OdxxlucD6V58zqehX8Dnj8687H5djcLUTxUWpPXXfU78ux+CxVO2EknGOmnl0O/+Av/ACVjQc/89ZP/AEW1ezfthf8AIC0L/r8b/wBFmvGPgMVPxZ0ABh/rH4/7Zt717P8Atgkf2FoQ7i8b/wBFmv0HJU1wlib9z4DOWpcWYbl7f5ny1QeRgcHtRxnmux+G/wANtR+JE+p2Gk3aQXllCssaSj5XJOME9vrX5rg8HWx1ZUaCvJ7I/ScZjKOAouvWlaK3Zk6P4y8U+HonttD8QX1lC5OYoZmC89cDoKybq5ub2d729nknuJSWkklbc7H1JPWtrxH4G8WeEblrbXtCu7cr/GIy8be6uODWJBDcXMogtYHmlJwqRxs5JPsM12YmlmKaw1dS02Tv+COPDVcud8VQ5fe6q1/vGBXZgiRl2PyqoHJJ4AA+pr7t+B/go+CPAFhpsyAXc6/abo4581xkj8OB+FeKfAz9n3VrnVLbxf41sTbWtqwktbSUfvJH7O47Adh9K+qEQRgIAcAcV+xeHfDVTAxlj8VHllJWS8j8l8QOI6WYTjgsPK8Yu7a79vkOb7jfSvz2+JX/ACUPxJ/2FJv/AEKv0KblcetfDfx88Fal4Y8fapqE1pJ/Z+pzm6huNpMfzAEqT2Oc/hit/FDCVMRgKcqcW1GWtumhh4bYmlQzCcakrOUdPvPNh1r7f/ZxIX4S6KTxlZO//TV6+JbGyu9Tu47DTbaS5uZmCRxRLuZmPA4Hvivr+00PWPBnhDw14Q+0SQLHb5n8tzGksx+Z1L8FQPmI55/Dn5Dw6jWwWIq4qUHyqNvm2fT+Ic6WKpUcNGa5m7/JI9rBHrk0DrXIfDa91S80WT+0ppJmhm8qOVwQWXy0Lcnrhy6g/wCz9a7DtX71h6qrU1UStc/F6tP2U3B62HUUUVsQFFFFABRRRQAUUUUANNVrue3toHmvJUjhQbmZyAAB3JNWGOTXiX7WGpXlh8OYIbW4eNL3UEt51QkeZH5cjFSR2yo/KvLzfHLLcHUxdr8ibt3O3LcG8fi6eGTtztK/Y6DUPGHwNubpm1DVPDksmSC0rxE5Ge5/Gqz+JfgASCtz4YOehHk8180+AmWTw1cWXhkaS3iV7vc8V9Gpa6thGNscZb5Qd3Ydap+EfAUHi2W4jvG1O0vzdPAVhsR9nglzwJGbGPmOCi8jAz1r8v8A9aa+JUJUcPCTlrtp6N9z9F/1YoYeU41sROKjpvv527eZ9RjxH+z+RgXnhcnBH/LLqDg0DxH+z9tP+leGBj2hr5iXw2J/C+h6JcosVxP4luNPklRQWBAKnBI5AOe9Y9t4JmvhrsdnK0lxpF/Dp8MYA/es85iBP8+vY1jV4oxUJJRwcHfyNKXDOFnGTnipqz7+dj60HiX4AZ2m78L4z1IiqWDxX8BrK4juYNR8NQzQsGjdDECrdiDXzZa+HvC+jaF400+11OXUdT0+wEVwXtgsCSCTDeU3U4Pyn6Vznga0tLmHxO9xDHJ9m0C5mjLjOx124YZ6HmnLiqtRrU6Tw8OaSey2sTHhjD1aVSqq8+WLS9b21/E+0f8AhcPwzAz/AMJnpeR2+1J/LNB+L/wzPy/8JlpJyOhuV/lmvkG3+HWhzSQaR/b1yNYvdMGp20P2dfJxtLFHbPUhTgg0zVPDXhufwx4S/sZro6zrMWDGYgI5ZGl2nc2eNp4HqBXc+NM1s70o6Lvv5HKuEMsc1FVpXb7dLXv6abn1jqHxA+C2pNu1DXNBumH/AD0kjcj86dY/Eb4NaYuNO17QrbPURyRp/KvlfUPhMYLe7jsL27e+090SY3Vr5VtNlwjeS/U7Sec5Jwagvfh7oUFpq8dprd7Pf6Fc29peo9uqRF5H2lkyckDDYB9uaw/1mzFTcvqsPW/69zSXDeWKPJ9Zm1+H3dj6v1j4jfB3xBZmx1jxJol3b5DGKaZGUkdDg1z4uf2byP8AW+F+uBzHzXzNqPg7w5Y+JR4XTWNUvbiKd47j7PZ+ZwOioo5LZ4JPA69K3LPwPF4W8TRpIZbi1v8ARry5iW7hVZkZY2yrKMglSAQRjOfbmZ8T43Fy56uGg0tG3rY1/wBXMHhKdqWJmrq6S0ufUXg/SvhLe3q6n4NtdElubYkiW1RN8fGO3PevM/2wjnQtCHpeN/6LNeO/s+6he6b8VdGW0neJLkvDOi5AkUoTgj64P4V7D+2Dn+wdC46Xbf8Aos1tXziGbcM4ipGmoNaNLY5qWVTyniXD05VHNOzTe58tn+or3v8AZAP/ABVutk9TYx/+h14IOSPrXvn7IH/I263ntYx/+h1+d8Dp/wBt0V5/ofonG9v7FrfL80fVc1la3sZjubWORDkEOoINUrbwv4fs5POtdFs4X9Y4VU/oK1hz0PHal/3q/piWFo1LOcU33sj+dI1qkU1GTS9RqqoAC4AHTFGMdOlP2jFG0VulyogaAOlUdT0fTdXhNtqNlDcxk5KzRh1/I1fIXFLilOnGpFxmrpjhJ02pQdmjDsPCHhjS51utO0Cwtpl6SR26I35gVpXNjaXcJgu7aOaNuSkiBgfwNWAB04pwUVnDDUqceWEUl5IqVWpN805NvzIoYIoEEcUaoijCqowAPSpeOlGB6UAYrZJRVkQ9dWLRRRVAFFFFABRRRQAUUUUARkZ785ryv9orwZq/jXwELXQ4vOurK7S7EI6yKFdWA98Pn8K9V7VieMPFnh/wN4evvFnirUUsNK05BLdXLqzCNMgZwoJPJA4HeuLMMDDMcNPC1NpqzOjCY2WXV4YqG8Gnr5HxJ4d0a80V0uNW+F3iG+1C0uFnt5EjnjVXGMKyqOcEA8dc+ma27bXfFrva3+rfDnWrm9sNQn1C2MEc8ETSSSBj5iqPmxwAeeOPWvsPQNZ0TxXotl4k0O4iu9P1KBLm2mCECSJxlThgCAR6itIwQDJMK+5xXwtHgKWFjGnRrtRXkj7GtxvHFydSpQTb/vP8PI+HJLvxaIGSH4f6wZoNbbWrKRrWX927tl0cBTuUjjI6d6sXWo+IYYdSbw/8NNd0+71K8hv5riSGaTbPHN5pCoRjYWJ9M56cV9Y/Ef4heDvhR4Xl8X+Mrg22mwyxQMyRF2Z5GCqoA6nJ/nXQ6dPZalZwX9rEPLuYlljLLglWAIz+fSr/ANRKu/1h/cjJ8a0ZTcPYK/bmZ8WahcardQa69j8Ltctb7xBF5V7L5MzxK24MWRdvGTk4PNYHh/S/GOgrqka+C9Zm/tKwmsDmylGzfj5vu89K++vJhJw0SHjrjNKIYD1hXjvtrnq+Hntasa0q7uvJdTqo8cujTlSVBWdr+8+mx8NRXfjGHXdP1v8A4QTWf+Jfpa6Zs+ySgONjLvPy8feqCJPE8eh6TaS+ANc/tXw/JusLxLaUBQZQ+HjK/NyMccYPrX3Z5MOciJOf9nFIILfOfKQH6VpHgKcW7Yh/cvvIfGsW03h1p/ef3emrPhbxDBq+vPLew/DzxDa6hdziW4d3umtlYnLbUIGFJyeRxk4r0Hx5onia98PS3uq6Ddo1tJBcafHZXEk/2yRSMh4wgwAvRmJOa+mrjVNFtb230y5vbKK8uifIgeVVkl6k7FPJwAScDsavBI8AFE7Dp/SuulwU6Slz1nJyXZK3mclTjBVeXkpJKPnf5XPhmyl8XW/i3VfEc3gPW2h1iOaGWJbeWOSNJepRwuQ/HXPer39p+I4Z9Haz+Gutx22lW9xZmKaKZzcQTj5suVyHBZjxkZwPp9s+XACMxoO/3f1pvlQkZaJO3auSHAVSnFxjiHq77I6anGkKklKWHWit8T2tY+QPgN8NfFVx8RbTxBNoF9pumabJJJm8iaNuQQEAbBJG4dux5r0f9rDRtX1nRNEj0nSry+aO6YuLeFpCo2HkhQT3r0/QPid4G8ReMda8A6JrcNxrnh5Y21G0VGzAH6ZJGD1xwa6xkVxhwp+o9q9WhwZQw2WVMuU37+rZ5dTi6ri8yp5lypunokj87x4I8aDk+ENZwOf+PGX/AOJr3H9lHw/r2k+KtYm1bRL+zRrONVa4t3jViG6AsAO9fTvkQnjy0yR6Vhal408J6D4l0nwfqGrQWusa4JWsLU53ziMZfGBjgHPNeVkvh1QynGwxcKjbjrax62c8f180wc8LVpqKlbW7OkGMgUuea5zVfHXhbQvEuj+ENU1iC31fXRKdOtWJ33AiXL7eMcAjqe9X9c1/SvDei33iDW71LWw0+B7m5nkYBY41XcSfwr9IUWtD8/VWGrvtuapIxSYBrnPAvjXSfiF4YsvF+hJdLp+op5ts11AYXkjzw4U87T1GaXx1440D4deFNR8Z+Krz7LpWlxCa5lClyqkhRhRyckgfjTs72G6sVD2l9Do8e1H4V55ffHD4daVa+ErnV9fSxPjZ0TRY5o2Dzs6hgMDp95Rz3YV3ysx+btjNDTW4qdaFT4Hcl20tRFzxggD1NLubiktTRO5JRTQTzmnUBcKKKKBhRRRQAUUUUAFFFFADeB1rxj9sMkfs3+OB/wBQ8f8Ao1K9mPbFeaftF+C9e+IXwY8UeDfDUKTanqloIraN3CBmEitjcSAOFPWrp/ErnHj4Snh5xju0x37OmR8CPAeBz/wj9l26Dylry39pb4neKvBPieKHR/2hPC3gm2azWRNMvdLF5czTAsSzEKxSMgKASP73oKxvAt9+2z4G8KaJ4MsvhN4Kns9Is4LKOWTVCZGRAFycSAbsAngY/lUGqfCz42+C/jp4r+IPhn4deH/GEPjOKBY7y/vkibSSqBWQhwWKD5jhAcgj3rohBc92zwq+JqywcKdKMk9E9NtDhvih8ZNZ+Nv7E114l1yC0j1ey8R2em3TwAiGWWKeMiRQeQGDA445z2rsNb+IX7R/wAs/CvjTx74k0PxZ4O1Ke1sL20tNOFtNYrKAEKMOXA9T3wO9c1b/ALN/xth/Zy8U/Ci68P6fJrd14wg1O0njulFvcRmSIvKMnKIuz7pGcEgDNdTr3w5/aP8AjufD3w/+I3hTRvCXhHQL23utQuba9+0y6i0HCiJQSQp4POMdz2qpcqVjigsVKSm1Ln5VbtdPqdH4s+Knxf8AiZ8adU+D3wV17TPDtp4XsorrV9bu7MXbPLIoKxxxt8pADLk9c55rC0n9oz4qaZ4Q+LfhDxnNpv8AwnPw3smuINStLfFvdxEZSYxngHpkAYrY8X/DH4wfC3406x8Zvg54c03xPZ+KbKG21bSLi6FtNHLEAFljdvlIwo/LpzkYuj/s5/FPUfBnxZ8ZeMYdP/4Tv4j2TW8Wm2sw8i0jUfJGZDkEnjJ6DHej93fyN5PGttLm59b9rW0sdP8AAPVv2kPHWi+H/ij46+IWhWXhy/sZJ5NJh0xFkK7D5Uskp+6SfmZVIAAHqceRa7+1L8Qfh14m0+ef48eDvHts2qR2mpaPYaQYTDC74Lx3Cja+0f7Wc4+91H0Bonwl8Wy/sq2vwgublNK19/Di6Y0qSblhm29NydVzxkdAa+eNa+Bn7RevfBnTvhTbfCTwvo0fhS4gnN1DqCGXWJITgeXtX5d2SWZyM4pU+R3TDErFUoU40+a9rt6vXsbfxo0v4oan+2R4OXwt4006yvLzQ5ptEnm0/wA1LGDDiVXTP7wsdxBPQEeleifEf4pfGQeOvCX7PvgHWNJj8W3uljUdd8QT2YaGFEGGaOE8ZZgSBz1UcckVfjJ8NvjFD8SvAHxs+HXhqw1jUPD2lNpt/o9xdiJl3q24q+drYLsOO6j1pPHXw2+Nr+MfB/7RXhHw5pDeMrTSP7O8QeHJboLHIjZOIpuhYFsdf4Vxnmm5RdvIFTxFPn5VJNtX815eZP4C+Lvxc8L/ABQ174H/ABZ1HTdY1OLQ31vRdbsrUWyzKo5SSIfKMHOOP4SOetYf7O3i39qL43aNpnj2/wDH2h6Z4fg1OSCe2XSY3uNRgjkIc5xiL+6Mf3c1tfD34S/Fnxd8Tte+OfxX03T9H1SbRJNH0TQ7W5ExtkZcFpJM4ySD07s2QMDPb/snfDfxX8Kvg7ZeD/GdrHbajBeXcrxxyCRQrysy8qSOhFTOUIx030NsNRxVaolNy5Nbd/K55b8Lfir4o8H/ABI+NH/CyZtG1H/hC9OS/mvdO0uO2nulWMuAzIMuduFGT1FZcXxM/a01b4VXX7Rtl4j8N2uiRQy6pF4WfTgxNjGzZBuPvbyqkgfT1ruNF+APifUPit8aL/xRaJb+G/H+nR2FncxzrI5UxFGbZ/CRnIz+dcFB8Ov2sdN+Fsv7NNp4V8PSaRJDLpcfir7fhVsHY7sxff37SR908dickO8G9DnlHF01ytStra3e+l/I+p/hd47s/iV4A0Lx1ZQNBFrNlHc+U2f3bHhk98NkfhXxn+2F458Q6b+0r4b13QIGmg+GtjbarelD/qknuAJMj0KhAfZq+yvhf4HtPhn4A0TwLYS+fFo1mtsJTwZHGS7kdssSfxrxbQPgB4k8SfEv4y+J/iDp8MWneM7VNI0seeshe0EW0scHKYZVIBqaMowm2z0Myo4qvhacI/Ho38jwv4yfFK+1j9rLwt4/0p5J/C/g2/03SnuUHyCS7USOv/AlkUfhXp/xz+POr+JPifqHwR8PeLfCnhPStMsll1rV/EUCXCSyMMrBHDIQr8FSfz7Vi6b+yP41039lHUPAtpaW8nja51hdYAaQLukhlAiUuen7tcj/AH60fGvwJ+KWg/Ef/hcXhv4d+GPGreItJtYNe0DVjFvgvI41DPDI4KclQM5z14rbnptp9jxvY5hSjJNO0mm/8i98Jv2ptR0rTfiB4c8e6jomvN4A07+0rbVtBCrbX9r91VCIcKwYqvy8c1558VdW/aY+Iv7NWvfFTxb4s8P2PhTWbFLw+HIdNzKlm0ilMT43b/uk5zXu3hv4P6148+FHizw147+GnhPwHqPiSB7OAaDHGZFg4aMzMowzK/OASOOg7+S3/wAP/wBrq7+Cl/8As8XPgLw5d2MFkljba2upBPOtkdSiqmfv4UfeCjA6c1ClBSujepTxXso06jk4tO1u/S5b8SeLPHHhPU/2fbWG40S60DXk0+0itbrS0mubWdIo/MmjlYEqSrgAgjGM12ms/FH40fFv4w+I/hh8FNa0rwxpvgtI49W1m+sRdSS3D7sRJG/AAKtz6cnqBSeOPgd8QtZh+BCafpVsw8DXUMut5ukUQqqQglcn5/mQnAqDWfhr8bvg18ZPE/xL+DnhzTfFmi+MjHPqek3N4LaaC5XJLo7cYJZj364x3A3CXqaQpYqgtVLlur23tY0PiX8WPjF8FPhpoWh6/eaN4i+IfijWv7H0q4gt2htsO4CSunA3BWX5eBuYdcc5M3xJ+P3wN+IfgnSPjD4r0XxXoHje7Glme0sFtJdPuiVC42gB1y4GT1G44GBnR+JXwo+NPxu+G+h6/wCItO0Lw98QfC+tjWdItYrhpbbYrBlhlbnDEKuSMjK9s8ZbfDv49fHj4i+DNb+MHhDSvCPh7wTeDUfs1vfi5m1G6BUjhSQqZQdTnGeuciY8ltfma1frCq2hzdOXtbrc+r0OeSByKevWmRKOmegAqQelcj3Pp435dRaKKKCwooooAKKKKACiiigBrVGelFFNEz2GjofrSt1oorQxWwo7/Wmp98/SiikP7Qv8Ipq/6wUUVPQfUfUC/wCul+tFFCG+hJN91qVPvn60UUxPcQfeqSLrRRWbKiNXpTj1ooqoiY1elOX+L6UUVPUtjT93/gVKfvH6UUVaJlsIvWhvvUUUIh/Cgj+5Tv4z9KKKOpa2I+605fv0UUCfQlXrQtFFSaodRRRQAUUUUAFFFFAH/9k=';
var LOGO_LAPI_W = 276, LOGO_LAPI_H = 161;
var _logoLapiImg = null;
function logoLapiImg() {
  if (_logoLapiImg) return _logoLapiImg;
  try {
    var bin = atob(LOGO_LAPI_JPEG_B64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    _logoLapiImg = { bytes: bytes, w: LOGO_LAPI_W, h: LOGO_LAPI_H };
  } catch (e) { _logoLapiImg = null; }
  return _logoLapiImg;
}
// Ensamblador de PDF (251): buildPdf y buildPdfMant comparten la
// paginación y el xref. Las filas pueden llevar una imagen JPEG
// (r.img = {name, w, h} en puntos): el texto va arriba y la imagen debajo,
// en el mismo bloque, sin partirse entre páginas. images = {nombre:
// {bytes, w, h}} con bytes JPEG.
function binStrFromBytes(bytes) {
  var s = '';
  var CH = 8192;
  for (var i = 0; i < bytes.length; i += CH) {
    var chunk = [];
    for (var j = i; j < Math.min(i + CH, bytes.length); j++) chunk.push(bytes[j]);
    s += String.fromCharCode.apply(null, chunk);
  }
  return s;
}
// Ancho de texto para alinear a la derecha (251, punto 13): anchos
// Helvetica (unidades por 1000 em) para los caracteres ASCII; fuera de
// ese rango se usa 556, salvo los casos listados.
var PDF_CW = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
function pdfTextWidth(t, f, s) {
  var w = 0;
  String(t || '').split('').forEach(function (ch) {
    var c = ch.charCodeAt(0);
    if (c >= 32 && c <= 126) w += PDF_CW[c - 32];
    else if (ch === 'í') w += 222;
    else if (ch === '¡') w += 278;
    else if (ch === '·') w += 278;
    else if (ch === '—' || ch === '–') w += 1000;
    else w += 556;
  });
  return w * (s || 11) / 1000;
}
function assemblePdf(rows, images) {
  images = images || {};
  var W = 595, H = 842, M = 48, usable = H - M * 2;
  var pages = [], cur = [], y = 0;
  function rowH(r) { return r.s * 1.45 + (r.img ? r.img.h + 6 : 0); }
  rows.forEach(function (r) {
    var lh = rowH(r);
    if (y + lh > usable && cur.length) { pages.push(cur); cur = []; y = 0; }
    cur.push(r); y += lh;
  });
  if (cur.length) pages.push(cur);
  var objs = [];
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  var kidRefs = [];
  var nextId = 5;
  var imgIds = {};
  Object.keys(images).forEach(function (name) {
    var im = images[name];
    if (!im || !im.bytes) return;
    imgIds[name] = nextId++;
  });
  pages.forEach(function (pg) {
    var contentId = nextId++, pageId = nextId++;
    var cs = '';
    var yy = H - M;
    pg.forEach(function (r) {
      var lh = r.s * 1.45;
      var imgH = r.img ? r.img.h + 6 : 0;
      yy -= (lh + imgH);
      var tx = M;
      if (r.a === 'R') tx = W - M - pdfTextWidth(r.t, r.f, r.s);
      else if (r.a === 'C') tx = (W - pdfTextWidth(r.t, r.f, r.s)) / 2;
      cs += 'BT /' + r.f + ' ' + r.s + ' Tf ' + tx.toFixed(1) + ' ' + (yy + imgH).toFixed(1) + ' Td (' + pdfEsc(r.t) + ') Tj ET\n';
      if (r.img && imgIds[r.img.name]) {
        var ix = (r.a === 'R') ? (W - M - r.img.w) : ((r.a === 'C') ? ((W - r.img.w) / 2) : M);
        cs += 'q ' + r.img.w + ' 0 0 ' + r.img.h + ' ' + ix.toFixed(1) + ' ' + yy.toFixed(1) + ' cm /Im' + r.img.name + ' Do Q\n';
      }
    });
    objs[contentId] = '<< /Length ' + pdfBytes(cs).length + ' >>\nstream\n' + cs + '\nendstream';
    var res = '<< /Font << /F1 3 0 R /F2 4 0 R >>';
    var xobjs = Object.keys(imgIds).map(function (n) { return '/Im' + n + ' ' + imgIds[n] + ' 0 R'; }).join(' ');
    if (xobjs) res += ' /XObject << ' + xobjs + ' >>';
    res += ' >>';
    objs[pageId] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources ' + res + ' /Contents ' + contentId + ' 0 R >>';
    kidRefs.push(pageId + ' 0 R');
  });
  Object.keys(imgIds).forEach(function (name) {
    var im = images[name];
    objs[imgIds[name]] = '<< /Type /XObject /Subtype /Image /Width ' + im.w + ' /Height ' + im.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + im.bytes.length + ' >>\nstream\n' + binStrFromBytes(im.bytes) + '\nendstream';
  });
  objs[2] = '<< /Type /Pages /Kids [' + kidRefs.join(' ') + '] /Count ' + pages.length + ' >>';
  objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  var pdf = '%PDF-1.4\n';
  var offsets = [0];
  for (var i = 1; i < nextId; i++) {
    offsets[i] = pdfBytes(pdf).length;
    pdf += i + ' 0 obj\n' + objs[i] + '\nendobj\n';
  }
  var xrefPos = pdfBytes(pdf).length;
  var n = nextId;
  pdf += 'xref\n0 ' + n + '\n';
  pdf += '0000000000 65535 f \n';
  for (var j = 1; j < n; j++) {
    pdf += ('0000000000' + offsets[j]).slice(-10) + ' 00000 n \n';
  }
  pdf += 'trailer\n<< /Size ' + n + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF';
  return new Blob([pdfBytes(pdf)], { type: 'application/pdf' });
}
// (254) Texto seguro para el PDF: pdfBytes toma charCodeAt & 0xFF, así que
// solo valen caracteres latin-1; los de más de 255 saldrían corruptos.
function pdfSafe(s) {
  var map = { '—': '-', '–': '-', '·': ', ', '✓': '', '✗': '', '“': '"', '”': '"', '‘': "'", '’': "'", '•': '-', '…': '...', '🔧': '', '📄': '', '💬': '', '🔄': '' };
  return String(s == null ? '' : s).replace(/[—–·✓✗“”‘’•…🔧📄💬🔄]/g, function (c) { return map[c] || ''; });
}
// (254) Ensamblador de PDF por operaciones absolutas (para el formato de
// la orden de servicio): igual estructura que assemblePdf (catálogo,
// páginas, fuentes, imágenes, xref), pero cada página es una lista de
// operaciones con coordenadas absolutas. NO lo usa buildPdf (preparación).
// Operaciones: {k:'t', x, y, f, s, str, a, color} texto (y = línea base
// desde abajo; a = 'C' centrado en x, 'R' borde derecho en x;
// color: 'red', gris 0..1 o [r, g, b] 0..1); {k:'r', x, y, w, h, fill}
// rectángulo (y = borde inferior; fill = gris 0..1, [r, g, b] o null,
// siempre con borde); {k:'ln', x1, y1, x2, y2, w, color} línea
// (w = grosor en pt, por defecto 0.6; color como en 't');
// {k:'img', name, x, y, w, h} imagen (y = borde inferior).
// (278) {k:'t'} admite además tw: espaciado extra por palabra en
// pt (operador Tw de PDF) para justificar una línea: se emite
// antes del texto y se restablece a 0 justo después, así no
// afecta a las demás líneas del documento.
// (267) Fuentes F3 Helvetica-Oblique y F4 Helvetica-BoldOblique para
// la negrita cursiva del Acuse (PARA/DE/ANEXO y etiquetas RECIBE).
// (255) Tamaño de página opcional: carta (612x792) para la orden de
// servicio; por defecto A4 (595x842).
function assemblePdfOps(pages, images, pageSize) {
  images = images || {};
  var W = (pageSize && pageSize.w) || 595, H = (pageSize && pageSize.h) || 842;
  var objs = [];
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  var kidRefs = [];
  var nextId = 7;
  var imgIds = {};
  Object.keys(images).forEach(function (name) {
    var im = images[name];
    if (!im || !im.bytes) return;
    imgIds[name] = nextId++;
  });
  pages.forEach(function (pg) {
    var contentId = nextId++, pageId = nextId++;
    var cs = '';
    pg.forEach(function (op) {
      if (op.k === 't') {
        var tx = op.x;
        if (op.a === 'R') tx = op.x - pdfTextWidth(op.str, op.f, op.s);
        else if (op.a === 'C') tx = op.x - pdfTextWidth(op.str, op.f, op.s) / 2;
        if (op.tw != null) cs += op.tw.toFixed(2) + ' Tw ';
        if (op.color === 'red') cs += '1 0 0 rg ';
        else if (typeof op.color === 'number') cs += op.color + ' g ';
        else if (Array.isArray(op.color)) cs += op.color.join(' ') + ' rg ';
        cs += 'BT /' + op.f + ' ' + op.s + ' Tf ' + tx.toFixed(1) + ' ' + op.y.toFixed(1) + ' Td (' + pdfEsc(op.str) + ') Tj ET\n';
        if (op.color != null) cs += '0 g\n';
        if (op.tw != null) cs += '0 Tw\n';
      } else if (op.k === 'r') {
        if (op.fill != null) {
          if (Array.isArray(op.fill)) cs += op.fill.join(' ') + ' rg ';
          else cs += op.fill + ' g ';
          cs += op.x.toFixed(1) + ' ' + op.y.toFixed(1) + ' ' + op.w.toFixed(1) + ' ' + op.h.toFixed(1) + ' re f\n0 g\n';
        }
        cs += '0.6 w ' + op.x.toFixed(1) + ' ' + op.y.toFixed(1) + ' ' + op.w.toFixed(1) + ' ' + op.h.toFixed(1) + ' re S\n';
      } else if (op.k === 'ln') {
        cs += (op.w || 0.6) + ' w ';
        if (Array.isArray(op.color)) cs += op.color.join(' ') + ' RG ';
        else if (typeof op.color === 'number') cs += op.color + ' G ';
        cs += op.x1.toFixed(1) + ' ' + op.y1.toFixed(1) + ' m ' + op.x2.toFixed(1) + ' ' + op.y2.toFixed(1) + ' l S\n';
        if (op.color != null) cs += '0 G\n';
      } else if (op.k === 'img' && imgIds[op.name]) {
        cs += 'q ' + op.w + ' 0 0 ' + op.h + ' ' + op.x.toFixed(1) + ' ' + op.y.toFixed(1) + ' cm /Im' + op.name + ' Do Q\n';
      }
    });
    objs[contentId] = '<< /Length ' + pdfBytes(cs).length + ' >>\nstream\n' + cs + '\nendstream';
    var res = '<< /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R /F4 6 0 R >>';
    var xobjs = Object.keys(imgIds).map(function (n) { return '/Im' + n + ' ' + imgIds[n] + ' 0 R'; }).join(' ');
    if (xobjs) res += ' /XObject << ' + xobjs + ' >>';
    res += ' >>';
    objs[pageId] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources ' + res + ' /Contents ' + contentId + ' 0 R >>';
    kidRefs.push(pageId + ' 0 R');
  });
  Object.keys(imgIds).forEach(function (name) {
    var im = images[name];
    objs[imgIds[name]] = '<< /Type /XObject /Subtype /Image /Width ' + im.w + ' /Height ' + im.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + im.bytes.length + ' >>\nstream\n' + binStrFromBytes(im.bytes) + '\nendstream';
  });
  objs[2] = '<< /Type /Pages /Kids [' + kidRefs.join(' ') + '] /Count ' + pages.length + ' >>';
  objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  objs[5] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>';
  objs[6] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-BoldOblique /Encoding /WinAnsiEncoding >>';
  var pdf = '%PDF-1.4\n';
  var offsets = [0];
  for (var i = 1; i < nextId; i++) {
    offsets[i] = pdfBytes(pdf).length;
    pdf += i + ' 0 obj\n' + objs[i] + '\nendobj\n';
  }
  var xrefPos = pdfBytes(pdf).length;
  var n = nextId;
  pdf += 'xref\n0 ' + n + '\n';
  pdf += '0000000000 65535 f \n';
  for (var j = 1; j < n; j++) {
    pdf += ('0000000000' + offsets[j]).slice(-10) + ' 00000 n \n';
  }
  pdf += 'trailer\n<< /Size ' + n + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF';
  return new Blob([pdfBytes(pdf)], { type: 'application/pdf' });
}

function buildPdf(prep) {
  var st = statusOf(prep), pct = progress(prep);
  var rows = [];
  function row(t, f, s) { rows.push({ t: t, f: f || 'F1', s: s || 11 }); }
  row('Checklist de Soporte', 'F2', 18);
  wrapText((prep.equipo.marca || 'Equipo') + ' ' + (prep.equipo.modelo || ''), 55).forEach(function (ln) { row(ln, 'F2', 14); });
  row('', 'F1', 11);
  row('Tipo: ' + (prep.equipo.tipo || '—'), 'F1', 11);
  row('Marca: ' + (prep.equipo.marca || '—'), 'F1', 11);
  row('Modelo: ' + (prep.equipo.modelo || '—'), 'F1', 11);
  row('No. de serie: ' + (prep.equipo.serie || '—'), 'F1', 11);
  if (prep.equipo.fotoSerie) row('Foto de serie: Sí — guardada en la app', 'F1', 11);
  row('No. de inventario: ' + (prep.equipo.inventario || '—'), 'F1', 11);
  row('Hostname: ' + (prep.equipo.hostname || '—'), 'F1', 11);
  if (prep.equipo.cpu) row('Procesador: ' + prep.equipo.cpu, 'F1', 11);
  if (prep.equipo.ramGB != null && prep.equipo.ramGB !== '') row('RAM: ' + prep.equipo.ramGB + ' GB', 'F1', 11);
  if (prep.equipo.discoGB != null && prep.equipo.discoGB !== '') row('Disco: ' + prep.equipo.discoGB + ' GB' + (prep.equipo.discoTipo ? ' ' + prep.equipo.discoTipo : ''), 'F1', 11);
  if (prep.equipo.ip) row('IP: ' + prep.equipo.ip + (prep.equipo.ipTipo ? ' (' + prep.equipo.ipTipo + ')' : ''), 'F1', 11);
  if (prep.equipo.anydeskId) row(anydeskLine(prep.equipo), 'F1', 11);
  if (redesLine(prep.equipo)) row(redesLine(prep.equipo), 'F1', 11);
  var vv = prep.versiones || {};
  if (vv.so || vv.antivirus || vv.esetAgent || vv.chrome) {
    row('Versiones detectadas:', 'F2', 12);
    if (vv.so) row('SO: ' + vv.so, 'F1', 11);
    if (vv.antivirus) row('Antivirus: ' + vv.antivirus, 'F1', 11);
    if (vv.esetAgent) row('Agente ESET: ' + vv.esetAgent, 'F1', 11);
    if (vv.chrome) row('Chrome: ' + vv.chrome, 'F1', 11);
  }
  row('Usuario: ' + (prep.usuario.nombre || '—'), 'F1', 11);
  row('Área: ' + (prep.usuario.area || '—'), 'F1', 11);
  row('Correo: ' + (prep.usuario.correo || '—'), 'F1', 11);
  row('Analista: ' + (prep.tecnico || '—'), 'F1', 11);
  row('Estado: ' + statusLabel(st) + ' — ' + pct + '% completado', 'F2', 11);
  row('Creado: ' + fmtDate(prep.createdAt), 'F1', 11);
  if (prep.deliveredAt) row('Entregado: ' + fmtDate(prep.deliveredAt), 'F1', 11);
  (prep.reasignaciones || []).forEach(function (r) {
    row('Reasignado: ' + (r.de || '—') + ' → ' + (r.a || '—') + ' (' + fmtDate(r.fecha) + ')', 'F1', 11);
  });
  row('', 'F1', 11);
  var items = allItems(prep);
  GROUP_ORDER.forEach(function (g) {
    var gi = items.filter(function (it) { return it.group === g; });
    if (!gi.length) return;
    row(GROUPS[g], 'F2', 13);
    gi.forEach(function (it) {
      if (isRemoved(prep, it.id)) return;
      var mark = isNA(prep, it.id) ? '[N/A] ' : (prep.checks[it.id] ? '[x] ' : '[ ] ');
      wrapText(mark + itemDisplayText(prep, it), 82).forEach(function (ln) { row(ln, 'F1', 11); });
    });
    row('', 'F1', 11);
  });
  row('Generado el ' + fmtDate(Date.now()) + ' — Checklist de Soporte', 'F1', 10);
  return assemblePdf(rows);
}
async function sharePdf(prep) {
  var blob = buildPdf(prep);
  var name = ('checklist-' + (prep.equipo.marca || 'equipo') + '-' + (prep.equipo.modelo || '') + '-' + (prep.equipo.serie || '')).toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') + '.pdf';
  var texto = 'Checklist de Soporte: ' + (prep.equipo.marca || 'Equipo') + ' ' + (prep.equipo.modelo || '') +
    ' — ' + progress(prep) + '% completado (' + statusLabel(statusOf(prep)) + ').';
  // (254) En teléfono el PDF se guarda de verdad (ver sharePdfMant); en
  // escritorio/navegador sigue el camino web de siempre.
  try {
    var res = await guardarPdfCapacitor(blob, name, texto);
    if (res === 'guardado') return;
  } catch (e) {
    showToast('No se pudo guardar el PDF: ' + (e && e.message ? e.message : 'error al escribir el archivo'));
    return;
  }
  var file = new File([blob], name, { type: 'application/pdf' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    navigator.share({ files: [file], title: 'Checklist de Soporte', text: texto }).catch(function () {});
    return;
  }
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  if (navigator.share) {
    navigator.share({ title: 'Checklist de Soporte', text: texto + ' El PDF se descargó, adjúntalo en WhatsApp.' }).catch(function () {});
  } else {
    showToast('PDF descargado: ' + name + '. Compártelo por WhatsApp desde tus archivos.');
  }
}

// Excel real (.xlsx) sin dependencias: ZIP con entradas STORED + CRC32.
function crc32(buf) {
  var t = crc32.table;
  if (!t) {
    t = crc32.table = [];
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c >>> 0; }
  }
  var crc = 0xFFFFFFFF;
  for (var i = 0; i < buf.length; i++) crc = t[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
  return (crc ^ 0xFFFFFFFF) >>> 0;
}
function u16(n) { return new Uint8Array([n & 0xFF, (n >> 8) & 0xFF]); }
function u32(n) { return new Uint8Array([n & 0xFF, (n >> 8) & 0xFF, (n >> 16) & 0xFF, (n >> 24) & 0xFF]); }
function concatBytes(parts) {
  var len = 0; parts.forEach(function (x) { len += x.length; });
  var out = new Uint8Array(len), off = 0;
  parts.forEach(function (x) { out.set(x, off); off += x.length; });
  return out;
}
function zipStored(files, mimeType) {
  var enc = new TextEncoder();
  var parts = [], central = [], offset = 0;
  var d = new Date();
  var dosTime = ((d.getHours() & 31) << 11) | ((d.getMinutes() & 63) << 5) | ((d.getSeconds() >> 1) & 31);
  var dosDate = (((d.getFullYear() - 1980) & 127) << 9) | (((d.getMonth() + 1) & 15) << 5) | (d.getDate() & 31);
  files.forEach(function (f) {
    var nameB = enc.encode(f.name), crc = crc32(f.data);
    var local = concatBytes([enc.encode('PK\x03\x04'), u16(20), u16(0x0800), u16(0), u16(dosTime), u16(dosDate), u32(crc), u32(f.data.length), u32(f.data.length), u16(nameB.length), u16(0), nameB, f.data]);
    parts.push(local);
    central.push(concatBytes([enc.encode('PK\x01\x02'), u16(20), u16(20), u16(0x0800), u16(0), u16(dosTime), u16(dosDate), u32(crc), u32(f.data.length), u32(f.data.length), u16(nameB.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset), nameB]));
    offset += local.length;
  });
  var centralStart = offset;
  var centralBytes = concatBytes(central);
  parts.push(centralBytes);
  offset += centralBytes.length;
  parts.push(concatBytes([enc.encode('PK\x05\x06'), u16(0), u16(0), u16(files.length), u16(files.length), u32(centralBytes.length), u32(centralStart), u16(0)]));
  return new Blob(parts, { type: mimeType || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
function xmlEsc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function colLetter(i) {
  var s = '';
  while (i >= 0) { s = String.fromCharCode(65 + (i % 26)) + s; i = Math.floor(i / 26) - 1; }
  return s;
}
function xlsxCell(r, c, v, estilo) {
  var ref = colLetter(c) + r;
  var s = estilo ? ' s="' + estilo + '"' : '';
  if (typeof v === 'number') return '<c r="' + ref + '"' + s + '><v>' + v + '</v></c>';
  return '<c r="' + ref + '"' + s + ' t="inlineStr"><is><t>' + xmlEsc(v) + '</t></is></c>';
}
// Nombre de pestaña válido para Excel (máx. 31 caracteres, sin
// []:*?/\ y sin duplicados aunque cambien mayúsculas/minúsculas).
function xlsxNombreHoja(nombre, usados) {
  var limpio = String(nombre == null ? '' : nombre)
    .replace(/[\[\]:*?\/\\]/g, '-').replace(/\s+/g, ' ').trim()
    .replace(/^'+|'+$/g, '').slice(0, 31).trim();
  if (!limpio) limpio = 'Hoja';
  var base = limpio, n = 2;
  while (usados[limpio.toLowerCase()]) {
    var sufijo = ' (' + n + ')';
    limpio = base.slice(0, 31 - sufijo.length).trim() + sufijo;
    n++;
  }
  usados[limpio.toLowerCase()] = true;
  return limpio;
}
function xlsxDimensionesImagen(bytes, ext) {
  function be16(o) { return (bytes[o] << 8) | bytes[o + 1]; }
  function be32(o) {
    return ((bytes[o] << 24) | (bytes[o + 1] << 16) |
      (bytes[o + 2] << 8) | bytes[o + 3]) >>> 0;
  }
  function le16(o) { return bytes[o] | (bytes[o + 1] << 8); }
  function le32(o) {
    return (bytes[o] | (bytes[o + 1] << 8) | (bytes[o + 2] << 16) |
      (bytes[o + 3] << 24)) >>> 0;
  }
  try {
    if (ext === 'png' && bytes.length >= 24) {
      return { w: be32(16), h: be32(20) };
    }
    if (ext === 'gif' && bytes.length >= 10) {
      return { w: le16(6), h: le16(8) };
    }
    if (ext === 'bmp' && bytes.length >= 26) {
      return { w: Math.abs(le32(18)), h: Math.abs(le32(22)) };
    }
    if ((ext === 'jpg' || ext === 'jpeg') && bytes.length >= 4 &&
        bytes[0] === 0xff && bytes[1] === 0xd8) {
      var o = 2;
      while (o + 9 < bytes.length) {
        if (bytes[o] !== 0xff) { o++; continue; }
        var marcador = bytes[o + 1];
        if (marcador === 0xd8 || marcador === 0x01 ||
            (marcador >= 0xd0 && marcador <= 0xd7)) { o += 2; continue; }
        var largo = be16(o + 2);
        if (largo < 2) break;
        if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7,
             0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].indexOf(marcador) !== -1) {
          return { w: be16(o + 7), h: be16(o + 5) };
        }
        o += 2 + largo;
      }
    }
  } catch (e) { /* dimensiones de respaldo abajo */ }
  return { w: 4, h: 3 };
}
// Foto guardada como data URL -> bytes + tamaño de exhibición en la
// celda (máx. 184 × 112 px, conservando proporción). Solo formatos
// que Excel incrusta sin conversión: JPEG, PNG, GIF y BMP.
function xlsxImagenDesdeDataUrl(dataUrl) {
  var m = String(dataUrl || '').match(
    /^data:image\/(jpeg|jpg|png|gif|bmp);base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!m) return null;
  var ext = m[1].toLowerCase();
  if (ext === 'jpeg') ext = 'jpg';
  try {
    var bin = atob(m[2].replace(/\s/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (!bytes.length) return null;
    var dim = xlsxDimensionesImagen(bytes, ext);
    var escala = Math.min(184 / Math.max(1, dim.w), 112 / Math.max(1, dim.h), 1);
    return { bytes: bytes, ext: ext,
      widthPx: Math.max(1, Math.round(dim.w * escala)),
      heightPx: Math.max(1, Math.round(dim.h * escala)) };
  } catch (e) { return null; }
}
// Libro .xlsx de varias pestañas, con anchos de columna, altos de
// fila e imágenes incrustadas (xl/drawings + xl/media), sin
// dependencias. Cada hoja: { nombre, headers, rows, colWidths,
// rowHeights: { fila1based: puntos }, images: [{ row, col (0-based),
// bytes, ext, widthPx, heightPx }] }.
function buildXlsxWorkbook(hojas) {
  var enc = new TextEncoder();
  hojas = (hojas && hojas.length) ? hojas :
    [{ nombre: 'Hoja1', headers: [], rows: [] }];
  var usados = { history: true }, media = [], mediaCount = 0;
  var sheetXmls = [], drawingXmls = [], sheetRels = [], drawingRels = [];
  var nombres = hojas.map(function (h) {
    return xlsxNombreHoja(h.nombre || h.name || 'Hoja', usados);
  });
  hojas.forEach(function (hoja, sheetIdx) {
    var headers = hoja.headers || [], rows = hoja.rows || [];
    var cols = '';
    if (hoja.colWidths && hoja.colWidths.length) {
      cols = '<cols>' + hoja.colWidths.map(function (w, i) {
        return '<col min="' + (i + 1) + '" max="' + (i + 1) +
          '" width="' + w + '" customWidth="1"/>';
      }).join('') + '</cols>';
    }
    var sheetRows = '';
    // Tabla estética (299, Excel de la mochila): título y subtítulo
    // combinados arriba, encabezado con relleno, bordes en toda la
    // tabla, filas alternadas y pie con el avance. Solo aplica a las
    // hojas que lo piden (hoja.tablaEstetica); el resto no cambia.
    var tabla = !!hoja.tablaEstetica;
    var nCols = Math.max(headers.length, 1);
    var merges = [];
    var headerRow = 1;
    if (tabla) {
      var ultimaCol = colLetter(nCols - 1);
      sheetRows += '<row r="1" ht="32" customHeight="1">' +
        xlsxCell(1, 0, hoja.titulo || '', 2) + '</row>';
      sheetRows += '<row r="2" ht="21" customHeight="1">' +
        xlsxCell(2, 0, hoja.subtitulo || '', 3) + '</row>';
      merges.push('A1:' + ultimaCol + '1', 'A2:' + ultimaCol + '2');
      headerRow = 3;
    }
    if (headers.length) {
      sheetRows += '<row r="' + headerRow + '" ht="' + (tabla ? 26 : 30) +
        '" customHeight="1">' +
        headers.map(function (h, i) {
          return xlsxCell(headerRow, i, h, tabla ? 4 : 1);
        }).join('') +
        '</row>';
    }
    var startRow = headers.length ? headerRow + 1 : 1;
    rows.forEach(function (vals, idx) {
      var r = startRow + idx;
      var ht = hoja.rowHeights && hoja.rowHeights[r];
      if (tabla && !ht) {
        // Alto según el largo de la descripción (columna ancha con
        // ajuste de texto): que se lea completa sin cortarse.
        var desc = String((vals && vals[2]) || '');
        var lineas = Math.max(1, Math.ceil(desc.length / 94));
        ht = Math.min(105, Math.max(30, lineas * 15 + 12));
      }
      sheetRows += '<row r="' + r + '"' +
        (ht ? ' ht="' + ht + '" customHeight="1"' : '') + '>' +
        (vals || []).map(function (v, i) {
          if (!tabla) return xlsxCell(r, i, v);
          var alt = idx % 2 === 1;
          var estilo = i === 0 ? (alt ? 11 : 10)
            : i === 1 ? (alt ? 6 : 5)
            : (alt ? 8 : 7);
          return xlsxCell(r, i, v, estilo);
        }).join('') +
        '</row>';
    });
    if (tabla && hoja.pie) {
      var pieRow = startRow + rows.length;
      sheetRows += '<row r="' + pieRow + '" ht="22" customHeight="1">' +
        xlsxCell(pieRow, 0, hoja.pie, 9) + '</row>';
      merges.push('A' + pieRow + ':' + colLetter(nCols - 1) + pieRow);
    }
    var drawing = '';
    if (hoja.images && hoja.images.length) {
      drawing = '<drawing r:id="rId1"/>';
      var anchors = '', relsDibujo = '';
      hoja.images.forEach(function (img, imgIdx) {
        mediaCount++;
        var mediaName = 'image' + mediaCount + '.' + img.ext;
        media.push({ name: 'xl/media/' + mediaName, data: img.bytes });
        var relId = 'rId' + (imgIdx + 1);
        relsDibujo += '<Relationship Id="' + relId +
          '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image"' +
          ' Target="../media/' + mediaName + '"/>';
        var cx = Math.round((img.widthPx || 160) * 9525);
        var cy = Math.round((img.heightPx || 120) * 9525);
        anchors += '<xdr:oneCellAnchor>' +
          '<xdr:from><xdr:col>' + img.col + '</xdr:col><xdr:colOff>9525</xdr:colOff>' +
          '<xdr:row>' + img.row + '</xdr:row><xdr:rowOff>9525</xdr:rowOff></xdr:from>' +
          '<xdr:ext cx="' + cx + '" cy="' + cy + '"/>' +
          '<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="' + (imgIdx + 2) +
          '" name="Foto ' + (imgIdx + 1) + '"/><xdr:cNvPicPr/></xdr:nvPicPr>' +
          '<xdr:blipFill><a:blip r:embed="' + relId + '"/>' +
          '<a:stretch><a:fillRect/></a:stretch></xdr:blipFill>' +
          '<xdr:spPr><a:xfrm><a:off x="0" y="0"/>' +
          '<a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm>' +
          '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr>' +
          '</xdr:pic><xdr:clientData/></xdr:oneCellAnchor>';
      });
      drawingXmls[sheetIdx] = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing"' +
        ' xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"' +
        ' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        anchors + '</xdr:wsDr>';
      drawingRels[sheetIdx] = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        relsDibujo + '</Relationships>';
      sheetRels[sheetIdx] = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing"' +
        ' Target="../drawings/drawing' + (sheetIdx + 1) + '.xml"/></Relationships>';
    }
    var freezeRow = tabla ? 3 : 1;
    sheetXmls.push('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"' +
      ' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      (tabla
        ? '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'
        : '') +
      (headers.length
        ? '<sheetViews><sheetView workbookViewId="0" showGridLines="' +
          (tabla ? '0' : '1') + '">' +
          '<pane ySplit="' + freezeRow + '" topLeftCell="A' + (freezeRow + 1) +
          '" activePane="bottomLeft" state="frozen"/>' +
          '<selection pane="bottomLeft" activeCell="A' + (freezeRow + 1) +
          '" sqref="A' + (freezeRow + 1) + '"/>' +
          '</sheetView></sheetViews>'
        : '') +
      cols + '<sheetData>' + sheetRows + '</sheetData>' +
      (merges.length
        ? '<mergeCells count="' + merges.length + '">' + merges.map(function (m) {
            return '<mergeCell ref="' + m + '"/>';
          }).join('') + '</mergeCells>'
        : '') +
      (tabla
        ? '<pageSetup paperSize="1" orientation="portrait" fitToWidth="1" fitToHeight="0"/>' +
          '<pageMargins left="0.35" right="0.35" top="0.45" bottom="0.45" header="0.2" footer="0.2"/>' +
          '<headerFooter><oddFooter><C>&amp;P de &amp;N</C></oddFooter></headerFooter>'
        : '') +
      drawing +
      '</worksheet>');
  });
  var contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Default Extension="jpg" ContentType="image/jpeg"/>' +
    '<Default Extension="jpeg" ContentType="image/jpeg"/>' +
    '<Default Extension="png" ContentType="image/png"/>' +
    '<Default Extension="gif" ContentType="image/gif"/>' +
    '<Default Extension="bmp" ContentType="image/bmp"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
    hojas.map(function (h, i) {
      return '<Override PartName="/xl/worksheets/sheet' + (i + 1) +
        '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
        (drawingXmls[i]
          ? '<Override PartName="/xl/drawings/drawing' + (i + 1) +
            '.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>'
          : '');
    }).join('') +
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>';
  var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
  var workbook = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    '<sheets>' + nombres.map(function (nombre, i) {
      return '<sheet name="' + xmlEsc(nombre) + '" sheetId="' + (i + 1) +
        '" r:id="rId' + (i + 1) + '"/>';
    }).join('') + '</sheets>' +
    (hojas.some(function (h) { return h.tablaEstetica; })
      ? '<definedNames>' + hojas.map(function (h, i) {
          return h.tablaEstetica
            ? '<definedName name="_xlnm.Print_Titles" localSheetId="' + i +
              '">\'' + xmlEsc(nombres[i].replace(/'/g, "''")) + '\'!$1:$3</definedName>'
            : '';
        }).join('') + '</definedNames>'
      : '') +
    '</workbook>';
  var wbRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    hojas.map(function (h, i) {
      return '<Relationship Id="rId' + (i + 1) +
        '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet"' +
        ' Target="worksheets/sheet' + (i + 1) + '.xml"/>';
    }).join('') +
    '<Relationship Id="rId' + (hojas.length + 1) +
    '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
  // Estilos: 0 normal, 1 encabezado en negrita (de siempre) y, para la
  // tabla estética de la mochila (299), 2 título, 3 subtítulo naranja,
  // 4 encabezado verde azulado con texto blanco, 5/6 UMB centrada
  // (normal/alternada), 7/8 descripción con ajuste de texto, 9 pie con
  // avance y 10/11 cantidad centrada en negrita. Colores del logo:
  // verde azulado #0C4A42/#0F766E y naranja #F59E0B.
  var bordeTabla = '<border><left style="thin"><color rgb="FFB7C9C4"/></left>' +
    '<right style="thin"><color rgb="FFB7C9C4"/></right>' +
    '<top style="thin"><color rgb="FFB7C9C4"/></top>' +
    '<bottom style="thin"><color rgb="FFB7C9C4"/></bottom><diagonal/></border>';
  function relleno(rgb) {
    return '<fill><patternFill patternType="solid"><fgColor rgb="' + rgb +
      '"/><bgColor rgb="' + rgb + '"/></patternFill></fill>';
  }
  function xfTabla(fontId, fillId, horizontal) {
    return '<xf numFmtId="0" fontId="' + fontId + '" fillId="' + fillId +
      '" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"' +
      ' applyAlignment="1"><alignment horizontal="' + horizontal +
      '" vertical="center" wrapText="1"/></xf>';
  }
  var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="7"><font><sz val="11"/><name val="Calibri"/></font>' +
    '<font><b/><sz val="11"/><name val="Calibri"/></font>' +
    '<font><b/><sz val="16"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>' +
    '<font><b/><sz val="11"/><color rgb="FF0C322C"/><name val="Calibri"/></font>' +
    '<font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>' +
    '<font><sz val="11"/><color rgb="FF1F2937"/><name val="Calibri"/></font>' +
    '<font><b/><sz val="12"/><color rgb="FF0C4A42"/><name val="Calibri"/></font></fonts>' +
    '<fills count="8"><fill><patternFill patternType="none"/></fill>' +
    '<fill><patternFill patternType="gray125"/></fill>' +
    relleno('FF0C4A42') + relleno('FFF59E0B') + relleno('FF0F766E') +
    relleno('FFFFFFFF') + relleno('FFE6F4F1') + relleno('FFFEF3C7') +
    '</fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' +
    bordeTabla + '</borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="12"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
    '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1">' +
    '<alignment vertical="center" wrapText="1"/></xf>' +
    '<xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1">' +
    '<alignment horizontal="left" vertical="center"/></xf>' +
    '<xf numFmtId="0" fontId="3" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1">' +
    '<alignment horizontal="left" vertical="center"/></xf>' +
    xfTabla(4, 4, 'center') + xfTabla(5, 5, 'center') + xfTabla(5, 6, 'center') +
    xfTabla(5, 5, 'left') + xfTabla(5, 6, 'left') +
    '<xf numFmtId="0" fontId="3" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">' +
    '<alignment horizontal="left" vertical="center"/></xf>' +
    xfTabla(6, 5, 'center') + xfTabla(6, 6, 'center') +
    '</cellXfs>' +
    '<cellStyles><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  var archivos = [
    { name: '[Content_Types].xml', data: enc.encode(contentTypes) },
    { name: '_rels/.rels', data: enc.encode(rels) },
    { name: 'xl/workbook.xml', data: enc.encode(workbook) },
    { name: 'xl/_rels/workbook.xml.rels', data: enc.encode(wbRels) },
    { name: 'xl/styles.xml', data: enc.encode(styles) }
  ];
  sheetXmls.forEach(function (xml, i) {
    archivos.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml',
      data: enc.encode(xml) });
    if (sheetRels[i]) {
      archivos.push({ name: 'xl/worksheets/_rels/sheet' + (i + 1) + '.xml.rels',
        data: enc.encode(sheetRels[i]) });
      archivos.push({ name: 'xl/drawings/drawing' + (i + 1) + '.xml',
        data: enc.encode(drawingXmls[i]) });
      archivos.push({ name: 'xl/drawings/_rels/drawing' + (i + 1) + '.xml.rels',
        data: enc.encode(drawingRels[i]) });
    }
  });
  return zipStored(archivos.concat(media));
}
function buildXlsxFromTable(headers, rows, sheetName) {
  return buildXlsxWorkbook([{ nombre: sheetName || 'Hoja1',
    headers: headers, rows: rows }]);
}
function buildXlsx(preps) {
  var headers = ['Tipo', 'Marca', 'Modelo', 'No. de serie', 'No. de inventario', 'Hostname', 'CPU', 'RAM', 'Disco', 'IP', 'AnyDesk', 'Redes', 'Usuario', 'Área', 'Correo', 'Analista', 'Estado', 'Avance %', 'Puntos N/A', 'Creado', 'Entregado', 'Reasignaciones'];
  var rows = preps.map(function (p) {
    return [p.equipo.tipo, p.equipo.marca, p.equipo.modelo, p.equipo.serie, p.equipo.inventario, p.equipo.hostname,
      p.equipo.cpu || '', (p.equipo.ramGB != null && p.equipo.ramGB !== '' ? p.equipo.ramGB + ' GB' : ''),
      (p.equipo.discoGB != null && p.equipo.discoGB !== '' ? p.equipo.discoGB + ' GB' + (p.equipo.discoTipo ? ' ' + p.equipo.discoTipo : '') : ''),
      (p.equipo.ip ? p.equipo.ip + (p.equipo.ipTipo ? ' (' + p.equipo.ipTipo + ')' : '') : ''),
      (p.equipo.anydeskId ? anydeskDisplay(p.equipo.anydeskId) + (p.equipo.anydeskAlias ? ' (' + p.equipo.anydeskAlias + ')' : '') : ''),
      redesText(p.equipo || {}),
      p.usuario.nombre, p.usuario.area, p.usuario.correo, p.tecnico,
      statusLabel(statusOf(p)), progress(p), naText(p), fmtDate(p.createdAt), p.deliveredAt ? fmtDate(p.deliveredAt) : '', reassignText(p)];
  });
  return buildXlsxFromTable(headers, rows, 'Equipos');
}
function rentaDescripcion(rec) {
  var accs = (ACCS_POR_TIPO[rec.tipo] || []).filter(function (k) { return rec.accesorios && rec.accesorios[k]; })
    .map(function (k) { return ACCS_LABEL[k].toUpperCase(); });
  var base;
  if (rec.tipo === 'iPad') {
    base = ((rec.modelo || '') + ' ' + (rec.capacidad || '')).trim().toUpperCase();
  } else if (rec.tipo === 'PC') {
    base = [rec.modelo, rec.cpu, rec.capacidad].filter(Boolean).join(' ').toUpperCase();
  } else {
    base = (rec.modelo || '').toUpperCase();
  }
  var desc = base;
  if (accs.length) desc = (desc ? desc + ', ' : '') + accs.join(', ');
  if (!rec.sinDanos) desc += (desc ? ' - ' : '') + 'DAÑOS' + (rec.danos ? ': ' + rec.danos.toUpperCase() : '');
  return desc || '—';
}
function buildXlsxRenta(list, flow) {
  var orden = ['Laptop', 'PC', 'iPad'];
  var headersPorTipo = {
    Laptop: ['Equipo', '# Inventario', 'Laptop', 'Analista'],
    PC: ['Equipo', '# Inventario', 'CPU', 'Analista'],
    iPad: ['Equipo', 'Ipads', '# inventario', 'Analista']
  };
  var rows = [];
  orden.forEach(function (tipo) {
    var items = list.filter(function (r) { return r.tipo === tipo; });
    if (!items.length) return;
    rows.push(headersPorTipo[tipo]);
    items.forEach(function (rec, idx) {
      var inv = rec.inventario ? '*' + rec.inventario + '*' : '';
      var tec = flow === 'rec' ? (rec.recibidoPor || '') : (rec.entregadoPor || '');
      if (tipo === 'iPad') rows.push([idx + 1, rentaDescripcion(rec), inv, tec]);
      else rows.push([idx + 1, inv, rentaDescripcion(rec), tec]);
    });
    rows.push([]);
  });
  return buildXlsxFromTable(null, rows, flow === 'rec' ? 'Recibir renta' : 'Entrega Renta');
}
function blobToBase64(blob) {
  return new Promise(function (resolve, reject) {
    var r = new FileReader();
    r.onload = function () { resolve(String(r.result).split(',')[1]); };
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}
async function openXlsxFile(blob, name) {
  try {
    var Plugins = window.Capacitor && window.Capacitor.Plugins;
    if (Plugins && Plugins.Filesystem && Plugins.FileOpener) {
      var base64 = await blobToBase64(blob);
      var saved = await Plugins.Filesystem.writeFile({ path: name, data: base64, directory: 'CACHE' });
      await Plugins.FileOpener.open({ filePath: saved.uri, contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      return true;
    }
  } catch (e) { /* cae al respaldo web */ }
  var url = URL.createObjectURL(blob);
  window.open(url, '_blank');
  setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  return false;
}
async function openXlsxRenta(flow) {
  var list = rentaList(flow);
  if (flow === 'for') {
    var lSel = rentaSelListFor();
    if (!lSel.todos.length) { showToast('No hay equipos de renta en esta sección.'); return; }
    list = lSel.sel.length ? lSel.sel : lSel.todos;
    if (!lSel.sel.length) showToast('Sin selección: se exportan todos los equipos entregados.');
  }
  if (!list.length) { showToast('No hay equipos de renta en esta sección.'); return; }
  var blob = buildXlsxRenta(list, flow);
  var name = flow === 'rec' ? 'equipos-renta-recibir.xlsx' : 'equipos-renta-entrega.xlsx';
  try {
    await openXlsxFile(blob, name);
  } catch (e) {
    showToast('No se pudo abrir el archivo. Usa Compartir para mandarlo por WhatsApp o Drive.');
  }
}
async function shareRentaFile(flow, channel) {
  var list = rentaList(flow);
  if (flow === 'for') {
    var lSel2 = rentaSelListFor();
    if (!lSel2.todos.length) { showToast('No hay equipos de renta en esta sección.'); return; }
    list = lSel2.sel.length ? lSel2.sel : lSel2.todos;
    if (!lSel2.sel.length) showToast('Sin selección: se comparten todos los equipos entregados.');
  }
  if (!list.length) { showToast('No hay equipos de renta en esta sección.'); return; }
  var blob = buildXlsxRenta(list, flow);
  var name = flow === 'rec' ? 'equipos-renta-recibir.xlsx' : 'equipos-renta-entrega.xlsx';
  try {
    var Plugins = window.Capacitor && window.Capacitor.Plugins;
    if (!Plugins || !Plugins.Filesystem || !Plugins.Share) throw new Error('share-no-disponible');
    var base64 = await blobToBase64(blob);
    var saved = await Plugins.Filesystem.writeFile({ path: name, data: base64, directory: 'CACHE' });
    await Plugins.Share.share({
      title: 'Checklist de Soporte',
      text: 'Equipos de renta — Checklist de Soporte.',
      url: saved.uri,
      dialogTitle: channel === 'wa' ? 'Compartir por WhatsApp' : 'Enviar por correo'
    });
  } catch (e) {
    showToast('No se pudo compartir el archivo. Usa Abrir para verlo en el teléfono.');
  }
}
function cleanName(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
async function shareXlsx(preps, name, dialogTitle) {
  if (!preps.length) { showToast('No hay equipos para compartir.'); return; }
  var blob = buildXlsx(preps);
  try {
    var Plugins = window.Capacitor && window.Capacitor.Plugins;
    if (!Plugins || !Plugins.Filesystem || !Plugins.Share) throw new Error('share-no-disponible');
    var base64 = await blobToBase64(blob);
    var saved = await Plugins.Filesystem.writeFile({ path: name, data: base64, directory: 'CACHE' });
    await Plugins.Share.share({
      title: 'Checklist de Soporte',
      text: 'Datos de equipos — Checklist de Soporte.',
      url: saved.uri,
      dialogTitle: dialogTitle || 'Compartir Excel'
    });
  } catch (e) {
    showToast('No se pudo compartir el archivo. Usa Abrir para verlo en el teléfono.');
  }
}
async function shareMail(preps, name) { return shareXlsx(preps, name, 'Enviar por correo'); }
function waTextOne(p) {
  var items = requiredItems(p);
  var done = items.filter(function (it) { return p.checks[it.id]; }).length;
  var pendientes = items.filter(function (it) { return !p.checks[it.id]; }).map(function (it) { return it.text; });
  var lines = ['🖥️ Checklist de Soporte', '',
    (p.equipo.marca || 'Equipo') + ' ' + (p.equipo.modelo || ''),
    'Tipo: ' + (p.equipo.tipo || '—'),
    'Serie: ' + (p.equipo.serie || '—'),
    'Inventario: ' + (p.equipo.inventario || '—'),
    'Hostname: ' + (p.equipo.hostname || '—'),
    'Usuario: ' + (p.usuario.nombre || '—') + (p.usuario.area ? ' (' + p.usuario.area + ')' : ''),
    'Analista: ' + (p.tecnico || '—'),
    'Estado: ' + statusLabel(statusOf(p)) + ' — ' + progress(p) + '% (' + done + '/' + items.length + ' puntos)'];
  var hwOne = hardwareLine(p.equipo || {});
  if (hwOne) lines.push(hwOne);
  var adOne = anydeskLine(p.equipo || {});
  if (adOne) lines.push(adOne);
  var redesOne = redesLine(p.equipo || {});
  if (redesOne) lines.push(redesOne);
  var verOne = versionesLine(p.versiones);
  if (verOne) lines.push(verOne);
  if ((p.reasignaciones || []).length) {
    lines.push('Reasignaciones:');
    p.reasignaciones.forEach(function (r) { lines.push('• ' + (r.de || '—') + ' → ' + (r.a || '—') + ' (' + fmtDate(r.fecha) + ')'); });
  }
  if (pendientes.length) {
    lines.push('', 'Pendiente:');
    pendientes.slice(0, 8).forEach(function (t) { lines.push('• ' + t); });
    if (pendientes.length > 8) lines.push('... y ' + (pendientes.length - 8) + ' más.');
  } else {
    lines.push('', 'Checklist completo \u2713');
  }
  var naOne = naText(p);
  if (naOne) lines.push('No aplica (N/A): ' + naOne);
  return lines.join('\n');
}
function waTextAll(list) {
  var counts = { preparacion: 0, listo: 0, entregado: 0 };
  list.forEach(function (p) { counts[statusOf(p)]++; });
  var lines = ['🖥️ Checklist de Soporte — ' + list.length + ' equipos', '',
    'En preparación: ' + counts.preparacion + ' · Listos: ' + counts.listo + ' · Entregados: ' + counts.entregado, ''];
  list.forEach(function (p) {
    var extra = [];
    var hwAll = hardwareLine(p.equipo || {});
    if (hwAll) extra.push(hwAll);
    var adAll = anydeskLine(p.equipo || {});
    if (adAll) extra.push(adAll);
    var redesAll = redesLine(p.equipo || {});
    if (redesAll) extra.push(redesAll);
    var verAll = versionesLine(p.versiones);
    if (verAll) extra.push(verAll);
    lines.push('• ' + (p.equipo.marca || 'Equipo') + ' ' + (p.equipo.modelo || '') +
      ' — Serie: ' + (p.equipo.serie || '—') +
      (p.equipo.hostname ? ' — Host: ' + p.equipo.hostname : '') +
      ' — ' + (p.usuario.nombre || 'sin usuario') +
      ' — ' + statusLabel(statusOf(p)) + ' ' + progress(p) + '%' + (extra.length ? ' — ' + extra.join(' — ') : ''));
  });
  return lines.join('\n');
}
// Resumen de avance para equipos sin terminar: porcentaje, marcados/total
// y la lista de lo que falta (sin contar los N/A ni los quitados, que ya
// excluye requiredItems()). Lo usan 'Compartir avance' (WhatsApp) y
// 'Avance por correo' (mailto).
function avanceText(p) {
  var items = requiredItems(p);
  var done = items.filter(function (it) { return p.checks[it.id]; }).length;
  var pend = items.filter(function (it) { return !p.checks[it.id]; }).map(function (it) { return it.text; });
  var lines = ['Checklist de Soporte — Avance', '',
    (p.equipo.marca || 'Equipo') + ' ' + (p.equipo.modelo || ''),
    'Usuario: ' + (p.usuario.nombre || '—') + (p.usuario.area ? ' (' + p.usuario.area + ')' : ''),
    'Analista: ' + (p.tecnico || '—'),
    'Estado: ' + statusLabel(statusOf(p)) + ' — ' + progress(p) + '% (' + done + '/' + items.length + ' puntos)'];
  if (pend.length) {
    lines.push('', 'Falta:');
    pend.forEach(function (t) { lines.push('• ' + t); });
  } else {
    lines.push('', 'Checklist completo ✓');
  }
  var na = naText(p);
  if (na) lines.push('', 'No aplica (N/A): ' + na);
  return lines.join('\n');
}
// Avance por correo: abre el correo con el resumen como cuerpo del mensaje.
function shareAvanceMail(p) {
  var asunto = 'Avance — ' + (p.equipo.marca || 'Equipo') + ' ' + (p.equipo.modelo || '');
  window.location.href = 'mailto:?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(avanceText(p));
}
// Texto para compartir un equipo detectado (259): solo las
// características que el detector realmente encontró; los campos vacíos
// se omiten (no se imprime '—' ni 'sin datos'). Funciona aunque el
// equipo aún no se haya guardado como preparación: es solo el documento
// detectado. Reutiliza los helpers de formato (hardware, redes, AnyDesk,
// versiones, políticas, impresora, usuario de sistemas).
function detShareText(d, corto) {
  d = d || {};
  var det = d.detalles || {};
  var ver = d.versiones || {};
  var lines = ['🖥️ Checklist de Soporte — Equipo detectado', ''];
  var titulo = ((d.marca || '') + ' ' + (d.modelo || '')).trim();
  lines.push(titulo || 'Equipo detectado');
  if (d.tipo) lines.push('Tipo: ' + d.tipo);
  if (d.serie) lines.push('Serie: ' + d.serie);
  if (d.hostname) lines.push('Hostname: ' + d.hostname);
  var hw = hardwareLine(d);
  if (hw) lines.push(hw);
  var rd = redesLine(d);
  if (rd) lines.push(rd);
  var ad = anydeskLine(d);
  if (ad) lines.push(ad);
  var vl = versionesLine(ver);
  if (vl) lines.push(vl);
  if (d.so && !ver.so) lines.push('SO: ' + d.so);
  var av = ver.antivirus || d.antivirus || det.antivirus || '';
  if (av && vl.indexOf('Antivirus:') === -1) lines.push('Antivirus: ' + av);
  var imp = d.impresora || det.impresora || '';
  if (imp) lines.push('Impresora: ' + imp);
  var bl = bitlockerLine(d);
  if (bl) lines.push(bl);
  // WhatsApp (corto=true) termina aquí: en BitLocker si hay dato, si
  // no en la línea de Impresora (como antes).
  // El correo usa el texto completo, con lo que sigue.
  if (corto) return lines.join('\n');
  var pol = d.politicas || det.politicas || null;
  if (pol) lines.push(politicasText(pol));
  var us = (typeof d.usuarioSistemas !== 'undefined') ? d.usuarioSistemas : det.usuarioSistemas;
  if (typeof us === 'boolean') lines.push('Usuario de sistemas: ' + (us ? 'Sí' : 'No'));
  var esc2 = escritorioLine(d);
  if (esc2) lines.push(esc2);
  var osf = osFuenteLine(d);
  if (osf) lines.push(osf);
  var detL = detLineFor(d);
  if (detL) lines.push(detL);
  if (d.detectadoEn) lines.push('Detectado: ' + fmtDate(d.detectadoEn) + (d.detectadoPor ? ' por ' + d.detectadoPor : ''));
  else if (d.detectadoPor) lines.push('Detectado por: ' + d.detectadoPor);
  return lines.join('\n');
}
// Compartir un equipo detectado por correo: asunto con hostname o modelo
// y el mismo texto en el cuerpo (mismo patrón mailto: de shareAvanceMail).
function detShareMail(d) {
  var asunto = 'Equipo detectado: ' + (d.hostname || d.modelo || 'Equipo');
  window.location.href = 'mailto:?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(detShareText(d));
}
function shareText(texto) {
  if (navigator.share) {
    navigator.share({ title: 'Checklist de Soporte', text: texto }).catch(function () {});
    return;
  }
  window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
}
function shareWhatsApp(preps, texto) {
  // Con texto (avanceText) se comparte ese resumen; sin texto, el
  // resumen normal del equipo o de la lista, como antes.
  if (!preps.length && !texto) { showToast('No hay equipos para compartir.'); return; }
  shareText(texto || (preps.length === 1 ? waTextOne(preps[0]) : waTextAll(preps)));
}

function currentList() {
  var q = searchText.trim().toLowerCase();
  var list = state.preparations.filter(function (p) {
    if (!deliveredVisible(p)) return false;
    // Admin con un analista elegido: solo los equipos de ese analista.
    if (cloudRole === 'admin' && adminViewUid && adminViewUid !== 'todos' && !isPrepOfAnalyst(p, adminViewUid)) return false;
    // Equipos de otros analistas ocultos por defecto (238b): solo se ven
    // con el interruptor 'Ver equipos de otros analistas'. Al admin no le
    // aplica: usa el selector 'Todos los usuarios'. Sin sesión (modo
    // local) no hay ajenos: isOwnPrep devuelve true para todos.
    if (cloudRole !== 'admin' && !showOthers && !isOwnPrep(p)) return false;
    // Pestañas por usuario (251): solo equipos propios. 'Nuevo' = propio
    // en preparación o listo, sin reasignaciones; 'Reasignado' = propio con
    // al menos una reasignación; 'Devuelto' = propio ya entregado. El admin
    // ve en estas pestañas los equipos de todos (permisos totales).
    if (filterStatus === 'nuevo') {
      if (cloudRole !== 'admin' && !isOwnPrep(p)) return false;
      if (statusOf(p) === 'entregado') return false;
      if ((p.reasignaciones || []).length) return false;
    } else if (filterStatus === 'reasignado') {
      if (cloudRole !== 'admin' && !isOwnPrep(p)) return false;
      if (!(p.reasignaciones || []).length) return false;
    } else if (filterStatus === 'devuelto') {
      if (cloudRole !== 'admin' && !isOwnPrep(p)) return false;
      if (statusOf(p) !== 'entregado') return false;
    } else if (filterStatus !== 'todos' && statusOf(p) !== filterStatus) return false;
    if (!q) return true;
    var hay = [p.equipo.tipo, p.equipo.marca, p.equipo.modelo, p.equipo.serie, p.equipo.inventario, p.equipo.hostname,
      p.usuario.nombre, p.usuario.area, p.usuario.correo, p.tecnico,
      (p.reasignaciones || []).map(function (r) { return (r.de || '') + ' ' + (r.a || ''); }).join(' ')].join(' ').toLowerCase();
    return hay.indexOf(q) !== -1;
  });
  // Vista principal (251): primero los propios, en el orden en que se
  // prepararon (createdAt ascendente, el más antiguo primero), y luego los
  // de otros analistas. El admin no usa este orden: ve todos en orden de
  // preparación.
  // (253) Entregados y Devuelto: el recién entregado arriba — deliveredAt
  // descendente y, en empate, createdAt descendente. Los demás filtros
  // conservan createdAt ascendente.
  var ordenEntregados = filterStatus === 'entregado' || filterStatus === 'devuelto';
  function cmpEntregado(a, b) {
    var d = (b.deliveredAt || 0) - (a.deliveredAt || 0);
    return d !== 0 ? d : b.createdAt - a.createdAt;
  }
  if (cloudRole === 'admin') {
    list.sort(ordenEntregados ? cmpEntregado : function (a, b) { return a.createdAt - b.createdAt; });
  } else {
    list.sort(function (a, b) {
      var ao = isOwnPrep(a) ? 0 : 1, bo = isOwnPrep(b) ? 0 : 1;
      if (ao !== bo) return ao - bo;
      return ordenEntregados ? cmpEntregado(a, b) : a.createdAt - b.createdAt;
    });
  }
  return list;
}

// Equipos de renta: recepcion (rec) y entrega (for).
var ACCS_LABEL = { cargador: 'Cargador', cable: 'Cable', mouse: 'Mouse', maletin: 'Maletín', teclado: 'Teclado', cableCorriente: 'Cable de corriente', cableVideo: 'Cable de video', tarjetaVideo: 'Tarjeta de vídeo' };
var ACCS_POR_TIPO = { Laptop: ['mouse', 'cargador', 'maletin'], iPad: ['cargador', 'cable'], PC: ['cableCorriente', 'mouse', 'teclado', 'cableVideo', 'tarjetaVideo'] };
// (255) Seleccion en Entrega Renta: checkbox por equipo entregado.
// Compartir (WhatsApp/correo) y Exportar a Excel actuan sobre los
// marcados; sin seleccion, sobre todos los entregados visibles.
var rentaSelFor = {};
// (255) Entregados de renta: como Por preparar (DELIVERED_VISIBLE_DAYS =
// 15) — el usuario normal los sigue viendo 15 dias despues de la entrega;
// pasado ese tiempo solo los ve el admin. Sin entregadoAt (registros
// viejos), se usa createdAt como respaldo.
function rentaEntregadoVisible(r) {
  if (!r || r.estado !== 'entregado') return true;
  if (!CLOUD_ENABLED || cloudRole === 'admin') return true;
  var t = r.entregadoAt || r.createdAt || 0;
  return (Date.now() - t) <= DELIVERED_VISIBLE_DAYS * 86400000;
}
function rentaEntregadosFor() {
  return rentaList('for').filter(function (r) { return r.estado === 'entregado'; });
}
function rentaSelListFor() {
  var todos = rentaEntregadosFor();
  var sel = todos.filter(function (r) { return rentaSelFor[r.id]; });
  return { todos: todos, sel: sel };
}
function rentaSelTodosFor(sel) {
  rentaEntregadosFor().forEach(function (r) { if (sel) rentaSelFor[r.id] = true; else delete rentaSelFor[r.id]; });
  render();
}
function rentaActualizarSelInfo() {
  var el = document.getElementById('rentaSelInfo');
  if (!el) return;
  var l = rentaSelListFor();
  el.textContent = l.sel.length ? ('Seleccionados: ' + l.sel.length + ' de ' + l.todos.length + ' entregados.') : ('Sin selección: se exportan/comparten todos los entregados (' + l.todos.length + ').');
}
function rentaList(flow) {
  // Recibir renta: solo los equipos pendientes de entregar.
  // Entrega Renta: todos los equipos de renta, lleguen de donde lleguen.
  if (flow === 'rec') {
    return state.renta.filter(function (r) { return r.flujo === 'rec' && r.estado !== 'entregado'; })
      .sort(function (a, b) { return a.createdAt - b.createdAt; });
  }
  var list = state.renta.slice();
  // Entregados: el usuario normal los ve 15 dias (rentaEntregadoVisible);
  // pasado ese tiempo solo los ve el admin.
  list = list.filter(rentaEntregadoVisible);
  return list.sort(function (a, b) { return a.createdAt - b.createdAt; });
}
function rentaEstadoLabel(e) {
  return e === 'recibido' ? 'Recibido' : e === 'revisado' ? 'Revisado' : e === 'entregado' ? 'Entregado' : 'Por entregar';
}
function rentaEstadoClase(e) {
  return e === 'entregado' ? 'b-entr' : e === 'revisado' ? 'b-listo' : 'b-prep';
}
function rentaNext(flow, e) {
  if (flow === 'rec') return e === 'recibido' ? 'revisado' : 'recibido';
  return e === 'en formateo' ? 'revisado' : e === 'revisado' ? 'entregado' : 'en formateo';
}
function rentaNextLabel(flow, e) {
  var n = rentaNext(flow, e);
  return n === 'revisado' ? 'Marcar revisado' : n === 'entregado' ? 'Marcar entregado' : 'Reabrir';
}
function rentaCardHtml(rec, num, flow, entrega) {
  var accs = ACCS_POR_TIPO[rec.tipo].map(function (k) {
    var ok = rec.accesorios && rec.accesorios[k];
    return '<span class="badge ' + (ok ? 'b-listo' : 'b-prep') + '">' + (ok ? '✓ ' : '✗ ') + ACCS_LABEL[k] + '</span>';
  }).join(' ');
  var accsHtml = entrega
    ? '<div class="sub">Componentes con los que se recibió:</div>' + ACCS_POR_TIPO[rec.tipo].map(function (k) {
        var ok = rec.accesorios && rec.accesorios[k];
        return '<div class="sub">' + (ok ? '✓ ' : '✗ ') + ACCS_LABEL[k] + '</div>';
      }).join('') +
      '<div class="sub">Checklist de entrega (toca cada componente al entregarlo):</div>' + ACCS_POR_TIPO[rec.tipo].map(function (k) {
        var trajo = rec.accesorios && rec.accesorios[k];
        if (!trajo) return '<div class="sub">✗ ' + ACCS_LABEL[k] + ' (no se recibió)</div>';
        var ok = rec.entregados && rec.entregados[k];
        return '<div class="sub"><button class="btn-ghost" data-entrega-acc="' + k + '" data-id="' + rec.id + '">' + (ok ? '☑ ' : '☐ ') + ACCS_LABEL[k] + '</button></div>';
      }).join('')
    : '<div class="sub">Accesorios: ' + accs + '</div>';
  var extras = [];
  if (rec.capacidad) extras.push('Capacidad: ' + esc(rec.capacidad));
  if (rec.cpu) extras.push('CPU: ' + esc(rec.cpu));
  return '<div class="card">' +
    '<h2>Equipo #' + num + ' — ' + esc(rec.tipo) + ' ' + esc(rec.modelo || '') + '</h2>' +
    '<div class="sub">No. de inventario de renta: <b>' + esc(rec.inventario || '—') + '</b></div>' +
    (extras.length ? '<div class="sub">' + extras.join(' · ') + '</div>' : '') +
    accsHtml +
    '<div class="sub">' + (entrega ? 'Cómo se recibió: ' : '') + (rec.sinDanos ? '✅ Sin daños' : '⚠️ Con daños' + (rec.danos ? ': ' + esc(rec.danos) : '')) + '</div>' +
    (rec.obs ? '<div class="sub">Obs: ' + esc(rec.obs) + '</div>' : '') +
    (rec.fotoDanos ? '<img class="foto-serie" src="' + rec.fotoDanos + '" alt="Foto de daños">' : '') +
    (rec.danosIA ? '<div class="sub">🤖 Daños según la IA: ' + esc(rec.danosIA) + '</div>' : '') +
    (aiAnswers['renta-' + rec.id] ? '<div class="ai-answer">🤖 ' + esc(aiAnswers['renta-' + rec.id]) + '</div>' : '') +
    (rec.recibidoPor ? '<div class="sub">Recibido por: ' + esc(rec.recibidoPor) + '</div>' : '') +
    (rec.entregadoPor ? '<div class="sub">Entregado por: ' + esc(rec.entregadoPor) + '</div>' : '') +
    '<span class="badge ' + rentaEstadoClase(rec.estado) + '">' + rentaEstadoLabel(rec.estado) + '</span>' +
    '<div class="delivered-line">Registrado el ' + fmtDate(rec.createdAt) + '</div>' +
    '<div class="actions">' + (entrega
      ? (rec.estado === 'entregado'
        ? '<button class="btn-ghost" data-renta-reopen="' + rec.id + '">Reabrir</button>'
        : '<button class="btn-green" data-renta-deliver="' + rec.id + '">✅ Marcar entregado</button>')
      : '<button class="btn-green" data-renta-next="' + rec.id + '" data-flow="' + flow + '">' + rentaNextLabel(flow, rec.estado) + '</button>' +
      (flow === 'rec' && rec.fotoDanos ? '<button class="btn-ghost" data-ai-danos="' + rec.id + '">🔍 Revisar daños con IA</button>' : '')) +
    '<button class="btn-danger" data-renta-del="' + rec.id + '">Eliminar</button></div></div>';
}
function renderRenta(flow) {
  var list = rentaList(flow);
  var btnExp = document.getElementById(flow === 'rec' ? 'btnAbrirRec' : 'btnAbrirFor');
  if (btnExp) btnExp.disabled = flow === 'rec' ? !list.length : !list.some(function (r) { return r.estado === 'entregado'; });
  var box = document.getElementById(flow === 'rec' ? 'list-rec' : 'list-for');
  if (!list.length) {
    box.innerHTML = '<div class="empty">No hay equipos de renta aquí todavía.</div>';
  } else {
    box.innerHTML = list.map(function (rec, i) { return rentaCardHtml(rec, i + 1, flow); }).join('');
  }
}
function entregaCola() {
  var orden = { iPad: 0, Laptop: 1, PC: 2 };
  var list = state.renta.slice();
  // Entregados: el usuario normal los ve 15 dias (rentaEntregadoVisible);
  // pasado ese tiempo solo los ve el admin.
  list = list.filter(rentaEntregadoVisible);
  return list.sort(function (a, b) { return (orden[a.tipo] - orden[b.tipo]) || (a.createdAt - b.createdAt); });
}
function renderEntrega() {
  var box = document.getElementById('list-for');
  var cola = entregaCola();
  var btnExpFor = document.getElementById('btnAbrirFor');
  if (btnExpFor) btnExpFor.disabled = !cola.some(function (r) { return r.estado === 'entregado'; });
  if (!cola.length) {
    var msg = (CLOUD_ENABLED && cloudRole !== 'admin' && state.renta.length)
      ? 'No hay equipos por entregar. Los entregados hace más de 15 días solo los ve el administrador.'
      : 'No hay equipos de renta todavía. Agrégalos en Recibir renta.';
    box.innerHTML = '<div class="empty">' + msg + '</div>';
    return;
  }
  var idx = cola.findIndex(function (r) { return r.id === state.entregaActual; });
  if (idx === -1) {
    idx = cola.findIndex(function (r) { return r.estado !== 'entregado'; });
    if (idx === -1) idx = cola.length - 1;
    state.entregaActual = cola[idx].id;
    save();
  }
  var rec = cola[idx];
  var pendientes = cola.filter(function (r) { return r.estado !== 'entregado'; }).length;
  var html = '<div class="sub">📦 Entrega ' + (idx + 1) + ' de ' + cola.length + ' · ' + pendientes + ' por entregar</div>';
  html += rentaCardHtml(rec, idx + 1, 'for', true);
  html += '<div class="actions">' +
    '<button class="btn-ghost" data-entrega-nav="prev"' + (idx === 0 ? ' disabled' : '') + '>← Anterior</button>' +
    '<button class="btn-ghost" data-entrega-nav="next"' + (idx === cola.length - 1 ? ' disabled' : '') + '>Siguiente →</button></div>';
  var entregados = cola.filter(function (r) { return r.estado === 'entregado'; });
  if (entregados.length) {
    html += '<div class="sub" style="margin-top:14px"><b>Equipos entregados (' + entregados.length + ')</b> — marca los que quieres exportar o compartir:</div>';
    html += '<div class="actions"><button class="btn-ghost" data-renta-sel-all>Seleccionar todos</button><button class="btn-ghost" data-renta-sel-none>Ninguno</button></div>';
    html += '<div class="share-note" id="rentaSelInfo"></div>';
    html += entregados.map(function (r) {
      var chk = rentaSelFor[r.id] ? ' checked' : '';
      return '<div class="sub"><label><input type="checkbox" data-renta-sel="' + esc(r.id) + '"' + chk + ' style="width:auto"> ' + esc(r.tipo + ' ' + (r.modelo || '') + ' · Inv. ' + (r.inventario || '—') + ' · Entregado por ' + (r.entregadoPor || '—')) + '</label></div>';
    }).join('');
  }
  box.innerHTML = html;
  rentaActualizarSelInfo();
}
function renderAccs(flow) {
  var tipo = document.getElementById('fR-' + flow + '-tipo').value;
  document.getElementById('accs-' + flow).innerHTML = (ACCS_POR_TIPO[tipo] || []).map(function (k) {
    return '<label><input type="checkbox" id="acc-' + flow + '-' + k + '"> ' + ACCS_LABEL[k] + '</label>';
  }).join('');
}
function updateRentaForm(flow) {
  var tipo = document.getElementById('fR-' + flow + '-tipo').value;
  document.getElementById('wrap-' + flow + '-cap').style.display = (tipo === 'iPad' || tipo === 'PC') ? '' : 'none';
  document.getElementById('wrap-' + flow + '-cpu').style.display = tipo === 'PC' ? '' : 'none';
  renderAccs(flow);
}
function saveRenta(flow) {
  var g = function (id) { return document.getElementById(id).value.trim(); };
  var tipo = g('fR-' + flow + '-tipo');
  var accs = {};
  (ACCS_POR_TIPO[tipo] || []).forEach(function (k) {
    var el = document.getElementById('acc-' + flow + '-' + k);
    accs[k] = !!(el && el.checked);
  });
  var rec = {
    id: uid(), createdAt: Date.now(), flujo: flow, tipo: tipo,
    modelo: g('fR-' + flow + '-modelo'), inventario: g('fR-' + flow + '-inv'),
    capacidad: g('fR-' + flow + '-cap'), cpu: g('fR-' + flow + '-cpu'),
    accesorios: accs, sinDanos: document.getElementById('fR-' + flow + '-sindanos').checked,
    danos: g('fR-' + flow + '-danos'), obs: g('fR-' + flow + '-obs'),
    fotoDanos: flow === 'rec' ? (window._fotoDanos || null) : null, danosIA: '',
    estado: flow === 'rec' ? 'recibido' : 'en formateo',
    recibidoPor: technicianName(), entregadoPor: '', entregadoAt: null
  };
  if (!rec.modelo && !rec.inventario) { showToast('Pon al menos el modelo o el número de inventario de renta.'); return; }
  state.renta.push(rec);
  cloudUpsert(rec);
  save();
  ['modelo', 'inv', 'cap', 'cpu', 'danos', 'obs'].forEach(function (f) { document.getElementById('fR-' + flow + '-' + f).value = ''; });
  if (flow === 'rec') { window._fotoDanos = null; document.getElementById('fotoDanosPreview').innerHTML = ''; document.getElementById('fFotoDanos').value = ''; }
  document.getElementById('fR-' + flow + '-sindanos').checked = false;
  updateRentaForm(flow);
  render();
}

// Tarjetas con sección aparte para los equipos de otros analistas
// (solo lectura): primero los propios, luego el encabezado y los ajenos.
function sectionedCards(list) {
  if (cloudRole === 'admin') return list.map(cardHtml).join('');
  var own = list.filter(isOwnPrep);
  var other = list.filter(function (p) { return !isOwnPrep(p); });
  var html = own.map(cardHtml).join('');
  if (other.length) html += '<div class="group-title">Equipos de otros analistas (solo lectura)</div>' + other.map(cardHtml).join('');
  return html;
}
function todosListHtml(list) {
  var activos = list.filter(function (p) { return statusOf(p) !== 'entregado'; });
  var entregados = list.filter(function (p) { return statusOf(p) === 'entregado'; });
  var html = sectionedCards(activos);
  if (!entregados.length) return html;
  var totalPages = Math.max(1, Math.ceil(entregados.length / 5));
  if (todosPage >= totalPages) todosPage = totalPages - 1;
  if (todosPage < 0) todosPage = 0;
  var page = entregados.slice(todosPage * 5, todosPage * 5 + 5);
  html += '<div class="sub" style="margin-top:14px"><b>Equipos entregados (' + entregados.length + ')</b> — toca uno para verlo completo</div>';
  html += page.map(function (p) {
    if (window._expandedId === p.id) return '<button class="btn-ghost" data-collapse="' + p.id + '">▲ Contraer</button>' + cardHtml(p);
    return '<div class="todo-row" data-expand="' + p.id + '"><b>' + esc((p.equipo.marca || 'Equipo') + ' ' + (p.equipo.modelo || '')) + '</b> · ' + esc(p.usuario.nombre || 'sin usuario') + ' · Entregado el ' + fmtDate(p.deliveredAt) + '</div>';
  }).join('');
  if (totalPages > 1) {
    html += '<div class="row" style="margin-top:10px">' +
      '<button class="btn-ghost" data-todos-prev' + (todosPage === 0 ? ' disabled' : '') + '>← Anterior</button>' +
      '<span class="pct">Página ' + (todosPage + 1) + ' de ' + totalPages + '</span>' +
      '<button class="btn-ghost" data-todos-next' + (todosPage === totalPages - 1 ? ' disabled' : '') + '>Siguiente →</button></div>';
  }
  return html;
}

function render() {
  document.getElementById('tabEquipo').hidden = !CLOUD_ENABLED;
  var counts = { preparacion: 0, listo: 0, entregado: 0 };
  visiblePreps().forEach(function (p) { counts[statusOf(p)]++; });
  document.getElementById('cPrep').textContent = counts.preparacion;
  document.getElementById('cListo').textContent = counts.listo;
  document.getElementById('cEntr').textContent = counts.entregado;
  var voBtn = document.getElementById('btnVerOtros');
  if (voBtn) {
    voBtn.hidden = (cloudRole === 'admin' || !cloudUser);
    voBtn.textContent = showOthers ? '🙈 Ocultar equipos de otros analistas' : '👀 Ver equipos de otros analistas';
    voBtn.classList.toggle('on', !!showOthers);
  }
  document.getElementById('shareBar').hidden = filterStatus !== 'entregado' && filterStatus !== 'devuelto';
  refreshDetectarBtn();
  if (window.Desktop) loadMachineId();

  var list = currentList();

  var box = document.getElementById('list');
  if (!list.length) {
    box.innerHTML = '<div class="empty">No hay equipos aquí todavía.<br>Agrega uno con “Nuevo equipo por preparar”.</div>';
  } else if (filterStatus === 'todos') {
    box.innerHTML = todosListHtml(list);
  } else {
    box.innerHTML = sectionedCards(list);
  }
  renderTemplate();
  renderRenta('rec');
  renderEntrega();
  updateFocusDiag();
}

function cardHtml(p) {
  var st = statusOf(p);
  var pct = progress(p);
  // Listo con pendientes (251): marcado Listo con avance <100% — la
  // tarjeta NO se presenta como lista para entregar: letrero prominente
  // y etiqueta 'Equipo con pendientes'. Derivado de readyAt + avance,
  // así que se actualiza solo al marcar/quitar puntos (cada render lo
  // recalcula). Al llegar al 100% vuelve a 'Listo para entregar' con su
  // botón 'Entregado' normal.
  var conPendientes = st === 'listo' && p.readyAt && pct < 100;
  var pendientesN = conPendientes ? pendingRequired(p).length : 0;
  // Borrador (238b): la etiqueta es 'Borrador' sea cual sea el avance
  // (un borrador al 100% tampoco se presenta como listo para entregar:
  // le faltan los datos del usuario). La línea de abajo dice qué falta.
  var stateLabel = p.borrador ? 'Borrador' : (conPendientes ? 'Equipo con pendientes' : statusLabel(st));
  var stateClass = p.borrador ? 'b-prep' : statusClass(st);
  var items = allItems(p);
  var locked = !!p.deliveredAt;
  var editable = canEditPrep(p);
  var groupsHtml = GROUP_ORDER.map(function (g) {
    var gi = items.filter(function (it) { return it.group === g; });
    if (!gi.length) return '';
    var rows = gi.map(function (it) {
      if (isRemoved(p, it.id)) return '';
      var checked = !!p.checks[it.id];
      var del = (it.extra && editable) ? '<button class="x" data-del-extra="' + it.id + '" data-prep="' + p.id + '" title="Quitar punto">×</button>' : '';
      // N/A: el punto no cuenta y no se pide; tocar de nuevo lo deshace.
      // Quitar (✕, solo puntos de plantilla: los extra ya tienen su ×):
      // el punto se oculta y se puede restaurar desde la tarjeta.
      var na = isNA(p, it.id);
      if (na) {
        return '<div class="item"><label>' + esc(it.text) + '</label> <span class="badge badge-na">N/A</span>' +
          ((locked || !editable) ? '' : ' <button class="btn-ghost btn-mini" data-na="' + it.id + '" data-prep="' + p.id + '">N/A</button>') + del + '</div>';
      }
      var naBtns = (!locked && editable && !checked)
        ? ' <button class="btn-ghost btn-mini" data-na="' + it.id + '" data-prep="' + p.id + '">N/A</button>' +
          (it.extra ? '' : ' <button class="btn-ghost btn-mini" data-remove-item="' + it.id + '" data-prep="' + p.id + '" title="Quitar punto">✕</button>') : '';
      if (it.options) {
        var opts = it.options.map(function (o) {
          var sel = p.checks[it.id] === o;
          return '<button class="chip' + (sel ? ' on' : '') + '" data-choice="' + it.id + '" data-prep="' + p.id + '" data-value="' + esc(o) + '"' + ((locked || !editable) ? ' disabled' : '') + '>' + esc(o) + '</button>';
        }).join(' ');
        var hint = checked ? '' : ' <span class="choice-hint">⚠️ Elige una opción</span>';
        return '<div class="item' + (checked ? ' done' : '') + '" style="flex-wrap:wrap">' +
          '<label>' + esc(it.text) + '</label> ' + opts + hint + naBtns + del + '</div>';
      }
      return '<div class="item' + (checked ? ' done' : '') + '">' +
        '<input type="checkbox" data-check="' + it.id + '" data-prep="' + p.id + '"' +
        (checked ? ' checked' : '') + ((locked || !editable) ? ' disabled' : '') + '>' +
        '<label>' + esc(it.text) + '</label>' + naBtns + del + '</div>';
    }).join('');
    var verBlock = '';
    if (g === 'software') { var vlCard = versionesLine(p.versiones); if (vlCard) verBlock = '<div class="sub">' + esc(vlCard) + '</div>'; }
    return '<div class="group"><h3>' + GROUPS[g] + '</h3>' + rows + verBlock + '</div>';
  }).join('');

  // Equipo ajeno (251): solo lectura — solo WhatsApp y correo, más
  // 'Solicitar asignación' (ver solicitudHtml más abajo). Nada de editar:
  // ni casillas, ni N/A/quitar, ni Listo/Entregado, ni Reasignar, ni
  // Eliminar, ni PDF, ni Excel, ni IA, ni Compartir avance ni No listo.
  var actions = '';
  if (!editable) {
    actions += '<button class="btn-ghost" data-wa="' + p.id + '">Enviar datos por WhatsApp</button>';
    actions += '<button class="btn-ghost" data-mail="' + p.id + '">Enviar por correo</button>';
  } else {
    // Borrador (238b): solo el dueño o el admin (editable) lo ve; un
    // equipo ajeno nunca muestra este botón (su tarjeta es solo lectura).
    if (p.borrador) actions += '<button class="btn-green" data-completar="' + p.id + '">📝 Completar datos</button>';
    // Borrador sin Listo (238b): hasta completarlo no sigue el flujo
    // (así nunca muestra 'Equipo con pendientes' siendo borrador).
    if (st === 'preparacion' && !p.borrador) actions += '<button class="btn-green" data-ready="' + p.id + '">Listo</button>';
    // Entrega (251): con pendientes el botón dice 'Entregar', no
    // 'Entregado': no debe leerse como si estuviera al 100%. El handler
    // data-deliver ya muestra el panel de confirmación a <100%.
    if (st === 'listo' && !p.borrador) actions += '<button class="btn-green" data-deliver="' + p.id + '">' + (pct < 100 ? 'Entregar' : 'Entregado') + '</button>';
    // Guardar avance (251): guardado explícito del checklist mientras se
    // revisa (en preparación o listo, propio o admin; nunca ajeno — la rama
    // !editable no lo muestra — ni entregado). El guardado automático por
    // cambio sigue igual; este botón solo añade la confirmación visible.
    // Borradores: sí aparece (su checklist también se revisa y se guarda).
    if (st === 'preparacion' || st === 'listo') actions += '<button class="btn-ghost" data-guardar-avance="' + p.id + '">💾 Guardar avance</button>';
    if ((st === 'preparacion' || st === 'listo') && pct < 100) {
      actions += '<button class="btn-ghost" data-share-avance="' + p.id + '">📤 Compartir avance</button>';
      actions += '<button class="btn-ghost" data-mail-avance="' + p.id + '">✉️ Avance por correo</button>';
      actions += '<button class="btn-ghost" data-nolisto="' + p.id + '">No listo</button>';
    }
    if (st === 'listo' && p.readyAt && pct < 100) actions += '<button class="btn-ghost" data-unready="' + p.id + '">Quitar listo</button>';
    if (st === 'entregado') actions += '<button class="btn-ghost" data-reopen="' + p.id + '">Reabrir</button>';
    if (!locked) actions += '<button class="btn-ghost" data-add-extra="' + p.id + '">+ Punto extra</button>';
    if ((st === 'preparacion' || st === 'listo') && !locked) actions += '<button class="btn-dark" data-asignar="' + p.id + '">Asignar a…</button>';
    if (cloudRole === 'admin') actions += '<button class="btn-dark" data-pdf="' + p.id + '">PDF / Compartir</button>';
    if (st !== 'entregado') actions += '<button class="btn-ghost" data-ai-falta="' + p.id + '">✨ ¿Qué falta?</button>';
    if (st === 'entregado') {
      actions += '<button class="btn-ghost" data-xlsx="' + p.id + '">Exportar a Excel</button>';
      actions += '<button class="btn-ghost" data-wa="' + p.id + '">Enviar datos por WhatsApp</button>';
      actions += '<button class="btn-ghost" data-ai-wa="' + p.id + '">✨ Resumen con IA</button>';
      actions += '<button class="btn-ghost" data-mail="' + p.id + '">Enviar por correo</button>';
    }
    if (cloudRole === 'admin') actions += '<button class="btn-ghost" data-reassign="' + p.id + '">Reasignar</button>';
    if (cloudRole === 'admin') actions += '<button class="btn-danger" data-del-prep="' + p.id + '">Eliminar</button>';
    if (p.equipo && p.equipo.anydeskId) actions += '<button class="btn-dark" data-anydesk="' + p.id + '">🖥️ Conectar por AnyDesk</button>';
  }

  var deliveredLine = p.deliveredAt ? '<div class="delivered-line">Entregado el ' + fmtDate(p.deliveredAt) + '</div>' : '';
  var redesCard = redesLine(p.equipo || {});
  // Listo con pendientes (251): letrero prominente, mismo estilo visible
  // que el marcador 'No listo' de la 2.3.6. Si el equipo ya tiene el
  // marcador 'No listo', no se duplica: manda el letrero de pendientes
  // (el de 'No listo' solo se ve en preparación). En la práctica no
  // coexisten (Listo borra noListo y 'No listo' limpia readyAt).
  // Borrador (238b): qué datos faltan (inventario, usuario, área,
  // correo). Convive con 'Equipo con pendientes' sin confundirse: ese
  // letrero solo existe en Listo (readyAt), y un borrador nunca llega a
  // Listo (el botón Listo está oculto hasta completarlo), así que en una
  // misma tarjeta solo se ve uno de los dos.
  var faltanDatos = [];
  if (p.borrador) {
    if (!p.equipo.inventario) faltanDatos.push('inventario');
    if (!p.usuario.nombre) faltanDatos.push('usuario');
    if (!p.usuario.area) faltanDatos.push('área');
    if (!p.usuario.correo) faltanDatos.push('correo');
  }
  var borradorLine = p.borrador ? '<div class="sub">📝 Borrador — faltan datos' + (faltanDatos.length ? ': ' + faltanDatos.join(', ') : '') + '</div>' : '';
  var pendientesLine = conPendientes ? '<div class="sub">⚠️ Equipo con pendientes — faltan ' + pendientesN + ' puntos</div>' : '';
  var noListoLine = (!conPendientes && p.noListo) ? '<div class="sub">⚠️ No listo — faltan ' + (p.noListo.faltan || 0) + ' puntos</div>' : '';
  var detNote = (p.autoDetectado && p.autoDetectado.length)
    ? '<div class="sub">Puntos marcados por el detector: ' + esc(detectedNames(p.checks, p.autoDetectado).join(', ')) + '</div>' : '';
  var hwLine = hardwareLine(p.equipo || {});
  var adLine = anydeskLine(p.equipo || {});
  var reassignLine = (p.reasignaciones && p.reasignaciones.length)
    ? '<div class="sub">Reasignaciones: ' + esc(reassignText(p)) + '</div>' : '';
  var asignLine = (p.asignaciones && p.asignaciones.length)
    ? '<div class="sub">Asignaciones: ' + esc(asignacionesText(p)) + '</div>' : '';
  // Solicitud de asignación (251): solo hay una pendiente a la vez. El
  // admin ve Aprobar/Rechazar; el solicitante ve Cancelar solicitud; otro
  // usuario solo ve de quién es la solicitud pendiente.
  var sol = p.solicitudAsignacion && p.solicitudAsignacion.estado === 'pendiente' ? p.solicitudAsignacion : null;
  var solicitudHtml = '';
  if (sol) {
    if (cloudRole === 'admin') {
      solicitudHtml = '<div class="sub">📩 ' + esc(sol.deNombre || 'Un analista') + ' pide que se le asigne este equipo para terminarlo.</div>' +
        '<div class="actions"><button class="btn-green" data-aprobar-solicitud="' + p.id + '">Aprobar asignación</button>' +
        '<button class="btn-ghost" data-rechazar-solicitud="' + p.id + '">Rechazar</button></div>';
    } else if (cloudUser && sol.deUid === cloudUser.uid) {
      solicitudHtml = '<div class="sub">📩 Solicitud de asignación enviada (pendiente).</div>' +
        '<div class="actions"><button class="btn-ghost" data-cancel-solicitud="' + p.id + '">Cancelar solicitud</button></div>';
    } else {
      solicitudHtml = '<div class="sub">📩 Solicitud pendiente de ' + esc(sol.deNombre || 'otro analista') + '</div>';
    }
  } else if (!editable && cloudUser) {
    solicitudHtml = '<div class="actions"><button class="btn-dark" data-solicitar-asignacion="' + p.id + '">Solicitar asignación</button></div>';
  }
  var asignarForm = (editable && window._asignarFor === p.id && (st === 'preparacion' || st === 'listo'))
    ? '<div class="row" style="margin-top:10px"><select id="asignarSelect" style="flex:1">' + analystOptionsHtml(p.tecnicoUid || (cloudUser && cloudUser.uid)) + '</select>' +
      '<button class="btn-dark" data-save-asignar="' + p.id + '">Asignar</button></div>' +
      (teamUsers.filter(function (u) { return u.uid !== (p.tecnicoUid || (cloudUser && cloudUser.uid)); }).length ? '' : '<div class="sub">No hay otros analistas todavía.</div>') : '';
  var reassignForm = (cloudRole === 'admin' && window._reassignFor === p.id)
    ? '<div class="row" style="margin-top:10px"><input id="reDe" placeholder="Era de..." value="' + esc(p.usuario.nombre || '') + '">' +
      '<input id="reA" placeholder="Se reasigna a...">' +
      '<button class="btn-dark" data-save-reassign="' + p.id + '">Guardar reasignación</button></div>' : '';
  var extraForm = (!locked && editable && window._extraFor === p.id)
    ? '<div class="row" style="margin-top:10px"><input id="extraText" placeholder="Punto extra para este equipo...">' +
      '<select id="extraGroup" style="max-width:130px"><option value="hardware">Hardware</option><option value="software">Software</option><option value="datos">Datos usuario</option></select>' +
      '<button class="btn-dark" data-save-extra="' + p.id + '">Agregar</button></div>' : '';
  var removedLine = (!locked && editable && p.removedItems && p.removedItems.length)
    ? '<div class="sub">Puntos quitados: ' + p.removedItems.length + ' <button class="btn-ghost btn-mini" data-restore-removed="' + p.id + '">Restaurar</button></div>' : '';
  // Panel de entrega con avance <100%: qué falta (porcentaje y casillas)
  // y dos salidas explícitas; al 100% no se muestra (entrega directa).
  var deliverPanel = (window._deliverConfirmFor === p.id && st === 'listo' && pct < 100)
    ? '<div class="sub" style="margin-top:10px"><b>⚠️ Este equipo no está al 100% (avance ' + pct + '%) — faltan ' + pendingRequired(p).length + ' puntos:</b></div>' +
      pendingRequired(p).map(function (it) { return '<div class="sub">• ' + esc(it.text) + '</div>'; }).join('') +
      '<div class="actions"><button class="btn-green" data-deliver-reopen="' + p.id + '">Reabrir para completar</button>' +
      '<button class="btn-dark" data-deliver-confirm="' + p.id + '">Entregar así</button></div>' : '';

  return '<div class="card">' +
    '<h2>' + esc(p.equipo.marca || 'Equipo') + ' ' + esc(p.equipo.modelo || '') + '</h2>' +
    '<div class="sub">' + esc(p.equipo.tipo) + ' · Serie: ' + esc(p.equipo.serie || '—') + ' · Inv: ' + esc(p.equipo.inventario || '—') + (p.equipo.hostname ? ' · Host: ' + esc(p.equipo.hostname) : '') + '</div>' +
    (hwLine ? '<div class="sub">' + esc(hwLine) + '</div>' : '') +
    (adLine ? '<div class="sub">' + esc(adLine) + '</div>' : '') +
    (redesCard ? '<div class="sub">' + esc(redesCard) + '</div>' : '') +
    (p.equipo.fotoSerie ? '<img class="foto-serie" src="' + p.equipo.fotoSerie + '" alt="Foto del número de serie" title="Toca para ampliar">' : '') +
    '<div class="sub">Usuario: <b>' + esc(p.usuario.nombre || '—') + '</b>' +
    (p.usuario.area ? ' · ' + esc(p.usuario.area) : '') +
    (p.usuario.correo ? '<br>' + esc(p.usuario.correo) : '') +
    (p.tecnico ? '<br>Analista: ' + esc(p.tecnico) : '') + '</div>' +
    '<span class="badge ' + stateClass + '">' + stateLabel + '</span>' +
    '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
    '<div class="pct">' + pct + '% completado</div>' + deliveredLine + noListoLine + pendientesLine + borradorLine + reassignLine + asignLine + detNote +
    groupsHtml + removedLine + deliverPanel + extraForm + reassignForm + solicitudHtml + asignarForm +
    (aiAnswers[p.id] ? '<div class="ai-answer">🤖 ' + esc(aiAnswers[p.id]) + '</div>' : '') +
    '<div class="actions">' + actions + '</div>' +
    '</div>';
}

function renderTemplate() {
  var box = document.getElementById('tplList');
  box.innerHTML = state.template.map(function (t) {
    return '<div class="tpl-item"><span class="tag">' + GROUPS[t.group] + '</span><span>' + esc(t.text) + (t.reassignOnly ? ' <i>(solo reasignación)</i>' : '') + '</span>' +
      '<button class="x" data-del-tpl="' + t.id + '">×</button></div>';
  }).join('');
}

document.getElementById('search').addEventListener('input', function (e) { searchText = e.target.value; render(); });
function setFilter(f) {
  filterStatus = f;
  todosPage = 0;
  window._expandedId = null;
  document.querySelectorAll('#chips .chip').forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-f') === f); });
}

document.getElementById('adminUserFilter').addEventListener('change', function (e) {
  adminViewUid = e.target.value || 'todos';
  todosPage = 0;
  window._expandedId = null;
  render();
});
// Interruptor 'Ver equipos de otros analistas' (238b): revela u oculta
// la sección de ajenos en todos los filtros de Por preparar. Se recuerda
// por teléfono (localStorage); el admin no lo ve (usa su selector).
document.getElementById('btnVerOtros').addEventListener('click', function () {
  showOthers = !showOthers;
  try { localStorage.setItem(SHOW_OTHERS_KEY, showOthers ? '1' : '0'); } catch (e) { /* sin persistencia */ }
  render();
});
document.getElementById('chips').addEventListener('click', function (e) {
  var b = e.target.closest('[data-f]');
  if (!b) return;
  setFilter(b.getAttribute('data-f'));
  render();
});

// El boton Guardar solo se habilita cuando ya hay datos del equipo.
function formReady() {
  var v = function (id) { return document.getElementById(id).value.trim(); };
  return !!(v('fModelo') || v('fSerie') || v('fUser'));
}
function updateSaveBtn() {
  var ok = formReady();
  document.getElementById('btnAdd').disabled = !ok;
  document.getElementById('saveHint').textContent = ok
    ? 'Datos listos: toca Guardar equipo para crear su checklist.'
    : 'Completa al menos el modelo, el número de serie o el nombre del usuario para guardar.';
}
['fModelo', 'fSerie', 'fUser'].forEach(function (id) {
  document.getElementById(id).addEventListener('input', updateSaveBtn);
});
updateSaveBtn();

// Foto del numero de serie: camara o galeria, reducida a max 1024 px para no llenar el telefono.
window._fotoSerie = null;
// Reduce una foto (data URL) a max px y JPEG con la calidad dada.
function reducePhoto(dataUrl, max, quality, done) {
  var img = new Image();
  img.onload = function () {
    var w = img.width, h = img.height;
    if (w > max || h > max) {
      var k = Math.min(max / w, max / h);
      w = Math.round(w * k); h = Math.round(h * k);
    }
    var cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    cv.getContext('2d').drawImage(img, 0, 0, w, h);
    done(cv.toDataURL('image/jpeg', quality));
  };
  img.src = dataUrl;
}
function setFotoSerie(dataUrl) {
  window._fotoSerie = dataUrl;
  document.getElementById('fotoSeriePreview').innerHTML =
    '<img src="' + window._fotoSerie + '" alt="Foto del número de serie">' +
    '<button type="button" class="btn-ghost" id="btnQuitarFoto" style="margin-top:6px">Quitar foto</button>';
  document.getElementById('btnQuitarFoto').addEventListener('click', function () {
    window._fotoSerie = null;
    document.getElementById('fotoSeriePreview').innerHTML = '';
    document.getElementById('fFotoSerie').value = '';
  });
}
// Abre el menú nativo (Tomar foto / Elegir de la galería); si el plugin de
// cámara no está, usa el selector de archivos del sistema.
function pickPhoto(max, quality, onDone) {
  var Cam = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Camera;
  if (Cam && Cam.getPhoto) {
    Cam.getPhoto({ quality: 90, allowEditing: false, resultType: 'dataUrl', source: 'PROMPT' }).then(function (photo) {
      if (photo && photo.dataUrl) reducePhoto(photo.dataUrl, max, quality, onDone);
    }).catch(function () { /* el usuario canceló: no se hace nada */ });
    return true;
  }
  return false;
}
document.getElementById('btnFotoSerie').addEventListener('click', function () {
  if (!pickPhoto(1024, 0.82, setFotoSerie)) document.getElementById('fFotoSerie').click();
});
document.getElementById('fFotoSerie').addEventListener('change', function (e) {
  var file = e.target.files && e.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function (ev) { reducePhoto(ev.target.result, 1024, 0.82, setFotoSerie); };
  reader.readAsDataURL(file);
});

// Foto de daños de renta: camara o galeria, reducida a max 800 px.
window._fotoDanos = null;
function setFotoDanos(dataUrl) {
  window._fotoDanos = dataUrl;
  document.getElementById('fotoDanosPreview').innerHTML =
    '<img src="' + window._fotoDanos + '" alt="Foto de daños">' +
    '<button type="button" class="btn-ghost" id="btnQuitarFotoDanos" style="margin-top:6px">Quitar foto</button>';
  document.getElementById('btnQuitarFotoDanos').addEventListener('click', function () {
    window._fotoDanos = null;
    document.getElementById('fotoDanosPreview').innerHTML = '';
    document.getElementById('fFotoDanos').value = '';
  });
}
document.getElementById('btnFotoDanos').addEventListener('click', function () {
  if (!pickPhoto(800, 0.75, setFotoDanos)) document.getElementById('fFotoDanos').click();
});
document.getElementById('fFotoDanos').addEventListener('change', function (e) {
  var file = e.target.files && e.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function (ev) { reducePhoto(ev.target.result, 800, 0.75, setFotoDanos); };
  reader.readAsDataURL(file);
});

// Lee el numero de serie del texto que devuelve el OCR.
function extractSerial(text) {
  var STOP = { SERIAL: 1, PRODUCT: 1, MODEL: 1, NUMBER: 1, WARRANTY: 1, CHINA: 1, RATED: 1, MADE: 1, PROBOOK: 1 };
  function clean(tok) { return String(tok || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function isSerial(tok) {
    return tok.length >= 6 && !STOP[tok] && /[A-Z]/.test(tok) && /[0-9]/.test(tok);
  }
  function best(tokens) {
    var good = tokens.map(clean).filter(isSerial);
    good.sort(function (a, b) { return b.length - a.length; });
    return good.length ? good[0] : null;
  }
  var lines = String(text || '').split(/\n/);
  for (var i = 0; i < lines.length; i++) {
    if (/serial|s\s*\/\s*n/i.test(lines[i])) {
      var hit = best(lines[i].match(/[A-Z0-9][A-Z0-9\-#]{5,}/gi) || []);
      if (hit) return hit;
    }
  }
  return best(String(text || '').match(/[A-Z0-9]{6,20}/gi) || []);
}

document.getElementById('btnEscanear').addEventListener('click', function () {
  var status = document.getElementById('ocrStatus');
  var btn = document.getElementById('btnEscanear');
  if (!window._fotoSerie) { status.textContent = 'Primero toma o elige la foto del número de serie.'; return; }
  if (typeof Tesseract === 'undefined') { status.textContent = 'El lector de texto no cargó, cierra y vuelve a abrir la app.'; return; }
  btn.disabled = true;
  status.textContent = 'Leyendo la foto...';
  Tesseract.recognize(window._fotoSerie, 'eng', {
    workerPath: 'ocr/worker.min.js',
    corePath: 'ocr/tesseract-core.wasm.js',
    langPath: 'ocr/lang',
    // aapt2 descomprime los .gz de assets al empaquetar: en el APK el
    // archivo queda como eng.traineddata (sin .gz), por eso gzip:false.
    gzip: false,
    cacheMethod: 'none',
    logger: function (m) {
      if (m.status === 'recognizing text' && typeof m.progress === 'number') {
        status.textContent = 'Leyendo la foto... ' + Math.round(m.progress * 100) + '%';
      }
    }
  }).then(function (result) {
    var serie = extractSerial(result.data.text || '');
    if (serie) {
      document.getElementById('fSerie').value = serie;
      updateSaveBtn();
      status.textContent = 'Leído: ' + serie + ' — revísalo y corrígelo si hace falta.';
    } else {
      status.textContent = 'No se pudo leer el número de serie, escríbelo a mano.';
    }
    btn.disabled = false;
  }).catch(function () {
    status.textContent = 'No se pudo leer la foto, intenta con otra foto con mejor luz.';
    btn.disabled = false;
  });
});

// Botones bonitos del menu: abren un panel y cierran el otro.
function togglePanel(id) {
  var show = document.getElementById(id);
  var wasHidden = show.hidden;
  ['newBox', 'tplBox', 'reBox', 'detBox', 'passBox', 'winUpdBox'].forEach(function (p) { if (p !== id) document.getElementById(p).hidden = true; });
  show.hidden = !wasHidden;
  if (!show.hidden) show.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
document.getElementById('btnShowNew').addEventListener('click', function () { window._detectedChecks = null; window._detectedDetalles = null; window._detectedVersiones = null; window._detectedHardware = null; window._completarBorradorId = null; document.getElementById('btnAdd').textContent = '💾 Guardar equipo'; togglePanel('newBox'); });
document.getElementById('btnShowTpl').addEventListener('click', function () { togglePanel('tplBox'); });
function fillReEquipo() {
  var sel = document.getElementById('fReEquipo');
  var opts = visiblePreps().slice().sort(function (a, b) { return b.createdAt - a.createdAt; }).map(function (p) {
    return '<option value="' + p.id + '">' + esc((p.equipo.marca || 'Equipo') + ' ' + (p.equipo.modelo || '')) + ' · Serie: ' + esc(p.equipo.serie || '—') + ' · ' + esc(p.usuario.nombre || 'sin usuario') + '</option>';
  }).join('');
  sel.innerHTML = '<option value="">— Elige el equipo —</option>' + opts + '<option value="__nuevo__">Otro equipo (escribir datos)</option>';
  document.getElementById('reEquipoNuevo').hidden = true;
  document.getElementById('fReDe').value = '';
  document.getElementById('fReA').value = '';
}
document.getElementById('btnShowRe').addEventListener('click', function () { fillReEquipo(); togglePanel('reBox'); });
document.getElementById('btnShowDet').addEventListener('click', function () { renderDetectados(); togglePanel('detBox'); });
// Detección de escritorio (252): flujo compartido por #btnDetectar
// (Por preparar) y #btnMantDetectar (Mantenimientos). Recibe el botón
// pulsado y devuelve una promesa que resuelve true si la detección se
// reportó y false si no (sin Desktop, sin sesión, bloqueado o error).
function detectarEquipo(btn) {
  if (!window.Desktop || !window.Desktop.detect) { showToast('La detección solo funciona en la app de escritorio.'); return Promise.resolve(false); }
  if (!cloudUser) { showToast('Inicia sesión para reportar el equipo detectado.'); return Promise.resolve(false); }
  if (btn.disabled) return Promise.resolve(false); // ya detectando, o esta máquina ya tiene una detección pendiente
  var oldHtml = btn.innerHTML;
  detectingNow = true;
  refreshDetectarBtn();
  var p;
  try { p = Promise.resolve(window.Desktop.detect()); } catch (e) { detectingNow = false; btn.disabled = false; btn.innerHTML = oldHtml; refreshDetectarBtn(); showToast('No se pudo detectar el equipo.'); return Promise.resolve(false); }
  return p.then(function (info) {
    if (!window.Cloud || !window.Cloud.reportDetected) throw new Error('sin-nube');
    var data = Object.assign({}, info || {});
    data.detectadoPor = technicianName();
    return window.Cloud.reportDetected(data);
  }).then(function () { showToast('Equipo detectado, ya aparece en los teléfonos'); return true; }).catch(function (e) { showToast('No se pudo detectar el equipo.' + (e && e.message ? ' ' + e.message : '')); return false; }).then(function (ok) { detectingNow = false; btn.disabled = false; btn.innerHTML = oldHtml; refreshDetectarBtn(); return ok; });
}
document.getElementById('btnDetectar').addEventListener('click', function () { detectarEquipo(document.getElementById('btnDetectar')); });
// Contraseña del usuario sistemas (257): solo escritorio. Las
// contraseñas nunca se guardan (ni localStorage ni nube): solo viajan
// a window.Desktop para verificarlas o cambiarlas en esta PC, y los
// campos se limpian en cuanto termina la llamada.
function psLimpiar() {
  ['fPsActual', 'fPsNueva', 'fPsConfirm'].forEach(function (id) { var el = document.getElementById(id); if (el) el.value = ''; });
}
function psUsuario() { var v = (document.getElementById('fPsUser').value || '').trim(); return v || 'sistemas'; }
function psValidarNueva() {
  var nueva = document.getElementById('fPsNueva').value;
  var conf = document.getElementById('fPsConfirm').value;
  if (!nueva) { showToast('Escribe la contraseña nueva.'); return null; }
  if (nueva !== conf) { showToast('La contraseña nueva y su confirmación no coinciden.'); return null; }
  return nueva;
}
document.getElementById('btnPassSistemas').addEventListener('click', function () { togglePanel('passBox'); });
document.getElementById('btnPsVerificar').addEventListener('click', function () {
  if (!window.Desktop || typeof window.Desktop.verificarPasswordSistemas !== 'function') { showToast('La verificación solo funciona en la app de escritorio.'); return; }
  var actual = document.getElementById('fPsActual').value;
  if (!actual) { showToast('Escribe la contraseña actual.'); return; }
  var btn = document.getElementById('btnPsVerificar');
  btn.disabled = true;
  Promise.resolve(window.Desktop.verificarPasswordSistemas(psUsuario(), actual)).then(function (r) {
    psLimpiar();
    if (r && r.ok) showToast('Contraseña actual correcta ✓');
    else showToast((r && r.error) || 'Contraseña actual incorrecta.');
  }).catch(function () { psLimpiar(); showToast('No se pudo verificar la contraseña.'); }).then(function () { btn.disabled = false; });
});
document.getElementById('btnPsCambiar').addEventListener('click', function () {
  if (!window.Desktop || typeof window.Desktop.cambiarPasswordSistemas !== 'function') { showToast('El cambio de contraseña solo funciona en la app de escritorio.'); return; }
  var actual = document.getElementById('fPsActual').value;
  if (!actual) { showToast('Escribe la contraseña actual.'); return; }
  var nueva = psValidarNueva();
  if (nueva === null) return;
  var btn = document.getElementById('btnPsCambiar');
  btn.disabled = true;
  Promise.resolve(window.Desktop.cambiarPasswordSistemas(psUsuario(), actual, nueva)).then(function (r) {
    psLimpiar();
    if (r && r.ok) showToast('Contraseña cambiada ✓');
    else showToast((r && r.error) || 'No se pudo cambiar la contraseña.');
  }).catch(function () { psLimpiar(); showToast('No se pudo cambiar la contraseña.'); }).then(function () { btn.disabled = false; });
});
// Actualizaciones de Windows (258): solo escritorio. Busca las pendientes
// con la API de Windows Update y, si el usuario lo pide, las instala (pide
// permiso de administrador). Nunca reinicia sola: si Windows pide
// reinicio, solo lo avisa. Nada de esto se guarda ni se manda a la nube.
var wuPendientes = [];
var wuOcupado = false;
function wuEstado(txt) { var el = document.getElementById('wuEstado'); if (el) el.textContent = txt || ''; }
function wuRefrescarBotones() {
  var b = document.getElementById('btnWuBuscar');
  var i = document.getElementById('btnWuInstalar');
  if (b) b.disabled = wuOcupado;
  if (i) i.disabled = wuOcupado || wuPendientes.length === 0;
}
function wuRenderLista() {
  var r = document.getElementById('wuResumen');
  var l = document.getElementById('wuLista');
  if (wuPendientes.length === 0) {
    if (r) r.textContent = 'Sin actualizaciones pendientes ✓';
    if (l) l.innerHTML = '';
  } else {
    if (r) r.textContent = 'Actualizaciones pendientes: ' + wuPendientes.length;
    if (l) l.innerHTML = wuPendientes.slice(0, 10).map(function (u) {
      return '<div>• ' + esc((u.kb ? u.kb + ' — ' : '') + (u.titulo || '')) + '</div>';
    }).join('') + (wuPendientes.length > 10 ? '<div>… y ' + (wuPendientes.length - 10) + ' más</div>' : '');
  }
  wuRefrescarBotones();
}
document.getElementById('btnWinUpd').addEventListener('click', function () { togglePanel('winUpdBox'); });
document.getElementById('btnWuBuscar').addEventListener('click', function () {
  if (!window.Desktop || typeof window.Desktop.buscarActualizaciones !== 'function') { showToast('La búsqueda solo funciona en la app de escritorio.'); return; }
  if (wuOcupado) return;
  wuOcupado = true; wuRefrescarBotones();
  wuEstado('Buscando actualizaciones… puede tardar varios minutos.');
  Promise.resolve(window.Desktop.buscarActualizaciones()).then(function (r) {
    wuOcupado = false;
    if (!r || !r.ok) { wuEstado(''); showToast((r && r.error) || 'Windows Update no respondió.'); wuRefrescarBotones(); return; }
    wuPendientes = (r.pendientes || []);
    var u = document.getElementById('wuUltima');
    if (u) u.textContent = 'Última actualización instalada: ' + (r.ultimaInstalada || '—');
    var b = document.getElementById('wuUltimaBusqueda');
    if (b) b.textContent = 'Última búsqueda: ' + (r.ultimaBusqueda || '—');
    wuEstado('');
    wuRenderLista();
    showToast(wuPendientes.length === 0 ? 'Windows está actualizado ✓' : 'Se encontraron ' + wuPendientes.length + ' actualizaciones pendientes.');
  }).catch(function () { wuOcupado = false; wuEstado(''); showToast('Windows Update no respondió.'); wuRefrescarBotones(); });
});
document.getElementById('btnWuInstalar').addEventListener('click', function () {
  if (!window.Desktop || typeof window.Desktop.instalarActualizaciones !== 'function') { showToast('La instalación solo funciona en la app de escritorio.'); return; }
  if (wuOcupado) return;
  if (wuPendientes.length === 0) { showToast('No hay actualizaciones pendientes para instalar.'); return; }
  wuOcupado = true; wuRefrescarBotones();
  wuEstado('Instalando actualizaciones… puede tardar mucho; no cierres la app.');
  Promise.resolve(window.Desktop.instalarActualizaciones()).then(function (r) {
    wuOcupado = false;
    if (!r || !r.ok) { wuEstado(''); showToast((r && r.error) || 'No se pudieron instalar las actualizaciones.'); wuRefrescarBotones(); return; }
    wuPendientes = [];
    var res = document.getElementById('wuResumen');
    if (res) res.textContent = 'Instalación terminada. Vuelve a buscar para ver si queda algo pendiente.';
    var li = document.getElementById('wuLista');
    if (li) li.innerHTML = '';
    wuRefrescarBotones();
    if ((r.instaladas || 0) === 0 && (r.fallidas || 0) === 0) { wuEstado(''); showToast('No había actualizaciones pendientes para instalar.'); return; }
    var msg = 'Actualizaciones instaladas: ' + (r.instaladas || 0);
    if (r.fallidas) msg += ' · fallaron: ' + r.fallidas;
    if (r.reinicioRequerido) msg += '. ⚠️ Windows pide reiniciar: la app no reinicia sola, reinicia cuando tú quieras.';
    wuEstado(r.reinicioRequerido ? '⚠️ Windows pide reiniciar para terminar. La app no reinicia sola.' : '');
    showToast(msg);
  }).catch(function () { wuOcupado = false; wuEstado(''); showToast('No se pudieron instalar las actualizaciones.'); wuRefrescarBotones(); });
});

// Solucionar problemas (275): chat de ayuda para la PC. El usuario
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
// revisiones en vivo: el chat guía con pasos manuales.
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
      (Array.isArray(datos.inicio) ? datos.inicio : []).filter(function (x) { return x && x.habilitado !== false; }).slice(0, 5).forEach(function (x) { add('desactivarInicio', x.nombre, x.nombre); });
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
var solEstado = { area: null, paso: 'inicio', programa: '', conexion: '', impresora: '', esperando: null, ultimoDiag: null, intentados: [], iaPendiente: null, vivo: [], bucleVivo: false };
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
// IA (misma askAI de la app: Ollama en servidor si el admin lo eligió,
// si no Gemini primero y DeepSeek de respaldo):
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
  if (!aiDisponible() || aiBusy) return null;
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
  solEstado = { area: null, paso: 'inicio', programa: '', conexion: '', impresora: '', esperando: null, ultimoDiag: null, intentados: [], iaPendiente: null, vivo: [], bucleVivo: false };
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
  if (solEsRefrescar(texto) && solEstado.ultimoDiag) { solRefrescar(); return; }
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
    // (276) Revisión en vivo: si lo que se encontró sugiere mirar más
    // (CPU alta, cola parada, proceso atorado…), la IA o el decisor por
    // reglas siguen revisando en vivo con valores actuales.
    if (solEsRevisionEnVivo() && solSiguienteRevisionVivo(area, datos, solEstado.vivo || [])) {
      solBucleEnVivo('auto');
    }
  } catch (e) {
    solBot('No se pudo completar la revisión. ' + solGuiaTelefono(area));
    solEstado.paso = 'resultados';
  }
}
// (276) Revisión en vivo: lista fija de consultas de SOLO LECTURA.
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
  if (!aiDisponible() || aiBusy) return null;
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
  if (solEstado.vivo && solEstado.vivo.length) txt += 'Revisiones en vivo: ' + solEstado.vivo.map(function (l) { return l.texto; }).join(' ') + '\n';
  txt += 'Versión 2.5.49';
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
  if (sug === 'remoto') { solBot('Te llevo a «Ver pantalla remota»: ahí la PC comparte su pantalla y tú la ves en vivo (solo ver, sin controlar).'); showVista('remoto'); return; }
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
  solEstado = { area: null, paso: 'inicio', programa: '', conexion: '', impresora: '', esperando: null, ultimoDiag: null, intentados: [], iaPendiente: null, vivo: [], bucleVivo: false };
  solAbrir();
});
document.getElementById('btnSolRefrescar').addEventListener('click', function () { solRefrescar(); });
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
document.getElementById('btnLimpiarInicio').addEventListener('click', function () { limpiarMenuInicioUI(); });
document.getElementById('detList').addEventListener('click', function (e) {
  var t = e.target;
  var estBtn = t.closest('[data-det-estado]');
  if (estBtn) { cloudSetDetectadoEstado(estBtn.getAttribute('data-det-estado'), estBtn.getAttribute('data-estado')); return; }
  var adk = t.closest('[data-det-anydesk]');
  if (adk) {
    var dd = detectados.find(function (x) { return String(x.anydeskId) === String(adk.getAttribute('data-det-anydesk')); });
    conectarAnydesk(adk.getAttribute('data-det-anydesk'), { hostname: dd ? dd.hostname : '', equipoId: dd ? dd.id : '' });
    return;
  }
  var use = t.closest('[data-det-use]');
  var del = t.closest('[data-det-del]');
  var sav = t.closest('[data-det-save]');
  var wa = t.closest('[data-det-wa]');
  var mail = t.closest('[data-det-mail]');
  if (!use && !del && !sav && !wa && !mail) return;
  var el = use || del || sav || wa || mail;
  var id = el.getAttribute(use ? 'data-det-use' : del ? 'data-det-del' : sav ? 'data-det-save' : wa ? 'data-det-wa' : 'data-det-mail');
  // (259) Compartir características: no marca el equipo como usado ni
  // guarda nada; solo abre WhatsApp o el correo con el texto.
  if (wa || mail) {
    var dd = detectados.find(function (x) { return String(x.id) === String(id); });
    if (!dd) return;
    if (wa) shareText(detShareText(dd, true)); else detShareMail(dd);
    return;
  }
  // Guardar para después (238b): crea el borrador en En preparación y
  // marca la detección como usada (sale del panel, igual que 'Usar este
  // equipo'). Si el borrador se elimina después, no vuelve al panel:
  // la detección sigue usada.
  if (sav) {
    var dd = detectados.find(function (x) { return String(x.id) === String(id); });
    if (!dd) return;
    var draft = prepFromDetectado(dd);
    state.preparations.push(draft);
    dd.usado = true;
    cloudMarkDetectadoUsado(dd.id);
    cloudUpsertPrep(draft);
    save();
    document.getElementById('detBox').hidden = true;
    setFilter('preparacion');
    render();
    return;
  }
  if (use) {
    var d = detectados.find(function (x) { return String(x.id) === String(id); });
    if (!d) return;
    // Borrador latente (251): si antes se abrió 'Completar datos' y se
    // cerró sin guardar, _completarBorradorId seguía puesto y Guardar
    // actualizaría ese borrador viejo en vez de crear un equipo nuevo.
    // Se limpia aquí igual que en btnShowNew, antes de rellenar el form.
    window._completarBorradorId = null; document.getElementById('btnAdd').textContent = '💾 Guardar equipo';
    document.getElementById('fTipo').value = d.tipo || 'Desktop';
    document.getElementById('fMarca').value = d.marca || '';
    document.getElementById('fModelo').value = d.modelo || '';
    document.getElementById('fSerie').value = d.serie || '';
    document.getElementById('fHostname').value = d.hostname || '';
    window._detectedChecks = d.checks || {};
    window._detectedDetalles = d.detalles || {};
    window._detectedVersiones = d.versiones || {};
    window._detectedHardware = { cpu: d.cpu || '', ramGB: (d.ramGB == null ? '' : d.ramGB), discoGB: (d.discoGB == null ? '' : d.discoGB), discoTipo: d.discoTipo || '', ip: d.ip || '', ipTipo: d.ipTipo || '', anydeskId: d.anydeskId || '', anydeskAlias: d.anydeskAlias || '', redes: Array.isArray(d.redes) ? d.redes : [] };
    cloudMarkDetectadoUsado(d.id);
    document.getElementById('detBox').hidden = true;
    document.getElementById('newBox').hidden = false;
    updateSaveBtn();
    return;
  }
  if (del) {
    // Confirmación inline (251): el modal es asíncrono; solo con Sí se
    // descarta el equipo detectado.
    showConfirm('¿Descartar este equipo detectado?').then(function (ok) { if (!ok) return; cloudDeleteDetectado(id); });
  }
});
document.getElementById('fReEquipo').addEventListener('change', function () {
  var id = this.value;
  document.getElementById('reEquipoNuevo').hidden = id !== '__nuevo__';
  var p = state.preparations.find(function (x) { return x.id === id; });
  document.getElementById('fReDe').value = p ? (p.usuario.nombre || '') : '';
});
document.getElementById('btnReGuardar').addEventListener('click', function () {
  var id = document.getElementById('fReEquipo').value;
  var a = document.getElementById('fReA').value.trim();
  var de = document.getElementById('fReDe').value.trim();
  if (!id) { showToast('Elige el equipo a reasignar.'); return; }
  if (!a) { showToast('Pon a quién se reasigna el equipo.'); return; }
  if (id === '__nuevo__') {
    var v = function (x) { return document.getElementById(x).value.trim(); };
    var prep = {
      id: uid(), createdAt: Date.now(), deliveredAt: null, readyAt: null, checks: {}, extraItems: [], naItems: {}, removedItems: [],
      reasignaciones: [{ de: de, a: a, fecha: Date.now(), analista: technicianName() }],
      equipo: { tipo: v('fReTipo'), marca: v('fReMarca'), modelo: v('fReModelo'), serie: v('fReSerie'), inventario: v('fReInv'), hostname: v('fReHostname'), fotoSerie: null },
      usuario: { nombre: a, area: '', correo: '' },
      tecnico: technicianName(),
      tecnicoUid: tecnicoUidFor(technicianName())
    };
    if (!prep.equipo.modelo && !prep.equipo.serie && !prep.usuario.nombre) { showToast('Pon al menos el modelo, la serie o el nombre del usuario.'); return; }
    state.preparations.push(prep);
  } else {
    var prep = state.preparations.find(function (x) { return x.id === id; });
    if (!prep) { showToast('Ese equipo ya no está en la lista.'); return; }
    doReassign(prep, de, a);
  }
  cloudUpsertPrep(prep);
  save();
  ['fReDe', 'fReA', 'fReMarca', 'fReModelo', 'fReSerie', 'fReInv'].forEach(function (x) { document.getElementById(x).value = ''; });
  document.getElementById('reBox').hidden = true;
  setFilter('preparacion');
  render();
});

// Compartir en grupo: los equipos que se ven en la lista.
document.getElementById('btnXlsxAll').addEventListener('click', function () { shareXlsx(currentList(), 'equipos-checklist.xlsx'); });
document.getElementById('btnWaAll').addEventListener('click', function () { shareWhatsApp(currentList()); });
document.getElementById('btnMailAll').addEventListener('click', function () { shareMail(currentList(), 'equipos-checklist.xlsx'); });

document.getElementById('btnAdd').addEventListener('click', function () {
  var v = function (id) { return document.getElementById(id).value.trim(); };
  // Completar borrador (238b): si se abrió el formulario con
  // 'Completar datos', Guardar actualiza ESE equipo (sin crear otro) y
  // quita la marca de borrador. Los checks no se tocan: se conservan los
  // detectados y los marcados a mano en la tarjeta. Si el borrador ya no
  // existe (o ya no es borrador), se sigue como equipo nuevo.
  var completarId = window._completarBorradorId || null;
  if (completarId) {
    var ex = state.preparations.find(function (x) { return x.id === completarId; });
    window._completarBorradorId = null;
    document.getElementById('btnAdd').textContent = '💾 Guardar equipo';
    if (ex && ex.borrador && canEditPrep(ex)) {
      if (!v('fModelo') && !v('fSerie') && !v('fUser')) { showToast('Pon al menos el modelo, la serie o el nombre del usuario.'); return; }
      ex.equipo.tipo = v('fTipo'); ex.equipo.marca = v('fMarca'); ex.equipo.modelo = v('fModelo'); ex.equipo.serie = v('fSerie'); ex.equipo.inventario = v('fInv'); ex.equipo.hostname = v('fHostname');
      if (window._fotoSerie) ex.equipo.fotoSerie = window._fotoSerie;
      ex.usuario.nombre = v('fUser'); ex.usuario.area = v('fArea'); ex.usuario.correo = v('fCorreo');
      ex.tecnico = v('fTec') || technicianName(); ex.tecnicoUid = tecnicoUidFor(v('fTec') || technicianName());
      delete ex.borrador;
      window._detectedChecks = null; window._detectedDetalles = null; window._detectedVersiones = null; window._detectedHardware = null;
      cloudUpsertPrep(ex);
      save();
      ['fMarca', 'fModelo', 'fSerie', 'fInv', 'fHostname', 'fTec', 'fUser', 'fArea', 'fCorreo'].forEach(function (id) { document.getElementById(id).value = ''; });
      prefillTecnico();
      window._fotoSerie = null;
      document.getElementById('fotoSeriePreview').innerHTML = '';
      document.getElementById('fFotoSerie').value = '';
      updateSaveBtn();
      document.getElementById('newBox').hidden = true;
      setFilter('preparacion');
      render();
      return;
    }
    // Si no se pudo completar, se sigue abajo como equipo nuevo con lo
    // que haya en el formulario (el borrador, si existe, queda intacto).
  }
  var det = filterDetectedChecks(window._detectedChecks || {});
  var detHw = window._detectedHardware || {};
  var detVer = window._detectedVersiones || {};
  var prep = {
    id: uid(), createdAt: Date.now(), deliveredAt: null, readyAt: null, checks: det.checks, autoDetectado: det.ids, extraItems: [], reasignaciones: [], naItems: {}, removedItems: [],
    versiones: { so: (typeof detVer.so === 'string' ? detVer.so : ''), antivirus: (typeof detVer.antivirus === 'string' ? detVer.antivirus : ''), esetAgent: (typeof detVer.esetAgent === 'string' ? detVer.esetAgent : ''), chrome: (typeof detVer.chrome === 'string' ? detVer.chrome : '') },
    equipo: { tipo: v('fTipo'), marca: v('fMarca'), modelo: v('fModelo'), serie: v('fSerie'), inventario: v('fInv'), hostname: v('fHostname'), cpu: detHw.cpu || '', ramGB: (detHw.ramGB == null ? '' : detHw.ramGB), discoGB: (detHw.discoGB == null ? '' : detHw.discoGB), discoTipo: detHw.discoTipo || '', ip: detHw.ip || '', ipTipo: detHw.ipTipo || '', anydeskId: detHw.anydeskId || '', anydeskAlias: detHw.anydeskAlias || '', redes: Array.isArray(detHw.redes) ? detHw.redes : [], fotoSerie: window._fotoSerie || null },
    usuario: { nombre: v('fUser'), area: v('fArea'), correo: v('fCorreo') },
    tecnico: v('fTec') || technicianName(),
    tecnicoUid: tecnicoUidFor(v('fTec') || technicianName())
  };
  if (!prep.equipo.modelo && !prep.equipo.serie && !prep.usuario.nombre) {
    showToast('Pon al menos el modelo, la serie o el nombre del usuario.');
    return;
  }
  state.preparations.push(prep);
  window._detectedChecks = null;
  window._detectedDetalles = null;
  window._detectedVersiones = null;
  window._detectedHardware = null;
  cloudUpsertPrep(prep);
  save();
  ['fMarca', 'fModelo', 'fSerie', 'fInv', 'fHostname', 'fTec', 'fUser', 'fArea', 'fCorreo'].forEach(function (id) { document.getElementById(id).value = ''; });
  prefillTecnico();
  window._fotoSerie = null;
  document.getElementById('fotoSeriePreview').innerHTML = '';
  document.getElementById('fFotoSerie').value = '';
  updateSaveBtn();
  document.getElementById('newBox').hidden = true;
  setFilter('preparacion');
  render();
});

function doReassign(prep, de, a) {
  if (!prep.reasignaciones) prep.reasignaciones = [];
  prep.reasignaciones.push({ de: de || prep.usuario.nombre || '', a: a, fecha: Date.now(), analista: technicianName() });
  prep.usuario.nombre = a; prep.usuario.area = ''; prep.usuario.correo = '';
  prep.deliveredAt = null; prep.readyAt = null;
}
document.getElementById('list').addEventListener('click', function (e) {
  var t = e.target;
  if (t.classList && t.classList.contains('foto-serie')) { t.classList.toggle('big'); return; }
  var q = function (attr) { var el = t.closest('[' + attr + ']'); return el ? el.getAttribute(attr) : null; };
  var prepId = q('data-prep') || q('data-deliver') || q('data-ready') || q('data-unready') || q('data-reopen') || q('data-add-extra') || q('data-del-prep') || q('data-save-extra') || q('data-pdf') || q('data-xlsx') || q('data-wa') || q('data-mail') || q('data-reassign') || q('data-save-reassign') || q('data-expand') || q('data-collapse') || q('data-choice') || q('data-ai-falta') || q('data-ai-wa') || q('data-na') || q('data-remove-item') || q('data-restore-removed') || q('data-share-avance') || q('data-mail-avance') || q('data-nolisto') || q('data-deliver-reopen') || q('data-deliver-confirm') || q('data-asignar') || q('data-save-asignar') || q('data-solicitar-asignacion') || q('data-cancel-solicitud') || q('data-aprobar-solicitud') || q('data-rechazar-solicitud') || q('data-completar') || q('data-guardar-avance') || q('data-anydesk');
  var prep = state.preparations.find(function (p) { return p.id === prepId; });

  if (t.hasAttribute('data-todos-next') || t.hasAttribute('data-todos-prev')) {
    var nEnt = currentList().filter(function (p) { return statusOf(p) === 'entregado'; }).length;
    var totalPg = Math.max(1, Math.ceil(nEnt / 5));
    todosPage += t.hasAttribute('data-todos-next') ? 1 : -1;
    if (todosPage < 0) todosPage = 0;
    if (todosPage > totalPg - 1) todosPage = totalPg - 1;
    render(); return;
  }
  if (t.hasAttribute('data-expand') && prep) { window._expandedId = prep.id; render(); return; }
  if (t.hasAttribute('data-collapse') && prep) { window._expandedId = null; render(); return; }
  // Guarda defensiva (251): un equipo ajeno es solo lectura para un
  // usuario normal. Solo WhatsApp y correo pasan; el resto se ignora con
  // un aviso breve. La tarjeta ya oculta esos botones; esto cubre
  // llamadas directas al handler.
  if (prep && !canEditPrep(prep)) {
    var EDIT_ATTRS = ['data-choice', 'data-pdf', 'data-xlsx', 'data-ai-falta', 'data-ai-wa', 'data-reassign', 'data-save-reassign', 'data-na', 'data-remove-item', 'data-restore-removed', 'data-share-avance', 'data-mail-avance', 'data-nolisto', 'data-deliver-reopen', 'data-deliver-confirm', 'data-deliver', 'data-ready', 'data-unready', 'data-reopen', 'data-del-prep', 'data-add-extra', 'data-save-extra', 'data-del-extra', 'data-asignar', 'data-save-asignar', 'data-completar', 'data-guardar-avance'];
    var blocked = EDIT_ATTRS.some(function (a) { return t.hasAttribute(a); });
    if (blocked) { showToast('Este equipo es de otro analista: solo puedes compartirlo por WhatsApp o correo.'); return; }
  }
  // Completar datos de un borrador (238b): abre Nuevo equipo prellenado
  // con los datos detectados; Guardar (btnAdd) actualiza ese mismo equipo
  // y quita la marca. Solo borradores: un equipo completo no tiene este
  // botón y aquí se ignora (no hay edición general, como hasta ahora).
  if (t.hasAttribute('data-completar') && prep) {
    if (!canEditPrep(prep)) { showToast('Este equipo es de otro analista: solo puedes compartirlo por WhatsApp o correo.'); return; }
    if (!prep.borrador) return;
    document.getElementById('fTipo').value = prep.equipo.tipo || 'Laptop';
    document.getElementById('fMarca').value = prep.equipo.marca || '';
    document.getElementById('fModelo').value = prep.equipo.modelo || '';
    document.getElementById('fSerie').value = prep.equipo.serie || '';
    document.getElementById('fInv').value = prep.equipo.inventario || '';
    document.getElementById('fHostname').value = prep.equipo.hostname || '';
    document.getElementById('fTec').value = prep.tecnico || '';
    document.getElementById('fUser').value = prep.usuario.nombre || '';
    document.getElementById('fArea').value = prep.usuario.area || '';
    document.getElementById('fCorreo').value = prep.usuario.correo || '';
    window._detectedChecks = null; window._detectedDetalles = null; window._detectedVersiones = null; window._detectedHardware = null;
    window._completarBorradorId = prep.id;
    document.getElementById('btnAdd').textContent = '💾 Guardar datos completos';
    document.getElementById('detBox').hidden = true;
    document.getElementById('newBox').hidden = false;
    updateSaveBtn();
    return;
  }
  if (t.hasAttribute('data-choice') && prep) {
    var cid = t.getAttribute('data-choice');
    var cval = t.getAttribute('data-value');
    prep.checks[cid] = (prep.checks[cid] === cval) ? false : cval;
    clearNoListoIfDone(prep);
    cloudUpsertPrep(prep);
    save(); render(); return;
  }
  if (t.hasAttribute('data-anydesk') && prep) { conectarAnydesk(prep.equipo.anydeskId, { hostname: prep.equipo.hostname, equipoId: prep.id }); return; }
  if (t.hasAttribute('data-pdf') && prep) { sharePdf(prep); return; }
  if (t.hasAttribute('data-xlsx') && prep) { shareXlsx([prep], 'equipo-' + (cleanName(prep.equipo.marca) || 'equipo') + '-' + (cleanName(prep.equipo.modelo) || '') + '.xlsx'); return; }
  if (t.hasAttribute('data-wa') && prep) { shareWhatsApp([prep]); return; }
  if (t.hasAttribute('data-ai-falta') && prep) {
    if (aiBusy) return;
    if (!aiKey) { showToast(aiErrorText({ message: 'no-key' })); return; }
    aiBusy = true;
    aiAnswers[prep.id] = 'Pensando...';
    render();
    askAI(faltaPrompt(prep)).then(function (txt) { aiAnswers[prep.id] = txt || 'La IA no devolvió respuesta.'; render(); }).catch(function (e) { aiAnswers[prep.id] = aiErrorText(e); render(); }).then(function () { aiBusy = false; });
    return;
  }
  if (t.hasAttribute('data-ai-wa') && prep) {
    if (aiBusy) return;
    if (!aiKey) { showToast(aiErrorText({ message: 'no-key' })); return; }
    aiBusy = true;
    askAI(waSummaryPrompt(prep)).then(function (txt) { if (txt) shareText(txt); }).catch(function (e) { showToast(aiErrorText(e)); }).then(function () { aiBusy = false; });
    return;
  }
  if (t.hasAttribute('data-mail') && prep) { shareMail([prep], 'equipo-' + (cleanName(prep.equipo.marca) || 'equipo') + '-' + (cleanName(prep.equipo.modelo) || '') + '.xlsx'); return; }
  if (t.hasAttribute('data-reassign') && prep) { window._reassignFor = (window._reassignFor === prep.id ? null : prep.id); render(); return; }
  if (t.hasAttribute('data-save-reassign') && prep) {
    var reDe = document.getElementById('reDe').value.trim();
    var reA = document.getElementById('reA').value.trim();
    if (!reA) { showToast('Pon a quién se reasigna el equipo.'); return; }
    doReassign(prep, reDe, reA);
    window._reassignFor = null;
    cloudUpsertPrep(prep);
    save(); setFilter(statusOf(prep)); render(); return;
  }
  // Asignar a otro analista (251): abre el selector; al confirmar
  // transfiere la responsabilidad y registra el traspaso en asignaciones.
  if (t.hasAttribute('data-asignar') && prep) {
    if (!canEditPrep(prep)) { showToast('Solo el analista responsable o el administrador puede asignar este equipo.'); return; }
    window._asignarFor = (window._asignarFor === prep.id ? null : prep.id);
    render(); return;
  }
  if (t.hasAttribute('data-save-asignar') && prep) {
    if (!canEditPrep(prep)) { showToast('Solo el analista responsable o el administrador puede asignar este equipo.'); return; }
    var selAs = document.getElementById('asignarSelect');
    var newUid = selAs ? selAs.value : '';
    var newUser = null;
    teamUsers.forEach(function (u) { if (u.uid === newUid) newUser = u; });
    if (!newUser) { showToast('Elige a quién asignar el equipo.'); return; }
    doAssign(prep, newUid, newUser.nombre || newUser.email || '');
    window._asignarFor = null;
    cloudUpsertPrep(prep);
    save(); render(); return;
  }
  // Solicitar asignación (251): una sola solicitud pendiente por equipo,
  // guardada en el documento del equipo (sin colección nueva).
  if (t.hasAttribute('data-solicitar-asignacion') && prep) {
    if (canEditPrep(prep)) return; // propio: no hace falta pedirlo
    var cur = prep.solicitudAsignacion;
    if (cur && cur.estado === 'pendiente') return; // ya hay una: no se duplica
    prep.solicitudAsignacion = { deUid: cloudUser ? cloudUser.uid : '', deNombre: technicianName(), fecha: Date.now(), estado: 'pendiente' };
    cloudUpsertPrep(prep);
    save(); render(); return;
  }
  if (t.hasAttribute('data-cancel-solicitud') && prep) {
    var curC = prep.solicitudAsignacion;
    if (!curC || curC.estado !== 'pendiente') return;
    if (!cloudUser || curC.deUid !== cloudUser.uid) { showToast('Solo quien pidió la asignación puede cancelarla.'); return; }
    prep.solicitudAsignacion = null;
    cloudUpsertPrep(prep);
    save(); render(); return;
  }
  if (t.hasAttribute('data-aprobar-solicitud') && prep) {
    if (cloudRole !== 'admin') { showToast('Solo el administrador aprueba solicitudes.'); return; }
    var curA = prep.solicitudAsignacion;
    if (!curA || curA.estado !== 'pendiente') return;
    doAssign(prep, curA.deUid, curA.deNombre);
    cloudUpsertPrep(prep);
    save(); render(); return;
  }
  if (t.hasAttribute('data-rechazar-solicitud') && prep) {
    if (cloudRole !== 'admin') { showToast('Solo el administrador rechaza solicitudes.'); return; }
    if (!prep.solicitudAsignacion || prep.solicitudAsignacion.estado !== 'pendiente') return;
    prep.solicitudAsignacion = null;
    cloudUpsertPrep(prep);
    save(); render(); return;
  }
  // N/A por punto: alterna; si el avance llega a 100% se limpia 'No listo'.
  if (t.hasAttribute('data-na') && prep) {
    var naId = t.getAttribute('data-na');
    if (!prep.naItems) prep.naItems = {};
    if (prep.naItems[naId]) delete prep.naItems[naId]; else prep.naItems[naId] = true;
    clearNoListoIfDone(prep);
    cloudUpsertPrep(prep);
    save(); render(); return;
  }
  // Quitar punto: se oculta de la tarjeta (no cuenta en el avance).
  if (t.hasAttribute('data-remove-item') && prep) {
    var remId = t.getAttribute('data-remove-item');
    if (!prep.removedItems) prep.removedItems = [];
    if (prep.removedItems.indexOf(remId) === -1) prep.removedItems.push(remId);
    clearNoListoIfDone(prep);
    cloudUpsertPrep(prep);
    save(); render(); return;
  }
  if (t.hasAttribute('data-restore-removed') && prep) {
    prep.removedItems = [];
    cloudUpsertPrep(prep);
    save(); render(); return;
  }
  // Guardar avance (251): guardado explícito del checklist en revisión.
  // Guarda local (save) + nube (cloudUpsertPrep, si hay sesión) SIN cambiar
  // el estado ni duplicar el equipo, y confirma en el propio botón ('✓
  // Avance guardado', deshabilitado ~2 s, sin alert). No re-renderiza de
  // inmediato para que la confirmación se vea; a los 2 s restaura el botón
  // y re-renderiza. Sin sesión/nube guarda local y confirma igual.
  if (t.hasAttribute('data-guardar-avance') && prep) {
    if (!canEditPrep(prep)) { showToast('Este equipo es de otro analista: solo puedes compartirlo por WhatsApp o correo.'); return; }
    cloudUpsertPrep(prep);
    save();
    t.textContent = '✓ Avance guardado';
    t.disabled = true;
    setTimeout(function () { t.textContent = '💾 Guardar avance'; t.disabled = false; render(); }, 2000);
    return;
  }
  if (t.hasAttribute('data-share-avance') && prep) { shareWhatsApp([prep], avanceText(prep)); return; }
  if (t.hasAttribute('data-mail-avance') && prep) { shareAvanceMail(prep); return; }
  // 'No listo': si estaba listo, vuelve a preparación; marca cuántos
  // puntos faltan. Distinto de 'Quitar listo' (deshacer silencioso).
  if (t.hasAttribute('data-nolisto') && prep) {
    if (prep.readyAt) prep.readyAt = null;
    prep.noListo = { fecha: Date.now(), faltan: pendingRequired(prep).length };
    cloudUpsertPrep(prep);
    save(); setFilter('preparacion'); render(); return;
  }
  // Entrega con avance <100%: 'Reabrir para completar' no entrega y
  // vuelve a preparación; 'Entregar así' entrega como está.
  if (t.hasAttribute('data-deliver-reopen') && prep) {
    prep.readyAt = null;
    window._deliverConfirmFor = null;
    cloudUpsertPrep(prep);
    save(); setFilter('preparacion'); render(); return;
  }
  if (t.hasAttribute('data-deliver-confirm') && prep) {
    prep.deliveredAt = Date.now();
    window._deliverConfirmFor = null;
    cloudUpsertPrep(prep);
    save(); setFilter('entregado'); render(); return;
  }
  if (t.hasAttribute('data-deliver') && prep) {
    if (progress(prep) < 100) { window._deliverConfirmFor = prep.id; render(); return; }
    prep.deliveredAt = Date.now(); cloudUpsertPrep(prep); save(); setFilter('entregado'); render(); return;
  }
  if (t.hasAttribute('data-ready') && prep) { prep.readyAt = Date.now(); delete prep.noListo; window._deliverConfirmFor = null; cloudUpsertPrep(prep); save(); setFilter('listo'); render(); return; }
  if (t.hasAttribute('data-unready') && prep) { prep.readyAt = null; window._deliverConfirmFor = null; cloudUpsertPrep(prep); save(); setFilter('preparacion'); render(); return; }
  // 'Reabrir' de un entregado: limpia deliveredAt Y readyAt, vuelve a
  // preparación para completar al 100% (antes quedaba en listo).
  if (t.hasAttribute('data-reopen') && prep) { prep.deliveredAt = null; prep.readyAt = null; cloudUpsertPrep(prep); save(); setFilter('preparacion'); render(); return; }
  if (t.hasAttribute('data-del-prep') && prep) {
    // Confirmación inline (251): el modal es asíncrono; solo con Sí se
    // elimina el equipo y su checklist.
    showConfirm('¿Eliminar este equipo y su checklist?').then(function (ok) {
      if (!ok) return;
      state.preparations = state.preparations.filter(function (p) { return p.id !== prep.id; });
      cloudDeletePrep(prep.id);
      save(); render();
    });
    return;
  }
  if (t.hasAttribute('data-add-extra') && prep) { window._extraFor = (window._extraFor === prep.id ? null : prep.id); render(); return; }
  if (t.hasAttribute('data-save-extra') && prep) {
    var txt = document.getElementById('extraText').value.trim();
    if (!txt) return;
    prep.extraItems.push({ id: uid(), group: document.getElementById('extraGroup').value, text: txt });
    window._extraFor = null;
    cloudUpsertPrep(prep);
    save(); render(); return;
  }
  if (t.hasAttribute('data-del-extra') && prep) {
    var xid = t.getAttribute('data-del-extra');
    prep.extraItems = prep.extraItems.filter(function (x) { return x.id !== xid; });
    delete prep.checks[xid];
    cloudUpsertPrep(prep);
    save(); render(); return;
  }
});
document.getElementById('list').addEventListener('change', function (e) {
  var t = e.target;
  if (!t.hasAttribute('data-check')) return;
  var prep = state.preparations.find(function (p) { return p.id === t.getAttribute('data-prep'); });
  if (!prep) return;
  if (!canEditPrep(prep)) { showToast('Este equipo es de otro analista: solo puedes compartirlo por WhatsApp o correo.'); return; }
  prep.checks[t.getAttribute('data-check')] = t.checked;
  clearNoListoIfDone(prep);
  cloudUpsertPrep(prep);
  save(); render();
});

document.getElementById('tplAdd').addEventListener('click', function () {
  var txt = document.getElementById('tplText').value.trim();
  if (!txt) return;
  state.template.push({ id: uid(), group: document.getElementById('tplGroup').value, text: txt });
  document.getElementById('tplText').value = '';
  save(); render();
});
document.getElementById('tplList').addEventListener('click', function (e) {
  var b = e.target.closest('[data-del-tpl]');
  if (!b) return;
  var id = b.getAttribute('data-del-tpl');
  state.template = state.template.filter(function (t) { return t.id !== id; });
  save(); render();
});
document.getElementById('tplReset').addEventListener('click', function () {
  // Confirmación inline (251): solo con Sí se restaura la plantilla.
  showConfirm('¿Restaurar la plantilla predeterminada?').then(function (ok) {
    if (!ok) return;
    state.template = defaultTemplate();
    save(); render();
  });
});

// Equipo: quién está en línea + chat interno.
var presenceList = [];
var chatMessages = [];
var dmMessages = [];
var dmPeer = null;
var teamUsers = [];
var presenceUnsub = null, chatUnsub = null, dmUnsub = null, heartbeatTimer = null;
var ONLINE_MS = 3 * 60 * 1000;
var HEARTBEAT_MS = 120 * 1000;

function tsMs(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts === 'number') return ts;
  if (ts.seconds) return ts.seconds * 1000;
  return 0;
}
function renderEquipo() {
  var box = document.getElementById('onlineList');
  var now = Date.now();
  var online = [], offline = [];
  function pushUser(u, pr) {
    var ms = pr ? tsMs(pr.lastSeen) : 0;
    var isOn = !!ms && (now - ms) <= ONLINE_MS;
    (isOn ? online : offline).push({ u: u, ms: ms, isOn: isOn });
  }
  teamUsers.forEach(function (u) {
    var pr = null;
    presenceList.forEach(function (p) { if (p.uid === u.uid || p.id === u.uid) pr = p; });
    pushUser(u, pr);
  });
  presenceList.forEach(function (p) {
    var seen = teamUsers.some(function (u) { return u.uid === p.uid || u.uid === p.id; });
    if (!seen) pushUser({ uid: p.uid || p.id, nombre: p.nombre || p.uid, rol: p.rol || 'usuario' }, p);
  });
  function row(x) {
    return '<div class="user-row"><span class="dot' + (x.isOn ? ' on' : '') + '"></span><span class="who"><b>' + esc(x.u.nombre || x.u.email || 'Usuario') + '</b>' + (x.u.rol === 'admin' ? ' · Administrador' : '') + (cloudUser && x.u.uid === cloudUser.uid ? ' (tú)' : '') + '</span><span class="st">' + (x.isOn ? 'en línea' : timeAgo(x.ms)) + '</span></div>';
  }
  var html = '';
  if (online.length) html += '<div class="sub">En línea (' + online.length + ')</div>' + online.map(row).join('');
  if (offline.length) html += '<div class="sub" style="margin-top:10px">Sin conexión</div>' + offline.map(row).join('');
  if (!online.length && !offline.length) html = '<div class="empty">No hay usuarios todavía.</div>';
  box.innerHTML = html;
  var isAdmin = cloudRole === 'admin';
  var cb = document.getElementById('chatBox');
  if (!chatMessages.length) { cb.innerHTML = '<div class="empty">Aún no hay mensajes.</div>'; }
  else {
    cb.innerHTML = chatMessages.map(function (m) {
      var mine = cloudUser && m.uid === cloudUser.uid;
      var ms = tsMs(m.createdAt);
      return '<div class="msg' + (mine ? ' mine' : '') + '"><div class="meta">' + esc(m.nombre || 'Usuario') + ' · ' + (ms ? fmtTime(ms) : 'enviando…') + (isAdmin ? ' <button class="msg-del" data-del-chat="' + m.id + '" title="Borrar mensaje">🗑️</button>' : '') + '</div><div class="txt">' + esc(m.texto || '') + '</div></div>';
    }).join('');
    cb.scrollTop = cb.scrollHeight;
  }
  // Chat individual: lista de compañeros o conversación con uno.
  var dl = document.getElementById('dmList');
  var db = document.getElementById('dmBox');
  if (dmPeer) {
    dl.hidden = true; db.hidden = false;
    var peer = null;
    teamUsers.forEach(function (u) { if (u.uid === dmPeer) peer = u; });
    peer = peer || { nombre: 'Usuario' };
    document.getElementById('dmTitle').textContent = peer.nombre || peer.email || 'Usuario';
    var conv = dmMessages.filter(function (m) { return m.participants && m.participants.indexOf(dmPeer) !== -1; })
      .sort(function (a, b) { return tsMs(a.createdAt) - tsMs(b.createdAt); });
    var dcb = document.getElementById('dmChatBox');
    if (!conv.length) { dcb.innerHTML = '<div class="empty">Aún no hay mensajes con ' + esc(peer.nombre || peer.email || 'este usuario') + '.</div>'; }
    else {
      dcb.innerHTML = conv.map(function (m) {
        var mine = cloudUser && m.from === cloudUser.uid;
        var ms = tsMs(m.createdAt);
        return '<div class="msg' + (mine ? ' mine' : '') + '"><div class="meta">' + esc(m.nombre || 'Usuario') + ' · ' + (ms ? fmtTime(ms) : 'enviando…') + (isAdmin ? ' <button class="msg-del" data-del-dm="' + m.id + '" title="Borrar mensaje">🗑️</button>' : '') + '</div><div class="txt">' + esc(m.texto || '') + '</div></div>';
      }).join('');
      dcb.scrollTop = dcb.scrollHeight;
    }
  } else {
    dl.hidden = false; db.hidden = true;
    var others = teamUsers.filter(function (u) { return !cloudUser || u.uid !== cloudUser.uid; });
    if (!others.length) { dl.innerHTML = '<div class="empty">No hay otros usuarios todavía.</div>'; }
    else {
      dl.innerHTML = others.map(function (u) {
        var pr = null;
        presenceList.forEach(function (p) { if (p.uid === u.uid || p.id === u.uid) pr = p; });
        var ms = pr ? tsMs(pr.lastSeen) : 0;
        var isOn = !!ms && (Date.now() - ms) <= ONLINE_MS;
        var last = dmMessages.filter(function (m) { return m.participants && m.participants.indexOf(u.uid) !== -1; })
          .sort(function (a, b) { return tsMs(b.createdAt) - tsMs(a.createdAt); })[0];
        return '<div class="user-row" data-dm-user="' + u.uid + '" style="cursor:pointer"><span class="dot' + (isOn ? ' on' : '') + '"></span><span class="who"><b>' + esc(u.nombre || u.email || 'Usuario') + '</b>' + (u.rol === 'admin' ? ' · Administrador' : '') + '</span><span class="st">' + (last ? esc((last.texto || '').slice(0, 30)) : (isOn ? 'en línea' : timeAgo(ms))) + '</span></div>';
      }).join('');
    }
  }
}
function refreshTeamUsers() {
  if (!window.Cloud || !CLOUD_ENABLED) return;
  window.Cloud.listUsers().then(function (us) { teamUsers = us || []; refreshAdminUserFilter(); renderEquipo(); }).catch(function () {});
}
function startEquipo() {
  if (!window.Cloud || !CLOUD_ENABLED || !cloudUser) return;
  stopEquipo();
  var beat = function () { window.Cloud.heartbeat(technicianName(), cloudRole || 'usuario'); };
  beat();
  if (window.Cloud.pruneChat) window.Cloud.pruneChat();
  heartbeatTimer = setInterval(beat, HEARTBEAT_MS);
  presenceUnsub = window.Cloud.subscribePresence(function (docs) { presenceList = docs; if (!document.getElementById('viewEquipo').hidden) renderEquipo(); });
  chatUnsub = window.Cloud.subscribeChat(function (docs) { chatMessages = docs; if (!document.getElementById('viewEquipo').hidden) renderEquipo(); });
  dmUnsub = window.Cloud.subscribeDm(function (docs) { dmMessages = docs; if (!document.getElementById('viewEquipo').hidden) renderEquipo(); });
  refreshTeamUsers();
}
function stopEquipo() {
  if (heartbeatTimer) { clearInterval(heartbeatTimer); heartbeatTimer = null; }
  if (presenceUnsub) { presenceUnsub(); presenceUnsub = null; }
  if (chatUnsub) { chatUnsub(); chatUnsub = null; }
  if (dmUnsub) { dmUnsub(); dmUnsub = null; }
  if (window.Cloud) window.Cloud.clearPresence();
}
function sendChatMsg() {
  if (!window.Cloud || !CLOUD_ENABLED) { showToast('El chat necesita conexión a la nube.'); return; }
  var inp = document.getElementById('chatInput');
  var t = inp.value.trim();
  if (!t) return;
  inp.value = '';
  window.Cloud.sendChat(t, technicianName()).catch(function () { showToast('No se pudo enviar el mensaje. Revisa tu conexión.'); });
}
document.getElementById('btnChatSend').addEventListener('click', sendChatMsg);
document.getElementById('chatInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') sendChatMsg(); });
function sendDmMsg() {
  if (!window.Cloud || !CLOUD_ENABLED || !dmPeer) return;
  var inp = document.getElementById('dmInput');
  var t = inp.value.trim();
  if (!t) return;
  inp.value = '';
  window.Cloud.sendDm(dmPeer, t, technicianName()).catch(function () { showToast('No se pudo enviar el mensaje. Revisa tu conexión.'); });
}
document.getElementById('btnDmSend').addEventListener('click', sendDmMsg);
document.getElementById('dmInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') sendDmMsg(); });
document.getElementById('dmList').addEventListener('click', function (e) {
  var row = e.target.closest('[data-dm-user]');
  if (!row) return;
  dmPeer = row.getAttribute('data-dm-user');
  renderEquipo();
});
document.getElementById('btnDmBack').addEventListener('click', function () { dmPeer = null; renderEquipo(); });
// Moderación: solo el admin ve el botón de borrar; borra el mensaje para todos.
document.getElementById('chatBox').addEventListener('click', function (e) {
  var b = e.target.closest('[data-del-chat]');
  if (!b) return;
  // Confirmación inline (251): solo con Sí se borra el mensaje.
  showConfirm('¿Borrar este mensaje para todos?').then(function (ok) {
    if (!ok) return;
    window.Cloud.deleteChatMessage(b.getAttribute('data-del-chat')).catch(function () { showToast('No se pudo borrar el mensaje.'); });
  });
});
document.getElementById('dmChatBox').addEventListener('click', function (e) {
  var b = e.target.closest('[data-del-dm]');
  if (!b) return;
  // Confirmación inline (251): solo con Sí se borra el mensaje.
  showConfirm('¿Borrar este mensaje para los dos?').then(function (ok) {
    if (!ok) return;
    window.Cloud.deleteDmMessage(b.getAttribute('data-del-dm')).catch(function () { showToast('No se pudo borrar el mensaje.'); });
  });
});

// =====================================================================
// Inventarios (287) — módulo nuevo que sustituye a Técnico IA y
// Tickets Invgate (quitados a petición de Gerardo; sus
// datos viejos quedan en Firestore, solo ya no se muestran).
// Crear un inventario (nombre, fecha, área o sucursal), poblarlo a
// mano o subiendo un Excel (.xlsx/.csv) parseado en la app, verificar
// cada equipo con su serie (escrita o leída de una foto con el OCR
// Tesseract que ya trae la app) o con foto del equipo, marcar
// diferencias y no encontrados, y generar el reporte (Excel/PDF) de
// lo verificado y lo que falta, compartible por WhatsApp o correo.
// Sincronización: colección Firestore 'inventarios' con subcolección
// 'items' (un documento por equipo: la foto comprimida a máx. 800 px
// JPEG vive en el documento del equipo, lejos del límite de 1 MiB
// por documento; el inventario guarda un resumen denormalizado para
// mostrar el avance sin cargar los equipos). Cada analista ve sus
// inventarios (creadoPor propio, patrón de detectados) y los que otro
// usuario compartió con el interruptor «👥 Compartir con otros
// usuarios» (295: pueden marcar equipos en vivo; solo el dueño o el
// admin cambia el interruptor o borra el inventario); el admin ve
// todos. Offline: caché local en localStorage + pendienteSync que se
// reintenta al abrir el módulo, igual que Acuses/Cartas, además de la
// caché persistente de Firestore.
// =====================================================================
var INV_LS_KEY = 'checklist-soporte-inventarios-v1';
var inventarios = [];
var invItemsPorInv = {};
var invSeleccionado = null;
var invFiltro = 'todos';
var invFiltroTipo = 'todos';
var invEditandoId = null;
// Ids con el campo de observaciones en pantalla: solo de esos se lee
// el valor al verificar (un equipo no renderizado conserva las suyas).
var invObsEnPantalla = {};
var cloudInvUnsub = null;
var cloudInvItemsUnsub = null;
var invFotoItemId = null;
var invSincronizandoManual = false;
// Idempotencia Excel (297): en el teléfono de Gerardo, al darle
// «abrir» en el selector se le crearon dos inventarios de una sola
// elección. El flujo no tenía ninguna guardia: un doble disparo del
// evento change (WebView de Android) o una segunda invocación del
// handler corría invCrear dos veces, cada una con su propio id (la
// fusión local/nube por id estaba bien: eran dos inventarios
// distintos). Vuelo único para crear-desde-Excel y para subir Excel
// a un inventario abierto, botón deshabilitado mientras corre, y la
// misma selección repetida justo al terminar se ignora.
var invCreandoDesdeExcel = false;
var invSubiendoExcel = false;
var invUltimaCreacionExcel = null;
var INV_ESTADO_LABEL = { pendiente: 'Falta verificar', verificado: 'Verificado', diferencia: 'Diferencia de serie', no_encontrado: 'No encontrado' };

var INV_ETIQUETA_URL_BASE = 'https://checklist-soporte.web.app/inventario.html';
// El QR no lleva el id (predecible) del equipo: lleva un token
// aleatorio de 128 bits. La página pública lee solo el documento
// inventarioPublico/<token>, una copia de solo lectura del registro
// que se refresca cada vez que el equipo se sincroniza.
function invTokenPublicoValido(t) {
  return typeof t === 'string' && /^[A-Za-z0-9_-]{22}$/.test(t);
}
function invNuevoTokenPublico() {
  var bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (var i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  var bin = '';
  bytes.forEach(function (b) { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function invAsegurarTokenPublico(item) {
  if (!invTokenPublicoValido(item.publicToken)) item.publicToken = invNuevoTokenPublico();
  return item.publicToken;
}
function invUrlPublica(item) {
  return INV_ETIQUETA_URL_BASE + '?t=' + invAsegurarTokenPublico(item);
}
// Tipo de hardware (289): opciones del selector; «Otro» guarda el
// texto libre tal cual (p. ej. Monitor). Los equipos viejos sin tipo
// se muestran sin tipo. En el registro público va como tipoHardware,
// porque `tipo` ya es el discriminador 'inventario-equipo'.
var INV_TIPOS_HARDWARE = ['Computadora/Laptop', 'Impresora', 'Radio',
  'Mochila', 'Mouse', 'Teclado', 'Escáner de pistola', 'Otro'];
function invNormalizarTipoHardware(v) {
  var raw = String(v == null ? '' : v).trim();
  if (!raw) return '';
  var n = raw.toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  var compacto = n.replace(/ /g, '');
  if (n.indexOf('escaner') !== -1 || n.indexOf('scanner') !== -1 ||
      n.indexOf('pistola') !== -1) return 'Escáner de pistola';
  if (n.indexOf('impresora') !== -1 || n.indexOf('printer') !== -1 ||
      n.indexOf('multifuncional') !== -1) return 'Impresora';
  if (n.indexOf('mochila') !== -1) return 'Mochila';
  if (n.indexOf('radio') !== -1) return 'Radio';
  if (n.indexOf('mouse') !== -1 || n.indexOf('raton') !== -1) return 'Mouse';
  if (n.indexOf('teclado') !== -1 || n.indexOf('keyboard') !== -1) return 'Teclado';
  if (n.indexOf('computadora') !== -1 || n.indexOf('laptop') !== -1 ||
      n.indexOf('notebook') !== -1 || n.indexOf('desktop') !== -1 ||
      compacto === 'pc' || compacto === 'cpu') return 'Computadora/Laptop';
  if (compacto === 'otro' || compacto === 'otra') return 'Otro';
  return raw;
}
// Tipo desde el nombre de la pestaña (289, multi-pestaña): cada
// pestaña del reporte es un tipo de equipo. Si el nombre coincide
// con un tipo conocido (minúsculas/acentos/singular-plural) se usa
// el tipo normalizado; si no está en la lista, se conserva el
// nombre de la pestaña como tipo libre (Otro con ese texto, con
// singular ligero: Monitores -> Monitor). Los nombres genéricos de
// hoja (Inventario, Hoja1, Sheet1, Equipos, Lista…) no fuerzan
// ningún tipo. La columna Tipo de la fila siempre manda: esto solo
// es el tipo por defecto de la hoja.
function invSingularTipoHoja(nombre) {
  if (/\s/.test(nombre)) return nombre;
  if (/(?:ch|sh|x)es$/i.test(nombre)) return nombre.slice(0, -2);
  if (/(?:ores|ares|eres)$/i.test(nombre) && nombre.length > 5) {
    return nombre.slice(0, -2);
  }
  if (/s$/i.test(nombre) && !/ss$/i.test(nombre) && nombre.length > 3) {
    return nombre.slice(0, -1);
  }
  return nombre;
}
function invTipoDesdeNombreHoja(nombre) {
  var limpio = String(nombre == null ? '' : nombre).trim().replace(/\s+/g, ' ');
  if (!limpio) return '';
  var norm = limpio.toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  var compacto = norm.replace(/[^a-z0-9]/g, '');
  if (/^(inventarios?|hoja\d*|sheet\d*|equipos?|lista|listado|datos|general|resumen|portada|instrucciones|indice|contenido|principal)$/
      .test(compacto)) return '';
  var mapa = {
    computadora: 'Computadora/Laptop', computadoras: 'Computadora/Laptop',
    laptop: 'Computadora/Laptop', laptops: 'Computadora/Laptop',
    notebook: 'Computadora/Laptop', notebooks: 'Computadora/Laptop',
    pc: 'Computadora/Laptop', pcs: 'Computadora/Laptop',
    desktop: 'Computadora/Laptop', desktops: 'Computadora/Laptop',
    impresora: 'Impresora', impresoras: 'Impresora',
    printer: 'Impresora', printers: 'Impresora',
    multifuncional: 'Impresora', multifuncionales: 'Impresora',
    radio: 'Radio', radios: 'Radio',
    mochila: 'Mochila', mochilas: 'Mochila',
    mouse: 'Mouse', mouses: 'Mouse', raton: 'Mouse', ratones: 'Mouse',
    teclado: 'Teclado', teclados: 'Teclado',
    keyboard: 'Teclado', keyboards: 'Teclado',
    escaner: 'Escáner de pistola', escaneres: 'Escáner de pistola',
    scanner: 'Escáner de pistola', scanners: 'Escáner de pistola',
    pistola: 'Escáner de pistola', pistolas: 'Escáner de pistola'
  };
  var tipos = [];
  norm.split(/[^a-z0-9]+/).forEach(function (token) {
    var tipo = mapa[token];
    if (tipo && tipos.indexOf(tipo) === -1) tipos.push(tipo);
  });
  if (tipos.length === 1) return tipos[0];
  return invSingularTipoHoja(limpio);
}
function invTipoHardwareDe(item) {
  if (!item) return '';
  var t = item.tipoHardware || '';
  if (!t && item.tipo && item.tipo !== 'inventario-equipo') t = item.tipo;
  return invNormalizarTipoHardware(t);
}
function invTipoHardwareOpcionesHtml(actual) {
  var tipo = invNormalizarTipoHardware(actual);
  var esLibre = !!tipo && INV_TIPOS_HARDWARE.indexOf(tipo) === -1;
  var html = '<option value=""' + (!tipo ? ' selected' : '') + '>Sin especificar</option>';
  INV_TIPOS_HARDWARE.forEach(function (op) {
    var sel = (op === tipo || (op === 'Otro' && esLibre)) ? ' selected' : '';
    html += '<option' + sel + '>' + esc(op) + '</option>';
  });
  return html;
}
// Lee el selector de tipo (+ texto de «Otro») de un formulario.
function invLeerTipoHardware(selId, otroId) {
  var sel = document.getElementById(selId);
  var valor = sel ? String(sel.value || '').trim() : '';
  if (valor === 'Otro') {
    var otro = document.getElementById(otroId);
    var texto = otro ? String(otro.value || '').trim() : '';
    return texto ? invNormalizarTipoHardware(texto) : 'Otro';
  }
  return invNormalizarTipoHardware(valor);
}
// Observaciones (289): si viene un valor se aplica; si no, se lee el
// campo de la tarjeta cuando está en pantalla (al verificar).
function invAplicarObservaciones(item, observaciones) {
  if (observaciones !== undefined && observaciones !== null) {
    item.observaciones = String(observaciones).trim();
    return;
  }
  if (invObsEnPantalla[item.id]) {
    var el = document.getElementById('invObs-' + item.id);
    if (el) item.observaciones = String(el.value || '').trim();
  }
}
function invRegistroPublico(inv, item) {
  return {
    tipo: 'inventario-equipo',
    inventarioId: inv ? inv.id : '',
    itemId: item.id || '',
    inventarioNombre: inv ? (inv.nombre || '') : '',
    inventarioFecha: inv ? (inv.fecha || '') : '',
    inventarioArea: inv ? (inv.area || '') : '',
    equipo: item.equipo || '', tipoHardware: invTipoHardwareDe(item),
    marca: item.marca || '', modelo: item.modelo || '',
    serieEsperada: item.serieEsperada || '', serieCapturada: item.serieCapturada || '',
    inventario: item.inventario || '', ubicacion: item.ubicacion || '',
    responsable: item.responsable || '', observaciones: item.observaciones || '',
    estado: item.estado || 'pendiente',
    estadoLabel: INV_ESTADO_LABEL[item.estado] || item.estado || '',
    verificadoPor: item.verificadoPor || '', verificadoEn: item.verificadoEn || null,
    foto: item.foto || '',
    creadoPor: item.creadoPor || (inv ? inv.creadoPor : '') ||
      (typeof cloudUser !== 'undefined' && cloudUser ? cloudUser.uid : '') || '',
    updatedAt: Date.now()
  };
}
function invIniciales(nombre) {
  var limpio = String(nombre || '').split('@')[0]
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  var partes = limpio.split(/[^A-Za-z]+/).filter(Boolean);
  if (!partes.length) return '—';
  return partes.slice(0, 2).map(function (x) { return x.charAt(0).toUpperCase(); }).join('.') + '.';
}
// Nombre para la etiqueta (289): primer nombre de quien verificó en
// mayúsculas (GERARDO). Si no hay nombre guardado (vacío o solo un
// correo, p. ej. gerardo.cruz@…), respaldo a las iniciales (G.C.).
function invNombreEtiqueta(nombre) {
  var limpio = String(nombre || '').trim();
  if (!limpio) return invIniciales(nombre);
  var sinCorreo = limpio.replace(/<[^>]*>/g, ' ').trim();
  if (!sinCorreo || (sinCorreo.indexOf('@') !== -1 &&
      !/\s/.test(sinCorreo))) return invIniciales(nombre);
  var primero = sinCorreo.split(/\s+/)[0]
    .replace(/^[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/, '')
    .replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ'-]+$/, '');
  if (!/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(primero)) return invIniciales(nombre);
  return primero.toUpperCase();
}
// Tamaño del nombre en la etiqueta 56 × 25: la columna de texto mide
// ~34 mm; un nombre largo baja de tamaño para que quepa en una línea.
function invNombreEtiquetaPt(nombre) {
  var n = String(nombre || '').length;
  if (n <= 8) return 10;
  if (n <= 10) return 9;
  if (n <= 12) return 8;
  if (n <= 15) return 7;
  return 6.5;
}
// Procedencia para la etiqueta (290, pedido de Gerardo): el
// área/sucursal anotada en el inventario (p. ej. «Dr. Vagón»); si el
// inventario no la trae, la ubicación del equipo; si ambas están
// vacías, '' y la línea no se imprime.
function invProcedenciaEtiqueta(inv, item) {
  var area = inv ? String(inv.area || '').trim() : '';
  if (area) return area;
  return item ? String(item.ubicacion || '').trim() : '';
}
// Línea de procedencia lista para imprimir: «Procedencia: Dr. Vagón»,
// recortada con … si la sucursal es muy larga para la columna de
// texto (~34 mm) de la etiqueta 56 × 25.
function invProcedenciaLineaEtiqueta(inv, item) {
  var proc = invProcedenciaEtiqueta(inv, item);
  if (!proc) return '';
  var linea = 'Procedencia: ' + proc;
  if (linea.length > 26) linea = linea.slice(0, 25).trim() + '…';
  return linea;
}
// Tamaño de la línea de procedencia según su largo (una sola línea).
function invProcedenciaEtiquetaPt(linea) {
  var n = String(linea || '').length;
  if (n <= 18) return 8.5;
  if (n <= 22) return 7.5;
  return 6.5;
}
function invFechaHoraEtiqueta(ts) {
  var d = fechaDe(ts);
  if (!d) return '—';
  function p(n) { return (n < 10 ? '0' : '') + n; }
  return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() +
    ' · ' + p(d.getHours()) + ':' + p(d.getMinutes());
}

function invCargarLocal() {
  try {
    var raw = localStorage.getItem(INV_LS_KEY);
    if (!raw) return;
    var d = JSON.parse(raw);
    if (d && Array.isArray(d.inventarios)) inventarios = d.inventarios;
    if (d && d.items && typeof d.items === 'object') invItemsPorInv = d.items;
  } catch (e) { /* caché corrupta: se ignora */ }
}
function invGuardarLocal() {
  try {
    localStorage.setItem(INV_LS_KEY, JSON.stringify({ inventarios: inventarios, items: invItemsPorInv }));
  } catch (e) { /* puede ser cuota llena por las fotos: reintentar sin fotos */ try {
    var sinFotos = {};
    Object.keys(invItemsPorInv).forEach(function (k) {
      sinFotos[k] = (invItemsPorInv[k] || []).map(function (it) {
        var c = Object.assign({}, it); delete c.foto; return c;
      });
    });
    localStorage.setItem(INV_LS_KEY, JSON.stringify({ inventarios: inventarios, items: sinFotos }));
  } catch (e2) { /* sin almacenamiento: queda en memoria */ } }
  invActualizarBotonesSincronizar();
}
function invFind(id) {
  var f = null;
  inventarios.forEach(function (x) { if (x.id === id) f = x; });
  return f;
}
// Compartir inventario (295): el dueño (creadoPor propio) o el admin
// administra (interruptor, área, borrar); un usuario compartido solo
// marca/agrega equipos. Sin campo `compartido` (inventarios viejos)
// se entiende apagado.
function invEsDueno(inv) {
  return !!(inv && cloudUser && inv.creadoPor === cloudUser.uid);
}
function invPuedeAdministrar(inv) {
  return !!(inv && (cloudRole === 'admin' || invEsDueno(inv)));
}
function invCompartidoConmigo(inv) {
  return !!(inv && inv.compartido === true && !invPuedeAdministrar(inv));
}
function invCambiarCompartido(valor, invId) {
  var inv = invFind(invId || invSeleccionado);
  if (!inv) { showToast('Abre un inventario para compartirlo.'); return null; }
  if (!invPuedeAdministrar(inv)) {
    showToast('Solo el dueño del inventario o el administrador puede cambiar quién lo ve.');
    invRenderDetalleMeta();
    return null;
  }
  inv.compartido = !!valor;
  inv.updatedAt = Date.now();
  if (CLOUD_ENABLED) inv.pendienteSync = true;
  invGuardarLocal();
  invSubirInventario(inv);
  invRenderLista();
  invRenderDetalleMeta();
  showToast(inv.compartido
    ? '👥 Inventario compartido: los demás usuarios ya lo ven y pueden marcar equipos.'
    : '🔒 Inventario privado: ya solo lo ves tú' +
      (cloudRole === 'admin' ? ' y el administrador.' : '.'));
  return inv;
}
function invItemsDe(invId) { return invItemsPorInv[invId] || []; }
function invItemFind(invId, itemId) {
  var f = null;
  invItemsDe(invId).forEach(function (x) { if (x.id === itemId) f = x; });
  return f;
}
function invResumen(items) {
  var r = { total: (items || []).length, verificados: 0, diferencias: 0, noEncontrados: 0, pendientes: 0 };
  (items || []).forEach(function (it) {
    if (it.estado === 'verificado') r.verificados++;
    else if (it.estado === 'diferencia') r.diferencias++;
    else if (it.estado === 'no_encontrado') r.noEncontrados++;
    else r.pendientes++;
  });
  r.revisados = r.verificados + r.diferencias + r.noEncontrados;
  return r;
}
function invAvanceTexto(r) {
  if (!r || !r.total) return 'Sin equipos todavía.';
  return 'Verificados ' + r.verificados + ' de ' + r.total +
    ' · faltan ' + r.pendientes +
    (r.diferencias ? ' · ⚠️ diferencias ' + r.diferencias : '') +
    (r.noEncontrados ? ' · no encontrados ' + r.noEncontrados : '');
}
function invDocNube(x) { var c = Object.assign({}, x); delete c.pendienteSync; return c; }
function invCloudOk() {
  return !!(CLOUD_ENABLED && cloudUser && window.Cloud && window.Cloud.upsertInventario);
}
async function invSubirInventario(inv) {
  if (!invCloudOk() || !inv) return true;
  try {
    await window.Cloud.upsertInventario(invDocNube(inv));
    inv.pendienteSync = false;
    invGuardarLocal();
    return true;
  } catch (e) {
    inv.pendienteSync = true;
    invGuardarLocal();
    return false;
  }
}
async function invSubirItem(inv, item) {
  if (!inv || !item) return false;
  if (!invCloudOk() || !window.Cloud.upsertInventarioItem) {
    // Sin nube no se subió nada: queda pendiente de verdad. Antes esto
    // devolvía true y el equipo se daba por sincronizado aunque su
    // registro público (el del QR) nunca se hubiera creado.
    if (CLOUD_ENABLED) item.pendienteSync = true;
    invGuardarLocal();
    return false;
  }
  try {
    await window.Cloud.upsertInventarioItem(inv.id, invDocNube(item));
    if (invTokenPublicoValido(item.publicToken)) {
      // Con token (QR ya generado o por imprimir) el registro público
      // es obligatorio: si el bundle no trae la función, es un fallo
      // de sincronización, no un éxito silencioso.
      if (!window.Cloud.upsertInventarioPublico) {
        throw new Error('upsertInventarioPublico no disponible');
      }
      await window.Cloud.upsertInventarioPublico(item.publicToken, invRegistroPublico(inv, item));
    }
    item.pendienteSync = false;
    invGuardarLocal();
    return true;
  } catch (e) {
    item.pendienteSync = true;
    invGuardarLocal();
    return false;
  }
}
// Garantía del QR al generar etiquetas (289): cada equipo etiquetado
// queda con token (también los verificados antes de que existieran
// las etiquetas, sin publicToken) y con su registro público
// inventarioPublico/<token> creado/refrescado ANTES de entregar el
// Word, incluidos los que aún no se habían sincronizado. Si no hay
// conexión, quedan pendienteSync con el mismo token impreso (la
// fusión con la nube ya no lo borra) y se avisa en la UI: el QR se
// activa en cuanto el equipo sincronice.
async function invAsegurarRegistrosPublicos(inv, items) {
  var lista = items || [];
  lista.forEach(function (it) {
    invAsegurarTokenPublico(it);
    if (!it.creadoPor && inv && inv.creadoPor) it.creadoPor = inv.creadoPor;
    if (!it.creadoPor && cloudUser) it.creadoPor = cloudUser.uid;
    it.pendienteSync = true;
  });
  invGuardarLocal();
  var sincronizados = 0;
  if (invCloudOk()) {
    for (var i = 0; i < lista.length; i++) {
      if (await invSubirItem(inv, lista[i])) sincronizados++;
    }
    await invSubirInventario(inv);
  }
  return { sincronizados: sincronizados,
    pendientes: lista.length - sincronizados };
}
// Tras tocar un equipo: resumen del inventario + guardar local + nube.
function invTocar(inv, item) {
  if (inv) {
    inv.resumen = invResumen(invItemsDe(inv.id));
    inv.updatedAt = Date.now();
  }
  invGuardarLocal();
  if (item) invSubirItem(inv, item);
  if (inv) invSubirInventario(inv);
}
// Botón manual «🔄 Sincronizar» (294, pedido de Gerardo): la
// sincronización automática sigue igual (cada cambio sube al momento
// si hay conexión); el botón solo da control visible para reintentar
// todos los pendientes cuando él quiera, p. ej. justo después de
// agregar un equipo, y avisa con conteos si algo no subió.
function invPendientesSync() {
  var r = { equipos: 0, inventarios: 0, total: 0 };
  inventarios.forEach(function (inv) {
    if (inv.pendienteSync) r.inventarios++;
    invItemsDe(inv.id).forEach(function (item) {
      if (item.pendienteSync) r.equipos++;
    });
  });
  r.total = r.equipos + r.inventarios;
  return r;
}
function invTextoBotonSincronizar() {
  if (invSincronizandoManual) return '🔄 Sincronizando…';
  var pendientes = invPendientesSync().total;
  if (!pendientes) return '🔄 Sincronizar';
  return '🔄 Sincronizar (' + pendientes +
    (pendientes === 1 ? ' pendiente)' : ' pendientes)');
}
function invActualizarBotonesSincronizar() {
  var texto = invTextoBotonSincronizar();
  ['btnInvSincronizar', 'btnInvSincronizarLista'].forEach(function (id) {
    var btn = document.getElementById(id);
    if (!btn) return;
    btn.textContent = texto;
    btn.disabled = !!invSincronizandoManual;
  });
}
function invMotivoNoSincroniza() {
  if (!CLOUD_ENABLED) return 'la nube no está configurada en esta app';
  if (!cloudUser) return 'no hay sesión iniciada';
  if (!window.Cloud || !window.Cloud.upsertInventario ||
      !window.Cloud.upsertInventarioItem) {
    return 'la conexión con la nube no está disponible';
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return 'no hay conexión a internet';
  }
  return '';
}
async function invReintentarPendientes() {
  var antes = invPendientesSync();
  var r = {
    pendientesAntes: antes.total,
    equiposAntes: antes.equipos,
    inventariosAntes: antes.inventarios,
    sincronizadosEquipos: 0,
    sincronizadosInventarios: 0,
    pendientesEquipos: antes.equipos,
    pendientesInventarios: antes.inventarios,
    pendientesTotal: antes.total,
    motivo: invMotivoNoSincroniza()
  };
  if (r.motivo) return r;
  for (var i = 0; i < inventarios.length; i++) {
    var inv = inventarios[i];
    var items = invItemsDe(inv.id).filter(function (item) {
      return !!item.pendienteSync;
    });
    for (var j = 0; j < items.length; j++) {
      if (await invSubirItem(inv, items[j]) && !items[j].pendienteSync) {
        r.sincronizadosEquipos++;
      }
    }
    if (inv.pendienteSync && await invSubirInventario(inv) &&
        !inv.pendienteSync) {
      r.sincronizadosInventarios++;
    }
  }
  var despues = invPendientesSync();
  r.pendientesEquipos = despues.equipos;
  r.pendientesInventarios = despues.inventarios;
  r.pendientesTotal = despues.total;
  if (r.pendientesTotal && !r.motivo) {
    r.motivo = 'la nube no aceptó todos los cambios; ' +
      'revisa la conexión y la sesión';
  }
  return r;
}
function invRefrescarSuscripciones() {
  if (!invCloudOk() || !window.Cloud.subscribeInventarios) return false;
  if (cloudInvUnsub) {
    try { cloudInvUnsub(); } catch (e) { /* suscripción ya cerrada */ }
    cloudInvUnsub = null;
  }
  invSuscribir();
  if (invSeleccionado) invSuscribirItems(invSeleccionado);
  return true;
}
function invCantidadSync(n, singular, plural) {
  return n + ' ' + (n === 1 ? singular : plural);
}
function invMensajeSincronizacion(r) {
  var sincronizados = [];
  if (r.sincronizadosEquipos) {
    sincronizados.push(invCantidadSync(r.sincronizadosEquipos,
      'equipo sincronizado', 'equipos sincronizados'));
  }
  if (r.sincronizadosInventarios) {
    sincronizados.push(invCantidadSync(r.sincronizadosInventarios,
      'inventario sincronizado', 'inventarios sincronizados'));
  }
  if (!r.pendientesAntes && !r.pendientesTotal) {
    if (r.motivo) {
      return 'No hay equipos pendientes por subir. ' +
        'No se pudo refrescar desde la nube: ' + r.motivo + '.';
    }
    return '✅ Todo al día: no había equipos pendientes por sincronizar.';
  }
  if (!r.pendientesTotal) {
    return '✅ Sincronización completa: ' +
      (sincronizados.length ? sincronizados.join(' y ') + '. ' : '') +
      'Todo quedó al día.';
  }
  var pendientes = [];
  if (r.pendientesEquipos) {
    pendientes.push(invCantidadSync(r.pendientesEquipos,
      'equipo pendiente', 'equipos pendientes'));
  }
  if (r.pendientesInventarios) {
    pendientes.push(invCantidadSync(r.pendientesInventarios,
      'inventario pendiente', 'inventarios pendientes'));
  }
  return '⚠️ ' + (sincronizados.length
    ? 'Se sincronizaron ' + sincronizados.join(' y ') + '; quedan '
    : 'No se sincronizó ningún equipo; quedan ') +
    pendientes.join(' y ') + ' por subir: ' + r.motivo + '.';
}
function invPonerEstadoSync(mensaje) {
  ['invSyncStatus', 'invSyncStatusLista'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.textContent = mensaje || '';
  });
}
async function invSincronizarManual() {
  if (invSincronizandoManual) {
    var pendientes = invPendientesSync();
    return { ok: false, razon: 'en-curso',
      pendientesTotal: pendientes.total,
      mensaje: 'La sincronización ya está en curso.' };
  }
  invSincronizandoManual = true;
  invActualizarBotonesSincronizar();
  invPonerEstadoSync('Sincronizando…');
  try {
    invSuscribir();
    if (invSeleccionado && !cloudInvItemsUnsub) {
      invSuscribirItems(invSeleccionado);
    }
    var r = await invReintentarPendientes();
    if (!r.motivo) invRefrescarSuscripciones();
    invRenderLista();
    invRenderDetalle();
    r.mensaje = invMensajeSincronizacion(r);
    r.ok = !r.motivo && !r.pendientesTotal;
    invPonerEstadoSync(r.mensaje);
    showToast(r.mensaje);
    return r;
  } finally {
    invSincronizandoManual = false;
    invActualizarBotonesSincronizar();
  }
}
function invMergeInventarios(docs) {
  var locales = {};
  inventarios.forEach(function (inv) { locales[inv.id] = inv; });
  var ids = {};
  var out = (docs || []).map(function (d) {
    ids[d.id] = true;
    // Un inventario local pendiente de sincronizar manda sobre la
    // copia vieja de la nube hasta que suba.
    var local = locales[d.id];
    return (local && local.pendienteSync) ? local : d;
  });
  inventarios.forEach(function (inv) {
    if (ids[inv.id]) return;
    // Solo se conserva un inventario ausente de la nube si aún no
    // sube (creado sin conexión). Si ya estaba sincronizado y dejó
    // de venir, fue borrado o le apagaron el compartir (295): sale
    // de la lista y de la caché, no se queda visible por local.
    if (inv.pendienteSync) out.push(inv);
    else delete invItemsPorInv[inv.id];
  });
  out.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
  return out;
}
function invMergeItems(invId, docs) {
  var locales = {};
  invItemsDe(invId).forEach(function (it) { locales[it.id] = it; });
  var ids = {};
  var out = (docs || []).map(function (d) {
    ids[d.id] = true;
    var local = locales[d.id];
    if (!local) return d;
    // Un equipo local pendiente de sincronizar manda sobre la copia
    // vieja de la nube. Antes el snapshot lo reemplazaba y se perdían
    // el publicToken recién asignado y el pendienteSync: la etiqueta
    // ya impresa apuntaba a un token que nunca se subía y su QR caía
    // en «No se encontró el registro de este equipo».
    if (local.pendienteSync) return local;
    // Token impreso que la nube aún no conoce: se conserva y se
    // marca pendiente para que el registro público se cree al subir.
    if (invTokenPublicoValido(local.publicToken) &&
        d.publicToken !== local.publicToken) {
      var copia = Object.assign({}, d,
        { publicToken: local.publicToken, pendienteSync: true });
      return copia;
    }
    return d;
  });
  invItemsDe(invId).forEach(function (it) { if (!ids[it.id]) out.push(it); });
  out.sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
  return out;
}
function invSuscribir() {
  if (!CLOUD_ENABLED || !window.Cloud || !window.Cloud.subscribeInventarios) return;
  if (cloudInvUnsub) return;
  cloudInvUnsub = window.Cloud.subscribeInventarios(function (docs) {
    inventarios = invMergeInventarios(docs);
    if (invSeleccionado && !invFind(invSeleccionado)) {
      // El inventario abierto ya no es visible (le apagaron el
      // compartir o fue borrado): se cierra el detalle.
      invSeleccionado = null;
      invSuscribirItems(null);
      invGuardarLocal();
      invRenderLista();
      invRenderDetalle();
      return;
    }
    invGuardarLocal();
    invRenderLista();
    invRenderDetalleMeta();
  }, cloudRole === 'admin' ? null : (cloudUser ? cloudUser.uid : null));
}
function invSuscribirItems(invId) {
  if (cloudInvItemsUnsub) { cloudInvItemsUnsub(); cloudInvItemsUnsub = null; }
  if (!CLOUD_ENABLED || !window.Cloud || !window.Cloud.subscribeInventarioItems || !invId) return;
  cloudInvItemsUnsub = window.Cloud.subscribeInventarioItems(invId, function (docs) {
    invItemsPorInv[invId] = invMergeItems(invId, docs);
    var inv = invFind(invId);
    if (inv) inv.resumen = invResumen(invItemsPorInv[invId]);
    invGuardarLocal();
    invRenderLista();
    invRenderDetalle();
  });
}
function invDesuscribir() {
  if (cloudInvUnsub) { cloudInvUnsub(); cloudInvUnsub = null; }
  if (cloudInvItemsUnsub) { cloudInvItemsUnsub(); cloudInvItemsUnsub = null; }
}
function invAbrir() {
  var f = document.getElementById('fInvFecha');
  if (f && !f.value) f.value = hoyISO();
  invSuscribir();
  invRenderLista();
  invRenderDetalle();
  invReintentarPendientes();
}
function invCrear(nombre, fecha, area) {
  nombre = String(nombre == null ? (document.getElementById('fInvNombre') || {}).value || '' : nombre).trim();
  fecha = String(fecha == null ? (document.getElementById('fInvFecha') || {}).value || '' : fecha).trim() || hoyISO();
  area = String(area == null ? (document.getElementById('fInvArea') || {}).value || '' : area).trim();
  if (!nombre) { showToast('Escribe el nombre del inventario.'); return null; }
  var inv = {
    id: uid(), nombre: nombre, fecha: fecha, area: area,
    creadoPor: cloudUser ? cloudUser.uid : '',
    creadoPorNombre: technicianName(), compartido: false,
    createdAt: Date.now(), updatedAt: Date.now(),
    resumen: invResumen([]), pendienteSync: true, excelHojas: []
  };
  inventarios.unshift(inv);
  invItemsPorInv[inv.id] = [];
  invGuardarLocal();
  invSubirInventario(inv);
  invSeleccionar(inv.id);
  invRenderLista();
  return inv;
}
// Editar el área/sucursal de un inventario ya creado (290): antes
// solo se anotaba al crearlo, y es la procedencia que sale impresa en
// las etiquetas. Guardar sube el inventario y refresca el registro
// público de los equipos que ya tienen QR, para que la página del QR
// muestre la misma sucursal que la etiqueta.
function invEditarArea(area, invId) {
  var inv = invFind(invId || invSeleccionado);
  if (!inv) { showToast('Abre un inventario para anotar su área/sucursal.'); return null; }
  if (!invPuedeAdministrar(inv)) {
    showToast('Solo el dueño del inventario o el administrador puede cambiar el área/sucursal.');
    return null;
  }
  area = String(area == null
    ? (document.getElementById('invDetalleArea') || {}).value || ''
    : area).trim();
  inv.area = area;
  inv.updatedAt = Date.now();
  if (CLOUD_ENABLED) inv.pendienteSync = true;
  invGuardarLocal();
  invSubirInventario(inv);
  invItemsDe(inv.id).forEach(function (item) {
    if (invTokenPublicoValido(item.publicToken)) {
      if (CLOUD_ENABLED) item.pendienteSync = true;
      invSubirItem(inv, item);
    }
  });
  invGuardarLocal();
  invRenderLista();
  invRenderDetalleMeta();
  return inv;
}
function invSeleccionar(id) {
  invSeleccionado = id;
  invFiltro = 'todos';
  invFiltroTipo = 'todos';
  invEditandoId = null;
  var filtroTipoEl = document.getElementById('invFiltroTipo');
  if (filtroTipoEl) filtroTipoEl.value = 'todos';
  invSuscribirItems(id);
  invRenderLista();
  invRenderDetalle();
}
async function invEliminarInventario(id) {
  var inv = invFind(id);
  if (!inv) return false;
  if (!invPuedeAdministrar(inv)) {
    showToast('Solo el dueño del inventario o el administrador puede eliminarlo.');
    return false;
  }
  var itemsBorrar = invItemsDe(id).slice();
  inventarios = inventarios.filter(function (x) { return x.id !== id; });
  delete invItemsPorInv[id];
  if (invSeleccionado === id) { invSeleccionado = null; invSuscribirItems(null); }
  invGuardarLocal();
  invRenderLista();
  invRenderDetalle();
  if (invCloudOk() && window.Cloud.deleteInventarioPublico) {
    for (var i = 0; i < itemsBorrar.length; i++) {
      if (invTokenPublicoValido(itemsBorrar[i].publicToken)) {
        try { await window.Cloud.deleteInventarioPublico(itemsBorrar[i].publicToken); } catch (e) {}
      }
    }
  }
  if (invCloudOk() && window.Cloud.deleteInventario) {
    try { await window.Cloud.deleteInventario(id); } catch (e) { /* queda en la nube; se puede borrar desde la consola */ }
  }
  return true;
}
function invNuevoItem(inv, datos) {
  datos = datos || {};
  return {
    id: uid(),
    equipo: String(datos.equipo || '').trim(),
    tipoHardware: invNormalizarTipoHardware(datos.tipoHardware || datos.tipo),
    serieEsperada: String(datos.serieEsperada || datos.serie || '').trim(),
    ubicacion: String(datos.ubicacion || '').trim(),
    responsable: String(datos.responsable || '').trim(),
    inventario: String(datos.inventario || '').trim(),
    marca: String(datos.marca || '').trim(),
    modelo: String(datos.modelo || '').trim(),
    observaciones: String(datos.observaciones || '').trim(),
    estado: 'pendiente', serieCapturada: '', foto: '',
    verificadoPor: '', verificadoEn: null,
    // Origen del Excel subido (293): pestaña + columnas originales
    // completas, para que el reporte final reproduzca su archivo.
    origenExcel: datos.origenExcel
      ? JSON.parse(JSON.stringify(datos.origenExcel)) : null,
    hojaOrigen: datos.hoja || (datos.origenExcel && datos.origenExcel.hoja) || '',
    creadoPor: inv ? inv.creadoPor : (cloudUser ? cloudUser.uid : ''),
    creadoPorNombre: technicianName(),
    createdAt: Date.now(), updatedAt: Date.now(), pendienteSync: true
  };
}
function invAgregarEquipo(datos, invId) {
  var inv = invFind(invId || invSeleccionado);
  if (!inv) { showToast('Primero crea o abre un inventario.'); return null; }
  datos = datos || {
    equipo: (document.getElementById('fInvEqEquipo') || {}).value,
    serie: (document.getElementById('fInvEqSerie') || {}).value,
    ubicacion: (document.getElementById('fInvEqUbicacion') || {}).value,
    responsable: (document.getElementById('fInvEqResponsable') || {}).value,
    tipoHardware: invLeerTipoHardware('fInvEqTipo', 'fInvEqTipoOtro'),
    observaciones: (document.getElementById('fInvEqObservaciones') || {}).value
  };
  var item = invNuevoItem(inv, datos);
  if (!item.equipo && !item.serieEsperada) { showToast('Escribe el equipo/modelo o su serie.'); return null; }
  if (!invItemsPorInv[inv.id]) invItemsPorInv[inv.id] = [];
  invItemsPorInv[inv.id].push(item);
  invTocar(inv, item);
  invRenderLista();
  invRenderDetalle();
  return item;
}
// Editar un equipo ya agregado (289): solo se aplican los campos que
// vienen en datos (equipo, serie, tipoHardware/tipo, ubicación,
// responsable, marca, modelo, observaciones). Guardar refresca el
// registro público del QR vía invSubirItem, igual que verificar.
function invEditarEquipo(itemId, datos, invId) {
  var inv = invFind(invId || invSeleccionado);
  var item = inv && invItemFind(inv.id, itemId);
  if (!item || !datos) return null;
  function tiene(k) { return Object.prototype.hasOwnProperty.call(datos, k); }
  var equipo = tiene('equipo') ? String(datos.equipo || '').trim() : item.equipo;
  var serie = (tiene('serieEsperada') || tiene('serie'))
    ? String(datos.serieEsperada || datos.serie || '').trim() : item.serieEsperada;
  if (!equipo && !serie) {
    showToast('El equipo necesita nombre/modelo o serie.');
    return null;
  }
  item.equipo = equipo;
  item.serieEsperada = serie;
  if (tiene('tipoHardware') || tiene('tipo')) {
    item.tipoHardware = invNormalizarTipoHardware(datos.tipoHardware || datos.tipo);
  }
  if (tiene('ubicacion')) item.ubicacion = String(datos.ubicacion || '').trim();
  if (tiene('responsable')) item.responsable = String(datos.responsable || '').trim();
  if (tiene('marca')) item.marca = String(datos.marca || '').trim();
  if (tiene('modelo')) item.modelo = String(datos.modelo || '').trim();
  if (tiene('observaciones')) {
    item.observaciones = String(datos.observaciones || '').trim();
  }
  item.updatedAt = Date.now();
  if (CLOUD_ENABLED) item.pendienteSync = true;
  invTocar(inv, item);
  invRenderLista();
  invRenderDetalle();
  return item;
}
// Guardar solo las observaciones (botón de la tarjeta o al salir del
// campo): también refresca el registro público si ya tiene QR.
function invGuardarObservaciones(itemId, observaciones, invId) {
  var inv = invFind(invId || invSeleccionado);
  var item = inv && invItemFind(inv.id, itemId);
  if (!item) return null;
  invAplicarObservaciones(item, observaciones);
  item.updatedAt = Date.now();
  if (CLOUD_ENABLED) item.pendienteSync = true;
  invTocar(inv, item);
  invRenderLista();
  invRenderDetalle();
  return item;
}
// Importa la lista del Excel: salta duplicados por serie esperada ya
// presente (o repetida dentro del mismo archivo, también entre
// pestañas). Si los equipos traen `hoja` (importación multi-pestaña)
// devuelve además el desglose por pestaña para el resumen.
// Estructura del Excel subido (293): pestañas y encabezados en el
// orden original, guardados en el inventario para reproducir el
// archivo en el reporte final aunque una pestaña quede sin equipos
// nuevos (duplicados) o se agreguen equipos a mano después.
function invRegistrarEstructuraExcel(inv, infoHojas, lista) {
  if (!inv) return;
  if (!Array.isArray(inv.excelHojas)) inv.excelHojas = [];
  function registrar(nombre, encabezados) {
    nombre = String(nombre || '').trim();
    if (!nombre || !encabezados || !encabezados.length) return;
    var existente = null;
    inv.excelHojas.forEach(function (h) {
      if (String(h.nombre || '').toLowerCase() === nombre.toLowerCase()) {
        existente = h;
      }
    });
    if (existente) existente.encabezados = encabezados.slice();
    else inv.excelHojas.push({ nombre: nombre, encabezados: encabezados.slice() });
  }
  (infoHojas || []).forEach(function (h) {
    if (h && !h.saltada) registrar(h.nombre, h.encabezados);
  });
  (lista || []).forEach(function (datos) {
    if (datos && datos.origenExcel) {
      registrar(datos.origenExcel.hoja, datos.origenExcel.encabezados);
    }
  });
}
function invImportarEquipos(lista, invId, infoHojas) {
  var inv = invFind(invId || invSeleccionado);
  if (!inv) return { agregados: 0, duplicados: 0, porHoja: [] };
  invRegistrarEstructuraExcel(inv, infoHojas, lista);
  if (!invItemsPorInv[inv.id]) invItemsPorInv[inv.id] = [];
  var clavesOrigen = {}, seriesSinOrigen = {};
  invItemsPorInv[inv.id].forEach(function (it) {
    var clave = invClaveOrigenExcel(it);
    if (clave) clavesOrigen[clave] = true;
    else if (invSerieReal(it.serieEsperada)) {
      seriesSinOrigen[invNormSerie(it.serieEsperada)] = true;
    }
  });
  var agregados = 0, duplicados = 0;
  var porHoja = [], porHojaIdx = {};
  function conteoHoja(nombre) {
    if (!nombre) return null;
    if (porHojaIdx[nombre] == null) {
      porHojaIdx[nombre] = porHoja.length;
      porHoja.push({ nombre: nombre, agregados: 0, duplicados: 0 });
    }
    return porHoja[porHojaIdx[nombre]];
  }
  (lista || []).forEach(function (datos) {
    var item = invNuevoItem(inv, datos);
    if (!item.equipo && !item.serieEsperada) return;
    var conteo = conteoHoja(datos && datos.hoja);
    var claveOrigen = invClaveOrigenExcel(datos);
    var serieReal = invSerieReal(item.serieEsperada)
      ? invNormSerie(item.serieEsperada) : '';
    if ((claveOrigen && clavesOrigen[claveOrigen]) ||
        (serieReal && seriesSinOrigen[serieReal])) {
      duplicados++;
      if (conteo) conteo.duplicados++;
      return;
    }
    if (claveOrigen) clavesOrigen[claveOrigen] = true;
    else if (serieReal) seriesSinOrigen[serieReal] = true;
    invItemsPorInv[inv.id].push(item);
    agregados++;
    if (conteo) conteo.agregados++;
    invSubirItem(inv, item);
  });
  invTocar(inv, null);
  invRenderLista();
  invRenderDetalle();
  return { agregados: agregados, duplicados: duplicados, porHoja: porHoja };
}
function invNormSerie(s) {
  return String(s == null ? '' : s).toUpperCase().replace(/[^A-Z0-9]/g, '');
}
// Serie de relleno (S/N, N/A, sin serie…): no identifica un equipo,
// así que no deduplica; cada fila con S/N es un equipo distinto.
function invSerieReal(s) {
  var n = invNormSerie(s);
  if (!n || /^0+$/.test(n)) return false;
  return ['SN', 'NA', 'SIN', 'SINSERIE', 'NOAPLICA', 'NINGUNA',
    'PENDIENTE', 'XXX'].indexOf(n) === -1;
}
function invClaveOrigenExcel(datos) {
  var o = datos && datos.origenExcel;
  if (!o || !o.hoja || !o.fila) return '';
  return String(o.hoja).trim().toLowerCase() + '|' + o.fila;
}
function invVerificarConSerie(itemId, serie, invId, observaciones) {
  var inv = invFind(invId || invSeleccionado);
  var item = inv && invItemFind(inv.id, itemId);
  if (!item) return null;
  serie = String(serie == null ? ((document.getElementById('invSerie-' + itemId) || {}).value || '') : serie).trim();
  if (!serie) { showToast('Escribe o lee la serie del equipo para verificarlo.'); return null; }
  invAplicarObservaciones(item, observaciones);
  item.serieCapturada = serie;
  item.estado = (item.serieEsperada && invNormSerie(item.serieEsperada) !== invNormSerie(serie))
    ? 'diferencia' : 'verificado';
  item.verificadoPor = technicianName();
  item.verificadoEn = Date.now();
  item.updatedAt = Date.now();
  invTocar(inv, item);
  invRenderLista();
  invRenderDetalle();
  if (item.estado === 'diferencia') {
    showToast('⚠️ La serie capturada no coincide con la del inventario: quedó marcada como diferencia.');
  } else {
    showToast('Equipo verificado ✓');
  }
  return item.estado;
}
function invVerificarConFoto(itemId, foto, invId, observaciones) {
  var inv = invFind(invId || invSeleccionado);
  var item = inv && invItemFind(inv.id, itemId);
  if (!item || !foto) return null;
  if (foto.length > 700000) { showToast('La foto quedó muy pesada; tómala de nuevo.'); return null; }
  invAplicarObservaciones(item, observaciones);
  item.foto = foto;
  // La foto verifica el equipo, salvo que ya hubiera una diferencia de
  // serie registrada: esa marca se conserva hasta corregir la serie.
  if (item.estado !== 'diferencia') item.estado = 'verificado';
  item.verificadoPor = technicianName();
  item.verificadoEn = Date.now();
  item.updatedAt = Date.now();
  invTocar(inv, item);
  invRenderLista();
  invRenderDetalle();
  showToast('Foto guardada y equipo verificado ✓');
  return item.estado;
}
function invMarcarNoEncontrado(itemId, invId) {
  var inv = invFind(invId || invSeleccionado);
  var item = inv && invItemFind(inv.id, itemId);
  if (!item) return null;
  item.estado = 'no_encontrado';
  item.verificadoPor = technicianName();
  item.verificadoEn = Date.now();
  item.updatedAt = Date.now();
  invTocar(inv, item);
  invRenderLista();
  invRenderDetalle();
  return item.estado;
}
function invDesmarcar(itemId, invId) {
  var inv = invFind(invId || invSeleccionado);
  var item = inv && invItemFind(inv.id, itemId);
  if (!item) return null;
  item.estado = 'pendiente';
  item.verificadoPor = '';
  item.verificadoEn = null;
  item.updatedAt = Date.now();
  invTocar(inv, item);
  invRenderLista();
  invRenderDetalle();
  return item.estado;
}
async function invEliminarEquipo(itemId, invId) {
  var inv = invFind(invId || invSeleccionado);
  if (!inv) return false;
  if (!invPuedeAdministrar(inv)) {
    showToast('En un inventario compartido puedes marcar y agregar equipos, pero no eliminarlos.');
    return false;
  }
  var itemBorrar = invItemFind(inv.id, itemId);
  invItemsPorInv[inv.id] = invItemsDe(inv.id).filter(function (x) { return x.id !== itemId; });
  invTocar(inv, null);
  invRenderLista();
  invRenderDetalle();
  if (invCloudOk() && window.Cloud.deleteInventarioItem) {
    try { await window.Cloud.deleteInventarioItem(inv.id, itemId); } catch (e) { /* queda en la nube */ }
  }
  if (invCloudOk() && itemBorrar && invTokenPublicoValido(itemBorrar.publicToken) &&
      window.Cloud.deleteInventarioPublico) {
    try { await window.Cloud.deleteInventarioPublico(itemBorrar.publicToken); } catch (e) {}
  }
  return true;
}
// OCR de la serie desde la foto ya tomada (mismo Tesseract local).
function invLeerSerieFoto(itemId, invId) {
  var inv = invFind(invId || invSeleccionado);
  var item = inv && invItemFind(inv.id, itemId);
  if (!item) return;
  if (!item.foto) { showToast('Primero toma la foto del equipo o de su etiqueta.'); return; }
  if (typeof Tesseract === 'undefined') { showToast('El lector de texto no cargó, cierra y vuelve a abrir la app.'); return; }
  showToast('Leyendo la serie de la foto…');
  Tesseract.recognize(item.foto, 'eng', {
    workerPath: 'ocr/worker.min.js',
    corePath: 'ocr/tesseract-core.wasm.js',
    langPath: 'ocr/lang',
    gzip: false,
    cacheMethod: 'none'
  }).then(function (result) {
    var serie = extractSerial(result.data.text || '');
    var input = document.getElementById('invSerie-' + itemId);
    if (serie && input) {
      input.value = serie;
      showToast('Leído: ' + serie + ' — revísalo y pulsa Verificar.');
    } else {
      showToast('No se pudo leer el número de serie, escríbelo a mano.');
    }
  }).catch(function () {
    showToast('No se pudo leer la foto, intenta con otra foto con mejor luz.');
  });
}
// ---- Parser de Excel (.xlsx) sin dependencias: zip + XML mínimo.
// El .xlsx de Excel/LibreOffice trae las entradas DEFLATE; se
// descomprimen con DecompressionStream (Chrome/WebView/Electron
// modernos). Las entradas STORED (el Excel que genera esta app) se
// leen directas. Se leen TODAS las hojas del workbook en orden
// (workbook.xml + relaciones), con sharedStrings e inlineStr.
async function invZipEntradas(buf) {
  var bytes = new Uint8Array(buf);
  var dv = new DataView(buf);
  var eocd = -1;
  for (var i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65536); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('El archivo no es un Excel .xlsx válido.');
  var total = dv.getUint16(eocd + 10, true);
  var off = dv.getUint32(eocd + 16, true);
  var entradas = {};
  for (var n = 0; n < total; n++) {
    if (dv.getUint32(off, true) !== 0x02014b50) break;
    var metodo = dv.getUint16(off + 10, true);
    var comp = dv.getUint32(off + 20, true);
    var nameLen = dv.getUint16(off + 28, true);
    var extraLen = dv.getUint16(off + 30, true);
    var commentLen = dv.getUint16(off + 32, true);
    var localOff = dv.getUint32(off + 42, true);
    var nombre = new TextDecoder().decode(bytes.subarray(off + 46, off + 46 + nameLen));
    entradas[nombre] = { metodo: metodo, comp: comp, localOff: localOff };
    off += 46 + nameLen + extraLen + commentLen;
  }
  return { bytes: bytes, dv: dv, entradas: entradas };
}
async function invZipLeer(zip, nombre) {
  var e = zip.entradas[nombre];
  if (!e) return null;
  var dv = zip.dv, bytes = zip.bytes, off = e.localOff;
  if (dv.getUint32(off, true) !== 0x04034b50) return null;
  var nameLen = dv.getUint16(off + 26, true);
  var extraLen = dv.getUint16(off + 28, true);
  var inicio = off + 30 + nameLen + extraLen;
  var datos = bytes.subarray(inicio, inicio + e.comp);
  if (e.metodo === 0) return datos.slice();
  if (e.metodo === 8) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Este equipo no puede descomprimir el Excel; ábrelo y guárdalo como .csv, o actualiza la app.');
    }
    var stream = new Blob([datos]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  throw new Error('El Excel usa una compresión no soportada (método ' + e.metodo + ').');
}
function invXmlUnesc(s) {
  var map = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&amp;': '&' };
  return String(s == null ? '' : s).replace(/&(?:lt|gt|quot|apos|amp);|&#x([0-9a-fA-F]+);|&#(\d+);/g,
    function (m, hex, dec) {
      if (hex) return String.fromCharCode(parseInt(hex, 16));
      if (dec) return String.fromCharCode(parseInt(dec, 10));
      return map[m] || m;
    });
}
function invXmlTextosT(xml) {
  var out = [];
  var re = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g;
  var m;
  while ((m = re.exec(xml))) out.push(invXmlUnesc(m[1]));
  return out;
}
function invSharedStrings(xml) {
  if (!xml) return [];
  var out = [];
  var re = /<si(?:\s[^>]*)?>([\s\S]*?)<\/si>/g;
  var m;
  while ((m = re.exec(xml))) out.push(invXmlTextosT(m[1]).join(''));
  return out;
}
function invColIndice(ref) {
  var letras = String(ref || '').replace(/[^A-Z]/gi, '').toUpperCase();
  var idx = 0;
  for (var i = 0; i < letras.length; i++) idx = idx * 26 + (letras.charCodeAt(i) - 64);
  return idx - 1;
}
function invSheetFilas(xml, shared) {
  var filas = [];
  var reRow = /<row(?:\s[^>]*)?>([\s\S]*?)<\/row>|<row(?:\s[^>]*)?\/>/g;
  var mRow;
  while ((mRow = reRow.exec(xml))) {
    var fila = [];
    var cuerpo = mRow[1] || '';
    var reCell = /<c\s+([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
    var mCell, siguiente = 0;
    while ((mCell = reCell.exec(cuerpo))) {
      var attrs = mCell[1] || '';
      var contenido = mCell[2] || '';
      var refM = attrs.match(/\br="([A-Z]+\d+)"/i);
      var col = refM ? invColIndice(refM[1]) : siguiente;
      siguiente = col + 1;
      var tipoM = attrs.match(/\bt="([^"]+)"/);
      var tipo = tipoM ? tipoM[1] : '';
      var valor = '';
      var vM = contenido.match(/<v>([\s\S]*?)<\/v>/);
      if (tipo === 's' && vM) valor = shared[parseInt(vM[1], 10)] || '';
      else if (tipo === 'inlineStr') valor = invXmlTextosT(contenido).join('');
      else if (vM) valor = invXmlUnesc(vM[1]);
      else if (contenido) valor = invXmlTextosT(contenido).join('');
      if (/^-?\d+\.0+$/.test(valor)) valor = valor.replace(/\.0+$/, '');
      fila[col] = valor;
    }
    for (var i = 0; i < fila.length; i++) if (fila[i] == null) fila[i] = '';
    filas.push(fila);
  }
  return filas;
}
// Atributo de una etiqueta XML (comillas dobles o simples), sin
// depender del orden de los atributos.
function invXmlAttr(tag, nombre) {
  var re = new RegExp('(?:^|\\s)' + nombre.replace(':', '\\:') +
    '=(?:"([^"]*)"|\'([^\']*)\')');
  var m = String(tag || '').match(re);
  return m ? invXmlUnesc(m[1] != null ? m[1] : m[2]) : '';
}
// Target de una relación -> ruta dentro del zip (acepta
// worksheets/sheet2.xml, /xl/worksheets/sheet2.xml, ./worksheets/…).
function invRutaHojaXlsx(target) {
  var t = String(target || '').replace(/\\/g, '/').replace(/^\//, '');
  while (t.indexOf('../') === 0) t = t.slice(3);
  t = t.replace(/^\.\//, '');
  if (!t) return '';
  return t.indexOf('xl/') === 0 ? t : 'xl/' + t;
}
// Todas las hojas del workbook, en el orden de las pestañas:
// [{ nombre, filas }]. El nombre sale de workbook.xml y la ruta de
// sus relaciones; si eso falla, respaldo a los sheetN.xml del zip.
async function invParseXlsxHojas(buf) {
  var zip = await invZipEntradas(buf);
  var dec = new TextDecoder();
  var shared = [];
  var ssBytes = await invZipLeer(zip, 'xl/sharedStrings.xml');
  if (ssBytes) shared = invSharedStrings(dec.decode(ssBytes));
  var hojasInfo = [];
  try {
    var wbBytes = await invZipLeer(zip, 'xl/workbook.xml');
    var relsBytes = await invZipLeer(zip, 'xl/_rels/workbook.xml.rels');
    if (wbBytes && relsBytes) {
      var relPorId = {};
      var reRel = /<Relationship\s[^>]*>/g;
      var mRel;
      var rels = dec.decode(relsBytes);
      while ((mRel = reRel.exec(rels))) {
        var relId = invXmlAttr(mRel[0], 'Id');
        var relTarget = invXmlAttr(mRel[0], 'Target');
        if (relId && relTarget) relPorId[relId] = relTarget;
      }
      var wb = dec.decode(wbBytes);
      var reSheet = /<sheet\s[^>]*>/g;
      var mSheet;
      while ((mSheet = reSheet.exec(wb))) {
        var nombre = invXmlAttr(mSheet[0], 'name');
        var rid = invXmlAttr(mSheet[0], 'r:id') || invXmlAttr(mSheet[0], 'id');
        var ruta = invRutaHojaXlsx(relPorId[rid]);
        if (ruta) {
          hojasInfo.push({ nombre: nombre || ('Hoja ' + (hojasInfo.length + 1)),
            ruta: ruta });
        }
      }
    }
  } catch (e) { hojasInfo = []; }
  if (!hojasInfo.length) {
    hojasInfo = Object.keys(zip.entradas).filter(function (n) {
      return /^xl\/worksheets\/sheet\d+\.xml$/.test(n);
    }).sort(function (a, b) {
      return parseInt(a.match(/(\d+)\.xml$/)[1], 10) -
        parseInt(b.match(/(\d+)\.xml$/)[1], 10);
    }).map(function (ruta) {
      return { nombre: 'Hoja ' + ruta.match(/(\d+)\.xml$/)[1], ruta: ruta };
    });
  }
  if (!hojasInfo.length) {
    throw new Error('No se encontró la hoja de equipos en el Excel.');
  }
  var hojas = [], algunaLeida = false;
  for (var i = 0; i < hojasInfo.length; i++) {
    var hojaBytes = await invZipLeer(zip, hojasInfo[i].ruta);
    if (hojaBytes) algunaLeida = true;
    hojas.push({ nombre: hojasInfo[i].nombre,
      filas: hojaBytes ? invSheetFilas(dec.decode(hojaBytes), shared) : [] });
  }
  if (!algunaLeida) {
    throw new Error('No se encontró la hoja de equipos en el Excel.');
  }
  return hojas;
}
// Compatibilidad: filas de la primera hoja (releer el Excel del
// reporte y demás usos de una sola hoja).
async function invParseXlsx(buf) {
  var hojas = await invParseXlsxHojas(buf);
  return hojas.length ? hojas[0].filas : [];
}
function invParseCsv(texto) {
  var lineas = String(texto || '').replace(/\r\n?/g, '\n').split('\n')
    .filter(function (l) { return l.trim() !== ''; });
  if (!lineas.length) return [];
  var delim = (lineas[0].split(';').length > lineas[0].split(',').length) ? ';' : ',';
  return lineas.map(function (linea) {
    var celdas = [], actual = '', enComillas = false;
    for (var i = 0; i < linea.length; i++) {
      var ch = linea[i];
      if (enComillas) {
        if (ch === '"' && linea[i + 1] === '"') { actual += '"'; i++; }
        else if (ch === '"') enComillas = false;
        else actual += ch;
      } else if (ch === '"') enComillas = true;
      else if (ch === delim) { celdas.push(actual.trim()); actual = ''; }
      else actual += ch;
    }
    celdas.push(actual.trim());
    return celdas;
  });
}
function invNormEncabezado(s) {
  return String(s == null ? '' : s).toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}
function invCampoDeEncabezado(h) {
  var n = invNormEncabezado(h);
  if (!n) return null;
  if (n.indexOf('serie') !== -1 || n.indexOf('serial') !== -1 || n === 'sn') return 'serieEsperada';
  if (n.indexOf('inventario') !== -1 || n.indexOf('etiqueta') !== -1) return 'inventario';
  if (n.indexOf('responsable') !== -1 || n.indexOf('usuario') !== -1 ||
      n.indexOf('asignado') !== -1 || n.indexOf('resguardo') !== -1 ||
      n.indexOf('colaborador') !== -1) return 'responsable';
  if (n.indexOf('ubicacion') !== -1 || n.indexOf('sucursal') !== -1 ||
      n.indexOf('oficina') !== -1 || n.indexOf('departamento') !== -1 ||
      n === 'area' || n.indexOf('lugar') !== -1) return 'ubicacion';
  // Plantilla de inventarios: Marca y Modelo vienen separados y se
  // combinan con Equipo; Estado y Observaciones se conservan como
  // observaciones (el estado de verificación NO se hereda del Excel:
  // se marca en la app al capturar la serie o la foto).
  if (n.indexOf('observacion') !== -1 || n === 'notas' || n === 'nota' ||
      n.indexOf('comentario') !== -1) return 'observaciones';
  if (n.indexOf('estado') !== -1 || n === 'estatus' || n === 'status') return 'estadoExcel';
  // Columna Tipo (289): tipo de hardware; opcional, la plantilla
  // anterior sin Tipo sigue subiendo tal cual.
  if (n === 'tipo' || n === 'tipohardware' || n === 'tipodehardware' ||
      n === 'tipodeequipo' || n === 'hardware' || n === 'categoria' ||
      n === 'periferico') return 'tipoHardware';
  if (n.indexOf('marca') !== -1 || n.indexOf('fabricante') !== -1) return 'marca';
  if (n.indexOf('equipo') !== -1 || n.indexOf('adaptador') !== -1 ||
      n.indexOf('descripcion') !== -1 || n.indexOf('articulo') !== -1 ||
      n.indexOf('dispositivo') !== -1 || n.indexOf('nombre') !== -1 ||
      n === 'activo') return 'equipo';
  if (n.indexOf('modelo') !== -1) return 'modelo';
  return null;
}
// Filas (arreglos de celdas) -> equipos. Detecta la fila de
// encabezados en las primeras 5 (tolerante a títulos arriba y al
// orden de columnas); sin encabezados reconocibles asume el orden
// equipo, serie, ubicación, responsable. Una celda larga de prosa
// (instrucciones que mencionan «equipo» o «serie») no es un
// encabezado: los encabezados son etiquetas cortas. Se prefiere la
// primera fila de encabezado fuerte (>= 2 campos, o 1 etiqueta
// corta de Equipo/Serie); una fila débil solo queda de respaldo
// para el Excel de una sola hoja, y en multi-pestaña no basta para
// importar la hoja (encabezadoFuerte).
function invEquiposDesdeFilas(filas) {
  filas = (filas || []).filter(function (f) {
    return (f || []).some(function (c) { return String(c || '').trim() !== ''; });
  });
  if (!filas.length) {
    return { equipos: [], conEncabezados: false, reconocidos: 0,
      encabezadoFuerte: false, encabezados: [] };
  }
  var mapa = null, filaEnc = -1, reconocidosMapa = 0, fuerteMapa = false;
  var respaldo = null;
  for (var i = 0; i < Math.min(5, filas.length); i++) {
    var candidato = {};
    var reconocidos = 0;
    var celdasEnc = [];
    filas[i].forEach(function (celda, col) {
      var texto = String(celda || '').trim();
      if (!texto || texto.length > 60) return;
      var campo = invCampoDeEncabezado(texto);
      if (campo && candidato[campo] == null) {
        candidato[campo] = col; reconocidos++; celdasEnc.push(texto);
      }
    });
    var debil = reconocidos >= 2 ||
      (reconocidos === 1 &&
        (candidato.equipo != null || candidato.serieEsperada != null));
    if (!debil) continue;
    var fuerte = reconocidos >= 2 ||
      (celdasEnc[0].length <= 30 &&
        celdasEnc[0].split(/\s+/).length <= 4);
    if (fuerte) {
      mapa = candidato; filaEnc = i;
      reconocidosMapa = reconocidos; fuerteMapa = true;
      break;
    }
    if (!respaldo) {
      respaldo = { mapa: candidato, filaEnc: i, reconocidos: reconocidos };
    }
  }
  if (!mapa && respaldo) {
    mapa = respaldo.mapa; filaEnc = respaldo.filaEnc;
    reconocidosMapa = respaldo.reconocidos;
  }
  var encabezados = mapa
    ? filas[filaEnc].map(function (c) { return String(c || '').trim(); })
    : ['Equipo', 'Serie', 'Ubicación', 'Responsable'];
  var equipos = [];
  var inicio = mapa ? filaEnc + 1 : 0;
  for (var r = inicio; r < filas.length; r++) {
    var fila = filas[r];
    var eq;
    if (mapa) {
      var celda = function (campo) {
        return mapa[campo] != null ? String(fila[mapa[campo]] || '').trim() : '';
      };
      // Equipo + Marca + Modelo en un solo nombre visible, sin
      // repetir una parte que ya venga dentro de otra.
      var partes = [];
      [celda('equipo'), celda('marca'), celda('modelo')].forEach(function (parte) {
        if (!parte) return;
        var norm = invNormEncabezado(partes.join(' '));
        if (norm.indexOf(invNormEncabezado(parte)) === -1) partes.push(parte);
      });
      var obs = celda('observaciones');
      var estadoExcel = celda('estadoExcel');
      var estadoNorm = invNormEncabezado(estadoExcel);
      if (estadoExcel && ['porverificar', 'pendiente', 'faltaverificar',
          'sinverificar', 'porrevisar'].indexOf(estadoNorm) === -1) {
        obs = (obs ? obs + ' · ' : '') + 'Estado en Excel: ' + estadoExcel;
      }
      eq = {
        // Sin columna Equipo, el Tipo nombra al equipo (p. ej. Radio).
        equipo: partes.join(' ') || celda('tipoHardware'),
        tipoHardware: invNormalizarTipoHardware(celda('tipoHardware')),
        serieEsperada: celda('serieEsperada'),
        ubicacion: celda('ubicacion'),
        responsable: celda('responsable'),
        inventario: celda('inventario'),
        marca: celda('marca'),
        modelo: celda('modelo'),
        observaciones: obs
      };
    } else {
      eq = {
        equipo: String(fila[0] || '').trim(),
        serieEsperada: String(fila[1] || '').trim(),
        ubicacion: String(fila[2] || '').trim(),
        responsable: String(fila[3] || '').trim(),
        inventario: '', marca: '', modelo: '', observaciones: '', tipoHardware: ''
      };
    }
    if (!eq.equipo && !eq.serieEsperada && mapa) {
      for (var fi = 0; fi < fila.length; fi++) {
        var celdaFila = String(fila[fi] == null ? '' : fila[fi]).trim();
        if (celdaFila && String(encabezados[fi] || '').trim() !== '#') {
          eq.equipo = celdaFila.slice(0, 80);
          break;
        }
      }
    }
    if (eq.equipo || eq.serieEsperada) {
      // Fila original completa (293): todas las columnas tal como
      // venían (RAM, PROCESADOR, FUNCIONA, etc.), en orden y con
      // duplicados si los hubiera, para el reporte final.
      var totalColumnas = Math.max(encabezados.length, fila.length);
      var columnas = [];
      for (var ci = 0; ci < totalColumnas; ci++) {
        columnas.push({
          nombre: encabezados[ci] || ('Columna ' + (ci + 1)),
          valor: fila[ci] == null ? '' : String(fila[ci])
        });
      }
      eq.origenExcel = { hoja: '', encabezados: encabezados.slice(),
        columnas: columnas, fila: r + 1 };
      equipos.push(eq);
    }
  }
  return { equipos: equipos, conEncabezados: !!mapa,
    reconocidos: reconocidosMapa, encabezadoFuerte: fuerteMapa,
    encabezados: encabezados, filaEncabezado: mapa ? filaEnc + 1 : 0 };
}
// Hojas del workbook ([{ nombre, filas }]) -> equipos de TODAS las
// pestañas juntas, con el resultado por hoja para el resumen. En un
// Excel de varias pestañas solo se saltan las hojas sin encabezados
// reconocibles (portada/instrucciones); el de una sola hoja se lee
// como antes, incluido el respaldo posicional sin encabezados. El
// nombre de la pestaña es el tipo por defecto de sus equipos (la
// columna Tipo de la fila manda) y cada equipo lleva `hoja` para el
// desglose y la deduplicación entre pestañas.
function invEquiposDesdeHojas(hojas) {
  hojas = hojas || [];
  var multi = hojas.length > 1;
  var equipos = [], info = [];
  hojas.forEach(function (hoja) {
    var nombre = String((hoja && hoja.nombre) || '').trim() || 'Hoja';
    var parsed = invEquiposDesdeFilas(hoja && hoja.filas);
    var saltada = multi &&
      (!parsed.conEncabezados || !parsed.encabezadoFuerte);
    var tipoHoja = saltada ? '' : invTipoDesdeNombreHoja(nombre);
    var deHoja = saltada ? [] : parsed.equipos;
    deHoja.forEach(function (eq) {
      if (!eq.tipoHardware && tipoHoja) eq.tipoHardware = tipoHoja;
      if (!eq.equipo && eq.tipoHardware) eq.equipo = eq.tipoHardware;
      eq.hoja = nombre;
      if (eq.origenExcel) eq.origenExcel.hoja = nombre;
      equipos.push(eq);
    });
    info.push({ nombre: nombre, tipoHoja: tipoHoja,
      equipos: deHoja, total: deHoja.length,
      encabezados: parsed.encabezados || [],
      conEncabezados: parsed.conEncabezados,
      saltada: saltada,
      motivo: saltada ? 'sin encabezados reconocibles' : '' });
  });
  return { equipos: equipos, hojas: info,
    conEncabezados: info.some(function (h) { return h.conEncabezados; }) };
}
// Resumen de la importación para el aviso y el estado en pantalla.
// Una sola hoja (o CSV): el mensaje de siempre. Varias pestañas:
// total, desglose por pestaña y las saltadas por nombre.
function invMensajeImportacionExcel(res, infoHojas) {
  var duplicados = res && res.duplicados
    ? ', ' + res.duplicados + ' duplicado(s) por serie ya presente' : '';
  if (!infoHojas || infoHojas.length <= 1) {
    return 'Excel leído: ' + res.agregados + ' equipo(s) agregado(s)' +
      duplicados + '.';
  }
  var agregadosPorHoja = {};
  (res.porHoja || []).forEach(function (c) {
    agregadosPorHoja[c.nombre] = c.agregados;
  });
  var conEquipos = infoHojas.filter(function (h) {
    return !h.saltada && h.total > 0;
  });
  var saltadas = infoHojas.filter(function (h) { return h.saltada; });
  var desglose = conEquipos.map(function (h) {
    return h.nombre + ': ' + (agregadosPorHoja[h.nombre] || 0);
  });
  if (saltadas.length) {
    desglose.push('se saltó: ' + saltadas.map(function (h) {
      return h.nombre;
    }).join(', '));
  }
  return 'Excel leído: ' + res.agregados + ' equipo(s) agregado(s) de ' +
    conEquipos.length + (conEquipos.length === 1 ? ' pestaña' : ' pestañas') +
    (desglose.length ? ' (' + desglose.join('; ') + ')' : '') +
    duplicados + '.';
}
// Lee un archivo .xlsx/.csv con el parser de siempre y devuelve los
// equipos + el detalle por pestaña, sin tocar ningún inventario:
// así «crear desde Excel» puede validar el archivo ANTES de crear
// nada (si no es válido o no trae equipos, no queda huérfano).
async function invParseArchivoExcel(file) {
  var parsed, infoHojas = null;
  if (/\.csv$/i.test(file.name || '')) {
    parsed = invEquiposDesdeFilas(invParseCsv(await file.text()));
    parsed.equipos.forEach(function (eq) {
      eq.hoja = 'CSV';
      if (eq.origenExcel) eq.origenExcel.hoja = 'CSV';
    });
    infoHojas = [{ nombre: 'CSV', total: parsed.equipos.length,
      encabezados: parsed.encabezados || [], saltada: false,
      conEncabezados: parsed.conEncabezados }];
  } else {
    parsed = invEquiposDesdeHojas(
      await invParseXlsxHojas(await file.arrayBuffer()));
    infoHojas = parsed.hojas;
  }
  return { parsed: parsed, infoHojas: infoHojas };
}
function invMensajeSinEquiposExcel(infoHojas) {
  var saltadas = (infoHojas || []).filter(function (h) { return h.saltada; });
  return 'No se encontraron equipos en el archivo. Revisa que tenga columnas de Equipo/Modelo y Serie.' +
    (saltadas.length ? ' Se saltaron las pestañas sin encabezados: ' +
      saltadas.map(function (h) { return h.nombre; }).join(', ') + '.' : '');
}
function invFirmaArchivoExcel(file) {
  return [String((file && file.name) || ''), (file && file.size) || 0,
    (file && file.lastModified) || 0].join('|');
}
function invExcelBotonOcupado(id, ocupado) {
  var btn = document.getElementById(id);
  if (btn) btn.disabled = !!ocupado;
}
async function invSubirExcelArchivo(file) {
  var status = document.getElementById('invExcelStatus');
  if (!file) return null;
  if (invSubiendoExcel) {
    // Doble disparo del selector (297): la segunda importación del
    // mismo archivo se ignora; la deduplicación ya cubría las filas
    // con origen/serie real, pero las de serie de relleno sin origen
    // se habrían duplicado.
    if (status) status.textContent = 'Ya se está importando un Excel: espera a que termine.';
    return null;
  }
  invSubiendoExcel = true;
  invExcelBotonOcupado('btnInvExcel', true);
  try {
    var lectura = await invParseArchivoExcel(file);
    var parsed = lectura.parsed, infoHojas = lectura.infoHojas;
    if (!parsed.equipos.length) {
      var sinEquipos = invMensajeSinEquiposExcel(infoHojas);
      if (status) status.textContent = sinEquipos;
      showToast('No se encontraron equipos en el archivo.');
      return parsed;
    }
    var res = invImportarEquipos(parsed.equipos, null, infoHojas);
    var msg = invMensajeImportacionExcel(res, infoHojas);
    if (status) status.textContent = msg;
    showToast(msg);
    return { equipos: parsed.equipos, agregados: res.agregados,
      duplicados: res.duplicados, porHoja: res.porHoja,
      hojas: infoHojas, mensaje: msg };
  } catch (e) {
    var err = 'No se pudo leer el Excel: ' + (e && e.message ? e.message : 'archivo no válido');
    if (status) status.textContent = err;
    showToast(err);
    return null;
  } finally {
    invSubiendoExcel = false;
    invExcelBotonOcupado('btnInvExcel', false);
  }
}
// ---- Crear inventario directo desde Excel (296): elegir archivo ->
// se parsea y valida primero -> nombre editable (por defecto el del
// archivo sin extensión; si escribió nombre/área/fecha en «Nuevo
// inventario», esos mandan) -> se crea y se importan todas las
// pestañas con el parser/deduplicación/origen de siempre -> queda
// abierto con el resumen. Cancelar (archivo o nombre), archivo
// inválido o sin equipos: no se crea ningún inventario vacío.
function invNombreDesdeArchivo(nombreArchivo) {
  var base = String(nombreArchivo == null ? '' : nombreArchivo)
    .split(/[\\/]/).pop().replace(/\.(xlsx|csv)$/i, '').trim();
  return base || 'Inventario desde Excel';
}
function invMensajeCrearDesdeExcel(nombre, res, infoHojas) {
  var agregadosPorHoja = {};
  (res.porHoja || []).forEach(function (c) {
    agregadosPorHoja[c.nombre] = c.agregados;
  });
  var conEquipos = (infoHojas || []).filter(function (h) {
    return !h.saltada && h.total > 0;
  });
  var saltadas = (infoHojas || []).filter(function (h) { return h.saltada; });
  var desglose = conEquipos.map(function (h) {
    return h.nombre + ': ' + (agregadosPorHoja[h.nombre] || 0);
  });
  if (saltadas.length) {
    desglose.push('se saltó: ' + saltadas.map(function (h) {
      return h.nombre;
    }).join(', '));
  }
  var duplicados = res.duplicados
    ? ', ' + res.duplicados + ' duplicado(s) por serie ya presente' : '';
  return 'Inventario «' + nombre + '» creado desde Excel: ' +
    res.agregados + ' equipo(s) de ' + conEquipos.length +
    (conEquipos.length === 1 ? ' pestaña' : ' pestañas') +
    (desglose.length ? ' (' + desglose.join('; ') + ')' : '') +
    duplicados + '. Ya quedó abierto para verificar o compartir.';
}
async function invCrearInventarioDesdeExcelArchivo(file, opciones) {
  opciones = opciones || {};
  var status = document.getElementById('invCrearExcelStatus');
  function avisar(msg) {
    if (status) status.textContent = msg;
    showToast(msg);
  }
  if (invCreandoDesdeExcel) {
    // Vuelo único (297): un segundo disparo del selector mientras el
    // primero parsea, espera el nombre o importa no crea otro
    // inventario.
    if (status) status.textContent = 'Ya se está creando el inventario desde el Excel: espera a que termine.';
    return null;
  }
  if (file && invUltimaCreacionExcel &&
      invUltimaCreacionExcel.firma === invFirmaArchivoExcel(file) &&
      Date.now() - invUltimaCreacionExcel.en < 3000) {
    // La misma selección repetida justo al terminar (297): es el eco
    // del selector, no una segunda creación pedida.
    if (status) status.textContent = 'Ese archivo ya se acaba de importar: no se creó otro inventario.';
    return null;
  }
  invCreandoDesdeExcel = true;
  invExcelBotonOcupado('btnInvCrearExcel', true);
  try {
    var resultado = await invCrearInventarioDesdeExcelInterno(file, opciones, avisar);
    if (file && resultado && resultado.inventario) {
      // Solo una creación lograda deja firma: cancelar o fallar y
      // reintentar el mismo archivo enseguida sigue permitido.
      invUltimaCreacionExcel = { firma: invFirmaArchivoExcel(file), en: Date.now() };
    }
    return resultado;
  } finally {
    invCreandoDesdeExcel = false;
    invExcelBotonOcupado('btnInvCrearExcel', false);
  }
}
async function invCrearInventarioDesdeExcelInterno(file, opciones, avisar) {
  var status = document.getElementById('invCrearExcelStatus');
  if (!file) {
    avisar('Creación cancelada: no se creó ningún inventario.');
    return null;
  }
  if (!/\.(xlsx|csv)$/i.test(file.name || '')) {
    avisar('Ese archivo no es un Excel válido: elige un .xlsx o .csv. No se creó ningún inventario.');
    return null;
  }
  var inv = null;
  try {
    var lectura = await invParseArchivoExcel(file);
    var parsed = lectura.parsed, infoHojas = lectura.infoHojas;
    if (!parsed.equipos.length) {
      avisar(invMensajeSinEquiposExcel(infoHojas) +
        ' No se creó ningún inventario.');
      return null;
    }
    var nombreForm = String((document.getElementById('fInvNombre') || {}).value || '').trim();
    var nombreDefecto = String(opciones.nombreDefecto || '').trim() ||
      nombreForm || invNombreDesdeArchivo(file.name);
    var nombre;
    if (opciones.nombre != null) {
      nombre = String(opciones.nombre).trim();
    } else {
      var conEquipos = infoHojas.filter(function (h) {
        return !h.saltada && h.total > 0;
      }).length;
      var confirmar = typeof opciones.confirmarNombre === 'function'
        ? opciones.confirmarNombre : showPrompt;
      nombre = await confirmar(
        'Se encontraron ' + parsed.equipos.length + ' equipo(s) en ' +
        conEquipos + (conEquipos === 1 ? ' pestaña' : ' pestañas') +
        '. Nombre del inventario (puedes editarlo):', nombreDefecto);
      if (nombre == null) {
        avisar('Creación cancelada: no se creó ningún inventario.');
        return null;
      }
      nombre = String(nombre).trim() || nombreDefecto;
    }
    if (!nombre) nombre = nombreDefecto;
    var fecha = String(opciones.fecha ||
      (document.getElementById('fInvFecha') || {}).value || '').trim() || hoyISO();
    var area = opciones.area != null ? String(opciones.area).trim()
      : String((document.getElementById('fInvArea') || {}).value || '').trim();
    inv = invCrear(nombre, fecha, area);
    if (!inv) {
      avisar('No se pudo crear el inventario: no quedó ninguno nuevo.');
      return null;
    }
    var res = invImportarEquipos(parsed.equipos, inv.id, infoHojas);
    if (!res.agregados) {
      await invEliminarInventario(inv.id);
      avisar('El archivo no dejó equipos para agregar: no se creó ningún inventario.');
      return null;
    }
    invSeleccionar(inv.id);
    ['fInvNombre', 'fInvArea'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = '';
    });
    var msg = invMensajeCrearDesdeExcel(inv.nombre, res, infoHojas);
    if (status) status.textContent = msg;
    var statusDetalle = document.getElementById('invExcelStatus');
    if (statusDetalle) statusDetalle.textContent = msg;
    showToast(msg);
    return { inventario: inv, equipos: parsed.equipos,
      agregados: res.agregados, duplicados: res.duplicados,
      porHoja: res.porHoja, hojas: infoHojas, mensaje: msg };
  } catch (e) {
    if (inv) { try { await invEliminarInventario(inv.id); } catch (e2) {} }
    var err = 'No se pudo crear el inventario desde el Excel: ' +
      (e && e.message ? e.message : 'archivo no válido') +
      '. No se creó ningún inventario.';
    avisar(err);
    return null;
  }
}
// ---- Reporte de lo verificado (Excel y PDF con fotos).
// Excel final (293): si el inventario vino de un Excel subido, el
// reporte reproduce sus mismas pestañas y columnas en el mismo
// orden, con los valores originales conservados en cada equipo, y
// agrega ESTADO y FOTO al final de cada pestaña. Los equipos
// agregados a mano van a la pestaña de su tipo (o una propia) con
// las columnas de esa pestaña llenadas desde los campos de la app.
// Sin Excel de origen (inventario a mano o importado antes de la
// esta versión), una pestaña por tipo de equipo.
var INV_REPORTE_COLUMNAS_BASE = ['Equipo / modelo', 'Tipo', 'Marca', 'Modelo',
  'Serie esperada', 'Serie capturada', 'Ubicación', 'Procedencia',
  'Responsable', 'No. inventario', 'Observaciones'];
function invReporteEstadoTexto(it) {
  var texto = INV_ESTADO_LABEL[it.estado] || it.estado || 'Falta verificar';
  if (it.estado === 'diferencia' && it.serieCapturada) {
    texto += ' · serie capturada: ' + it.serieCapturada;
  }
  if (it.verificadoPor || it.verificadoEn) {
    texto += ' — ' + (it.verificadoPor || '') +
      (it.verificadoEn ? ' · ' + fmtDate(it.verificadoEn) : '');
  }
  return texto;
}
function invReporteFilaGenerica(inv, it) {
  return [it.equipo || '', invTipoHardwareDe(it) || '—',
    it.marca || '', it.modelo || '',
    it.serieEsperada || '', it.serieCapturada || '',
    it.ubicacion || '', invProcedenciaEtiqueta(inv, it),
    it.responsable || '', it.inventario || '', it.observaciones || ''];
}
function invReporteFilas(inv, items) {
  var headers = INV_REPORTE_COLUMNAS_BASE.concat(['ESTADO', 'FOTO']);
  var rows = (items || []).map(function (it) {
    return invReporteFilaGenerica(inv, it).concat([
      invReporteEstadoTexto(it), it.foto ? 'Sí' : 'No']);
  });
  return { headers: headers, rows: rows };
}
// Nombre de pestaña para un tipo cuando no hay pestaña de origen:
// plural como en el archivo de Gerardo (Radios, Impresoras…).
function invReporteNombrePestanaTipo(tipo) {
  var t = invNormalizarTipoHardware(tipo);
  var mapa = {
    'Computadora/Laptop': 'Computadoras y laptops',
    'Impresora': 'Impresoras', 'Radio': 'Radios', 'Mochila': 'Mochilas',
    'Mouse': 'Mouse', 'Teclado': 'Teclados',
    'Escáner de pistola': 'Escáneres de pistola', 'Otro': 'Otros',
    'Cable': 'Cables', 'Adaptador': 'Adaptadores',
    'Nobreak': 'Nobreaks', 'No break': 'Nobreaks', 'UPS': 'Nobreaks',
    'Periferico': 'Periféricos', 'Periférico': 'Periféricos'
  };
  if (!t) return 'Sin tipo';
  if (mapa[t]) return mapa[t];
  if (/s$/i.test(t)) return t;
  if (/[aeiouáéíóú]$/i.test(t)) return t + 's';
  return t + 'es';
}
function invReporteAnchoColumna(encabezado) {
  var n = invNormEncabezado(encabezado);
  var anchos = {
    '': 14, departamento: 20, area: 18, usuario: 20, responsable: 20,
    tipo: 16, equipo: 26, adaptador: 24, marca: 16, modelo: 20,
    serie: 24, serieesperada: 24, seriecapturada: 24, ram: 12,
    almacenamiento: 18, procesador: 22, so: 14, cargador: 14,
    funciona: 12, observaciones: 36, ubicacion: 20, procedencia: 20,
    noinvetario: 16, noinvetario2: 16, inventario: 16,
    estado: 38, foto: 28
  };
  if (String(encabezado || '').trim() === '#') return 6;
  if (n === 'equipomodelo') return 28;
  if (n === 'noinventario') return 16;
  return anchos[n] || Math.min(30, Math.max(13,
    String(encabezado || '').length + 4));
}
// Valor de un equipo agregado a mano en una columna de la pestaña
// de origen, llenado lo mejor posible desde los campos de la app.
function invReporteValorManual(inv, it, encabezado, numero) {
  var n = invNormEncabezado(encabezado);
  if (String(encabezado || '').trim() === '#') return numero;
  if (n === 'departamento' || n === 'area' || n === 'ubicacion') {
    return it.ubicacion || (inv ? inv.area || '' : '');
  }
  if (n === 'procedencia') return invProcedenciaEtiqueta(inv, it);
  if (n === 'usuario' || n === 'responsable') return it.responsable || '';
  if (n === 'tipo' || n === 'tipohardware' || n === 'categoria') {
    return invTipoHardwareDe(it);
  }
  if (n === 'equipo' || n === 'adaptador' || n === 'dispositivo' ||
      n === 'articulo' || n === 'equipomodelo') return it.equipo || '';
  if (n === 'marca') return it.marca || '';
  if (n === 'modelo') return it.modelo || '';
  if (n === 'serie' || n === 'serieesperada' || n === 'seriecapturada') {
    return it.serieCapturada || it.serieEsperada || '';
  }
  if (n === 'observaciones' || n === 'observacion' || n === 'notas') {
    return it.observaciones || '';
  }
  if (n === 'funciona') {
    if (it.estado === 'verificado') return 'Sí';
    if (it.estado === 'no_encontrado') return 'No';
    return '';
  }
  if (n === 'inventario' || n === 'noinventario') return it.inventario || '';
  if (n === 'estado') return INV_ESTADO_LABEL[it.estado] || it.estado || '';
  return '';
}
// Pestaña de origen que corresponde a un equipo a mano, por tipo.
function invReporteHojaParaManual(hojas, it) {
  var tipo = invNormalizarTipoHardware(invTipoHardwareDe(it));
  var normTipo = invNormEncabezado(tipo);
  var candidatos = [];
  if (tipo === 'Computadora/Laptop') {
    candidatos = ['equipos', 'computadoras', 'laptops', 'computadorasy laptops'];
  } else if (tipo === 'Radio') candidatos = ['radios'];
  else if (normTipo === 'cable') candidatos = ['cables'];
  else if (normTipo === 'adaptador') candidatos = ['adaptadores'];
  else if (normTipo === 'nobreak' || normTipo === 'nobreaks' ||
      normTipo === 'ups') candidatos = ['nobreaks', 'nobreak', 'ups'];
  else if (['Impresora', 'Mouse', 'Teclado', 'Escáner de pistola',
      'Mochila'].indexOf(tipo) !== -1 || normTipo === 'periferico') {
    candidatos = ['perifericos', 'periferico'];
  }
  candidatos = candidatos.map(invNormEncabezado);
  var encontrada = null;
  hojas.forEach(function (h) {
    if (encontrada || !h.esOriginal) return;
    var nombreNorm = invNormEncabezado(h.nombre);
    var singularNorm = invNormEncabezado(invSingularTipoHoja(h.nombre));
    if (candidatos.indexOf(nombreNorm) !== -1 ||
        (normTipo && (nombreNorm === normTipo || singularNorm === normTipo))) {
      encontrada = h;
    }
  });
  return encontrada;
}
function invReporteHojas(inv, items) {
  items = items || [];
  var hojas = [], porNombre = {};
  function agregarHoja(nombre, encabezados, esOriginal) {
    var clave = String(nombre || '').trim().toLowerCase();
    if (porNombre[clave]) {
      var previa = porNombre[clave];
      if ((encabezados || []).length > previa.encabezados.length) {
        previa.encabezados = encabezados.slice();
      }
      return previa;
    }
    var hoja = { nombre: String(nombre || '').trim() || 'Inventario',
      encabezados: (encabezados || []).slice(),
      esOriginal: !!esOriginal, items: [] };
    hojas.push(hoja);
    porNombre[clave] = hoja;
    return hoja;
  }
  // 1) Pestañas del archivo subido, en su orden y con sus columnas.
  ((inv && inv.excelHojas) || []).forEach(function (h) {
    if (h && h.nombre && h.encabezados && h.encabezados.length) {
      agregarHoja(h.nombre, h.encabezados, true);
    }
  });
  // Equipos con origen cuya estructura no quedó en el inventario
  // (importados antes de guardar la estructura): su pestaña entra
  // en el orden en que aparecen.
  items.forEach(function (it) {
    var o = it && it.origenExcel;
    if (o && o.hoja && o.encabezados && o.encabezados.length) {
      var encabezadosItem = o.encabezados.slice();
      (o.columnas || []).forEach(function (c, i) {
        if (i >= encabezadosItem.length) {
          encabezadosItem.push(c.nombre || ('Columna ' + (i + 1)));
        }
      });
      agregarHoja(o.hoja, encabezadosItem, true);
    }
  });
  var hayOriginales = hojas.some(function (h) { return h.esOriginal; });
  var sinAsignar = [];
  items.forEach(function (it) {
    var o = it && it.origenExcel;
    var hoja = o && o.hoja ? porNombre[String(o.hoja).trim().toLowerCase()] : null;
    if (hoja && hoja.esOriginal) hoja.items.push(it);
    else sinAsignar.push(it);
  });
  // 2) A mano / sin origen: a la pestaña de su tipo o una propia.
  sinAsignar.forEach(function (it) {
    var hoja = hayOriginales ? invReporteHojaParaManual(hojas, it) : null;
    if (!hoja) {
      hoja = agregarHoja(invReporteNombrePestanaTipo(invTipoHardwareDe(it)),
        INV_REPORTE_COLUMNAS_BASE, false);
    }
    hoja.items.push(it);
  });
  if (!hojas.length) {
    agregarHoja('Inventario', INV_REPORTE_COLUMNAS_BASE, false);
  }
  // Orden dentro de cada pestaña: los del archivo en su fila
  // original; los agregados a mano después, por fecha de alta.
  hojas.forEach(function (hoja) {
    hoja.items.sort(function (a, b) {
      var fa = a.origenExcel && a.origenExcel.fila;
      var fb = b.origenExcel && b.origenExcel.fila;
      if (fa && fb) return fa - fb;
      if (fa) return -1;
      if (fb) return 1;
      return (a.createdAt || 0) - (b.createdAt || 0);
    });
  });
  // 3) Filas listas para el escritor: columnas originales + ESTADO
  // y FOTO; la foto va incrustada en su celda, con alto de fila.
  return hojas.map(function (hoja) {
    var headers = hoja.encabezados.concat(['ESTADO', 'FOTO']);
    var colFoto = headers.length - 1;
    var rows = [], images = [], rowHeights = {};
    var maxNumero = 0;
    hoja.items.forEach(function (it) {
      var o = it.origenExcel;
      if (o && o.columnas) {
        o.columnas.forEach(function (c) {
          if (String(c.nombre || '').trim() === '#') {
            var num = parseInt(c.valor, 10);
            if (!isNaN(num) && num > maxNumero) maxNumero = num;
          }
        });
      }
    });
    hoja.items.forEach(function (it, idx) {
      var filaExcel = idx + 2;
      var valores;
      var o = it.origenExcel;
      if (hoja.esOriginal && o && o.columnas &&
          String(o.hoja || '').trim().toLowerCase() ===
            hoja.nombre.trim().toLowerCase()) {
        // Valores originales, por nombre de columna (con duplicados
        // en orden) para que un cambio de columnas no los mueva.
        var porColumna = {};
        o.columnas.forEach(function (c) {
          var clave = String(c.nombre || '');
          if (!porColumna[clave]) porColumna[clave] = [];
          porColumna[clave].push(c.valor == null ? '' : String(c.valor));
        });
        valores = hoja.encabezados.map(function (h) {
          var lista = porColumna[String(h || '')];
          return lista && lista.length ? lista.shift() : '';
        });
      } else if (hoja.esOriginal) {
        maxNumero++;
        valores = hoja.encabezados.map(function (h) {
          return invReporteValorManual(inv, it, h, maxNumero);
        });
      } else {
        valores = invReporteFilaGenerica(inv, it);
      }
      var imagen = it.foto ? xlsxImagenDesdeDataUrl(it.foto) : null;
      valores.push(invReporteEstadoTexto(it));
      valores.push(it.foto && !imagen ? 'Sí (no se pudo incrustar)' : '');
      rows.push(valores);
      if (imagen) {
        images.push({ row: idx + 1, col: colFoto, bytes: imagen.bytes,
          ext: imagen.ext, widthPx: imagen.widthPx,
          heightPx: imagen.heightPx });
        rowHeights[filaExcel] = Math.max(30,
          Math.round(imagen.heightPx * 0.75) + 8);
      }
    });
    return { nombre: hoja.nombre, headers: headers, rows: rows,
      images: images, rowHeights: rowHeights,
      colWidths: headers.map(invReporteAnchoColumna),
      esOriginal: hoja.esOriginal, total: hoja.items.length };
  });
}
function invReporteXlsxBlob(inv, items) {
  return buildXlsxWorkbook(invReporteHojas(inv, items));
}
function invReporteTexto(inv, items) {
  var r = invResumen(items);
  var lineas = ['📦 Inventario: ' + (inv.nombre || ''),
    'Fecha: ' + (inv.fecha || '') + (inv.area ? ' · Área/sucursal: ' + inv.area : ''),
    invAvanceTexto(r)];
  var faltan = (items || []).filter(function (it) { return it.estado === 'pendiente'; });
  if (faltan.length) {
    lineas.push('', 'Faltan por verificar:');
    faltan.forEach(function (it) {
      lineas.push('• ' + (it.equipo || 'Equipo') + (it.serieEsperada ? ' (serie ' + it.serieEsperada + ')' : ''));
    });
  }
  var dif = (items || []).filter(function (it) { return it.estado === 'diferencia'; });
  if (dif.length) {
    lineas.push('', '⚠️ Diferencias de serie:');
    dif.forEach(function (it) {
      lineas.push('• ' + (it.equipo || 'Equipo') + ': esperada ' + (it.serieEsperada || '—') +
        ', capturada ' + (it.serieCapturada || '—'));
    });
  }
  var noEnc = (items || []).filter(function (it) { return it.estado === 'no_encontrado'; });
  if (noEnc.length) {
    lineas.push('', 'No encontrados:');
    noEnc.forEach(function (it) {
      lineas.push('• ' + (it.equipo || 'Equipo') + (it.serieEsperada ? ' (serie ' + it.serieEsperada + ')' : ''));
    });
  }
  lineas.push('', 'Reporte generado con Checklist de Soporte.');
  return lineas.join('\n');
}
async function invReportePdfBlob(inv, items) {
  var r = invResumen(items);
  var rows = [];
  var images = {};
  function row(t, f, s, img) { rows.push({ t: pdfSafe(t), f: f || 'F1', s: s || 11, img: img || null }); }
  row('Checklist de Soporte', 'F2', 18);
  row('Inventario: ' + (inv.nombre || ''), 'F2', 14);
  row('Fecha: ' + (inv.fecha || '') + (inv.area ? '  ·  Área/sucursal: ' + inv.area : ''), 'F1', 11);
  if (inv.creadoPorNombre) row('Creado por: ' + inv.creadoPorNombre, 'F1', 11);
  row(invAvanceTexto(r), 'F2', 12);
  row('', 'F1', 11);
  var marca = { verificado: '[OK] ', diferencia: '[!] ', no_encontrado: '[X] ', pendiente: '[ ] ' };
  for (var i = 0; i < (items || []).length; i++) {
    var it = items[i];
    wrapText((marca[it.estado] || '[ ] ') + (it.equipo || 'Equipo') +
      ' — ' + (INV_ESTADO_LABEL[it.estado] || it.estado), 78)
      .forEach(function (ln) { row(ln, 'F2', 11); });
    var detalle = [];
    if (invTipoHardwareDe(it)) detalle.push('Tipo: ' + invTipoHardwareDe(it));
    if (it.serieEsperada) detalle.push('Serie esperada: ' + it.serieEsperada);
    if (it.serieCapturada) detalle.push('Serie capturada: ' + it.serieCapturada +
      (it.estado === 'diferencia' ? ' (NO COINCIDE)' : ''));
    if (it.ubicacion) detalle.push('Ubicación: ' + it.ubicacion);
    if (it.responsable) detalle.push('Responsable: ' + it.responsable);
    if (it.inventario) detalle.push('No. inventario: ' + it.inventario);
    if (it.observaciones) detalle.push('Observaciones: ' + it.observaciones);
    if (it.verificadoPor) detalle.push('Verificado por: ' + it.verificadoPor +
      (it.verificadoEn ? ' · ' + fmtDate(it.verificadoEn) : ''));
    detalle.forEach(function (d) {
      wrapText('    ' + d, 82).forEach(function (ln) { row(ln, 'F1', 10); });
    });
    if (it.foto) {
      var jpg = null;
      try { jpg = await dataUrlToJpeg(it.foto, 400); } catch (e) { jpg = null; }
      if (jpg && jpg.bytes) {
        var nombre = 'inv' + i;
        images[nombre] = jpg;
        var w = 200;
        var h = Math.min(200, Math.round(w * (jpg.h || 1) / (jpg.w || 1)));
        row('    Foto del equipo:', 'F1', 10, { name: nombre, w: w, h: h });
      } else {
        row('    Foto del equipo: sí (no se pudo incrustar)', 'F1', 10);
      }
    }
    row('', 'F1', 10);
  }
  row('Generado el ' + fmtDate(Date.now()) + ' — Checklist de Soporte', 'F1', 10);
  return assemblePdf(rows, images);
}
function invReporteNombre(inv, ext) {
  return 'inventario-' + (cleanName(inv.nombre) || 'equipos') + '.' + ext;
}
async function invCompartirReporte(via) {
  var inv = invFind(invSeleccionado);
  if (!inv) { showToast('Abre un inventario para generar su reporte.'); return; }
  var items = invItemsDe(inv.id);
  var texto = invReporteTexto(inv, items);
  if (via === 'xlsx') {
    var blob = invReporteXlsxBlob(inv, items);
    var name = invReporteNombre(inv, 'xlsx');
    try {
      var Plugins = window.Capacitor && window.Capacitor.Plugins;
      if (!Plugins || !Plugins.Filesystem || !Plugins.Share) throw new Error('share-no-disponible');
      var base64 = await blobToBase64(blob);
      var saved = await Plugins.Filesystem.writeFile({ path: name, data: base64, directory: 'CACHE' });
      await Plugins.Share.share({
        title: 'Checklist de Soporte', text: texto, url: saved.uri,
        dialogTitle: 'Reporte de inventario (Excel)'
      });
    } catch (e) {
      try {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name;
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
        showToast('Excel descargado: ' + name + '. Compártelo por WhatsApp o correo desde tus archivos.');
      } catch (e2) { showToast('No se pudo generar el Excel del reporte.'); }
    }
    return;
  }
  var pdfBlob = await invReportePdfBlob(inv, items);
  var out = { blob: pdfBlob, name: invReporteNombre(inv, 'pdf') };
  await compartirPdfDoc(out, texto, via === 'mail' ? 'mail' : (via === 'wa' ? 'wa' : 'pdf'),
    'Reporte de inventario: ' + (inv.nombre || ''));
}
// ---- Etiquetas Word 56 × 25 mm para rollo (288) ----
// Una etiqueta por página, tamaño de página exacto para impresora de
// rollo: REVISADO, fecha y hora, nombre de quien revisó, procedencia
// (área/sucursal del inventario, 290), equipo y serie en letra chica
// y QR al registro público del equipo. El .docx y el QR se generan en
// la app, sin dependencias y sin internet.
// Codificador QR (modo byte, corrección M, versiones 1-10): la URL del
// registro (~74 caracteres) cabe en la versión 5.
var QR_M_TABLA = [null,
  { total: 26, ec: 10, bloques: 1, centros: [], resto: 0 },
  { total: 44, ec: 16, bloques: 1, centros: [6, 18], resto: 7 },
  { total: 70, ec: 26, bloques: 1, centros: [6, 22], resto: 7 },
  { total: 100, ec: 18, bloques: 2, centros: [6, 26], resto: 7 },
  { total: 134, ec: 24, bloques: 2, centros: [6, 30], resto: 7 },
  { total: 172, ec: 16, bloques: 4, centros: [6, 34], resto: 7 },
  { total: 196, ec: 18, bloques: 4, centros: [6, 22, 38], resto: 0 },
  { total: 242, ec: 22, bloques: 4, centros: [6, 24, 42], resto: 0 },
  { total: 292, ec: 22, bloques: 5, centros: [6, 26, 46], resto: 0 },
  { total: 346, ec: 26, bloques: 5, centros: [6, 28, 50], resto: 0 }
];
var QR_GF_EXP = [], QR_GF_LOG = [];
(function () {
  var x = 1;
  for (var i = 0; i < 255; i++) {
    QR_GF_EXP[i] = x; QR_GF_LOG[x] = i;
    x <<= 1; if (x & 0x100) x ^= 0x11d;
  }
  for (var j = 255; j < 512; j++) QR_GF_EXP[j] = QR_GF_EXP[j - 255];
})();
function qrGfMul(a, b) {
  return (!a || !b) ? 0 : QR_GF_EXP[QR_GF_LOG[a] + QR_GF_LOG[b]];
}
function qrRsResto(datos, ecLen) {
  var gen = [1];
  for (var i = 0; i < ecLen; i++) {
    var nuevo = new Array(gen.length + 1).fill(0);
    for (var j = 0; j < gen.length; j++) {
      nuevo[j] ^= gen[j];
      nuevo[j + 1] ^= qrGfMul(gen[j], QR_GF_EXP[i]);
    }
    gen = nuevo;
  }
  var resto = new Array(ecLen).fill(0);
  datos.forEach(function (b) {
    var factor = b ^ resto.shift();
    resto.push(0);
    for (var k = 0; k < ecLen; k++) resto[k] ^= qrGfMul(gen[k + 1], factor);
  });
  return resto;
}
function qrDatosCodewords(bytes, version) {
  var t = QR_M_TABLA[version];
  var dataLen = t.total - t.ec * t.bloques;
  var bits = [];
  function push(valor, n) {
    for (var i = n - 1; i >= 0; i--) bits.push((valor >>> i) & 1);
  }
  push(0x4, 4); // modo byte
  push(bytes.length, version >= 10 ? 16 : 8);
  bytes.forEach(function (b) { push(b, 8); });
  var capacidad = dataLen * 8;
  push(0, Math.min(4, capacidad - bits.length));
  while (bits.length % 8) bits.push(0);
  var datos = [];
  for (var i = 0; i < bits.length; i += 8) {
    var v = 0;
    for (var j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    datos.push(v);
  }
  for (var p = 0; datos.length < dataLen; p++) datos.push(p % 2 ? 0x11 : 0xec);
  return datos;
}
function qrCodewords(texto) {
  var bytes = Array.from(new TextEncoder().encode(String(texto)));
  var version = 0;
  for (var v = 1; v <= 10; v++) {
    var t = QR_M_TABLA[v];
    var dataLen = t.total - t.ec * t.bloques;
    if (4 + (v >= 10 ? 16 : 8) + bytes.length * 8 <= dataLen * 8) { version = v; break; }
  }
  if (!version) throw new Error('El texto del QR es demasiado largo.');
  var tabla = QR_M_TABLA[version];
  var datos = qrDatosCodewords(bytes, version);
  var cortoLen = Math.floor(datos.length / tabla.bloques);
  var largos = datos.length % tabla.bloques;
  var bloques = [], pos = 0, i, j;
  for (i = 0; i < tabla.bloques; i++) {
    var len = cortoLen + (i >= tabla.bloques - largos ? 1 : 0);
    var bloque = datos.slice(pos, pos + len); pos += len;
    bloques.push({ datos: bloque, ec: qrRsResto(bloque, tabla.ec) });
  }
  var salida = [];
  var maxLen = cortoLen + (largos ? 1 : 0);
  for (i = 0; i < maxLen; i++) {
    bloques.forEach(function (b) { if (i < b.datos.length) salida.push(b.datos[i]); });
  }
  for (j = 0; j < tabla.ec; j++) {
    bloques.forEach(function (b) { salida.push(b.ec[j]); });
  }
  var bits = [];
  salida.forEach(function (b) {
    for (var k = 7; k >= 0; k--) bits.push((b >>> k) & 1);
  });
  for (var r = 0; r < tabla.resto; r++) bits.push(0);
  return { version: version, bits: bits };
}
function qrMatriz(texto) {
  var cod = qrCodewords(texto);
  var version = cod.version;
  var size = version * 4 + 17;
  var mod = [], func = [];
  for (var y = 0; y < size; y++) {
    mod.push(new Array(size).fill(false));
    func.push(new Array(size).fill(false));
  }
  function setF(x, yy, oscuro) {
    if (x >= 0 && x < size && yy >= 0 && yy < size) {
      mod[yy][x] = !!oscuro; func[yy][x] = true;
    }
  }
  function bit(v, i) { return ((v >>> i) & 1) !== 0; }
  // Temporización
  for (var i = 0; i < size; i++) {
    setF(6, i, i % 2 === 0);
    setF(i, 6, i % 2 === 0);
  }
  // Patrones de búsqueda (con separador blanco)
  [[3, 3], [size - 4, 3], [3, size - 4]].forEach(function (c) {
    for (var dy = -4; dy <= 4; dy++) {
      for (var dx = -4; dx <= 4; dx++) {
        var dist = Math.max(Math.abs(dx), Math.abs(dy));
        setF(c[0] + dx, c[1] + dy, dist !== 2 && dist !== 4);
      }
    }
  });
  // Patrones de alineación
  var centros = QR_M_TABLA[version].centros;
  centros.forEach(function (cy, iy) {
    centros.forEach(function (cx, ix) {
      var esquina = (ix === 0 && iy === 0) ||
        (ix === 0 && iy === centros.length - 1) ||
        (ix === centros.length - 1 && iy === 0);
      if (esquina) return;
      for (var dy = -2; dy <= 2; dy++) {
        for (var dx = -2; dx <= 2; dx++) {
          setF(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    });
  });
  // Información de versión (7 en adelante)
  if (version >= 7) {
    var remV = version;
    for (var vi = 0; vi < 12; vi++) remV = (remV << 1) ^ ((remV >>> 11) * 0x1f25);
    var bitsV = (version << 12) | remV;
    for (var vj = 0; vj < 18; vj++) {
      var oscuroV = bit(bitsV, vj);
      setF(size - 11 + (vj % 3), Math.floor(vj / 3), oscuroV);
      setF(Math.floor(vj / 3), size - 11 + (vj % 3), oscuroV);
    }
  }
  // Reservar formato (se dibuja al final) y módulo oscuro
  function dibujarFormato(mascara) {
    var datosF = mascara; // corrección M = 00
    var rem = datosF;
    for (var i2 = 0; i2 < 10; i2++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    var bitsF = ((datosF << 10) | rem) ^ 0x5412;
    var i3;
    for (i3 = 0; i3 <= 5; i3++) setF(8, i3, bit(bitsF, i3));
    setF(8, 7, bit(bitsF, 6));
    setF(8, 8, bit(bitsF, 7));
    setF(7, 8, bit(bitsF, 8));
    for (i3 = 9; i3 < 15; i3++) setF(14 - i3, 8, bit(bitsF, i3));
    for (i3 = 0; i3 < 8; i3++) setF(size - 1 - i3, 8, bit(bitsF, i3));
    for (i3 = 8; i3 < 15; i3++) setF(8, size - 15 + i3, bit(bitsF, i3));
    setF(8, size - 8, true);
  }
  dibujarFormato(0);
  // Datos en zigzag, máscara 0: invertir si (x + y) es par
  var idx = 0;
  for (var right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (var vert = 0; vert < size; vert++) {
      for (var j2 = 0; j2 < 2; j2++) {
        var x = right - j2;
        var arriba = ((right + 1) & 2) === 0;
        var yy = arriba ? size - 1 - vert : vert;
        if (!func[yy][x]) {
          var oscuro = idx < cod.bits.length ? cod.bits[idx] === 1 : false;
          idx++;
          if ((x + yy) % 2 === 0) oscuro = !oscuro;
          mod[yy][x] = oscuro;
        }
      }
    }
  }
  dibujarFormato(0);
  return { version: version, size: size, modulos: mod };
}
// PNG de 1 bit (blanco y negro) sin canvas: zlib con bloques STORED.
function adler32(bytes) {
  var a = 1, b = 0;
  for (var i = 0; i < bytes.length; i++) {
    a = (a + bytes[i]) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}
function u32be(n) {
  return new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
}
function pngChunk(tipo, datos) {
  var enc = new TextEncoder();
  var tipoB = enc.encode(tipo);
  return concatBytes([u32be(datos.length), tipoB, datos,
    u32be(crc32(concatBytes([tipoB, datos])))]);
}
function qrPngBytes(texto, escala) {
  var qr = qrMatriz(texto);
  escala = escala || 8;
  var borde = 4;
  var dim = (qr.size + borde * 2) * escala;
  var rowBytes = Math.ceil(dim / 8);
  var raw = new Uint8Array(dim * (1 + rowBytes)).fill(0xff);
  for (var y = 0; y < dim; y++) raw[y * (1 + rowBytes)] = 0; // filtro: ninguno
  for (var my = 0; my < qr.size; my++) {
    for (var mx = 0; mx < qr.size; mx++) {
      if (!qr.modulos[my][mx]) continue;
      for (var py = 0; py < escala; py++) {
        var fila = ((my + borde) * escala + py) * (1 + rowBytes) + 1;
        for (var px = 0; px < escala; px++) {
          var x = (mx + borde) * escala + px;
          raw[fila + Math.floor(x / 8)] &= ~(0x80 >> (x % 8));
        }
      }
    }
  }
  var partes = [new Uint8Array([0x78, 0x01])];
  for (var off = 0; off < raw.length;) {
    var n = Math.min(65535, raw.length - off);
    var ultimo = off + n >= raw.length;
    partes.push(new Uint8Array([ultimo ? 1 : 0, n & 255, (n >> 8) & 255,
      (~n) & 255, ((~n) >> 8) & 255]));
    partes.push(raw.subarray(off, off + n));
    off += n;
  }
  partes.push(u32be(adler32(raw)));
  var ihdr = concatBytes([u32be(dim), u32be(dim),
    new Uint8Array([1, 0, 0, 0, 0])]); // 1 bit, escala de grises
  return concatBytes([
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', concatBytes(partes)),
    pngChunk('IEND', new Uint8Array(0))
  ]);
}
// Word (.docx) mínimo: página 56 × 25 mm, una fila (etiqueta) por página.
var INV_ETIQ_ANCHO_TWIPS = 3175; // 56 mm
var INV_ETIQ_ALTO_TWIPS = 1417;  // 25 mm
// Zebra GC420t (291): térmica de rollo de 203 dpi (8 puntos/mm).
// La página sigue exacta 56 × 25 mm y el contenido queda insetado de
// los bordes; el QR se dibuja a 3 puntos de impresora por módulo
// (incluida la zona tranquila de 4 módulos por lado). Para la URL
// actual (QR versión 5, 37 módulos) son 45 × 3 = 135 puntos =
// 16,89 mm, sin módulos partidos entre puntos de la térmica.
var INV_ETIQ_MARGEN_TWIPS = 50; // lados, como el Word de Gerardo (ETIQUETAS ZEBRA56x25mm)
var INV_ETIQ_MARGEN_VERTICAL_TWIPS = 30; // arriba/abajo, como ese Word; la tinta queda insetada
var INV_ETIQ_QR_DPI = 203;
var INV_ETIQ_QR_PUNTOS_POR_MODULO = 3;
function invEtiquetaQrEmu(modulos) {
  var puntos = (modulos + 8) * INV_ETIQ_QR_PUNTOS_POR_MODULO;
  return Math.round(puntos / INV_ETIQ_QR_DPI * 914400);
}
// Título SOLO de la etiqueta (289, pedido de Gerardo): REVISADO /
// POR REVISAR. Los estados del resto del módulo, los reportes y la
// página pública siguen diciendo Verificado / Falta verificar.
function invEtiquetaTitulo(item) {
  if (item.estado === 'verificado') return 'REVISADO';
  if (item.estado === 'diferencia') return 'DIFERENCIA';
  if (item.estado === 'no_encontrado') return 'NO ENCONTRADO';
  return 'POR REVISAR';
}
// Contenido de una etiqueta (293): lo comparten el Word y la
// impresión directa a la Zebra desde escritorio, para que ambas
// salgan iguales.
function invEtiquetaContenido(inv, item) {
  var quien = item.verificadoPor || item.creadoPorNombre || '';
  var serie = item.serieCapturada || item.serieEsperada || '';
  var tipoEtiqueta = invTipoHardwareDe(item);
  var equipo = String(item.equipo || '');
  if (tipoEtiqueta && invNormEncabezado(equipo)
      .indexOf(invNormEncabezado(tipoEtiqueta)) === -1) {
    equipo = equipo ? tipoEtiqueta + ' · ' + equipo : tipoEtiqueta;
  }
  var procedencia = invProcedenciaLineaEtiqueta(inv, item);
  // Con la línea de procedencia, el equipo se recorta más para que
  // la etiqueta siga cabiendo en su página de 25 mm de alto.
  equipo = equipo.slice(0, procedencia ? 26 : 38);
  var urlQr = invUrlPublica(item);
  var qrModulos = qrMatriz(urlQr).size;
  return {
    titulo: invEtiquetaTitulo(item),
    fechaHora: invFechaHoraEtiqueta(item.verificadoEn),
    nombre: invNombreEtiqueta(quien),
    nombrePt: invNombreEtiquetaPt(invNombreEtiqueta(quien)),
    procedencia: procedencia,
    procedenciaPt: invProcedenciaEtiquetaPt(procedencia),
    equipo: equipo,
    serie: serie ? 'Serie: ' + serie.slice(0, 26) : '',
    urlQr: urlQr,
    qrModulos: qrModulos,
    qrEmu: invEtiquetaQrEmu(qrModulos),
    qrMm: Math.round((qrModulos + 8) *
      INV_ETIQ_QR_PUNTOS_POR_MODULO / INV_ETIQ_QR_DPI * 2540) / 100
  };
}
function invEtiquetasDocxBlob(inv, items) {
  var enc = new TextEncoder();
  var NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
    'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" ' +
    'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
    'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  function parrafo(texto, pt, negrita, opciones) {
    opciones = opciones || {};
    var pPr = '<w:pPr>' +
      (opciones.saltoPagina ? '<w:pageBreakBefore/>' : '') +
      '<w:spacing w:before="0" w:after="' + (opciones.despues || 0) +
      '" w:line="' + (opciones.linea || 240) + '" w:lineRule="auto"/>' +
      (opciones.centro ? '<w:jc w:val="center"/>' : '') + '</w:pPr>';
    var rPr = '<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>' +
      (negrita ? '<w:b/>' : '') +
      '<w:color w:val="000000"/><w:sz w:val="' + Math.round(pt * 2) + '"/></w:rPr>';
    return '<w:p>' + pPr + '<w:r>' + rPr +
      '<w:t xml:space="preserve">' + xmlEsc(texto) + '</w:t></w:r></w:p>';
  }
  function parrafoQr(relId, idDibujo, emu) {
    return '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>' +
      '<w:jc w:val="center"/></w:pPr><w:r><w:drawing>' +
      '<wp:inline distT="0" distB="0" distL="0" distR="0">' +
      '<wp:extent cx="' + emu + '" cy="' + emu + '"/>' +
      '<wp:effectExtent l="0" t="0" r="0" b="0"/>' +
      '<wp:docPr id="' + idDibujo + '" name="QR ' + idDibujo + '"/>' +
      '<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>' +
      '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
      '<pic:pic><pic:nvPicPr><pic:cNvPr id="' + idDibujo + '" name="qr' + idDibujo + '.png"/>' +
      '<pic:cNvPicPr/></pic:nvPicPr>' +
      '<pic:blipFill><a:blip r:embed="' + relId + '"/>' +
      '<a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
      '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + emu + '" cy="' + emu + '"/></a:xfrm>' +
      '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>' +
      '</pic:pic></a:graphicData></a:graphic></wp:inline>' +
      '</w:drawing></w:r></w:p>';
  }
  var filas = '', relsDoc = '', archivos = [];
  (items || []).forEach(function (item, i) {
    var relId = 'rId' + (i + 2);
    relsDoc += '<Relationship Id="' + relId + '" ' +
      'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" ' +
      'Target="media/qr' + (i + 1) + '.png"/>';
    var contenido = invEtiquetaContenido(inv, item);
    var urlQr = contenido.urlQr;
    var qrEmu = contenido.qrEmu;
    archivos.push({ name: 'word/media/qr' + (i + 1) + '.png',
      data: qrPngBytes(urlQr, INV_ETIQ_QR_PUNTOS_POR_MODULO) });
    var equipo = contenido.equipo;
    var procedencia = contenido.procedencia;
    filas += '<w:tr><w:trPr><w:cantSplit/>' +
      '<w:trHeight w:val="1200" w:hRule="atLeast"/></w:trPr>' +
      '<w:tc><w:tcPr><w:tcW w:w="2075" w:type="dxa"/>' +
      '<w:tcMar><w:left w:w="51" w:type="dxa"/><w:right w:w="40" w:type="dxa"/>' +
      '<w:top w:w="40" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/></w:tcMar>' +
      '<w:vAlign w:val="center"/></w:tcPr>' +
      parrafo(contenido.titulo, 14, true,
        { saltoPagina: i > 0, despues: 10, linea: 240 }) +
      parrafo(contenido.fechaHora, 9.5, true,
        { despues: 5, linea: 210 }) +
      parrafo(contenido.nombre, contenido.nombrePt, true,
        { despues: procedencia ? 4 : 10, linea: 210 }) +
      (procedencia ? parrafo(procedencia, contenido.procedenciaPt, true,
        { despues: 4, linea: 190 }) : '') +
      (equipo ? parrafo(equipo, 7, false, { despues: 0, linea: 170 }) : '') +
      (contenido.serie ? parrafo(contenido.serie, 7.5, false, { despues: 0, linea: 180 }) : '') +
      '</w:tc>' +
      '<w:tc><w:tcPr><w:tcW w:w="1000" w:type="dxa"/>' +
      '<w:tcMar><w:left w:w="0" w:type="dxa"/><w:right w:w="40" w:type="dxa"/>' +
      '<w:top w:w="20" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/></w:tcMar>' +
      '<w:vAlign w:val="center"/></w:tcPr>' +
      parrafoQr(relId, i + 1, qrEmu) +
      '</w:tc></w:tr>';
  });
  var documento = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:document ' + NS + '><w:body>' +
    '<w:tbl><w:tblPr><w:tblW w:w="3075" w:type="dxa"/>' +
    '<w:tblBorders>' +
    ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (b) {
      return '<w:' + b + ' w:val="nil" w:sz="0" w:space="0" w:color="auto"/>';
    }).join('') +
    '</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr>' +
    '<w:tblGrid><w:gridCol w:w="2075"/><w:gridCol w:w="1000"/></w:tblGrid>' +
    filas + '</w:tbl>' +
    '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="1" w:lineRule="exact"/>' +
    '<w:rPr><w:sz w:val="2"/></w:rPr></w:pPr></w:p>' +
    '<w:sectPr><w:pgSz w:w="' + INV_ETIQ_ANCHO_TWIPS + '" w:h="' + INV_ETIQ_ALTO_TWIPS +
    '" w:orient="landscape"/>' +
    '<w:pgMar w:top="' + INV_ETIQ_MARGEN_VERTICAL_TWIPS + '" w:right="' +
    INV_ETIQ_MARGEN_TWIPS + '" w:bottom="' + INV_ETIQ_MARGEN_VERTICAL_TWIPS +
    '" w:left="' + INV_ETIQ_MARGEN_TWIPS + '" ' +
    'w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>' +
    '</w:body></w:document>';
  var contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Default Extension="png" ContentType="image/png"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
    '</Types>';
  var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '</Relationships>';
  var docRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
    relsDoc + '</Relationships>';
  var estilos = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
    '<w:docDefaults><w:rPrDefault><w:rPr>' +
    '<w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="20"/>' +
    '</w:rPr></w:rPrDefault><w:pPrDefault><w:pPr>' +
    '<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>' +
    '</w:pPr></w:pPrDefault></w:docDefaults></w:styles>';
  return zipStored([
    { name: '[Content_Types].xml', data: enc.encode(contentTypes) },
    { name: '_rels/.rels', data: enc.encode(rels) },
    { name: 'word/document.xml', data: enc.encode(documento) },
    { name: 'word/_rels/document.xml.rels', data: enc.encode(docRels) },
    { name: 'word/styles.xml', data: enc.encode(estilos) }
  ].concat(archivos),
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}
async function invGenerarEtiquetas(itemId) {
  var inv = invFind(invSeleccionado);
  if (!inv) { showToast('Abre un inventario para generar sus etiquetas.'); return null; }
  var alcanceEl = document.getElementById('invEtiquetasAlcance');
  var alcance = alcanceEl && alcanceEl.value === 'todos' ? 'todos' : 'verificados';
  var items;
  if (itemId) {
    var item = invItemFind(inv.id, itemId);
    if (!item) { showToast('Ese equipo ya no está en el inventario abierto.'); return null; }
    items = [item];
  } else {
    items = invItemsDe(inv.id).filter(function (it) {
      return alcance === 'todos' || it.estado === 'verificado';
    });
  }
  if (!items.length) {
    showToast(alcance === 'todos'
      ? 'Este inventario todavía no tiene equipos.'
      : 'Todavía no hay equipos verificados para etiquetar.');
    return null;
  }
  // Token del QR para cada equipo y registro público creado/refrescado
  // antes de imprimir: el QR debe abrir el registro en cuanto se
  // escanee (también equipos viejos sin token y sin sincronizar).
  var garantia = await invAsegurarRegistrosPublicos(inv, items);
  var sincronizados = garantia.sincronizados;
  var blob = invEtiquetasDocxBlob(inv, items);
  var name = itemId
    ? 'etiqueta-' + (cleanName(items[0].serieCapturada ||
        items[0].serieEsperada || items[0].equipo) || 'equipo') + '.docx'
    : 'etiquetas-' + (cleanName(inv.nombre) || 'inventario') + '.docx';
  var texto = (itemId ? 'Etiqueta de inventario' : 'Etiquetas de inventario') +
    ' (56 × 25 mm, rollo): ' + (inv.nombre || '') +
    ' — ' + items.length + ' etiqueta(s).';
  try {
    var Plugins = window.Capacitor && window.Capacitor.Plugins;
    if (!Plugins || !Plugins.Filesystem || !Plugins.Share) throw new Error('share-no-disponible');
    var base64 = await blobToBase64(blob);
    var saved = await Plugins.Filesystem.writeFile({ path: name, data: base64, directory: 'CACHE' });
    await Plugins.Share.share({
      title: 'Checklist de Soporte', text: texto, url: saved.uri,
      dialogTitle: 'Etiquetas de inventario (Word)'
    });
  } catch (e) {
    try {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      showToast('Word descargado: ' + name + ' (' + items.length +
        ' etiqueta(s) de 56 × 25 mm para rollo).');
    } catch (e2) {
      showToast('No se pudo generar el Word de etiquetas.');
      return null;
    }
  }
  if (sincronizados < items.length) {
    // También sin conexión/sesión: antes el aviso exigía invCloudOk()
    // y sin nube la etiqueta salía en silencio con el QR sin registro.
    showToast('⚠️ ' + (items.length - sincronizados) + ' de ' + items.length +
      ' QR se activarán cuando el equipo sincronice con la nube ' +
      '(abre Inventarios con conexión).');
  }
  invRenderDetalle();
  return { blob: blob, name: name, etiquetas: items.length,
    individual: !!itemId, itemId: itemId || null,
    sincronizados: sincronizados, pendientes: items.length - sincronizados };
}
// Impresión directa a la Zebra GC420t (293, solo app de
// computadora): mismo contenido que la etiqueta Word, render de
// 56 × 25 mm e impresión por el driver del sistema buscando la
// Zebra por nombre. Si no aparece, se avisa claro y se ofrece el
// diálogo normal de impresión. La garantía del QR aplica igual:
// el registro público se crea/refresca antes de imprimir.
function invBytesBase64(bytes) {
  var bin = '';
  for (var i = 0; i < bytes.length; i += 8192) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
  }
  return btoa(bin);
}
function invDesktopZebra() {
  return !!(window.Desktop && window.Desktop.imprimirEtiquetaZebra);
}
async function invImprimirEtiquetaZebra(itemId, opciones) {
  opciones = opciones || {};
  var inv = invFind(invSeleccionado);
  if (!inv) { showToast('Abre un inventario para imprimir su etiqueta.'); return null; }
  var item = invItemFind(inv.id, itemId);
  if (!item) { showToast('Ese equipo ya no está en el inventario abierto.'); return null; }
  if (!invDesktopZebra()) {
    showToast('La impresión directa a la Zebra solo está en la app de computadora; aquí genera la etiqueta Word.');
    return { ok: false, razon: 'sin-escritorio' };
  }
  var garantia = await invAsegurarRegistrosPublicos(inv, [item]);
  var contenido = invEtiquetaContenido(inv, item);
  var payload = {
    titulo: contenido.titulo, fechaHora: contenido.fechaHora,
    nombre: contenido.nombre, nombrePt: contenido.nombrePt,
    procedencia: contenido.procedencia,
    procedenciaPt: contenido.procedenciaPt,
    equipo: contenido.equipo, serie: contenido.serie,
    qrMm: contenido.qrMm,
    qrPngBase64: invBytesBase64(
      qrPngBytes(contenido.urlQr, INV_ETIQ_QR_PUNTOS_POR_MODULO)),
    usarDialogo: !!opciones.usarDialogo
  };
  var resultado;
  try {
    resultado = await window.Desktop.imprimirEtiquetaZebra(payload);
  } catch (e) {
    resultado = { ok: false, razon: 'error',
      error: e && e.message ? e.message : 'error al imprimir' };
  }
  resultado = resultado || { ok: false, razon: 'error', error: 'sin respuesta' };
  resultado.sincronizados = garantia.sincronizados;
  resultado.pendientes = garantia.pendientes;
  if (resultado.ok) {
    showToast('Etiqueta enviada a ' +
      (resultado.impresora || 'la impresora') + ' ✓');
  } else if (resultado.razon === 'zebra-no-encontrada' &&
      !opciones.usarDialogo) {
    var abrirDialogo = opciones.confirmarDialogo
      ? await opciones.confirmarDialogo(resultado)
      : await showConfirm('No encontré una impresora Zebra GC420t en esta ' +
          'computadora. Revisa que esté conectada, encendida e instalada.' +
          '\n\n¿Quieres abrir el diálogo normal de impresión para elegir otra impresora?');
    if (abrirDialogo) {
      return invImprimirEtiquetaZebra(itemId,
        Object.assign({}, opciones, { usarDialogo: true }));
    }
    showToast('No se imprimió: no se encontró la Zebra GC420t.');
  } else if (resultado.razon === 'cancelado') {
    showToast('Impresión cancelada.');
  } else {
    showToast('No se pudo imprimir la etiqueta: ' +
      (resultado.error || 'error de la impresora'));
  }
  if (garantia.pendientes > 0) {
    showToast('⚠️ El QR se activará cuando el equipo sincronice con la nube ' +
      '(abre Inventarios con conexión).');
  }
  invRenderDetalle();
  return resultado;
}
// ---- Render.
function invEstadoBadge(it) {
  var cls = it.estado === 'verificado' ? 'b-listo' : (it.estado === 'pendiente' ? 'b-prep' : 'b-entr');
  var icono = it.estado === 'verificado' ? '✅ ' : (it.estado === 'diferencia' ? '⚠️ ' :
    (it.estado === 'no_encontrado' ? '🚫 ' : '⏳ '));
  return '<span class="badge ' + cls + '">' + icono + esc(INV_ESTADO_LABEL[it.estado] || it.estado) + '</span>';
}
function invRenderLista() {
  invActualizarBotonesSincronizar();
  var box = document.getElementById('invLista');
  if (!box) return;
  if (!inventarios.length) {
    box.innerHTML = '<div class="empty">Todavía no hay inventarios. Crea el primero arriba.</div>';
    return;
  }
  box.innerHTML = inventarios.map(function (inv) {
    var r = inv.resumen || invResumen(invItemsDe(inv.id));
    return '<div class="card"><b>' + esc(inv.nombre || 'Inventario') + '</b> ' +
      '<span class="badge ' + (r.total && !r.pendientes ? 'b-listo' : 'b-prep') + '">' +
      r.verificados + '/' + r.total + ' verificados</span>' +
      (inv.compartido === true ? ' <span class="badge b-prep">👥 Compartido</span>' : '') +
      '<div class="sub">' + esc(inv.fecha || '') + (inv.area ? ' · ' + esc(inv.area) : '') +
      (inv.creadoPorNombre && (cloudRole === 'admin' || !invEsDueno(inv))
        ? ' · de ' + esc(inv.creadoPorNombre) : '') + '</div>' +
      '<div class="sub">' + esc(invAvanceTexto(r)) + '</div>' +
      (inv.pendienteSync ? '<div class="sub">⏳ Pendiente de sincronizar</div>' : '') +
      '<div class="actions"><button class="btn-dark" data-inv-abrir="' + esc(inv.id) + '">' +
      (invSeleccionado === inv.id ? 'Abierto ✓' : 'Abrir') + '</button>' +
      (invPuedeAdministrar(inv)
        ? '<button class="btn-danger" data-inv-eliminar="' + esc(inv.id) + '">Eliminar</button>'
        : '') + '</div></div>';
  }).join('');
}
function invRenderDetalleMeta() {
  invActualizarBotonesSincronizar();
  var inv = invFind(invSeleccionado);
  var titulo = document.getElementById('invDetalleTitulo');
  var meta = document.getElementById('invDetalleMeta');
  var avance = document.getElementById('invAvance');
  if (!inv) return;
  if (titulo) titulo.textContent = '📦 ' + (inv.nombre || 'Inventario');
  if (meta) meta.textContent = (inv.fecha || '') + (inv.area ? ' · ' + inv.area : '') +
    (inv.creadoPorNombre ? ' · creado por ' + inv.creadoPorNombre : '');
  var areaEl = document.getElementById('invDetalleArea');
  if (areaEl && document.activeElement !== areaEl) areaEl.value = inv.area || '';
  var puedeAdmin = invPuedeAdministrar(inv);
  if (areaEl) areaEl.disabled = !puedeAdmin;
  var areaBtn = document.getElementById('btnInvAreaGuardar');
  if (areaBtn) areaBtn.hidden = !puedeAdmin;
  var toggle = document.getElementById('invCompartirToggle');
  if (toggle) {
    toggle.checked = inv.compartido === true;
    toggle.disabled = !puedeAdmin;
  }
  var nota = document.getElementById('invCompartirNota');
  if (nota) {
    nota.textContent = puedeAdmin
      ? (inv.compartido === true
        ? 'Encendido: los demás usuarios ven este inventario en su lista y pueden marcar equipos en vivo. Apágalo y deja de aparecerles.'
        : 'Apagado: solo lo ves tú' + (cloudRole === 'admin' ? ' y el administrador.' : '.') +
          ' Enciéndelo para hacer el inventario entre varias personas.')
      : 'Compartido por ' + (inv.creadoPorNombre || 'otro usuario') +
        ': puedes marcar y agregar equipos; el interruptor y el borrado son del dueño.';
  }
  if (avance) avance.textContent = invAvanceTexto(invResumen(invItemsDe(inv.id)));
}
function invRenderDetalle() {
  var panel = document.getElementById('invDetallePanel');
  var inv = invFind(invSeleccionado);
  if (!panel) return;
  if (!inv) { panel.hidden = true; return; }
  panel.hidden = false;
  invRenderDetalleMeta();
  // No reconstruir la lista mientras se escribe una serie (se
  // perdería el foco con cada eco de la nube).
  var activo = document.activeElement;
  if (activo && activo.id && (activo.id.indexOf('invSerie-') === 0 ||
      activo.id.indexOf('invObs-') === 0 ||
      activo.id === 'invDetalleArea' ||
      activo.id.indexOf('invEdit') === 0)) return;
  var box = document.getElementById('invItems');
  if (!box) return;
  invObsEnPantalla = {};
  var items = invItemsDe(inv.id).filter(function (it) {
    if (invFiltro !== 'todos' && it.estado !== invFiltro) return false;
    if (invFiltroTipo === 'todos') return true;
    var tipo = invTipoHardwareDe(it);
    if (invFiltroTipo === '__sin_tipo__') return !tipo;
    if (invFiltroTipo === 'Otro') {
      return !!tipo && INV_TIPOS_HARDWARE.indexOf(tipo) === -1 || tipo === 'Otro';
    }
    return tipo === invFiltroTipo;
  });
  if (!invItemsDe(inv.id).length) {
    box.innerHTML = '<div class="empty">Este inventario todavía no tiene equipos: agrégalos a mano o sube un Excel.</div>';
    return;
  }
  if (!items.length) {
    box.innerHTML = '<div class="empty">Ningún equipo en este filtro.</div>';
    return;
  }
  box.innerHTML = items.map(function (it) {
    invObsEnPantalla[it.id] = true;
    var html = '<div class="card"><b>' + esc(it.equipo || 'Equipo') + '</b> ' + invEstadoBadge(it);
    var datos = [];
    if (invTipoHardwareDe(it)) datos.push('Tipo: ' + invTipoHardwareDe(it));
    if (it.serieEsperada) datos.push('Serie esperada: ' + it.serieEsperada);
    if (it.ubicacion) datos.push('Ubicación: ' + it.ubicacion);
    if (it.responsable) datos.push('Responsable: ' + it.responsable);
    if (it.inventario) datos.push('No. inventario: ' + it.inventario);
    if (datos.length) html += '<div class="sub">' + esc(datos.join(' · ')) + '</div>';
    if (it.observaciones) html += '<div class="sub">Observaciones: ' + esc(it.observaciones) + '</div>';
    if (it.serieCapturada) {
      html += '<div class="sub">Serie capturada: <b>' + esc(it.serieCapturada) + '</b>' +
        (it.estado === 'diferencia' ? ' ⚠️ no coincide con la esperada' : '') + '</div>';
    }
    if (it.verificadoPor) {
      html += '<div class="sub">Verificado por ' + esc(it.verificadoPor) +
        (it.verificadoEn ? ' · ' + esc(fmtDate(it.verificadoEn)) : '') + '</div>';
    }
    if (it.pendienteSync) html += '<div class="sub">⏳ Pendiente de sincronizar</div>';
    if (it.foto) html += '<div><img class="foto-serie" src="' + it.foto + '" alt="Foto del equipo"></div>';
    html += '<div class="row" style="margin-top:8px">' +
      '<input id="invSerie-' + esc(it.id) + '" placeholder="Serie capturada" value="' +
      esc(it.serieCapturada || '') + '" style="flex:1">' +
      '<button class="btn-green" data-inv-verificar="' + esc(it.id) + '">✅ Verificar</button></div>' +
      '<div class="field" style="margin-top:8px"><label>Observaciones</label>' +
      '<textarea id="invObs-' + esc(it.id) + '" rows="2" ' +
      'placeholder="Observaciones (opcional)…">' + esc(it.observaciones || '') +
      '</textarea></div>' +
      '<div class="actions">' +
      '<button class="btn-ghost" data-inv-obs="' + esc(it.id) + '">💾 Guardar observaciones</button>' +
       '<button class="btn-ghost" data-inv-editar="' + esc(it.id) + '">✏️ Editar equipo</button>' +
      '<button class="btn-ghost" data-inv-etiqueta="' + esc(it.id) + '">🏷️ Etiqueta</button>' +
      (invDesktopZebra()
        ? '<button class="btn-ghost" data-inv-etiqueta-zebra="' + esc(it.id) + '">🖨️ Imprimir en Zebra</button>'
        : '') +
      '<button class="btn-ghost" data-inv-foto="' + esc(it.id) + '">📷 Tomar foto</button>' +
      (it.foto ? '<button class="btn-ghost" data-inv-ocr="' + esc(it.id) + '">🔍 Leer serie de la foto</button>' : '') +
      '<button class="btn-ghost" data-inv-noencontrado="' + esc(it.id) + '">🚫 No encontrado</button>' +
      (it.estado !== 'pendiente' ? '<button class="btn-ghost" data-inv-desmarcar="' + esc(it.id) + '">↩️ Desmarcar</button>' : '') +
      (invPuedeAdministrar(inv)
        ? '<button class="btn-danger" data-inv-eliminar-equipo="' + esc(it.id) + '">Eliminar</button>'
        : '') +
      '</div>';
    if (invEditandoId === it.id) {
      var tipoActual = invTipoHardwareDe(it);
      var tipoLibre = (tipoActual && INV_TIPOS_HARDWARE.indexOf(tipoActual) === -1)
        ? tipoActual : '';
      html += '<div class="panel" style="margin-top:8px"><b>Editar equipo</b>' +
        '<div class="grid2">' +
        '<div class="field"><label>Equipo / modelo</label><input id="invEditEquipo-' + esc(it.id) + '" value="' + esc(it.equipo || '') + '"></div>' +
        '<div class="field"><label>N.º de serie esperado</label><input id="invEditSerie-' + esc(it.id) + '" value="' + esc(it.serieEsperada || '') + '"></div>' +
        '<div class="field"><label>Tipo de hardware</label><select id="invEditTipo-' + esc(it.id) + '">' +
        invTipoHardwareOpcionesHtml(tipoActual) + '</select></div>' +
        '<div class="field" id="invEditTipoOtroWrap-' + esc(it.id) + '"' +
        (tipoActual === 'Otro' || tipoLibre ? '' : ' hidden') +
        '><label>Otro tipo (escríbelo)</label><input id="invEditTipoOtro-' + esc(it.id) +
        '" value="' + esc(tipoLibre) + '" placeholder="Monitor, tablet, cargador…"></div>' +
        '<div class="field"><label>Ubicación</label><input id="invEditUbicacion-' + esc(it.id) + '" value="' + esc(it.ubicacion || '') + '"></div>' +
        '<div class="field"><label>Responsable</label><input id="invEditResponsable-' + esc(it.id) + '" value="' + esc(it.responsable || '') + '"></div>' +
        '<div class="field full"><label>Observaciones</label><textarea id="invEditObs-' + esc(it.id) + '" rows="2" placeholder="Observaciones (opcional)…">' + esc(it.observaciones || '') + '</textarea></div>' +
        '</div><div class="actions">' +
        '<button class="btn-green" data-inv-editar-guardar="' + esc(it.id) + '">💾 Guardar cambios</button>' +
        '<button class="btn-ghost" data-inv-editar-cancelar="' + esc(it.id) + '">Cancelar</button>' +
        '</div></div>';
    }
    html += '</div>';
    return html;
  }).join('');
}
document.getElementById('btnInvCrear').addEventListener('click', function () {
  var inv = invCrear();
  if (inv) {
    ['fInvNombre', 'fInvArea'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = '';
    });
    showToast('Inventario creado ✓ Agrega equipos a mano o sube un Excel.');
  }
});
document.getElementById('invLista').addEventListener('click', function (e) {
  var abrir = e.target.closest('[data-inv-abrir]');
  var eliminar = e.target.closest('[data-inv-eliminar]');
  if (abrir) { invSeleccionar(abrir.getAttribute('data-inv-abrir')); return; }
  if (eliminar) {
    var id = eliminar.getAttribute('data-inv-eliminar');
    var inv = invFind(id);
    showConfirm('¿Eliminar el inventario «' + ((inv && inv.nombre) || '') +
      '» con todos sus equipos y verificaciones?').then(function (ok) {
      if (ok) invEliminarInventario(id);
    });
  }
});
document.getElementById('btnInvEqAgregar').addEventListener('click', function () {
  var item = invAgregarEquipo();
  if (item) {
    ['fInvEqEquipo', 'fInvEqSerie', 'fInvEqUbicacion', 'fInvEqResponsable',
     'fInvEqTipo', 'fInvEqTipoOtro', 'fInvEqObservaciones'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = '';
    });
    var otroWrap = document.getElementById('fInvEqTipoOtroWrap');
    if (otroWrap) otroWrap.hidden = true;
    showToast('Equipo agregado ✓');
  }
});
document.getElementById('btnInvCrearExcel').addEventListener('click', function () {
  if (invCreandoDesdeExcel) return;
  document.getElementById('fInvCrearExcel').click();
});
document.getElementById('fInvCrearExcel').addEventListener('change', function (e) {
  var file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (file) invCrearInventarioDesdeExcelArchivo(file);
  else {
    var st = document.getElementById('invCrearExcelStatus');
    if (st) st.textContent = 'Creación cancelada: no se creó ningún inventario.';
  }
});
document.getElementById('fInvCrearExcel').addEventListener('cancel', function () {
  var st = document.getElementById('invCrearExcelStatus');
  if (st) st.textContent = 'Creación cancelada: no se creó ningún inventario.';
});
document.getElementById('btnInvExcel').addEventListener('click', function () {
  if (invSubiendoExcel) return;
  if (!invFind(invSeleccionado)) { showToast('Primero crea o abre un inventario.'); return; }
  document.getElementById('fInvExcel').click();
});
document.getElementById('fInvExcel').addEventListener('change', function (e) {
  var file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (file) invSubirExcelArchivo(file);
});
document.getElementById('invFiltros').addEventListener('click', function (e) {
  var b = e.target.closest('[data-inv-filtro]');
  if (!b) return;
  invFiltro = b.getAttribute('data-inv-filtro');
  invRenderDetalle();
});
document.getElementById('fInvEqTipo').addEventListener('change', function (e) {
  var wrap = document.getElementById('fInvEqTipoOtroWrap');
  if (wrap) wrap.hidden = e.target.value !== 'Otro';
});
document.getElementById('invFiltroTipo').addEventListener('change', function (e) {
  invFiltroTipo = e.target.value || 'todos';
  invRenderDetalle();
});
// Al salir del campo de observaciones se guardan solas (y al verificar
// también se leen de la tarjeta): así no se pierde lo escrito si la
// nube re-renderiza la lista.
document.getElementById('invItems').addEventListener('change', function (e) {
  var id = e.target && e.target.id ? String(e.target.id) : '';
  if (id.indexOf('invObs-') === 0) {
    invGuardarObservaciones(id.slice('invObs-'.length), e.target.value);
    return;
  }
  if (id.indexOf('invEditTipo-') === 0) {
    var itemId = id.slice('invEditTipo-'.length);
    var wrap = document.getElementById('invEditTipoOtroWrap-' + itemId);
    if (wrap) wrap.hidden = e.target.value !== 'Otro';
  }
});
document.getElementById('invItems').addEventListener('click', function (e) {
  function idDe(attr) {
    var el = e.target.closest('[' + attr + ']');
    return el ? el.getAttribute(attr) : null;
  }
  var id;
  if ((id = idDe('data-inv-etiqueta-zebra'))) { invImprimirEtiquetaZebra(id); return; }
  if ((id = idDe('data-inv-etiqueta'))) { invGenerarEtiquetas(id); return; }
  if ((id = idDe('data-inv-verificar'))) { invVerificarConSerie(id); return; }
  if ((id = idDe('data-inv-obs'))) {
    invGuardarObservaciones(id);
    showToast('Observaciones guardadas ✓');
    return;
  }
  if ((id = idDe('data-inv-editar'))) {
    invEditandoId = invEditandoId === id ? null : id;
    invRenderDetalle();
    return;
  }
  if ((id = idDe('data-inv-editar-cancelar'))) {
    invEditandoId = null;
    invRenderDetalle();
    return;
  }
  if ((id = idDe('data-inv-editar-guardar'))) {
    var val = function (prefijo) {
      var el = document.getElementById(prefijo + id);
      return el ? el.value : '';
    };
    var guardado = invEditarEquipo(id, {
      equipo: val('invEditEquipo-'), serie: val('invEditSerie-'),
      tipoHardware: invLeerTipoHardware('invEditTipo-' + id, 'invEditTipoOtro-' + id),
      ubicacion: val('invEditUbicacion-'), responsable: val('invEditResponsable-'),
      observaciones: val('invEditObs-')
    });
    if (guardado) {
      invEditandoId = null;
      invRenderDetalle();
      showToast('Equipo actualizado ✓');
    }
    return;
  }
  if ((id = idDe('data-inv-foto'))) {
    invFotoItemId = id;
    if (!pickPhoto(800, 0.72, function (dataUrl) { invVerificarConFoto(invFotoItemId, dataUrl); })) {
      document.getElementById('fInvFoto').click();
    }
    return;
  }
  if ((id = idDe('data-inv-ocr'))) { invLeerSerieFoto(id); return; }
  if ((id = idDe('data-inv-noencontrado'))) { invMarcarNoEncontrado(id); return; }
  if ((id = idDe('data-inv-desmarcar'))) { invDesmarcar(id); return; }
  if ((id = idDe('data-inv-eliminar-equipo'))) {
    showConfirm('¿Eliminar este equipo del inventario?').then(function (ok) {
      if (ok) invEliminarEquipo(id);
    });
  }
});
document.getElementById('fInvFoto').addEventListener('change', function (e) {
  var file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file || !invFotoItemId) return;
  var reader = new FileReader();
  reader.onload = function (ev) {
    reducePhoto(ev.target.result, 800, 0.72, function (dataUrl) {
      invVerificarConFoto(invFotoItemId, dataUrl);
    });
  };
  reader.readAsDataURL(file);
});
document.getElementById('btnInvReporteXlsx').addEventListener('click', function () { invCompartirReporte('xlsx'); });
document.getElementById('btnInvReportePdf').addEventListener('click', function () { invCompartirReporte('pdf'); });
document.getElementById('btnInvReporteWa').addEventListener('click', function () { invCompartirReporte('wa'); });
document.getElementById('btnInvReporteMail').addEventListener('click', function () { invCompartirReporte('mail'); });
document.getElementById('btnInvEtiquetas').addEventListener('click', function () { invGenerarEtiquetas(); });
document.getElementById('btnInvSincronizar').addEventListener('click', function () { invSincronizarManual(); });
document.getElementById('btnInvSincronizarLista').addEventListener('click', function () { invSincronizarManual(); });
document.getElementById('btnInvAreaGuardar').addEventListener('click', function () {
  var inv = invEditarArea();
  if (inv) {
    showToast(inv.area
      ? 'Área/sucursal guardada ✓ Saldrá como procedencia en las etiquetas.'
      : 'Área/sucursal borrada ✓ Las etiquetas usarán la ubicación de cada equipo.');
  }
});
document.getElementById('invCompartirToggle').addEventListener('change', function (e) {
  invCambiarCompartido(!!e.target.checked);
});
document.getElementById('btnInvVolver').addEventListener('click', function () { showVista('inicio'); });
invCargarLocal();


// ---------- Mochila de proyecto (298) ----------
// Varias mochilas, una por proyecto (nombre + fecha). Cada mochila
// nueva nace precargada con los 6 materiales base de limpieza que
// Gerardo dictó el 2026-12-24 (descripciones literales); se editan por
// mochila sin afectar a las demás. Cada material: CANTIDAD (número),
// UMB (texto, por defecto PIEZA) y DESCRIPCION (texto largo), con
// check «ya está en la mochila» y avance («4 de 6 en la mochila»).
// Sincronización como Inventarios: colección Firestore 'mochilas'
// (un documento por mochila con sus materiales adentro, son pocos),
// caché local + pendienteSync sin conexión; cada analista ve solo las
// suyas (creadoPor propio), el admin todas. SIN compartir con otros
// usuarios: no se pidió. Reportes: Excel con columnas exactas
// CANTIDAD | UMB | DESCRIPCION y texto listo para WhatsApp.
var MOCHILA_LS_KEY = 'checklist-soporte-mochilas-v1';
var MOCHILA_MATERIALES_BASE = [
  { cantidad: 1, umb: 'PIEZA', descripcion: 'Sopladora Marca: WolfBox, Modelo: Tipo/Type 1. Super Power TurboFan, No. de serie: X004SLKZET, con 1 boquilla. Para quitar polvo y eliminar pelusas de equipo de cómputo.' },
  { cantidad: 1, umb: 'PIEZA', descripcion: 'Líquido en spray Limpiador desengrasante dielectrico Marca: COMPUKLIN, No. de Identificador: 7503002196090, es un limpiador desengrasante de alta seguridad para tarjetas y componentes electrónicos, para las tarjetas y dispositivos electrónicos de las computadoras' },
  { cantidad: 1, umb: 'PIEZA', descripcion: 'Espuma Antiestática Marca: SABO, No. de Identificador: 1117600100, es una espuma limpiadora especial para teclados y carcasas, para limpiar las partes externas de las computadoras.' },
  { cantidad: 1, umb: 'PIEZA', descripcion: 'Líquido con atomizador Compucare Marca: STEREN No. de Identificador: PO 320330, permite limpiar, desmanchar y desengrasar las pantallas o displays de las computadoras o laptops.' },
  { cantidad: 2, umb: 'PIEZA', descripcion: 'Trapos color azul 20 cm x 20 cm, sirve para quitar el polvo y los excesos de los líquidos de mantenimiento.' },
  { cantidad: 1, umb: 'PIEZA', descripcion: 'Cepillo dental color azul, para limpieza de teclados y superficies externas' }
];
var mochilas = [];
var mochilaSeleccionada = null;
var mochilaEditandoMatId = null;
var cloudMochilasUnsub = null;
function mochilaMaterialesBase() {
  return MOCHILA_MATERIALES_BASE.map(function (m) {
    return { id: uid(), cantidad: m.cantidad, umb: m.umb,
      descripcion: m.descripcion, enMochila: false };
  });
}
function mochilaCargarLocal() {
  try {
    var raw = localStorage.getItem(MOCHILA_LS_KEY);
    if (!raw) return;
    var d = JSON.parse(raw);
    if (d && Array.isArray(d.mochilas)) mochilas = d.mochilas;
  } catch (e) { /* caché corrupta: se ignora */ }
}
function mochilaGuardarLocal() {
  try {
    localStorage.setItem(MOCHILA_LS_KEY, JSON.stringify({ mochilas: mochilas }));
  } catch (e) { /* sin almacenamiento: queda en memoria */ }
  mochilaActualizarBotonSincronizar();
}
function mochilaFind(id) {
  var f = null;
  mochilas.forEach(function (x) { if (x.id === id) f = x; });
  return f;
}
function mochilaMaterialFind(mochila, matId) {
  var f = null;
  ((mochila && mochila.materiales) || []).forEach(function (x) {
    if (x.id === matId) f = x;
  });
  return f;
}
function mochilaEsDueno(m) {
  return !!(m && cloudUser && m.creadoPor === cloudUser.uid);
}
function mochilaPuedeAdministrar(m) {
  return !!(m && (!cloudUser || cloudRole === 'admin' || mochilaEsDueno(m)));
}
function mochilaResumen(m) {
  var mats = (m && m.materiales) || [];
  var en = 0;
  mats.forEach(function (x) { if (x.enMochila) en++; });
  return { total: mats.length, enMochila: en, faltan: mats.length - en };
}
function mochilaAvanceTexto(m) {
  var r = mochilaResumen(m);
  if (!r.total) return 'Sin materiales todavía.';
  return r.enMochila + ' de ' + r.total + ' en la mochila' +
    (r.faltan ? ' · faltan ' + r.faltan : ' · 🎉 mochila completa');
}
function mochilaFechaTexto(fecha) {
  var s = String(fecha || '').trim();
  var mm = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (mm) return mm[3] + '/' + mm[2] + '/' + mm[1];
  return s;
}
function mochilaDocNube(m) {
  var c = Object.assign({}, m);
  delete c.pendienteSync;
  c.materiales = (m.materiales || []).map(function (x) {
    return { id: x.id, cantidad: x.cantidad, umb: x.umb,
      descripcion: x.descripcion, enMochila: !!x.enMochila };
  });
  c.resumen = mochilaResumen(m);
  return c;
}
function mochilaCloudOk() {
  return !!(CLOUD_ENABLED && cloudUser && window.Cloud &&
    window.Cloud.upsertMochila);
}
async function mochilaSubir(m) {
  if (!m) return false;
  if (!CLOUD_ENABLED) {
    // Modo local: no hay nube a la que subir, no queda pendiente.
    m.pendienteSync = false;
    mochilaGuardarLocal();
    return true;
  }
  if (!mochilaCloudOk()) {
    m.pendienteSync = true;
    mochilaGuardarLocal();
    return false;
  }
  try {
    await window.Cloud.upsertMochila(mochilaDocNube(m));
    m.pendienteSync = false;
    mochilaGuardarLocal();
    return true;
  } catch (e) {
    m.pendienteSync = true;
    mochilaGuardarLocal();
    return false;
  }
}
function mochilaTocar(m) {
  if (!m) return;
  m.resumen = mochilaResumen(m);
  m.updatedAt = Date.now();
  if (CLOUD_ENABLED) m.pendienteSync = true;
  mochilaGuardarLocal();
  mochilaSubir(m);
}
function mochilaPendientesSync() {
  var n = 0;
  mochilas.forEach(function (m) { if (m.pendienteSync) n++; });
  return n;
}
function mochilaActualizarBotonSincronizar() {
  var btn = document.getElementById('btnMochilaSincronizar');
  if (!btn) return;
  var n = mochilaPendientesSync();
  btn.textContent = '🔄 Sincronizar' +
    (n ? ' (' + n + (n === 1 ? ' pendiente)' : ' pendientes)') : '');
}
async function mochilaReintentarPendientes() {
  var antes = mochilaPendientesSync();
  var sincronizadas = 0;
  for (var i = 0; i < mochilas.length; i++) {
    if (mochilas[i].pendienteSync && await mochilaSubir(mochilas[i]) &&
        !mochilas[i].pendienteSync) sincronizadas++;
  }
  return { pendientesAntes: antes, sincronizadas: sincronizadas,
    pendientes: mochilaPendientesSync() };
}
async function mochilaSincronizarManual() {
  mochilaSuscribir();
  var r = await mochilaReintentarPendientes();
  mochilaRenderLista();
  mochilaRenderDetalle();
  var msg;
  if (!CLOUD_ENABLED) msg = 'La nube no está configurada en esta app: las mochilas quedan guardadas en este equipo.';
  else if (!cloudUser) msg = 'No hay sesión iniciada: no se pudo sincronizar.';
  else if (!r.pendientes && !r.pendientesAntes) msg = '✅ Todo al día: no había mochilas pendientes por sincronizar.';
  else if (!r.pendientes) msg = '✅ Sincronización completa: ' + r.sincronizadas + (r.sincronizadas === 1 ? ' mochila sincronizada.' : ' mochilas sincronizadas.');
  else msg = '⚠️ Quedan ' + r.pendientes + (r.pendientes === 1 ? ' mochila pendiente' : ' mochilas pendientes') + ' por subir: revisa la conexión y la sesión.';
  var st = document.getElementById('mochilaSyncStatus');
  if (st) st.textContent = msg;
  showToast(msg);
  r.mensaje = msg;
  r.ok = !r.pendientes && CLOUD_ENABLED && !!cloudUser;
  return r;
}
function mochilaMerge(docs) {
  var locales = {};
  mochilas.forEach(function (m) { locales[m.id] = m; });
  var ids = {};
  var out = (docs || []).map(function (d) {
    ids[d.id] = true;
    var local = locales[d.id];
    // Una mochila local pendiente de sincronizar manda sobre la
    // copia vieja de la nube hasta que suba (patrón Inventarios).
    return (local && local.pendienteSync) ? local : d;
  });
  mochilas.forEach(function (m) {
    if (ids[m.id]) return;
    // Solo se conserva una mochila ausente de la nube si aún no sube
    // (creada sin conexión); si ya estaba sincronizada y dejó de
    // venir, fue borrada en otro equipo y sale de la caché.
    if (m.pendienteSync) out.push(m);
  });
  out.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
  return out;
}
function mochilaSuscribir() {
  if (!CLOUD_ENABLED || !window.Cloud || !window.Cloud.subscribeMochilas) return;
  if (cloudMochilasUnsub) return;
  cloudMochilasUnsub = window.Cloud.subscribeMochilas(function (docs) {
    mochilas = mochilaMerge(docs);
    if (mochilaSeleccionada && !mochilaFind(mochilaSeleccionada)) {
      mochilaSeleccionada = null;
    }
    mochilaGuardarLocal();
    mochilaRenderLista();
    mochilaRenderDetalle();
  }, cloudRole === 'admin' ? null : (cloudUser ? cloudUser.uid : null));
}
function mochilaAbrir() {
  var f = document.getElementById('fMochilaFecha');
  if (f && !f.value) f.value = hoyISO();
  mochilaSuscribir();
  mochilaRenderLista();
  mochilaRenderDetalle();
  mochilaReintentarPendientes();
}
function mochilaCrear(nombre, fecha) {
  nombre = String(nombre == null
    ? (document.getElementById('fMochilaNombre') || {}).value || ''
    : nombre).trim();
  fecha = String(fecha == null
    ? (document.getElementById('fMochilaFecha') || {}).value || ''
    : fecha).trim() || hoyISO();
  if (!nombre) { showToast('Escribe el nombre del proyecto de la mochila.'); return null; }
  var m = {
    id: uid(), nombre: nombre, fecha: fecha,
    materiales: mochilaMaterialesBase(),
    creadoPor: cloudUser ? cloudUser.uid : '',
    creadoPorNombre: technicianName(),
    createdAt: Date.now(), updatedAt: Date.now(),
    pendienteSync: true
  };
  m.resumen = mochilaResumen(m);
  mochilas.unshift(m);
  mochilaGuardarLocal();
  mochilaSubir(m);
  mochilaSeleccionar(m.id);
  mochilaRenderLista();
  return m;
}
function mochilaSeleccionar(id) {
  mochilaSeleccionada = id;
  mochilaEditandoMatId = null;
  mochilaRenderLista();
  mochilaRenderDetalle();
}
function mochilaEditarNombre(nombre, fecha, mochilaId) {
  var m = mochilaFind(mochilaId || mochilaSeleccionada);
  if (!m) { showToast('Abre una mochila para editarla.'); return null; }
  if (!mochilaPuedeAdministrar(m)) {
    showToast('Solo el dueño de la mochila o el administrador puede editarla.');
    return null;
  }
  nombre = String(nombre == null
    ? (document.getElementById('mochilaDetalleNombre') || {}).value || ''
    : nombre).trim();
  fecha = String(fecha == null
    ? (document.getElementById('mochilaDetalleFecha') || {}).value || ''
    : fecha).trim() || m.fecha || hoyISO();
  if (!nombre) { showToast('Escribe el nombre del proyecto de la mochila.'); return null; }
  m.nombre = nombre;
  m.fecha = fecha;
  mochilaTocar(m);
  mochilaRenderLista();
  mochilaRenderDetalle();
  return m;
}
async function mochilaEliminar(id) {
  var m = mochilaFind(id);
  if (!m) return false;
  if (!mochilaPuedeAdministrar(m)) {
    showToast('Solo el dueño de la mochila o el administrador puede eliminarla.');
    return false;
  }
  mochilas = mochilas.filter(function (x) { return x.id !== id; });
  if (mochilaSeleccionada === id) mochilaSeleccionada = null;
  mochilaGuardarLocal();
  mochilaRenderLista();
  mochilaRenderDetalle();
  if (mochilaCloudOk() && window.Cloud.deleteMochila) {
    try { await window.Cloud.deleteMochila(id); } catch (e) { /* queda en la nube; se puede borrar desde la consola */ }
  }
  return true;
}
function mochilaNormalizarMaterial(datos) {
  datos = datos || {};
  var cantidad = Number(datos.cantidad);
  if (!isFinite(cantidad) || cantidad <= 0) cantidad = 1;
  return {
    cantidad: cantidad,
    umb: String(datos.umb == null ? '' : datos.umb).trim() || 'PIEZA',
    descripcion: String(datos.descripcion == null ? '' : datos.descripcion).trim()
  };
}
function mochilaAgregarMaterial(datos, mochilaId) {
  var m = mochilaFind(mochilaId || mochilaSeleccionada);
  if (!m) { showToast('Primero crea o abre una mochila.'); return null; }
  if (!mochilaPuedeAdministrar(m)) {
    showToast('Solo el dueño de la mochila o el administrador puede editarla.');
    return null;
  }
  datos = datos || {
    cantidad: (document.getElementById('fMochilaMatCantidad') || {}).value,
    umb: (document.getElementById('fMochilaMatUmb') || {}).value,
    descripcion: (document.getElementById('fMochilaMatDescripcion') || {}).value
  };
  var limpio = mochilaNormalizarMaterial(datos);
  if (!limpio.descripcion) { showToast('Escribe la descripción del material.'); return null; }
  var mat = { id: uid(), cantidad: limpio.cantidad, umb: limpio.umb,
    descripcion: limpio.descripcion, enMochila: false };
  if (!Array.isArray(m.materiales)) m.materiales = [];
  m.materiales.push(mat);
  mochilaTocar(m);
  mochilaRenderLista();
  mochilaRenderDetalle();
  return mat;
}
function mochilaEditarMaterial(matId, datos, mochilaId) {
  var m = mochilaFind(mochilaId || mochilaSeleccionada);
  var mat = mochilaMaterialFind(m, matId);
  if (!m || !mat) return null;
  if (!mochilaPuedeAdministrar(m)) {
    showToast('Solo el dueño de la mochila o el administrador puede editarla.');
    return null;
  }
  var limpio = mochilaNormalizarMaterial(datos);
  if (!limpio.descripcion) { showToast('Escribe la descripción del material.'); return null; }
  mat.cantidad = limpio.cantidad;
  mat.umb = limpio.umb;
  mat.descripcion = limpio.descripcion;
  mochilaTocar(m);
  mochilaRenderLista();
  mochilaRenderDetalle();
  return mat;
}
function mochilaEliminarMaterial(matId, mochilaId) {
  var m = mochilaFind(mochilaId || mochilaSeleccionada);
  if (!m || !mochilaMaterialFind(m, matId)) return false;
  if (!mochilaPuedeAdministrar(m)) {
    showToast('Solo el dueño de la mochila o el administrador puede editarla.');
    return false;
  }
  m.materiales = (m.materiales || []).filter(function (x) { return x.id !== matId; });
  if (mochilaEditandoMatId === matId) mochilaEditandoMatId = null;
  mochilaTocar(m);
  mochilaRenderLista();
  mochilaRenderDetalle();
  return true;
}
function mochilaMarcarMaterial(matId, enMochila, mochilaId) {
  var m = mochilaFind(mochilaId || mochilaSeleccionada);
  var mat = mochilaMaterialFind(m, matId);
  if (!m || !mat) return null;
  if (!mochilaPuedeAdministrar(m)) {
    showToast('Solo el dueño de la mochila o el administrador puede marcarla.');
    return null;
  }
  mat.enMochila = enMochila == null ? !mat.enMochila : !!enMochila;
  mochilaTocar(m);
  mochilaRenderLista();
  mochilaRenderDetalle();
  return mat;
}
// Reporte Excel (298, formato de tabla 299): una hoja con las
// columnas exactas que pidió Gerardo, CANTIDAD | UMB | DESCRIPCION,
// una fila por material, sin columnas extra, ahora como tabla con
// formato estético: título del proyecto y fecha arriba, encabezado
// verde azulado con texto blanco, bordes, filas alternadas, anchos
// pensados (cantidad/UMB centradas, descripción ancha con ajuste de
// texto), encabezado congelado y ajuste de impresión a la hoja.
// El nombre del archivo sale del nombre de la mochila.
function mochilaReporteFilas(m) {
  return ((m && m.materiales) || []).map(function (x) {
    return [Number(x.cantidad) || 0, x.umb || 'PIEZA', x.descripcion || ''];
  });
}
function mochilaReporteXlsxBlob(m) {
  return buildXlsxWorkbook([{
    nombre: 'Mochila',
    headers: ['CANTIDAD', 'UMB', 'DESCRIPCION'],
    rows: mochilaReporteFilas(m),
    colWidths: [14, 14, 100],
    tablaEstetica: true,
    titulo: '🎒 Mochila de proyecto: ' + ((m && m.nombre) || 'Sin nombre'),
    subtitulo: (m && m.fecha)
      ? '📅 Fecha: ' + mochilaFechaTexto(m.fecha)
      : 'Materiales para el proyecto',
    pie: mochilaAvanceTexto(m)
  }]);
}
function mochilaReporteNombre(m) {
  var base = cleanName(m && m.nombre) || 'mochila-de-proyecto';
  return 'mochila-' + base + '.xlsx';
}
async function mochilaCompartirExcel() {
  var m = mochilaFind(mochilaSeleccionada);
  if (!m) { showToast('Abre una mochila para generar su Excel.'); return; }
  var blob = mochilaReporteXlsxBlob(m);
  var name = mochilaReporteNombre(m);
  try {
    var Plugins = window.Capacitor && window.Capacitor.Plugins;
    if (!Plugins || !Plugins.Filesystem || !Plugins.Share) throw new Error('share-no-disponible');
    var base64 = await blobToBase64(blob);
    var saved = await Plugins.Filesystem.writeFile({ path: name, data: base64, directory: 'CACHE' });
    await Plugins.Share.share({
      title: 'Checklist de Soporte', text: mochilaTextoWhatsApp(m),
      url: saved.uri, dialogTitle: 'Mochila de proyecto (Excel)'
    });
  } catch (e) {
    try {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      showToast('Excel descargado: ' + name + '. Compártelo por WhatsApp o correo desde tus archivos.');
    } catch (e2) { showToast('No se pudo generar el Excel de la mochila.'); }
  }
}
// Reporte para WhatsApp (298): texto listo para compartir, título con
// nombre y fecha de la mochila y una línea «cantidad UMB — descripción»
// por material, con ✅ en los que ya están en la mochila.
function mochilaTextoWhatsApp(m) {
  var lineas = ['🎒 Mochila de proyecto: ' + ((m && m.nombre) || 'Sin nombre')];
  if (m && m.fecha) lineas.push('📅 Fecha: ' + mochilaFechaTexto(m.fecha));
  lineas.push('');
  ((m && m.materiales) || []).forEach(function (x) {
    lineas.push((x.enMochila ? '✅ ' : '⬜ ') + (Number(x.cantidad) || 0) +
      ' ' + (x.umb || 'PIEZA') + ' — ' + (x.descripcion || ''));
  });
  lineas.push('');
  lineas.push(mochilaAvanceTexto(m));
  return lineas.join('\n');
}
function mochilaCompartirWhatsApp() {
  var m = mochilaFind(mochilaSeleccionada);
  if (!m) { showToast('Abre una mochila para compartirla por WhatsApp.'); return; }
  // Misma vía de la app: compartir nativo en el teléfono y, en
  // escritorio sin compartir nativo, WhatsApp web (wa.me).
  shareText(mochilaTextoWhatsApp(m));
}
function mochilaCopiarTexto() {
  var m = mochilaFind(mochilaSeleccionada);
  if (!m) { showToast('Abre una mochila para copiar su texto.'); return; }
  var texto = mochilaTextoWhatsApp(m);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texto).then(function () {
      showToast('Texto de la mochila copiado ✓ Pégalo en WhatsApp.');
    }).catch(function () { showToast('No se pudo copiar el texto.'); });
  } else {
    showToast('Este equipo no permite copiar; usa el botón de WhatsApp.');
  }
}
function mochilaRenderLista() {
  mochilaActualizarBotonSincronizar();
  var box = document.getElementById('mochilaLista');
  if (!box) return;
  if (!mochilas.length) {
    box.innerHTML = '<div class="empty">Todavía no hay mochilas. Crea la primera arriba: nace con los 6 materiales base de limpieza.</div>';
    return;
  }
  box.innerHTML = mochilas.map(function (m) {
    var r = mochilaResumen(m);
    return '<div class="card"><b>🎒 ' + esc(m.nombre || 'Mochila') + '</b> ' +
      '<span class="badge ' + (r.total && !r.faltan ? 'b-listo' : 'b-prep') + '">' +
      r.enMochila + '/' + r.total + ' en la mochila</span>' +
      '<div class="sub">' + esc(mochilaFechaTexto(m.fecha)) +
      (m.creadoPorNombre && (cloudRole === 'admin' || !mochilaEsDueno(m))
        ? ' · de ' + esc(m.creadoPorNombre) : '') + '</div>' +
      '<div class="sub">' + esc(mochilaAvanceTexto(m)) + '</div>' +
      (m.pendienteSync ? '<div class="sub">⏳ Pendiente de sincronizar</div>' : '') +
      '<div class="actions"><button class="btn-dark" data-mochila-abrir="' + esc(m.id) + '">' +
      (mochilaSeleccionada === m.id ? 'Abierta ✓' : 'Abrir') + '</button>' +
      (mochilaPuedeAdministrar(m)
        ? '<button class="btn-danger" data-mochila-eliminar="' + esc(m.id) + '">Eliminar</button>'
        : '') + '</div></div>';
  }).join('');
}
function mochilaRenderDetalle() {
  var panel = document.getElementById('mochilaDetallePanel');
  var m = mochilaFind(mochilaSeleccionada);
  if (!panel) return;
  if (!m) { panel.hidden = true; return; }
  panel.hidden = false;
  var titulo = document.getElementById('mochilaDetalleTitulo');
  if (titulo) titulo.textContent = '🎒 ' + (m.nombre || 'Mochila');
  var meta = document.getElementById('mochilaDetalleMeta');
  if (meta) meta.textContent = mochilaFechaTexto(m.fecha) +
    (m.creadoPorNombre ? ' · creada por ' + m.creadoPorNombre : '');
  var avance = document.getElementById('mochilaAvance');
  if (avance) avance.textContent = mochilaAvanceTexto(m);
  var nombreEl = document.getElementById('mochilaDetalleNombre');
  if (nombreEl && document.activeElement !== nombreEl) nombreEl.value = m.nombre || '';
  var fechaEl = document.getElementById('mochilaDetalleFecha');
  if (fechaEl && document.activeElement !== fechaEl) fechaEl.value = m.fecha || '';
  // No reconstruir la lista mientras se edita un material (se
  // perdería el foco con cada eco de la nube).
  var activo = document.activeElement;
  if (activo && activo.id && activo.id.indexOf('mochilaEdit') === 0) return;
  var box = document.getElementById('mochilaMateriales');
  if (!box) return;
  var mats = m.materiales || [];
  if (!mats.length) {
    box.innerHTML = '<div class="empty">Esta mochila no tiene materiales: agrega el primero abajo.</div>';
    return;
  }
  box.innerHTML = mats.map(function (x) {
    var html = '<div class="card">' +
      '<label style="display:flex;align-items:flex-start;gap:8px">' +
      '<input type="checkbox" data-mochila-check="' + esc(x.id) + '"' +
      (x.enMochila ? ' checked' : '') + '> ' +
      '<span><b>' + esc(String(Number(x.cantidad) || 0)) + ' ' +
      esc(x.umb || 'PIEZA') + '</b> — ' + esc(x.descripcion || '') +
      (x.enMochila ? ' <span class="badge b-listo">✅ En la mochila</span>' : '') +
      '</span></label>' +
      '<div class="actions">' +
      '<button class="btn-ghost" data-mochila-editar="' + esc(x.id) + '">✏️ Editar</button>' +
      '<button class="btn-danger" data-mochila-eliminar-mat="' + esc(x.id) + '">Eliminar</button>' +
      '</div>';
    if (mochilaEditandoMatId === x.id) {
      html += '<div class="grid2">' +
        '<div class="field"><label>Cantidad</label><input id="mochilaEditCantidad-' + esc(x.id) + '" type="number" min="0" step="any" value="' + esc(String(Number(x.cantidad) || 0)) + '"></div>' +
        '<div class="field"><label>UMB</label><input id="mochilaEditUmb-' + esc(x.id) + '" value="' + esc(x.umb || 'PIEZA') + '"></div>' +
        '<div class="field full"><label>Descripción</label><textarea id="mochilaEditDescripcion-' + esc(x.id) + '" rows="3">' + esc(x.descripcion || '') + '</textarea></div>' +
        '</div><div class="actions">' +
        '<button class="btn-green" data-mochila-editar-guardar="' + esc(x.id) + '">💾 Guardar cambios</button>' +
        '<button class="btn-ghost" data-mochila-editar-cancelar="' + esc(x.id) + '">Cancelar</button>' +
        '</div>';
    }
    return html + '</div>';
  }).join('');
}
document.getElementById('btnMochilaCrear').addEventListener('click', function () {
  var m = mochilaCrear();
  if (m) {
    var el = document.getElementById('fMochilaNombre');
    if (el) el.value = '';
    showToast('🎒 Mochila creada ✓ Ya trae los 6 materiales base: ve marcando los que metas.');
  }
});
document.getElementById('mochilaLista').addEventListener('click', function (e) {
  var abrir = e.target.closest('[data-mochila-abrir]');
  var eliminar = e.target.closest('[data-mochila-eliminar]');
  if (abrir) { mochilaSeleccionar(abrir.getAttribute('data-mochila-abrir')); return; }
  if (eliminar) {
    var id = eliminar.getAttribute('data-mochila-eliminar');
    var m = mochilaFind(id);
    showConfirm('¿Eliminar la mochila «' + ((m && m.nombre) || '') +
      '» con todos sus materiales?').then(function (ok) {
      if (ok) mochilaEliminar(id);
    });
  }
});
document.getElementById('mochilaMateriales').addEventListener('change', function (e) {
  var check = e.target.closest ? e.target.closest('[data-mochila-check]') : null;
  if (check) {
    mochilaMarcarMaterial(check.getAttribute('data-mochila-check'),
      !!e.target.checked);
  }
});
document.getElementById('mochilaMateriales').addEventListener('click', function (e) {
  function idDe(attr) {
    var el = e.target.closest('[' + attr + ']');
    return el ? el.getAttribute(attr) : null;
  }
  var id;
  if ((id = idDe('data-mochila-editar'))) {
    mochilaEditandoMatId = mochilaEditandoMatId === id ? null : id;
    mochilaRenderDetalle();
    return;
  }
  if ((id = idDe('data-mochila-editar-cancelar'))) {
    mochilaEditandoMatId = null;
    mochilaRenderDetalle();
    return;
  }
  if ((id = idDe('data-mochila-editar-guardar'))) {
    var val = function (prefijo) {
      var el = document.getElementById(prefijo + id);
      return el ? el.value : '';
    };
    var guardado = mochilaEditarMaterial(id, {
      cantidad: val('mochilaEditCantidad-'),
      umb: val('mochilaEditUmb-'),
      descripcion: val('mochilaEditDescripcion-')
    });
    if (guardado) {
      mochilaEditandoMatId = null;
      mochilaRenderDetalle();
      showToast('Material actualizado ✓');
    }
    return;
  }
  if ((id = idDe('data-mochila-eliminar-mat'))) {
    var m = mochilaFind(mochilaSeleccionada);
    var mat = mochilaMaterialFind(m, id);
    showConfirm('¿Eliminar este material de la mochila? «' +
      ((mat && mat.descripcion) || '') + '»').then(function (ok) {
      if (ok) mochilaEliminarMaterial(id);
    });
  }
});
document.getElementById('btnMochilaMatAgregar').addEventListener('click', function () {
  var mat = mochilaAgregarMaterial();
  if (mat) {
    ['fMochilaMatCantidad', 'fMochilaMatDescripcion'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = '';
    });
    var umb = document.getElementById('fMochilaMatUmb');
    if (umb) umb.value = 'PIEZA';
    showToast('Material agregado ✓');
  }
});
document.getElementById('btnMochilaNombreGuardar').addEventListener('click', function () {
  if (mochilaEditarNombre()) showToast('Mochila actualizada ✓');
});
document.getElementById('btnMochilaExcel').addEventListener('click', function () { mochilaCompartirExcel(); });
document.getElementById('btnMochilaWhatsApp').addEventListener('click', function () { mochilaCompartirWhatsApp(); });
document.getElementById('btnMochilaCopiar').addEventListener('click', function () { mochilaCopiarTexto(); });
document.getElementById('btnMochilaSincronizar').addEventListener('click', function () { mochilaSincronizarManual(); });
document.getElementById('btnMochilaVolver').addEventListener('click', function () { showVista('inicio'); });
mochilaCargarLocal();

// ---------- Mantenimientos Preventivos (251) ----------
// Órdenes de servicio con folio: el técnico crea el mantenimiento (desde
// un equipo detectado o en blanco), lo guarda como borrador sin folio o
// crea la orden (asigna folio con transacción), y el usuario la firma
// desde el link que le llega por WhatsApp. Un usuario normal solo ve sus
// propios mantenimientos; el admin ve todos con su selector de usuario.
var MANT_COMPONENTES = [['impresora', 'Impresora'], ['cpu', 'CPU'], ['monitor', 'Monitor'], ['teclado', 'Teclado'], ['mouse', 'Mouse'], ['noBreak', 'No Break']];
var MANT_LS_KEY = 'checklist-soporte-mant-v1';
var MANT_MIG_KEY = 'checklist-soporte-migrado-mant-v1';
var mantenimientos = [];
var cloudMantUnsub = null;
var cloudModulosUnsub = null;  // (279) suscripción en vivo a config/modulos
var cloudUserUnsub = null;  // (254) suscripción en vivo al documento del usuario (bloqueo de Mantenimientos)
var mantAdminViewUid = 'todos';
var mantFormId = null;      // id del mantenimiento que se está editando (null = nuevo)
var mantFormBase = null;    // objeto que se está editando (borrador o nuevo pre-llenado)
var mantFormFromDet = null; // id del detectado que llenó el formulario
var mantFirmaData = '';     // data URL de la firma del técnico dibujada
var mantPolFuente = '';       // de dónde salieron las políticas (gpedit / secedit / net accounts)
var mantOrderId = null;     // id de la orden que muestra la vista de orden
var prefillMantUserName = '';
var FIRMA_URL_BASE = 'https://checklist-soporte.web.app/firma.html';
// Defaults del formulario de mantenimientos (251): solo se prellenan
// cuando el campo está vacío al abrir el formulario; un valor guardado
// por el técnico nunca se sobrescribe.
var MANT_TITULO_DEF = 'Mantenimiento Preventivo sistemas';
var MANT_DESC_CAMBIOS_DEF = 'se realiza mantenimiento preventivo en hardware y software, sopleteo y limpieza general, instalación de actualización, revisión de políticas y antivirus, desinstalación de software no permitido';
function mantAnioActual() { return new Date().getFullYear(); }
function mantTituloBase(t) { return String(t || '').replace(/\s+(19|20)\d\d\s*$/, '').trim(); }
function mantAnioOf(m) {
  if (m && m.anio) return Number(m.anio);
  var mm = /((?:19|20)\d\d)\s*$/.exec(String((m && m.tituloCaso) || ''));
  return mm ? Number(mm[1]) : mantAnioActual();
}
function mantTituloCompuesto(m) {
  var base = mantTituloBase(m ? m.tituloCaso : '');
  if (!base) base = MANT_TITULO_DEF;
  return base + ' ' + mantAnioOf(m);
}
function mantEmpresaOf(m) { return (m && m.empresa) || 'Lapi'; }
function mantFillAnioOptions() {
  var sel = document.getElementById('fM-anio');
  if (!sel) return;
  var y = mantAnioActual(), cur = String(sel.value || y);
  var years = [y - 1, y, y + 1, y + 2];
  var target = cur;
  // El año de una orden vieja se conserva como opción extra aunque quede
  // fuera del rango (actual -1 a +2), para no cambiarle el año al editar.
  if (/^\d{4}$/.test(cur) && years.indexOf(Number(cur)) === -1) years.push(Number(cur));
  else if (years.indexOf(Number(cur)) === -1) target = String(y);
  years.sort(function (a, b) { return a - b; });
  var opts = '';
  years.forEach(function (yy) { opts += '<option value="' + yy + '"' + (String(yy) === target ? ' selected' : '') + '>' + yy + '</option>'; });
  sel.innerHTML = opts;
  sel.value = target;
}
// Prellenado al abrir el formulario (251): '/' en tiempos, tipo de
// falla y fechas de planeación/compromiso/periodo; título y descripción
// de cambios por default; descripción del equipo = hostname; ambos tipos
// marcados si ninguno lo está; empresa Lapi si está vacía.
function mantApplyDefaults() {
  mantFillAnioOptions();
  function slash(id) { var el = document.getElementById(id); if (el && !String(el.value || '').trim()) el.value = '/'; }
  ['fM-tRep', 'fM-tViaje', 'fM-tCaido', 'fM-tipoFalla', 'fM-fechaPlan', 'fM-fechaComp', 'fM-periodoPrueba'].forEach(slash);
  var tit = document.getElementById('fM-titulo');
  if (tit && !tit.value.trim()) tit.value = MANT_TITULO_DEF;
  var dc = document.getElementById('fM-descCambios');
  if (dc && !dc.value.trim()) dc.value = MANT_DESC_CAMBIOS_DEF;
  var de = document.getElementById('fM-descEquipo');
  var hn = document.getElementById('fM-hostname');
  if (de && hn && !de.value.trim() && hn.value.trim()) de.value = hn.value.trim();
  var em = document.getElementById('fM-empresa');
  if (em && !em.value) em.value = 'Lapi';
  if (!mantCheck('fM-tipo-sw') && !mantCheck('fM-tipo-hw')) { mantSetCheck('fM-tipo-sw', true); mantSetCheck('fM-tipo-hw', true); }
}

function mantEmptyChecks() { return { impresora: false, cpu: false, monitor: false, teclado: false, mouse: false, noBreak: false }; }
function newMantBlank() {
  return {
    id: uid(), createdAt: Date.now(), folio: null, estado: 'borrador',
    tecnicoUid: cloudUser ? cloudUser.uid : '', tecnico: technicianName(),
    empresa: 'Lapi', anio: mantAnioActual(),
    tipo: 'SOFTWARE/HARDWARE', area: '', responsable: '',
    tiempoReparacion: '', tiempoViaje: '', tiempoSistemaCaido: '',
    fechaServicio: '', fechaTermino: '', tituloCaso: '', tipoFalla: '',
    identificacion: mantEmptyChecks(), descripcionEquipo: '',
    condiciones: Object.assign(mantEmptyChecks(), { notas: '' }),
    preventivo: mantEmptyChecks(),
    descripcionCambios: '', conclusion: '', comentarios: '',
    fechaPlaneacion: '', fechaCompromiso: '', periodoPrueba: '', fechaLiberacion: '',
    observaciones: '', observacionesDetectadas: '',
    equipo: { tipo: 'Laptop', marca: '', modelo: '', serie: '', hostname: '', cpu: '', ramGB: '', discoGB: '', discoTipo: '', ip: '', redes: [], impresora: '', anydeskId: '', anydeskAlias: '', antivirus: '', politicas: { cambioDias: '', minLongitud: '', bloqueoIntentos: '', bloqueoSegundos: '', bloqueoManual: false, cumpleCambio: null, cumpleLongitud: null, cumpleIntentos: null, cumpleBloqueo: null, cumple: null }, politicasFuente: '', usuarioSistemas: false, so: '', versiones: { so: '', antivirus: '', esetAgent: '', chrome: '' } },
    whatsappUsuario: '', firmaTecnico: '', firma: null
  };
}
// Saneo como prepToCloudDoc/prepFromCloud: la firma (data URL) no viaja
// si pasa de ~700 KB (límite de 1 MB por documento), igual que fotoSerie.
function mantToCloudDoc(m) {
  var eq = m.equipo || {};
  var pol = eq.politicas || {};
  var firmaTec = m.firmaTecnico || '';
  if (firmaTec && firmaTec.length > MAX_FOTO_CLOUD) firmaTec = '';
  var firmaUsr = m.firma || null;
  if (firmaUsr && firmaUsr.firma && firmaUsr.firma.length > MAX_FOTO_CLOUD) firmaUsr = Object.assign({}, firmaUsr, { firma: '' });
  function ck(o) { return { impresora: !!(o && o.impresora), cpu: !!(o && o.cpu), monitor: !!(o && o.monitor), teclado: !!(o && o.teclado), mouse: !!(o && o.mouse), noBreak: !!(o && o.noBreak) }; }
  var cond = ck(m.condiciones);
  cond.notas = (m.condiciones && m.condiciones.notas) || '';
  return {
    id: m.id, createdAt: m.createdAt || Date.now(), folio: (m.folio == null ? null : m.folio), estado: m.estado || 'borrador',
    tecnicoUid: m.tecnicoUid || '', tecnico: m.tecnico || '',
    empresa: m.empresa || 'Lapi', anio: (m.anio == null ? mantAnioActual() : m.anio),
    tipo: m.tipo || '', area: m.area || '', responsable: m.responsable || '',
    tiempoReparacion: m.tiempoReparacion || '', tiempoViaje: m.tiempoViaje || '', tiempoSistemaCaido: m.tiempoSistemaCaido || '',
    fechaServicio: m.fechaServicio || '', fechaTermino: m.fechaTermino || '',
    tituloCaso: m.tituloCaso || '', tipoFalla: m.tipoFalla || '',
    identificacion: ck(m.identificacion), descripcionEquipo: m.descripcionEquipo || '',
    condiciones: cond, preventivo: ck(m.preventivo),
    descripcionCambios: m.descripcionCambios || '', conclusion: m.conclusion || '', comentarios: m.comentarios || '',
    fechaPlaneacion: m.fechaPlaneacion || '', fechaCompromiso: m.fechaCompromiso || '', periodoPrueba: m.periodoPrueba || '', fechaLiberacion: m.fechaLiberacion || '',
    observaciones: m.observaciones || '', observacionesDetectadas: m.observacionesDetectadas || '',
    equipo: { tipo: eq.tipo || '', marca: eq.marca || '', modelo: eq.modelo || '', serie: eq.serie || '', hostname: eq.hostname || '', cpu: eq.cpu || '', ramGB: (eq.ramGB == null ? '' : eq.ramGB), discoGB: (eq.discoGB == null ? '' : eq.discoGB), discoTipo: eq.discoTipo || '', ip: eq.ip || '', redes: Array.isArray(eq.redes) ? eq.redes.map(function (r) { return { nombre: r.nombre || '', ip: r.ip || '', ipTipo: r.ipTipo || '' }; }) : [], impresora: eq.impresora || '', anydeskId: eq.anydeskId || '', anydeskAlias: eq.anydeskAlias || '', antivirus: eq.antivirus || '', politicas: { cambioDias: (pol.cambioDias == null ? '' : pol.cambioDias), minLongitud: (pol.minLongitud == null ? '' : pol.minLongitud), bloqueoIntentos: (pol.bloqueoIntentos == null ? '' : pol.bloqueoIntentos), bloqueoSegundos: (pol.bloqueoSegundos == null ? '' : pol.bloqueoSegundos), bloqueoManual: !!pol.bloqueoManual, cumpleCambio: (pol.cumpleCambio == null ? null : !!pol.cumpleCambio), cumpleLongitud: (pol.cumpleLongitud == null ? null : !!pol.cumpleLongitud), cumpleIntentos: (pol.cumpleIntentos == null ? null : !!pol.cumpleIntentos), cumpleBloqueo: (pol.cumpleBloqueo == null ? null : !!pol.cumpleBloqueo), cumple: (pol.cumple == null ? null : !!pol.cumple) }, politicasFuente: eq.politicasFuente || '', usuarioSistemas: !!eq.usuarioSistemas, so: eq.so || '', versiones: { so: ((eq.versiones && eq.versiones.so) || ''), antivirus: ((eq.versiones && eq.versiones.antivirus) || ''), esetAgent: ((eq.versiones && eq.versiones.esetAgent) || ''), chrome: ((eq.versiones && eq.versiones.chrome) || '') } },
    whatsappUsuario: m.whatsappUsuario || '',
    firmaTecnico: firmaTec,
    firma: firmaUsr,
    updatedAt: Date.now()
  };
}
function mantFromCloud(doc) {
  var m = newMantBlank();
  var d = doc || {};
  var eq = d.equipo || {};
  var pol = eq.politicas || {};
  var ver = eq.versiones || {};
  m.id = d.id || m.id;
  m.createdAt = d.createdAt || 0;
  m.folio = (d.folio == null ? null : d.folio);
  m.estado = d.estado || 'borrador';
  m.tecnicoUid = d.tecnicoUid || '';
  m.tecnico = d.tecnico || '';
  m.empresa = d.empresa || 'Lapi';
  m.anio = d.anio || null;
  if (!m.anio) { var mmAnio = /((?:19|20)\d\d)\s*$/.exec(String(d.tituloCaso || '')); m.anio = mmAnio ? Number(mmAnio[1]) : mantAnioActual(); }
  m.tipo = d.tipo || 'SOFTWARE/HARDWARE';
  m.area = d.area || '';
  m.responsable = d.responsable || '';
  m.tiempoReparacion = d.tiempoReparacion || '';
  m.tiempoViaje = d.tiempoViaje || '';
  m.tiempoSistemaCaido = d.tiempoSistemaCaido || '';
  m.fechaServicio = d.fechaServicio || '';
  m.fechaTermino = d.fechaTermino || '';
  m.tituloCaso = d.tituloCaso || '';
  m.tipoFalla = d.tipoFalla || '';
  ['identificacion', 'preventivo'].forEach(function (k) { var o = d[k] || {}; MANT_COMPONENTES.forEach(function (c) { m[k][c[0]] = !!o[c[0]]; }); });
  var cond = d.condiciones || {};
  MANT_COMPONENTES.forEach(function (c) { m.condiciones[c[0]] = !!cond[c[0]]; });
  m.condiciones.notas = cond.notas || '';
  m.descripcionEquipo = d.descripcionEquipo || '';
  m.descripcionCambios = d.descripcionCambios || '';
  m.conclusion = d.conclusion || '';
  m.comentarios = d.comentarios || '';
  m.fechaPlaneacion = d.fechaPlaneacion || '';
  m.fechaCompromiso = d.fechaCompromiso || '';
  m.periodoPrueba = d.periodoPrueba || '';
  m.fechaLiberacion = d.fechaLiberacion || '';
  m.observaciones = d.observaciones || '';
  m.observacionesDetectadas = d.observacionesDetectadas || '';
  m.equipo.tipo = eq.tipo || 'Laptop';
  m.equipo.marca = eq.marca || '';
  m.equipo.modelo = eq.modelo || '';
  m.equipo.serie = eq.serie || '';
  m.equipo.hostname = eq.hostname || '';
  m.equipo.cpu = eq.cpu || '';
  m.equipo.ramGB = (eq.ramGB == null ? '' : eq.ramGB);
  m.equipo.discoGB = (eq.discoGB == null ? '' : eq.discoGB);
  m.equipo.discoTipo = eq.discoTipo || '';
  m.equipo.ip = eq.ip || '';
  m.equipo.redes = Array.isArray(eq.redes) ? eq.redes.map(function (r) { return { nombre: r.nombre || '', ip: r.ip || '', ipTipo: r.ipTipo || '' }; }) : [];
  m.equipo.impresora = eq.impresora || '';
  m.equipo.anydeskId = eq.anydeskId || '';
  m.equipo.anydeskAlias = eq.anydeskAlias || '';
  m.equipo.antivirus = eq.antivirus || '';
  m.equipo.politicas.cambioDias = (pol.cambioDias == null ? '' : pol.cambioDias);
  m.equipo.politicas.minLongitud = (pol.minLongitud == null ? '' : pol.minLongitud);
  m.equipo.politicas.bloqueoIntentos = (pol.bloqueoIntentos == null ? '' : pol.bloqueoIntentos);
  m.equipo.politicas.bloqueoSegundos = (pol.bloqueoSegundos == null ? '' : pol.bloqueoSegundos);
  m.equipo.politicas.cumpleCambio = (pol.cumpleCambio == null ? null : !!pol.cumpleCambio);
  m.equipo.politicas.cumpleLongitud = (pol.cumpleLongitud == null ? null : !!pol.cumpleLongitud);
  m.equipo.politicas.cumpleIntentos = (pol.cumpleIntentos == null ? null : !!pol.cumpleIntentos);
  m.equipo.politicas.cumpleBloqueo = (pol.cumpleBloqueo == null ? null : !!pol.cumpleBloqueo);
  m.equipo.politicas.cumple = (pol.cumple == null ? null : !!pol.cumple);
  m.equipo.politicas.bloqueoManual = !!pol.bloqueoManual;
  m.equipo.politicasFuente = eq.politicasFuente || '';
  m.equipo.usuarioSistemas = !!eq.usuarioSistemas;
  m.equipo.so = eq.so || ver.so || '';
  m.equipo.versiones = { so: ver.so || '', antivirus: ver.antivirus || '', esetAgent: ver.esetAgent || '', chrome: ver.chrome || '' };
  m.whatsappUsuario = d.whatsappUsuario || '';
  m.firmaTecnico = d.firmaTecnico || '';
  m.firma = d.firma || null;
  return m;
}
// Políticas de contraseña (251): lo esperado es cambio cada 90 días,
// longitud mínima 10, bloqueo a los 5 intentos y bloqueo de 350 s.
// Cumple si el valor detectado está dentro de lo esperado (cambio cada 90
// días o menos, longitud 10 o más, bloqueo con 5 intentos o menos,
// bloqueo de 350 s o más). Sin dato no se puede decir: null.
function mantPoliticasCumple(pol) {
  pol = pol || {};
  function num(v) { if (v == null || v === '') return null; var n = Number(v); return isNaN(n) ? null : n; }
  var cambio = num(pol.cambioDias), lon = num(pol.minLongitud), inten = num(pol.bloqueoIntentos), bloq = num(pol.bloqueoSegundos);
  // (255) Bloqueo manual (LockoutDuration 0 en la directiva): el equipo
  // queda bloqueado hasta que un administrador lo desbloquee, así que
  // cumple el bloqueo sin importar los segundos.
  var manual = !!pol.bloqueoManual;
  var cC = cambio == null ? null : cambio <= 90;
  var cL = lon == null ? null : lon >= 10;
  var cI = inten == null ? null : inten <= 5;
  var cB = manual ? true : (bloq == null ? null : bloq >= 350);
  var vals = [cC, cL, cI, cB].filter(function (v) { return v !== null; });
  return { cambioDias: cambio, minLongitud: lon, bloqueoIntentos: inten, bloqueoSegundos: bloq, bloqueoManual: manual, cumpleCambio: cC, cumpleLongitud: cL, cumpleIntentos: cI, cumpleBloqueo: cB, cumple: vals.length ? vals.every(function (v) { return v === true; }) : null };
}
function politicasText(pol) {
  var c = mantPoliticasCumple(pol);
  var parts = [];
  parts.push('cambio cada ' + (c.cambioDias == null ? '—' : c.cambioDias + ' días') + (c.cumpleCambio == null ? '' : (c.cumpleCambio ? ' ✓' : ' ✗')));
  parts.push('longitud mínima ' + (c.minLongitud == null ? '—' : c.minLongitud) + (c.cumpleLongitud == null ? '' : (c.cumpleLongitud ? ' ✓' : ' ✗')));
  parts.push('bloqueo a los ' + (c.bloqueoIntentos == null ? '—' : c.bloqueoIntentos + ' intentos') + (c.cumpleIntentos == null ? '' : (c.cumpleIntentos ? ' ✓' : ' ✗')));
  parts.push(c.bloqueoManual ? 'bloqueo hasta desbloqueo manual ✓' : ('bloqueo ' + (c.bloqueoSegundos == null ? '—' : c.bloqueoSegundos + ' s') + (c.cumpleBloqueo == null ? '' : (c.cumpleBloqueo ? ' ✓' : ' ✗'))));
  return 'Políticas: ' + parts.join(' · ') + (c.cumple == null ? '' : (c.cumple ? ' — Cumple' : ' — No cumple'));
}
// Observaciones detectadas (251): los datos detectados se compilan en
// un texto (software y versiones, IPs/redes, impresora, AnyDesk,
// antivirus, políticas con su cumplimiento, usuario de sistemas,
// hostname, serie, modelo), no como campos sueltos.
function compileObservacionesDetectadas(d) {
  d = d || {};
  var det = d.detalles || {};
  var ver = d.versiones || {};
  var lines = [];
  var hw = hardwareLine(d);
  if (hw) lines.push(hw);
  var rd = redesLine(d);
  if (rd) lines.push(rd);
  var vl = versionesLine(ver);
  if (vl) lines.push(vl);
  if (d.so && !ver.so) lines.push('SO: ' + d.so);
  var ad = anydeskLine(d);
  if (ad) lines.push(ad);
  var imp = d.impresora || det.impresora || '';
  if (imp) lines.push('Impresora: ' + imp);
  var bl2 = bitlockerLine(d);
  if (bl2) lines.push(bl2);
  var av = ver.antivirus || d.antivirus || det.antivirus || '';
  if (av) lines.push('Antivirus: ' + av);
  var pol = d.politicas || det.politicas || null;
  if (pol) lines.push(politicasText(pol));
  var us = (typeof d.usuarioSistemas !== 'undefined') ? d.usuarioSistemas : det.usuarioSistemas;
  if (typeof us === 'boolean') lines.push('Usuario de sistemas: ' + (us ? 'Sí' : 'No'));
  if (d.hostname) lines.push('Hostname: ' + d.hostname);
  if (d.serie) lines.push('Serie: ' + d.serie);
  if (d.modelo) lines.push('Modelo: ' + ((d.marca ? d.marca + ' ' : '') + d.modelo));
  return lines.join('\n');
}
function mantFromDetectado(d) {
  var m = newMantBlank();
  var ver = d.versiones || {};
  var det = d.detalles || {};
  var pol = d.politicas || det.politicas || null;
  m.equipo.tipo = d.tipo || 'Desktop';
  m.equipo.marca = d.marca || '';
  m.equipo.modelo = d.modelo || '';
  m.equipo.serie = d.serie || '';
  m.equipo.hostname = d.hostname || '';
  m.equipo.cpu = d.cpu || '';
  m.equipo.ramGB = (d.ramGB == null ? '' : d.ramGB);
  m.equipo.discoGB = (d.discoGB == null ? '' : d.discoGB);
  m.equipo.discoTipo = d.discoTipo || '';
  m.equipo.ip = d.ip || '';
  m.equipo.redes = Array.isArray(d.redes) ? d.redes.map(function (r) { return { nombre: r.nombre || '', ip: r.ip || '', ipTipo: r.ipTipo || '' }; }) : [];
  m.equipo.impresora = d.impresora || det.impresora || '';
  m.equipo.anydeskId = d.anydeskId || '';
  m.equipo.anydeskAlias = d.anydeskAlias || '';
  m.equipo.antivirus = ver.antivirus || d.antivirus || det.antivirus || '';
  m.equipo.so = d.so || ver.so || '';
  m.equipo.versiones = { so: ver.so || '', antivirus: ver.antivirus || '', esetAgent: ver.esetAgent || '', chrome: ver.chrome || '' };
  if (pol) m.equipo.politicas = mantPoliticasCumple(pol);
  m.equipo.politicasFuente = det.politicasFuente || '';
  if (typeof d.usuarioSistemas !== 'undefined') m.equipo.usuarioSistemas = !!d.usuarioSistemas;
  else if (typeof det.usuarioSistemas !== 'undefined') m.equipo.usuarioSistemas = !!det.usuarioSistemas;
  m.observacionesDetectadas = compileObservacionesDetectadas(d);
  return m;
}
// Redes del formulario: "Wi-Fi: 192.168.1.45 (Dinámica), Ethernet:
// 10.0.0.20 (Estática)" o separadas con '·' (como las escribe
// redesText). Un segmento sin IP se guarda con su nombre y sin IP.
function parseRedesText(s) {
  var out = [];
  String(s || '').split(/[,·]/).forEach(function (seg) {
    seg = seg.trim();
    if (!seg) return;
    var m = /^(.*?):\s*([0-9]{1,3}(?:\.[0-9]{1,3}){3})\s*(?:\(([^)]*)\))?$/.exec(seg);
    if (m) { out.push({ nombre: (m[1] || '').trim(), ip: m[2], ipTipo: (m[3] || '').trim() }); return; }
    var ipOnly = /^([0-9]{1,3}(?:\.[0-9]{1,3}){3})$/.exec(seg);
    if (ipOnly) { out.push({ nombre: '', ip: ipOnly[1], ipTipo: '' }); return; }
    out.push({ nombre: seg, ip: '', ipTipo: '' });
  });
  return out;
}
// Visibilidad (251, más estricta que Por preparar): un usuario normal
// ve ÚNICAMENTE sus propios mantenimientos (tecnicoUid propio, con
// respaldo por nombre para registros viejos, igual que en Por preparar);
// los de otros analistas NO se ven en absoluto, sin toggle de 'ver otros'.
// El admin ve todos, con su selector de usuario.
function isOwnMant(m) {
  if (!cloudUser) return true;
  if (m.tecnicoUid) return m.tecnicoUid === cloudUser.uid;
  if (m.tecnico && (m.tecnico === technicianName() || m.tecnico === cloudUser.nombre)) return true;
  return false;
}
function isMantOfAnalyst(m, uid) {
  if (m.tecnicoUid) return m.tecnicoUid === uid;
  var u = null;
  teamUsers.forEach(function (x) { if (x.uid === uid) u = x; });
  if (u && m.tecnico) return m.tecnico === (u.nombre || u.email);
  return false;
}
function mantVisibleList() {
  var list = mantenimientos.slice().sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
  if (cloudRole === 'admin') {
    if (mantAdminViewUid && mantAdminViewUid !== 'todos') list = list.filter(function (m) { return isMantOfAnalyst(m, mantAdminViewUid); });
    return list;
  }
  return list.filter(isOwnMant);
}
function mantEstadoLabel(m) {
  return { borrador: 'Borrador', creada: 'Creada', firmada: 'Firmada', cancelada: 'Cancelada' }[m.estado] || m.estado || '—';
}
function mantCardHtml(m) {
  var eq = m.equipo || {};
  var pol = mantPoliticasCumple(eq.politicas || {});
  var polTxt = pol.cumple == null ? '' : (pol.cumple ? 'Políticas: ✓ Cumple' : 'Políticas: ✗ No cumple');
  var firmaTxt = m.firma ? ('Firmada por ' + (m.firma.nombre || '—') + (m.firma.satisfaccion != null && m.firma.satisfaccion !== '' ? ' · Satisfacción: ' + m.firma.satisfaccion + '/10' : '')) : (m.firmaTecnico ? 'Firma del técnico: sí · Firma del usuario: pendiente' : 'Sin firmas');
  var idLine = 'Serie: ' + (eq.serie || '—') + ' · Hostname: ' + (eq.hostname || '—') + ' · Modelo: ' + (eq.modelo || '—');
  return '<div class="card"><h2>' + esc(m.tituloCaso ? mantTituloCompuesto(m) : 'Mantenimiento sin título') + '</h2>' +
    '<div class="mant-id-line">' + esc(idLine) + '</div>' +
    '<div class="sub">' + esc((m.empresa || 'Lapi') + ' · ' + (m.tipo || '') + ' · ' + (mantAreaOf(m) || '—') + ' · Responsable: ' + (mantRespOf(m) || '—')) + '</div>' +
    '<div class="sub">Técnico: ' + esc(m.tecnico || '—') + ' · Fecha del servicio: ' + esc(m.fechaServicio || '—') + '</div>' +
    (polTxt ? '<div class="sub">' + esc(polTxt) + '</div>' : '') +
    '<div class="sub">' + esc(firmaTxt) + '</div>' +
    '<span class="badge ' + (m.estado === 'firmada' ? 'b-listo' : (m.estado === 'cancelada' ? 'b-prep' : 'b-entr')) + '">' + esc(mantEstadoLabel(m)) + (m.folio ? ' · Folio ' + esc(m.folio) : ' · Sin folio') + '</span>' +
    '<div class="actions">' +
    (m.estado === 'borrador' ? '<button class="btn-green" data-mant-edit="' + esc(m.id) + '">Editar</button>' : '<button class="btn-dark" data-mant-order="' + esc(m.id) + '">Ver orden</button>') +
    ((m.estado === 'creada' || m.estado === 'firmada') ? '<button class="btn-ghost" data-mant-cancel-order="' + esc(m.id) + '">Cancelar orden</button>' : '') +
    (m.estado === 'borrador' ? '<button class="btn-danger" data-mant-del="' + esc(m.id) + '">Eliminar</button>' : '') +
    ((cloudRole === 'admin' && m.estado !== 'borrador') ? '<button class="btn-danger" data-mant-del-order="' + esc(m.id) + '">Eliminar</button>' : '') +
    '</div></div>';
}
function renderMant() {
  var box = document.getElementById('mantList');
  if (!box) return;
  var isAdmin = cloudRole === 'admin';
  var row = document.getElementById('mantAdminRow');
  if (row) row.hidden = !isAdmin;
  if (isAdmin) refreshMantAdminFilter();
  var list = mantVisibleList();
  if (!list.length) { box.innerHTML = '<div class="empty">No hay mantenimientos.</div>'; return; }
  box.innerHTML = list.map(mantCardHtml).join('');
}
function refreshMantAdminFilter() {
  var sel = document.getElementById('mantAdminFilter');
  if (!sel) return;
  var cur = mantAdminViewUid || 'todos';
  sel.innerHTML = '<option value="todos">Todos los usuarios</option>' + teamUsers.map(function (u) {
    return '<option value="' + esc(u.uid) + '"' + (u.uid === cur ? ' selected' : '') + '>' + esc(u.nombre || u.email || 'Usuario') + '</option>';
  }).join('');
  sel.value = cur;
}
function mantDetCardHtml(d, esPrincipal) {
  var hwLine = hardwareLine(d);
  if (d.so) hwLine = hwLine ? hwLine + ' • SO: ' + d.so : 'SO: ' + d.so;
  var blLine = bitlockerLine(d);
  var estado = detEstado(d);
  var badgeCls = estado === 'entregado' ? 'b-listo' : (estado === 'guardado' ? 'b-entr' : 'b-prep');
  return '<div class="card' + (esPrincipal ? ' det-principal' : '') + '"><h2>' + esc(d.hostname || 'Equipo') + '</h2>' +
    (esPrincipal ? '<span class="badge b-listo">🆕 Recién detectado</span> ' : '') +
    '<span class="badge ' + badgeCls + '">' + DET_ESTADO_LABEL[estado] + '</span>' +
    '<div class="sub">' + esc((d.marca || '') + ' ' + (d.modelo || '')) + ' · Serie: ' + esc(d.serie || '—') + '</div>' +
    (hwLine ? '<div class="sub">' + esc(hwLine) + '</div>' : '') +
    (blLine ? '<div class="sub">' + esc(blLine) + '</div>' : '') +
    '<div class="sub">Detectado ' + timeAgo(d.detectadoEn) + (d.detectadoPor ? ' por ' + esc(d.detectadoPor) : '') + '</div>' +
    detEstadoHtml(d) +
    '<div class="actions"><button class="btn-green" data-mant-det-use="' + esc(d.id) + '">🔧 Dar mantenimiento a este equipo</button>' +
    '<button class="btn-dark" data-mant-det-wa="' + esc(d.id) + '">📲 Compartir por WhatsApp</button>' +
    '<button class="btn-dark" data-mant-det-mail="' + esc(d.id) + '">✉️ Compartir por correo</button></div></div>';
}
// Mantenimientos (282): misma organización que Equipos detectados:
// principal recién detectado y el resto en Pendientes / Guardados /
// Entregados con contadores.
function renderMantDetectados() {
  var box = document.getElementById('mantDetList');
  if (!box) return;
  var ag = agruparDetectados(detectados);
  if (!ag.principal) { box.innerHTML = '<div class="empty">No hay equipos detectados pendientes.</div>'; return; }
  var html = '<h3 class="det-seccion">🆕 Recién detectado (1)</h3>' + mantDetCardHtml(ag.principal, true);
  DET_ESTADOS.forEach(function (e) {
    var lista = ag.grupos[e];
    html += '<h3 class="det-seccion">' + DET_ESTADO_PLURAL[e] + ' (' + lista.length + ')</h3>';
    html += lista.length ? lista.map(function (d) { return mantDetCardHtml(d, false); }).join('')
      : '<div class="empty">Sin equipos ' + DET_ESTADO_PLURAL[e].toLowerCase() + '.</div>';
  });
  box.innerHTML = html;
}
function renderMantCheckboxes() {
  function groupHtml(prefix) {
    return MANT_COMPONENTES.map(function (c) {
      return '<label><input type="checkbox" id="' + prefix + '-' + c[0] + '"> ' + c[1] + '</label>';
    }).join('');
  }
  var a = document.getElementById('accs-mant-id'); if (a) a.innerHTML = groupHtml('fM-id');
  var b = document.getElementById('accs-mant-cond'); if (b) b.innerHTML = groupHtml('fM-cond');
  var c = document.getElementById('accs-mant-prev'); if (c) c.innerHTML = groupHtml('fM-prev');
}
// Nombre de quien presta el servicio (251): mismo patrón prefillTecnico
// de la 2.0.18 — se llena solo con el login; si el técnico lo escribe a
// mano, se respeta.
function prefillMantTecnico() {
  var f = document.getElementById('fM-tecnico');
  var name = technicianName();
  if (f && name && (!f.value || f.value === prefillMantUserName)) { f.value = name; prefillMantUserName = name; }
}
function mantVal(id) { var el = document.getElementById(id); return el ? String(el.value == null ? '' : el.value) : ''; }
function mantCheck(id) { var el = document.getElementById(id); return !!(el && el.checked); }
function mantSetVal(id, v) { var el = document.getElementById(id); if (el) el.value = (v == null ? '' : v); }
function mantSetCheck(id, v) { var el = document.getElementById(id); if (el) el.checked = !!v; }
function mantNum(id) { var s = mantVal(id).trim(); if (s === '') return ''; var n = Number(s); return isNaN(n) ? s : n; }
function mantScrollTo(id) { var el = document.getElementById(id); if (el && el.scrollIntoView) el.scrollIntoView(); }
function mantReadForm() {
  var m = mantFormBase ? mantFromCloud(mantToCloudDoc(mantFormBase)) : newMantBlank();
  m.tecnico = mantVal('fM-tecnico').trim() || technicianName();
  m.tecnicoUid = tecnicoUidFor(m.tecnico);
  m.empresa = mantVal('fM-empresa') || 'Lapi';
  var anioSel = Number(mantVal('fM-anio')) || mantAnioActual();
  m.anio = anioSel;
  var swTipo = mantCheck('fM-tipo-sw'), hwTipo = mantCheck('fM-tipo-hw');
  m.tipo = (swTipo && hwTipo) ? 'SOFTWARE/HARDWARE' : (swTipo ? 'SOFTWARE' : (hwTipo ? 'HARDWARE' : ''));
  m.area = mantVal('fM-area').trim();
  m.responsable = mantVal('fM-responsable').trim();
  m.tiempoReparacion = mantVal('fM-tRep').trim();
  m.tiempoViaje = mantVal('fM-tViaje').trim();
  m.tiempoSistemaCaido = mantVal('fM-tCaido').trim();
  m.fechaServicio = mantVal('fM-fechaServ');
  m.fechaTermino = mantVal('fM-fechaTerm');
  var titBase = mantTituloBase(mantVal('fM-titulo'));
  m.tituloCaso = titBase ? titBase + ' ' + anioSel : '';
  m.tipoFalla = mantVal('fM-tipoFalla').trim();
  MANT_COMPONENTES.forEach(function (c) {
    m.identificacion[c[0]] = mantCheck('fM-id-' + c[0]);
    m.condiciones[c[0]] = mantCheck('fM-cond-' + c[0]);
    m.preventivo[c[0]] = mantCheck('fM-prev-' + c[0]);
  });
  m.descripcionEquipo = mantVal('fM-descEquipo').trim();
  m.condiciones.notas = mantVal('fM-condNotas').trim();
  m.descripcionCambios = mantVal('fM-descCambios').trim();
  m.conclusion = mantVal('fM-conclusion').trim();
  m.comentarios = mantVal('fM-comentarios').trim();
  m.fechaPlaneacion = mantVal('fM-fechaPlan');
  m.fechaCompromiso = mantVal('fM-fechaComp');
  m.periodoPrueba = mantVal('fM-periodoPrueba').trim();
  m.fechaLiberacion = mantVal('fM-fechaLib');
  m.observaciones = mantVal('fM-observaciones').trim();
  m.observacionesDetectadas = mantVal('fM-obsDet');
  m.whatsappUsuario = mantVal('fM-whatsapp').trim();
  var eq = m.equipo;
  eq.tipo = mantVal('fM-eq-tipo') || 'Laptop';
  eq.marca = mantVal('fM-eq-marca').trim();
  eq.modelo = mantVal('fM-modelo').trim();
  eq.serie = mantVal('fM-serie').trim();
  eq.hostname = mantVal('fM-hostname').trim();
  eq.cpu = mantVal('fM-eq-cpu').trim();
  eq.ramGB = mantNum('fM-eq-ram');
  eq.discoGB = mantNum('fM-eq-disco');
  eq.discoTipo = mantVal('fM-eq-discoTipo').trim();
  eq.ip = mantVal('fM-eq-ip').trim();
  eq.redes = parseRedesText(mantVal('fM-eq-redes'));
  eq.impresora = mantVal('fM-eq-impresora').trim();
  eq.anydeskId = mantVal('fM-eq-anydesk').trim();
  eq.anydeskAlias = mantVal('fM-eq-anydeskAlias').trim();
  eq.antivirus = mantVal('fM-eq-antivirus').trim();
  eq.so = mantVal('fM-eq-so').trim();
  eq.usuarioSistemas = mantCheck('fM-eq-usuarioSistemas');
  eq.politicas = mantPoliticasCumple({ cambioDias: mantNum('fM-pol-cambio'), minLongitud: mantNum('fM-pol-long'), bloqueoIntentos: mantNum('fM-pol-intentos'), bloqueoSegundos: mantNum('fM-pol-bloqueo'), bloqueoManual: !!(m.equipo.politicas && m.equipo.politicas.bloqueoManual) });
  if (mantFirmaData) m.firmaTecnico = mantFirmaData;
  return m;
}
function mantFillForm(m) {
  mantSetVal('fM-tecnico', m.tecnico);
  mantSetVal('fM-empresa', mantEmpresaOf(m));
  mantSetCheck('fM-tipo-sw', !m.tipo || String(m.tipo).indexOf('SOFTWARE') !== -1);
  mantSetCheck('fM-tipo-hw', !m.tipo || String(m.tipo).indexOf('HARDWARE') !== -1);
  mantSetVal('fM-area', m.area);
  mantSetVal('fM-responsable', m.responsable);
  mantSetVal('fM-tRep', m.tiempoReparacion);
  mantSetVal('fM-tViaje', m.tiempoViaje);
  mantSetVal('fM-tCaido', m.tiempoSistemaCaido);
  mantSetVal('fM-fechaServ', m.fechaServicio);
  mantSetVal('fM-fechaTerm', m.fechaTermino);
  mantSetVal('fM-titulo', mantTituloBase(m.tituloCaso) || MANT_TITULO_DEF);
  mantSetVal('fM-anio', String(mantAnioOf(m)));
  mantSetVal('fM-tipoFalla', m.tipoFalla);
  MANT_COMPONENTES.forEach(function (c) {
    mantSetCheck('fM-id-' + c[0], m.identificacion[c[0]]);
    mantSetCheck('fM-cond-' + c[0], m.condiciones[c[0]]);
    mantSetCheck('fM-prev-' + c[0], m.preventivo[c[0]]);
  });
  mantSetVal('fM-descEquipo', m.descripcionEquipo);
  mantSetVal('fM-condNotas', m.condiciones.notas);
  mantSetVal('fM-descCambios', m.descripcionCambios);
  mantSetVal('fM-conclusion', m.conclusion);
  mantSetVal('fM-comentarios', m.comentarios);
  mantSetVal('fM-fechaPlan', m.fechaPlaneacion);
  mantSetVal('fM-fechaComp', m.fechaCompromiso);
  mantSetVal('fM-periodoPrueba', m.periodoPrueba);
  mantSetVal('fM-fechaLib', m.fechaLiberacion);
  mantSetVal('fM-observaciones', m.observaciones);
  mantSetVal('fM-obsDet', m.observacionesDetectadas);
  mantSetVal('fM-whatsapp', m.whatsappUsuario);
  var eq = m.equipo || {};
  mantSetVal('fM-eq-tipo', eq.tipo);
  mantSetVal('fM-eq-marca', eq.marca);
  mantSetVal('fM-modelo', eq.modelo);
  mantSetVal('fM-serie', eq.serie);
  mantSetVal('fM-hostname', eq.hostname);
  mantSetVal('fM-eq-cpu', eq.cpu);
  mantSetVal('fM-eq-ram', eq.ramGB);
  mantSetVal('fM-eq-disco', eq.discoGB);
  mantSetVal('fM-eq-discoTipo', eq.discoTipo);
  mantSetVal('fM-eq-ip', eq.ip);
  mantSetVal('fM-eq-redes', redesText(eq));
  mantSetVal('fM-eq-impresora', eq.impresora);
  mantSetVal('fM-eq-anydesk', eq.anydeskId);
  mantSetVal('fM-eq-anydeskAlias', eq.anydeskAlias);
  mantSetVal('fM-eq-antivirus', eq.antivirus);
  mantSetVal('fM-eq-so', eq.so);
  mantSetCheck('fM-eq-usuarioSistemas', eq.usuarioSistemas);
  var pol = eq.politicas || {};
  mantSetVal('fM-pol-cambio', pol.cambioDias);
  mantSetVal('fM-pol-long', pol.minLongitud);
  mantSetVal('fM-pol-intentos', pol.bloqueoIntentos);
  mantSetVal('fM-pol-bloqueo', pol.bloqueoSegundos);
  mantPolFuente = (m.equipo && m.equipo.politicasFuente) || '';
  refreshMantPolLine();
  mantFirmaData = m.firmaTecnico || '';
  mantDrawFirmaOnCanvas(mantFirmaData);
}
function mantFormHasData() {
  var ids = ['fM-serie', 'fM-hostname', 'fM-modelo', 'fM-area', 'fM-responsable', 'fM-tRep', 'fM-tViaje', 'fM-tCaido', 'fM-fechaServ', 'fM-fechaTerm', 'fM-titulo', 'fM-tipoFalla', 'fM-descEquipo', 'fM-condNotas', 'fM-descCambios', 'fM-conclusion', 'fM-comentarios', 'fM-fechaPlan', 'fM-fechaComp', 'fM-periodoPrueba', 'fM-fechaLib', 'fM-observaciones', 'fM-obsDet', 'fM-whatsapp', 'fM-eq-marca', 'fM-eq-cpu', 'fM-eq-ram', 'fM-eq-disco', 'fM-eq-discoTipo', 'fM-eq-ip', 'fM-eq-redes', 'fM-eq-impresora', 'fM-eq-anydesk', 'fM-eq-anydeskAlias', 'fM-eq-antivirus', 'fM-eq-so'];
  var defVals = { 'fM-tRep': '/', 'fM-tViaje': '/', 'fM-tCaido': '/', 'fM-tipoFalla': '/', 'fM-fechaPlan': '/', 'fM-fechaComp': '/', 'fM-periodoPrueba': '/', 'fM-titulo': MANT_TITULO_DEF, 'fM-descCambios': MANT_DESC_CAMBIOS_DEF };
  for (var i = 0; i < ids.length; i++) { var vv = mantVal(ids[i]).trim(); if (vv && defVals[ids[i]] !== vv) return true; }
  var any = false;
  MANT_COMPONENTES.forEach(function (c) { if (mantCheck('fM-id-' + c[0]) || mantCheck('fM-cond-' + c[0]) || mantCheck('fM-prev-' + c[0])) any = true; });
  if (mantCheck('fM-eq-usuarioSistemas')) any = true;
  if (mantFirmaData) any = true;
  return any;
}
// Validación de 'Crear orden de servicio' (251): serie, hostname y
// modelo son obligatorios y destacados (aclaración de Gerardo 23:53) —
// si falta alguno, no se crea la orden y el toast dice cuál falta. El
// borrador SÍ se puede guardar sin ellos: lo que no se asigna es el folio.
// (255) Obligatorios para crear la orden: serie, hostname, modelo, tipo,
// título, tipo de falla, descripción, fecha del servicio, WhatsApp y
// firma del técnico. Área y Responsable YA NO son obligatorios: se llenan
// con lo que el usuario envía al firmar (mantFillFromFirma). La lista
// completa sirve para marcar en rojo cada campo vacío (punto 2); la
// función vieja sigue devolviendo el primero para el toast.
function mantFaltantesCrear(m) {
  var out = [];
  function falta(id, label, ok) { if (!ok) out.push({ id: id, label: label }); }
  falta('fM-serie', 'el número de serie del equipo', m.equipo.serie);
  falta('fM-hostname', 'el hostname del equipo', m.equipo.hostname);
  falta('fM-modelo', 'el modelo del equipo', m.equipo.modelo);
  if (!m.tipo) { out.push({ id: 'fM-tipo-sw', label: 'el tipo de mantenimiento' }); out.push({ id: 'fM-tipo-hw', label: 'el tipo de mantenimiento' }); }
  falta('fM-titulo', 'el título del caso', m.tituloCaso);
  falta('fM-tipoFalla', 'el tipo de falla', m.tipoFalla);
  falta('fM-descEquipo', 'la descripción del equipo', m.descripcionEquipo);
  falta('fM-fechaServ', 'la fecha del servicio', m.fechaServicio);
  falta('fM-whatsapp', 'el WhatsApp del usuario', m.whatsappUsuario);
  falta('fM-firmaCanvas', 'la firma del técnico', m.firmaTecnico);
  return out;
}
function mantFaltaCrear(m) {
  var f = mantFaltantesCrear(m);
  return f.length ? f[0].label : null;
}
// (255) Marca en rojo los campos obligatorios vacíos; se quita al
// escribir o cambiar el campo (listener en #mantFormBox).
function mantMarcarFaltantes(list) {
  var prev = document.querySelectorAll('.campo-falta');
  for (var i = 0; i < prev.length; i++) prev[i].classList.remove('campo-falta');
  list.forEach(function (f) { var el = document.getElementById(f.id); if (el && el.classList) el.classList.add('campo-falta'); });
}
function mantLimpiarFaltantes() { mantMarcarFaltantes([]); }
function mantOpenForm(m, fromDetId) {
  mantFormBase = m || null;
  mantFormId = m ? m.id : null;
  mantFormFromDet = fromDetId || null;
  mantFirmaData = m ? (m.firmaTecnico || '') : '';
  document.getElementById('mantFormTitle').textContent = m ? 'Editar borrador' : 'Nuevo mantenimiento';
  document.getElementById('mantFormBox').hidden = false;
  document.getElementById('mantOrderBox').hidden = true;
  document.getElementById('mantDetBox').hidden = true;
  if (m) mantFillForm(m); else { mantClearForm(); prefillMantTecnico(); }
  mantLimpiarFaltantes();
  mantApplyDefaults();
  mantScrollTo('mantFormBox');
}
function mantClearForm() {
  mantFormBase = null;
  mantFormId = null;
  mantFormFromDet = null;
  mantFirmaData = '';
  mantFillForm(newMantBlank());
  mantClearFirmaCanvas();
  prefillMantTecnico();
}
function mantCloseForm() {
  document.getElementById('mantFormBox').hidden = true;
  mantFormBase = null;
  mantFormId = null;
  mantFormFromDet = null;
  mantFirmaData = '';
  renderMant();
}
function mantSave(m) {
  var i = -1;
  mantenimientos.forEach(function (x, idx) { if (x.id === m.id) i = idx; });
  if (i === -1) mantenimientos.push(m); else mantenimientos[i] = m;
  saveMantLocal();
  cloudUpsertMant(m);
  renderMant();
}
function cloudUpsertMant(m) {
  if (!CLOUD_ENABLED || !cloudUser || !window.Cloud || !window.Cloud.upsertMant) return;
  window.Cloud.upsertMant(mantToCloudDoc(m)).catch(function (e) { console.warn('No se pudo guardar el mantenimiento en la nube', e); });
}
function cloudDeleteMant(id) {
  if (!CLOUD_ENABLED || !cloudUser || !window.Cloud || !window.Cloud.deleteMant) return;
  window.Cloud.deleteMant(id).catch(function (e) { console.warn('No se pudo borrar el mantenimiento en la nube', e); });
}
function loadMantLocal() {
  try {
    var raw = localStorage.getItem(MANT_LS_KEY);
    if (raw) { var arr = JSON.parse(raw); if (Array.isArray(arr)) mantenimientos = arr.map(mantFromCloud); }
  } catch (e) {}
}
function saveMantLocal() {
  try { localStorage.setItem(MANT_LS_KEY, JSON.stringify(mantenimientos.map(mantToCloudDoc))); } catch (e) {}
}
// Al recibir la lista de la nube, conservar los borradores locales que la
// nube aún no trae (igual que mergePrepsWithLocal).
function mergeMantWithLocal(docs) {
  var localById = {};
  mantenimientos.forEach(function (m) { localById[m.id] = m; });
  var out = docs.map(function (d) { return mantFromCloud(d); });
  var ids = {};
  out.forEach(function (m) { ids[m.id] = true; });
  Object.keys(localById).forEach(function (id) { if (!ids[id]) out.push(localById[id]); });
  return out;
}
async function migrateLocalMants() {
  try {
    if (!window.Cloud.getAllMantenimientos) return;
    var flag = MANT_MIG_KEY + ':' + cloudUser.uid;
    if (localStorage.getItem(flag)) return;
    var inCloud = await window.Cloud.getAllMantenimientos();
    var ids = {};
    inCloud.forEach(function (d) { ids[d.id] = true; });
    var pendientes = mantenimientos.filter(function (m) { return !ids[m.id]; });
    for (var i = 0; i < pendientes.length; i++) {
      await window.Cloud.upsertMant(mantToCloudDoc(pendientes[i]));
    }
    localStorage.setItem(flag, '1');
  } catch (e) { console.warn('Migración de mantenimientos pendiente', e); }
}
async function mantCrearOrden() {
  var m = mantReadForm();
  var faltantes = mantFaltantesCrear(m);
  if (faltantes.length) {
    mantMarcarFaltantes(faltantes);
    var nombres = [];
    faltantes.forEach(function (f) { if (nombres.indexOf(f.label) === -1) nombres.push(f.label); });
    showToast('Falta ' + nombres.join(', ') + ' para crear la orden.');
    return;
  }
  var folio = null;
  if (window.Cloud && window.Cloud.asignarFolio && CLOUD_ENABLED && cloudUser) {
    try { folio = await window.Cloud.asignarFolio(); } catch (e) { folio = null; }
  }
  if (!folio) {
    // Sin conexión: no se puede asignar folio; se guarda como borrador sin folio.
    m.estado = 'borrador';
    m.folio = null;
    mantSave(m);
    mantFormBase = m;
    mantFormId = m.id;
    showToast('Sin conexión: no se pudo asignar folio. Se guardó como borrador sin folio.');
    return;
  }
  m.folio = folio;
  m.estado = 'creada';
  mantSave(m);
  if (mantFormFromDet) cloudMarkDetectadoUsado(mantFormFromDet);
  mantCloseForm();
  mantShowOrder(m.id);
  showToast('Orden de servicio creada con folio ' + folio + '.');
}
function mantGuardarBorrador() {
  var m = mantReadForm();
  if (!m.folio) { m.estado = 'borrador'; m.folio = null; }
  mantSave(m);
  mantFormBase = m;
  mantFormId = m.id;
  showToast(m.folio ? 'Orden guardada.' : 'Borrador guardado.');
}
function mantCancelarForm() {
  if (!mantFormHasData()) { mantCloseForm(); return; }
  showConfirm('¿Descartar los cambios sin guardar?').then(function (ok) {
    if (!ok) return;
    mantCloseForm();
  });
}
function mantUseDetectado(id) {
  var d = null;
  detectados.forEach(function (x) { if (String(x.id) === String(id)) d = x; });
  if (!d) { showToast('Ese equipo detectado ya no está en la lista.'); return; }
  var m = mantFromDetectado(d);
  mantOpenForm(m, d.id);
  showToast('Datos del equipo detectado cargados. Revisa la serie, el hostname y el modelo.');
}
function mantFind(id) { var f = null; mantenimientos.forEach(function (x) { if (x.id === id) f = x; }); return f; }
function mantFirmaUrl(m) { return FIRMA_URL_BASE + '?id=' + encodeURIComponent(m.id); }
// Número para wa.me: solo dígitos; si tiene 10 dígitos es de México y se
// le antepone 52 (interpretación 251).
function mantWaNumber(num) {
  var d = String(num || '').replace(/\D/g, '');
  if (d.length === 10) d = '52' + d;
  return d;
}
function mantFirmaWaUrl(m) {
  var num = mantWaNumber(m.whatsappUsuario);
  var txt = 'Hola, te comparto la orden de servicio' + (m.folio ? ' con folio ' + m.folio : '') + ' de Checklist de Soporte. Para firmarla abre este enlace: ' + mantFirmaUrl(m);
  return 'https://wa.me/' + num + '?text=' + encodeURIComponent(txt);
}
function mantEnviarLink() {
  var m = mantFind(mantOrderId);
  if (!m) return;
  if (!mantWaNumber(m.whatsappUsuario)) { showToast('Falta el WhatsApp del usuario para enviar el formulario.'); return; }
  window.open(mantFirmaWaUrl(m), '_blank');
}
function mantPdfFalta(m) {
  if (!m.firmaTecnico) return 'la firma del técnico';
  if (!m.firma || !m.firma.firma) return 'la firma del usuario';
  return null;
}
// (255) Responsable y Área sin llenar al crear la orden: se toman de lo
// que el usuario envió al firmar (nombre y área del formulario de firma).
function mantRespOf(m) { return (m.responsable || (m.firma && m.firma.nombre) || ''); }
function mantAreaOf(m) { return (m.area || (m.firma && m.firma.area) || ''); }
// (255) Llena responsable/área con la firma llegada y lo guarda (update
// autenticado de la propia orden; nunca en firma.html, cuya regla pública
// solo deja tocar firma+estado). Solo si faltan: la guarda impide
// reescribir en bucle cuando la suscripción vuelva a disparar.
function mantFillFromFirma(m) {
  if (!m || !m.firma || !m.firma.firma) return false;
  if (m.estado === 'cancelada') return false;
  var cambio = false;
  if (!m.responsable && m.firma.nombre) { m.responsable = m.firma.nombre; cambio = true; }
  if (!m.area && m.firma.area) { m.area = m.firma.area; cambio = true; }
  if (!cambio) return false;
  if (CLOUD_ENABLED && cloudUser && (cloudRole === 'admin' || !m.tecnicoUid || m.tecnicoUid === cloudUser.uid)) mantSave(m);
  return true;
}
function renderMantOrder(m) {
  var eq = m.equipo || {};
  var body = document.getElementById('mantOrderBody');
  var both = !mantPdfFalta(m);
  var falta = mantPdfFalta(m);
  var html = '<h2>Orden de servicio' + (m.folio ? ' · Folio ' + esc(m.folio) : '') + '</h2>' +
    '<div class="sub">Estado: ' + esc(mantEstadoLabel(m)) + ' · Empresa: ' + esc(mantEmpresaOf(m)) + ' · Tipo: ' + esc(m.tipo || '—') + ' · Área: ' + esc(mantAreaOf(m) || 'Pendiente de firma') + '</div>' +
    '<div class="mant-id-line">Serie: ' + esc(eq.serie || '—') + ' · Hostname: ' + esc(eq.hostname || '—') + ' · Modelo: ' + esc(eq.modelo || '—') + '</div>' +
    '<div class="sub">Técnico: ' + esc(m.tecnico || '—') + ' · Responsable: ' + esc(mantRespOf(m) || 'Pendiente de firma') + '</div>' +
    '<div class="sub">Título del caso: ' + esc(mantTituloCompuesto(m)) + ' · Tipo de falla: ' + esc(m.tipoFalla || '—') + '</div>' +
    '<div class="sub">Fecha del servicio: ' + esc(m.fechaServicio || '—') + (m.fechaTermino ? ' · Término: ' + esc(m.fechaTermino) : '') + '</div>' +
    '<div class="sub">Firma del técnico: ' + (m.firmaTecnico ? 'sí ✓' : 'pendiente') + ' · Firma del usuario: ' + (m.firma && m.firma.firma ? 'sí ✓ (' + esc(m.firma.nombre || '') + ')' : 'pendiente') + '</div>';
  if (m.firma && m.firma.firma) {
    html += '<div class="sub">El usuario firmó: ' + esc(m.firma.nombre || '—') + ' · Área: ' + esc(m.firma.area || '—') + ' · Satisfacción: ' + esc(String(m.firma.satisfaccion == null ? '—' : m.firma.satisfaccion)) + '/10' + (m.firma.firmadoEn ? ' · ' + fmtDate(m.firma.firmadoEn) : '') + '</div>';
    if (m.firma.comentarios) html += '<div class="sub">Comentarios del usuario: ' + esc(m.firma.comentarios) + '</div>';
  }
  html += '<div class="sub">Link de firma: <a href="' + esc(mantFirmaUrl(m)) + '">' + esc(mantFirmaUrl(m)) + '</a></div>';
  if (body) body.innerHTML = html;
  var shareBtn = document.getElementById('btnMantCompartir');
  if (shareBtn) shareBtn.disabled = !both;
  var note = document.getElementById('mantOrderNote');
  if (note) note.textContent = both ? 'La orden tiene ambas firmas: ya puedes compartir la copia y generar el PDF.' : ('Para compartir la copia y generar el PDF falta ' + falta + '.');
  var cancelBtn = document.getElementById('btnMantCancelarOrden');
  if (cancelBtn) cancelBtn.hidden = !(m.estado === 'creada' || m.estado === 'firmada');
  var delBtn = document.getElementById('btnMantEliminarOrden');
  if (delBtn) delBtn.hidden = !(cloudRole === 'admin' && m.estado !== 'borrador');
}
function mantShowOrder(id) {
  var m = mantFind(id);
  if (!m) { showToast('Esa orden ya no está en la lista.'); return; }
  mantOrderId = id;
  document.getElementById('mantFormBox').hidden = true;
  document.getElementById('mantDetBox').hidden = true;
  renderMantOrder(m);
  document.getElementById('mantOrderBox').hidden = false;
  mantScrollTo('mantOrderBox');
}
// (254) Actualizar la orden desde la nube: cuando el usuario firma por el
// link de WhatsApp, la vista abierta queda desactualizada ("Firma del
// usuario: pendiente") hasta recargar; el botón re-lee la orden y la
// re-renderiza. El toast dice el resultado real, nunca un éxito falso.
async function mantActualizarOrden() {
  if (!mantOrderId) return;
  var btn = document.getElementById('btnMantActualizar');
  if (btn) btn.disabled = true;
  try {
    if (!window.Cloud || !window.Cloud.getMantenimiento) { showToast('No se puede actualizar sin conexión a la nube.'); return; }
    var fresh = await window.Cloud.getMantenimiento(mantOrderId);
    if (!fresh) { showToast('La orden ya no existe en la nube.'); return; }
    var m = mantFromCloud(fresh);
    var i = -1;
    mantenimientos.forEach(function (x, idx) { if (x.id === m.id) i = idx; });
    if (i === -1) mantenimientos.push(m); else mantenimientos[i] = m;
    saveMantLocal();
    renderMant();
    mantFillFromFirma(m);
    renderMantOrder(m);
    if (m.firma && m.firma.firma) showToast('El usuario ya firmó ✓');
    else showToast('Sin cambios: el usuario aún no firma.');
  } catch (e) {
    showToast('No se pudo actualizar: ' + (e && e.message ? e.message : 'error de conexión'));
  } finally {
    if (btn) btn.disabled = false;
  }
}
function mantCancelarOrden() {
  var m = mantFind(mantOrderId);
  if (!m) return;
  showConfirm('¿Cancelar esta orden? Se conserva el registro y el folio ' + (m.folio || '—') + ' no se vuelve a usar.').then(function (ok) {
    if (!ok) return;
    m.estado = 'cancelada';
    mantSave(m);
    renderMantOrder(m);
    showToast('Orden cancelada. El folio no se reutiliza.');
  });
}
function mantEliminarOrden(id) {
  var m = mantFind(id || mantOrderId);
  if (!m) return;
  showConfirm('¿Eliminar esta orden de servicio? Esta acción no se puede deshacer.').then(function (ok) {
    if (!ok) return;
    mantenimientos = mantenimientos.filter(function (x) { return x.id !== m.id; });
    saveMantLocal();
    cloudDeleteMant(m.id);
    document.getElementById('mantOrderBox').hidden = true;
    mantOrderId = null;
    renderMant();
    showToast('Orden de servicio eliminada.');
  });
}
// Escala de satisfacción (251, interpretación): 0–3 INACEPTABLE,
// 4–7 ACEPTABLE, 8–10 EXCELENTE.
function satLabel(v) {
  if (v == null || v === '') return '—';
  var n = Number(v);
  if (isNaN(n)) return String(v);
  if (n <= 3) return n + ' (INACEPTABLE)';
  if (n <= 7) return n + ' (ACEPTABLE)';
  return n + ' (EXCELENTE)';
}
// (254) Orden de servicio con el formato de papel F0.S1.01 Rev0: encabezado
// con las tres empresas, folio en rojo, casillas SOFTWARE/HARDWARE, los
// campos del formato y las firmas en sus bloques. (255) Una hoja tamaño
// carta (612x792): la descripción del equipo lleva solo el hostname y los
// demás datos del equipo van al final, en Conclusión/Comentarios; ningún
// dato se pierde. Si el contenido se desborda, fluye limpio a la página 2
// (need() mueve la sección).
function buildPdfMant(m, sigImgs) {
  sigImgs = sigImgs || {};
  var eq = m.equipo || {};
  var pol = eq.politicas || {};
  var W = 612, H = 792, M = 36, USABLE = H - M * 2;
  var pages = [[]];
  var yt = 0;
  function cur() { return pages[pages.length - 1]; }
  function need(h) { if (yt + h > USABLE) { pages.push([]); yt = 0; } }
  function py(ytop) { return H - M - ytop; }
  function T(str, x, ytop, f, s, color, align) {
    cur().push({ k: 't', x: x, y: py(ytop) - (s || 9) * 0.8, f: f || 'F1', s: s || 9, str: pdfSafe(str), color: color || null, a: align || 'L' });
  }
  function R(x, ytop, w, h, fill) {
    cur().push({ k: 'r', x: x, y: py(ytop) - h, w: w, h: h, fill: (fill == null ? null : fill) });
  }
  function check(x, ytop, checked, label, s) {
    s = s || 9;
    R(x, ytop, 9, 9, null);
    if (checked) T('X', x + 1.5, ytop + 0.5, 'F2', 8);
    if (label) T(label, x + 13, ytop, 'F1', s);
  }
  function wrapLines(str, w, s) {
    return wrapText(pdfSafe(str), Math.max(10, Math.floor(w / ((s || 9) * 0.5))));
  }
  function hasImg(im) { return !!(im && im.bytes && im.w && im.h); }
  function fitImg(im, maxW, maxH) {
    var sc = Math.min(maxW / im.w, maxH / im.h, 1);
    return { w: Math.max(4, Math.round(im.w * sc)), h: Math.max(4, Math.round(im.h * sc)) };
  }
  function val(v) { return (v == null || v === '') ? '-' : String(v); }
  function compList(o) { return MANT_COMPONENTES.filter(function (c) { return o && o[c[0]]; }).map(function (c) { return c[1]; }); }

  var emp = mantEmpresaOf(m);
  var tipoSW = (m.tipo || '').indexOf('SOFTWARE') !== -1;
  var tipoHW = (m.tipo || '').indexOf('HARDWARE') !== -1;
  var tecImg = hasImg(sigImgs.tecnico) ? sigImgs.tecnico : null;
  var usrImg = hasImg(sigImgs.usuario) ? sigImgs.usuario : null;

  // 1. Encabezado: empresas + contacto (solo Lapi) a la izquierda;
  // título, folio en rojo y SOFTWARE/HARDWARE a la derecha.
  need(84);
  var y0 = yt;
  R(36, y0, 168, 84, null);
  [['Lapi', 'Lapi'], ['Ludi', 'Ludi'], ['Lapi Hemodiálisis', 'Lapi Hemodiálisis']].forEach(function (e, i) {
    check(44, y0 + 8 + i * 17, emp === e[0], e[1], 11);
  });
  if (emp === 'Lapi') {
    T('SISTEMAS', 44, y0 + 56, 'F2', 7);
    T('Rosa Blanca 63, Col. Molino de Rosas', 44, y0 + 63, 'F1', 7);
    T('C.P. 01470 Tel. 53371283 y 53370207', 44, y0 + 70, 'F1', 7);
    T('sistemas@lapi.com.mx, info@lapi.com.mx', 44, y0 + 77, 'F1', 6.5);
  }
  T('ORDEN DE SERVICIO', 390, y0 + 4, 'F2', 15, null, 'C');
  R(492, y0 + 24, 84, 24, null);
  T('FOLIO', 485, y0 + 30, 'F2', 8, null, 'R');
  T(val(m.folio), 534, y0 + 28, 'F2', 13, 'red', 'C');
  check(308, y0 + 56, tipoSW, 'SOFTWARE', 9);
  check(408, y0 + 56, tipoHW, 'HARDWARE', 9);
  yt += 84 + 3;

  // 2. Área / Responsable.
  need(28);
  y0 = yt;
  R(36, y0, 264, 28, null); R(312, y0, 264, 28, null);
  T('ÁREA / UNIDAD', 42, y0 + 4, 'F2', 7);
  T(val(mantAreaOf(m)), 42, y0 + 14, 'F1', 9);
  T('RESPONSABLE', 318, y0 + 4, 'F2', 7);
  T(val(mantRespOf(m)), 318, y0 + 14, 'F1', 9);
  yt += 28 + 3;

  // 3. Quién presta el servicio + tiempos y fechas.
  need(32);
  y0 = yt;
  var campos3 = [
    ['NOMBRE DE QUIEN PRESTA EL SERVICIO', val(m.tecnico), 145],
    ['TIEMPO DE REPARACIÓN', val(m.tiempoReparacion), 73],
    ['TIEMPO DE VIAJE', val(m.tiempoViaje), 73],
    ['TIEMPO DE SISTEMA CAÍDO', val(m.tiempoSistemaCaido), 73],
    ['FECHA DEL SERVICIO', val(m.fechaServicio), 73],
    ['FECHA DE TÉRMINO', val(m.fechaTermino), 73]
  ];
  var x3 = 36;
  campos3.forEach(function (c, i) {
    R(x3, y0, c[2], 32, null);
    T(c[0], x3 + 3, y0 + 4, 'F2', i === 0 ? 6 : 5);
    T(c[1], x3 + 5, y0 + 15, 'F1', 8.5);
    x3 += c[2] + (i < campos3.length - 1 ? 6 : 0);
  });
  yt += 32 + 3;

  // 4. Título del caso.
  need(28);
  y0 = yt;
  T('TÍTULO DEL CASO', 36, y0, 'F2', 8);
  R(36, y0 + 9, 540, 19, null);
  T(mantTituloCompuesto(m), 42, y0 + 13, 'F1', 9.5);
  yt += 28 + 3;

  // 5. Tipo de falla (caja gris).
  var fallaLines = wrapLines(val(m.tipoFalla), 528, 9);
  var h5 = 9 + 6 + fallaLines.length * 11 + 6;
  need(h5);
  y0 = yt;
  T('TIPO DE FALLA REPORTADA / SOLICITUD DESARROLLO DE SOFTWARE', 36, y0, 'F2', 8);
  R(36, y0 + 9, 540, h5 - 9, 0.88);
  fallaLines.forEach(function (ln, i) { T(ln, 42, y0 + 13 + i * 11, 'F1', 9); });
  yt += h5 + 3;

  // 6. Identificación del equipo: 6 casillas.
  need(22);
  y0 = yt;
  T('IDENTIFICACIÓN DEL EQUIPO', 36, y0, 'F2', 8);
  MANT_COMPONENTES.forEach(function (c, i) {
    check(36 + i * 90, y0 + 10, !!(m.identificacion && m.identificacion[c[0]]), c[1], 9);
  });
  yt += 20 + 3;

  // 7. Descripción del equipo: SOLO el hostname (255). Los demás datos
  // del equipo (marca, modelo, serie, hardware, versiones, políticas,
  // impresora, AnyDesk y observaciones detectadas) van al final, en
  // Conclusión/Comentarios. Nada se pierde, solo se reubica.
  var ver = eq.versiones || {};
  var h7 = 9 + 6 + 10 + 6;
  need(h7);
  y0 = yt;
  T('DESCRIPCIÓN DEL EQUIPO', 36, y0, 'F2', 8);
  R(36, y0 + 9, 540, h7 - 9, null);
  T('Hostname: ' + val(eq.hostname), 42, y0 + 13, 'F1', 8.5);
  yt += h7 + 3;

  // 8. Condiciones generales + notas.
  var notaLines = wrapLines('Notas: ' + val((m.condiciones && m.condiciones.notas) || ''), 528, 8.5);
  var h8 = 20 + notaLines.length * 9.5 + 4;
  need(h8);
  y0 = yt;
  T('CONDICIONES GENERALES EN QUE SE ENCONTRÓ EL EQUIPO', 36, y0, 'F2', 8);
  MANT_COMPONENTES.forEach(function (c, i) {
    check(36 + i * 90, y0 + 10, !!(m.condiciones && m.condiciones[c[0]]), c[1], 9);
  });
  notaLines.forEach(function (ln, i) { T(ln, 42, y0 + 22 + i * 9.5, 'F1', 8.5); });
  yt += h8 + 3;

  // 9. Mantenimiento preventivo: sopleteo, limpieza y revisión.
  need(22);
  y0 = yt;
  T('MANTENIMIENTO PREVENTIVO', 36, y0, 'F2', 8);
  T('SOPLETEO, LIMPIEZA Y REVISIÓN DE:', 36, y0 + 10, 'F2', 8);
  MANT_COMPONENTES.forEach(function (c, i) {
    check(250 + i * 55, y0 + 10, !!(m.preventivo && m.preventivo[c[0]]), c[1], 8);
  });
  yt += 20 + 3;

  // 10. Descripción de cambios (caja gris).
  var cambLines = wrapLines(val(m.descripcionCambios), 528, 9);
  var h10 = 9 + 6 + cambLines.length * 11 + 6;
  need(h10);
  y0 = yt;
  T('DESCRIPCIÓN DE CAMBIOS Y SERVICIO DE HARDWARE / DESARROLLO DE SOFTWARE', 36, y0, 'F2', 8);
  R(36, y0 + 9, 540, h10 - 9, 0.88);
  cambLines.forEach(function (ln, i) { T(ln, 42, y0 + 13 + i * 11, 'F1', 9); });
  yt += h10 + 3;

  // 11. Conclusión y/o comentarios (SISTEMAS): SOLO la conclusión (256).
  // Los datos del equipo salieron de aquí: iban duplicados (el texto de
  // "Datos detectados" repetía el bloque estructurado) y empujaban el
  // formato a 2 páginas. Ahora van abajo, en el cuadro COMENTARIOS.
  var conclLines = wrapLines('Conclusión: ' + val(m.conclusion), 528, 8.5);
  if (!conclLines.length) conclLines = ['-'];
  var h11 = 9 + 6 + conclLines.length * 9.5 + 6;
  need(h11);
  y0 = yt;
  T('CONCLUSIÓN Y/O COMENTARIOS DEL SERVICIO (SISTEMAS)', 36, y0, 'F2', 8);
  R(36, y0 + 9, 540, h11 - 9, null);
  conclLines.forEach(function (ln, i) { T(ln, 42, y0 + 13 + i * 9.5, 'F1', 8.5); });
  yt += h11 + 3;

  // 12. Cuatro bloques de fecha con firmas (Sistemas / Área solicitante).
  // Planeación, Compromiso y Periodo de prueba llevan '/' (sin firmar
  // ahí); solo la Liberación lleva la fecha elegida y ambas firmas.
  need(58);
  y0 = yt;
  var fases = [
    ['FECHA DE PLANEACIÓN', val(m.fechaPlaneacion), null, null],
    ['FECHA DE COMPROMISO DE INSTALACIÓN', val(m.fechaCompromiso), null, null],
    ['PERIODO DE PRUEBA', val(m.periodoPrueba), null, null],
    ['FECHA DE LIBERACIÓN', val(m.fechaLiberacion), tecImg, usrImg]
  ];
  fases.forEach(function (f, j) {
    var x = 36 + j * 135;
    T(f[0], x, y0, 'F2', 5.5);
    T(f[1], x, y0 + 9, 'F1', 8.5);
    R(x, y0 + 19, 61, 32, 0.88);
    R(x + 66, y0 + 19, 61, 32, 0.88);
    T('FIRMA', x + 30, y0 + 22, 'F1', 7, null, 'C');
    T('FIRMA', x + 96, y0 + 22, 'F1', 7, null, 'C');
    T('SISTEMAS', x + 30, y0 + 54, 'F1', 7, null, 'C');
    T('ÁREA SOLICITANTE', x + 96, y0 + 54, 'F1', 7, null, 'C');
    if (f[2]) { var d1 = fitImg(f[2], 57, 18); cur().push({ k: 'img', name: 'tecnico', x: x + 2, y: py(y0 + 29) - d1.h, w: d1.w, h: d1.h }); }
    else if (j === 3) T(m.tecnico || '-', x + 30, y0 + 30, 'F1', 7, null, 'C');
    if (f[3]) { var d2 = fitImg(f[3], 57, 18); cur().push({ k: 'img', name: 'usuario', x: x + 68, y: py(y0 + 29) - d2.h, w: d2.w, h: d2.h }); }
    else if (j === 3 && m.firma) T(m.firma.nombre || '-', x + 96, y0 + 30, 'F1', 7, null, 'C');
  });
  yt += 58 + 3;

  // 13. Comentarios del usuario + escala de satisfacción + conformidad.
  // (256) El cuadro gris COMENTARIOS lleva los datos del equipo en UN
  // SOLO bloque compacto y sin duplicar: una línea por dato, desde los
  // campos estructurados (nunca el texto "Datos detectados", que repetía
  // lo mismo). La descripción escrita solo si no es el hostname (que ya
  // está en la sección 7); SO/antivirus salen una sola vez (versión
  // detectada si la hay, si no el campo del equipo); si no hay ningún
  // dato estructurado y sí hay texto detectado viejo, se usa ese.
  var comLines = [];
  if (m.firma && m.firma.comentarios) wrapLines('Comentarios del usuario: ' + m.firma.comentarios, 246, 8.5).forEach(function (w) { comLines.push(w); });
  if (m.comentarios) wrapLines('Comentarios: ' + m.comentarios, 246, 8.5).forEach(function (w) { comLines.push(w); });
  if (m.observaciones) wrapLines('Observaciones: ' + m.observaciones, 246, 8.5).forEach(function (w) { comLines.push(w); });
  var eqBlock = ['Datos del equipo:'];
  if (m.descripcionEquipo && m.descripcionEquipo !== eq.hostname) eqBlock.push('Descripción: ' + m.descripcionEquipo);
  eqBlock.push('Serie: ' + val(eq.serie) + ', Modelo: ' + val(eq.modelo) + ', Tipo: ' + val(eq.tipo) + ', Marca: ' + val(eq.marca));
  eqBlock.push('Procesador: ' + val(eq.cpu) + ', RAM: ' + ((eq.ramGB == null || eq.ramGB === '') ? '-' : eq.ramGB + ' GB') + ', Disco: ' + ((eq.discoGB == null || eq.discoGB === '') ? '-' : eq.discoGB + ' GB' + (eq.discoTipo ? ' ' + eq.discoTipo : '')));
  var rd13 = redesText(eq);
  eqBlock.push('IP: ' + val(eq.ip) + (rd13 ? ', Redes: ' + rd13 : '') + ', Impresora: ' + val(eq.impresora));
  var so13 = ver.so || eq.so || '';
  var av13 = ver.antivirus || eq.antivirus || '';
  eqBlock.push('AnyDesk: ' + (eq.anydeskId ? anydeskDisplay(eq.anydeskId) + (eq.anydeskAlias ? ' (' + eq.anydeskAlias + ')' : '') : '-') + ', Antivirus: ' + val(av13) + ', SO: ' + val(so13));
  var extra13 = [];
  if (ver.esetAgent) extra13.push('Agente ESET: ' + ver.esetAgent);
  if (ver.chrome) extra13.push('Chrome: ' + ver.chrome);
  if (extra13.length) eqBlock.push(extra13.join(', '));
  eqBlock.push(pdfSafe(politicasText(pol)));
  eqBlock.push('Usuario de sistemas: ' + (eq.usuarioSistemas ? 'Sí' : 'No'));
  var eqVacio = !eq.serie && !eq.modelo && !eq.tipo && !eq.marca && !eq.cpu && (eq.ramGB == null || eq.ramGB === '') && (eq.discoGB == null || eq.discoGB === '') && !eq.ip && !rd13 && !eq.impresora && !eq.anydeskId && !av13 && !so13 && !ver.esetAgent && !ver.chrome;
  if (eqVacio && m.observacionesDetectadas) eqBlock = ['Datos del equipo:', 'Datos detectados: ' + m.observacionesDetectadas];
  eqBlock.forEach(function (ln) { wrapLines(ln, 246, 8.5).forEach(function (w) { comLines.push(w); }); });
  if (!comLines.length) comLines = ['-'];
  var h13 = Math.max(116, 16 + comLines.length * 9.5 + 6);
  need(h13);
  y0 = yt;
  R(36, y0, 258, h13, 0.88);
  T('COMENTARIOS', 42, y0 + 5, 'F2', 8);
  comLines.forEach(function (ln, i) { T(ln, 42, y0 + 16 + i * 9.5, 'F1', 8.5); });
  var xr = 302;
  var escLines = wrapText(pdfSafe('ESTIMADO USUARIO LE DAMOS A CONOCER COMO REFERENCIA LA SIGUIENTE ESCALA DE SATISFACCIÓN PARA PODER EVALUAR NUESTRO SERVICIO'), 65);
  escLines.forEach(function (ln, i) { T(ln, xr, y0 + i * 7.5, 'F1', 6.5); });
  var sat = m.firma ? m.firma.satisfaccion : null;
  var yEsc = y0 + escLines.length * 7.5 + 5;
  for (var n = 0; n <= 10; n++) {
    var bx = xr + n * 24;
    R(bx, yEsc, 20, 15, (sat != null && sat !== '' && Number(sat) === n) ? 0.75 : null);
    T(String(n), bx + 10, yEsc + 2, (sat != null && sat !== '' && Number(sat) === n) ? 'F2' : 'F1', 8, null, 'C');
  }
  T('Escala de satisfacción (0-10): ' + satLabel(sat), xr, yEsc + 17, 'F1', 8);
  if (sat != null && sat !== '') {
    var marks = [];
    for (var i2 = 0; i2 <= 10; i2++) marks.push(i2 === Number(sat) ? '[' + i2 + ']' : String(i2));
    T(marks.join('  '), xr, yEsc + 26, 'F1', 8);
  }
  T('INACEPTABLE 0-3, ACEPTABLE 4-7, EXCELENTE 8-10', xr, yEsc + 35, 'F1', 7.5);
  var yConf = yEsc + 46;
  R(xr, yConf, 274, h13 - (yConf - y0), 0.88);
  T('FECHA, NOMBRE Y FIRMA DE CONFORMIDAD', xr + 5, yConf + 4, 'F2', 6.5);
  if (m.firma) {
    T('Fecha: ' + fmtFecha(m.firma.firmadoEn), xr + 5, yConf + 14, 'F1', 7.5);
    T('Nombre: ' + (m.firma.nombre || '-') + '  Área: ' + (m.firma.area || '-'), xr + 5, yConf + 23, 'F1', 7.5);
    if (usrImg) { var d3 = fitImg(usrImg, 120, 14); cur().push({ k: 'img', name: 'usuario', x: xr + 5, y: py(yConf + 28) - d3.h, w: d3.w, h: d3.h }); }
    else T('Firma: ' + (m.firma.nombre || '-') + ' (guardada en la app)', xr + 5, yConf + 30, 'F1', 7.5);
  } else {
    T('Pendiente de firma.', xr + 5, yConf + 14, 'F1', 8);
  }
  yt += h13 + 3;

  // 14. Pie del formato.
  need(12);
  y0 = yt;
  T('F0.S1.01', 36, y0, 'F1', 8);
  T('Generado el ' + fmtDate(Date.now()) + ' - Checklist de Soporte', 306, y0, 'F1', 8, null, 'C');
  T('Rev0.', 576, y0, 'F1', 8, null, 'R');
  yt += 12;

  return assemblePdfOps(pages, sigImgs, { w: 612, h: 792 });
}
// Convierte una firma (data URL PNG del canvas o de la página de firma)
// a JPEG sobre fondo blanco, que es lo que el PDF puede incrustar.
function dataUrlToJpeg(dataUrl, maxW) {
  return new Promise(function (resolve) {
    try {
      if (typeof Image === 'undefined') { resolve(null); return; }
      var img = new Image();
      img.onload = function () {
        try {
          var c = document.createElement('canvas');
          var scale = Math.min(1, (maxW || 400) / (img.width || 1));
          c.width = Math.max(1, Math.round((img.width || 1) * scale));
          c.height = Math.max(1, Math.round((img.height || 1) * scale));
          var ctx = c.getContext('2d');
          if (!ctx) { resolve(null); return; }
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          var url = c.toDataURL('image/jpeg', 0.85);
          var b64 = (url || '').split(',')[1] || '';
          var bin = atob(b64);
          var bytes = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          resolve({ bytes: bytes, w: c.width, h: c.height });
        } catch (e) { resolve(null); }
      };
      img.onerror = function () { resolve(null); };
      img.src = dataUrl;
    } catch (e) { resolve(null); }
  });
}
async function mantPdfBlob(m) {
  var imgs = {};
  try {
    var t = await dataUrlToJpeg(m.firmaTecnico, 400);
    if (t) imgs.tecnico = t;
    if (m.firma && m.firma.firma) {
      var u = await dataUrlToJpeg(m.firma.firma, 400);
      if (u) imgs.usuario = u;
    }
  } catch (e) {}
  var blob = buildPdfMant(m, imgs);
  return { blob: blob, name: 'orden-servicio-' + (m.folio || m.id) + '.pdf' };
}
// (254) Guardar un PDF de verdad en el teléfono: Filesystem.writeFile en
// Documentos (respaldo CACHE), verificado con stat ANTES de avisar; luego
// se abre con FileOpener o se comparte con Share. Devuelve 'guardado' si
// el archivo quedó verificado, 'web' si no hay Capacitor nativo (el
// llamador usa entonces el camino web) y LANZA el error si la escritura
// falló en un teléfono (el llamador lo muestra, no promete nada falso).
async function guardarPdfCapacitor(blob, name, texto) {
  var Plugins = window.Capacitor && window.Capacitor.Plugins;
  if (!Plugins || !Plugins.Filesystem) return 'web';
  var platform = 'web';
  try { if (window.Capacitor.getPlatform) platform = window.Capacitor.getPlatform(); } catch (e) {}
  if (platform !== 'android' && platform !== 'ios') return 'web';
  var base64 = await blobToBase64(blob);
  var saved = null, dirUsado = '';
  try {
    saved = await Plugins.Filesystem.writeFile({ path: name, data: base64, directory: 'DOCUMENTS' });
    dirUsado = 'DOCUMENTS';
  } catch (eDoc) {
    saved = await Plugins.Filesystem.writeFile({ path: name, data: base64, directory: 'CACHE' });
    dirUsado = 'CACHE';
  }
  var st = null;
  try { st = await Plugins.Filesystem.stat({ path: name, directory: dirUsado }); } catch (eSt) {}
  if (!st || !st.size) {
    var err = new Error('no se pudo verificar el archivo guardado');
    err.code = 'no-se-verifico';
    throw err;
  }
  var uri = st.uri || (saved && saved.uri);
  var abierto = false;
  if (Plugins.FileOpener && uri) {
    try { await Plugins.FileOpener.open({ filePath: uri, contentType: 'application/pdf' }); abierto = true; } catch (eFo) {}
  }
  if (!abierto && Plugins.Share && uri) {
    try { await Plugins.Share.share({ title: 'Checklist de Soporte', text: texto, url: uri, dialogTitle: 'Orden de servicio' }); abierto = true; } catch (eSh) {}
  }
  showToast('PDF guardado: ' + name + (dirUsado === 'DOCUMENTS' ? ' (en Documentos).' : ' (en archivos temporales).'));
  return 'guardado';
}
// El PDF solo se genera con ambas firmas (técnico + usuario); si falta
// alguna, el botón avisa con toast cuál falta.
async function sharePdfMant(m) {
  var falta = mantPdfFalta(m);
  if (falta) { showToast('Falta ' + falta + ' para generar el PDF.'); return; }
  var out = await mantPdfBlob(m);
  var texto = 'Orden de servicio' + (m.folio ? ' folio ' + m.folio : '') + ' — Checklist de Soporte.';
  try {
    var res = await guardarPdfCapacitor(out.blob, out.name, texto);
    if (res === 'guardado') return;
  } catch (e) {
    showToast('No se pudo guardar el PDF: ' + (e && e.message ? e.message : 'error al escribir el archivo'));
    return;
  }
  var file = new File([out.blob], out.name, { type: 'application/pdf' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    navigator.share({ files: [file], title: 'Checklist de Soporte', text: texto }).catch(function () {});
    return;
  }
  var a = document.createElement('a');
  a.href = URL.createObjectURL(out.blob);
  a.download = out.name;
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  if (navigator.share) {
    navigator.share({ title: 'Checklist de Soporte', text: texto + ' El PDF se descargó, adjúntalo en WhatsApp.' }).catch(function () {});
  } else {
    showToast('PDF descargado: ' + out.name + '. Compártelo por WhatsApp desde tus archivos.');
  }
}
// Compartir copia con el usuario (share nativo como el Excel de renta):
// solo con ambas firmas.
async function shareMantCopy(m) {
  var falta = mantPdfFalta(m);
  if (falta) { showToast('Falta ' + falta + ' para compartir la copia.'); return; }
  var out = await mantPdfBlob(m);
  var saved = null;
  try {
    var Plugins = window.Capacitor && window.Capacitor.Plugins;
    if (!Plugins || !Plugins.Filesystem || !Plugins.Share) throw new Error('share-no-disponible');
    var base64 = await blobToBase64(out.blob);
    saved = await Plugins.Filesystem.writeFile({ path: out.name, data: base64, directory: 'CACHE' });
    await Plugins.Share.share({
      title: 'Checklist de Soporte',
      text: 'Orden de servicio' + (m.folio ? ' folio ' + m.folio : '') + ' — Checklist de Soporte.',
      url: saved.uri,
      dialogTitle: 'Compartir copia con el usuario'
    });
  } catch (e) {
    // (254) Si el archivo ya quedó escrito en CACHE (p. ej. el usuario
    // canceló el compartir), el PDF existe: avisar dónde está, no
    // prometer una descarga que en el teléfono no ocurre.
    if (saved) { showToast('PDF guardado en archivos temporales: ' + out.name + '.'); return; }
    // Sin Capacitor (navegador): intentar el share web con el archivo y,
    // si tampoco se puede, descargar el PDF y avisar de la descarga.
    try {
      var file2 = new File([out.blob], out.name, { type: 'application/pdf' });
      if (navigator.canShare && navigator.canShare({ files: [file2] })) {
        await navigator.share({ files: [file2], title: 'Checklist de Soporte', text: 'Orden de servicio' + (m.folio ? ' folio ' + m.folio : '') + ' — Checklist de Soporte.' });
        return;
      }
    } catch (e2) {}
    var a = document.createElement('a');
    a.href = URL.createObjectURL(out.blob);
    a.download = out.name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    showToast('PDF descargado: ' + out.name + '. Compártelo por WhatsApp desde tus archivos.');
  }
}
// (267) PDF del Acuse Sistemas (1 página carta) como el formato real:
// encabezado con el logo Lapi (imagen) + "ACUSE DE RECIBO" en caja gris
// + línea naranja; fecha a la derecha en español largo ("30 de Octubre
// de 2026"); PARA/DE en negrita cursiva 24 pt y ANEXO con valor en
// negrita cursiva 14 pt subrayado, con aire entre filas; tabla RECIBE
// de ancho completo con encabezado gris C0C0C0 y 3 filas altas con la
// etiqueta en gris y la celda blanca vacía para escribir a mano.
// Medidas del original (docx + captura): márgenes izq 57 pt / der 38 pt,
// logo 111x65 pt, caja del título 235x30 pt, línea naranja 2.5 pt.
// (270) El Acuse NO lleva folio: el formato original no lo tiene
// y Gerardo lo confirmó (2.5.18 lo agregó por error). Ni el PDF, ni
// el texto para compartir, ni la tarjeta, ni el formulario lo llevan;
// tampoco se asigna ni se consume folio al abrir el Acuse.
function buildPdfAcuse(a) {
  var d = (a && a.datos) || {};
  var W = 612, H = 792, USABLE = H - 14;
  var ML = 57, X1 = 574, CW = X1 - ML;
  var pages = [[]];
  var yt = 0;
  function cur() { return pages[pages.length - 1]; }
  function need(h) { if (yt + h > USABLE) { pages.push([]); yt = 0; } }
  function py(ytop) { return H - ytop; }
  function T(str, x, ytop, f, s, color, align) {
    cur().push({ k: 't', x: x, y: py(ytop) - (s || 9) * 0.8, f: f || 'F1', s: s || 9, str: pdfSafe(str), color: color || null, a: align || 'L' });
  }
  function R(x, ytop, w, h, fill) {
    cur().push({ k: 'r', x: x, y: py(ytop) - h, w: w, h: h, fill: (fill == null ? null : fill) });
  }
  function LN(x1, y1, x2, y2, w, color) { cur().push({ k: 'ln', x1: x1, y1: py(y1), x2: x2, y2: py(y2), w: w || null, color: color || null }); }
  function IMG(name, x, ytop, w, h) { cur().push({ k: 'img', name: name, x: x, y: py(ytop) - h, w: w, h: h }); }
  function wrapLines(str, w, s) {
    return wrapText(pdfSafe(str), Math.max(10, Math.floor(w / ((s || 9) * 0.5))));
  }
  function val(v) { return (v == null || v === '') ? '-' : String(v); }
  var ORANGE = [1, 0.4, 0];
  var TITULO_GRIS = [0.35, 0.35, 0.35];
  // Encabezado: logo Lapi a la izquierda y título en caja gris.
  var logo = logoLapiImg();
  if (logo) IMG('Lapi', 90, 8, 111, 65);
  R(249, 43, 235, 30, 0.93);
  T('ACUSE DE RECIBO', 367, 47, 'F2', 22, TITULO_GRIS, 'C');
  // Línea naranja bajo el encabezado, ancho del contenido.
  LN(ML, 102, 552, 102, 2.5, ORANGE);
  // Fecha arriba, a la derecha, en español largo.
  T(fmtFechaLarga(d.fecha), X1, 118, 'F1', 11, null, 'R');
  // PARA / DE / ANEXO: etiquetas a la izquierda, valores desde x=170.
  yt = 171;
  function filaAcuse(label, value, labelFont, labelSize, valueFont, valueSize, underline) {
    var lines = wrapLines(val(value), 404, valueSize);
    var lh = valueSize === 24 ? 29 : 17;
    var h = lines.length * lh;
    need(h);
    var y0 = yt;
    T(label, ML, y0, labelFont, labelSize);
    lines.forEach(function (ln, i) {
      T(ln, 170, y0 + i * lh, valueFont, valueSize);
      if (underline) LN(170, y0 + i * lh + valueSize * 0.8 + 2, 170 + pdfTextWidth(ln, valueFont, valueSize), y0 + i * lh + valueSize * 0.8 + 2);
    });
    return h;
  }
  var hP = filaAcuse('PARA:', d.para, 'F4', 24, 'F4', 24, false);
  yt += hP + 38;
  var hD = filaAcuse('DE:', d.de, 'F4', 24, 'F4', 24, false);
  yt += hD + 26;
  filaAcuse('ANEXO:', d.anexo, 'F1', 14, 'F4', 14, true);
  yt += 17 + 37;
  // Tabla RECIBE: encabezado gris C0C0C0 (0.75) y 3 filas altas.
  need(44 + 3 * 54);
  var y0 = yt;
  R(ML, y0, CW, 44, 0.75);
  T('RECIBE:', 315, y0 + 12, 'F2', 20, null, 'C');
  yt = y0 + 44;
  ['Nombre:', 'Fecha:', 'Firma:'].forEach(function (lab) {
    var yy = yt;
    R(ML, yy, 76, 54, 0.75);
    R(ML + 76, yy, CW - 76, 54, null);
    T(lab, ML + 6, yy + 21, 'F4', 11);
    yt += 54;
  });
  return assemblePdfOps(pages, { Lapi: logo }, { w: 612, h: 792 });
}
// (266) Texto legal de la Carta Responsiva FO-SI-10, VERBATIM del
// documento original ("RESPONSABILIDADES DEL USUARIO RESGUARDATARIO"),
// con sus rarezas de puntuación (p. ej. "escritos,electrónicos" y
// "comercial,soluciones" sin espacio tras la coma).
var CARTA_RESPONSABILIDADES = [
  'El suscrito (a), quien presta sus servicios laborales para LAPI S.A. DE C.V., en adelante (LAPI), con domicilio en Rosa Blanca No. 63, Colonia Molino de Rosas, Delegación Álvaro Obregón, código postal 01470, Ciudad de México; hago constar que se me entregó el equipo de cómputo antes descrito y me comprometo a resguardarlo así como sus accesorios y toda la información confidencial contenida en el mismo, que en conjunto es de exclusiva propiedad de LAPI S.A. DE C.V., y el cual se me asigna con la única finalidad de apoyar en el cumplimiento de mis actividades laborales por lo que entiendo que queda estrictamente prohibido utilizar el equipo señalado para fines distintos.',
  'Asimismo, acepto y reconozco que tengo acceso a información sensible, confidencial, escrita, oral, gráfica o contenida en medios escritos,electrónicos o electromagnéticos; que incluye de manera enunciativa más no limitativa, información jurídica, contable, financiera y comercial,soluciones, software, datos personales de los clientes, contraseñas y password personalizados, estructura organizacional, composición corporativa, documentos de trabajo, compilaciones, marcas registradas o no registradas, y cualquier otra documentación preparada y conservada con carácter confidencial por "LAPI", o de sus clientes, sean pasados, presentes o potenciales, es clasificada como "INFORMACIÓN CONFIDENCIAL".',
  'Por lo anterior, reconozco que la Información Confidencial que manejo y de la que haya tenido conocimiento antes o después de la fecha de suscripción de este resguardo y que se contenga en mi equipo de cómputo y cualquier medio o dispositivo otorgado para desempeñar mis funciones, será de la exclusiva propiedad de LAPI, y no podrá ser divulgada en forma alguna por el suscrito (a), sin el previo consentimiento, expreso y por escrito de LAPI. No obstante, las obligaciones y derechos del suscrito respecto de la información confidencial y sensible continuarán vigentes aún concluida la relación de trabajo o de colaboración con LAPI, ya que la terminación de relación entre LAPI y el suscrito(a), no me exime de todas las obligaciones contraídas en tiempo y forma aquí contenidas.',
  'El suscrito (a) me comprometo a no utilizar la Información Confidencial y/o sensible para mi beneficio, ni para el beneficio de terceros, incluyendo, pero no limitado, a superiores, socios, familiares sin importar el grado, amigos, colaboradores, representantes y/o clientes, y a no divulgar la información confidencial y/o sensible por ningún medio, así como para evitar su divulgación o reproducción por parte de cualquier tercera persona.',
  'Para el caso de que el suscrito (a), o cualquier persona allegada a mí, incumpla algunas de las estipulaciones previstas, el suscrito (a) pagará a LAPI, los daños y perjuicios que tal evento le ocasionare, sin perjuicio de las demás acciones legales que procedan, por violación a los derechos de propiedad intelectual y derechos de autor que prevé la Ley de la Propiedad Industrial, así como el delito de revelación de secreto o comunicación que prevé el artículo 213 y demás relativos del Código Penal para el Distrito Federal, y finalmente por los delitos en materia del tratamiento indebido de datos personales, que contempla el capítulo XI de la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.',
  'En este acto me hago sabedor, que el equipo de cómputo cuenta con el software institucional debidamente licenciado por lo que queda estrictamente prohibido instalar software adicional al incluido en la configuración original sin contar con la autorización escrita del responsable del área de sistemas.',
  'Acepto que en caso de detectarse mal uso y/o daños al equipo que tengo bajo mi resguardo seré considerado como responsable. Por lo anterior, es imprescindible que, salvo autorizaciones específicas, se evite la utilización de equipamiento por parte de personal no autorizado, ajeno al área solicitante y/o a LAPI S.A. de C.V.',
  'Finalmente, acepto y reconozco que, una vez concluida mi relación laboral con LAPI, tengo la obligación de entregar el equipo bajo mi resguardo, así como la información contenida en el mismo y sus accesorios, en caso contrario, me hago sabedor de la responsabilidad civil por los daños y perjuicios que cause por mi omisión, así como de las acciones penales que puedan derivar por los delitos que ello conlleve.'
];
// (268) PDF de la Carta Responsiva (2 páginas carta): p1 con el
// encabezado fijo del formato (logo Lapi como imagen — el mismo asset
// que el Acuse —, título y tabla Código FO-SI-10, Versión 3, Fecha de
// actualización 25-sep-23, Página 1 de 2, con bordes y negritas),
// Seguridad/Fecha/FOLIO en una línea, DATOS DEL SOLICITANTE con cada
// campo en su CELDA CON BORDE como el original (izq.: Nombre, Número,
// Sucursal, Puesto; der.: Ip de Red, Área y Jefe Directo, cada uno en
// su propia caja apilada — 269: antes Área y Jefe Directo iban juntos
// en una sola celda «Área: Jefe Directo:»); Observaciones en caja
// larga), tabla Exclusivo de Sistemas con encabezado VERDE #9BBB59 y
// divisores verticales, y Nombre y firma del usuario; p2 con las
// responsabilidades verbatim (278: justificadas) y la firma final.
// El folio ya viene asignado al abrir el formulario (no al guardar).
function buildPdfCarta(c) {
  var d = (c && c.datos) || {};
  var equipos = Array.isArray(d.equipos) ? d.equipos : [];
  var W = 612, H = 792, M = 36, USABLE = H - M * 2;
  var pages = [[]];
  var yt = 0;
  function cur() { return pages[pages.length - 1]; }
  function need(h) { if (yt + h > USABLE) { pages.push([]); yt = 0; } }
  function newPage() { pages.push([]); yt = 0; }
  function py(ytop) { return H - M - ytop; }
  function T(str, x, ytop, f, s, color, align, tw) {
    cur().push({ k: 't', x: x, y: py(ytop) - (s || 9) * 0.8, f: f || 'F1', s: s || 9, str: pdfSafe(str), color: color || null, a: align || 'L', tw: (tw == null ? null : tw) });
  }
  function R(x, ytop, w, h, fill) {
    cur().push({ k: 'r', x: x, y: py(ytop) - h, w: w, h: h, fill: (fill == null ? null : fill) });
  }
  function LN(x1, y1, x2, y2, w, color) { cur().push({ k: 'ln', x1: x1, y1: py(y1), x2: x2, y2: py(y2), w: w || null, color: color || null }); }
  function IMG(name, x, ytop, w, h) { cur().push({ k: 'img', name: name, x: x, y: py(ytop) - h, w: w, h: h }); }
  function wrapLines(str, w, s) {
    return wrapText(pdfSafe(str), Math.max(10, Math.floor(w / ((s || 9) * 0.5))));
  }
  function val(v) { return (v == null || v === '') ? '-' : String(v); }
  // --- Página 1: encabezado fijo del formato.
  need(66);
  var y0 = yt;
  var logoC = logoLapiImg();
  if (logoC) IMG('Lapi', 36, y0, 94, 55);
  var tit = wrapText('CARTA RESPONSIVA PARA RESGUARDO Y USO DE EQUIPO DE CÓMPUTO', 30);
  tit.forEach(function (ln, i) { T(ln, 306, y0 + 2 + i * 12, 'F2', 10, null, 'C'); });
  // Tabla Código (2 columnas, como el original): etiquetas en negrita a
  // la izquierda, valores en negrita centrados. La fila de "Fecha de
  // actualización:" es más alta porque la etiqueta va en 2 líneas.
  var codX0 = 420, codX1 = 503, codX2 = 576;
  var codTops = [y0, y0 + 13.5, y0 + 27, y0 + 50.5];
  var codBot = y0 + 64;
  R(codX0, y0, codX2 - codX0, 64, null);
  LN(codX1, y0, codX1, codBot);
  codTops.slice(1).forEach(function (yy) { LN(codX0, yy, codX2, yy); });
  T('Código:', codX0 + 5, codTops[0] + 3, 'F2', 8);
  T('FO-SI-10', (codX1 + codX2) / 2, codTops[0] + 3, 'F2', 8, null, 'C');
  T('Versión:', codX0 + 5, codTops[1] + 3, 'F2', 8);
  T('3', (codX1 + codX2) / 2, codTops[1] + 3, 'F2', 8, null, 'C');
  T('Fecha de', codX0 + 5, codTops[2] + 2, 'F2', 8);
  T('actualización:', codX0 + 5, codTops[2] + 11.5, 'F2', 8);
  T('25-sep-23', (codX1 + codX2) / 2, codTops[2] + 7, 'F2', 8, null, 'C');
  T('Página:', codX0 + 5, codTops[3] + 3, 'F2', 8);
  T('1 de 2', (codX1 + codX2) / 2, codTops[3] + 3, 'F2', 8, null, 'C');
  yt += 66 + 6;
  // Seguridad de la Información + fecha de solicitud + folio (268):
  // en UNA línea como el original (izquierda / centro / derecha).
  need(14);
  y0 = yt;
  T('Seguridad de la Información', 36, y0, 'F2', 10);
  T('Fecha de solicitud: ' + fmtFechaLarga(d.fecha), 315, y0, 'F1', 9, null, 'C');
  T('FOLIO: ' + (c.folio || '-'), 460, y0, 'F2', 10);
  yt += 14 + 8;
  // Datos del solicitante (268): como el formato original FO-SI-10 —
  // cada campo en su CELDA CON BORDE VISIBLE. Columna izquierda (4
  // cajas apiladas): Nombre, Número, Sucursal, Puesto; columna derecha:
  // Ip de Red (ocupa las 2 primeras filas), Área (tercera fila) y Jefe
  // Directo (última fila) — (269) cada uno en SU propia caja con borde,
  // ya no juntos en una sola celda. Observaciones como caja larga
  // de ancho completo con borde. Medidas de la captura del original:
  // etiquetas en negrita a la derecha de su caja, cajas izq. x=146
  // w=184, der. x=410 w=166, filas de 22 pt.
  need(16 + 88 + 4 + 12 + 22 + 6);
  T('DATOS DEL SOLICITANTE', 306, yt, 'F2', 10, null, 'C');
  yt += 16;
  var DAT_Y = yt;
  var DAT_RH = 22;
  function cajaCampo(etiqueta, valor, etiqDer, cajaX, cajaY, cajaW, cajaH) {
    // Etiqueta en negrita, alineada a la derecha, pegada a su caja.
    T(etiqueta, etiqDer, cajaY + (cajaH - 11) / 2 + 1, 'F2', 9, null, 'R');
    R(cajaX, cajaY, cajaW, cajaH, null);
    var lines = wrapLines(val(valor), cajaW - 10, 9).slice(0, 2);
    var yTxt = cajaY + (cajaH - lines.length * 11) / 2 + 1;
    if (yTxt < cajaY + 1) yTxt = cajaY + 1;
    lines.forEach(function (ln, i) { T(ln, cajaX + 5, yTxt + i * 11, 'F1', 9); });
  }
  cajaCampo('Nombre del colaborador:', d.nombre, 140, 146, DAT_Y, 184, DAT_RH);
  cajaCampo('Número de colaborador:', d.colaborador, 140, 146, DAT_Y + DAT_RH, 184, DAT_RH);
  cajaCampo('Sucursal:', d.sucursal, 140, 146, DAT_Y + 2 * DAT_RH, 184, DAT_RH);
  cajaCampo('Puesto:', d.puesto, 140, 146, DAT_Y + 3 * DAT_RH, 184, DAT_RH);
  cajaCampo('Ip de Red:', d.ip, 404, 410, DAT_Y, 166, 2 * DAT_RH);
  // (269) Área y Jefe Directo en DOS cajas apiladas, cada una con su
  // borde visible, como las demás del formato (antes iban juntas en
  // una sola celda «Área: Jefe Directo:» con los valores unidos).
  cajaCampo('Área:', d.area, 404, 410, DAT_Y + 2 * DAT_RH, 166, DAT_RH);
  cajaCampo('Jefe Directo:', d.jefe, 404, 410, DAT_Y + 3 * DAT_RH, 166, DAT_RH);
  yt = DAT_Y + 4 * DAT_RH + 4;
  // Observaciones: etiqueta arriba, caja larga de ancho completo.
  T('Observaciones:', 82, yt, 'F2', 9);
  R(36, yt + 12, 540, 22, null);
  var obsLines = wrapLines(val(d.observaciones), 530, 9).slice(0, 2);
  obsLines.forEach(function (ln, i) { T(ln, 41, yt + 12 + 6 + i * 11, 'F1', 9); });
  yt += 12 + 22 + 6;
  // Exclusivo de Sistemas: tabla de equipos.
  need(16);
  T('Exclusivo de Sistemas', 306, yt, 'F2', 10, null, 'C');
  yt += 16;
  // Anchos del original (docx): Modelo 21.6%, Marca 21.6%,
  // Número de serie 28.4%, Concepto 28.4% de 540 pt.
  var cols = [
    ['Modelo', 36, 117], ['Marca', 153, 117], ['Número de serie', 270, 153], ['Concepto', 423, 153]
  ];
  need(16);
  y0 = yt;
  // (267) Encabezado VERDE #9BBB59 del original (antes gris 0.88).
  R(36, y0, 540, 16, [0.608, 0.733, 0.349]);
  // (268) Divisores verticales entre columnas, como el original
  // (el docx tiene insideV en esta tabla).
  LN(153, y0, 153, y0 + 16);
  LN(270, y0, 270, y0 + 16);
  LN(423, y0, 423, y0 + 16);
  cols.forEach(function (cc) { T(cc[0], cc[1] + 4, y0 + 3, 'F2', 8); });
  yt += 16;
  equipos.forEach(function (eq) {
    need(16);
    y0 = yt;
    R(36, y0, 540, 16, null);
    LN(153, y0, 153, y0 + 16);
    LN(270, y0, 270, y0 + 16);
    LN(423, y0, 423, y0 + 16);
    T(String(eq.modelo || '-').slice(0, 24), 40, y0 + 3, 'F1', 8);
    T(String(eq.marca || '-').slice(0, 22), 157, y0 + 3, 'F1', 8);
    T(String(eq.serie || '-').slice(0, 30), 274, y0 + 3, 'F1', 8);
    T(String(eq.concepto || '-').slice(0, 30), 427, y0 + 3, 'F1', 8);
    yt += 16;
  });
  yt += 20;
  // Nombre y firma del usuario (página 1). (272) La firma va MÁS
  // ABAJO que antes: el bloque baja 14 pt y la línea queda a y0+85
  // (antes y0+30), así el hueco limpio entre el título y la línea —
  // el espacio para firmar a mano al imprimir — es de ~75 pt
  // (26,5 mm) en vez de ~20 pt (7 mm). El nombre sigue 6 pt bajo
  // la línea. Con 1-3 equipos sobra página; el bloque cabe en la
  // página 1 hasta con 20 equipos.
  need(98);
  y0 = yt;
  T('NOMBRE Y FIRMA DEL USUARIO', 306, y0, 'F2', 10, null, 'C');
  LN(180, y0 + 85, 432, y0 + 85);
  T(val(d.nombre), 306, y0 + 91, 'F1', 9, null, 'C');
  yt += 98;
  // --- Página 2: responsabilidades verbatim + firma final.
  newPage();
  need(30);
  T('Página: 2 de 2', 576, yt, 'F1', 8, null, 'R');
  var tit2 = wrapText('RESPONSABILIDADES DEL USUARIO RESGUARDATARIO', 44);
  tit2.forEach(function (ln, i) { T(ln, 306, yt + 12 + i * 13, 'F2', 11, null, 'C'); });
  yt += 12 + tit2.length * 13 + 8;
  // (278) Texto legal JUSTIFICADO: wrap por ancho real (528 pt)
  // y espaciado extra por palabra (Tw) en todas las líneas menos
  // la última de cada párrafo, así el borde derecho queda
  // alineado como en un documento formal. La última línea de
  // cada párrafo queda alineada a la izquierda (sin Tw), como es
  // costumbre. El texto es el mismo verbatim: solo cambian los
  // cortes de línea (39 líneas en total en vez de 41; la firma
  // de la página 2 sube 22 pt pero el hueco limpio sigue en
  // 75 pt y el PDF sigue en 2 páginas).
  CARTA_RESPONSABILIDADES.forEach(function (p) {
    var lines = wrapTextWidth(p, 528, 'F1', 9);
    var h = lines.length * 11 + 6;
    need(h);
    lines.forEach(function (ln, i) {
      var tw = null;
      if (i < lines.length - 1) {
        var espacios = (ln.match(/ /g) || []).length;
        var extra = 528 - pdfTextWidth(ln, 'F1', 9);
        if (espacios > 0 && extra > 0) tw = extra / espacios;
      }
      T(ln, 36, yt + i * 11, 'F1', 9, null, 'L', tw);
    });
    yt += h;
  });
  yt += 8;
  // (273) La firma de la página 2 baja igual que la de la página 1
  // («Puede ser en ambas hojas»): la línea queda a y0+85 (antes
  // y0+30), así el hueco limpio entre el título y la línea es de
  // 75 pt (26,5 mm) en ambas hojas, con espacio para firmar a mano
  // también el texto legal. El nombre sigue 6 pt bajo la línea. El
  // bloque cabe en la página 2 (278: termina en ytop 616 de 720
  // útiles, antes 638 por el re-wrap al justificar) con 1, 10 y
  // 20 equipos: el texto legal no depende del número de equipos.
  need(98);
  y0 = yt;
  T('NOMBRE Y FIRMA DEL USUARIO', 306, y0, 'F2', 10, null, 'C');
  LN(180, y0 + 85, 432, y0 + 85);
  T(val(d.nombre), 306, y0 + 91, 'F1', 9, null, 'C');
  yt += 98;
  return assemblePdfOps(pages, { Lapi: logoLapiImg() }, { w: 612, h: 792 });
}
function acusePdfBlob(a) {
  var blob = buildPdfAcuse(a);
  return { blob: blob, name: 'acuse-sistemas-' + (a.id || 'acuse') + '.pdf' };
}
function cartaPdfBlob(c) {
  var blob = buildPdfCarta(c);
  return { blob: blob, name: 'carta-responsiva-' + (c.folio || c.id || 'carta') + '.pdf' };
}
// Compartir un PDF de Acuse/Carta (patrón sharePdfMant): primero se
// intenta guardar en el teléfono (Filesystem + FileOpener/Share); si
// no hay Capacitor, según el destino: 'wa' comparte el archivo por el
// share web o lo descarga y avisa; 'mail' lo descarga y abre el correo
// con el texto; 'pdf' solo lo comparte o descarga.
async function compartirPdfDoc(out, texto, via, asunto) {
  try {
    var res = await guardarPdfCapacitor(out.blob, out.name, texto);
    if (res === 'guardado') return;
  } catch (e) {
    showToast('No se pudo guardar el PDF: ' + (e && e.message ? e.message : 'error al escribir el archivo'));
    return;
  }
  if (via === 'mail') {
    var a2 = document.createElement('a');
    a2.href = URL.createObjectURL(out.blob);
    a2.download = out.name;
    a2.click();
    setTimeout(function () { URL.revokeObjectURL(a2.href); }, 5000);
    window.location.href = 'mailto:?subject=' + encodeURIComponent(asunto || 'Checklist de Soporte') + '&body=' + encodeURIComponent(texto + ' El PDF se descargó, adjúntalo al correo.');
    showToast('PDF descargado: ' + out.name + '.');
    return;
  }
  var file = null;
  try { file = new File([out.blob], out.name, { type: 'application/pdf' }); } catch (e) {}
  if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
    navigator.share({ files: [file], title: 'Checklist de Soporte', text: texto }).catch(function () {});
    return;
  }
  var a = document.createElement('a');
  a.href = URL.createObjectURL(out.blob);
  a.download = out.name;
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  if (navigator.share) {
    navigator.share({ title: 'Checklist de Soporte', text: texto + ' El PDF se descargó, adjúntalo en WhatsApp.' }).catch(function () {});
  } else {
    showToast('PDF descargado: ' + out.name + '. Compártelo por WhatsApp desde tus archivos.');
  }
}
// (271) Imprimir el PDF generado (Carta y Acuse), 3 rutas según el
// entorno. La versión anterior usaba solo iframe+print() y en el teléfono no
// pasaba nada: el WebView de Android (Capacitor) ignora window.print()
// y no renderiza PDFs en iframes, así que contentWindow.print() es un
// no-op silencioso sin error. Ahora: (1) en Android/iOS nativo se
// guarda el PDF con Filesystem (CACHE) y se imprime con el plugin
// @capgo/capacitor-printer (PrintManager de Android, printPdf), que
// abre el diálogo de impresión del sistema; (2) si el plugin no está
// o falla, se abre el PDF guardado con FileOpener (el visor de PDF del
// sistema, que sí tiene Imprimir) y si tampoco hay visor se comparte
// con Share; en el teléfono NUNCA se usa el iframe. (3) En escritorio
// (Electron) y en el navegador se conserva el iframe oculto +
// window.print(), que ahí sí funciona. La impresión en una impresora
// física real sigue pendiente de prueba por Gerardo.
async function imprimirPdfDoc(out) {
  try {
    var Plugins = window.Capacitor && window.Capacitor.Plugins;
    var platform = 'web';
    try { if (window.Capacitor && window.Capacitor.getPlatform) platform = window.Capacitor.getPlatform(); } catch (e) {}
    if ((platform === 'android' || platform === 'ios') && Plugins && Plugins.Filesystem) {
      var resNat = await imprimirPdfNativo(out, Plugins);
      if (resNat === 'ok') return true;
      if (resNat === 'guardado') showToast('No se pudo abrir la impresión, pero el PDF quedó guardado; ábrelo desde tus archivos para imprimirlo.');
      else showToast('No se pudo abrir la impresión.');
      return false;
    }
    return imprimirPdfWeb(out);
  } catch (e) {
    showToast('No se pudo abrir la impresión.');
    return false;
  }
}
// (271) Ruta nativa: guarda el PDF en CACHE, lo imprime con
// Printer.printPdf y, si eso falla o el plugin no está, lo abre con
// FileOpener (visor del sistema) o lo comparte con Share. Devuelve
// 'ok' si alguna vía abrió algo, 'guardado' si el archivo quedó
// guardado pero nada pudo abrirlo, false si ni siquiera se pudo
// guardar (el llamador avisa con el toast que corresponde a cada caso).
async function imprimirPdfNativo(out, Plugins) {
  var uri = '';
  try {
    var base64 = await blobToBase64(out.blob);
    var saved = await Plugins.Filesystem.writeFile({ path: out.name, data: base64, directory: 'CACHE' });
    uri = (saved && saved.uri) || '';
    if (!uri) {
      var st = await Plugins.Filesystem.stat({ path: out.name, directory: 'CACHE' });
      uri = (st && st.uri) || '';
    }
  } catch (e) { return false; }
  if (!uri) return false;
  var jobName = String(out.name || 'documento').replace(/\.pdf$/i, '');
  if (Plugins.Printer && Plugins.Printer.printPdf) {
    try { await Plugins.Printer.printPdf({ name: jobName, path: uri }); return 'ok'; } catch (eP) {}
  }
  if (Plugins.FileOpener) {
    try { await Plugins.FileOpener.open({ filePath: uri, contentType: 'application/pdf' }); return 'ok'; } catch (eF) {}
  }
  if (Plugins.Share) {
    try { await Plugins.Share.share({ title: 'Checklist de Soporte', text: 'PDF para imprimir: ' + out.name, url: uri, dialogTitle: 'Imprimir PDF' }); return 'ok'; } catch (eS) {}
  }
  return 'guardado';
}
// (271) Ruta escritorio/navegador: iframe oculto + print(), como antes.
// En Electron window.print() sí abre el diálogo del sistema.
function imprimirPdfWeb(out) {
  try {
    var url = URL.createObjectURL(out.blob);
    var fr = document.createElement('iframe');
    fr.style.position = 'fixed'; fr.style.right = '0'; fr.style.bottom = '0';
    fr.style.width = '0'; fr.style.height = '0'; fr.style.border = '0';
    fr.src = url;
    fr.onload = function () {
      try {
        if (fr.contentWindow) { fr.contentWindow.focus(); fr.contentWindow.print(); }
        else { window.print(); }
      } catch (e) { try { window.print(); } catch (e2) {} }
      setTimeout(function () {
        try { URL.revokeObjectURL(url); } catch (e) {}
        if (fr.parentNode && fr.parentNode.removeChild) fr.parentNode.removeChild(fr);
      }, 1000);
    };
    document.body.appendChild(fr);
    return true;
  } catch (e) {
    try { window.print(); return true; }
    catch (e2) { showToast('No se pudo abrir la impresión.'); return false; }
  }
}
// Firma del técnico: canvas con dedo o ratón.
function mantFirmaCanvasCtx() {
  var cv = document.getElementById('fM-firmaCanvas');
  if (!cv) return null;
  try { return cv.getContext('2d'); } catch (e) { return null; }
}
function initMantFirmaCanvas() {
  var cv = document.getElementById('fM-firmaCanvas');
  if (!cv) return;
  var ctx = mantFirmaCanvasCtx();
  if (!ctx) return;
  var drawing = false, lastX = 0, lastY = 0;
  function pos(e) {
    var r = (cv.getBoundingClientRect) ? cv.getBoundingClientRect() : { left: 0, top: 0, width: cv.width, height: cv.height };
    var x = (e.offsetX != null) ? e.offsetX : ((e.clientX - r.left) * (cv.width / (r.width || 1)));
    var y = (e.offsetY != null) ? e.offsetY : ((e.clientY - r.top) * (cv.height / (r.height || 1)));
    return { x: x, y: y };
  }
  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    drawing = true;
    var p = pos(e);
    lastX = p.x; lastY = p.y;
    if (cv.setPointerCapture) { try { cv.setPointerCapture(e.pointerId); } catch (e2) {} }
  });
  cv.addEventListener('pointermove', function (e) {
    if (!drawing) return;
    e.preventDefault();
    var p = pos(e);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    lastX = p.x; lastY = p.y;
  });
  function end() {
    if (!drawing) return;
    drawing = false;
    try { mantFirmaData = cv.toDataURL('image/png'); } catch (e2) { mantFirmaData = ''; }
  }
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
}
function mantClearFirmaCanvas() {
  mantFirmaData = '';
  var cv = document.getElementById('fM-firmaCanvas');
  var ctx = mantFirmaCanvasCtx();
  if (cv && ctx) { try { ctx.clearRect(0, 0, cv.width, cv.height); } catch (e) {} }
}
function mantDrawFirmaOnCanvas(dataUrl) {
  var cv = document.getElementById('fM-firmaCanvas');
  var ctx = mantFirmaCanvasCtx();
  if (!cv || !ctx) return;
  try { ctx.clearRect(0, 0, cv.width, cv.height); } catch (e) {}
  if (!dataUrl || typeof Image === 'undefined') return;
  try {
    var img = new Image();
    img.onload = function () { try { ctx.drawImage(img, 0, 0, cv.width, cv.height); } catch (e) {} };
    img.src = dataUrl;
  } catch (e) {}
}
function refreshMantPolLine() {
  var el = document.getElementById('mantPolLine');
  if (!el) return;
  var txt = politicasText({ cambioDias: mantNum('fM-pol-cambio'), minLongitud: mantNum('fM-pol-long'), bloqueoIntentos: mantNum('fM-pol-intentos'), bloqueoSegundos: mantNum('fM-pol-bloqueo') });
  if (mantPolFuente) txt += ' · Fuente: ' + mantPolFuente;
  el.textContent = txt;
}
// Selector de sección (Inicio).
document.getElementById('btnGoPreparar').addEventListener('click', function () { showVista('preparar'); });
document.getElementById('btnGoRec').addEventListener('click', function () { showVista('rec'); });
document.getElementById('btnGoFor').addEventListener('click', function () { showVista('for'); });
document.getElementById('btnGoMant').addEventListener('click', function () { showVista('mant'); });
document.getElementById('btnGoResp').addEventListener('click', function () { showVista('resp'); });
document.getElementById('btnGoAlfalab').addEventListener('click', function () { showVista('alfalab'); });
document.getElementById('btnGoAcuse').addEventListener('click', function () { showVista('acuse'); });
document.getElementById('btnGoCarta').addEventListener('click', function () { showVista('carta'); });
document.getElementById('btnGoSolucionar').addEventListener('click', function () { showVista('solucionar'); });
document.getElementById('btnGoInventarios').addEventListener('click', function () { showVista('inventarios'); });
document.getElementById('btnGoMochilas').addEventListener('click', function () { showVista('mochilas'); });
document.getElementById('btnGoRemoto').addEventListener('click', function () { showVista('remoto'); });
// Pantalla remota (277): controles de la vista viewRemoto.
document.getElementById('btnRemotoCompartir').addEventListener('click', function () { remotoIniciarCompartir(); });
document.getElementById('btnRemotoUnirse').addEventListener('click', function () { remotoUnirse(document.getElementById('remotoCodigoUnirse').value); });
document.getElementById('btnRemotoDetenerCompartir').addEventListener('click', function () { remotoDetener(); });
document.getElementById('btnRemotoDetenerVer').addEventListener('click', function () { remotoDetener(); });
document.getElementById('btnRemotoCancelar').addEventListener('click', function () { remotoDetener(); });
document.getElementById('btnRemotoVolver').addEventListener('click', function () { showVista('inicio'); });
document.getElementById('remotoSesiones').addEventListener('click', function (e) {
  var b = e.target.closest('[data-remoto-unirse]');
  if (!b) return;
  remotoUnirse(b.getAttribute('data-remoto-unirse'));
});
document.getElementById('remotoPantalla').addEventListener('change', function (e) {
  if (window.Desktop && typeof window.Desktop.elegirPantalla === 'function') window.Desktop.elegirPantalla(e.target.value);
});
// Mantenimientos: lista, formulario y orden.
document.getElementById('btnMantNuevo').addEventListener('click', function () { mantOpenForm(null, null); });
document.getElementById('btnMantDet').addEventListener('click', function () { var b = document.getElementById('mantDetBox'); b.hidden = !b.hidden; if (!b.hidden) renderMantDetectados(); });
document.getElementById('btnMantDetectar').addEventListener('click', function () {
  detectarEquipo(document.getElementById('btnMantDetectar')).then(function (ok) {
    if (!ok) return;
    // (252) Al detectar desde Mantenimientos, el panel se abre solo
    // para que el usuario vea el equipo y le dé mantenimiento sin
    // tener que pulsar «Equipos detectados».
    var b = document.getElementById('mantDetBox');
    b.hidden = false;
    renderMantDetectados();
  });
});
document.getElementById('mantDetList').addEventListener('click', function (e) {
  var estBtnM = e.target.closest('[data-det-estado]');
  if (estBtnM) { cloudSetDetectadoEstado(estBtnM.getAttribute('data-det-estado'), estBtnM.getAttribute('data-estado')); return; }
  var b = e.target.closest('[data-mant-det-use]');
  if (b) { mantUseDetectado(b.getAttribute('data-mant-det-use')); return; }
  // (259) Compartir características del equipo detectado (igual que en
  // Por preparar): no marca el equipo como usado ni guarda nada.
  var wa = e.target.closest('[data-mant-det-wa]');
  var mail = e.target.closest('[data-mant-det-mail]');
  if (!wa && !mail) return;
  var el = wa || mail;
  var dd = detectados.find(function (x) { return String(x.id) === String(el.getAttribute(wa ? 'data-mant-det-wa' : 'data-mant-det-mail')); });
  if (!dd) return;
  if (wa) shareText(detShareText(dd, true)); else detShareMail(dd);
});
document.getElementById('mantAdminFilter').addEventListener('change', function (e) { mantAdminViewUid = e.target.value; renderMant(); });
document.getElementById('btnMantCrear').addEventListener('click', function () { mantCrearOrden(); });
// (255) Quitar la marca roja al escribir o cambiar el campo. Si se marca
// un checkbox de tipo, se quitan las dos (el tipo ya quedó cubierto).
['input', 'change'].forEach(function (ev) {
  document.getElementById('mantFormBox').addEventListener(ev, function (e) {
    var t = e.target;
    if (!t || !t.classList) return;
    t.classList.remove('campo-falta');
    if (t.id === 'fM-tipo-sw' || t.id === 'fM-tipo-hw') {
      var otro = document.getElementById(t.id === 'fM-tipo-sw' ? 'fM-tipo-hw' : 'fM-tipo-sw');
      if (otro && otro.classList) otro.classList.remove('campo-falta');
    }
  });
});
// (262) Responsiva: formulario que se envía por WhatsApp al número
// configurado. El formulario NO se guarda en la nube: solo vive en este
// teléfono como borrador en localStorage (RESP_BORRADOR_KEY), que se
// guarda con «Guardar y cerrar» aunque esté incompleto, se restaura al
// abrir la vista y se borra al enviar o al Limpiar. El número de
// WhatsApp persiste aparte, en su propia clave (RESP_WA_KEY).
// Los 6 campos son obligatorios; los que falten se marcan con
// .campo-falta y el toast los nombra (mismo patrón que Mantenimientos).
var RESP_WA_KEY = 'checklist-soporte-resp-wa-v1';
var RESP_BORRADOR_KEY = 'checklist-soporte-resp-borrador-v1';
var RESP_CAMPOS = [
  ['fResp-nombre', 'Nombre Completo'],
  ['fResp-colaborador', 'Número de colaborador'],
  ['fResp-sucursal', 'Sucursal'],
  ['fResp-puesto', 'Puesto'],
  ['fResp-jefe', 'Jefe Directo'],
  ['fResp-area', 'Área'],
];
function respCargarWa() {
  var el = document.getElementById('fResp-wa');
  if (!el) return;
  try { el.value = localStorage.getItem(RESP_WA_KEY) || ''; } catch (e) { el.value = ''; }
}
function respGuardarBorrador() {
  var d = {};
  RESP_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    d[c[0]] = el ? el.value : '';
  });
  try { localStorage.setItem(RESP_BORRADOR_KEY, JSON.stringify(d)); } catch (e) {}
}
function respCargarBorrador() {
  var d = null;
  try { d = JSON.parse(localStorage.getItem(RESP_BORRADOR_KEY) || 'null'); } catch (e) { d = null; }
  if (!d) return;
  RESP_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    if (el) el.value = d[c[0]] || '';
  });
}
function respBorrarBorrador() {
  try { localStorage.removeItem(RESP_BORRADOR_KEY); } catch (e) {}
}
function respGuardarYCerrar() {
  respGuardarBorrador();
  showToast('Responsiva guardada');
  showVista('inicio');
}
// Tras enviar (con número o sin él): la responsiva ya se fue, el
// borrador se borra y el formulario queda vacío para la próxima.
function respDespuesDeEnviar() {
  respBorrarBorrador();
  RESP_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    if (el) { el.value = ''; el.classList.remove('campo-falta'); }
  });
  respActualizarBtnCarta();
}
function respTexto() {
  var hoy = new Date();
  var fecha = hoy.getDate() + '/' + (hoy.getMonth() + 1) + '/' + hoy.getFullYear();
  var lines = ['Responsiva — Checklist de Soporte', 'Fecha: ' + fecha];
  RESP_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    lines.push(c[1] + ': ' + (el ? el.value.trim() : ''));
  });
  return lines.join('\n');
}
function respEnviar() {
  var faltan = [];
  RESP_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    if (!el) return;
    if (!el.value.trim()) { el.classList.add('campo-falta'); faltan.push(c[1]); }
  });
  if (faltan.length) { showToast('Faltan: ' + faltan.join(', ') + '.'); return; }
  var waEl = document.getElementById('fResp-wa');
  var num = mantWaNumber(waEl ? waEl.value : '');
  if (waEl && waEl.value.trim() && num.length < 10) { showToast('El número de WhatsApp debe tener al menos 10 dígitos.'); return; }
  var texto = respTexto();
  if (!num) {
    showToast('No hay número de WhatsApp guardado: elige el contacto en WhatsApp.');
    shareText(texto);
    respDespuesDeEnviar();
    return;
  }
  window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(texto), '_blank');
  respDespuesDeEnviar();
}
function respLimpiar() {
  respBorrarBorrador();
  RESP_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    if (el) { el.value = ''; el.classList.remove('campo-falta'); }
  });
  respActualizarBtnCarta();
}
// (278) De la Responsiva a la Carta Responsiva con los datos ya
// llenados. respLeerForm lee los 6 campos del formulario;
// respACarta abre la Carta por su vía normal (showVista('carta')
// asigna el folio al abrir, como siempre) y luego prellena los
// 6 campos con el mapeo Nombre→nombre, Número→colaborador,
// Sucursal→sucursal, Puesto→puesto, Jefe→jefe, Área→area. Al
// usuario solo le falta agregar el equipo (y la Ip de Red /
// Observaciones si hace falta). Es una carta NUEVA (cartaEditId
// = null); el equipo, la Ip y las Observaciones se limpian para
// no arrastrar restos de un borrador anterior de la Carta. La
// Responsiva en sí no cambia: ni su formulario, ni su enlace por
// WhatsApp, ni su lista.
function respLeerForm() {
  var d = {};
  RESP_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    d[RESP_DATOS_KEYS[c[0]]] = el ? el.value.trim() : '';
  });
  return d;
}
function respDatosCompletos(d) {
  d = d || respLeerForm();
  return ['nombre', 'colaborador', 'sucursal', 'puesto', 'jefe', 'area'].every(function (k) { return !!(d[k] && String(d[k]).trim()); });
}
function respActualizarBtnCarta() {
  var btn = document.getElementById('btnRespACarta');
  if (!btn) return;
  btn.hidden = !respDatosCompletos();
}
async function respACarta(datos) {
  var d = datos || respLeerForm();
  if (!respDatosCompletos(d)) {
    var faltan = [];
    RESP_CAMPOS.forEach(function (c) {
      if (!d[RESP_DATOS_KEYS[c[0]]]) faltan.push(c[1]);
    });
    showToast('Faltan: ' + faltan.join(', ') + '.');
    return false;
  }
  showVista('carta');
  // Esperar a que el folio quede asignado por la apertura normal
  // (cartaAsignarFolio, nube o local): NO volver a llamarla, para
  // no consumir dos folios si la primera aún está en curso (nube).
  // En local el folio ya está puesto al volver de showVista.
  for (var i = 0; i < 50; i++) {
    var fEl = document.getElementById('fCa-folio');
    if (fEl && fEl.value) break;
    await new Promise(function (res) { setTimeout(res, 20); });
  }
  function set(id, val) { var el = document.getElementById(id); if (el) el.value = val || ''; }
  set('fCa-nombre', d.nombre);
  set('fCa-colaborador', d.colaborador);
  set('fCa-sucursal', d.sucursal);
  set('fCa-puesto', d.puesto);
  set('fCa-area', d.area);
  set('fCa-jefe', d.jefe);
  set('fCa-ip', '');
  set('fCa-observaciones', '');
  cartaEqFilas = [cartaEqFilaVacia()];
  cartaEqRender();
  cartaEditId = null;
  return true;
}
// (263) Responsivas en blanco por WhatsApp: mismo patrón que la firma
// de Mantenimientos (firma.html). Se crea el documento en Firestore
// (estado 'pendiente', sin datos) y se comparte el enlace público
// responsiva.html?id=<id>; el colaborador lo llena en la página web y
// la lista se actualiza sola por la suscripción. Nada de borrador
// local para esto: el documento vive en la nube desde que se crea.
// (265) El enlace se manda AL NÚMERO del campo #fResp-wa (mismo
// normalizador mantWaNumber que el envío directo: 10 dígitos →
 // prefijo 52). Sin número o inválido, cae al chooser wa.me/?text=.
var RESP_URL_BASE = 'https://checklist-soporte.web.app/responsiva.html';
var responsivas = [];
var respMostrarArchivadas = false;
var cloudRespUnsub = null;
var RESP_DATOS_KEYS = {
  'fResp-nombre': 'nombre',
  'fResp-colaborador': 'colaborador',
  'fResp-sucursal': 'sucursal',
  'fResp-puesto': 'puesto',
  'fResp-jefe': 'jefe',
  'fResp-area': 'area'
};
function respUrl(r) { return RESP_URL_BASE + '?id=' + encodeURIComponent(r.id); }
function respDatosTexto(r) {
  var d = (r && r.datos) || {};
  var lines = ['Responsiva — Checklist de Soporte'];
  RESP_CAMPOS.forEach(function (c) {
    lines.push(c[1] + ': ' + (d[RESP_DATOS_KEYS[c[0]]] || ''));
  });
  return lines.join('\n');
}
function respSuscribir() {
  if (!CLOUD_ENABLED || !window.Cloud || !window.Cloud.subscribeResponsivas) return;
  if (cloudRespUnsub) return;
  cloudRespUnsub = window.Cloud.subscribeResponsivas(function (docs) {
    responsivas = docs || [];
    renderRespList();
  }, cloudRole === 'admin' ? null : (cloudUser ? cloudUser.uid : null));
}
function respEnviarEnBlanco() {
  if (!CLOUD_ENABLED || !window.Cloud || !window.Cloud.crearResponsiva) {
    showToast('La responsiva en blanco necesita conexión a la nube.');
    return Promise.resolve(false);
  }
  return Promise.resolve(window.Cloud.crearResponsiva(technicianName())).then(function (id) {
    if (!id) { showToast('No se pudo crear la responsiva.'); return false; }
    var url = RESP_URL_BASE + '?id=' + encodeURIComponent(id);
    var texto = 'Por favor llena tus datos para crear tu responsiva: ' + url;
    var waEl = document.getElementById('fResp-wa');
    var num = mantWaNumber(waEl ? waEl.value : '');
    if (!num || num.length < 10) {
      window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
      showToast('No hay número de WhatsApp configurado, elige el contacto.');
      return true;
    }
    window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(texto), '_blank');
    showToast('Responsiva creada, enviada al número de WhatsApp.');
    return true;
  }).catch(function () {
    showToast('No se pudo crear la responsiva. Revisa tu conexión.');
    return false;
  });
}
function respEstadoLabel(r) {
  if (r.estado === 'llenada') return 'Llenada' + (r.llenadoEn ? ' · ' + fmtDate(r.llenadoEn) : '');
  return 'Pendiente';
}
// (264) Tarjeta de responsiva: la activa trae «📥 Archivar», la
// archivada trae «↩️ Restaurar» y la fecha de archivado. Mismos datos
// y estado en ambas.
function respCardHtml(r, archivada) {
  var llenada = r.estado === 'llenada' && r.datos;
  var html = '<div class="card"><b>Responsiva · ' + esc(respEstadoLabel(r)) + '</b>' +
    '<div class="sub">Creada por ' + esc(r.creadoPorNombre || '—') + (r.creadoEn ? ' · ' + fmtDate(r.creadoEn) : '') + '</div>';
  if (archivada) {
    html += '<div class="sub">Archivada' + (r.archivadoEn ? ' · ' + fmtDate(r.archivadoEn) : '') + '</div>';
  }
  var finBtn = archivada
    ? '<button class="btn-ghost" data-resp-restaurar="' + esc(r.id) + '">↩️ Restaurar</button>'
    : '<button class="btn-ghost" data-resp-archivar="' + esc(r.id) + '">📥 Archivar</button>';
  if (llenada) {
    html += '<div class="sub">' + RESP_CAMPOS.map(function (c) {
      return esc(c[1]) + ': ' + esc(r.datos[RESP_DATOS_KEYS[c[0]]] || '—');
    }).join('<br>') + '</div>';
    html += '<div class="actions"><button class="btn-green" data-resp-wa="' + esc(r.id) + '">📲 Compartir por WhatsApp</button>' +
      '<button class="btn-dark" data-resp-mail="' + esc(r.id) + '">✉️ Enviar por correo</button>' +
      '<button class="btn-dark" data-resp-xlsx="' + esc(r.id) + '">💾 Guardar en Excel</button>' +
      '<button class="btn-dark" data-resp-carta="' + esc(r.id) + '">📑 Crear Carta Responsiva</button>' + finBtn + '</div>';
  } else {
    html += '<div class="sub">Pendiente de llenar por el colaborador.</div>' +
      '<div class="actions"><button class="btn-dark" data-resp-copy="' + esc(r.id) + '">🔗 Copiar enlace</button>' + finBtn + '</div>';
  }
  return html + '</div>';
}
function renderRespList() {
  var box = document.getElementById('respList');
  if (!box) return;
  var activas = responsivas.filter(function (r) { return !r.archivado; });
  var archivadas = responsivas.filter(function (r) { return !!r.archivado; });
  if (!activas.length) { box.innerHTML = '<div class="empty">Aún no hay responsivas enviadas.</div>'; }
  else {
    var list = activas.slice().sort(function (a, b) { return (b.creadoEn || 0) - (a.creadoEn || 0); });
    box.innerHTML = list.map(function (r) { return respCardHtml(r, false); }).join('');
  }
  var archBox = document.getElementById('respArchBox');
  var archList = document.getElementById('respArchList');
  if (archBox) archBox.hidden = !respMostrarArchivadas;
  if (archList) {
    if (!respMostrarArchivadas) { archList.innerHTML = ''; }
    else if (!archivadas.length) { archList.innerHTML = '<div class="empty">No hay responsivas archivadas.</div>'; }
    else {
      var alist = archivadas.slice().sort(function (a, b) { return (b.archivadoEn || b.creadoEn || 0) - (a.archivadoEn || a.creadoEn || 0); });
      archList.innerHTML = alist.map(function (r) { return respCardHtml(r, true); }).join('');
    }
  }
}
function respArchivar(id, archivado) {
  if (!CLOUD_ENABLED || !window.Cloud || !window.Cloud.archivarResponsiva) {
    showToast('Archivar necesita conexión a la nube.');
    return Promise.resolve(false);
  }
  return Promise.resolve(window.Cloud.archivarResponsiva(id, archivado)).then(function () {
    showToast(archivado ? 'Responsiva archivada.' : 'Responsiva restaurada.');
    return true;
  }).catch(function () {
    showToast(archivado ? 'No se pudo archivar la responsiva. Revisa tu conexión.' : 'No se pudo restaurar la responsiva. Revisa tu conexión.');
    return false;
  });
}
function respEnviarCorreo(r) {
  var d = (r && r.datos) || {};
  window.location.href = 'mailto:?subject=' + encodeURIComponent('Responsiva: ' + (d.nombre || '')) + '&body=' + encodeURIComponent(respDatosTexto(r));
}
function respCopiarEnlace(r) {
  var url = respUrl(r);
  var texto = 'Llena tu responsiva de Checklist de Soporte aquí: ' + url;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      Promise.resolve(navigator.clipboard.writeText(url)).then(function () {
        showToast('Enlace copiado.');
      }).catch(function () {
        window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
      });
      return;
    }
  } catch (e) {}
  window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
}
// Excel real (.xlsx) de una responsiva llenada, con el mismo patrón
// buildXlsxFromTable que el resto de la app: Capacitor Share si está,
// si no descarga por <a>, si no toast honesto.
function respXlsxBlob(r) {
  var d = (r && r.datos) || {};
  var headers = ['Nombre Completo', 'Número de colaborador', 'Sucursal', 'Puesto', 'Jefe Directo', 'Área'];
  var row = [d.nombre || '', d.colaborador || '', d.sucursal || '', d.puesto || '', d.jefe || '', d.area || ''];
  return buildXlsxFromTable(headers, [row], 'Responsiva');
}
async function respGuardarExcel(r) {
  var d = (r && r.datos) || {};
  var name = 'responsiva-' + (cleanName(d.nombre) || 'colaborador') + '.xlsx';
  var blob = respXlsxBlob(r);
  try {
    var Plugins = window.Capacitor && window.Capacitor.Plugins;
    if (!Plugins || !Plugins.Filesystem || !Plugins.Share) throw new Error('share-no-disponible');
    var base64 = await blobToBase64(blob);
    var saved = await Plugins.Filesystem.writeFile({ path: name, data: base64, directory: 'CACHE' });
    await Plugins.Share.share({
      title: 'Checklist de Soporte',
      text: 'Responsiva — Checklist de Soporte.',
      url: saved.uri,
      dialogTitle: 'Guardar en Excel'
    });
  } catch (e) {
    try {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      showToast('Excel descargado: ' + name);
    } catch (e2) { showToast('No se pudo guardar el Excel.'); }
  }
}
document.getElementById('fResp-wa').addEventListener('input', function (e) {
  try { localStorage.setItem(RESP_WA_KEY, e.target.value); } catch (err) {}
});
// Quitar la marca roja al escribir o cambiar el campo (patrón 255).
['input', 'change'].forEach(function (ev) {
  document.getElementById('respFormBox').addEventListener(ev, function (e) {
    var t = e.target;
    if (!t || !t.classList) return;
    t.classList.remove('campo-falta');
    respActualizarBtnCarta();
  });
});
document.getElementById('btnRespEnviar').addEventListener('click', function () { respEnviar(); });
document.getElementById('btnRespBlanco').addEventListener('click', function () { respEnviarEnBlanco(); });
document.getElementById('btnRespACarta').addEventListener('click', function () { respACarta(); });
function respListClick(e) {
  var t = e.target;
  var q = function (attr) { var el = t.closest('[' + attr + ']'); return el ? el.getAttribute(attr) : null; };
  var id = q('data-resp-wa') || q('data-resp-mail') || q('data-resp-xlsx') || q('data-resp-copy') || q('data-resp-archivar') || q('data-resp-restaurar') || q('data-resp-carta');
  if (!id) return;
  var r = null;
  responsivas.forEach(function (x) { if (x.id === id) r = x; });
  if (!r) return;
  if (t.closest('[data-resp-wa]')) { shareText(respDatosTexto(r)); return; }
  if (t.closest('[data-resp-mail]')) { respEnviarCorreo(r); return; }
  if (t.closest('[data-resp-xlsx]')) { respGuardarExcel(r); return; }
  if (t.closest('[data-resp-carta]')) { respACarta(r.datos || {}); return; }
  if (t.closest('[data-resp-copy]')) { respCopiarEnlace(r); return; }
  if (t.closest('[data-resp-archivar]')) {
    showConfirm('¿Archivar esta responsiva? Podrás verla en Responsivas anteriores.').then(function (ok) {
      if (!ok) return;
      respArchivar(id, true);
    });
    return;
  }
  if (t.closest('[data-resp-restaurar]')) { respArchivar(id, false); return; }
}
document.getElementById('respList').addEventListener('click', respListClick);
document.getElementById('respArchList').addEventListener('click', respListClick);
document.getElementById('btnRespVerAnt').addEventListener('click', function () {
  respMostrarArchivadas = !respMostrarArchivadas;
  renderRespList();
});
document.getElementById('btnRespGuardar').addEventListener('click', function () { respGuardarYCerrar(); });
document.getElementById('btnRespLimpiar').addEventListener('click', function () { respLimpiar(); });
respCargarWa();
// (280) Creación de usuarios de Alfalab: espejo del módulo de
// Responsivas (262-265). Formulario con dos secciones — Usuario nuevo
// (Nombre Completo, Departamento, Área) y Usuario de referencia
// (Clave, Nombre completo) — que se envía por WhatsApp al número
// configurado, o EN BLANCO por enlace (alfalab.html?id=<id>) para que
// el colaborador lo llene en una página pública y aparezca llenado en
// «Solicitudes enviadas». El formulario directo NO se guarda en la
// nube: solo vive en este teléfono como borrador en localStorage
// (ALF_BORRADOR_KEY), que se guarda con «Guardar y cerrar» aunque esté
// incompleto, se restaura al abrir la vista y se borra al enviar o al
// Limpiar. El número de WhatsApp persiste aparte, en su propia clave
// (ALF_WA_KEY). Los 5 campos son obligatorios; los que falten se marcan
// con .campo-falta y el toast los nombra (mismo patrón que
// Mantenimientos y Responsivas).
var ALF_WA_KEY = 'checklist-soporte-alf-wa-v1';
var ALF_BORRADOR_KEY = 'checklist-soporte-alf-borrador-v1';
var ALF_CAMPOS = [
  ['fAlf-nombre', 'Nombre Completo'],
  ['fAlf-departamento', 'Departamento'],
  ['fAlf-area', 'Área'],
  ['fAlf-clave', 'Clave (usuario)'],
  ['fAlf-refnombre', 'Nombre completo (referencia)'],
];
function alfCargarWa() {
  var el = document.getElementById('fAlf-wa');
  if (!el) return;
  try { el.value = localStorage.getItem(ALF_WA_KEY) || ''; } catch (e) { el.value = ''; }
}
function alfGuardarBorrador() {
  var d = {};
  ALF_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    d[c[0]] = el ? el.value : '';
  });
  try { localStorage.setItem(ALF_BORRADOR_KEY, JSON.stringify(d)); } catch (e) {}
}
function alfCargarBorrador() {
  var d = null;
  try { d = JSON.parse(localStorage.getItem(ALF_BORRADOR_KEY) || 'null'); } catch (e) { d = null; }
  if (!d) return;
  ALF_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    if (el) el.value = d[c[0]] || '';
  });
}
function alfBorrarBorrador() {
  try { localStorage.removeItem(ALF_BORRADOR_KEY); } catch (e) {}
}
function alfGuardarYCerrar() {
  alfGuardarBorrador();
  showToast('Solicitud guardada');
  showVista('inicio');
}
// Tras enviar (con número o sin él): la solicitud ya se fue, el
// borrador se borra y el formulario queda vacío para la próxima.
function alfDespuesDeEnviar() {
  alfBorrarBorrador();
  ALF_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    if (el) { el.value = ''; el.classList.remove('campo-falta'); }
  });
}
function alfTexto() {
  var hoy = new Date();
  var fecha = hoy.getDate() + '/' + (hoy.getMonth() + 1) + '/' + hoy.getFullYear();
  var lines = ['Creación de usuario de Alfalab — Checklist de Soporte', 'Fecha: ' + fecha];
  ALF_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    lines.push(c[1] + ': ' + (el ? el.value.trim() : ''));
  });
  return lines.join('\n');
}
function alfEnviar() {
  var faltan = [];
  ALF_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    if (!el) return;
    if (!el.value.trim()) { el.classList.add('campo-falta'); faltan.push(c[1]); }
  });
  if (faltan.length) { showToast('Faltan: ' + faltan.join(', ') + '.'); return; }
  var waEl = document.getElementById('fAlf-wa');
  var num = mantWaNumber(waEl ? waEl.value : '');
  if (waEl && waEl.value.trim() && num.length < 10) { showToast('El número de WhatsApp debe tener al menos 10 dígitos.'); return; }
  var texto = alfTexto();
  if (!num) {
    showToast('No hay número de WhatsApp guardado: elige el contacto en WhatsApp.');
    shareText(texto);
    alfDespuesDeEnviar();
    return;
  }
  window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(texto), '_blank');
  alfDespuesDeEnviar();
}
function alfLimpiar() {
  alfBorrarBorrador();
  ALF_CAMPOS.forEach(function (c) {
    var el = document.getElementById(c[0]);
    if (el) { el.value = ''; el.classList.remove('campo-falta'); }
  });
}
// Solicitudes en blanco por WhatsApp: mismo patrón que la firma de
// Mantenimientos y que las Responsivas en blanco (263). Se crea el
// documento en Firestore (estado 'pendiente', sin datos) y se comparte
// el enlace público alfalab.html?id=<id>; el colaborador lo llena en
// la página web y la lista se actualiza sola por la suscripción. Nada
// de borrador local para esto: el documento vive en la nube desde que
// se crea. El enlace se manda AL NÚMERO del campo #fAlf-wa (mismo
// normalizador mantWaNumber que el envío directo: 10 dígitos →
// prefijo 52). Sin número o inválido, cae al chooser wa.me/?text=.
var ALF_URL_BASE = 'https://checklist-soporte.web.app/alfalab.html';
var alfalabSolicitudes = [];
var alfMostrarArchivadas = false;
var cloudAlfUnsub = null;
var ALF_DATOS_KEYS = {
  'fAlf-nombre': 'nombre',
  'fAlf-departamento': 'departamento',
  'fAlf-area': 'area',
  'fAlf-clave': 'clave',
  'fAlf-refnombre': 'refNombre'
};
function alfUrl(r) { return ALF_URL_BASE + '?id=' + encodeURIComponent(r.id); }
function alfDatosTexto(r) {
  var d = (r && r.datos) || {};
  var lines = ['Creación de usuario de Alfalab — Checklist de Soporte'];
  ALF_CAMPOS.forEach(function (c) {
    lines.push(c[1] + ': ' + (d[ALF_DATOS_KEYS[c[0]]] || ''));
  });
  return lines.join('\n');
}
function alfSuscribir() {
  if (!CLOUD_ENABLED || !window.Cloud || !window.Cloud.subscribeUsuariosAlfalab) return;
  if (cloudAlfUnsub) return;
  cloudAlfUnsub = window.Cloud.subscribeUsuariosAlfalab(function (docs) {
    alfalabSolicitudes = docs || [];
    renderAlfList();
  }, cloudRole === 'admin' ? null : (cloudUser ? cloudUser.uid : null));
}
function alfEnviarEnBlanco() {
  if (!CLOUD_ENABLED || !window.Cloud || !window.Cloud.crearUsuarioAlfalab) {
    showToast('La solicitud en blanco necesita conexión a la nube.');
    return Promise.resolve(false);
  }
  return Promise.resolve(window.Cloud.crearUsuarioAlfalab(technicianName())).then(function (id) {
    if (!id) { showToast('No se pudo crear la solicitud.'); return false; }
    var url = ALF_URL_BASE + '?id=' + encodeURIComponent(id);
    var texto = 'Por favor llena tus datos para la creación de tu usuario de Alfalab: ' + url;
    var waEl = document.getElementById('fAlf-wa');
    var num = mantWaNumber(waEl ? waEl.value : '');
    if (!num || num.length < 10) {
      window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
      showToast('No hay número de WhatsApp configurado, elige el contacto.');
      return true;
    }
    window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(texto), '_blank');
    showToast('Solicitud creada, enviada al número de WhatsApp.');
    return true;
  }).catch(function () {
    showToast('No se pudo crear la solicitud. Revisa tu conexión.');
    return false;
  });
}
function alfEstadoLabel(r) {
  if (r.estado === 'llenada') return 'Llenada' + (r.llenadoEn ? ' · ' + fmtDate(r.llenadoEn) : '');
  return 'Pendiente';
}
// (280) Tarjeta de solicitud: la activa trae «📥 Archivar», la
// archivada trae «↩️ Restaurar» y la fecha de archivado. Mismos datos
// y estado en ambas.
function alfCardHtml(r, archivada) {
  var llenada = r.estado === 'llenada' && r.datos;
  var html = '<div class="card"><b>Solicitud Alfalab · ' + esc(alfEstadoLabel(r)) + '</b>' +
    '<div class="sub">Creada por ' + esc(r.creadoPorNombre || '—') + (r.creadoEn ? ' · ' + fmtDate(r.creadoEn) : '') + '</div>';
  if (archivada) {
    html += '<div class="sub">Archivada' + (r.archivadoEn ? ' · ' + fmtDate(r.archivadoEn) : '') + '</div>';
  }
  var finBtn = archivada
    ? '<button class="btn-ghost" data-alf-restaurar="' + esc(r.id) + '">↩️ Restaurar</button>'
    : '<button class="btn-ghost" data-alf-archivar="' + esc(r.id) + '">📥 Archivar</button>';
  if (llenada) {
    html += '<div class="sub">' + ALF_CAMPOS.map(function (c) {
      return esc(c[1]) + ': ' + esc(r.datos[ALF_DATOS_KEYS[c[0]]] || '—');
    }).join('<br>') + '</div>';
    html += '<div class="actions"><button class="btn-green" data-alf-wa="' + esc(r.id) + '">📲 Compartir por WhatsApp</button>' +
      '<button class="btn-dark" data-alf-mail="' + esc(r.id) + '">✉️ Enviar por correo</button>' +
      '<button class="btn-dark" data-alf-xlsx="' + esc(r.id) + '">💾 Guardar en Excel</button>' + finBtn + '</div>';
  } else {
    html += '<div class="sub">Pendiente de llenar por el colaborador.</div>' +
      '<div class="actions"><button class="btn-dark" data-alf-copy="' + esc(r.id) + '">🔗 Copiar enlace</button>' + finBtn + '</div>';
  }
  return html + '</div>';
}
function renderAlfList() {
  var box = document.getElementById('alfList');
  if (!box) return;
  var activas = alfalabSolicitudes.filter(function (r) { return !r.archivado; });
  var archivadas = alfalabSolicitudes.filter(function (r) { return !!r.archivado; });
  if (!activas.length) { box.innerHTML = '<div class="empty">Aún no hay solicitudes enviadas.</div>'; }
  else {
    var list = activas.slice().sort(function (a, b) { return (b.creadoEn || 0) - (a.creadoEn || 0); });
    box.innerHTML = list.map(function (r) { return alfCardHtml(r, false); }).join('');
  }
  var archBox = document.getElementById('alfArchBox');
  var archList = document.getElementById('alfArchList');
  if (archBox) archBox.hidden = !alfMostrarArchivadas;
  if (archList) {
    if (!alfMostrarArchivadas) { archList.innerHTML = ''; }
    else if (!archivadas.length) { archList.innerHTML = '<div class="empty">No hay solicitudes archivadas.</div>'; }
    else {
      var alist = archivadas.slice().sort(function (a, b) { return (b.archivadoEn || b.creadoEn || 0) - (a.archivadoEn || a.creadoEn || 0); });
      archList.innerHTML = alist.map(function (r) { return alfCardHtml(r, true); }).join('');
    }
  }
}
function alfArchivar(id, archivado) {
  if (!CLOUD_ENABLED || !window.Cloud || !window.Cloud.archivarUsuarioAlfalab) {
    showToast('Archivar necesita conexión a la nube.');
    return Promise.resolve(false);
  }
  return Promise.resolve(window.Cloud.archivarUsuarioAlfalab(id, archivado)).then(function () {
    showToast(archivado ? 'Solicitud archivada.' : 'Solicitud restaurada.');
    return true;
  }).catch(function () {
    showToast(archivado ? 'No se pudo archivar la solicitud. Revisa tu conexión.' : 'No se pudo restaurar la solicitud. Revisa tu conexión.');
    return false;
  });
}
function alfEnviarCorreo(r) {
  var d = (r && r.datos) || {};
  window.location.href = 'mailto:?subject=' + encodeURIComponent('Creación de usuario de Alfalab: ' + (d.nombre || '')) + '&body=' + encodeURIComponent(alfDatosTexto(r));
}
function alfCopiarEnlace(r) {
  var url = alfUrl(r);
  var texto = 'Llena tus datos para la creación de tu usuario de Alfalab aquí: ' + url;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      Promise.resolve(navigator.clipboard.writeText(url)).then(function () {
        showToast('Enlace copiado.');
      }).catch(function () {
        window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
      });
      return;
    }
  } catch (e) {}
  window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
}
// Excel real (.xlsx) de una solicitud llenada, con el mismo patrón
// buildXlsxFromTable que el resto de la app: Capacitor Share si está,
// si no descarga por <a>, si no toast honesto.
function alfXlsxBlob(r) {
  var d = (r && r.datos) || {};
  var headers = ['Nombre Completo', 'Departamento', 'Área', 'Clave (usuario)', 'Nombre completo (referencia)'];
  var row = [d.nombre || '', d.departamento || '', d.area || '', d.clave || '', d.refNombre || ''];
  return buildXlsxFromTable(headers, [row], 'Alfalab');
}
async function alfGuardarExcel(r) {
  var d = (r && r.datos) || {};
  var name = 'alfalab-' + (cleanName(d.nombre) || 'usuario') + '.xlsx';
  var blob = alfXlsxBlob(r);
  try {
    var Plugins = window.Capacitor && window.Capacitor.Plugins;
    if (!Plugins || !Plugins.Filesystem || !Plugins.Share) throw new Error('share-no-disponible');
    var base64 = await blobToBase64(blob);
    var saved = await Plugins.Filesystem.writeFile({ path: name, data: base64, directory: 'CACHE' });
    await Plugins.Share.share({
      title: 'Checklist de Soporte',
      text: 'Creación de usuario de Alfalab — Checklist de Soporte.',
      url: saved.uri,
      dialogTitle: 'Guardar en Excel'
    });
  } catch (e) {
    try {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      showToast('Excel descargado: ' + name);
    } catch (e2) { showToast('No se pudo guardar el Excel.'); }
  }
}
document.getElementById('fAlf-wa').addEventListener('input', function (e) {
  try { localStorage.setItem(ALF_WA_KEY, e.target.value); } catch (err) {}
});
// Quitar la marca roja al escribir o cambiar el campo (patrón 255).
['input', 'change'].forEach(function (ev) {
  document.getElementById('alfFormBox').addEventListener(ev, function (e) {
    var t = e.target;
    if (!t || !t.classList) return;
    t.classList.remove('campo-falta');
  });
});
document.getElementById('btnAlfEnviar').addEventListener('click', function () { alfEnviar(); });
document.getElementById('btnAlfBlanco').addEventListener('click', function () { alfEnviarEnBlanco(); });
function alfListClick(e) {
  var t = e.target;
  var q = function (attr) { var el = t.closest('[' + attr + ']'); return el ? el.getAttribute(attr) : null; };
  var id = q('data-alf-wa') || q('data-alf-mail') || q('data-alf-xlsx') || q('data-alf-copy') || q('data-alf-archivar') || q('data-alf-restaurar');
  if (!id) return;
  var r = null;
  alfalabSolicitudes.forEach(function (x) { if (x.id === id) r = x; });
  if (!r) return;
  if (t.closest('[data-alf-wa]')) { shareText(alfDatosTexto(r)); return; }
  if (t.closest('[data-alf-mail]')) { alfEnviarCorreo(r); return; }
  if (t.closest('[data-alf-xlsx]')) { alfGuardarExcel(r); return; }
  if (t.closest('[data-alf-copy]')) { alfCopiarEnlace(r); return; }
  if (t.closest('[data-alf-archivar]')) {
    showConfirm('¿Archivar esta solicitud? Podrás verla en Solicitudes anteriores.').then(function (ok) {
      if (!ok) return;
      alfArchivar(id, true);
    });
    return;
  }
  if (t.closest('[data-alf-restaurar]')) { alfArchivar(id, false); return; }
}
document.getElementById('alfList').addEventListener('click', alfListClick);
document.getElementById('alfArchList').addEventListener('click', alfListClick);
document.getElementById('btnAlfVerAnt').addEventListener('click', function () {
  alfMostrarArchivadas = !alfMostrarArchivadas;
  renderAlfList();
});
document.getElementById('btnAlfGuardar').addEventListener('click', function () { alfGuardarYCerrar(); });
document.getElementById('btnAlfLimpiar').addEventListener('click', function () { alfLimpiar(); });
alfCargarWa();
// (268) Acuse Sistemas y Carta Responsiva FO-SI-10: dos formularios
// con PDF que reproducen los formatos originales. Sin nube (modo
// local) los guardados van a localStorage; con nube van a Firestore
// (colecciones 'acuses' y 'cartas') y la lista llega por suscripción,
// igual que Responsivas (cada técnico ve los suyos, el admin todos).
// El FOLIO de la CARTA se asigna AL ABRIR el formulario (nube:
// transacción asignarFolioCarta; local: contador en localStorage,
// config/foliosCarta). Si se abandona sin guardar, el folio queda
// consumido (hueco en la numeración, no se devuelve). Al guardar, el
// formulario queda con los datos y el folio para generar el PDF
// enseguida; Limpiar lo vacía y asigna el folio del siguiente.
// El ACUSE no lleva folio (270): ni formulario, ni PDF, ni tarjeta,
// ni textos; tampoco se asigna ni se consume folio al abrirlo.
// Tocar un guardado lo carga en el formulario para reimprimir o
// compartir; Eliminar es admin o dueño.
var ACUSE_LS_KEY = 'checklist-soporte-acuses-v1';
var CARTA_LS_KEY = 'checklist-soporte-cartas-v1';
var CARTA_FOLIO_LOCAL_KEY = 'checklist-soporte-folios-carta-local-v1';
var acuses = [];
var cartas = [];
var cloudAcuseUnsub = null;
var cloudCartaUnsub = null;
var acuseEditId = null;
var cartaEditId = null;
var cartaEqFilas = [{ modelo: '', marca: '', serie: '', concepto: '' }];

function cartaEqFilaVacia() { return { modelo: '', marca: '', serie: '', concepto: '' }; }
function loadAcuseLocal() {
  try {
    var raw = localStorage.getItem(ACUSE_LS_KEY);
    if (raw) { var arr = JSON.parse(raw); if (Array.isArray(arr)) acuses = dedupeAcuses(arr); }
  } catch (e) {}
}
function saveAcuseLocal() {
  try { localStorage.setItem(ACUSE_LS_KEY, JSON.stringify(acuses)); } catch (e) {}
}
function loadCartaLocal() {
  try {
    var raw = localStorage.getItem(CARTA_LS_KEY);
    if (raw) { var arr = JSON.parse(raw); if (Array.isArray(arr)) cartas = dedupeCartas(arr); }
  } catch (e) {}
}
function saveCartaLocal() {
  try { localStorage.setItem(CARTA_LS_KEY, JSON.stringify(cartas)); } catch (e) {}
}
// (270) UN documento = UNA entrada. Deduplica por id (si hay dos
// copias del mismo id gana la que ya NO está pendiente) y por folio
// (mismo folio = mismo documento aunque el id difiera: es el caso del
// respaldo local creado tras un crear* que falló después de escribir
// en la nube). Se aplica en merge, al guardar, al cargar local y al
// renderizar, así ningún camino deja ver el documento dos veces.
function dedupeDocs(arr, porFolio) {
  var chosen = {};
  var order = [];
  (arr || []).forEach(function (x) {
    if (!x || !x.id) return;
    if (!chosen[x.id]) { chosen[x.id] = x; order.push(x.id); }
    else if (chosen[x.id].pendienteSync && !x.pendienteSync) chosen[x.id] = x;
  });
  var out = [];
  var seenFolio = {};
  order.forEach(function (id) {
    var x = chosen[id];
    if (porFolio && x.folio && seenFolio[x.folio]) return;
    if (porFolio && x.folio) seenFolio[x.folio] = true;
    out.push(x);
  });
  return out;
}
function dedupeAcuses(arr) { return dedupeDocs(arr, true); }
function dedupeCartas(arr) { return dedupeDocs(arr, true); }
// Al recibir la lista de la nube, conservar los guardados locales que
// la nube aún no trae (igual que mergeMantWithLocal).
function mergeAcuseWithLocal(docs) {
  var byId = {};
  acuses.forEach(function (a) { byId[a.id] = a; });
  var out = (docs || []).slice();
  var ids = {};
  out.forEach(function (a) { ids[a.id] = true; });
  Object.keys(byId).forEach(function (id) { if (!ids[id]) out.push(byId[id]); });
  return dedupeAcuses(out);
}
function mergeCartaWithLocal(docs) {
  var byId = {};
  cartas.forEach(function (c) { byId[c.id] = c; });
  var out = (docs || []).slice();
  var ids = {};
  out.forEach(function (c) { ids[c.id] = true; });
  Object.keys(byId).forEach(function (id) { if (!ids[id]) out.push(byId[id]); });
  return dedupeCartas(out);
}
function acuseSuscribir() {
  if (!CLOUD_ENABLED || !window.Cloud || !window.Cloud.subscribeAcuses) return;
  if (cloudAcuseUnsub) return;
  cloudAcuseUnsub = window.Cloud.subscribeAcuses(function (docs) {
    acuses = mergeAcuseWithLocal(docs);
    saveAcuseLocal();
    renderAcuseList();
  }, cloudRole === 'admin' ? null : (cloudUser ? cloudUser.uid : null));
}
function cartaSuscribir() {
  if (!CLOUD_ENABLED || !window.Cloud || !window.Cloud.subscribeCartas) return;
  if (cloudCartaUnsub) return;
  cloudCartaUnsub = window.Cloud.subscribeCartas(function (docs) {
    cartas = mergeCartaWithLocal(docs);
    saveCartaLocal();
    renderCartaList();
  }, cloudRole === 'admin' ? null : (cloudUser ? cloudUser.uid : null));
}
// --- Acuse: formulario.
function acusePrefillFecha() {
  var el = document.getElementById('fAc-fecha');
  if (el && !el.value) el.value = hoyISO();
}
function acuseLeerForm() {
  function v(id) { var el = document.getElementById(id); return el ? el.value : ''; }
  return { fecha: v('fAc-fecha'), para: v('fAc-para').trim(), de: v('fAc-de').trim(), anexo: v('fAc-anexo').trim() };
}
function acuseValidar(d) {
  var ok = true;
  [['fAc-para', d.para], ['fAc-de', d.de]].forEach(function (p) {
    var el = document.getElementById(p[0]);
    if (el) el.classList.toggle('campo-falta', !p[1]);
    if (!p[1]) ok = false;
  });
  return ok;
}
function acuseLimpiarForm() {
  ['fAc-para', 'fAc-de', 'fAc-anexo'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) { el.value = ''; el.classList.remove('campo-falta'); }
  });
  acuseEditId = null;
  acusePrefillFecha();
}
function acuseCargarEnForm(a) {
  var d = (a && a.datos) || {};
  function set(id, val) { var el = document.getElementById(id); if (el) el.value = val || ''; }
  set('fAc-fecha', d.fecha || hoyISO());
  set('fAc-para', d.para);
  set('fAc-de', d.de);
  set('fAc-anexo', d.anexo);
  acuseEditId = a.id;
}
function acuseFind(id) { var f = null; acuses.forEach(function (x) { if (x.id === id) f = x; }); return f; }
// (269) Mensaje de error de guardado en la nube según la CAUSA REAL
// (nada de aviso genérico): permission-denied = las reglas de
// Firestore no están publicadas en la consola de Firebase (la causa
// más probable cuando el guardado falla con conexión); unavailable o
// sin red = sin conexión; cualquier otro error = su código. En todos
// los casos el dato queda guardado en el teléfono (pendienteSync).
function mensajeErrorNube(e, que) {
  var code = (e && e.code) || '';
  if (code === 'permission-denied') return 'Faltan las reglas de Firestore en la consola de Firebase: el guardado en la nube está bloqueado. ' + que + ' se guardó en el teléfono (pendiente de sincronizar).';
  if (code === 'unavailable' || (typeof navigator !== 'undefined' && navigator.onLine === false)) return 'Sin conexión: ' + que + ' se guardó en el teléfono y se subirá cuando vuelva la red.';
  return 'No se pudo guardar ' + que + ' en la nube (' + (code || (e && e.message) || 'error desconocido') + '). Se guardó en el teléfono (pendiente de sincronizar).';
}
// (269) Copia del registro para la nube, SIN el marcador local
// pendienteSync (es solo del teléfono: si viajara, la nube lo
// devolvería y la tarjeta seguiría marcada pendiente para siempre).
function acuseDocNube(a) { var c = Object.assign({}, a); delete c.pendienteSync; return c; }
function cartaDocNube(c) { var d = Object.assign({}, c); delete d.pendienteSync; return d; }
var acuseGuardando = false;
async function acuseGuardar() {
  // (270) Guarda en curso: un segundo toque en Guardar mientras el
  // primero sigue en la nube NO crea otro documento (era una de las
  // causas del duplicado).
  if (acuseGuardando) return false;
  acuseGuardando = true;
  try {
  var d = acuseLeerForm();
  if (!acuseValidar(d)) { showToast('Faltan datos obligatorios: Para y De.'); return false; }
  var a = null;
  if (acuseEditId) acuses.forEach(function (x) { if (x.id === acuseEditId) a = x; });
  if (!a) {
    if (CLOUD_ENABLED && cloudUser && window.Cloud && window.Cloud.crearAcuse) {
      try {
        var newId = await window.Cloud.crearAcuse(d, technicianName());
        a = { id: newId, creadoEn: Date.now(), creadoPor: cloudUser.uid, creadoPorNombre: technicianName(), datos: d };
        // (270) Dedupe, no push: la suscripción puede haber metido ya
        // este mismo id mientras se esperaba a la nube.
        acuses = dedupeAcuses(acuses.concat([a]));
      } catch (e) {
        // (269) La nube falló: el acuse queda guardado EN EL TELÉFONO
        // (marcado pendiente de sincronizar) para que nada se pierda;
        // se reintenta solo al abrir la vista o al volver la red, o
        // con el botón «Reintentar» de la tarjeta.
        a = { id: uid(), creadoEn: Date.now(), creadoPor: cloudUser.uid, creadoPorNombre: technicianName(), datos: d, pendienteSync: true };
        acuses = dedupeAcuses(acuses.concat([a]));
        saveAcuseLocal();
        acuseEditId = a.id;
        renderAcuseList();
        showToast(mensajeErrorNube(e, 'el acuse'));
        return true;
      }
    } else {
      a = { id: uid(), creadoEn: Date.now(), creadoPor: (cloudUser && cloudUser.uid) || '', creadoPorNombre: technicianName(), datos: d };
      acuses = dedupeAcuses(acuses.concat([a]));
    }
  } else {
    a.datos = d;
    if (CLOUD_ENABLED && cloudUser && window.Cloud && window.Cloud.upsertAcuse) {
      try { await window.Cloud.upsertAcuse(acuseDocNube(a)); a.pendienteSync = false; }
      catch (e) { a.pendienteSync = true; saveAcuseLocal(); renderAcuseList(); showToast(mensajeErrorNube(e, 'el acuse')); acuseEditId = a.id; return true; }
    }
  }
  saveAcuseLocal();
  acuseEditId = a.id;
  renderAcuseList();
  showToast('Acuse guardado.');
  return true;
  } finally { acuseGuardando = false; }
}
// (269) Reintento de sincronización del acuse: sube un guardado
// pendiente con upsert y el MISMO id y folio (nunca crear: el folio
// no se duplica). Al lograrlo se quita el marcador pendiente.
async function acuseReintentarSync(id) {
  var a = acuseFind(id);
  if (!a || !a.pendienteSync) return false;
  if (!CLOUD_ENABLED || !cloudUser || !window.Cloud || !window.Cloud.upsertAcuse) return false;
  try {
    await window.Cloud.upsertAcuse(acuseDocNube(a));
    a.pendienteSync = false;
    saveAcuseLocal();
    renderAcuseList();
    showToast('Acuse sincronizado.');
    return true;
  } catch (e) { showToast(mensajeErrorNube(e, 'el acuse')); return false; }
}
// (269) Reintenta SOLO todos los pendientes: al abrir la vista y al
// recuperar conexión (ver el listener 'online'). Sin nube no hace nada.
async function acuseReintentarPendientes() {
  if (!CLOUD_ENABLED || !cloudUser) return;
  var pend = acuses.filter(function (a) { return a.pendienteSync; });
  for (var i = 0; i < pend.length; i++) { await acuseReintentarSync(pend[i].id); }
}
function acusePuedeBorrar(a) {
  if (!CLOUD_ENABLED || !cloudUser) return true;
  return cloudRole === 'admin' || !a.creadoPor || a.creadoPor === cloudUser.uid;
}
function acuseCardHtml(a) {
  var d = a.datos || {};
  var html = '<div class="card"><b>Acuse · ' + esc(fmtFechaLarga(d.fecha)) + '</b>' +
    '<div class="sub">Para: ' + esc(d.para || '—') + ' · De: ' + esc(d.de || '—') + '</div>';
  if (d.anexo) html += '<div class="sub">Anexo: ' + esc(d.anexo) + '</div>';
  html += '<div class="sub">Creado por ' + esc(a.creadoPorNombre || '—') + (a.creadoEn ? ' · ' + fmtDate(a.creadoEn) : '') + '</div>';
  // (269) Guardado pendiente: se ve en la lista y se puede reintentar.
  if (a.pendienteSync) html += '<div class="sub">⏳ Pendiente de sincronizar</div>';
  html += '<div class="actions"><button class="btn-green" data-acuse-open="' + esc(a.id) + '">📝 Abrir</button>' +
    '<button class="btn-dark" data-acuse-pdf="' + esc(a.id) + '">📄 PDF</button>' +
    '<button class="btn-dark" data-acuse-print="' + esc(a.id) + '">🖨️ Imprimir</button>' +
    '<button class="btn-green" data-acuse-wa="' + esc(a.id) + '">📲 PDF por WhatsApp</button>' +
    '<button class="btn-dark" data-acuse-mail="' + esc(a.id) + '">✉️ PDF por correo</button>';
  if (a.pendienteSync) html += '<button class="btn-dark" data-acuse-retry="' + esc(a.id) + '">🔄 Reintentar</button>';
  if (acusePuedeBorrar(a)) html += '<button class="btn-danger" data-acuse-del="' + esc(a.id) + '">🗑️ Eliminar</button>';
  return html + '</div></div>';
}
function renderAcuseList() {
  var box = document.getElementById('acuseList');
  if (!box) return;
  if (!acuses.length) { box.innerHTML = '<div class="empty">Aún no hay acuses guardados.</div>'; return; }
  var list = dedupeAcuses(acuses).sort(function (x, y) { return (y.creadoEn || 0) - (x.creadoEn || 0); });
  box.innerHTML = list.map(acuseCardHtml).join('');
}
function acuseEliminar(id) {
  acuses = acuses.filter(function (x) { return x.id !== id; });
  saveAcuseLocal();
  if (CLOUD_ENABLED && cloudUser && window.Cloud && window.Cloud.deleteAcuse) {
    window.Cloud.deleteAcuse(id).catch(function (e) { console.warn('No se pudo borrar el acuse en la nube', e); });
  }
  renderAcuseList();
  showToast('Acuse eliminado.');
}
function acuseTexto(a) {
  var d = (a && a.datos) || {};
  return 'Acuse Sistemas — Checklist de Soporte. Para: ' + (d.para || '—') + ', De: ' + (d.de || '—') + (d.anexo ? ', Anexo: ' + d.anexo : '') + '.';
}
function acusePdfDesdeForm() {
  var d = acuseLeerForm();
  if (!acuseValidar(d)) { showToast('Faltan datos obligatorios: Para y De.'); return; }
  var a = acuseEditId ? acuseFind(acuseEditId) : null;
  acuseCompartirPdf({ id: (a && a.id) || 'borrador', datos: d }, 'pdf');
}
// (270) Imprimir el Acuse desde el formulario (con los datos en
// pantalla, guardado o no) o desde su tarjeta guardada.
function acuseImprimir(a) { imprimirPdfDoc(acusePdfBlob(a)); }
function acuseImprimirDesdeForm() {
  var d = acuseLeerForm();
  if (!acuseValidar(d)) { showToast('Faltan datos obligatorios: Para y De.'); return; }
  var a = acuseEditId ? acuseFind(acuseEditId) : null;
  acuseImprimir({ id: (a && a.id) || 'borrador', datos: d });
}
async function acuseCompartirPdf(a, via) {
  var out = acusePdfBlob(a);
  await compartirPdfDoc(out, acuseTexto(a), via, 'Acuse Sistemas — Checklist de Soporte');
}
function acuseListClick(e) {
  var t = e.target;
  var q = function (attr) { var el = t.closest('[' + attr + ']'); return el ? el.getAttribute(attr) : null; };
  var id = q('data-acuse-open') || q('data-acuse-pdf') || q('data-acuse-print') || q('data-acuse-wa') || q('data-acuse-mail') || q('data-acuse-retry') || q('data-acuse-del');
  if (!id) return;
  var a = acuseFind(id);
  if (!a) return;
  if (t.closest('[data-acuse-open]')) { acuseCargarEnForm(a); window.scrollTo(0, 0); return; }
  if (t.closest('[data-acuse-pdf]')) { acuseCompartirPdf(a, 'pdf'); return; }
  if (t.closest('[data-acuse-print]')) { acuseImprimir(a); return; }
  if (t.closest('[data-acuse-wa]')) { acuseCompartirPdf(a, 'wa'); return; }
  if (t.closest('[data-acuse-mail]')) { acuseCompartirPdf(a, 'mail'); return; }
  // (269) Reintentar la sincronización de un guardado pendiente.
  if (t.closest('[data-acuse-retry]')) { acuseReintentarSync(id); return; }
  if (t.closest('[data-acuse-del]')) {
    if (!acusePuedeBorrar(a)) return;
    showConfirm('¿Eliminar este acuse?').then(function (ok) { if (ok) acuseEliminar(id); });
  }
}
// --- Carta: formulario y filas de equipo.
function cartaPrefillFecha() {
  var el = document.getElementById('fCa-fecha');
  if (el && !el.value) el.value = hoyISO();
}
function cartaEqRender() {
  var box = document.getElementById('cartaEqRows');
  if (!box) return;
  if (!cartaEqFilas.length) cartaEqFilas = [cartaEqFilaVacia()];
  box.innerHTML = cartaEqFilas.map(function (r, i) {
    function inp(campo, label, ph) {
      return '<div class="field"><label>' + label + '</label><input data-eq-field="' + campo + '" data-eq-row="' + i + '" value="' + esc(r[campo] || '') + '" placeholder="' + ph + '"></div>';
    }
    return '<div class="panel"><div class="grid2">' + inp('modelo', 'Modelo', 'Modelo') + inp('marca', 'Marca', 'Marca') + inp('serie', 'Número de serie', 'Número de serie') + inp('concepto', 'Concepto', 'Concepto') + '</div>' +
      '<div class="actions"><button class="btn-ghost" type="button" data-eq-del="' + i + '">✕ Quitar equipo</button></div></div>';
  }).join('');
}
function cartaEqAddRow() { cartaEqFilas.push(cartaEqFilaVacia()); cartaEqRender(); }
function cartaEqRemoveRow(i) {
  if (cartaEqFilas.length <= 1) { cartaEqFilas = [cartaEqFilaVacia()]; }
  else { cartaEqFilas.splice(i, 1); }
  cartaEqRender();
}
function cartaEqSyncFromDom() {
  var box = document.getElementById('cartaEqRows');
  if (!box || !box.querySelectorAll) return;
  var inputs = box.querySelectorAll('[data-eq-field]');
  if (!inputs || !inputs.length) return;
  var rows = [];
  for (var k = 0; k < inputs.length; k++) {
    var inp = inputs[k];
    var ri = Number(inp.getAttribute('data-eq-row'));
    var f = inp.getAttribute('data-eq-field');
    if (isNaN(ri) || !f) continue;
    if (!rows[ri]) rows[ri] = cartaEqFilaVacia();
    rows[ri][f] = inp.value || '';
  }
  if (rows.length) cartaEqFilas = rows;
}
function cartaLeerForm() {
  function v(id) { var el = document.getElementById(id); return el ? el.value : ''; }
  cartaEqSyncFromDom();
  var equipos = cartaEqFilas.map(function (r) {
    return { modelo: (r.modelo || '').trim(), marca: (r.marca || '').trim(), serie: (r.serie || '').trim(), concepto: (r.concepto || '').trim() };
  });
  return { fecha: v('fCa-fecha'), nombre: v('fCa-nombre').trim(), colaborador: v('fCa-colaborador').trim(), sucursal: v('fCa-sucursal').trim(), puesto: v('fCa-puesto').trim(), area: v('fCa-area').trim(), jefe: v('fCa-jefe').trim(), ip: v('fCa-ip').trim(), observaciones: v('fCa-observaciones').trim(), equipos: equipos };
}
function cartaValidar(d) {
  var ok = true;
  var elN = document.getElementById('fCa-nombre');
  if (elN) elN.classList.toggle('campo-falta', !d.nombre);
  if (!d.nombre) ok = false;
  var conEquipo = (d.equipos || []).some(function (r) { return r.modelo || r.serie; });
  var box = document.getElementById('cartaEqRows');
  if (box) box.classList.toggle('campo-falta', !conEquipo);
  if (!conEquipo) ok = false;
  return ok;
}
// Folio local (sin nube): contador en localStorage, empieza en 1, 5 dígitos.
function cartaFolioLocal() {
  var n = 1;
  try {
    var raw = localStorage.getItem(CARTA_FOLIO_LOCAL_KEY);
    if (raw) { var p = parseInt(raw, 10); if (!isNaN(p) && p >= 1) n = p; }
    localStorage.setItem(CARTA_FOLIO_LOCAL_KEY, String(n + 1));
  } catch (e) {}
  return String(n).padStart(5, '0');
}
// (268) Folio AL ABRIR el formulario de la CARTA: si el campo está
// vacío se asigna uno y se muestra. Nube: transacción
// (asignarFolioCarta); sin nube, o si la transacción falla: contador
// local. Si se abandona el formulario sin guardar, el folio queda
// consumido (hueco en la numeración): es lo normal en folios, no se
// devuelve. No reasigna si el campo ya tiene folio (p. ej. al volver
// a la vista con el formulario a medias o con un guardado cargado).
// (270) El Acuse YA NO tiene estas funciones: no lleva folio.
// La Carta conserva su asignación al abrir:
async function cartaAsignarFolio() {
  var el = document.getElementById('fCa-folio');
  if (!el || el.value) return el ? el.value : '';
  var folio = '';
  if (CLOUD_ENABLED && cloudUser && window.Cloud && window.Cloud.asignarFolioCarta) {
    try { folio = await window.Cloud.asignarFolioCarta(); } catch (e) { folio = ''; }
  }
  if (!folio) folio = cartaFolioLocal();
  if (el) el.value = folio;
  return folio;
}
function cartaLimpiarForm() {
  ['fCa-nombre', 'fCa-colaborador', 'fCa-sucursal', 'fCa-puesto', 'fCa-area', 'fCa-jefe', 'fCa-ip', 'fCa-observaciones'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) { el.value = ''; el.classList.remove('campo-falta'); }
  });
  var fEl = document.getElementById('fCa-folio');
  if (fEl) fEl.value = '';
  cartaEditId = null;
  cartaEqFilas = [cartaEqFilaVacia()];
  cartaEqRender();
  cartaPrefillFecha();
  cartaAsignarFolio();
}
function cartaCargarEnForm(c) {
  var d = (c && c.datos) || {};
  function set(id, val) { var el = document.getElementById(id); if (el) el.value = val || ''; }
  set('fCa-fecha', d.fecha || hoyISO());
  set('fCa-folio', c.folio || '');
  if (!c.folio) cartaAsignarFolio();
  set('fCa-nombre', d.nombre);
  set('fCa-colaborador', d.colaborador);
  set('fCa-sucursal', d.sucursal);
  set('fCa-puesto', d.puesto);
  set('fCa-area', d.area);
  set('fCa-jefe', d.jefe);
  set('fCa-ip', d.ip);
  set('fCa-observaciones', d.observaciones);
  cartaEqFilas = (Array.isArray(d.equipos) && d.equipos.length ? d.equipos : [cartaEqFilaVacia()]).map(function (r) {
    return { modelo: r.modelo || '', marca: r.marca || '', serie: r.serie || '', concepto: r.concepto || '' };
  });
  cartaEqRender();
  cartaEditId = c.id;
}
function cartaFind(id) { var f = null; cartas.forEach(function (x) { if (x.id === id) f = x; }); return f; }
var cartaGuardando = false;
async function cartaGuardar() {
  // (270) Guarda en curso: un segundo toque en Guardar mientras el
  // primero sigue en la nube NO crea otro documento (era una de las
  // causas del duplicado en «Cartas guardadas»).
  if (cartaGuardando) return false;
  cartaGuardando = true;
  try {
  var d = cartaLeerForm();
  if (!cartaValidar(d)) { showToast('Faltan datos obligatorios: nombre del colaborador y al menos un equipo con modelo o número de serie.'); return false; }
  // (268) El folio ya viene del formulario (asignado al abrir); si
  // está vacío se asigna ahora como respaldo, nunca al revés.
  var folioEl = document.getElementById('fCa-folio');
  var folio = (folioEl && folioEl.value) || '';
  if (!folio) folio = await cartaAsignarFolio();
  var c = null;
  if (cartaEditId) cartas.forEach(function (x) { if (x.id === cartaEditId) c = x; });
  if (!c) {
    if (CLOUD_ENABLED && cloudUser && window.Cloud && window.Cloud.crearCarta) {
      try {
        var created = await window.Cloud.crearCarta(d, technicianName(), folio);
        c = { id: created.id, folio: created.folio, creadoEn: Date.now(), creadoPor: cloudUser.uid, creadoPorNombre: technicianName(), datos: d };
        // (270) Dedupe, no push: la suscripción puede haber metido ya
        // este mismo id (o el mismo folio con otro id) mientras se
        // esperaba a la nube.
        cartas = dedupeCartas(cartas.concat([c]));
      } catch (e) {
        // (269) La nube falló: la carta queda guardada EN EL TELÉFONO
        // (mismo folio, marcada pendiente de sincronizar) para que
        // nada se pierda; se reintenta solo al abrir la vista o al
        // volver la red, o con el botón «Reintentar» de la tarjeta.
        c = { id: uid(), folio: folio, creadoEn: Date.now(), creadoPor: cloudUser.uid, creadoPorNombre: technicianName(), datos: d, pendienteSync: true };
        cartas = dedupeCartas(cartas.concat([c]));
        saveCartaLocal();
        cartaEditId = c.id;
        renderCartaList();
        showToast(mensajeErrorNube(e, 'la carta'));
        return true;
      }
    } else {
      c = { id: uid(), folio: folio, creadoEn: Date.now(), creadoPor: (cloudUser && cloudUser.uid) || '', creadoPorNombre: technicianName(), datos: d };
      cartas = dedupeCartas(cartas.concat([c]));
    }
  } else {
    c.datos = d;
    if (!c.folio && folio) c.folio = folio;
    if (CLOUD_ENABLED && cloudUser && window.Cloud && window.Cloud.upsertCarta) {
      try { await window.Cloud.upsertCarta(cartaDocNube(c)); c.pendienteSync = false; }
      catch (e) { c.pendienteSync = true; saveCartaLocal(); renderCartaList(); showToast(mensajeErrorNube(e, 'la carta')); cartaEditId = c.id; return true; }
    }
  }
  var fEl = document.getElementById('fCa-folio');
  if (fEl) fEl.value = c.folio || '';
  saveCartaLocal();
  cartaEditId = c.id;
  renderCartaList();
  showToast('Carta guardada con folio ' + (c.folio || '—') + '.');
  return true;
  } finally { cartaGuardando = false; }
}
// (269) Reintento de sincronización de la carta: sube un guardado
// pendiente con upsert y el MISMO id y folio (nunca crear: el folio
// no se duplica). Al lograrlo se quita el marcador pendiente.
async function cartaReintentarSync(id) {
  var c = cartaFind(id);
  if (!c || !c.pendienteSync) return false;
  if (!CLOUD_ENABLED || !cloudUser || !window.Cloud || !window.Cloud.upsertCarta) return false;
  try {
    await window.Cloud.upsertCarta(cartaDocNube(c));
    c.pendienteSync = false;
    saveCartaLocal();
    renderCartaList();
    showToast('Carta con folio ' + (c.folio || '—') + ' sincronizada.');
    return true;
  } catch (e) { showToast(mensajeErrorNube(e, 'la carta')); return false; }
}
// (269) Reintenta SOLO todos los pendientes: al abrir la vista y al
// recuperar conexión (ver el listener 'online'). Sin nube no hace nada.
async function cartaReintentarPendientes() {
  if (!CLOUD_ENABLED || !cloudUser) return;
  var pend = cartas.filter(function (c) { return c.pendienteSync; });
  for (var i = 0; i < pend.length; i++) { await cartaReintentarSync(pend[i].id); }
}
function cartaPuedeBorrar(c) {
  if (!CLOUD_ENABLED || !cloudUser) return true;
  return cloudRole === 'admin' || !c.creadoPor || c.creadoPor === cloudUser.uid;
}
function cartaCardHtml(c) {
  var d = c.datos || {};
  var nEq = (d.equipos || []).length;
  var html = '<div class="card"><b>Carta Responsiva · Folio ' + esc(c.folio || '—') + '</b>' +
    '<div class="sub">' + esc(d.nombre || '—') + (d.sucursal ? ' · ' + esc(d.sucursal) : '') + ' · ' + nEq + (nEq === 1 ? ' equipo' : ' equipos') + '</div>' +
    '<div class="sub">Creada por ' + esc(c.creadoPorNombre || '—') + (c.creadoEn ? ' · ' + fmtDate(c.creadoEn) : '') + '</div>' +
    // (269) Guardado pendiente: se ve en la lista y se puede reintentar.
    (c.pendienteSync ? '<div class="sub">⏳ Pendiente de sincronizar</div>' : '') +
    '<div class="actions"><button class="btn-green" data-carta-open="' + esc(c.id) + '">📝 Abrir</button>' +
    '<button class="btn-dark" data-carta-pdf="' + esc(c.id) + '">📄 PDF</button>' +
    '<button class="btn-dark" data-carta-print="' + esc(c.id) + '">🖨️ Imprimir</button>' +
    '<button class="btn-green" data-carta-wa="' + esc(c.id) + '">📲 PDF por WhatsApp</button>' +
    '<button class="btn-dark" data-carta-mail="' + esc(c.id) + '">✉️ PDF por correo</button>';
  if (c.pendienteSync) html += '<button class="btn-dark" data-carta-retry="' + esc(c.id) + '">🔄 Reintentar</button>';
  if (cartaPuedeBorrar(c)) html += '<button class="btn-danger" data-carta-del="' + esc(c.id) + '">🗑️ Eliminar</button>';
  return html + '</div></div>';
}
function renderCartaList() {
  var box = document.getElementById('cartaList');
  if (!box) return;
  if (!cartas.length) { box.innerHTML = '<div class="empty">Aún no hay cartas guardadas.</div>'; return; }
  var list = dedupeCartas(cartas).sort(function (x, y) { return (y.creadoEn || 0) - (x.creadoEn || 0); });
  box.innerHTML = list.map(cartaCardHtml).join('');
}
function cartaEliminar(id) {
  cartas = cartas.filter(function (x) { return x.id !== id; });
  saveCartaLocal();
  if (CLOUD_ENABLED && cloudUser && window.Cloud && window.Cloud.deleteCarta) {
    window.Cloud.deleteCarta(id).catch(function (e) { console.warn('No se pudo borrar la carta en la nube', e); });
  }
  renderCartaList();
  showToast('Carta eliminada.');
}
function cartaTexto(c) {
  var d = (c && c.datos) || {};
  return 'Carta Responsiva' + (c.folio ? ' folio ' + c.folio : '') + ' — Checklist de Soporte. Colaborador: ' + (d.nombre || '—') + '.';
}
function cartaPdfDesdeForm() {
  var d = cartaLeerForm();
  if (!cartaValidar(d)) { showToast('Faltan datos obligatorios: nombre del colaborador y al menos un equipo con modelo o número de serie.'); return; }
  var c = cartaEditId ? cartaFind(cartaEditId) : null;
  var folioEl = document.getElementById('fCa-folio');
  cartaCompartirPdf({ id: (c && c.id) || 'borrador', folio: (c && c.folio) || (folioEl && folioEl.value) || '', datos: d }, 'pdf');
}
async function cartaCompartirPdf(c, via) {
  var out = cartaPdfBlob(c);
  await compartirPdfDoc(out, cartaTexto(c), via, 'Carta Responsiva' + (c.folio ? ' folio ' + c.folio : '') + ' — Checklist de Soporte');
}
// (270) Imprimir la Carta desde el formulario (con el folio en
// pantalla) o desde su tarjeta guardada.
function cartaImprimir(c) { imprimirPdfDoc(cartaPdfBlob(c)); }
function cartaImprimirDesdeForm() {
  var d = cartaLeerForm();
  if (!cartaValidar(d)) { showToast('Faltan datos obligatorios: nombre del colaborador y al menos un equipo con modelo o número de serie.'); return; }
  var c = cartaEditId ? cartaFind(cartaEditId) : null;
  var folioEl = document.getElementById('fCa-folio');
  cartaImprimir({ id: (c && c.id) || 'borrador', folio: (c && c.folio) || (folioEl && folioEl.value) || '', datos: d });
}
function cartaListClick(e) {
  var t = e.target;
  var q = function (attr) { var el = t.closest('[' + attr + ']'); return el ? el.getAttribute(attr) : null; };
  var id = q('data-carta-open') || q('data-carta-pdf') || q('data-carta-print') || q('data-carta-wa') || q('data-carta-mail') || q('data-carta-retry') || q('data-carta-del');
  if (!id) return;
  var c = cartaFind(id);
  if (!c) return;
  if (t.closest('[data-carta-open]')) { cartaCargarEnForm(c); window.scrollTo(0, 0); return; }
  if (t.closest('[data-carta-pdf]')) { cartaCompartirPdf(c, 'pdf'); return; }
  if (t.closest('[data-carta-print]')) { cartaImprimir(c); return; }
  if (t.closest('[data-carta-wa]')) { cartaCompartirPdf(c, 'wa'); return; }
  if (t.closest('[data-carta-mail]')) { cartaCompartirPdf(c, 'mail'); return; }
  // (269) Reintentar la sincronización de un guardado pendiente.
  if (t.closest('[data-carta-retry]')) { cartaReintentarSync(id); return; }
  if (t.closest('[data-carta-del]')) {
    if (!cartaPuedeBorrar(c)) return;
    showConfirm('¿Eliminar esta carta?').then(function (ok) { if (ok) cartaEliminar(id); });
  }
}
document.getElementById('btnAcuseGuardar').addEventListener('click', function () { acuseGuardar(); });
document.getElementById('btnAcusePdf').addEventListener('click', function () { acusePdfDesdeForm(); });
document.getElementById('btnAcuseImprimir').addEventListener('click', function () { acuseImprimirDesdeForm(); });
document.getElementById('btnAcuseLimpiar').addEventListener('click', function () { acuseLimpiarForm(); });
document.getElementById('btnAcuseVolver').addEventListener('click', function () { showVista('inicio'); });
document.getElementById('acuseList').addEventListener('click', acuseListClick);
document.getElementById('btnCartaEqAdd').addEventListener('click', function () { cartaEqAddRow(); });
document.getElementById('btnCartaGuardar').addEventListener('click', function () { cartaGuardar(); });
document.getElementById('btnCartaPdf').addEventListener('click', function () { cartaPdfDesdeForm(); });
document.getElementById('btnCartaImprimir').addEventListener('click', function () { cartaImprimirDesdeForm(); });
document.getElementById('btnCartaLimpiar').addEventListener('click', function () { cartaLimpiarForm(); });
document.getElementById('btnCartaVolver').addEventListener('click', function () { showVista('inicio'); });
document.getElementById('cartaList').addEventListener('click', cartaListClick);
document.getElementById('cartaEqRows').addEventListener('input', function (e) {
  var t = e.target;
  if (!t || !t.getAttribute) return;
  var ri = Number(t.getAttribute('data-eq-row'));
  var f = t.getAttribute('data-eq-field');
  if (isNaN(ri) || !f || !cartaEqFilas[ri]) return;
  cartaEqFilas[ri][f] = t.value || '';
});
document.getElementById('cartaEqRows').addEventListener('click', function (e) {
  var t = e.target;
  var el = t.closest ? t.closest('[data-eq-del]') : null;
  if (!el) return;
  cartaEqRemoveRow(Number(el.getAttribute('data-eq-del')));
});
// Quitar la marca roja al escribir (patrón 255).
['input', 'change'].forEach(function (ev) {
  document.getElementById('acuseFormBox').addEventListener(ev, function (e) {
    var t = e.target;
    if (!t || !t.classList) return;
    t.classList.remove('campo-falta');
  });
  document.getElementById('cartaFormBox').addEventListener(ev, function (e) {
    var t = e.target;
    if (!t || !t.classList) return;
    t.classList.remove('campo-falta');
  });
});
loadAcuseLocal();
loadCartaLocal();
document.getElementById('btnMantGuardar').addEventListener('click', function () { mantGuardarBorrador(); });
document.getElementById('btnMantCancelar').addEventListener('click', function () { mantCancelarForm(); });
document.getElementById('btnMantFirmaLimpiar').addEventListener('click', function () { mantClearFirmaCanvas(); });
document.getElementById('btnMantWaLink').addEventListener('click', function () { mantEnviarLink(); });
document.getElementById('btnMantPdf').addEventListener('click', function () { var m = mantFind(mantOrderId); if (m) sharePdfMant(m); });
document.getElementById('btnMantActualizar').addEventListener('click', function () { mantActualizarOrden(); });
document.getElementById('btnMantCompartir').addEventListener('click', function () { var m = mantFind(mantOrderId); if (m) shareMantCopy(m); });
document.getElementById('btnMantCancelarOrden').addEventListener('click', function () { mantCancelarOrden(); });
document.getElementById('btnMantEliminarOrden').addEventListener('click', function () { mantEliminarOrden(mantOrderId); });
document.getElementById('btnMantVolver').addEventListener('click', function () { document.getElementById('mantOrderBox').hidden = true; mantOrderId = null; renderMant(); });
document.getElementById('mantList').addEventListener('click', function (e) {
  var t = e.target;
  var q = function (attr) { var el = t.closest('[' + attr + ']'); return el ? el.getAttribute(attr) : null; };
  var id = q('data-mant-edit') || q('data-mant-order') || q('data-mant-cancel-order') || q('data-mant-del') || q('data-mant-del-order');
  if (!id) return;
  var m = mantFind(id);
  if (!m) return;
  if (t.closest('[data-mant-edit]')) { mantOpenForm(m, null); return; }
  if (t.closest('[data-mant-order]')) { mantShowOrder(id); return; }
  if (t.closest('[data-mant-cancel-order]')) {
    showConfirm('¿Cancelar esta orden? Se conserva el registro y el folio ' + (m.folio || '—') + ' no se vuelve a usar.').then(function (ok) {
      if (!ok) return;
      m.estado = 'cancelada';
      mantSave(m);
      if (!document.getElementById('mantOrderBox').hidden) renderMantOrder(m);
      showToast('Orden cancelada. El folio no se reutiliza.');
    });
    return;
  }
  if (t.closest('[data-mant-del-order]')) {
    if (cloudRole !== 'admin') return;
    mantEliminarOrden(id);
    return;
  }
  if (t.closest('[data-mant-del]')) {
    showConfirm('¿Eliminar este borrador de mantenimiento?').then(function (ok) {
      if (!ok) return;
      mantenimientos = mantenimientos.filter(function (x) { return x.id !== id; });
      saveMantLocal();
      cloudDeleteMant(id);
      renderMant();
    });
  }
});
['fM-pol-cambio', 'fM-pol-long', 'fM-pol-intentos', 'fM-pol-bloqueo'].forEach(function (id) {
  var el = document.getElementById(id);
  if (el) el.addEventListener('input', refreshMantPolLine);
});
// Descripción del equipo (251): si sigue vacía, copia el hostname al
// teclearlo; lo escrito a mano nunca se sobrescribe.
(function () {
  var hn = document.getElementById('fM-hostname');
  if (hn) hn.addEventListener('input', function () {
    var de = document.getElementById('fM-descEquipo');
    if (de && !de.value.trim()) de.value = hn.value;
  });
})();
renderMantCheckboxes();
initMantFirmaCanvas();
loadMantLocal();

// (254) Bloqueo de Mantenimientos por usuario: el admin lo pone en
// users/{uid}.mantBloqueado. El bloqueo no desactiva al usuario y nunca
// aplica al admin ni en modo local (sin sesión).
function mantBloqueado() {
  return !!(CLOUD_ENABLED && cloudUser && cloudRole !== 'admin' && cloudUser.mantBloqueado);
}
function refreshMantAccess() {
  var b = mantBloqueado();
  var go = document.getElementById('btnGoMant');
  if (go) go.disabled = b;
  // (269) La pestaña de Mantenimientos ya no existe (barra superior
  // solo Inicio y Equipo): el bloqueo se refleja en la tarjeta de
  // Inicio, que es la única entrada a la sección.
}
// (280) Módulos activables por el admin: las secciones de Inicio
// (287: salieron Técnico IA y Tickets Invgate, entró Inventarios;
// quedan 12 módulos: 298 entró Mochila de proyecto)
// que el admin puede apagar en Usuarios. La config vive en
// config/modulos (mapa id -> true/false; lo que no está en el mapa
// se considera activo, así por defecto TODO está activo). Sin
// conexión se usa el último estado conocido en localStorage. El
// admin ve todos los botones (el apagado, atenuado y marcado
// «Deshabilitado»); al usuario normal el botón le desaparece y la
// guarda de ruta en showVista lo devuelve a Inicio si intenta entrar.
var MODULOS = [
  { id: 'preparar', vista: 'preparar', btn: 'btnGoPreparar', view: 'viewPreparar', nombre: 'Por preparar' },
  { id: 'rec', vista: 'rec', btn: 'btnGoRec', view: 'viewRenta-rec', nombre: 'Recibir renta' },
  { id: 'for', vista: 'for', btn: 'btnGoFor', view: 'viewRenta-for', nombre: 'Entrega Renta' },
  { id: 'mant', vista: 'mant', btn: 'btnGoMant', view: 'viewMant', nombre: 'Mantenimientos Preventivos' },
  { id: 'resp', vista: 'resp', btn: 'btnGoResp', view: 'viewResp', nombre: 'Responsiva' },
  { id: 'alfalab', vista: 'alfalab', btn: 'btnGoAlfalab', view: 'viewAlfalab', nombre: 'Creación de usuarios de Alfalab' },
  { id: 'acuse', vista: 'acuse', btn: 'btnGoAcuse', view: 'viewAcuse', nombre: 'Acuse Sistemas' },
  { id: 'carta', vista: 'carta', btn: 'btnGoCarta', view: 'viewCarta', nombre: 'Carta Responsiva' },
  { id: 'solucionar', vista: 'solucionar', btn: 'btnGoSolucionar', view: 'viewSolucionar', nombre: 'Solucionar problemas' },
  { id: 'inventarios', vista: 'inventarios', btn: 'btnGoInventarios', view: 'viewInventarios', nombre: 'Inventarios' },
  { id: 'mochilas', vista: 'mochilas', btn: 'btnGoMochilas', view: 'viewMochilas', nombre: 'Mochila de proyecto' },
  { id: 'remoto', vista: 'remoto', btn: 'btnGoRemoto', view: 'viewRemoto', nombre: 'Ver pantalla remota' },
];
var VISTA_MODULO = {};
MODULOS.forEach(function (m) { VISTA_MODULO[m.vista] = m.id; });
var MODULOS_CACHE_KEY = 'checklist-modulos-v1';
var modulosConfig = null; // null = aún sin leer: todo activo.
function modulosLeerCache() {
  try {
    var c = localStorage.getItem(MODULOS_CACHE_KEY);
    if (c) { modulosConfig = JSON.parse(c); return true; }
  } catch (e) { /* caché corrupta: se ignora */ }
  return false;
}
modulosLeerCache();
function moduloActivo(id) {
  return !(modulosConfig && modulosConfig[id] === false);
}
function refreshModulosAccess() {
  var isAdmin = cloudRole === 'admin';
  MODULOS.forEach(function (m) {
    var b = document.getElementById(m.btn);
    if (!b) return;
    var activo = moduloActivo(m.id);
    if (isAdmin) {
      b.hidden = false;
      b.classList.toggle('modulo-off', !activo);
    } else {
      b.hidden = !activo;
      b.classList.toggle('modulo-off', false);
    }
  });
}
function renderModulosPanel() {
  var box = document.getElementById('modulosList');
  if (!box) return;
  if (!CLOUD_ENABLED || cloudRole !== 'admin') { box.innerHTML = ''; return; }
  box.innerHTML = MODULOS.map(function (m) {
    var activo = moduloActivo(m.id);
    return '<div class="row" style="align-items:center"><b style="flex:1">' + esc(m.nombre) + '</b>' +
      '<span class="badge ' + (activo ? 'b-listo' : 'b-prep') + '">' + (activo ? 'Activo' : 'Deshabilitado') + '</span> ' +
      '<button class="btn-ghost" data-modulo-toggle="' + m.id + '">' + (activo ? 'Desactivar' : 'Activar') + '</button></div>';
  }).join('');
}
function modulosAplicar(d) {
  modulosConfig = d || {};
  try { localStorage.setItem(MODULOS_CACHE_KEY, JSON.stringify(modulosConfig)); } catch (e) { /* sin almacenamiento */ }
  refreshModulosAccess();
  renderModulosPanel();
  // (280) Si el usuario estaba dentro de un módulo que acaban de
  // apagar, se le saca a Inicio con el aviso (igual que el bloqueo
  // de Mantenimientos en vivo).
  if (cloudRole !== 'admin') {
    for (var i = 0; i < MODULOS.length; i++) {
      var vw = document.getElementById(MODULOS[i].view);
      if (!moduloActivo(MODULOS[i].id) && vw && !vw.hidden) {
        showToast('Este módulo fue desactivado por el administrador.');
        showVista('inicio');
        break;
      }
    }
  }
}
async function loadModulos() {
  if (!modulosConfig) modulosLeerCache();
  refreshModulosAccess();
  renderModulosPanel();
  if (CLOUD_ENABLED && window.Cloud && window.Cloud.getModulos) {
    try { var d = await window.Cloud.getModulos(); if (d) modulosAplicar(d); } catch (e) { /* sin conexión: queda el caché */ }
  }
}
// Menu de secciones (251): 'inicio' es el selector que se muestra al
// abrir la app, cada vez, sin recordar la última sección.
// (269) La barra superior solo tiene Inicio y Equipo: las demás vistas
// se abren desde las tarjetas grandes de Inicio (o con «Volver a
// Inicio»); Usuarios desde el botón de la barra de sesión (admin).
function showVista(v) {
  if (v === 'usuarios' && cloudRole !== 'admin') v = 'inicio';
  if (v === 'mant' && mantBloqueado()) { showToast('El acceso a Mantenimientos está bloqueado por el administrador.'); v = 'inicio'; }
  // (280) Módulo desactivado por el admin: el usuario normal vuelve
  // a Inicio con aviso; el admin sí puede entrar (lo ve atenuado
  // en Inicio). Las entradas directas (pase Responsiva -> Carta,
  // sugerencia del chat a remoto) pasan por aquí, así que quedan
  // cubiertas.
  if (VISTA_MODULO[v] && cloudRole !== 'admin' && !moduloActivo(VISTA_MODULO[v])) { showToast('Este módulo está desactivado por el administrador.'); v = 'inicio'; }
  if (v === 'inicio') refreshModulosAccess();
  document.getElementById('viewInicio').hidden = v !== 'inicio';
  document.getElementById('viewPreparar').hidden = v !== 'preparar';
  document.getElementById('viewRenta-rec').hidden = v !== 'rec';
  document.getElementById('viewRenta-for').hidden = v !== 'for';
  document.getElementById('viewMant').hidden = v !== 'mant';
  document.getElementById('viewResp').hidden = v !== 'resp';
  document.getElementById('viewAlfalab').hidden = v !== 'alfalab';
  document.getElementById('viewAcuse').hidden = v !== 'acuse';
  document.getElementById('viewCarta').hidden = v !== 'carta';
  document.getElementById('viewSolucionar').hidden = v !== 'solucionar';
  document.getElementById('viewInventarios').hidden = v !== 'inventarios';
  document.getElementById('viewMochilas').hidden = v !== 'mochilas';
  document.getElementById('viewRemoto').hidden = v !== 'remoto';
  document.getElementById('viewUsuarios').hidden = v !== 'usuarios';
  document.getElementById('viewEquipo').hidden = v !== 'equipo';
  document.getElementById('viewCuenta').hidden = true;
  document.getElementById('viewBio').hidden = true;
  if (v === 'usuarios') renderUsuarios();
  if (v === 'equipo') { renderEquipo(); refreshTeamUsers(); }
  if (v === 'preparar') prefillTecnico();
  if (v === 'mant') { prefillMantTecnico(); renderMant(); }
  if (v === 'resp') { respCargarWa(); respCargarBorrador(); respActualizarBtnCarta(); respSuscribir(); renderRespList(); }
  if (v === 'alfalab') { alfCargarWa(); alfCargarBorrador(); alfSuscribir(); renderAlfList(); }
  if (v === 'acuse') { acusePrefillFecha(); renderAcuseList(); acuseSuscribir(); acuseReintentarPendientes(); }
  if (v === 'carta') { cartaPrefillFecha(); cartaAsignarFolio(); cartaEqRender(); renderCartaList(); cartaSuscribir(); cartaReintentarPendientes(); }
  if (v === 'solucionar') solAbrir();
  if (v === 'inventarios') invAbrir();
  if (v === 'mochilas') mochilaAbrir();
  if (v === 'remoto') remotoAbrir();
  document.querySelectorAll('#tabs .tab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); });
  window.scrollTo(0, 0);
}
document.getElementById('tabs').addEventListener('click', function (e) {
  var b = e.target.closest('[data-v]');
  if (b) showVista(b.getAttribute('data-v'));
});
// (269) Usuarios (solo admin) se abre desde la barra de sesión, no
// desde una pestaña.
document.getElementById('btnUsuarios').addEventListener('click', function () { showVista('usuarios'); });
// Recibir renta: formulario y lista.
document.getElementById('fR-rec-tipo').addEventListener('change', function () { updateRentaForm('rec'); });
document.getElementById('btnR-rec-add').addEventListener('click', function () { saveRenta('rec'); });
document.getElementById('btnWaRec').addEventListener('click', function () { shareRentaFile('rec', 'wa'); });
document.getElementById('btnMailRec').addEventListener('click', function () { shareRentaFile('rec', 'mail'); });
document.getElementById('btnAbrirRec').addEventListener('click', function () { openXlsxRenta('rec'); });
document.getElementById('list-rec').addEventListener('click', function (e) {
  var t = e.target;
  var q = function (attr) { var el = t.closest('[' + attr + ']'); return el ? el.getAttribute(attr) : null; };
  var id = q('data-renta-next') || q('data-renta-del') || q('data-ai-danos');
  if (!id) return;
  var rec = state.renta.find(function (r) { return r.id === id; });
  if (!rec) return;
  if (t.hasAttribute('data-ai-danos')) {
    if (aiBusy) return;
    if (!aiKey) { showToast(aiErrorText({ message: 'no-key' })); return; }
    if (!rec.fotoDanos) { showToast('Este equipo no tiene foto para revisar.'); return; }
    aiBusy = true;
    aiAnswers['renta-' + rec.id] = 'Revisando la foto...';
    render();
    askAI(danosPrompt(rec), rec.fotoDanos).then(function (txt) { rec.danosIA = txt || 'La IA no devolvió respuesta.'; delete aiAnswers['renta-' + rec.id]; cloudUpsert(rec); save(); render(); }).catch(function (e) { aiAnswers['renta-' + rec.id] = aiErrorText(e); render(); }).then(function () { aiBusy = false; });
    return;
  }
  if (t.hasAttribute('data-renta-next')) { rec.estado = rentaNext('rec', rec.estado); cloudUpsert(rec); save(); render(); return; }
  // Confirmación inline (251): solo con Sí se elimina el equipo de renta.
  if (t.hasAttribute('data-renta-del')) {
    showConfirm('¿Eliminar este equipo de renta?').then(function (ok) {
      if (!ok) return;
      state.renta = state.renta.filter(function (r) { return r.id !== id; });
      cloudDelete(id);
      save(); render();
    });
  }
});
updateRentaForm('rec');
// Entrega Renta: los equipos llegan desde Recibir renta; aquí se revisan y se entregan.
document.getElementById('btnWaFor').addEventListener('click', function () { shareRentaFile('for', 'wa'); });
document.getElementById('btnMailFor').addEventListener('click', function () { shareRentaFile('for', 'mail'); });
document.getElementById('btnAbrirFor').addEventListener('click', function () { openXlsxRenta('for'); });
document.getElementById('list-for').addEventListener('click', function (e) {
  var t = e.target;
  var nav = t.closest('[data-entrega-nav]');
  if (nav) {
    var cola = entregaCola();
    var idx = cola.findIndex(function (r) { return r.id === state.entregaActual; });
    if (idx === -1) idx = 0;
    var sig = nav.getAttribute('data-entrega-nav') === 'prev' ? idx - 1 : idx + 1;
    if (sig >= 0 && sig < cola.length) { state.entregaActual = cola[sig].id; save(); render(); }
    return;
  }
  if (t.closest('[data-renta-sel-all]')) { rentaSelTodosFor(true); return; }
  if (t.closest('[data-renta-sel-none]')) { rentaSelTodosFor(false); return; }
  var q = function (attr) { var el = t.closest('[' + attr + ']'); return el ? el.getAttribute(attr) : null; };
  var accEl = t.closest('[data-entrega-acc]');
  var id = q('data-renta-deliver') || q('data-renta-reopen') || q('data-renta-del') || (accEl ? accEl.getAttribute('data-id') : null);
  if (!id) return;
  var rec = state.renta.find(function (r) { return r.id === id; });
  if (!rec) return;
  if (accEl) {
    var k = accEl.getAttribute('data-entrega-acc');
    rec.entregados = rec.entregados || {};
    rec.entregados[k] = !rec.entregados[k];
    cloudUpsert(rec);
    save(); render(); return;
  }
  if (t.hasAttribute('data-renta-deliver')) {
    rec.estado = 'entregado';
    rec.entregadoPor = technicianName();
    rec.entregadoAt = Date.now();
    var cola2 = entregaCola();
    var i = cola2.findIndex(function (r) { return r.id === rec.id; });
    var siguiente = null;
    var j;
    for (j = i + 1; j < cola2.length; j++) { if (cola2[j].estado !== 'entregado') { siguiente = cola2[j].id; break; } }
    if (!siguiente) { for (j = 0; j < cola2.length; j++) { if (cola2[j].estado !== 'entregado') { siguiente = cola2[j].id; break; } } }
    state.entregaActual = siguiente || rec.id;
    cloudUpsert(rec);
    save(); render(); return;
  }
  if (t.hasAttribute('data-renta-reopen')) { rec.estado = 'revisado'; rec.entregadoPor = ''; rec.entregadoAt = null; cloudUpsert(rec); save(); render(); return; }
  // Confirmación inline (251): solo con Sí se elimina el equipo de renta.
  if (t.hasAttribute('data-renta-del')) {
    showConfirm('¿Eliminar este equipo de renta?').then(function (ok) {
      if (!ok) return;
      state.renta = state.renta.filter(function (r) { return r.id !== id; });
      if (state.entregaActual === id) state.entregaActual = null;
      cloudDelete(id);
      save(); render();
    });
  }
});
document.getElementById('list-for').addEventListener('change', function (e) {
  var t = e.target;
  var cb = t.closest ? t.closest('[data-renta-sel]') : null;
  if (!cb) return;
  var id = cb.getAttribute('data-renta-sel');
  if (!id) return;
  if (cb.checked) rentaSelFor[id] = true; else delete rentaSelFor[id];
  rentaActualizarSelInfo();
});

// Acceso con huella (biométricos del teléfono + credencial guardada segura).
var BIO_SERVER = 'checklist-soporte';
var bioAvailable = false;
async function bioCheck() {
  try {
    var P = window.Capacitor && window.Capacitor.Plugins;
    if (!P || !P.NativeBiometric) return false;
    var r = await P.NativeBiometric.isAvailable();
    return !!(r && r.isAvailable);
  } catch (e) { return false; }
}
async function bioHasStored() {
  try {
    var P = window.Capacitor && window.Capacitor.Plugins;
    if (!P || !P.NativeBiometric) return false;
    await P.NativeBiometric.getCredentials({ server: BIO_SERVER });
    return true;
  } catch (e) { return false; }
}
async function refreshBioButton() {
  var btn = document.getElementById('btnBiometric');
  if (!btn) return;
  // Escritorio (251): sin huella en el .exe, aunque haya credencial guardada.
  if (window.Desktop) {
    btn.hidden = true;
    var disD = document.getElementById('btnBioDisable');
    var enaD = document.getElementById('btnBioEnable');
    if (disD) disD.hidden = true;
    if (enaD) enaD.hidden = true;
    return;
  }
  bioAvailable = await bioCheck();
  var stored = bioAvailable ? await bioHasStored() : false;
  btn.hidden = !stored;
  var dis = document.getElementById('btnBioDisable');
  var ena = document.getElementById('btnBioEnable');
  if (dis) dis.hidden = !stored;
  if (ena) ena.hidden = !!stored;
}
async function offerBiometrics(authEmail) {
  try {
    if (window.Desktop) return;
    if (localStorage.getItem('checklist-bio-declined') === '1') return;
    if (!await bioCheck()) return;
    if (await bioHasStored()) return;
    if (!sessionPassword) return;
    // Confirmación inline (251): offerBiometrics ya es async, así que
    // se espera al modal; solo con Sí se activa la huella.
    if (!await showConfirm('¿Activar el acceso con huella en este teléfono para entrar sin escribir tu contraseña?')) {
      localStorage.setItem('checklist-bio-declined', '1');
      return;
    }
    var P = window.Capacitor.Plugins;
    await P.NativeBiometric.verifyIdentity({ reason: 'Activa el acceso con huella para Checklist de Soporte.', title: 'Checklist de Soporte', subtitle: 'Acceso con huella', negativeButtonText: 'Cancelar' });
    await P.NativeBiometric.setCredentials({ username: authEmail, password: sessionPassword, server: BIO_SERVER });
    localStorage.removeItem('checklist-bio-declined');
    refreshBioButton();
  } catch (e) { /* cancelado o no disponible: no pasa nada */ }
}

// Login y usuarios (nube).
document.getElementById('loginForm').addEventListener('submit', async function (e) {
  e.preventDefault();
  var id = document.getElementById('loginEmail').value.trim();
  var pass = document.getElementById('loginPass').value;
  var err = document.getElementById('loginError');
  var remember = window.Desktop ? false : document.getElementById('loginRemember').checked;
  err.textContent = '';
  if (!id || !pass) { err.textContent = 'Escribe tu usuario y contraseña.'; return; }
  if (id.indexOf('@') === -1 && !/^[a-z0-9._-]+$/i.test(id)) { err.textContent = 'El usuario solo puede tener letras, números, puntos, guiones y guion bajo, sin espacios.'; return; }
  err.textContent = 'Entrando…';
  var lockUid = null, lockRol = null, lockEmail = id;
  try {
    var email = id;
    if (id.indexOf('@') === -1) {
      var m = await window.Cloud.resolveUsername(id.toLowerCase());
      if (m) { email = m.email; lockUid = m.uid; lockRol = m.rol; }
      else email = id.toLowerCase() + '@checklist.local';
    } else {
      var m2 = window.Cloud.resolveEmail ? await window.Cloud.resolveEmail(id.toLowerCase()) : null;
      if (m2) { email = m2.email; lockUid = m2.uid; lockRol = m2.rol; }
    }
    lockEmail = email;
    // Bloqueo por intentos: solo a los usuarios; al admin nunca se le bloquea.
    if (lockUid && lockRol !== 'admin' && window.Cloud.getLoginLock) {
      var lock = await window.Cloud.getLoginLock(lockUid);
      if (lock && lock.locked) { err.textContent = 'Tu cuenta está bloqueada por demasiados intentos fallidos. Pide al administrador que la desbloquee.'; return; }
    }
    await window.Cloud.setPersistenceMode(remember);
    var cred = await window.Cloud.signIn(email, pass);
    if (lockUid && lockRol !== 'admin' && window.Cloud.resetLoginLock) window.Cloud.resetLoginLock(lockUid).catch(function () {});
    if (remember) localStorage.setItem('checklist-login-id', id);
    else localStorage.removeItem('checklist-login-id');
    localStorage.setItem('checklist-remember', remember ? '1' : '0');
    sessionPassword = pass;
    // Verificar explícitamente: si la sesión ya estaba iniciada con el
    // mismo usuario, el listener de auth no vuelve a dispararse.
    onAuthChanged(cred.user);
    offerBiometrics(email);
  } catch (er) {
    if (lockUid && lockRol !== 'admin' && er && (er.code === 'auth/invalid-credential' || er.code === 'auth/user-not-found' || er.code === 'auth/wrong-password') && window.Cloud.recordLoginFailure) {
      try {
        var r = await window.Cloud.recordLoginFailure(lockUid, lockEmail);
        err.textContent = r.locked ? 'Cuenta bloqueada por 10 intentos fallidos. Pide al administrador que la desbloquee.' : 'Usuario o contraseña incorrectos. Te quedan ' + Math.max(0, 10 - r.count) + ' intentos.';
      } catch (e2) {
        err.textContent = 'Usuario o contraseña incorrectos.';
      }
    } else {
      err.textContent = (er && er.code === 'auth/invalid-credential') ? 'Usuario o contraseña incorrectos.' : 'No se pudo entrar. Revisa tu conexión.' + (er && er.code ? ' (' + er.code + ')' : '');
    }
  }
});
document.getElementById('btnBiometric').addEventListener('click', async function () {
  var err = document.getElementById('loginError');
  err.textContent = '';
  err.style.color = '';
  try {
    var P = window.Capacitor.Plugins;
    await P.NativeBiometric.verifyIdentity({ reason: 'Entra a Checklist de Soporte con tu huella.', title: 'Checklist de Soporte', subtitle: 'Acceso con huella', negativeButtonText: 'Usar contraseña' });
    var stored = await P.NativeBiometric.getCredentials({ server: BIO_SERVER });
    err.textContent = 'Entrando…';
    var cred = await window.Cloud.signIn(stored.username, stored.password);
    sessionPassword = stored.password;
    onAuthChanged(cred.user);
  } catch (e) {
    if (e && (e.code === 'auth/invalid-credential' || e.code === 'auth/user-not-found' || e.code === 'auth/wrong-password')) {
      try { await window.Capacitor.Plugins.NativeBiometric.deleteCredentials({ server: BIO_SERVER }); } catch (e2) {}
      refreshBioButton();
      err.textContent = 'Tu contraseña cambió. Entra con tu contraseña.';
    } else if (e && (e.code === 16 || (e.message && /cancel/i.test(String(e.message))))) {
      err.textContent = '';
    } else {
      err.textContent = 'No se pudo entrar con huella. Usa tu contraseña.';
    }
  }
});
document.getElementById('btnForgot').addEventListener('click', async function () {
  var id = document.getElementById('loginEmail').value.trim();
  var err = document.getElementById('loginError');
  err.textContent = '';
  err.style.color = '';
  if (!id) { err.textContent = 'Escribe primero tu usuario o correo.'; return; }
  err.textContent = 'Buscando tu cuenta…';
  try {
    var realEmail = null;
    if (id.indexOf('@') === -1) {
      var m = await window.Cloud.resolveUsername(id.toLowerCase());
      if (!m) { err.textContent = 'No encontramos ese usuario.'; return; }
      realEmail = m.emailReal || m.email;
    } else {
      var m2 = window.Cloud.resolveEmail ? await window.Cloud.resolveEmail(id.toLowerCase()) : null;
      realEmail = m2 ? (m2.emailReal || m2.email) : id;
    }
    if (!realEmail || String(realEmail).toLowerCase().endsWith('@checklist.local')) {
      err.textContent = 'Tu cuenta no tiene un correo registrado. Pídele al administrador que te cambie la contraseña desde la app.';
      return;
    }
    await window.Cloud.sendPasswordReset(realEmail);
    err.style.color = '#2e7d6b';
    err.textContent = 'Te enviamos un correo a ' + realEmail + ' con el enlace para crear una contraseña nueva.';
  } catch (e) {
    err.textContent = (e && e.code === 'auth/user-not-found') ? 'No encontramos una cuenta con ese correo.' : 'No se pudo enviar el correo. Revisa tu conexión.';
  }
});
document.getElementById('bootstrapForm').addEventListener('submit', function (e) {
  e.preventDefault();
  var nombre = document.getElementById('bootNombre').value.trim();
  var email = document.getElementById('bootEmail').value.trim();
  var pass = document.getElementById('bootPass').value;
  var err = document.getElementById('loginError');
  err.textContent = '';
  if (!nombre || !email || pass.length < 6) { err.textContent = 'Escribe nombre, correo y una contraseña de al menos 6 caracteres.'; return; }
  window.Cloud.bootstrapAdmin({ nombre: nombre, email: email, password: pass }).then(function (user) {
    onAuthChanged(user);
  }).catch(function (er) {
    err.textContent = (er && er.code === 'auth/email-already-in-use') ? 'Ese correo ya está registrado. Entra con ese correo y contraseña en el formulario de arriba.' : 'No se pudo crear el administrador.' + (er && er.code ? ' (' + er.code + ')' : '');
  });
});
document.getElementById('btnReintentarLogin').addEventListener('click', function () {
  var u = (window.Cloud && window.Cloud.currentUser && window.Cloud.currentUser()) || cloudUser;
  document.getElementById('btnReintentarLogin').hidden = true;
  document.getElementById('loginError').textContent = 'Reintentando…';
  if (u) onAuthChanged(u);
});
document.getElementById('btnPassOpen').addEventListener('click', function () {
  document.getElementById('viewCuenta').hidden = false;
  document.getElementById('viewBio').hidden = false;
  refreshBioButton();
  document.getElementById('viewCuenta').scrollIntoView();
});
document.getElementById('btnPassCancel').addEventListener('click', function () {
  document.getElementById('viewCuenta').hidden = true;
  document.getElementById('viewBio').hidden = true;
  ['fPassActual', 'fPassNueva', 'fPassNueva2'].forEach(function (id) { document.getElementById(id).value = ''; });
});
document.getElementById('btnBioEnable').addEventListener('click', async function () {
  try {
    var P = window.Capacitor.Plugins;
    if (!P || !P.NativeBiometric) { showToast('Este teléfono no tiene acceso biométrico.'); return; }
    if (!sessionPassword || !cloudUser) { showToast('Entra con tu contraseña primero y vuelve a intentarlo.'); return; }
    var av = await P.NativeBiometric.isAvailable();
    if (!av.isAvailable) { showToast('Este teléfono no tiene huella o rostro configurado.'); return; }
    await P.NativeBiometric.verifyIdentity({ reason: 'Activa el acceso con huella para Checklist de Soporte.', title: 'Checklist de Soporte', subtitle: 'Acceso con huella', negativeButtonText: 'Cancelar' });
    await P.NativeBiometric.setCredentials({ username: cloudUser.email, password: sessionPassword, server: BIO_SERVER });
    localStorage.removeItem('checklist-bio-declined');
    showToast('Acceso con huella activado en este teléfono.');
    refreshBioButton();
  } catch (e) { showToast('No se pudo activar el acceso con huella.'); }
});
document.getElementById('btnBioDisable').addEventListener('click', async function () {
  try { var P = window.Capacitor.Plugins; if (P && P.NativeBiometric) await P.NativeBiometric.deleteCredentials({ server: BIO_SERVER }); } catch (e) {}
  localStorage.setItem('checklist-bio-declined', '1');
  showToast('Acceso con huella desactivado en este teléfono.');
  refreshBioButton();
});
document.getElementById('btnPassSave').addEventListener('click', function () {
  var actual = document.getElementById('fPassActual').value;
  var nueva = document.getElementById('fPassNueva').value;
  var nueva2 = document.getElementById('fPassNueva2').value;
  if (nueva.length < 6) { showToast('La nueva contraseña debe tener al menos 6 caracteres.'); return; }
  if (nueva !== nueva2) { showToast('La nueva contraseña no coincide.'); return; }
  window.Cloud.changeOwnPassword(actual, nueva).then(async function () {
    sessionPassword = nueva;
    try {
      var P = window.Capacitor.Plugins;
      if (P && P.NativeBiometric && await bioHasStored()) await P.NativeBiometric.setCredentials({ username: cloudUser.email, password: nueva, server: BIO_SERVER });
    } catch (e) {}
    showToast('Contraseña cambiada.');
    document.getElementById('btnPassCancel').click();
  }).catch(function (er) {
    showToast((er && (er.code === 'auth/invalid-credential' || er.code === 'auth/wrong-password')) ? 'La contraseña actual no es correcta.' : 'No se pudo cambiar la contraseña. Revisa tu conexión.');
  });
});
document.getElementById('btnLogout').addEventListener('click', function () {
  stopEquipo();
  invDesuscribir();
  if (cloudUnsub) { cloudUnsub(); cloudUnsub = null; }
  if (cloudDetectadosUnsub) { cloudDetectadosUnsub(); cloudDetectadosUnsub = null; }
  if (cloudMantUnsub) { cloudMantUnsub(); cloudMantUnsub = null; }
  if (cloudModulosUnsub) { cloudModulosUnsub(); cloudModulosUnsub = null; }
  if (cloudUserUnsub) { cloudUserUnsub(); cloudUserUnsub = null; }
  mantenimientos = [];
  cloudUser = null; cloudRole = null; sessionPassword = null;
  showVista('inicio');
  if (window.Cloud) window.Cloud.signOut();
});
document.getElementById('btnAiGuardar').addEventListener('click', function () {
  var k = document.getElementById('fAiKey').value.trim();
  if (!k) { showToast('Pega primero tu clave de Google AI Studio.'); return; }
  window.Cloud.setAiKey(k).then(function () { aiKey = k; document.getElementById('fAiKey').value = ''; refreshAiStatus(); }).catch(function () { showToast('No se pudo guardar la clave. Revisa tu conexión.'); });
});
document.getElementById('btnAiQuitar').addEventListener('click', function () {
  // Confirmación inline (251): solo con Sí se quita la clave de la IA.
  showConfirm('¿Quitar la clave de la IA? La IA dejará de funcionar en todos los teléfonos.').then(function (ok) {
    if (!ok) return;
    window.Cloud.setAiKey('').then(function () { aiKey = ''; refreshAiStatus(); }).catch(function () { showToast('No se pudo quitar la clave. Revisa tu conexión.'); });
  });
});
document.getElementById('btnAiGuardarDs').addEventListener('click', function () {
  var k = document.getElementById('fAiKeyDs').value.trim();
  if (!k) { showToast('Pega primero tu clave de DeepSeek.'); return; }
  window.Cloud.setDeepseekKey(k).then(function () { aiKeyDs = k; document.getElementById('fAiKeyDs').value = ''; refreshAiStatus(); }).catch(function () { showToast('No se pudo guardar la clave. Revisa tu conexión.'); });
});
document.getElementById('btnAiQuitarDs').addEventListener('click', function () {
  // Confirmación inline (251): solo con Sí se quita la clave de DeepSeek.
  showConfirm('¿Quitar la clave de DeepSeek? Si Gemini falla, la IA dejará de tener respaldo.').then(function (ok) {
    if (!ok) return;
    window.Cloud.setDeepseekKey('').then(function () { aiKeyDs = ''; refreshAiStatus(); }).catch(function () { showToast('No se pudo quitar la clave. Revisa tu conexión.'); });
  });
});
// Ollama en un servidor: probar conexión lista los modelos
// instalados (GET /api/tags) para elegir uno; guardar deja la elección
// compartida en Firestore config/ai (solo el admin ve este panel y las
// reglas solo dejan escribir al admin).
document.getElementById('btnOllamaProbar').addEventListener('click', function () {
  var url = normalizeOllamaUrl(document.getElementById('fOllamaUrl').value);
  var status = document.getElementById('ollamaStatus');
  if (!url) { showToast('Escribe primero la dirección del servidor, ej. http://192.168.1.50:11434'); return; }
  document.getElementById('fOllamaUrl').value = url;
  if (status) status.textContent = 'Probando conexión con ' + url + '…';
  ollamaListModels(url).then(function (models) {
    var sel = document.getElementById('fOllamaModelSel');
    if (sel) {
      sel.innerHTML = models.length
        ? models.map(function (n) { return '<option value="' + esc(n) + '">' + esc(n) + '</option>'; }).join('')
        : '<option value="">Sin modelos instalados</option>';
      if (models.length && models.indexOf(document.getElementById('fOllamaModel').value.trim()) === -1) {
        document.getElementById('fOllamaModel').value = models[0];
        sel.value = models[0];
      }
    }
    if (status) status.textContent = models.length
      ? 'Conexión ✓ — el servidor respondió. Modelos instalados: ' + models.join(', ') + '. Elige uno y pulsa Guardar.'
      : 'Conexión ✓ — el servidor respondió, pero no tiene modelos. Descarga uno en el servidor: ollama pull llama3.2';
  }).catch(function (e) {
    if (status) status.textContent = 'No se pudo conectar con ' + url + '. Revisa que Ollama esté encendido en el servidor, escuchando en la red (OLLAMA_HOST=0.0.0.0:11434), con el puerto 11434 abierto solo en la red local y que este equipo esté en la misma red o en Tailscale.';
  });
});
document.getElementById('fOllamaModelSel').addEventListener('change', function () {
  if (this.value) document.getElementById('fOllamaModel').value = this.value;
});
document.getElementById('btnOllamaGuardar').addEventListener('click', function () {
  var provider = document.getElementById('fAiProvider').value === 'ollama' ? 'ollama' : 'nube';
  var url = normalizeOllamaUrl(document.getElementById('fOllamaUrl').value);
  var model = document.getElementById('fOllamaModel').value.trim();
  if (provider === 'ollama' && (!url || !model)) { showToast('Para usar Ollama escribe la dirección del servidor y el modelo (prueba la conexión primero).'); return; }
  if (!window.Cloud || !window.Cloud.setAiProviderConfig) { showToast('Sin conexión a la nube.'); return; }
  window.Cloud.setAiProviderConfig({ provider: provider, ollamaUrl: url, ollamaModel: model }).then(function () {
    aiProvider = provider; ollamaUrl = url; ollamaModel = model;
    refreshAiStatus();
    showToast(provider === 'ollama' ? 'Guardado ✓ — la IA ahora pregunta al servidor Ollama en todos los equipos.' : 'Guardado ✓ — la IA vuelve a Gemini/DeepSeek en todos los equipos.');
  }).catch(function () { showToast('No se pudo guardar. Revisa tu conexión.'); });
});
// (279) Módulos: interruptor por módulo (solo admin; el panel solo
// se renderiza para el admin en renderModulosPanel).
document.getElementById('modulosList').addEventListener('click', function (e) {
  var b = e.target.closest('[data-modulo-toggle]');
  if (!b) return;
  var id = b.getAttribute('data-modulo-toggle');
  var nuevo = !moduloActivo(id);
  if (!window.Cloud || !window.Cloud.setModulo) { showToast('Sin conexión a la nube.'); return; }
  window.Cloud.setModulo(id, nuevo).then(function () {
    var patch = {};
    patch[id] = nuevo;
    modulosAplicar(Object.assign({}, modulosConfig || {}, patch));
    showToast(nuevo ? 'Módulo activado: ya se ve para los usuarios.' : 'Módulo desactivado: ya no se ve para los usuarios.');
  }).catch(function () { showToast('No se pudo cambiar el módulo. Revisa tu conexión.'); });
});
document.getElementById('btnUserAdd').addEventListener('click', function () {
  var nombre = document.getElementById('newUserNombre').value.trim();
  var usuario = document.getElementById('newUserUsuario').value.trim().toLowerCase();
  var email = document.getElementById('newUserEmail').value.trim();
  var pass = document.getElementById('newUserPass').value;
  var rol = document.getElementById('newUserRol').value;
  if (!nombre || !usuario || pass.length < 6) { showToast('Escribe nombre, usuario y una contraseña de al menos 6 caracteres.'); return; }
  if (!/^[a-z0-9._-]+$/.test(usuario)) { showToast('El usuario solo puede tener letras, números, puntos, guiones y guion bajo, sin espacios.'); return; }
  if (email && email.indexOf('@') === -1) { showToast('El correo no es válido.'); return; }
  var authEmail = email || (usuario + '@checklist.local');
  window.Cloud.createUserByAdmin({ email: authEmail, password: pass, nombre: nombre, usuario: usuario, rol: rol }).then(function () {
    document.getElementById('newUserNombre').value = '';
    document.getElementById('newUserUsuario').value = '';
    document.getElementById('newUserEmail').value = '';
    document.getElementById('newUserPass').value = '';
    renderUsuarios();
  }).catch(function (er) {
    showToast((er && er.code === 'auth/email-already-in-use') ? 'Ese usuario o correo ya está registrado.' : 'No se pudo crear el usuario.');
  });
});
document.getElementById('userList').addEventListener('click', function (e) {
  var t = e.target;
  var tog = t.closest('[data-user-toggle]');
  var rol = t.closest('[data-user-role]');
  var del = t.closest('[data-user-del]');
  var unl = t.closest('[data-user-unlock]');
  var pas = t.closest('[data-user-pass]');
  var edt = t.closest('[data-user-edit]');
  var blk = t.closest('[data-user-mantblock]');
  if (!tog && !rol && !del && !unl && !pas && !edt && !blk) return;
  var uid = (tog || rol || del || unl || pas || edt || blk).getAttribute(tog ? 'data-user-toggle' : rol ? 'data-user-role' : del ? 'data-user-del' : unl ? 'data-user-unlock' : pas ? 'data-user-pass' : edt ? 'data-user-edit' : 'data-user-mantblock');
  var u = lastUsers.find(function (x) { return x.uid === uid; });
  if (!u) return;
  if (edt) {
    window._editUserUid = uid;
    window._editUserOld = u.usuario || '';
    document.getElementById('fEuNombre').value = u.nombre || '';
    document.getElementById('fEuUsuario').value = u.usuario || '';
    document.getElementById('fEuCorreo').value = u.email || '';
    document.getElementById('userEditBox').hidden = false;
    return;
  }
  if (uid === cloudUser.uid) { showToast('No puedes cambiar tu propio usuario desde aquí.'); return; }
  if (blk) {
    // (254) Bloqueo de Mantenimientos: no desactiva al usuario, solo le
    // cierra Mantenimientos; un admin nunca se bloquea (ni a sí mismo).
    if (u.rol === 'admin') { showToast('No se puede bloquear a un administrador.'); return; }
    window.Cloud.setMantBloqueado(uid, !u.mantBloqueado).then(renderUsuarios).catch(function () { showToast('No se pudo cambiar el acceso a Mantenimientos.'); });
    return;
  }
  if (unl) {
    window.Cloud.unlockUser(uid).then(renderUsuarios).catch(function () { showToast('No se pudo desbloquear la cuenta.'); });
    return;
  }
  if (pas) {
    // Contraseña nueva con modal inline (251): el prompt nativo es otro
    // diálogo nativo y se elimina junto con los demás; Cancelar devuelve
    // null igual que antes y la contraseña corta avisa con toast.
    showPrompt('Nueva contraseña para ' + (u.nombre || u.email) + ' (mínimo 6 caracteres):').then(function (np) {
      if (np === null) return;
      if (np.length < 6) { showToast('La contraseña debe tener al menos 6 caracteres.'); return; }
      window.Cloud.adminResetPassword({ uid: uid, usuario: u.usuario || '', email: u.email, nombre: u.nombre || '', rol: u.rol || 'usuario', newPassword: np }).then(function () { showToast('Contraseña cambiada para ' + (u.nombre || u.email) + '.'); renderUsuarios(); }).catch(function () { showToast('No se pudo cambiar la contraseña.'); });
    });
    return;
  }
  if (del) {
    // Confirmación inline (251): solo con Sí se elimina el usuario.
    showConfirm('¿Eliminar a ' + (u.nombre || u.email) + '? Ya no podrá entrar a la app.').then(function (ok) {
      if (!ok) return;
      window.Cloud.deleteUserByAdmin(uid, u.usuario || '').then(renderUsuarios).catch(function () { showToast('No se pudo eliminar el usuario.'); });
    });
    return;
  }
  if (tog) {
    window.Cloud.setUserActive(uid, u.activo === false).then(renderUsuarios);
  } else {
    window.Cloud.setUserRole(uid, u.rol === 'admin' ? 'usuario' : 'admin').then(renderUsuarios);
  }
});
document.getElementById('btnEuCancelar').addEventListener('click', function () {
  document.getElementById('userEditBox').hidden = true;
  window._editUserUid = null;
});
document.getElementById('btnEuGuardar').addEventListener('click', function () {
  var uid = window._editUserUid;
  if (!uid) return;
  var nombre = document.getElementById('fEuNombre').value.trim();
  var usuario = document.getElementById('fEuUsuario').value.trim().toLowerCase();
  var email = document.getElementById('fEuCorreo').value.trim();
  if (!nombre || !usuario) { showToast('Escribe el nombre y el usuario.'); return; }
  if (!/^[a-z0-9._-]+$/.test(usuario)) { showToast('El usuario solo puede tener letras, números, puntos, guiones y guion bajo, sin espacios.'); return; }
  if (email && email.indexOf('@') === -1) { showToast('El correo no es válido.'); return; }
  window.Cloud.adminUpdateUser(uid, window._editUserOld || '', { nombre: nombre, usuario: usuario, email: email }).then(function () {
    document.getElementById('userEditBox').hidden = true;
    window._editUserUid = null;
    renderUsuarios();
  }).catch(function (er) {
    showToast((er && er.code === 'auth/email-already-in-use') ? 'Ese usuario ya está registrado por otro.' : 'No se pudo guardar los cambios.');
  });
});
document.getElementById('btnReportar').addEventListener('click', function () {
  window.location.href = 'mailto:gerardo.cruzhz@linux.com?subject=' + encodeURIComponent('Reporte de problema - Checklist de Soporte 271') + '&body=' + encodeURIComponent('Describe el problema:\n\n\nVersión de la app: 271');
});

boot();
// El splash no se quita hasta que la app ya decidió qué mostrar (login o
// interfaz): si se quitara antes, se vería la interfaz como si la sesión
// ya estuviera iniciada. Último recurso: a los 9 s se quita de todos modos.
function hideSplash() {
  var s = document.getElementById('splash');
  if (!s) return;
  if (!_authReady) { setTimeout(hideSplash, 400); return; }
  s.classList.add('hide');
  setTimeout(function () { var s2 = document.getElementById('splash'); if (s2) s2.remove(); }, 500);
}
setTimeout(function () { document.getElementById('atom').classList.add('form'); }, 1400);
setTimeout(hideSplash, 2400);
setTimeout(function () { _authReady = true; hideSplash(); }, 9000);
