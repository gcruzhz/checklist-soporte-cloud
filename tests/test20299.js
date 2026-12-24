// Harness de pruebas node para Checklist de Soporte (nube).
// Archivo auto-contenido: el harness es todo lo que hay antes de la línea
// `eval(SRC);` (marcada con >>> EVAL). Para la siguiente versión, copiar
// este archivo y cambiar checklist20250.js por el nuevo extraído.
// Para probar la migración, sembrar localStorage ANTES de la línea eval.
const fs = require('fs');
const SRC = fs.readFileSync(__dirname + '/checklist20299.js', 'utf8');

function makeEl(id) {
  const el = {
    id: id || '', _h: {}, hidden: false, value: '', textContent: '', innerHTML: '',
    checked: false, disabled: false, style: {}, dataset: {}, files: [],
    classList: { _s: new Set(),
      add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); },
      toggle(c, f) { if (f === undefined) f = !this._s.has(c); f ? this._s.add(c) : this._s.delete(c); },
      contains(c) { return this._s.has(c); } },
    addEventListener(ev, fn) { (this._h[ev] = this._h[ev] || []).push(fn); },
    removeEventListener() {},
    getAttribute(a) { return ('_attr_' + a) in this ? this['_attr_' + a] : null; },
    setAttribute(a, v) { this['_attr_' + a] = v; },
    hasAttribute(a) { return ('_attr_' + a) in this; },
    closest() { return null; },
    querySelector() { return makeEl(''); },
    querySelectorAll() { return []; },
    appendChild(c) { return c; },
    remove() {}, click() {}, focus() {}, select() {},
    getContext() { return null; },
  };
  return el;
}
const els = {};
global.localStorage = { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = v; }, removeItem(k) { delete this._d[k]; } };
global.document = {
  getElementById(id) { if (!els[id]) els[id] = makeEl(id); return els[id]; },
  querySelector() { return makeEl(''); },
  querySelectorAll() { return []; },
  createElement() { return makeEl(''); },
  addEventListener() {},
  body: makeEl('body'),
  documentElement: makeEl('html'),
};
global.window = global;
global.Cloud = {
  signIn: async () => ({ uid: 'u1', email: 't@checklist.local', nombre: 'Test' }),
  signOut: async () => {}, listUsers: async () => [], listLoginLocks: async () => [],
  createUser: async () => ({}), deleteUser: async () => {}, setUserActive: async () => {},
  adminResetPassword: async () => {}, changePassword: async () => {},
  sendPasswordReset: async () => {}, recordLoginFailure: async () => 0,
  resolveEmail: async (id) => id + '@checklist.local',
  subscribeRenta: () => () => {}, saveRenta: async () => {}, deleteRenta: async () => {},
  getModulos: async () => (global.__modulosDoc || {}),
  setModulo: async (id, activo) => { global.__modulosDoc = Object.assign({}, global.__modulosDoc || {}); global.__modulosDoc[id] = !!activo; },
  subscribeModulos: (cb) => { global.__modulosCb = cb; return () => { global.__modulosCb = null; }; },
  crearUsuarioAlfalab: async () => 'ALF-STUB',
  subscribeUsuariosAlfalab: (cb) => { global.__alfCb = cb; return () => { global.__alfCb = null; }; },
  archivarUsuarioAlfalab: async () => {},
};
global.navigator = {};
global.location = { reload() {}, href: '' };
global.scrollTo = function () {};
// 2.4.0: la app ya no usa diálogos nativos; si alguno quedara, el test
// debe fallar en voz alta en vez de tragarlo con un stub silencioso.
global.alert = (m) => { throw new Error('alert() nativo llamado: ' + m); };
global.confirm = () => { throw new Error('confirm() nativo llamado'); };
global.prompt = () => { throw new Error('prompt() nativo llamado'); };
global.Blob = global.Blob || class Blob { constructor(parts) { this.parts = parts; } };
global.URL = global.URL || {};
if (!global.URL.createObjectURL) global.URL.createObjectURL = () => 'blob:x';
if (!global.URL.revokeObjectURL) global.URL.revokeObjectURL = () => {};

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
function mkPrep(over) {
  return Object.assign({ id: 'p1', createdAt: Date.now(), deliveredAt: null, readyAt: null, checks: {}, extraItems: [], reasignaciones: [],
    equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'Inspiron 3501', serie: 'S1', inventario: '100' },
    usuario: { nombre: 'Ana', area: 'Sistemas', correo: '' }, tecnico: 'Test User', tecnicoUid: 'u1' }, over || {});
}
function fakeClick(attr, id, val) {
  const t = { classList: { contains() { return false; } },
    closest(sel) {
      if (sel === '[data-prep]') return { getAttribute() { return 'p1'; } };
      return sel === '[' + attr + ']' ? { getAttribute(a) { return a === 'data-value' ? val : id; } } : null;
    },
    hasAttribute(a) { return a === attr; },
    getAttribute(a) { return a === 'data-choice' ? id : a === 'data-value' ? val : a === 'data-prep' ? 'p1' : null; } };
  els['list']._h.click[0]({ target: t });
}
function doLogin(role) {
  cloudUser = { uid: 'u1', email: 'test@checklist.local', nombre: 'Test User' };
  cloudRole = role || 'usuario';
  applyRoleUI();
  els['loginView'].hidden = true;
  els['mainApp'].hidden = false;
}
const entered = () => els['loginView'].hidden === true && els['mainApp'].hidden === false;

// Sembrar la plantilla 2.0.15 (como la tendría un teléfono ya instalado) ANTES del eval.
const TPL2015 = [
  { id: 't1', group: 'hardware', text: 'Equipo enciende y sin daños físicos' },
  { id: 't2', group: 'hardware', text: 'Teclado, pantalla y puertos funcionando' },
  { id: 't3', group: 'hardware', text: 'Batería y cargador en buen estado' },
  { id: 't4', group: 'hardware', text: 'Etiqueta de inventario y número de serie registrados' },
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
  { id: 't14', group: 'datos', text: 'Cuenta de red creada' },
  { id: 't15', group: 'datos', text: 'Contraseña inicial entregada al usuario' },
  { id: 't16', group: 'datos', text: 'Archivos y perfil del usuario migrados' },
  { id: 't17', group: 'datos', text: 'Firma de resguardo recabada' },
  { id: 'idXYZ', group: 'software', text: 'Punto personal del analista' },
];
global.localStorage._d['checklist-soporte-v1'] = JSON.stringify({ template: TPL2015, templateVersion: 2, preparations: [] });

// >>> EVAL
eval(SRC);

// Helpers 2.4.0 para los tests del toast y los modales inline.
function toastTxt() { return document.getElementById('toast').textContent || ''; }
function answerConfirm(yes) {
  var b = document.getElementById(yes ? 'confirmYes' : 'confirmNo');
  if (b && typeof b.onclick === 'function') b.onclick();
}
function answerPrompt(value) {
  if (value === null) {
    var c = document.getElementById('promptCancel');
    if (c && typeof c.onclick === 'function') c.onclick();
  } else {
    document.getElementById('promptInput').value = value;
    var o = document.getElementById('promptOk');
    if (o && typeof o.onclick === 'function') o.onclick();
  }
}

(async () => {
  await sleep(50);
  const html = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  const dt = defaultTemplate();
  console.log('AM0) versión 2.5.49:', html.includes('Versión 2.5.49'), '| sin 2.5.4:', !html.includes('Versión 2.5.48'), '| sin Cuenta de red creada:', !dt.some(t => t.text.includes('Cuenta de red')), '| t26 Limpieza solo reasignación:', !!dt.find(t => t.id === 't26' && t.reassignOnly && t.text === 'Limpieza física del equipo'));
  // V1: migración de la plantilla 2.0.15 guardada.
  const ids = state.template.map(t => t.id);
  console.log('W1) migración: sin t14:', !ids.includes('t14'), '| con t26:', ids.includes('t26'), '| punto personal conservado:', ids.includes('idXYZ'), '| templateVersion 3:', state.templateVersion === 3);
  // V2: la limpieza solo aparece en equipos reasignados.
  const pNew = mkPrep();
  const pRe = mkPrep({ id: 'p2', reasignaciones: [{ de: 'Ana', a: 'Luis', fecha: Date.now(), analista: 'Juan' }] });
  console.log('W2) equipo nuevo: sin limpieza:', !allItems(pNew).some(x => x.id === 't26'), '| equipo reasignado: con limpieza:', allItems(pRe).some(x => x.id === 't26' && x.group === 'hardware'));
  // V3: la limpieza cuenta para el progreso solo en reasignados.
  const reqRe = requiredItems(pRe);
  const allDoneRe = {}; reqRe.forEach(it => allDoneRe[it.id] = true);
  const pReFull = mkPrep({ id: 'p2', reasignaciones: [{ de: 'Ana', a: 'Luis', fecha: Date.now(), analista: 'Juan' }], checks: allDoneRe });
  const pReNoLimp = mkPrep({ id: 'p2', reasignaciones: [{ de: 'Ana', a: 'Luis', fecha: Date.now(), analista: 'Juan' }], checks: Object.assign({}, allDoneRe, { t26: false }) });
  console.log('W3) reasignado con limpieza hecha = 100%:', progress(pReFull) === 100, '| reasignado sin limpieza < 100%:', progress(pReNoLimp) < 100, '| nuevo con sus obligatorios = 100%:', progress(mkPrep({ checks: (() => { const c = {}; requiredItems(pNew).forEach(it => c[it.id] = true); return c; })() })) === 100);
  // V4: PDF / Compartir, Reasignar y Eliminar solo para el admin.
  const pEnt = mkPrep({ deliveredAt: Date.now() - 86400000, readyAt: Date.now() - 2 * 86400000 });
  cloudRole = 'usuario';
  const cardU = cardHtml(pEnt);
  cloudRole = 'admin';
  const cardA = cardHtml(pEnt);
  console.log('W4) usuario: sin PDF:', !cardU.includes('data-pdf'), '| sin Reasignar:', !cardU.includes('data-reassign'), '| sin Eliminar:', !cardU.includes('data-del-prep'), '| pero con Excel:', cardU.includes('data-xlsx'), '| admin: con los tres:', cardA.includes('data-pdf') && cardA.includes('data-reassign') && cardA.includes('data-del-prep'));
  // W5: el botón grande Reasignar Equipo lo ven todos (solo Usuarios sigue siendo admin).
  // (2.5.49) Usuarios ya no es pestaña: es el botón btnUsuarios de la
  // barra de sesión, solo para el admin.
  document.getElementById('viewUsuarios').hidden = true;
  cloudRole = 'usuario'; applyRoleUI();
  const bigU = document.getElementById('btnShowRe').hidden === false && document.getElementById('btnUsuarios').hidden === true;
  cloudRole = 'admin'; applyRoleUI();
  const bigA = document.getElementById('btnShowRe').hidden === false && document.getElementById('btnUsuarios').hidden === false;
  console.log('W5) usuario: botón grande visible:', bigU, '| admin: visible:', bigA);
  // W6: un usuario normal SÍ puede guardar una reasignación con el botón grande.
  cloudRole = 'usuario';
  const nBefore = state.preparations.length;
  document.getElementById('fReEquipo').value = '__nuevo__'; document.getElementById('fReA').value = 'Luis'; document.getElementById('fReDe').value = 'Ana';
  document.getElementById('fReTipo').value = 'Laptop'; document.getElementById('fReMarca').value = 'Dell'; document.getElementById('fReModelo').value = 'Latitude'; document.getElementById('fReSerie').value = 'S9'; document.getElementById('fReInv').value = '999';
  document.getElementById('btnReGuardar')._h.click[0]();
  const created = state.preparations[state.preparations.length - 1];
  console.log('W6) usuario: crea el equipo reasignado:', state.preparations.length === nBefore + 1 && !!created && created.reasignaciones.length === 1, '| y su checklist trae la limpieza:', !!created && allItems(created).some(x => x.id === 't26'));
  // V7: el editor de plantilla marca el punto solo-reasignación.
  renderTemplate();
  console.log('W7) editor: marca (solo reasignación):', document.getElementById('tplList').innerHTML.includes('solo reasignación'), '| sin Cuenta de red:', !document.getElementById('tplList').innerHTML.includes('Cuenta de red'));

  // Y0b: firebase.js y reglas traen presencia y chat.
  const fb = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  const rules = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  console.log('Y0b) firebase.js: heartbeat/subscribePresence/clearPresence/subscribeChat/sendChat:', ['heartbeat', 'subscribePresence', 'clearPresence', 'subscribeChat', 'sendChat'].every(f => fb.includes(f)), '| reglas: presencia y chat:', rules.includes('match /presence/{uid}') && rules.includes('match /chat/{id}'));
  console.log('AA0) nota de sincronización y chat individual en el HTML:', html.includes('se sincronizan entre todos los teléfonos') && html.includes('id="dmList"') && html.includes('id="dmBox"') && html.includes('id="dmChatBox"') && html.includes('id="btnDmSend"'));
  console.log('AA0b) firebase.js: preparations + dm:', ['subscribePreparations', 'upsertPrep', 'deletePrep', 'getAllPreparations', 'subscribeDm', 'sendDm'].every(f => fb.includes(f)), '| pruneChat limpia ambos chats:', fb.includes("['chat', 'dm']"), '| reglas: preparations y dm:', rules.includes('match /preparations/{id}') && rules.includes('match /dm/{id}'));
  console.log('Z0b) pruneChat en firebase.js y borrado a 24 h en reglas:', fb.includes('pruneChat') && rules.includes("duration.value(24, 'h')"), '| aviso de opción en el HTML:', html.includes('choice-hint') && html.includes('Elige una opción'), '| nota de 24 horas en Equipo:', html.includes('se borran solos después de 24 horas'));
  // Y1: timeAgo.
  const now = Date.now();
  console.log('Y1) timeAgo: ahora:', timeAgo(now) === 'hace un momento', '| 5 min:', timeAgo(now - 5 * 60000) === 'hace 5 min', '| 2 h:', timeAgo(now - 2 * 3600000) === 'hace 2 h', '| sin registro:', timeAgo(0) === 'sin registro');
  // Y2: lista de en línea.
  teamUsers = [
    { uid: 'uGer', nombre: 'Gerardo', rol: 'admin', email: 'gerardo@checklist.local' },
    { uid: 'uAxel', nombre: 'Axel Danyael Pérez Arredondo', rol: 'usuario', email: 'axel@checklist.local' },
    { uid: 'uAle', nombre: 'Alejandro', rol: 'usuario', email: 'alejandro@checklist.local' },
  ];
  cloudUser = { uid: 'uGer', email: 'gerardo@checklist.local', nombre: 'Gerardo' };
  cloudRole = 'admin';
  presenceList = [
    { uid: 'uGer', nombre: 'Gerardo', rol: 'admin', lastSeen: now },
    { uid: 'uAxel', nombre: 'Axel Danyael Pérez Arredondo', rol: 'usuario', lastSeen: now - 10 * 60000 },
  ];
  chatMessages = [];
  renderEquipo();
  const ol = document.getElementById('onlineList').innerHTML;
  console.log('Y2) en línea: Gerardo con punto verde y (tú):', ol.includes('dot on') && ol.includes('Gerardo') && ol.includes('(tú)') && ol.includes('en línea'), '| Axel hace 10 min:', ol.includes('hace 10 min'), '| Alejandro sin registro:', ol.includes('sin registro'));
  // Y3: el umbral de 3 minutos.
  presenceList = [{ uid: 'uGer', nombre: 'Gerardo', rol: 'admin', lastSeen: now - 5 * 60000 }];
  renderEquipo();
  console.log('Y3) latido de hace 5 min ya no es en línea:', !document.getElementById('onlineList').innerHTML.includes('en línea'));
  // Y4: chat.
  chatMessages = [
    { uid: 'uAxel', nombre: 'Axel Danyael Pérez Arredondo', texto: 'Hola, ¿alguien tiene el cargador?', createdAt: now - 3600000 },
    { uid: 'uGer', nombre: 'Gerardo', texto: 'Yo lo tengo', createdAt: now - 60000 },
  ];
  renderEquipo();
  const cb = document.getElementById('chatBox').innerHTML;
  console.log('Y4) chat: muestra los dos mensajes:', cb.includes('cargador') && cb.includes('Yo lo tengo'), '| el mío marcado:', cb.includes('msg mine'), '| con nombres:', cb.includes('Axel') && cb.includes('Gerardo'));
  // Y5: enviar mensaje.
  CLOUD_ENABLED = true;
  const sent = [];
  global.Cloud.sendChat = async function (t, n) { sent.push([t, n]); };
  document.getElementById('chatInput').value = 'Hola equipo';
  document.getElementById('btnChatSend')._h.click[0]();
  const sentOk = sent.length === 1 && sent[0][0] === 'Hola equipo' && sent[0][1] === 'Gerardo' && document.getElementById('chatInput').value === '';
  document.getElementById('chatInput').value = '   ';
  document.getElementById('btnChatSend')._h.click[0]();
  console.log('Y5) enviar: manda el texto con mi nombre y limpia:', sentOk, '| vacío no se manda:', sent.length === 1);
  // Y6: start/stop Equipo.
  const hb = [], unsubs = [];
  global.Cloud.heartbeat = function (n, r) { hb.push([n, r]); };
  global.Cloud.subscribePresence = function (f) { unsubs.push('presence'); return function () { unsubs.push('unsub-presence'); }; };
  global.Cloud.subscribeChat = function (f) { unsubs.push('chat'); return function () { unsubs.push('unsub-chat'); }; };
  global.Cloud.subscribeDm = function (f) { unsubs.push('dm'); return function () { unsubs.push('unsub-dm'); }; };
  global.Cloud.subscribePreparations = function (f) { unsubs.push('prep'); return function () { unsubs.push('unsub-prep'); }; };
  global.Cloud.clearPresence = function () { unsubs.push('clear'); };
  global.Cloud.pruneChat = function () { unsubs.push('prune'); };
  global.Cloud.listUsers = async function () { return teamUsers; };
  cloudUser = { uid: 'uGer', email: 'gerardo@checklist.local', nombre: 'Gerardo' };
  cloudRole = 'admin';
  startEquipo();
  const started = hb.length === 1 && hb[0][0] === 'Gerardo' && heartbeatTimer !== null && unsubs.includes('presence') && unsubs.includes('chat');
  stopEquipo();
  console.log('Y6) start: latido inmediato + suscripciones:', started, '| stop: desuscribe, limpia presencia y para el temporizador:', heartbeatTimer === null && unsubs.includes('unsub-presence') && unsubs.includes('unsub-chat') && unsubs.includes('clear'));
  console.log('Z4) startEquipo limpia el chat viejo:', unsubs.includes('prune'));
  // Y7: la vista Equipo se abre desde las pestañas.
  showVista('equipo');
  console.log('Y7) vista Equipo visible y Preparar oculta:', document.getElementById('viewEquipo').hidden === false && document.getElementById('viewPreparar').hidden === true);

  // Z1: el 95% era Office sin elegir (todas las casillas marcadas, sin opción).
  const pZ = mkPrep();
  const reqZ = requiredItems(pZ);
  const cz = {};
  reqZ.forEach(it => { if (it.id !== 't8') cz[it.id] = true; });
  console.log('Z1) todas las casillas sin Office -> 95%:', progress(mkPrep({ checks: cz })) === 95, '| + Office 365 -> 100%:', progress(mkPrep({ checks: Object.assign({}, cz, { t8: 'Office 365' }) })) === 100);
  // Z2: lo mismo en un equipo reasignado.
  const reZ = [{ de: 'A', a: 'B', fecha: Date.now(), analista: 'X' }];
  const reqReZ = requiredItems(mkPrep({ reasignaciones: reZ }));
  const czRe = {};
  reqReZ.forEach(it => { if (it.id !== 't8') czRe[it.id] = true; });
  console.log('Z2) reasignado sin Office -> 95%:', progress(mkPrep({ reasignaciones: reZ, checks: czRe })) === 95, '| + LibreOffice -> 100%:', progress(mkPrep({ reasignaciones: reZ, checks: Object.assign({}, czRe, { t8: 'LibreOffice' }) })) === 100);
  // Z3: la tarjeta avisa cuando falta elegir Office.
  const cardNoOff = cardHtml(mkPrep({ checks: cz }));
  const cardOff = cardHtml(mkPrep({ checks: Object.assign({}, cz, { t8: 'Office 365' }) }));
  console.log('Z3) sin Office la tarjeta avisa:', cardNoOff.includes('Elige una opción'), '| con Office ya no avisa:', !cardOff.includes('Elige una opción'));
  // Z5: la nota del chat dice lo de las 24 horas.
  console.log('Z5) nota de Equipo con 24 horas:', html.includes('se borran solos después de 24 horas'));

  // AA1: Nuevo equipo se sube a la nube al guardarlo.
  document.getElementById('loginView');
  document.getElementById('mainApp');
  doLogin('usuario');
  var upserted = [];
  var deletedPrep = [];
  global.Cloud.upsertPrep = async function (d) { upserted.push(d); };
  global.Cloud.deletePrep = async function (id) { deletedPrep.push(id); };
  document.getElementById('fTipo').value = 'Laptop';
  document.getElementById('fMarca').value = 'Dell';
  document.getElementById('fModelo').value = 'Inspiron 3501';
  document.getElementById('fSerie').value = 'S1';
  document.getElementById('fInv').value = '100';
  document.getElementById('fUser').value = 'Ana';
  document.getElementById('fArea').value = 'Sistemas';
  document.getElementById('fCorreo').value = '';
  document.getElementById('fTec').value = 'Test User';
  document.getElementById('btnAdd')._h.click[0]();
  console.log('AA1) nuevo equipo se sube a la nube:', upserted.length === 1 && upserted[0].equipo.modelo === 'Inspiron 3501' && upserted[0].tecnico === 'Test User');
  // AA2: marcar una casilla sube el equipo.
  state.preparations.push(mkPrep());
  upserted.length = 0;
  var t2 = { hasAttribute: function (a) { return a === 'data-check'; }, getAttribute: function (a) { return a === 'data-check' ? 't1' : a === 'data-prep' ? 'p1' : null; }, checked: true };
  document.getElementById('list')._h.change[0]({ target: t2 });
  console.log('AA2) marcar casilla sube el equipo:', upserted.length === 1 && upserted[0].checks.t1 === true);
  // AA3: elegir Office sube el equipo.
  upserted.length = 0;
  fakeClick('data-choice', 't8', 'Office 365');
  console.log('AA3) elegir Office sube el equipo:', upserted.length === 1 && upserted[0].checks.t8 === 'Office 365');
  // AA4 (ACTUALIZADO en esta versión, cambio intencional): 'Entregado' con
  // avance <100% ya NO entrega directo: abre el panel de confirmación
  // (ver AT6); aquí se confirma con 'Entregar así'. Y 'Reabrir' de un
  // entregado ahora limpia deliveredAt Y readyAt: vuelve a preparación,
  // no a listo (antes, serie P de 2.0.10, mantenía readyAt).
  upserted.length = 0;
  fakeClick('data-ready', 'p1');
  var listoOk = upserted.length === 1 && !!upserted[0].readyAt;
  upserted.length = 0;
  fakeClick('data-deliver', 'p1');
  var panelOk = window._deliverConfirmFor === 'p1' && upserted.length === 0;
  var pAA4 = state.preparations.find(function (p) { return p.id === 'p1'; });
  var noEntrOk = !!pAA4 && !pAA4.deliveredAt;
  fakeClick('data-deliver-confirm', 'p1');
  var entrOk = upserted.length === 1 && !!upserted[0].deliveredAt;
  upserted.length = 0;
  fakeClick('data-reopen', 'p1');
  var reabOk = upserted.length === 1 && upserted[0].deliveredAt === null && upserted[0].readyAt === null;
  var pAA4b = state.preparations.find(function (p) { return p.id === 'p1'; });
  var reabPrepOk = !!pAA4b && statusOf(pAA4b) === 'preparacion' && filterStatus === 'preparacion';
  console.log('AA4) Listo sube:', listoOk, '| Entregado <100% abre el panel sin entregar:', panelOk && noEntrOk, '| Entregar así sube:', entrOk, '| Reabrir sube y limpia readyAt:', reabOk, '| Reabrir vuelve a preparación:', reabPrepOk);
  // AA5: reasignación desde la tarjeta sube el equipo.
  document.getElementById('reDe').value = 'Ana';
  document.getElementById('reA').value = 'Luis';
  upserted.length = 0;
  fakeClick('data-save-reassign', 'p1');
  var p5 = state.preparations.find(function (p) { return p.id === 'p1'; });
  console.log('AA5) reasignación sube el equipo:', upserted.length === 1 && p5.usuario.nombre === 'Luis' && p5.reasignaciones.length === 1);
  // AA6: eliminar abre el modal inline y borra solo con Sí.
  fakeClick('data-del-prep', 'p1');
  var aa6modal = document.getElementById('confirmModal').hidden === false && document.getElementById('confirmMsg').textContent === '¿Eliminar este equipo y su checklist?';
  answerConfirm(true);
  await sleep(20);
  console.log('AA6) eliminar abre el modal con su pregunta:', aa6modal, '| con Sí borra en la nube:', deletedPrep.indexOf('p1') !== -1 && !state.preparations.some(function (p) { return p.id === 'p1'; }));
  // AA7: al recibir la lista de la nube, la foto local se conserva.
  state.preparations = [mkPrep({ equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'X', serie: 'S', inventario: '1', fotoSerie: 'data:image/jpeg;base64,LOCAL' } })];
  var merged = mergePrepsWithLocal([{ id: 'p1', createdAt: Date.now(), checks: { t1: true }, equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'X', serie: 'S', inventario: '1' }, usuario: { nombre: 'Ana' }, tecnico: 'Test User' }]);
  console.log('AA7) la foto local se conserva al llegar la nube:', merged[0].equipo.fotoSerie === 'data:image/jpeg;base64,LOCAL' && merged[0].checks.t1 === true);
  // AA8: la foto gigante no viaja, la chica sí.
  var big = prepToCloudDoc(mkPrep({ equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'X', serie: 'S', inventario: '1', fotoSerie: 'x'.repeat(800000) } }));
  var small = prepToCloudDoc(mkPrep({ equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'X', serie: 'S', inventario: '1', fotoSerie: 'data:image/jpeg;base64,AAA' } }));
  console.log('AA8) foto gigante no viaja:', big.equipo.fotoSerie === null, '| foto chica sí viaja:', small.equipo.fotoSerie === 'data:image/jpeg;base64,AAA');
  // AA9: migración sube los equipos locales que faltan en la nube, una sola vez.
  var migUp = [];
  global.Cloud.getAllPreparations = async function () { return []; };
  global.Cloud.upsertPrep = async function (d) { migUp.push(d); };
  localStorage.setItem('checklist-soporte-migrado-preps-v1:u1', '');
  state.preparations = [mkPrep({ id: 'm1' }), mkPrep({ id: 'm2' })];
  await migrateLocalPreparations();
  var firstRun = migUp.length;
  await migrateLocalPreparations();
  console.log('AA9) migración sube los locales que faltan:', firstRun === 2, '| segunda vez ya no repite:', migUp.length === 2);
  // AB1: mensaje individual se envía al compañero con mi nombre.
  var sentDm = [];
  global.Cloud.sendDm = async function (to, t, n) { sentDm.push([to, t, n]); };
  teamUsers = [{ uid: 'u1', nombre: 'Test User', rol: 'usuario' }, { uid: 'u2', nombre: 'Alejandro', rol: 'usuario' }, { uid: 'u3', nombre: 'Axel Danyael', rol: 'usuario' }];
  presenceList = [];
  chatMessages = [];
  dmPeer = 'u2';
  document.getElementById('dmInput').value = 'Hola Alejandro';
  sendDmMsg();
  var dmOk = sentDm.length === 1 && sentDm[0][0] === 'u2' && sentDm[0][1] === 'Hola Alejandro' && sentDm[0][2] === 'Test User' && document.getElementById('dmInput').value === '';
  document.getElementById('dmInput').value = '   ';
  sendDmMsg();
  console.log('AB1) mensaje individual al compañero con mi nombre:', dmOk, '| vacío no se envía:', sentDm.length === 1);
  // AB2: la conversación muestra solo los mensajes con ese compañero.
  dmMessages = [
    { id: 'd1', participants: ['u1', 'u2'], from: 'u2', nombre: 'Alejandro', texto: 'Hola', createdAt: Date.now() - 60000 },
    { id: 'd2', participants: ['u1', 'u2'], from: 'u1', nombre: 'Test User', texto: 'Qué tal', createdAt: Date.now() },
    { id: 'd3', participants: ['u1', 'u3'], from: 'u3', nombre: 'Axel Danyael', texto: 'Esto es con Axel', createdAt: Date.now() }
  ];
  dmPeer = 'u2';
  renderEquipo();
  var dmHtml = document.getElementById('dmChatBox').innerHTML;
  console.log('AB2) conversación solo con ese compañero:', dmHtml.indexOf('Hola') !== -1 && dmHtml.indexOf('Qué tal') !== -1 && dmHtml.indexOf('Esto es con Axel') === -1, '| el mío marcado:', dmHtml.indexOf('msg mine') !== -1);
  // AB3: la lista muestra a los demás, no a mí.
  dmPeer = null;
  dmMessages = [{ id: 'd1', participants: ['u1', 'u2'], from: 'u2', nombre: 'Alejandro', texto: 'Hola, ¿cómo va?', createdAt: Date.now() }];
  renderEquipo();
  var dmListHtml = document.getElementById('dmList').innerHTML;
  console.log('AB3) lista de chat individual sin mí y con los demás:', dmListHtml.indexOf('Alejandro') !== -1 && dmListHtml.indexOf('Axel Danyael') !== -1 && dmListHtml.indexOf('Test User') === -1);
  // AB4: tocar un compañero abre su conversación.
  dmPeer = null;
  document.getElementById('dmList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-dm-user]' ? { getAttribute: function () { return 'u3'; } } : null; } } });
  console.log('AB4) tocar un compañero abre su conversación:', dmPeer === 'u3');
  // AB5: al entrar se suscribe al chat individual y a preparaciones; al salir se desuscribe.
  var unsubs2 = [];
  global.Cloud.heartbeat = function () {};
  global.Cloud.pruneChat = function () {};
  global.Cloud.subscribePresence = function () { unsubs2.push('presence'); return function () { unsubs2.push('unsub-presence'); }; };
  global.Cloud.subscribeChat = function () { unsubs2.push('chat'); return function () { unsubs2.push('unsub-chat'); }; };
  global.Cloud.subscribeDm = function () { unsubs2.push('dm'); return function () { unsubs2.push('unsub-dm'); }; };
  global.Cloud.clearPresence = function () {};
  global.Cloud.listUsers = async function () { return []; };
  startEquipo();
  var started2 = unsubs2.indexOf('dm') !== -1;
  stopEquipo();
  console.log('AB5) al entrar se suscribe al chat individual:', started2, '| al salir se desuscribe:', unsubs2.indexOf('unsub-dm') !== -1);
  // AB5b: al entrar (login), migra las preparaciones locales y se suscribe a ellas.
  var migUp2 = [];
  var prepCb2 = null;
  global.Cloud.getUserDoc = async function () { return { activo: true, rol: 'admin', nombre: 'Test User', email: 'test@checklist.local' }; };
  global.Cloud.isInitialized = async function () { return true; };
  global.Cloud.getAllRenta = async function () { return []; };
  global.Cloud.upsertRenta = async function () {};
  global.Cloud.getAllPreparations = async function () { return []; };
  global.Cloud.upsertPrep = async function (d) { migUp2.push(d); };
  global.Cloud.subscribeRenta = function () { return function () {}; };
  global.Cloud.subscribePreparations = function (cb) { prepCb2 = cb; return function () { unsubs2.push('unsub-prep'); }; };
  global.Cloud.subscribePresence = function () { return function () {}; };
  global.Cloud.subscribeChat = function () { return function () {}; };
  global.Cloud.subscribeDm = function () { return function () {}; };
  global.Cloud.heartbeat = function () {};
  global.Cloud.pruneChat = function () {};
  global.Cloud.clearPresence = function () {};
  global.Cloud.listUsers = async function () { return []; };
  localStorage.setItem('checklist-soporte-migrado-v2:u1', '1');
  localStorage.setItem('checklist-soporte-migrado-preps-v1:u1', '');
  state.preparations = [mkPrep({ id: 'm9' })];
  state.renta = [];
  await onAuthChanged({ uid: 'u1', email: 'test@checklist.local' });
  console.log('AB5b) al entrar migra las preparaciones locales:', migUp2.length === 1, '| y se suscribe a preparaciones:', typeof prepCb2 === 'function');

  // AC0b: funciones de borrado en firebase.js y botón en el HTML.
  console.log('AC0b) firebase.js: borrar mensajes:', fb.includes('deleteChatMessage') && fb.includes('deleteDmMessage'), '| botón de borrar en el HTML:', html.includes('data-del-chat') && html.includes('data-del-dm') && html.includes('msg-del'));
  // AC1: el admin ve el botón de borrar en el chat del equipo; el usuario no.
  cloudUser = { uid: 'u1', email: 'test@checklist.local', nombre: 'Test User' };
  cloudRole = 'admin';
  chatMessages = [{ id: 'm1', uid: 'u2', nombre: 'Alejandro', texto: 'Hola equipo', createdAt: Date.now() - 60000 }];
  dmMessages = [];
  dmPeer = null;
  teamUsers = [{ uid: 'u1', nombre: 'Test User', rol: 'usuario' }, { uid: 'u2', nombre: 'Alejandro', rol: 'usuario' }];
  presenceList = [];
  renderEquipo();
  var adminDel = document.getElementById('chatBox').innerHTML.indexOf('data-del-chat="m1"') !== -1;
  cloudRole = 'usuario';
  renderEquipo();
  var userNoDel = document.getElementById('chatBox').innerHTML.indexOf('data-del-chat') === -1;
  console.log('AC1) admin ve borrar en el chat del equipo:', adminDel, '| usuario no lo ve:', userNoDel);
  // AC2: lo mismo en el chat individual.
  cloudRole = 'admin';
  dmPeer = 'u2';
  dmMessages = [{ id: 'd1', participants: ['u1', 'u2'], from: 'u2', nombre: 'Alejandro', texto: 'Hola', createdAt: Date.now() }];
  renderEquipo();
  var adminDmDel = document.getElementById('dmChatBox').innerHTML.indexOf('data-del-dm="d1"') !== -1;
  cloudRole = 'usuario';
  renderEquipo();
  var userDmNoDel = document.getElementById('dmChatBox').innerHTML.indexOf('data-del-dm') === -1;
  console.log('AC2) admin ve borrar en el chat individual:', adminDmDel, '| usuario no lo ve:', userDmNoDel);
  // AC3: tocar borrar en el chat del equipo borra ese mensaje.
  var delChat = [];
  global.Cloud.deleteChatMessage = async function (id) { delChat.push(id); };
  document.getElementById('chatBox')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-del-chat]' ? { getAttribute: function () { return 'm1'; } } : null; } } });
  var ac3modal = document.getElementById('confirmModal').hidden === false && document.getElementById('confirmMsg').textContent === '¿Borrar este mensaje para todos?';
  answerConfirm(true);
  await sleep(20);
  console.log('AC3) borrar abre el modal con su pregunta:', ac3modal, '| con Sí borra el mensaje:', delChat.length === 1 && delChat[0] === 'm1');
  // AC4: tocar borrar en el chat individual borra ese mensaje.
  var delDm = [];
  global.Cloud.deleteDmMessage = async function (id) { delDm.push(id); };
  document.getElementById('dmChatBox')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-del-dm]' ? { getAttribute: function () { return 'd1'; } } : null; } } });
  var ac4modal = document.getElementById('confirmModal').hidden === false && document.getElementById('confirmMsg').textContent === '¿Borrar este mensaje para los dos?';
  answerConfirm(true);
  await sleep(20);
  console.log('AC4) borrar abre el modal con su pregunta:', ac4modal, '| con Sí borra el mensaje:', delDm.length === 1 && delDm[0] === 'd1');

  // AD0b: editar usuarios en firebase.js y en el HTML; descripción y animación de login.
  console.log('AD0b) firebase.js: adminUpdateUser:', fb.includes('adminUpdateUser'), '| descripción nueva:', html.includes('Ingresa con tu usuario para ver y registrar equipos'), '| animación de login:', html.includes('login-logo') && html.includes('loginFloat') && html.includes('loginIn'), '| panel de edición:', html.includes('id="userEditBox"') && html.includes('id="fEuNombre"') && html.includes('id="fEuUsuario"') && html.includes('id="fEuCorreo"') && html.includes('id="btnEuGuardar"') && html.includes('data-user-edit'));
  // AD1: tocar Editar abre el panel con los datos del usuario.
  cloudUser = { uid: 'u1', email: 'test@checklist.local', nombre: 'Test User' };
  cloudRole = 'admin';
  lastUsers = [{ uid: 'u2', nombre: 'Alejandro', usuario: 'alejandro', email: 'alejandro@x.com', rol: 'usuario', activo: true }];
  document.getElementById('userList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-user-edit]' ? { getAttribute: function () { return 'u2'; } } : null; } } });
  console.log('AD1) Editar abre el panel con sus datos:', document.getElementById('userEditBox').hidden === false && document.getElementById('fEuNombre').value === 'Alejandro' && document.getElementById('fEuUsuario').value === 'alejandro' && document.getElementById('fEuCorreo').value === 'alejandro@x.com');
  // AD2: Guardar llama a adminUpdateUser con los datos nuevos y cierra el panel.
  var editCalls = [];
  global.Cloud.adminUpdateUser = async function (uid, oldU, data) { editCalls.push([uid, oldU, data]); };
  document.getElementById('fEuNombre').value = 'Alejandro Ruiz';
  document.getElementById('fEuUsuario').value = 'alejandror';
  document.getElementById('fEuCorreo').value = 'aruiz@x.com';
  document.getElementById('btnEuGuardar')._h.click[0]();
  await sleep(10);
  console.log('AD2) Guardar actualiza al usuario:', editCalls.length === 1 && editCalls[0][0] === 'u2' && editCalls[0][1] === 'alejandro' && editCalls[0][2].nombre === 'Alejandro Ruiz' && editCalls[0][2].usuario === 'alejandror' && editCalls[0][2].email === 'aruiz@x.com', '| cierra el panel:', document.getElementById('userEditBox').hidden === true);
  // AD3: validación — no guarda sin nombre, con usuario inválido ni con correo inválido.
  window._editUserUid = 'u2';
  document.getElementById('userEditBox').hidden = false;
  editCalls.length = 0;
  document.getElementById('fEuNombre').value = '';
  document.getElementById('fEuUsuario').value = 'alejandror';
  document.getElementById('fEuCorreo').value = 'aruiz@x.com';
  document.getElementById('btnEuGuardar')._h.click[0]();
  var noNombre = editCalls.length === 0;
  document.getElementById('fEuNombre').value = 'Alejandro Ruiz';
  document.getElementById('fEuUsuario').value = 'ale jandro';
  document.getElementById('btnEuGuardar')._h.click[0]();
  var malUsuario = editCalls.length === 0;
  document.getElementById('fEuUsuario').value = 'alejandror';
  document.getElementById('fEuCorreo').value = 'aruizsinarroba';
  document.getElementById('btnEuGuardar')._h.click[0]();
  var malCorreo = editCalls.length === 0;
  console.log('AD3) no guarda sin nombre:', noNombre, '| ni con usuario con espacios:', malUsuario, '| ni con correo sin @:', malCorreo);
  // AD4: si el usuario ya existe, no cierra el panel.
  global.Cloud.adminUpdateUser = async function () { var e = new Error('duplicate'); e.code = 'auth/email-already-in-use'; throw e; };
  document.getElementById('fEuNombre').value = 'Alejandro Ruiz';
  document.getElementById('fEuUsuario').value = 'otro';
  document.getElementById('fEuCorreo').value = 'aruiz@x.com';
  document.getElementById('btnEuGuardar')._h.click[0]();
  await sleep(10);
  console.log('AD4) usuario duplicado no cierra el panel:', document.getElementById('userEditBox').hidden === false);

  // AE0b: la interfaz nace oculta y el splash espera a que la app decida.
  console.log('AE0b) interfaz oculta por defecto:', html.includes('<header id="appHeader" hidden>') && html.includes('<main id="mainApp" hidden>'), '| splash con espera:', html.includes('function hideSplash') && html.includes('_authReady'));
  // AE1: en modo local (sin nube) la interfaz sí se muestra al arrancar.
  console.log('AE1) modo local muestra la interfaz:', document.getElementById('mainApp').hidden === false && document.getElementById('appHeader').hidden === false, '| y ya decidió:', _authReady === true);
  // AE2: en modo nube sin sesión, al arrancar se muestra el login, no la interfaz.
  var authCb = null;
  global.Cloud.init = async function () { return true; };
  global.Cloud.onAuth = function (cb) { authCb = cb; };
  global.Cloud.isInitialized = async function () { return true; };
  CLOUD_ENABLED = true;
  _authReady = false;
  await boot();
  var bootOk = document.getElementById('mainApp').hidden === true && document.getElementById('appHeader').hidden === true && document.getElementById('loginView').hidden === false;
  await authCb(null);
  console.log('AE2) sin sesión muestra el login, no la interfaz:', bootOk, '| y al confirmar que no hay sesión ya decidió:', _authReady === true && document.getElementById('loginView').hidden === false && document.getElementById('mainApp').hidden === true);
  // AE3: el splash no se quita hasta que la app decide.
  _authReady = false;
  hideSplash();
  var sigue = !document.getElementById('splash').classList.contains('hide');
  _authReady = true;
  hideSplash();
  console.log('AE3) el splash espera a que la app decida:', sigue, '| y se quita cuando ya decidió:', document.getElementById('splash').classList.contains('hide'));

  // AF0b: la IA está en el código (firebase.js + HTML + reglas).
  console.log('AF0b) firebase.js: getAiKey/setAiKey:', fb.includes('getAiKey') && fb.includes('setAiKey'), '| botones de IA:', html.includes('data-ai-falta') && html.includes('data-ai-wa') && html.includes('data-ai-danos'), '| panel de la clave:', html.includes('id="fAiKey"') && html.includes('id="btnAiGuardar"') && html.includes('id="aiKeyStatus"'), '| foto de daños:', html.includes('id="btnFotoDanos"') && html.includes('id="fotoDanosPreview"'), '| reglas config/ai:', rules.includes('match /config/ai') && rules.includes('isAdmin()'));
  // AF1: askAI llama a Gemini con la clave en el encabezado y devuelve el texto.
  var fetchCalls = [];
  global.fetch = async function (url, opts) {
    fetchCalls.push([url, opts]);
    return { ok: true, json: async function () { return { candidates: [{ content: { parts: [{ text: 'Falta instalar Office y configurar la VPN.' }] } }] }; } };
  };
  aiKey = 'CLAVE-PRUEBA';
  var ans = await askAI('¿Qué falta?');
  console.log('AF1) askAI llama a Gemini y devuelve el texto:', fetchCalls.length === 1 && fetchCalls[0][0] === 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent' && fetchCalls[0][1].headers['x-goog-api-key'] === 'CLAVE-PRUEBA' && JSON.parse(fetchCalls[0][1].body).contents[0].parts[0].text === '¿Qué falta?' && ans === 'Falta instalar Office y configurar la VPN.');
  // AF1b: con foto, la imagen viaja como inline_data.
  fetchCalls.length = 0;
  await askAI('Revisa daños', 'data:image/jpeg;base64,/9j/ABC');
  var body = JSON.parse(fetchCalls[0][1].body);
  console.log('AF1b) con foto manda inline_data:', body.contents[0].parts.length === 2 && body.contents[0].parts[1].inline_data.mime_type === 'image/jpeg' && body.contents[0].parts[1].inline_data.data === '/9j/ABC');
  // AF1c: sin clave no llama a la red.
  aiKey = '';
  fetchCalls.length = 0;
  var noKey = false;
  try { await askAI('hola'); } catch (e) { noKey = e.message === 'no-key'; }
  console.log('AF1c) sin clave no llama a la red:', noKey && fetchCalls.length === 0, '| y el aviso lo dice:', aiErrorText({ message: 'no-key' }).indexOf('Falta la clave') === 0);
  // AF2: ¿Qué falta? muestra la respuesta de la IA en la tarjeta.
  aiKey = 'CLAVE-PRUEBA';
  state.preparations = [mkPrep({ checks: { t1: true, t2: true } })];
  state.template = defaultTemplate();
  filterStatus = 'preparacion';
  render();
  global.fetch = async function () { return { ok: true, json: async function () { return { candidates: [{ content: { parts: [{ text: 'Falta Office y la VPN, en ese orden.' }] } }] }; } }; };
  fakeClick('data-ai-falta', 'p1');
  await sleep(10);
  console.log('AF2) ¿Qué falta? muestra la respuesta en la tarjeta:', (aiAnswers['p1'] || '').indexOf('Falta Office') === 0);
  // AF3: Revisar daños con IA guarda el resultado en el equipo de renta.
  cloudUser = { uid: 'u1', email: 'test@checklist.local', nombre: 'Test User' };
  state.renta = [{ id: 'r1', flujo: 'rec', tipo: 'Laptop', modelo: 'ProBook', inventario: '123', accesorios: {}, sinDanos: false, danos: '', obs: '', estado: 'recibido', fotoDanos: 'data:image/jpeg;base64,/9j/XYZ', danosIA: '' }];
  var upserts = [];
  global.Cloud.upsertRenta = async function (rec) { upserts.push(rec); };
  global.fetch = async function () { return { ok: true, json: async function () { return { candidates: [{ content: { parts: [{ text: 'Rayón en la tapa, sin daños en pantalla.' }] } }] }; } }; };
  document.getElementById('list-rec')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-ai-danos]' ? { getAttribute: function () { return 'r1'; }, hasAttribute: function (a) { return a === 'data-ai-danos'; } } : null; }, hasAttribute: function (a) { return a === 'data-ai-danos'; } } });
  await sleep(10);
  console.log('AF3) daños con IA se guardan en el equipo:', state.renta[0].danosIA.indexOf('Rayón en la tapa') === 0 && upserts.length === 1);
  // AF4: Resumen con IA comparte el texto que escribe la IA.
  var shared = [];
  global.navigator.share = async function (o) { shared.push(o.text); };
  global.fetch = async function () { return { ok: true, json: async function () { return { candidates: [{ content: { parts: [{ text: 'Hola, tu equipo ya está listo. ¡Gracias!' }] } }] }; } }; };
  fakeClick('data-ai-wa', 'p1');
  await sleep(10);
  console.log('AF4) resumen con IA se comparte por WhatsApp:', shared.length === 1 && shared[0].indexOf('tu equipo ya está listo') !== -1);
  // AF5: guardar la clave la registra y actualiza el estado.
  var savedKeys = [];
  global.Cloud.setAiKey = async function (k) { savedKeys.push(k); };
  document.getElementById('fAiKey').value = 'NUEVA-CLAVE';
  document.getElementById('btnAiGuardar')._h.click[0]();
  await sleep(10);
  console.log('AF5) guardar la clave la registra:', savedKeys.length === 1 && savedKeys[0] === 'NUEVA-CLAVE' && aiKey === 'NUEVA-CLAVE');

  // AF6: el botón de IA funciona con el botón real (sin data-prep en el DOM).
  aiKey = 'CLAVE-PRUEBA';
  aiBusy = false;
  delete aiAnswers['p1'];
  global.fetch = async function () { return { ok: true, json: async function () { return { candidates: [{ content: { parts: [{ text: 'Falta Office.' }] } }] }; } }; };
  document.getElementById('list')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-ai-falta]' ? { getAttribute: function () { return 'p1'; } } : null; }, hasAttribute: function (a) { return a === 'data-ai-falta'; } } });
  await sleep(10);
  console.log('AF6) ¿Qué falta? funciona con el botón real:', (aiAnswers['p1'] || '').indexOf('Falta Office') === 0);
  // AF6b: Resumen con IA funciona con el botón real.
  shared.length = 0;
  global.fetch = async function () { return { ok: true, json: async function () { return { candidates: [{ content: { parts: [{ text: 'Resumen real de prueba.' }] } }] }; } }; };
  document.getElementById('list')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-ai-wa]' ? { getAttribute: function () { return 'p1'; } } : null; }, hasAttribute: function (a) { return a === 'data-ai-wa'; } } });
  await sleep(10);
  console.log('AF6b) Resumen con IA funciona con el botón real:', shared.length === 1 && shared[0] === 'Resumen real de prueba.');

  // AH1: un 403 dice que la clave no tiene permiso (Google Cloud / API de Gemini).
  aiKey = 'CLAVE-PRUEBA';
  global.fetch = async function () { return { ok: false, status: 403, json: async function () { return { error: { message: 'Permission denied.' } }; } }; };
  var err403 = null;
  try { await askAI('hola'); } catch (e) { err403 = e; }
  console.log('AH1) un 403 dice que la clave no tiene permiso:', !!err403 && err403.status === 403 && aiErrorText(err403).indexOf('Google Cloud') !== -1 && aiErrorText(err403).indexOf('Generative Language API') !== -1);
  // AH2: otro error trae el código y el mensaje de Google.
  global.fetch = async function () { return { ok: false, status: 500, json: async function () { return { error: { message: 'Internal error.' } }; } }; };
  var err500 = null;
  try { await askAI('hola'); } catch (e) { err500 = e; }
  console.log('AH2) otro error trae el código y el mensaje:', !!err500 && aiErrorText(err500).indexOf('500') !== -1 && aiErrorText(err500).indexOf('Internal error.') !== -1);
  // AH3: si la red falla una vez, reintenta y responde.
  var tries = 0;
  global.fetch = async function () { tries++; if (tries === 1) throw new Error('Network error'); return { ok: true, json: async function () { return { candidates: [{ content: { parts: [{ text: 'Respuesta tras reintento.' }] } }] }; } }; };
  var ans3 = await askAI('hola');
  console.log('AH3) si la red falla una vez, reintenta y responde:', tries === 2 && ans3 === 'Respuesta tras reintento.');
  // AH4: si la red falla dos veces, avisa que revises la conexión.
  global.fetch = async function () { throw new Error('Network error'); };
  var errNet = null;
  try { await askAI('hola'); } catch (e) { errNet = e; }
  console.log('AH4) si la red falla dos veces, avisa de la conexión:', !!errNet && aiErrorText(errNet).indexOf('Revisa tu conexión') !== -1);
  // AH5: un 400 sigue diciendo que la clave no es válida.
  global.fetch = async function () { return { ok: false, status: 400, json: async function () { return { error: { message: 'API key not valid.' } }; } }; };
  var err400 = null;
  try { await askAI('hola'); } catch (e) { err400 = e; }
  console.log('AH5) un 400 sigue diciendo que la clave no es válida:', !!err400 && aiErrorText(err400).indexOf('no es válida') !== -1);

  // AI1: askAI usa el modelo actual gemini-3.8-flash.
  aiKey = 'CLAVE-PRUEBA';
  var calls38 = [];
  global.fetch = async function (url) { calls38.push(url); return { ok: true, json: async function () { return { candidates: [{ content: { parts: [{ text: 'Respuesta 3.8.' }] } }] }; } }; };
  var ans38 = await askAI('hola');
  console.log('AI1) askAI usa gemini-3.8-flash:', calls38.length === 1 && calls38[0] === 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent' && ans38 === 'Respuesta 3.8.');
  // AI2: si el modelo principal da 404, intenta con gemini-flash-latest.
  var callsFb = [];
  global.fetch = async function (url) {
    callsFb.push(url);
    if (url.indexOf('gemini-3.8-flash') !== -1) return { ok: false, status: 404, json: async function () { return { error: { message: 'Model not found.' } }; } };
    return { ok: true, json: async function () { return { candidates: [{ content: { parts: [{ text: 'Respuesta del respaldo.' }] } }] }; } };
  };
  var ansFb = await askAI('hola');
  console.log('AI2) si el modelo da 404, usa el ligero y luego el alias:', callsFb.length === 2 && callsFb[1] === 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent' && ansFb === 'Respuesta del respaldo.');
  // AI3: si los dos dan 404, el error es de modelo no disponible.
  global.fetch = async function () { return { ok: false, status: 404, json: async function () { return { error: { message: 'Model not found.' } }; } }; };
  var err404 = null;
  try { await askAI('hola'); } catch (e) { err404 = e; }
  console.log('AI3) si los dos dan 404, avisa que el modelo no está disponible:', !!err404 && err404.status === 404 && aiErrorText(err404).indexOf('no está disponible') !== -1);

  // AJ1: 503 en el principal -> usa el modelo ligero y responde.
  aiKey = 'CLAVE-PRUEBA';
  var calls503 = [];
  global.fetch = async function (url) {
    calls503.push(url);
    if (url.indexOf('gemini-3.8-flash') !== -1) return { ok: false, status: 503, json: async function () { return { error: { message: 'This model is currently experiencing high demand.' } }; } };
    return { ok: true, json: async function () { return { candidates: [{ content: { parts: [{ text: 'Respuesta del modelo ligero.' }] } }] }; } };
  };
  var ans503 = await askAI('hola');
  console.log('AJ1) 503 en el principal, usa gemini-3.5-flash-lite:', calls503.length === 2 && calls503[1] === 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent' && ans503 === 'Respuesta del modelo ligero.');
  // AJ2: 503 en los dos primeros -> usa el alias.
  var calls503b = [];
  global.fetch = async function (url) {
    calls503b.push(url);
    if (url.indexOf('gemini-flash-latest') !== -1) return { ok: true, json: async function () { return { candidates: [{ content: { parts: [{ text: 'Respuesta del alias.' }] } }] }; } };
    return { ok: false, status: 503, json: async function () { return { error: { message: 'This model is currently experiencing high demand.' } }; } };
  };
  var ans503b = await askAI('hola');
  console.log('AJ2) 503 en los dos primeros, usa gemini-flash-latest:', calls503b.length === 3 && calls503b[2] === 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent' && ans503b === 'Respuesta del alias.');
  // AJ3: 503 en los tres -> el error avisa que la IA está saturada.
  global.fetch = async function () { return { ok: false, status: 503, json: async function () { return { error: { message: 'This model is currently experiencing high demand.' } }; } }; };
  var err503 = null;
  try { await askAI('hola'); } catch (e) { err503 = e; }
  console.log('AJ3) 503 en los tres, avisa que la IA está saturada:', !!err503 && err503.status === 503 && aiErrorText(err503).indexOf('saturada') !== -1);
  // AJ4: 400 en el principal -> no prueba otros modelos.
  var calls400 = [];
  global.fetch = async function (url) { calls400.push(url); return { ok: false, status: 400, json: async function () { return { error: { message: 'API key not valid.' } }; } }; };
  var err400 = null;
  try { await askAI('hola'); } catch (e) { err400 = e; }
  console.log('AJ4) 400 en el principal, no prueba otros modelos:', calls400.length === 1 && !!err400 && err400.status === 400 && aiErrorText(err400).indexOf('no es válida') !== -1);
  // AJ5: 429 en el principal -> prueba el siguiente modelo.
  var calls429 = [];
  global.fetch = async function (url) {
    calls429.push(url);
    if (url.indexOf('gemini-3.8-flash') !== -1) return { ok: false, status: 429, json: async function () { return { error: { message: 'Quota exceeded.' } }; } };
    return { ok: true, json: async function () { return { candidates: [{ content: { parts: [{ text: 'Respuesta con cupo.' }] } }] }; } };
  };
  var ans429 = await askAI('hola');
  console.log('AJ5) 429 en el principal, prueba el siguiente modelo:', calls429.length === 2 && ans429 === 'Respuesta con cupo.');

  // AK1: Gemini 503 en sus tres modelos + clave DeepSeek -> usa DeepSeek y responde.
  aiKey = 'CLAVE-GEMINI'; aiKeyDs = 'CLAVE-DS';
  var callsDs = [];
  global.fetch = async function (url, opts) {
    callsDs.push([url, opts]);
    if (url.indexOf('api.deepseek.com') !== -1) return { ok: true, json: async function () { return { choices: [{ message: { content: 'Respuesta de DeepSeek.' } }] }; } };
    return { ok: false, status: 503, json: async function () { return { error: { message: 'This model is currently experiencing high demand.' } }; } };
  };
  var ansDs = await askAI('hola');
  var dsCall = callsDs[callsDs.length - 1];
  var dsBody = JSON.parse(dsCall[1].body);
  console.log('AK1) Gemini saturado, usa DeepSeek y responde:', callsDs.length === 4 && dsCall[0] === 'https://api.deepseek.com/chat/completions' && dsBody.model === 'deepseek-flash' && dsCall[1].headers.Authorization === 'Bearer CLAVE-DS' && ansDs === 'Respuesta de DeepSeek.');
  // AK2: Gemini responde -> DeepSeek no se llama.
  aiKey = 'CLAVE-GEMINI'; aiKeyDs = 'CLAVE-DS';
  var callsOk = [];
  global.fetch = async function (url) { callsOk.push(url); return { ok: true, json: async function () { return { candidates: [{ content: { parts: [{ text: 'Respuesta de Gemini.' }] } }] }; } }; };
  var ansOk = await askAI('hola');
  console.log('AK2) Gemini responde, DeepSeek no se llama:', callsOk.length === 1 && ansOk === 'Respuesta de Gemini.');
  // AK3: Gemini falla y no hay clave DeepSeek -> el error es el de Gemini (saturada).
  aiKey = 'CLAVE-GEMINI'; aiKeyDs = '';
  global.fetch = async function () { return { ok: false, status: 503, json: async function () { return { error: { message: 'This model is currently experiencing high demand.' } }; } }; };
  var errNoDs = null;
  try { await askAI('hola'); } catch (e) { errNoDs = e; }
  console.log('AK3) Gemini falla sin DeepSeek, avisa saturada:', !!errNoDs && !errNoDs.provider && errNoDs.status === 503 && aiErrorText(errNoDs).indexOf('saturada') !== -1);
  // AK4: Gemini falla y DeepSeek 401 -> el error dice que la clave de DeepSeek no es válida.
  aiKey = 'CLAVE-GEMINI'; aiKeyDs = 'CLAVE-MALA';
  global.fetch = async function (url) {
    if (url.indexOf('api.deepseek.com') !== -1) return { ok: false, status: 401, json: async function () { return { error: { message: 'Incorrect API key provided.' } }; } };
    return { ok: false, status: 503, json: async function () { return { error: { message: 'This model is currently experiencing high demand.' } }; } };
  };
  var err401 = null;
  try { await askAI('hola'); } catch (e) { err401 = e; }
  console.log('AK4) DeepSeek 401, avisa que su clave no es válida:', !!err401 && err401.provider === 'deepseek' && err401.status === 401 && aiErrorText(err401).indexOf('DeepSeek no es válida') !== -1);
  // AK5: foto de daños, Gemini falla -> DeepSeek recibe la foto (visión) y responde.
  aiKey = 'CLAVE-GEMINI'; aiKeyDs = 'CLAVE-DS';
  var dsImgBody = null;
  global.fetch = async function (url, opts) {
    if (url.indexOf('api.deepseek.com') !== -1) { dsImgBody = JSON.parse(opts.body); return { ok: true, json: async function () { return { choices: [{ message: { content: 'Se ve una abolladura.' } }] }; } }; }
    return { ok: false, status: 503, json: async function () { return { error: { message: 'This model is currently experiencing high demand.' } }; } };
  };
  var ansImg = await askAI('describe los daños', 'data:image/jpeg;base64,AAAA');
  var imgPart = dsImgBody && dsImgBody.messages[0].content[1];
  console.log('AK5) foto de daños, DeepSeek recibe la imagen y responde:', ansImg === 'Se ve una abolladura.' && !!imgPart && imgPart.type === 'image_url' && imgPart.image_url.url === 'data:image/jpeg;base64,AAAA');
  // AK6: panel de DeepSeek y funciones en el bundle.
  console.log('AK6) panel DeepSeek y funciones en firebase.js:', html.includes('id="fAiKeyDs"') && html.includes('btnAiGuardarDs') && html.includes('btnAiQuitarDs') && html.includes('aiKeyDsStatus') && fb.includes('getDeepseekKey') && fb.includes('setDeepseekKey') && fb.includes("setDoc(doc(db, 'config', 'ai'), { key: key || '' }, { merge: true })"));
  // AK7: sin clave de Gemini pero con DeepSeek -> va directo a DeepSeek.
  aiKey = ''; aiKeyDs = 'CLAVE-DS';
  var callsOnly = [];
  global.fetch = async function (url) { callsOnly.push(url); return { ok: true, json: async function () { return { choices: [{ message: { content: 'Solo DeepSeek.' } }] }; } }; };
  var ansOnly = await askAI('hola');
  console.log('AK7) sin Gemini, va directo a DeepSeek:', callsOnly.length === 1 && callsOnly[0] === 'https://api.deepseek.com/chat/completions' && ansOnly === 'Solo DeepSeek.');

  // AL1: con el plugin de cámara, el botón de foto de serie abre el menú nativo.
  var capturedOpts = null;
  global.Capacitor = { Plugins: { Camera: { getPhoto: function (opts) { capturedOpts = opts; return new Promise(function () {}); } } } };
  document.getElementById('btnFotoSerie')._h.click[0]();
  console.log('AL1) botón foto serie abre el menú nativo (PROMPT, dataUrl):', !!capturedOpts && capturedOpts.source === 'PROMPT' && capturedOpts.resultType === 'dataUrl');
  // AL2: sin el plugin, el botón usa el selector de archivos.
  global.Capacitor = undefined;
  var fallbackClicked = false;
  document.getElementById('fFotoSerie').click = function () { fallbackClicked = true; };
  document.getElementById('btnFotoSerie')._h.click[0]();
  console.log('AL2) sin plugin, el botón usa el selector de archivos:', fallbackClicked === true);
  // AL3: el botón de foto de daños también usa el menú nativo.
  capturedOpts = null;
  global.Capacitor = { Plugins: { Camera: { getPhoto: function (opts) { capturedOpts = opts; return new Promise(function () {}); } } } };
  document.getElementById('btnFotoDanos')._h.click[0]();
  console.log('AL3) botón foto daños abre el menú nativo (PROMPT):', !!capturedOpts && capturedOpts.source === 'PROMPT');
  // AL4: si el usuario cancela el menú, no pasa nada y no se rompe.
  global.Capacitor = { Plugins: { Camera: { getPhoto: function () { return Promise.reject(new Error('User cancelled')); } } } };
  window._fotoSerie = null;
  document.getElementById('btnFotoSerie')._h.click[0]();
  await sleep(20);
  console.log('AL4) cancelar el menú no rompe nada y no guarda foto:', window._fotoSerie === null);
  global.Capacitor = undefined;
  // AL5: estáticos — sin capture, con script del plugin y plugin sincronizado.
  var pluginsJson = fs.readFileSync(__dirname + '/../android/app/src/main/assets/capacitor.plugins.json', 'utf8');
  console.log('AL5) sin capture, script y plugin de cámara sincronizado:', !html.includes('capture="environment"') && html.includes('cap-plugins/camera-plugin.js') && html.includes('pickPhoto') && pluginsJson.includes('@capacitor/camera') && fs.existsSync(__dirname + '/../www/cap-plugins/camera-plugin.js'));

  // AM1: los formularios tienen el campo Hostname.
  console.log('AM1) campo Hostname en equipo nuevo y en reasignado:', html.includes('id="fHostname"') && html.includes('id="fReHostname"'));
  // AM2: guardar equipo nuevo guarda el hostname y se sube a la nube.
  doLogin('usuario');
  var upH = [];
  global.Cloud.upsertPrep = async function (d) { upH.push(d); };
  document.getElementById('fTipo').value = 'Laptop';
  document.getElementById('fMarca').value = 'Dell';
  document.getElementById('fModelo').value = 'Inspiron 3501';
  document.getElementById('fSerie').value = 'S1';
  document.getElementById('fInv').value = '100';
  document.getElementById('fHostname').value = 'PC-SOPORTE-01';
  document.getElementById('fUser').value = 'Ana';
  document.getElementById('fTec').value = 'Test User';
  document.getElementById('btnAdd')._h.click[0]();
  var newPrep = state.preparations[state.preparations.length - 1];
  console.log('AM2) equipo nuevo guarda el hostname:', !!newPrep && newPrep.equipo.hostname === 'PC-SOPORTE-01' && upH.length === 1 && upH[0].equipo.hostname === 'PC-SOPORTE-01');
  // AM3: el hostname se ve en la tarjeta, el WhatsApp, el Excel y el PDF.
  var pH = mkPrep({ equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'Inspiron', serie: 'S1', inventario: '100', hostname: 'PC-SOPORTE-01' } });
  state.preparations.push(pH);
  render();
  var cardHas = document.getElementById('list').innerHTML.indexOf('Host: PC-SOPORTE-01') !== -1;
  var waHas = waTextOne(pH).indexOf('Hostname: PC-SOPORTE-01') !== -1;
  var waAllHas = waTextAll([pH]).indexOf('Host: PC-SOPORTE-01') !== -1;
  var xlsxHas = SRC.includes("'Hostname'") && SRC.includes('p.equipo.hostname');
  console.log('AM3) hostname en tarjeta, WhatsApp y Excel:', cardHas && waHas && waAllHas && xlsxHas);
  // AM4: la nube guarda y restaura el hostname.
  var docH = prepToCloudDoc(pH);
  var backH = prepFromCloud(docH);
  console.log('AM4) la nube guarda y restaura el hostname:', docH.equipo.hostname === 'PC-SOPORTE-01' && backH.equipo.hostname === 'PC-SOPORTE-01');
  // AM5: se puede buscar por hostname.
  searchText = 'soporte-01';
  var foundH = currentList().some(function (p) { return p.id === pH.id; });
  searchText = '';
  console.log('AM5) se puede buscar por hostname:', foundH === true);
  // AM6: reasignar 'Otro equipo' guarda el hostname.
  var nBeforeH = state.preparations.length;
  document.getElementById('fReEquipo').value = '__nuevo__'; document.getElementById('fReA').value = 'Luis'; document.getElementById('fReDe').value = 'Ana';
  document.getElementById('fReTipo').value = 'Desktop'; document.getElementById('fReMarca').value = 'HP'; document.getElementById('fReModelo').value = 'EliteDesk'; document.getElementById('fReSerie').value = 'S2'; document.getElementById('fReInv').value = '200'; document.getElementById('fReHostname').value = 'PC-VENTAS-02';
  document.getElementById('btnReGuardar')._h.click[0]();
  var reH = state.preparations[state.preparations.length - 1];
  console.log('AM6) reasignado guarda el hostname:', state.preparations.length === nBeforeH + 1 && !!reH && reH.equipo.hostname === 'PC-VENTAS-02');
  // AN0: funciones de detectados en firebase.js, en el bundle y reglas.
  const fbBundle = fs.readFileSync(__dirname + '/../www/cloud/firebase.bundle.js', 'utf8');
  console.log('AN0) firebase.js y bundle traen las 4 funciones:', ['reportDetected', 'subscribeDetectados', 'deleteDetectado', 'markDetectadoUsado'].every(f => fb.includes(f) && fbBundle.includes(f)), '| reglas detectados:', rules.includes('match /detectados/{id}'));
  // AN1: 'Usar este equipo' llena el formulario y marca usado.
  document.getElementById('loginView');
  document.getElementById('mainApp');
  doLogin('usuario');
  CLOUD_ENABLED = true;
  var markedUsed = [];
  var deletedDet = [];
  global.Cloud.markDetectadoUsado = async function (id) { markedUsed.push(id); };
  global.Cloud.deleteDetectado = async function (id) { deletedDet.push(id); };
  detectados = [
    { id: 'SERIE123', hostname: 'PC-01', marca: 'HP', modelo: 'EliteDesk 800', serie: 'SERIE123', cpu: 'Intel Core i7-10700', ramGB: 16, discoGB: 512, so: 'Windows 11 Pro', tipo: 'Desktop', mac: 'AA:BB:CC:DD:EE:FF', detectadoEn: Date.now() - 3600000, detectadoPor: 'Gerardo', usado: false }
  ];
  renderDetectados();
  var detHtml = document.getElementById('detList').innerHTML;
  var detShows = detHtml.includes('PC-01') && detHtml.includes('HP') && detHtml.includes('EliteDesk 800') && detHtml.includes('SERIE123') && detHtml.includes('Intel Core i7-10700') && detHtml.includes('16 GB') && detHtml.includes('512 GB') && detHtml.includes('Windows 11 Pro') && detHtml.includes('hace 1 h') && detHtml.includes('Gerardo') && detHtml.includes('Usar este equipo') && detHtml.includes('Descartar');
  document.getElementById('detList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-det-use]' ? { getAttribute: function () { return 'SERIE123'; } } : null; } } });
  console.log('AN1) lista muestra hostname, marca/modelo, serie, CPU, RAM, disco, SO, hace cuánto y por quién:', detShows, '| Usar llena el formulario:', document.getElementById('fTipo').value === 'Desktop' && document.getElementById('fMarca').value === 'HP' && document.getElementById('fModelo').value === 'EliteDesk 800' && document.getElementById('fSerie').value === 'SERIE123' && document.getElementById('fHostname').value === 'PC-01', '| marca usado:', markedUsed.indexOf('SERIE123') !== -1, '| cierra el panel y abre Nuevo equipo:', document.getElementById('detBox').hidden === true && document.getElementById('newBox').hidden === false);
  // AN2: 'Descartar' abre el modal inline y borra solo con Sí; con No no borra.
  deletedDet.length = 0;
  document.getElementById('detList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-det-del]' ? { getAttribute: function () { return 'SERIE123'; } } : null; } } });
  var discModal = document.getElementById('confirmModal').hidden === false && document.getElementById('confirmMsg').textContent === '¿Descartar este equipo detectado?';
  var discBefore = deletedDet.length === 0;
  answerConfirm(true);
  await sleep(20);
  var discOk = deletedDet.indexOf('SERIE123') !== -1;
  deletedDet.length = 0;
  document.getElementById('detList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-det-del]' ? { getAttribute: function () { return 'SERIE123'; } } : null; } } });
  answerConfirm(false);
  await sleep(20);
  console.log('AN2) Descartar abre el modal con su pregunta:', discModal, '| antes de Sí no borra:', discBefore, '| con Sí borra:', discOk, '| con No no borra:', deletedDet.length === 0);
  // AN3: 'Detectar este equipo' solo visible con window.Desktop.
  global.Desktop = undefined;
  render();
  var detHiddenNoDesk = document.getElementById('btnDetectar').hidden === true;
  var reported = [];
  global.Cloud.reportDetected = async function (info) { reported.push(info); };
  global.Desktop = { detect: async function () { return { hostname: 'PC-DETECTADA', marca: 'Lenovo', modelo: 'ThinkCentre', serie: 'SERIE999', cpu: 'Intel i5', ramGB: 8, discoGB: 256, so: 'Windows 11', tipo: 'Desktop', mac: '11:22:33:44:55:66', detectadoEn: Date.now() }; } };
  render();
  var detShownDesk = document.getElementById('btnDetectar').hidden === false;
  document.getElementById('btnDetectar')._h.click[0]();
  await sleep(20);
  var detReportOk = reported.length === 1 && reported[0].hostname === 'PC-DETECTADA' && reported[0].detectadoPor === 'Test User';
  var detAlertOk = toastTxt() === 'Equipo detectado, ya aparece en los teléfonos';
  global.Desktop = { detect: async function () { throw new Error('sin red'); } };
  document.getElementById('btnDetectar')._h.click[0]();
  await sleep(20);
  var detFailOk = toastTxt().indexOf('No se pudo detectar el equipo') === 0;
  cloudUser = null;
  global.Desktop = { detect: async function () { return {}; } };
  document.getElementById('btnDetectar')._h.click[0]();
  await sleep(20);
  var detNoSessionOk = toastTxt().indexOf('Inicia sesión') === 0 && reported.length === 1;
  global.Desktop = undefined;
  console.log('AN3) sin Desktop el botón está oculto:', detHiddenNoDesk, '| con Desktop visible:', detShownDesk, '| Detectar reporta con el técnico:', detReportOk, '| avisa que ya aparece:', detAlertOk, '| si detect() falla avisa sin romper:', detFailOk, '| sin sesión no reporta y avisa:', detNoSessionOk);
  // AN4: los detectados usados (viejos o recientes) no se listan; el pendiente sí.
  detectados = [
    { id: 'VIEJO1', hostname: 'PC-VIEJA', marca: 'Dell', modelo: 'OptiPlex', serie: 'VIEJO1', cpu: 'i3', ramGB: 4, discoGB: 128, so: 'Windows 10', tipo: 'Desktop', detectadoEn: Date.now() - 30 * 86400000, detectadoPor: 'Gerardo', usado: true },
    { id: 'USADO1', hostname: 'PC-USADA', marca: 'HP', modelo: 'ProDesk', serie: 'USADO1', cpu: 'i5', ramGB: 8, discoGB: 256, so: 'Windows 11', tipo: 'Desktop', detectadoEn: Date.now() - 3600000, detectadoPor: 'Alejandro', usado: true },
    { id: 'NUEVO1', hostname: 'PC-NUEVA', marca: 'Lenovo', modelo: 'ThinkPad', serie: 'NUEVO1', cpu: 'i7', ramGB: 16, discoGB: 512, so: 'Windows 11', tipo: 'Laptop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: false }
  ];
  renderDetectados();
  var detHtml4 = document.getElementById('detList').innerHTML;
  console.log('AN4) usados no se listan (ni viejo ni reciente):', detHtml4.indexOf('PC-VIEJA') === -1 && detHtml4.indexOf('PC-USADA') === -1, '| pendiente sí se lista:', detHtml4.indexOf('PC-NUEVA') !== -1 && detHtml4.indexOf('ThinkPad') !== -1);
  // AN5: al entrar se suscribe a detectados; al salir se desuscribe.
  var detCb = null;
  var detUnsubCalled = false;
  global.Cloud.getUserDoc = async function () { return { activo: true, rol: 'usuario', nombre: 'Test User', email: 'test@checklist.local' }; };
  global.Cloud.isInitialized = async function () { return true; };
  global.Cloud.getAllRenta = async function () { return []; };
  global.Cloud.upsertRenta = async function () {};
  global.Cloud.getAllPreparations = async function () { return []; };
  global.Cloud.upsertPrep = async function () {};
  global.Cloud.subscribeRenta = function () { return function () {}; };
  global.Cloud.subscribePreparations = function () { return function () {}; };
  global.Cloud.subscribeDetectados = function (cb) { detCb = cb; return function () { detUnsubCalled = true; }; };
  global.Cloud.subscribePresence = function () { return function () {}; };
  global.Cloud.subscribeChat = function () { return function () {}; };
  global.Cloud.subscribeDm = function () { return function () {}; };
  global.Cloud.heartbeat = function () {};
  global.Cloud.pruneChat = function () {};
  global.Cloud.clearPresence = function () {};
  global.Cloud.listUsers = async function () { return []; };
  localStorage.setItem('checklist-soporte-migrado-v2:u1', '1');
  localStorage.setItem('checklist-soporte-migrado-preps-v1:u1', '1');
  state.preparations = [];
  state.renta = [];
  await onAuthChanged({ uid: 'u1', email: 'test@checklist.local' });
  var subOk = typeof detCb === 'function';
  detCb([{ id: 'D1', hostname: 'PC-CLOUD', marca: 'HP', modelo: 'EliteBook', serie: 'D1', cpu: 'i7', ramGB: 16, discoGB: 512, so: 'Windows 11', tipo: 'Laptop', detectadoEn: Date.now(), detectadoPor: 'Gerardo', creadoPor: 'u1', usado: false }]);
  var cbOk = detectados.length === 1 && detectados[0].hostname === 'PC-CLOUD' && document.getElementById('detList').innerHTML.indexOf('PC-CLOUD') !== -1;
  await onAuthChanged(null);
  console.log('AN5) al entrar se suscribe a detectados:', subOk, '| la lista llega y se muestra:', cbOk, '| al salir se desuscribe:', detUnsubCalled === true);


  // AO0: estáticos 2.3.1 (helpers, nota, línea, progreso, nube tal cual).
  console.log('AO0) estáticos 2.3.1: nota en tarjeta:', html.includes('Puntos marcados por el detector'), '| línea Detectado: y helper:', SRC.includes("return 'Detectado: '") && SRC.includes('detLineFor(d)'), '| progreso Detectando software:', html.includes('Detectando software...'), '| helpers de filtro:', ['filterDetectedChecks', 'detShortName', 'detLineFor', 'detectedNames'].every(function (f) { return SRC.includes(f); }), '| autoDetectado en prepToCloudDoc/prepFromCloud:', SRC.includes('autoDetectado: p.autoDetectado || []') && SRC.includes('autoDetectado: doc.autoDetectado || []'), '| firebase.js pasa checks/detalles tal cual:', fb.includes("return setDoc(doc(db, 'detectados', String(d.id)), d, { merge: true })"), '| bundle trae reportDetected:', fbBundle.includes('reportDetected'));
  // AO1: mapeo de cada chequeo con salidas simuladas del detector.
  const detFull = { t3: true, t4: true, t6: true, t7: true, t8: 'Office 365', t9: true, t10: true, t11: true, t12: true, t18: true, t19: true, t20: true, t21: true, t22: true, t23: true, t24: true, t25: true };
  const fFull = filterDetectedChecks(detFull);
  console.log('AO1) mapeo completo: 17 puntos:', fFull.ids.length === 17, '| Office 365:', fFull.checks.t8 === 'Office 365', '| t3/t4 de hardware:', fFull.checks.t3 === true && fFull.checks.t4 === true, '| t12 Invgate:', fFull.checks.t12 === true, '| nombres cortos en orden de plantilla:', detectedNames(fFull.checks, fFull.ids).join(', ') === 'Batería y cargador, Etiqueta y serie, SO actualizado, Antivirus, Office 365, Impresoras, VPN, Inicio rápido desactivado, Invgate, Chrome, Adobe Reader, WinRAR, Lapi Fox, Alfaweb, Alfaprinter, Accesos directos, AnyDesk Gris');
  const fLibre = filterDetectedChecks({ t8: 'LibreOffice', t18: true });
  console.log('AO1b) LibreOffice se marca:', fLibre.checks.t8 === 'LibreOffice', '| y Chrome:', fLibre.checks.t18 === true);
  const fNoOff = filterDetectedChecks({ t18: true, t8: true });
  console.log('AO1c) Office sin activar (booleano) no se marca:', fNoOff.checks.t8 === undefined && fNoOff.ids.indexOf('t8') === -1);
  const fBad = filterDetectedChecks({ t8: 'Office 2019' });
  console.log('AO1d) Office con valor fuera de opciones se ignora:', fBad.ids.length === 0);
  const fNever = filterDetectedChecks({ t1: true, t2: true, t12: true, t13: true, t15: true, t16: true, t17: true, t26: true, t99: true, foo: true, t18: true });
  console.log('AO1e) nunca t1/t2/t13-t17/t26 ni desconocidos:', fNever.ids.length === 2 && fNever.ids[0] === 't12' && fNever.ids[1] === 't18', '| quedan Invgate y Chrome:', Object.keys(fNever.checks).length === 2);
  // AO2: 'Usar este equipo' aplica checks y autoDetectado al guardar.
  doLogin('usuario');
  CLOUD_ENABLED = true;
  cloudUser = { uid: 'u1', email: 'test@checklist.local', nombre: 'Test User' };
  var upDet = [];
  global.Cloud.upsertPrep = async function (d) { upDet.push(d); };
  global.Cloud.markDetectadoUsado = async function () {};
  detectados = [{ id: 'DET1', hostname: 'PC-DET', marca: 'HP', modelo: 'EliteDesk 800', serie: 'DET1', cpu: 'i7', ramGB: 16, discoGB: 512, so: 'Windows 11', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: false, checks: { t3: true, t4: true, t18: true, t19: true, t20: true, t8: 'Office 365', t1: true, t12: true, t99: true }, detalles: { officeDetectado: true } }];
  document.getElementById('detList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-det-use]' ? { getAttribute: function () { return 'DET1'; } } : null; } } });
  var stashOk = window._detectedChecks && window._detectedChecks.t18 === true && window._detectedDetalles && window._detectedDetalles.officeDetectado === true;
  document.getElementById('fUser').value = 'Ana';
  document.getElementById('fTec').value = 'Test User';
  document.getElementById('btnAdd')._h.click[0]();
  var savedDet = state.preparations[state.preparations.length - 1];
  console.log('AO2) Usar guarda el stash:', stashOk, '| preparación nace con checks detectados:', !!savedDet && savedDet.checks.t3 === true && savedDet.checks.t4 === true && savedDet.checks.t12 === true && savedDet.checks.t18 === true && savedDet.checks.t19 === true && savedDet.checks.t20 === true && savedDet.checks.t8 === 'Office 365', '| sin t1 ni t99:', !!savedDet && savedDet.checks.t1 === undefined && savedDet.checks.t99 === undefined, '| autoDetectado:', !!savedDet && savedDet.autoDetectado.join(',') === 't3,t4,t8,t12,t18,t19,t20', '| sube a la nube con autoDetectado:', upDet.length === 1 && upDet[0].autoDetectado.join(',') === 't3,t4,t8,t12,t18,t19,t20', '| stash limpio tras guardar:', window._detectedChecks === null && window._detectedDetalles === null);
  // AO3: Nuevo equipo en blanco limpia el guardado.
  window._detectedChecks = { t18: true };
  window._detectedDetalles = {};
  document.getElementById('newBox').scrollIntoView = function () {};
  document.getElementById('btnShowNew')._h.click[0]();
  var clearedOk = window._detectedChecks === null && window._detectedDetalles === null;
  document.getElementById('fTipo').value = 'Laptop';
  document.getElementById('fMarca').value = 'Dell';
  document.getElementById('fModelo').value = 'XPS 13';
  document.getElementById('fSerie').value = 'S-BLANCO';
  document.getElementById('fUser').value = 'Luis';
  document.getElementById('fTec').value = 'Test User';
  upDet.length = 0;
  document.getElementById('btnAdd')._h.click[0]();
  var blankPrep = state.preparations[state.preparations.length - 1];
  console.log('AO3) Nuevo en blanco limpia el guardado:', clearedOk, '| y guarda sin checks ni autoDetectado:', !!blankPrep && Object.keys(blankPrep.checks).length === 0 && blankPrep.autoDetectado.length === 0);
  // AO4: autoDetectado viaja a la nube y vuelve (merge incluido).
  var pDet = mkPrep({ checks: { t18: true, t8: 'Office 365' }, autoDetectado: ['t8', 't18'] });
  var docDet = prepToCloudDoc(pDet);
  var backDet = prepFromCloud(docDet);
  var mergedDet = mergePrepsWithLocal([docDet]);
  console.log('AO4) la nube guarda y restaura autoDetectado:', docDet.autoDetectado.join(',') === 't8,t18' && backDet.autoDetectado.join(',') === 't8,t18' && backDet.checks.t8 === 'Office 365', '| merge lo conserva:', mergedDet[0].autoDetectado.join(',') === 't8,t18', '| sin autoDetectado queda []:', prepFromCloud(prepToCloudDoc(mkPrep())).autoDetectado.length === 0);
  // AO5: la tarjeta del detectado muestra la línea 'Detectado:'.
  function mkDet(over) { return Object.assign({ id: 'DX', hostname: 'PC-X', marca: 'HP', modelo: 'EliteDesk', serie: 'DX', cpu: 'i5', ramGB: 8, discoGB: 256, so: 'Windows 11', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: false, checks: {}, detalles: {} }, over || {}); }
  detectados = [mkDet({ id: 'D-A', checks: { t18: true, t20: true, t8: 'Office 365' } })];
  renderDetectados();
  var detLineHtml = document.getElementById('detList').innerHTML;
  detectados = [mkDet({ id: 'D-B', checks: { t18: true }, detalles: { officeDetectado: true } })];
  renderDetectados();
  var detOffHtml = document.getElementById('detList').innerHTML;
  detectados = [mkDet({ id: 'D-C' })];
  renderDetectados();
  var detNoneHtml = document.getElementById('detList').innerHTML;
  console.log('AO5) tarjeta del detectado muestra lo detectado:', detLineHtml.includes('Detectado: Office 365, Chrome, WinRAR'), '| Office sin activar avisa:', detOffHtml.includes('Detectado: Chrome') && detOffHtml.includes('Office instalado, activación sin verificar'), '| sin checks no hay línea:', detNoneHtml.indexOf('Detectado:') === -1);
  // AO6: la tarjeta de la preparación muestra la nota del detector (no la fila resumida).
  cloudRole = 'usuario';
  var pNote = mkPrep({ checks: { t18: true, t20: true, t8: 'Office 365' }, autoDetectado: ['t8', 't18', 't20'] });
  var cardNote = cardHtml(pNote);
  var pEntDet = mkPrep({ id: 'pEntDet', deliveredAt: Date.now() - 86400000, readyAt: Date.now() - 2 * 86400000, checks: { t18: true }, autoDetectado: ['t18'] });
  todosPage = 0;
  window._expandedId = null;
  var todosHtml = todosListHtml([pEntDet]);
  console.log('AO6) tarjeta muestra la nota del detector:', cardNote.includes('Puntos marcados por el detector: Office 365, Chrome, WinRAR'), '| fila resumida de Todos no la muestra:', todosHtml.indexOf('Puntos marcados por el detector') === -1, '| tarjeta sin autoDetectado no muestra nota:', cardHtml(mkPrep()).indexOf('Puntos marcados por el detector') === -1);
  // AO7: Detectar muestra progreso, deshabilita y restaura al terminar o fallar.
  doLogin('usuario');
  CLOUD_ENABLED = true;
  var repDet = [];
  global.Cloud.reportDetected = async function (info) { repDet.push(info); return {}; };
  var btnDetEl = document.getElementById('btnDetectar');
  btnDetEl.innerHTML = 'Detectar este equipo';
  var resolveDet = null;
  global.Desktop = { detect: function () { return new Promise(function (res) { resolveDet = res; }); } };
  document.getElementById('btnDetectar')._h.click[0]();
  var progOk = btnDetEl.disabled === true && btnDetEl.innerHTML.indexOf('Detectando software...') !== -1;
  resolveDet({ hostname: 'PC-PROG', marca: 'Lenovo', modelo: 'ThinkCentre', serie: 'SPROG', cpu: 'i5', ramGB: 8, discoGB: 256, so: 'Windows 11', tipo: 'Desktop', detectadoEn: Date.now() });
  await sleep(20);
  var restoredOk = btnDetEl.disabled === false && btnDetEl.innerHTML === 'Detectar este equipo';
  var progReportOk = repDet.length === 1 && repDet[0].hostname === 'PC-PROG' && toastTxt() === 'Equipo detectado, ya aparece en los teléfonos';
  global.Desktop = { detect: async function () { throw new Error('sin red'); } };
  btnDetEl.innerHTML = 'Detectar este equipo';
  document.getElementById('btnDetectar')._h.click[0]();
  await sleep(20);
  var failRestoredOk = btnDetEl.disabled === false && btnDetEl.innerHTML === 'Detectar este equipo' && toastTxt().indexOf('No se pudo detectar el equipo') === 0;
  global.Desktop = undefined;
  console.log('AO7) Detectar muestra progreso y deshabilita:', progOk, '| al terminar restaura el botón:', restoredOk, '| y reporta el equipo:', progReportOk, '| si falla también restaura y avisa:', failRestoredOk);


  // AP0: estáticos 2.3.5 (versión, 17 detectables, nunca-marcar, defaults viejos).
  var all17 = filterDetectedChecks({ t3: true, t4: true, t6: true, t7: true, t8: 'Office 365', t9: true, t10: true, t11: true, t12: true, t18: true, t19: true, t20: true, t21: true, t22: true, t23: true, t24: true, t25: true });
  var oldBack = prepFromCloud(prepToCloudDoc(mkPrep()));
  console.log('AP0) estáticos 2.5.49: versión:', html.includes('Versión 2.5.49') && !html.includes('Versión 2.5.48'), '| 17 detectables con t12:', all17.ids.length === 17, '| nombre corto Invgate:', detShortName('t12') === 'Invgate', '| nunca-marcar solo t1/t2/t13-t17/t26:', filterDetectedChecks({ t1: true, t2: true, t13: true, t14: true, t15: true, t16: true, t17: true, t26: true }).ids.length === 0, '| equipos viejos con defaults vacíos:', oldBack.equipo.cpu === '' && oldBack.equipo.ramGB === '' && oldBack.equipo.discoGB === '' && oldBack.equipo.discoTipo === '' && oldBack.equipo.ip === '' && oldBack.equipo.ipTipo === '' && oldBack.equipo.anydeskId === '' && oldBack.equipo.anydeskAlias === '' && oldBack.versiones.so === '' && oldBack.versiones.antivirus === '' && oldBack.versiones.chrome === '');
  // AP1: t12 con agente Invgate (servicio/proceso/clave en el escritorio).
  var fT12 = filterDetectedChecks({ t12: true });
  var lineInv = detLineFor({ checks: { t12: true }, detalles: { invgate: 'InvGate Agent 9.5.1' } });
  var lineInvOnly = detLineFor({ checks: {}, detalles: { invgate: 'InvGate Agent 9.5.1' } });
  var lineNoInv = detLineFor({ checks: { t18: true }, detalles: {} });
  console.log('AP1) t12 detectable por el detector:', fT12.checks.t12 === true && fT12.ids.length === 1, '| línea con agente Invgate:', lineInv === 'Detectado: Invgate', '| solo detalles.invgate avisa:', lineInvOnly === 'Detectado: Agente de Invgate detectado', '| sin Invgate no lo inventa:', lineNoInv === 'Detectado: Chrome');
  // AP2: t19 con Acrobat (y Reader sigue).
  var lineAcr = detLineFor({ checks: { t19: true }, detalles: { adobe: 'Acrobat' } });
  var lineRea = detLineFor({ checks: { t19: true }, detalles: { adobe: 'Reader' } });
  var lineAdDef = detLineFor({ checks: { t19: true }, detalles: {} });
  console.log('AP2) t19 con Acrobat:', lineAcr === 'Detectado: Adobe Acrobat', '| con Reader:', lineRea === 'Detectado: Adobe Reader', '| sin detalle sigue Reader:', lineAdDef === 'Detectado: Adobe Reader');
  // AP3: t22 por .lnk y t24 con hcweb+gabinete (y negativo si falta uno).
  var fLnk = filterDetectedChecks({ t22: true });
  var fHc = filterDetectedChecks({ t24: true });
  var fHcUno = filterDetectedChecks({ t24: false });
  console.log('AP3) t22 por .lnk:', fLnk.checks.t22 === true, '| t24 con hcweb+gabinete:', fHc.checks.t24 === true, '| si falta uno no se marca t24:', fHcUno.checks.t24 === undefined && fHcUno.ids.indexOf('t24') === -1);
  // AP4: versiones (Get-ComputerInfo/SecurityCenter2/Chrome) viajan a la prep y se muestran.
  function mkDet2(over) { return Object.assign({ id: 'DX2', hostname: 'PC-X', marca: 'HP', modelo: 'EliteDesk', serie: 'DX2', cpu: 'Intel Core i5-10500', ramGB: 8, discoGB: 256, discoTipo: 'SSD', so: 'Windows 11 Pro', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: false, checks: {}, detalles: {}, versiones: {}, ip: '', ipTipo: '', anydeskId: '', anydeskAlias: '' }, over || {}); }
  function useDet(id) {
    document.getElementById('detList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-det-use]' ? { getAttribute: function () { return id; } } : null; } } });
  }
  doLogin('usuario');
  CLOUD_ENABLED = true;
  cloudUser = { uid: 'u1', email: 'test@checklist.local', nombre: 'Test User' };
  var upVer = [];
  global.Cloud.upsertPrep = async function (d) { upVer.push(d); };
  global.Cloud.markDetectadoUsado = async function () {};
  detectados = [mkDet2({ id: 'DET-VER', hostname: 'PC-VER', serie: 'DET-VER', cpu: 'Intel Core i7-10700', ramGB: 16, discoGB: 512, discoTipo: 'SSD', checks: { t18: true }, versiones: { so: 'Windows 11 Pro 26H2 (compilación 26200)', antivirus: 'ESET NOD32 Antivirus 18.0.12', chrome: '141.0.7390.65' } })];
  useDet('DET-VER');
  var stashVer = window._detectedVersiones;
  document.getElementById('fUser').value = 'Ana';
  document.getElementById('fTec').value = 'Test User';
  document.getElementById('btnAdd')._h.click[0]();
  var savedVer = state.preparations[state.preparations.length - 1];
  var cardVer = cardHtml(savedVer);
  console.log('AP4) versiones en el guardado:', !!stashVer && stashVer.so === 'Windows 11 Pro 26H2 (compilación 26200)' && stashVer.antivirus === 'ESET NOD32 Antivirus 18.0.12' && stashVer.chrome === '141.0.7390.65', '| viajan a la prep:', !!savedVer && savedVer.versiones.so === 'Windows 11 Pro 26H2 (compilación 26200)' && savedVer.versiones.antivirus === 'ESET NOD32 Antivirus 18.0.12' && savedVer.versiones.chrome === '141.0.7390.65', '| y suben a la nube:', upVer.length === 1 && upVer[0].versiones.chrome === '141.0.7390.65', '| tarjeta muestra el bloque:', cardVer.includes('Versiones detectadas: SO: Windows 11 Pro 26H2') && cardVer.includes('Antivirus: ESET NOD32 Antivirus 18.0.12') && cardVer.includes('Chrome: 141.0.7390.65'), '| hardware en tarjeta:', cardVer.includes('Procesador: Intel Core i7-10700 • RAM: 16 GB • Disco: 512 GB SSD'));
  // AP4b: solo una versión conocida muestra solo esa; sin versiones no hay bloque.
  var pParc = mkPrep({ versiones: { so: '', antivirus: '', chrome: '141.0.7390.65' } });
  var cardParc = cardHtml(pParc);
  console.log('AP4b) solo Chrome muestra solo Chrome:', cardParc.includes('Versiones detectadas: Chrome: 141.0.7390.65') && cardParc.indexOf('SO: Windows') === -1 && cardParc.indexOf('Antivirus: ESET') === -1, '| sin versiones no hay bloque:', cardHtml(mkPrep()).indexOf('Versiones detectadas') === -1);
  // AP5: discoTipo HDD/SSD/NVMe viaja a la prep y se muestra.
  var pHdd = mkPrep({ equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'X', serie: 'S', inventario: '1', cpu: 'Intel Core i5-1135G7', ramGB: 8, discoGB: 1000, discoTipo: 'HDD' } });
  var pSsd = mkPrep({ equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'X', serie: 'S', inventario: '1', cpu: 'Intel Core i5-1135G7', ramGB: 8, discoGB: 512, discoTipo: 'SSD' } });
  var pNv = mkPrep({ equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'X', serie: 'S', inventario: '1', cpu: 'Intel Core i5-1135G7', ramGB: 8, discoGB: 256, discoTipo: 'NVMe' } });
  var backHdd = prepFromCloud(prepToCloudDoc(pHdd));
  console.log('AP5) discoTipo viaja a la nube y vuelve:', prepToCloudDoc(pHdd).equipo.discoTipo === 'HDD' && backHdd.equipo.discoTipo === 'HDD' && prepFromCloud(prepToCloudDoc(pNv)).equipo.discoTipo === 'NVMe', '| tarjeta HDD:', cardHtml(pHdd).includes('Disco: 1000 GB HDD'), '| SSD:', cardHtml(pSsd).includes('Disco: 512 GB SSD'), '| NVMe:', cardHtml(pNv).includes('Disco: 256 GB NVMe'), '| sin datos no hay línea:', cardHtml(mkPrep()).indexOf('Procesador:') === -1);
  // AP6: hardware, versiones, IP y AnyDesk en PDF, WhatsApp y Excel.
  var pFull = mkPrep({ equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'Inspiron 3501', serie: 'S1', inventario: '100', hostname: 'PC-01', cpu: 'Intel Core i7-10700', ramGB: 16, discoGB: 512, discoTipo: 'SSD', ip: '192.168.1.45', ipTipo: 'Dinámica', anydeskId: '123456789', anydeskAlias: 'Oficina' }, versiones: { so: 'Windows 11 Pro 26H2 (compilación 26200)', antivirus: 'ESET NOD32 Antivirus 18.0.12', chrome: '141.0.7390.65' } });
  var pdfTxt = Buffer.from(await buildPdf(pFull).arrayBuffer()).toString('latin1');
  var waOne = waTextOne(pFull);
  var waAll = waTextAll([pFull]);
  var xlsxTxt = Buffer.from(await buildXlsx([pFull]).arrayBuffer()).toString('latin1');
  var pdfNeed = ['Procesador: Intel Core i7-10700', 'RAM: 16 GB', 'Disco: 512 GB SSD', 'SO: Windows 11 Pro 26H2', 'Antivirus: ESET NOD32 Antivirus 18.0.12', 'Chrome: 141.0.7390.65', 'IP: 192.168.1.45', 'AnyDesk: 123 456 789'];
  console.log('AP6) PDF con hardware, versiones, IP y AnyDesk:', pdfNeed.every(function (s) { return pdfTxt.indexOf(s) !== -1; }), '| WhatsApp individual:', pdfNeed.every(function (s) { return waOne.indexOf(s) !== -1; }) && waOne.indexOf('Versiones detectadas:') !== -1, '| WhatsApp general:', waAll.indexOf('Procesador: Intel Core i7-10700') !== -1 && waAll.indexOf('AnyDesk: 123 456 789') !== -1 && waAll.indexOf('Versiones detectadas:') !== -1, '| Excel con columnas y valores:', ['CPU', 'RAM', 'Disco', 'IP', 'AnyDesk', '16 GB', '512 GB SSD', '192.168.1.45', '123 456 789'].every(function (s) { return xlsxTxt.indexOf(s) !== -1; }));
  // AP7: IP dinámica (dhcp) e IP estática viajan con 'Usar este equipo'.
  detectados = [mkDet2({ id: 'DET-IP-DIN', serie: 'DET-IP-DIN', ip: '192.168.1.45', ipTipo: 'Dinámica' })];
  useDet('DET-IP-DIN');
  document.getElementById('fUser').value = 'Ana';
  document.getElementById('fTec').value = 'Test User';
  document.getElementById('btnAdd')._h.click[0]();
  var savedIpD = state.preparations[state.preparations.length - 1];
  detectados = [mkDet2({ id: 'DET-IP-EST', serie: 'DET-IP-EST', ip: '10.0.0.20', ipTipo: 'Estática' })];
  useDet('DET-IP-EST');
  document.getElementById('fUser').value = 'Luis';
  document.getElementById('fTec').value = 'Test User';
  document.getElementById('btnAdd')._h.click[0]();
  var savedIpE = state.preparations[state.preparations.length - 1];
  console.log('AP7) IP dinámica viaja a la prep:', savedIpD.equipo.ip === '192.168.1.45' && savedIpD.equipo.ipTipo === 'Dinámica', '| tarjeta dinámica:', cardHtml(savedIpD).includes('IP: 192.168.1.45 (Dinámica)'), '| IP estática viaja:', savedIpE.equipo.ip === '10.0.0.20' && savedIpE.equipo.ipTipo === 'Estática', '| tarjeta estática:', cardHtml(savedIpE).includes('IP: 10.0.0.20 (Estática)'), '| nube guarda y restaura IP:', prepFromCloud(prepToCloudDoc(savedIpD)).equipo.ip === '192.168.1.45' && prepFromCloud(prepToCloudDoc(savedIpD)).equipo.ipTipo === 'Dinámica');
  // AP7b: sin IPv4 no se muestra nada; solo IP sin tipo muestra solo la IP;
  // la interfaz por defecto ya la elige el detector: el teléfono toma doc.ip tal cual.
  detectados = [mkDet2({ id: 'DET-IP-NO', serie: 'DET-IP-NO' })];
  useDet('DET-IP-NO');
  document.getElementById('fUser').value = 'Ana';
  document.getElementById('fTec').value = 'Test User';
  document.getElementById('btnAdd')._h.click[0]();
  var savedIpN = state.preparations[state.preparations.length - 1];
  var cardIpSolo = cardHtml(mkPrep({ equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'X', serie: 'S', inventario: '1', ip: '192.168.1.99' } }));
  detectados = [mkDet2({ id: 'DET-IP-DEF', serie: 'DET-IP-DEF', ip: '192.168.1.45', ipTipo: 'Dinámica' })];
  renderDetectados();
  var detIpHtml = document.getElementById('detList').innerHTML;
  console.log('AP7b) sin IPv4 no se muestra nada:', savedIpN.equipo.ip === '' && cardHtml(savedIpN).indexOf('IP:') === -1, '| solo IP sin tipo muestra solo la IP:', cardIpSolo.includes('IP: 192.168.1.99') && cardIpSolo.indexOf('(Dinámica)') === -1 && cardIpSolo.indexOf('(Estática)') === -1, '| tarjeta del detectado con la IP por defecto:', detIpHtml.includes('IP: 192.168.1.45 (Dinámica)'));
  // AP8: AnyDesk viaja a la prep y se muestra (o no se muestra si no hay).
  detectados = [mkDet2({ id: 'DET-AD', serie: 'DET-AD', anydeskId: '123456789', anydeskAlias: 'Oficina-Gerardo' })];
  renderDetectados();
  var detAdHtml = document.getElementById('detList').innerHTML;
  useDet('DET-AD');
  document.getElementById('fUser').value = 'Ana';
  document.getElementById('fTec').value = 'Test User';
  document.getElementById('btnAdd')._h.click[0]();
  var savedAd = state.preparations[state.preparations.length - 1];
  console.log('AP8) AnyDesk viaja a la prep:', savedAd.equipo.anydeskId === '123456789' && savedAd.equipo.anydeskAlias === 'Oficina-Gerardo', '| agrupado 123 456 789:', anydeskDisplay('123456789') === '123 456 789', '| tarjeta de la prep:', cardHtml(savedAd).includes('AnyDesk: 123 456 789 (Oficina-Gerardo)'), '| tarjeta del detectado:', detAdHtml.includes('AnyDesk: 123 456 789'), '| sin AnyDesk no se muestra nada:', cardHtml(mkPrep()).indexOf('AnyDesk:') === -1);
  // AP9: escritorio (.exe) siempre pide iniciar sesión al abrirse.
  var orderDesk = [];
  var signOutDesk = [];
  global.Cloud.signOut = async function () { orderDesk.push('signOut'); signOutDesk.push(1); };
  global.Cloud.init = async function () { return true; };
  var authCbDesk = null;
  global.Cloud.onAuth = function (cb) { orderDesk.push('onAuth'); authCbDesk = cb; };
  global.Cloud.isInitialized = async function () { return true; };
  global.Desktop = {};
  CLOUD_ENABLED = true;
  _authReady = false;
  await boot();
  await sleep(20);
  var deskBootOk = signOutDesk.length === 1 && orderDesk.join(',') === 'signOut,onAuth' && document.getElementById('loginView').hidden === false && document.getElementById('mainApp').hidden === true && document.getElementById('appHeader').hidden === true;
  await authCbDesk(null);
  console.log('AP9) escritorio: signOut al arrancar antes de escuchar auth:', deskBootOk, '| muestra el login, no la interfaz:', document.getElementById('loginView').hidden === false && document.getElementById('mainApp').hidden === true && _authReady === true, '| huella y recordar ocultos:', document.getElementById('btnBiometric').hidden === true && document.getElementById('loginRememberRow').hidden === true && document.getElementById('loginRemember').checked === false);
  // AP9b: si el signOut falla, igual muestra el login sin romperse.
  orderDesk.length = 0; signOutDesk.length = 0;
  global.Cloud.signOut = async function () { signOutDesk.push(1); throw new Error('sin red'); };
  _authReady = false;
  await boot();
  await sleep(20);
  await authCbDesk(null);
  console.log('AP9b) escritorio: si signOut falla, igual llega al login:', signOutDesk.length === 1 && document.getElementById('loginView').hidden === false && _authReady === true);
  global.Desktop = undefined;
  // AP9c: teléfono sin Desktop: sin signOut forzado, huella y recordar como siempre.
  var signOutTel = [];
  global.Cloud.signOut = async function () { signOutTel.push(1); };
  global.Capacitor = { Plugins: { NativeBiometric: { isAvailable: async function () { return { isAvailable: true }; }, getCredentials: async function () { return { username: 'u', password: 'p' }; } } } };
  _authReady = false;
  await boot();
  await sleep(30);
  await authCbDesk(null);
  console.log('AP9c) teléfono: sin signOut forzado:', signOutTel.length === 0, '| huella visible con credencial guardada:', document.getElementById('btnBiometric').hidden === false, '| recordar visible:', document.getElementById('loginRememberRow').hidden === false, '| y llega al login:', document.getElementById('loginView').hidden === false && _authReady === true);
  global.Capacitor = undefined;
  global.Cloud.signOut = async function () {};


  // AQ0: reportDetected (firebase.js) usa machineId como id y resetea usado/detectadoEn.
  var repMatch = fb.match(/async function reportDetected\(info\) \{[\s\S]*?\n\}/);
  var __savedDet = [];
  var reportDetected = repMatch ? new Function('db', 'doc', 'setDoc', repMatch[0] + '\nreturn reportDetected;')({}, function (db, col, id) { return { col: col, id: id }; }, async function (ref, data, opts) { __savedDet.push([ref, data, opts]); }) : null;
  var beforeAq = Date.now();
  await reportDetected({ machineId: 'SERIE123', hostname: 'PC-01', marca: 'HP', modelo: 'EliteDesk', serie: 'SERIE123', detectadoEn: beforeAq - 86400000, detectadoPor: 'Gerardo', usado: true });
  var saveAq1 = __savedDet[0];
  __savedDet.length = 0;
  await reportDetected({ machineId: 'PC-02-AABBCCDDEEFF', hostname: 'PC-02', serie: '', detectadoEn: beforeAq - 3600000, usado: true });
  var saveAq2 = __savedDet[0];
  __savedDet.length = 0;
  await reportDetected({ hostname: 'PC-03', serie: 'SERIE789', detectadoEn: beforeAq - 60000 });
  var saveAq3 = __savedDet[0];
  __savedDet.length = 0;
  await reportDetected({ hostname: 'PC-04', detectadoEn: 1700000000000 });
  var saveAq4 = __savedDet[0];
  console.log('AQ0) reportDetected extraído:', !!reportDetected, '| machineId por serie como id:', saveAq1[0].id === 'SERIE123' && saveAq1[1].machineId === 'SERIE123', '| machineId por hostname+MAC como id:', saveAq2[0].id === 'PC-02-AABBCCDDEEFF', '| sin machineId, serie como id:', saveAq3[0].id === 'SERIE789', '| sin serie, hostname+detectadoEn:', saveAq4[0].id === 'PC-04-1700000000000', '| re-detectar resetea usado:', saveAq1[1].usado === false && saveAq2[1].usado === false, '| detectadoEn es ahora:', saveAq1[1].detectadoEn >= beforeAq && saveAq1[1].detectadoEn <= Date.now(), '| merge:', saveAq1[2] && saveAq1[2].merge === true, '| bundle trae el machineId:', fbBundle.includes('machineId'));
  // AQ1: el botón se bloquea con detección pendiente de ESTA máquina.
  doLogin('usuario');
  CLOUD_ENABLED = true;
  cloudUser = { uid: 'u1', email: 'test@checklist.local', nombre: 'Test User' };
  var btnAq = document.getElementById('btnDetectar');
  global.Desktop = { getMachineId: async function () { return 'SERIE-AAA'; }, detect: async function () { return {}; } };
  await loadMachineId();
  var midOk = machineId === 'SERIE-AAA';
  detectados = [{ id: 'SERIE-AAA', hostname: 'PC-AAA', marca: 'HP', modelo: 'EliteDesk', serie: 'SERIE-AAA', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: false }];
  renderDetectados();
  var blockedOk = btnAq.disabled === true && btnAq.innerHTML.indexOf('Equipo detectado') !== -1;
  // AQ2: la detección de OTRA máquina no bloquea esta.
  detectados = [{ id: 'PC-OTRA-AABBCCDDEEFF', hostname: 'PC-OTRA', marca: 'Dell', modelo: 'OptiPlex', serie: 'OTRA1', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Alejandro', usado: false }];
  renderDetectados();
  var otherOk = btnAq.disabled === false && btnAq.innerHTML.indexOf('Equipo detectado') === -1;
  console.log('AQ1) machineId de esta PC:', midOk, '| pendiente de esta máquina bloquea el botón:', blockedOk, '| AQ2) pendiente de otra máquina no bloquea:', otherOk);
  // AQ3: al usar o descartar la entrada, el botón se vuelve a habilitar.
  detectados = [{ id: 'SERIE-AAA', hostname: 'PC-AAA', marca: 'HP', modelo: 'EliteDesk', serie: 'SERIE-AAA', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: false }];
  renderDetectados();
  var wasBlocked = btnAq.disabled === true;
  detectados = [{ id: 'SERIE-AAA', hostname: 'PC-AAA', marca: 'HP', modelo: 'EliteDesk', serie: 'SERIE-AAA', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: true }];
  renderDetectados();
  var unblockedUse = btnAq.disabled === false && btnAq.innerHTML.indexOf('Equipo detectado') === -1;
  detectados = [{ id: 'SERIE-AAA', hostname: 'PC-AAA', marca: 'HP', modelo: 'EliteDesk', serie: 'SERIE-AAA', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: false }];
  renderDetectados();
  detectados = [];
  renderDetectados();
  var unblockedDel = btnAq.disabled === false && btnAq.innerHTML.indexOf('Detectar este equipo') !== -1;
  console.log('AQ3) bloqueado antes de usar:', wasBlocked, '| al marcar usado se habilita:', unblockedUse, '| al descartar se habilita y vuelve la etiqueta:', unblockedDel);
  // AQ4: con el botón bloqueado, hacer clic no vuelve a detectar; desbloqueado sí.
  var repAq = [];
  global.Cloud.reportDetected = async function (info) { repAq.push(info); };
  detectados = [{ id: 'SERIE-AAA', hostname: 'PC-AAA', marca: 'HP', modelo: 'EliteDesk', serie: 'SERIE-AAA', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: false }];
  renderDetectados();
  document.getElementById('btnDetectar')._h.click[0]();
  await sleep(20);
  var noRedetect = repAq.length === 0;
  detectados = [];
  renderDetectados();
  document.getElementById('btnDetectar')._h.click[0]();
  await sleep(20);
  var redetectOk = repAq.length === 1 && repAq[0].detectadoPor === 'Test User';
  console.log('AQ4) bloqueado no re-detecta:', noRedetect, '| desbloqueado sí detecta con el técnico:', redetectOk);
  // AQ5: sin getMachineId (o si falla) no hay bloqueo y nada se rompe.
  global.Desktop = { detect: async function () { return {}; } };
  await loadMachineId();
  var noMid = machineId === null;
  detectados = [{ id: 'SERIE-AAA', hostname: 'PC-AAA', marca: 'HP', modelo: 'EliteDesk', serie: 'SERIE-AAA', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: false }];
  renderDetectados();
  var noBlockNoMid = btnAq.disabled === false;
  global.Desktop = { getMachineId: async function () { throw new Error('sin detector'); }, detect: async function () { return {}; } };
  await loadMachineId();
  var noMidErr = machineId === null;
  renderDetectados();
  var noBlockErr = btnAq.disabled === false;
  global.Desktop = undefined;
  console.log('AQ5) sin getMachineId no hay machineId:', noMid, '| y no bloquea:', noBlockNoMid, '| si getMachineId falla no hay machineId:', noMidErr, '| y no bloquea ni rompe:', noBlockErr);
  // AQ6: la suscripción de detectados actualiza el botón al llegar cambios.
  global.Desktop = { getMachineId: async function () { return 'SERIE-AAA'; }, detect: async function () { return {}; } };
  var detCbAq = null;
  global.Cloud.getUserDoc = async function () { return { activo: true, rol: 'usuario', nombre: 'Test User', email: 'test@checklist.local' }; };
  global.Cloud.isInitialized = async function () { return true; };
  global.Cloud.getAllRenta = async function () { return []; };
  global.Cloud.upsertRenta = async function () {};
  global.Cloud.getAllPreparations = async function () { return []; };
  global.Cloud.upsertPrep = async function () {};
  global.Cloud.subscribeRenta = function () { return function () {}; };
  global.Cloud.subscribePreparations = function () { return function () {}; };
  global.Cloud.subscribeDetectados = function (cb) { detCbAq = cb; return function () {}; };
  global.Cloud.subscribePresence = function () { return function () {}; };
  global.Cloud.subscribeChat = function () { return function () {}; };
  global.Cloud.subscribeDm = function () { return function () {}; };
  global.Cloud.heartbeat = function () {};
  global.Cloud.pruneChat = function () {};
  global.Cloud.clearPresence = function () {};
  global.Cloud.listUsers = async function () { return []; };
  localStorage.setItem('checklist-soporte-migrado-v2:u1', '1');
  localStorage.setItem('checklist-soporte-migrado-preps-v1:u1', '1');
  state.preparations = [];
  state.renta = [];
  await onAuthChanged({ uid: 'u1', email: 'test@checklist.local' });
  await sleep(20);
  var subOk = typeof detCbAq === 'function' && machineId === 'SERIE-AAA';
  detCbAq([{ id: 'SERIE-AAA', hostname: 'PC-AAA', marca: 'HP', modelo: 'EliteDesk', serie: 'SERIE-AAA', tipo: 'Desktop', detectadoEn: Date.now(), detectadoPor: 'Gerardo', creadoPor: 'u1', usado: false }]);
  var subBlocked = btnAq.disabled === true && btnAq.innerHTML.indexOf('Equipo detectado') !== -1;
  detCbAq([]);
  var subUnblocked = btnAq.disabled === false;
  global.Desktop = undefined;
  console.log('AQ6) suscripción llega y machineId cargado:', subOk, '| pendiente de esta máquina bloquea:', subBlocked, '| al vaciarse se desbloquea:', subUnblocked);


  // AR0: versión 2.5.5 en los lugares visibles y 0 de 2.5.4 en todo el html.
  var n271 = (html.match(/2\.5\.49/g) || []).length;
  console.log('AR0) versión 2.5.49 visible:', html.includes('Versión 2.5.49') && html.includes('Versión: 2.5.49'), '| 0 de 2.5.48:', !html.includes('2.5.48'), '| ocurrencias 2.5.49:', n271 === 3);
  // AR1: formReady / botón Guardar (2.3.5, sin cambios): solo modelo, serie o
  // usuario habilitan Guardar. Marca, inventario, hostname, área, correo y
  // analista NO habilitan por sí solos: si Gerardo llenó solo esos campos,
  // el botón sigue deshabilitado con el hint 'Completa al menos el modelo...'.
  // Eso explica el reporte de "no se puede editar/guardar" sin que haya bug.
  var setF = function (id, v) { document.getElementById(id).value = v; };
  var allForm = ['fMarca', 'fModelo', 'fSerie', 'fInv', 'fHostname', 'fTec', 'fUser', 'fArea', 'fCorreo'];
  allForm.forEach(function (id) { setF(id, ''); });
  updateSaveBtn();
  var disVacio = document.getElementById('btnAdd').disabled === true && formReady() === false;
  setF('fMarca', 'HP'); setF('fInv', '100'); setF('fHostname', 'PC-01');
  setF('fArea', 'Soporte'); setF('fCorreo', 'a@empresa.com'); setF('fTec', 'Juan Pérez');
  updateSaveBtn();
  var disSoloOtros = document.getElementById('btnAdd').disabled === true && formReady() === false;
  var hintOtros = document.getElementById('saveHint').textContent.indexOf('Completa al menos el modelo') === 0;
  setF('fModelo', '   '); updateSaveBtn();
  var disBlancos = document.getElementById('btnAdd').disabled === true && formReady() === false;
  setF('fModelo', 'ProBook 440'); updateSaveBtn();
  var enModelo = document.getElementById('btnAdd').disabled === false && formReady() === true;
  setF('fModelo', ''); setF('fSerie', 'S-123'); updateSaveBtn();
  var enSerie = document.getElementById('btnAdd').disabled === false && formReady() === true;
  setF('fSerie', ''); setF('fUser', 'Ana'); updateSaveBtn();
  var enUser = document.getElementById('btnAdd').disabled === false && formReady() === true;
  var hintListo = document.getElementById('saveHint').textContent.indexOf('Datos listos') === 0;
  allForm.forEach(function (id) { setF(id, ''); });
  updateSaveBtn();
  console.log('AR1) Guardar deshabilitado vacío:', disVacio, '| solo marca/inv/host/área/correo/analista:', disSoloOtros, '| hint pide modelo/serie/usuario:', hintOtros, '| solo espacios no habilita:', disBlancos, '| habilita con modelo:', enModelo, '| con serie:', enSerie, '| con usuario:', enUser, '| hint cambia a Datos listos:', hintListo);
  // AR2: NO existe edición de un equipo ya guardado (2.3.5). No hay botón ni
  // handler de edición en la tarjeta: sin data-edit-prep, sin editPrep, sin
  // 'Editar equipo' en el html ni en el script renderizado. Las acciones de
  // la tarjeta son solo: Listo, Entregado, Quitar listo, Reabrir, + Punto
  // extra, PDF, ¿Qué falta?, Excel, WhatsApp, Resumen IA, correo, Reasignar
  // (admin) y Eliminar (admin). Lo único que cambia la asignación es
  // Reasignar, que solo cambia el nombre y BORRA área y correo (doReassign).
  // (289: «Editar equipo» sí existe, pero en Inventarios; en Por
  // preparar sigue sin haber edición de un equipo ya guardado.)
  var noEditHtml = html.indexOf('data-edit-prep') === -1 && html.indexOf('editPrep') === -1;
  var noEditSrc = SRC.indexOf('data-edit-prep') === -1 && SRC.indexOf('editPrep') === -1;
  var cardHas = function (a) { return SRC.indexOf(a) !== -1; };
  var cardActions = cardHas("data-ready=") && cardHas("data-deliver=") && cardHas("data-unready=") && cardHas("data-reopen=") && cardHas("data-add-extra=") && cardHas("data-pdf=") && cardHas("data-xlsx=") && cardHas("data-wa=") && cardHas("data-mail=") && cardHas("data-reassign=") && cardHas("data-del-prep=");
  var reassignWipes = SRC.indexOf("prep.usuario.nombre = a; prep.usuario.area = ''; prep.usuario.correo = '';") !== -1;
  console.log('AR2) sin edición en html:', noEditHtml, '| sin edición en script:', noEditSrc, '| acciones de tarjeta completas (sin editar):', cardActions, '| Reasignar cambia solo nombre y borra área/correo:', reassignWipes);

  // AS0-AS3: camino 'Usar este equipo' (2.3.5). La prueba de escritura de
  // la 2.3.4 solo abrió el formulario EN BLANCO (btnShowNew); aquí se
  // recorre Detectar -> panel -> 'Usar este equipo' -> formulario, con
  // un target realista hecho a mano (closest/getAttribute), NO fakeClick:
  // el clic se dispara por el handler de #detList como en AN1/AO2.
  // OJO: en este harness invocar _h.click[0]() ejecuta el handler aunque
  // el botón esté disabled, así que la habilitación de Guardar se
  // comprueba leyendo btnAdd.disabled, no por que el clic funcione.
  doLogin('usuario');
  CLOUD_ENABLED = true;
  cloudUser = { uid: 'u1', email: 'test@checklist.local', nombre: 'Test User' };
  var markedAS = [];
  global.Cloud.markDetectadoUsado = async function (id) { markedAS.push(id); };
  var upAS = [];
  global.Cloud.upsertPrep = async function (d) { upAS.push(d); };
  var detAS = { id: 'AS-DET', hostname: 'PC-AS', marca: 'HP', modelo: 'EliteDesk 800', serie: 'AS-DET', cpu: 'Intel Core i7-10700', ramGB: 16, discoGB: 512, so: 'Windows 11 Pro', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: false, checks: { t18: true, t8: 'Office 365' }, detalles: { officeDetectado: true, escritorioRutas: ['C:\\Users\\gerardo\\Desktop', 'C:\\Users\\gerardo\\OneDrive - Empresa\\Desktop'], atajosVistos: 3 }, versiones: { so: 'Windows 11 Pro 26H2 (compilación 26200)' } };
  ['fTipo', 'fMarca', 'fModelo', 'fSerie', 'fInv', 'fHostname', 'fTec', 'fUser', 'fArea', 'fCorreo'].forEach(function (id) { document.getElementById(id).value = ''; });
  window._detectedChecks = null; window._detectedDetalles = null; window._detectedVersiones = null; window._detectedHardware = null;
  document.getElementById('detBox').hidden = false;
  document.getElementById('newBox').hidden = true;
  detectados = [detAS];
  renderDetectados();
  document.getElementById('detList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-det-use]' ? { getAttribute: function () { return 'AS-DET'; } } : null; } } });
  var asFilled = document.getElementById('fTipo').value === 'Desktop' && document.getElementById('fMarca').value === 'HP' && document.getElementById('fModelo').value === 'EliteDesk 800' && document.getElementById('fSerie').value === 'AS-DET' && document.getElementById('fHostname').value === 'PC-AS';
  var asPanels = document.getElementById('detBox').hidden === true && document.getElementById('newBox').hidden === false;
  var asStash = window._detectedChecks && window._detectedChecks.t18 === true && window._detectedChecks.t8 === 'Office 365' && window._detectedDetalles && window._detectedDetalles.officeDetectado === true && window._detectedVersiones && window._detectedVersiones.so === 'Windows 11 Pro 26H2 (compilación 26200)' && window._detectedHardware && window._detectedHardware.cpu === 'Intel Core i7-10700';
  var asMarked = markedAS.indexOf('AS-DET') !== -1;
  var asSaveOn = document.getElementById('btnAdd').disabled === false && formReady() === true;
  var asHint = document.getElementById('saveHint').textContent.indexOf('Datos listos') === 0;
  console.log('AS0) Usar llena el formulario:', asFilled, '| cierra detBox y abre newBox:', asPanels, '| stash checks/detalles/versiones/hardware:', asStash, '| marca usado:', asMarked, '| Guardar habilitado con modelo/serie detectados:', asSaveOn, '| hint Datos listos:', asHint);
  // AS1: los campos de inventario, usuario, área y correo aceptan tecleo
  // y lo conservan. En el html son <input> planos, sin disabled ni
  // readonly; en el harness el tecleo se modela asignando .value y, para
  // fUser, disparando su listener 'input' real (updateSaveBtn).
  document.getElementById('fInv').value = 'INV-777';
  document.getElementById('fUser').value = 'Ana Pérez';
  document.getElementById('fArea').value = 'Soporte';
  document.getElementById('fCorreo').value = 'ana@empresa.com';
  document.getElementById('fUser')._h.input[0]();
  var asTyped = document.getElementById('fInv').value === 'INV-777' && document.getElementById('fUser').value === 'Ana Pérez' && document.getElementById('fArea').value === 'Soporte' && document.getElementById('fCorreo').value === 'ana@empresa.com';
  var asNotDis = ['fInv', 'fUser', 'fArea', 'fCorreo'].every(function (id) { return document.getElementById(id).disabled === false; });
  var asNotDisHtml = ['fInv', 'fUser', 'fArea', 'fCorreo'].every(function (id) { return html.indexOf('id="' + id + '" disabled') === -1 && html.indexOf('id="' + id + '" readonly') === -1; });
  var asSaveStill = document.getElementById('btnAdd').disabled === false && formReady() === true;
  console.log('AS1) inventario/usuario/área/correo aceptan tecleo y lo conservan:', asTyped, '| ninguno deshabilitado:', asNotDis, '| sin disabled/readonly en el html:', asNotDisHtml, '| Guardar sigue habilitado tras teclear:', asSaveStill);
  // AS2: un render() disparado por la suscripción de detectados NO borra
  // lo tecleado ni cierra el formulario. Se usa el callback vivo de la
  // suscripción (detCbAq, de AQ6): llega el eco de usado=true, que
  // re-renderiza detList, y luego render() completo.
  var asCbLive = typeof detCbAq === 'function';
  if (asCbLive) detCbAq([Object.assign({}, detAS, { usado: true })]);
  var asDetGone = document.getElementById('detList').innerHTML.indexOf('PC-AS') === -1;
  render();
  var asTypedKept = document.getElementById('fInv').value === 'INV-777' && document.getElementById('fUser').value === 'Ana Pérez' && document.getElementById('fArea').value === 'Soporte' && document.getElementById('fCorreo').value === 'ana@empresa.com' && document.getElementById('fModelo').value === 'EliteDesk 800' && document.getElementById('fSerie').value === 'AS-DET';
  var asFormOpen = document.getElementById('newBox').hidden === false && document.getElementById('detBox').hidden === true;
  var asSaveKept = document.getElementById('btnAdd').disabled === false;
  console.log('AS2) callback de suscripción vivo:', asCbLive, '| el usado desaparece del panel:', asDetGone, '| lo tecleado y lo detectado se conservan tras render():', asTypedKept, '| el formulario sigue abierto:', asFormOpen, '| Guardar sigue habilitado:', asSaveKept);
  // AS3: Guardar conserva inventario/usuario/área/correo + autoDetectado.
  // Se vuelve a comprobar btnAdd.disabled ANTES de pulsar: el handler
  // del harness no respeta disabled, así que el clic solo no probaría nada.
  var asCanSave = document.getElementById('btnAdd').disabled === false;
  var nBeforeAS = state.preparations.length;
  upAS.length = 0;
  document.getElementById('btnAdd')._h.click[0]();
  var savedAS = state.preparations[state.preparations.length - 1];
  var asSaved = state.preparations.length === nBeforeAS + 1 && !!savedAS && savedAS.equipo.inventario === 'INV-777' && savedAS.usuario.nombre === 'Ana Pérez' && savedAS.usuario.area === 'Soporte' && savedAS.usuario.correo === 'ana@empresa.com' && savedAS.equipo.modelo === 'EliteDesk 800' && savedAS.equipo.serie === 'AS-DET' && savedAS.equipo.hostname === 'PC-AS' && savedAS.checks.t18 === true && savedAS.checks.t8 === 'Office 365' && savedAS.autoDetectado.join(',') === 't8,t18';
  var asCloud = upAS.length === 1 && upAS[0].autoDetectado.join(',') === 't8,t18' && upAS[0].equipo.inventario === 'INV-777' && upAS[0].usuario.correo === 'ana@empresa.com';
  var asStashClean = window._detectedChecks === null && window._detectedDetalles === null && window._detectedVersiones === null && window._detectedHardware === null;
  var asClosed = document.getElementById('newBox').hidden === true;
  console.log('AS3) Guardar habilitado antes de pulsar:', asCanSave, '| guardado conserva inventario/usuario/área/correo + autoDetectado:', asSaved, '| sube a la nube igual:', asCloud, '| stash limpio tras guardar:', asStashClean, '| el formulario se cierra:', asClosed);
  // AS4: línea 'Escritorio revisado' en la tarjeta del detectado.
  var mkDetAS = function (over) { return Object.assign({ id: 'AS-ESC', hostname: 'PC-ESC', marca: 'HP', modelo: 'EliteDesk', serie: 'AS-ESC', tipo: 'Desktop', detectadoEn: Date.now(), detectadoPor: 'Gerardo', usado: false }, over || {}); };
  detectados = [mkDetAS({ detalles: { escritorioRutas: ['C:\\Users\\gerardo\\Desktop', 'C:\\Users\\gerardo\\OneDrive - Empresa\\Desktop'], atajosVistos: 3 } })];
  renderDetectados();
  var hEscA = document.getElementById('detList').innerHTML;
  var asEscA = hEscA.indexOf('Escritorio revisado: C:\\Users\\gerardo\\Desktop, C:\\Users\\gerardo\\OneDrive - Empresa\\Desktop') !== -1 && hEscA.indexOf('· 3 atajos vistos') !== -1;
  detectados = [mkDetAS({ detalles: { escritorioRutas: ['D:\\Escritorio'] } })];
  renderDetectados();
  var hEscB = document.getElementById('detList').innerHTML;
  var asEscB = hEscB.indexOf('Escritorio revisado: D:\\Escritorio') !== -1 && hEscB.indexOf('atajos vistos') === -1;
  detectados = [mkDetAS({ detalles: { atajosVistos: 5 } })];
  renderDetectados();
  var hEscC = document.getElementById('detList').innerHTML;
  var asEscC = hEscC.indexOf('Atajos vistos: 5') !== -1 && hEscC.indexOf('Escritorio revisado') === -1;
  detectados = [mkDetAS({ detalles: { escritorioRutas: ['C:\\Users\\x\\Desktop'], atajosVistos: 0 } })];
  renderDetectados();
  var hEscD = document.getElementById('detList').innerHTML;
  var asEscD = hEscD.indexOf('Escritorio revisado: C:\\Users\\x\\Desktop') !== -1 && hEscD.indexOf('· 0 atajos vistos') !== -1;
  console.log('AS4) rutas + conteo:', asEscA, '| solo rutas (sin conteo):', asEscB, '| solo conteo:', asEscC, '| conteo 0 también se muestra:', asEscD);
  // AS5: sin esos campos no hay línea; helper y campos existen en el código.
  detectados = [mkDetAS({ detalles: {} })];
  renderDetectados();
  var hEscE = document.getElementById('detList').innerHTML;
  var asEscE = hEscE.indexOf('Escritorio revisado') === -1 && hEscE.indexOf('atajos vistos') === -1;
  detectados = [mkDetAS({ detalles: { escritorioRutas: [] } })];
  renderDetectados();
  var hEscF = document.getElementById('detList').innerHTML;
  var asEscF = hEscF.indexOf('Escritorio revisado') === -1 && hEscF.indexOf('atajos vistos') === -1;
  var asEscStatic = SRC.indexOf('escritorioLine') !== -1 && SRC.indexOf('escritorioRutas') !== -1 && SRC.indexOf('atajosVistos') !== -1 && html.indexOf('escritorioLine(d)') !== -1;
  console.log('AS5) sin detalles no hay línea:', asEscE, '| array vacío no hay línea:', asEscF, '| helper y campos en el código:', asEscStatic);

  // AT: serie nueva versión. Clic realista hecho a mano (sin fakeClick):
  // el botón lleva data-prep y su propio atributo; closest devuelve el
  // botón solo para ese selector y hasAttribute solo para ese atributo.
  function realClick(attr, prepId, itemId) {
    var btn = {
      getAttribute: function (a) { if (a === 'data-prep') return prepId; if (a === attr) return (itemId === undefined ? prepId : itemId); return null; },
      hasAttribute: function (a) { return a === attr; },
      closest: function (sel) { if (sel === '[' + attr + ']') return btn; if (sel === '[data-prep]') return btn; return null; },
      classList: { contains: function () { return false; } }
    };
    document.getElementById('list')._h.click[0]({ target: btn });
  }
  function mkPrepAT(over) { return mkPrep(Object.assign({ id: 'at2' }, over || {})); }
  // AT0: redes y fuente del SO (helpers).
  var redesVacio = redesText({}) === '' && redesLine({}) === '' && redesText({ redes: [] }) === '' && redesText({ redes: [{ nombre: 'Wi-Fi', ip: '' }] }) === '';
  var redesDos = redesText({ redes: [{ nombre: 'Wi-Fi', ip: '192.168.1.45', ipTipo: 'Dinámica' }, { nombre: 'Ethernet', ip: '10.0.0.20', ipTipo: 'Estática' }] });
  var redesOk = redesDos === 'Wi-Fi: 192.168.1.45 (Dinámica) · Ethernet: 10.0.0.20 (Estática)' && redesLine({ redes: [{ ip: '192.168.1.99' }] }) === 'Redes: 192.168.1.99';
  var osfOk = osFuenteLine({ detalles: { osFuente: 'registro' } }) === 'SO detectado por: Registro de Windows' && osFuenteLine({ detalles: { osFuente: 'cim' } }) === 'SO detectado por: CIM (WMI)' && osFuenteLine({ detalles: { osFuente: 'computerinfo' } }) === 'SO detectado por: Get-ComputerInfo' && osFuenteLine({ detalles: { osFuente: 'si' } }) === 'SO detectado por: Información del sistema' && osFuenteLine({ detalles: {} }) === '' && osFuenteLine({}) === '';
  console.log('AT0) redes: vacío nada:', redesVacio, '| dos redes con tipo:', redesOk, '| fuente del SO legible:', osfOk);
  // AT1: redes y fuente del SO en la tarjeta del detectado; viajan con 'Usar este equipo'.
  doLogin('usuario');
  CLOUD_ENABLED = true;
  cloudUser = { uid: 'u1', email: 'test@checklist.local', nombre: 'Test User' };
  var upAT = [];
  global.Cloud.upsertPrep = async function (d) { upAT.push(d); };
  global.Cloud.markDetectadoUsado = async function () {};
  var detAT = { id: 'AT-DET', hostname: 'PC-AT', marca: 'HP', modelo: 'EliteDesk 800', serie: 'AT-DET', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: false, checks: { t18: true }, detalles: { osFuente: 'registro' }, versiones: {}, ip: '192.168.1.45', ipTipo: 'Dinámica', redes: [{ nombre: 'Wi-Fi', ip: '192.168.1.45', ipTipo: 'Dinámica' }, { nombre: 'Ethernet', ip: '10.0.0.20', ipTipo: 'Estática' }] };
  detectados = [detAT];
  renderDetectados();
  var detHtmlAT = document.getElementById('detList').innerHTML;
  var detCardOk = detHtmlAT.indexOf('Redes: Wi-Fi: 192.168.1.45 (Dinámica) · Ethernet: 10.0.0.20 (Estática)') !== -1 && detHtmlAT.indexOf('SO detectado por: Registro de Windows') !== -1;
  document.getElementById('detList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-det-use]' ? { getAttribute: function () { return 'AT-DET'; } } : null; } } });
  var stashRedesOk = window._detectedHardware && Array.isArray(window._detectedHardware.redes) && window._detectedHardware.redes.length === 2 && window._detectedHardware.redes[0].ip === '192.168.1.45';
  document.getElementById('fUser').value = 'Ana';
  document.getElementById('fTec').value = 'Test User';
  upAT.length = 0;
  document.getElementById('btnAdd')._h.click[0]();
  var savedAT = state.preparations[state.preparations.length - 1];
  var savedRedesOk = !!savedAT && Array.isArray(savedAT.equipo.redes) && savedAT.equipo.redes.length === 2 && savedAT.equipo.redes[1].nombre === 'Ethernet';
  var cloudRedesOk = upAT.length === 1 && Array.isArray(upAT[0].equipo.redes) && upAT[0].equipo.redes.length === 2;
  var cardAT = cardHtml(savedAT);
  var pdfAT = Buffer.from(await buildPdf(savedAT).arrayBuffer()).toString('latin1');
  var waOneAT = waTextOne(savedAT);
  var waAllAT = waTextAll([savedAT]);
  var xlsxAT = Buffer.from(await buildXlsx([savedAT]).arrayBuffer()).toString('latin1');
  var redesEnSalidas = cardAT.indexOf('Redes: Wi-Fi: 192.168.1.45 (Dinámica)') !== -1 && pdfAT.indexOf('Redes: Wi-Fi: 192.168.1.45') !== -1 && waOneAT.indexOf('Redes: Wi-Fi: 192.168.1.45 (Dinámica)') !== -1 && waAllAT.indexOf('Redes: Wi-Fi: 192.168.1.45 (Dinámica)') !== -1 && xlsxAT.indexOf('Redes') !== -1 && xlsxAT.indexOf('192.168.1.45') !== -1 && xlsxAT.indexOf('10.0.0.20') !== -1;
  var sinRedesOk = cardHtml(mkPrep()).indexOf('Redes:') === -1 && waTextOne(mkPrep()).indexOf('Redes:') === -1;
  console.log('AT1) detectado muestra redes y fuente:', detCardOk, '| stash con redes:', stashRedesOk, '| prep guarda redes:', savedRedesOk, '| nube con redes:', cloudRedesOk, '| tarjeta/PDF/WA/Excel con redes:', redesEnSalidas, '| sin redes no se muestra nada:', sinRedesOk);
  // AT2: N/A por punto: no cuenta en el avance, no lo pide '¿Qué falta?',
  // se muestra en tarjeta/PDF/WhatsApp/Excel y se deshace; viaja a la nube.
  var reqAT = requiredItems(mkPrepAT());
  var halfChecks = {};
  reqAT.slice(0, 11).forEach(function (it) { halfChecks[it.id] = true; });
  var pNA = mkPrepAT({ checks: Object.assign({}, halfChecks) });
  var basePct = progress(pNA);
  var uncheckedId = reqAT[11].id;
  var uncheckedTxt = reqAT[11].text;
  pNA.naItems = {}; pNA.naItems[uncheckedId] = true;
  var pctNaUnchecked = progress(pNA);
  var checkedId = reqAT[0].id;
  pNA.naItems[checkedId] = true;
  var pctNaChecked = progress(pNA);
  var faltaOk = faltaPrompt(pNA).indexOf(uncheckedTxt) === -1 && faltaPrompt(mkPrepAT({ checks: halfChecks })).indexOf(uncheckedTxt) !== -1;
  var rtNA = prepFromCloud(prepToCloudDoc(pNA));
  var syncNaOk = rtNA.naItems && rtNA.naItems[uncheckedId] === true && rtNA.naItems[checkedId] === true;
  state.preparations.push(mkPrepAT({ id: 'at2b', checks: Object.assign({}, halfChecks) }));
  realClick('data-na', 'at2b', uncheckedId);
  var pNA2 = state.preparations.find(function (p) { return p.id === 'at2b'; });
  var cardNaOk = cardHtml(pNA2).indexOf('N/A') !== -1 && cardHtml(pNA2).indexOf(uncheckedTxt) !== -1;
  var pctAfterClick = progress(pNA2);
  realClick('data-na', 'at2b', uncheckedId);
  var undoOk = !pNA2.naItems[uncheckedId] && cardHtml(pNA2).indexOf('badge-na') === -1;
  var pdfNa = Buffer.from(await buildPdf(pNA).arrayBuffer()).toString('latin1');
  var waNa = waTextOne(pNA);
  var xlsxNa = Buffer.from(await buildXlsx([pNA]).arrayBuffer()).toString('latin1');
  var naEnSalidas = pdfNa.indexOf('[N/A] ' + uncheckedTxt) !== -1 && waNa.indexOf('No aplica (N/A):') !== -1 && waNa.indexOf(uncheckedTxt) !== -1 && xlsxNa.indexOf('Puntos N/A') !== -1 && xlsxNa.indexOf(uncheckedTxt) !== -1;
  console.log('AT2) avance base:', basePct === Math.round(11 / reqAT.length * 100), '| N/A sin marcar sube el avance:', pctNaUnchecked === Math.round(11 / (reqAT.length - 1) * 100), '| N/A marcado baja numerador y denominador:', pctNaChecked === Math.round(10 / (reqAT.length - 2) * 100), '| ¿Qué falta? no lo pide:', faltaOk, '| sincroniza N/A:', syncNaOk, '| tarjeta con badge N/A:', cardNaOk, '| clic N/A cambia el avance:', pctAfterClick === Math.round(11 / (reqAT.length - 1) * 100), '| tocar de nuevo lo deshace:', undoOk, '| PDF/WA/Excel con N/A:', naEnSalidas);
  // AT3: quitar por punto: se oculta, no cuenta y se restaura; viaja a la nube.
  var pQ = mkPrepAT({ id: 'at3', checks: Object.assign({}, halfChecks) });
  var qTxt = reqAT[11].text;
  var qId = reqAT[11].id;
  var baseQ = progress(pQ);
  state.preparations.push(pQ);
  realClick('data-remove-item', 'at3', qId);
  var pQ2 = state.preparations.find(function (p) { return p.id === 'at3'; });
  var cardQ = cardHtml(pQ2);
  var quitOk = cardQ.indexOf(qTxt) === -1 && cardQ.indexOf('Puntos quitados: 1') !== -1 && cardQ.indexOf('Restaurar') !== -1;
  var pctQ = progress(pQ2);
  var rtQ = prepFromCloud(prepToCloudDoc(pQ2));
  var syncQOk = rtQ.removedItems && rtQ.removedItems.indexOf(qId) !== -1;
  realClick('data-restore-removed', 'at3');
  var restOk = pQ2.removedItems.length === 0 && cardHtml(pQ2).indexOf(qTxt) !== -1 && cardHtml(pQ2).indexOf('Puntos quitados:') === -1;
  console.log('AT3) quitar oculta el punto y avisa:', quitOk, '| avance sin el punto:', pctQ === Math.round(11 / (reqAT.length - 1) * 100), '| base era:', baseQ === Math.round(11 / reqAT.length * 100), '| sincroniza quitados:', syncQOk, '| Restaurar lo devuelve:', restOk);
  // AT4: Compartir avance: texto con porcentaje y faltantes, por WhatsApp y por correo.
  var pAv = mkPrepAT({ id: 'at4', checks: Object.assign({}, halfChecks) });
  state.preparations.push(pAv);
  var txtAv = avanceText(pAv);
  var avTxtOk = txtAv.indexOf(progress(pAv) + '%') !== -1 && txtAv.indexOf('11/' + requiredItems(pAv).length + ' puntos') !== -1 && txtAv.indexOf('Falta:') !== -1 && txtAv.indexOf(reqAT[11].text) !== -1;
  var sharedAv = [];
  global.navigator.share = async function (o) { sharedAv.push(o.text); };
  realClick('data-share-avance', 'at4');
  var waAvOk = sharedAv.length === 1 && sharedAv[0] === txtAv;
  global.location.href = '';
  realClick('data-mail-avance', 'at4');
  var mailAvOk = global.location.href.indexOf('mailto:?subject=Avance') === 0 && decodeURIComponent(global.location.href).indexOf('Falta:') !== -1 && decodeURIComponent(global.location.href).indexOf(progress(pAv) + '%') !== -1;
  var fullAv = mkPrepAT({ id: 'at4f', checks: (function () { var c = {}; requiredItems(mkPrepAT({})).forEach(function (it) { c[it.id] = true; }); return c; })() });
  var noBtnFull = cardHtml(fullAv).indexOf('data-share-avance') === -1 && cardHtml(fullAv).indexOf('data-nolisto') === -1;
  var btnPart = cardHtml(pAv).indexOf('data-share-avance') !== -1 && cardHtml(pAv).indexOf('data-mail-avance') !== -1 && cardHtml(pAv).indexOf('data-nolisto') !== -1;
  console.log('AT4) texto con % y faltantes:', avTxtOk, '| WhatsApp comparte el avance:', waAvOk, '| correo abre mailto con el avance:', mailAvOk, '| a 100% no hay botones:', noBtnFull, '| con avance <100% sí:', btnPart);
  // AT5: 'No listo': marca visible, vuelve a preparación y se limpia al 100% o con 'Listo'.
  var pNL = mkPrepAT({ id: 'at5', readyAt: Date.now() - 60000, checks: Object.assign({}, halfChecks) });
  state.preparations.push(pNL);
  var upNL = [];
  global.Cloud.upsertPrep = async function (d) { upNL.push(d); };
  realClick('data-nolisto', 'at5');
  var nlOk = pNL.readyAt === null && statusOf(pNL) === 'preparacion' && !!pNL.noListo && pNL.noListo.faltan === (requiredItems(pNL).length - 11) && cardHtml(pNL).indexOf('⚠️ No listo — faltan ' + (requiredItems(pNL).length - 11) + ' puntos') !== -1 && filterStatus === 'preparacion';
  var cloudNlOk = upNL.length === 1 && !!upNL[0].noListo && upNL[0].noListo.faltan === (requiredItems(pNL).length - 11);
  var rtNL = prepFromCloud(prepToCloudDoc(pNL));
  var syncNlOk = !!rtNL.noListo && rtNL.noListo.faltan === (requiredItems(pNL).length - 11);
  var lastId = reqAT[reqAT.length - 1].id;
  var remaining = requiredItems(pNL).filter(function (it) { return !pNL.checks[it.id]; });
  remaining.slice(0, remaining.length - 1).forEach(function (it) { pNL.checks[it.id] = true; });
  document.getElementById('list')._h.change[0]({ target: { hasAttribute: function (a) { return a === 'data-check'; }, getAttribute: function (a) { return a === 'data-check' ? lastId : a === 'data-prep' ? 'at5' : null; }, checked: true } });
  var clear100Ok = progress(pNL) === 100 && !pNL.noListo;
  pNL.checks = Object.assign({}, halfChecks);
  pNL.noListo = { fecha: Date.now(), faltan: 10 };
  pNL.readyAt = null;
  realClick('data-ready', 'at5');
  var clearListoOk = !pNL.noListo && !!pNL.readyAt;
  console.log('AT5) No listo vuelve a preparación y marca:', nlOk, '| sube a la nube:', cloudNlOk, '| sincroniza:', syncNlOk, '| se limpia al 100%:', clear100Ok, '| se limpia con Listo:', clearListoOk);
  // AT6: entrega con avance <100%: panel con faltantes; 'Reabrir para
  // completar' no entrega y 'Entregar así' sí; al 100% entrega directo.
  var pE = mkPrepAT({ id: 'at6', readyAt: Date.now() - 60000, checks: Object.assign({}, halfChecks) });
  state.preparations.push(pE);
  var upE = [];
  global.Cloud.upsertPrep = async function (d) { upE.push(d); };
  realClick('data-deliver', 'at6');
  var panelOk = window._deliverConfirmFor === 'at6' && !pE.deliveredAt && upE.length === 0;
  var cardPanel = cardHtml(pE);
  var panelTxtOk = cardPanel.indexOf('Reabrir para completar') !== -1 && cardPanel.indexOf('Entregar así') !== -1 && cardPanel.indexOf(progress(pE) + '%') !== -1 && cardPanel.indexOf(reqAT[11].text) !== -1;
  realClick('data-deliver-reopen', 'at6');
  var reopenOk = !pE.deliveredAt && pE.readyAt === null && statusOf(pE) === 'preparacion' && filterStatus === 'preparacion' && window._deliverConfirmFor !== 'at6';
  realClick('data-ready', 'at6');
  realClick('data-deliver', 'at6');
  var panelAgainOk = window._deliverConfirmFor === 'at6' && !pE.deliveredAt;
  realClick('data-deliver-confirm', 'at6');
  var confirmOk = !!pE.deliveredAt && filterStatus === 'entregado' && upE.length >= 1 && !!upE[upE.length - 1].deliveredAt;
  var pF = mkPrepAT({ id: 'at6f', readyAt: Date.now() - 60000, checks: (function () { var c = {}; requiredItems(mkPrepAT({})).forEach(function (it) { c[it.id] = true; }); return c; })() });
  state.preparations.push(pF);
  window._deliverConfirmFor = null;
  upE.length = 0;
  realClick('data-deliver', 'at6f');
  var directOk = !!pF.deliveredAt && window._deliverConfirmFor !== 'at6f' && upE.length === 1;
  console.log('AT6) Entregado <100% abre el panel sin entregar:', panelOk, '| panel con % y faltantes:', panelTxtOk, '| Reabrir para completar vuelve a preparación:', reopenOk, '| el panel vuelve a salir:', panelAgainOk, '| Entregar así entrega:', confirmOk, '| al 100% entrega directo:', directOk);
  // AT7: 'Reabrir' de un entregado lo devuelve a preparación (limpia
  // deliveredAt Y readyAt), sincronizado y con filtro en preparación.
  var pR = mkPrepAT({ id: 'at7', deliveredAt: Date.now() - 60000, readyAt: Date.now() - 120000, checks: Object.assign({}, halfChecks) });
  state.preparations.push(pR);
  var upR = [];
  global.Cloud.upsertPrep = async function (d) { upR.push(d); };
  realClick('data-reopen', 'at7');
  var reOk = pR.deliveredAt === null && pR.readyAt === null && statusOf(pR) === 'preparacion' && filterStatus === 'preparacion' && upR.length === 1 && upR[0].deliveredAt === null && upR[0].readyAt === null;
  console.log('AT7) Reabrir vuelve a preparación (sin readyAt):', reOk);
  // AT8: la cadena de prepId del handler de #list incluye los botones nuevos.
  var chainOk = ['data-na', 'data-remove-item', 'data-restore-removed', 'data-share-avance', 'data-mail-avance', 'data-nolisto', 'data-deliver-reopen', 'data-deliver-confirm'].every(function (a) { return SRC.indexOf("q('" + a + "')") !== -1; });
  var btnsOk = ['data-share-avance', 'data-mail-avance', 'data-nolisto', 'data-deliver-reopen', 'data-deliver-confirm'].every(function (a) { return SRC.indexOf(a + '="') !== -1; });
  console.log('AT8) cadena prepId con botones nuevos:', chainOk, '| botones en el código:', btnsOk);

  // AU: serie nueva 2.3.7 — permisos por analista, pestañas por usuario,
  // asignación y solicitud de asignación. realClick (serie AT) reutilizado:
  // botón realista hecho a mano, sin fakeClick.
  function mkPrepAU(over) {
    var base = mkPrep({ id: 'au1', tecnicoUid: 'u1', tecnico: 'Test User' });
    return Object.assign(base, over || {});
  }
  function loginAs(uid, nombre, rol) {
    cloudUser = { uid: uid, email: nombre.toLowerCase().replace(/ /g, '') + '@checklist.local', nombre: nombre };
    cloudRole = rol || 'usuario';
    applyRoleUI();
  }
  teamUsers = [
    { uid: 'u1', nombre: 'Test User', rol: 'usuario', email: 'test@checklist.local' },
    { uid: 'uAxel', nombre: 'Axel Danyael', rol: 'usuario', email: 'axel@checklist.local' },
    { uid: 'uAle', nombre: 'Alejandro', rol: 'usuario', email: 'alejandro@checklist.local' },
  ];
  // AU0: estáticos — pestañas, selector de admin, campos nuevos en la nube.
  var au0Chips = html.includes('data-f="nuevo"') && html.includes('data-f="reasignado"') && html.includes('data-f="devuelto"');
  var au0Admin = html.includes('id="adminUserRow"') && html.includes('id="adminUserFilter"') && html.includes('Todos los usuarios');
  var au0Sync = SRC.includes("tecnicoUid: p.tecnicoUid || ''") && SRC.includes("tecnicoUid: doc.tecnicoUid || ''") &&
    SRC.includes('asignaciones: p.asignaciones || []') && SRC.includes('asignaciones: doc.asignaciones || []') &&
    SRC.includes('solicitudAsignacion: p.solicitudAsignacion || null') && SRC.includes('solicitudAsignacion: doc.solicitudAsignacion || null');
  var au0Fn = SRC.includes('function isOwnPrep') && SRC.includes('function canEditPrep') && SRC.includes('function doAssign') &&
    SRC.includes('Equipos de otros analistas (solo lectura)') && SRC.includes('data-asignar="') && SRC.includes('data-solicitar-asignacion="') && SRC.includes('data-aprobar-solicitud="');
  console.log('AU0) pestañas Nuevo/Reasignado/Devuelto:', au0Chips, '| selector Todos los usuarios:', au0Admin, '| tecnicoUid/asignaciones/solicitud en prepToCloudDoc/prepFromCloud:', au0Sync, '| helpers y botones:', au0Fn);
  // AU1: vista principal — propios primero en orden de preparación.
  loginAs('u1', 'Test User', 'usuario');
  CLOUD_ENABLED = true;
  adminViewUid = 'todos';
  var TAU = Date.now();
  var eqAU = function (modelo) { return { tipo: 'Laptop', marca: 'Dell', modelo: modelo, serie: 'S-' + modelo, inventario: '1' }; };
  state.preparations = [
    mkPrepAU({ id: 'au-own-old', createdAt: TAU - 300000, tecnicoUid: 'u1', tecnico: 'Test User', equipo: eqAU('ModeloPropioViejo') }),
    mkPrepAU({ id: 'au-foreign', createdAt: TAU - 200000, tecnicoUid: 'uAxel', tecnico: 'Axel Danyael', equipo: eqAU('ModeloAjeno') }),
    mkPrepAU({ id: 'au-own-new', createdAt: TAU - 100000, tecnicoUid: 'u1', tecnico: 'Test User', equipo: eqAU('ModeloPropioNuevo') }),
  ];
  // 238b: los ajenos están ocultos por defecto; esta serie comprueba el
  // orden propios-primero con el interruptor encendido (serie AX: apagado).
  showOthers = true;
  filterStatus = 'todos'; searchText = ''; todosPage = 0;
  var ordAU1 = currentList().map(function (p) { return p.id; });
  filterStatus = 'preparacion';
  var ordAU1b = currentList().map(function (p) { return p.id; });
  filterStatus = 'todos';
  render();
  var listHtmlAU1 = document.getElementById('list').innerHTML;
  var iViejo = listHtmlAU1.indexOf('ModeloPropioViejo'), iNuevo = listHtmlAU1.indexOf('ModeloPropioNuevo'),
    iHead = listHtmlAU1.indexOf('Equipos de otros analistas (solo lectura)'), iAjeno = listHtmlAU1.indexOf('ModeloAjeno');
  console.log('AU1) propios primero en orden de preparación:', ordAU1.join(',') === 'au-own-old,au-own-new,au-foreign', '| también en En preparación:', ordAU1b.join(',') === 'au-own-old,au-own-new,au-foreign', '| sección ajena con encabezado y después de los propios:', iViejo !== -1 && iViejo < iNuevo && iNuevo < iHead && iHead < iAjeno);
  // AU2: pestañas Nuevo / Reasignado / Devuelto (solo propios; 15 días).
  state.preparations = [
    mkPrepAU({ id: 'au2-nuevo', createdAt: TAU - 300000 }),
    mkPrepAU({ id: 'au2-re', createdAt: TAU - 200000, reasignaciones: [{ de: 'Ana', a: 'Luis', fecha: TAU - 100000, analista: 'Test User' }] }),
    mkPrepAU({ id: 'au2-dev', createdAt: TAU - 100000, deliveredAt: TAU - 86400000, readyAt: TAU - 2 * 86400000 }),
    mkPrepAU({ id: 'au2-for', createdAt: TAU - 50000, tecnicoUid: 'uAxel', tecnico: 'Axel Danyael', reasignaciones: [{ de: 'Ana', a: 'Luis', fecha: TAU - 100000, analista: 'Axel Danyael' }] }),
    mkPrepAU({ id: 'au2-dev-old', createdAt: TAU - 25 * 86400000, deliveredAt: TAU - 20 * 86400000, readyAt: TAU - 21 * 86400000 }),
  ];
  loginAs('u1', 'Test User', 'usuario');
  filterStatus = 'nuevo';
  var tabNuevo = currentList().map(function (p) { return p.id; });
  filterStatus = 'reasignado';
  var tabRe = currentList().map(function (p) { return p.id; });
  filterStatus = 'devuelto';
  var tabDev = currentList().map(function (p) { return p.id; });
  loginAs('uGer', 'Gerardo', 'admin');
  filterStatus = 'devuelto';
  var tabDevAdmin = currentList().map(function (p) { return p.id; });
  console.log('AU2) Nuevo solo propio sin reasignar:', tabNuevo.join(',') === 'au2-nuevo', '| Reasignado solo propio con historial:', tabRe.join(',') === 'au2-re', '| Devuelto solo propio entregado reciente:', tabDev.join(',') === 'au2-dev', '| admin en Devuelto ve también el de hace 20 días:', tabDevAdmin.indexOf('au2-dev') !== -1 && tabDevAdmin.indexOf('au2-dev-old') !== -1);
  // AU3: equipo ajeno solo comparte por WA/correo; ni siquiera por handler directo.
  loginAs('u1', 'Test User', 'usuario');
  var fAU3 = mkPrepAU({ id: 'au3', tecnicoUid: 'uAxel', tecnico: 'Axel Danyael', checks: { t1: true } });
  state.preparations = [fAU3];
  var cardF = cardHtml(fAU3);
  var noEditAU3 = ['data-ready', 'data-deliver', 'data-na', 'data-remove-item', 'data-reassign', 'data-del-prep', 'data-pdf', 'data-xlsx', 'data-ai-falta', 'data-ai-wa', 'data-share-avance', 'data-mail-avance', 'data-nolisto', 'data-add-extra', 'data-unready'].every(function (a) { return cardF.indexOf(a + '="') === -1; });
  var shareOnlyAU3 = cardF.indexOf('data-wa="au3"') !== -1 && cardF.indexOf('data-mail="au3"') !== -1 && cardF.indexOf('data-solicitar-asignacion="au3"') !== -1;
  var fAU3d = mkPrepAU({ id: 'au3d', tecnicoUid: 'uAxel', tecnico: 'Axel Danyael', deliveredAt: TAU - 86400000, readyAt: TAU - 2 * 86400000 });
  var cardFD = cardHtml(fAU3d);
  var delShareAU3 = cardFD.indexOf('data-wa="au3d"') !== -1 && cardFD.indexOf('data-mail="au3d"') !== -1 && cardFD.indexOf('data-xlsx') === -1 && cardFD.indexOf('data-ai-wa') === -1 && cardFD.indexOf('data-pdf') === -1;
  var up3 = [];
  global.Cloud.upsertPrep = async function (d) { up3.push(d); };
  document.getElementById('toast').textContent = '';
  realClick('data-ready', 'au3');
  var guardReady = !fAU3.readyAt && up3.length === 0 && toastTxt().indexOf('otro analista') !== -1;
  realClick('data-na', 'au3', 't2');
  var guardNa = !fAU3.naItems || !fAU3.naItems.t2;
  document.getElementById('list')._h.change[0]({ target: { hasAttribute: function (a) { return a === 'data-check'; }, getAttribute: function (a) { return a === 'data-check' ? 't2' : a === 'data-prep' ? 'au3' : null; }, checked: true } });
  var guardCheck = fAU3.checks.t2 !== true;
  var shared3 = [];
  global.navigator.share = async function (o) { shared3.push(o.text); };
  realClick('data-wa', 'au3');
  var waOkAU3 = shared3.length === 1 && shared3[0].indexOf('Inspiron 3501') !== -1;
  console.log('AU3) ajeno sin botones de edición:', noEditAU3, '| solo WA/correo + solicitar:', shareOnlyAU3, '| entregado ajeno sin Excel/PDF/IA:', delShareAU3, '| Listo directo bloqueado con aviso:', guardReady, '| N/A directo bloqueado:', guardNa, '| casilla directa bloqueada:', guardCheck, '| WhatsApp sí se comparte:', waOkAU3);
  // AU4: admin — selector 'Todos los usuarios', todos los permisos, sin orden propio-primero.
  loginAs('uGer', 'Gerardo', 'admin');
  adminViewUid = 'todos';
  refreshAdminUserFilter();
  var selHtmlAU4 = document.getElementById('adminUserFilter').innerHTML;
  var selOkAU4 = selHtmlAU4.indexOf('Todos los usuarios') !== -1 && selHtmlAU4.indexOf('value="uAxel"') !== -1 && selHtmlAU4.indexOf('Axel Danyael') !== -1 && selHtmlAU4.indexOf('Alejandro') !== -1;
  var cardFA = cardHtml(fAU3);
  var adminBtns = cardFA.indexOf('data-pdf') !== -1 && cardFA.indexOf('data-reassign') !== -1 && cardFA.indexOf('data-del-prep') !== -1 && cardFA.indexOf('data-ready') !== -1 && cardFA.indexOf('data-asignar') !== -1;
  state.preparations = [
    mkPrepAU({ id: 'au4-own', createdAt: TAU - 100000, tecnicoUid: 'u1', tecnico: 'Test User', equipo: eqAU('ModeloAdminPropio') }),
    mkPrepAU({ id: 'au4-axel', createdAt: TAU - 300000, tecnicoUid: 'uAxel', tecnico: 'Axel Danyael', equipo: eqAU('ModeloAdminAxel') }),
    mkPrepAU({ id: 'au4-ale', createdAt: TAU - 200000, tecnicoUid: 'uAle', tecnico: 'Alejandro', equipo: eqAU('ModeloAdminAle') }),
  ];
  filterStatus = 'todos';
  adminViewUid = 'todos';
  var ordAdmin = currentList().map(function (p) { return p.id; });
  adminViewUid = 'uAxel';
  var onlyAxel = currentList().map(function (p) { return p.id; });
  adminViewUid = 'todos';
  var up4 = [];
  global.Cloud.upsertPrep = async function (d) { up4.push(d); };
  var pAxel4 = state.preparations.find(function (p) { return p.id === 'au4-axel'; });
  realClick('data-ready', 'au4-axel');
  var adminEdit = !!pAxel4.readyAt && up4.length === 1;
  console.log('AU4) selector con Todos + analistas:', selOkAU4, '| admin ve todos los botones en equipo ajeno:', adminBtns, '| admin sin propio-primero (orden de preparación):', ordAdmin.join(',') === 'au4-axel,au4-ale,au4-own', '| con Axel elegido solo sus equipos:', onlyAxel.join(',') === 'au4-axel', '| admin edita equipo ajeno:', adminEdit);
  // AU5: Asignar a otro analista transfiere la propiedad y conserva el avance.
  loginAs('u1', 'Test User', 'usuario');
  adminViewUid = 'todos';
  var pA5 = mkPrepAU({ id: 'au5', checks: { t1: true, t2: true } });
  state.preparations = [pA5];
  var up5 = [];
  global.Cloud.upsertPrep = async function (d) { up5.push(d); };
  realClick('data-asignar', 'au5');
  var panelAU5 = window._asignarFor === 'au5' && cardHtml(pA5).indexOf('id="asignarSelect"') !== -1 &&
    cardHtml(pA5).indexOf('<option value="uAxel">Axel Danyael</option>') !== -1 && cardHtml(pA5).indexOf('<option value="u1"') === -1;
  document.getElementById('asignarSelect').value = 'uAxel';
  realClick('data-save-asignar', 'au5');
  var asgOk = pA5.tecnicoUid === 'uAxel' && pA5.tecnico === 'Axel Danyael' && pA5.asignaciones.length === 1 &&
    pA5.asignaciones[0].de === 'Test User' && pA5.asignaciones[0].a === 'Axel Danyael' && pA5.checks.t1 === true && pA5.checks.t2 === true;
  var upAsg = up5.length === 1 && up5[0].tecnicoUid === 'uAxel' && up5[0].asignaciones.length === 1;
  var cardAsg = cardHtml(pA5).indexOf('Asignaciones: Test User → Axel Danyael') !== -1;
  var nowForeign = !isOwnPrep(pA5) && cardHtml(pA5).indexOf('data-solicitar-asignacion') !== -1 && cardHtml(pA5).indexOf('data-ready') === -1;
  loginAs('uAxel', 'Axel Danyael', 'usuario');
  var nowOwnAxel = isOwnPrep(pA5) && cardHtml(pA5).indexOf('data-ready') !== -1;
  loginAs('uGer', 'Gerardo', 'admin');
  var pA5b = mkPrepAU({ id: 'au5b', tecnicoUid: 'uAxel', tecnico: 'Axel Danyael' });
  state.preparations = [pA5b];
  realClick('data-asignar', 'au5b');
  document.getElementById('asignarSelect').value = 'uAle';
  realClick('data-save-asignar', 'au5b');
  var adminAsg = pA5b.tecnicoUid === 'uAle' && pA5b.tecnico === 'Alejandro';
  console.log('AU5) panel con los demás analistas (sin mí):', panelAU5, '| asigna y registra el traspaso:', asgOk, '| sube a la nube:', upAsg, '| historial en la tarjeta:', cardAsg, '| para mí ya es ajeno (solo lectura + solicitar):', nowForeign, '| para Axel ya es propio:', nowOwnAxel, '| el admin asigna cualquier equipo:', adminAsg);
  // AU6: Solicitar asignación + aprobar / rechazar / cancelar + una sola pendiente.
  loginAs('u1', 'Test User', 'usuario');
  var pS6 = mkPrepAU({ id: 'au6', tecnicoUid: 'uAxel', tecnico: 'Axel Danyael' });
  state.preparations = [pS6];
  var up6 = [];
  global.Cloud.upsertPrep = async function (d) { up6.push(d); };
  var btnSol = cardHtml(pS6).indexOf('data-solicitar-asignacion="au6"') !== -1;
  realClick('data-solicitar-asignacion', 'au6');
  var solOk = !!pS6.solicitudAsignacion && pS6.solicitudAsignacion.deUid === 'u1' && pS6.solicitudAsignacion.deNombre === 'Test User' && pS6.solicitudAsignacion.estado === 'pendiente' && up6.length === 1;
  var cardS1 = cardHtml(pS6);
  var cancelShown = cardS1.indexOf('data-cancel-solicitud="au6"') !== -1 && cardS1.indexOf('data-solicitar-asignacion="au6"') === -1;
  var fecha1 = pS6.solicitudAsignacion.fecha;
  realClick('data-solicitar-asignacion', 'au6');
  var oneOnly = pS6.solicitudAsignacion.fecha === fecha1 && up6.length === 1;
  loginAs('uAle', 'Alejandro', 'usuario');
  var cardS2 = cardHtml(pS6);
  var pendingOther = cardS2.indexOf('Solicitud pendiente de Test User') !== -1 && cardS2.indexOf('data-solicitar-asignacion') === -1 && cardS2.indexOf('data-cancel-solicitud') === -1;
  realClick('data-solicitar-asignacion', 'au6');
  var stillOne = pS6.solicitudAsignacion.deUid === 'u1' && up6.length === 1;
  loginAs('uGer', 'Gerardo', 'admin');
  var cardS3 = cardHtml(pS6);
  var adminSol = cardS3.indexOf('data-aprobar-solicitud="au6"') !== -1 && cardS3.indexOf('data-rechazar-solicitud="au6"') !== -1;
  realClick('data-aprobar-solicitud', 'au6');
  var apprOk = pS6.tecnicoUid === 'u1' && pS6.tecnico === 'Test User' && !pS6.solicitudAsignacion && pS6.asignaciones.length === 1 && pS6.asignaciones[0].a === 'Test User';
  loginAs('uAle', 'Alejandro', 'usuario');
  realClick('data-solicitar-asignacion', 'au6');
  var sol2 = !!pS6.solicitudAsignacion && pS6.solicitudAsignacion.deUid === 'uAle';
  loginAs('uGer', 'Gerardo', 'admin');
  realClick('data-rechazar-solicitud', 'au6');
  var rejOk = !pS6.solicitudAsignacion && pS6.tecnicoUid === 'u1';
  loginAs('uAle', 'Alejandro', 'usuario');
  realClick('data-solicitar-asignacion', 'au6');
  realClick('data-cancel-solicitud', 'au6');
  var cancelOk = !pS6.solicitudAsignacion;
  var rt6 = prepFromCloud(prepToCloudDoc(pS6));
  var syncOk6 = rt6.tecnicoUid === 'u1' && rt6.asignaciones.length === 1 && rt6.asignaciones[0].a === 'Test User';
  var pS6b = mkPrepAU({ id: 'au6b', tecnicoUid: 'uAxel', tecnico: 'Axel Danyael', solicitudAsignacion: { deUid: 'u1', deNombre: 'Test User', fecha: 123, estado: 'pendiente' } });
  var rt6b = prepFromCloud(prepToCloudDoc(pS6b));
  var syncSol6 = !!rt6b.solicitudAsignacion && rt6b.solicitudAsignacion.deUid === 'u1' && rt6b.solicitudAsignacion.estado === 'pendiente';
  console.log('AU6) botón Solicitar en equipo ajeno:', btnSol, '| solicitud guardada en el equipo:', solOk, '| mía muestra Cancelar:', cancelShown, '| no se duplica:', oneOnly, '| otro ve de quién es sin botón:', pendingOther, '| otro no la pisa:', stillOne, '| admin ve Aprobar/Rechazar:', adminSol, '| aprobar transfiere y limpia:', apprOk, '| segunda solicitud:', sol2, '| rechazar limpia sin transferir:', rejOk, '| cancelar limpia:', cancelOk, '| sincroniza asignaciones:', syncOk6, '| sincroniza solicitud:', syncSol6);
  // AU7: crear equipo guarda tecnicoUid; equipos viejos sin tecnicoUid usan el nombre.
  loginAs('u1', 'Test User', 'usuario');
  CLOUD_ENABLED = true;
  var up7 = [];
  global.Cloud.upsertPrep = async function (d) { up7.push(d); };
  document.getElementById('fTipo').value = 'Laptop';
  document.getElementById('fMarca').value = 'Dell';
  document.getElementById('fModelo').value = 'Inspiron 3501';
  document.getElementById('fSerie').value = 'S1';
  document.getElementById('fInv').value = '100';
  document.getElementById('fUser').value = 'Ana';
  document.getElementById('fTec').value = 'Test User';
  document.getElementById('btnAdd')._h.click[0]();
  var created7 = state.preparations[state.preparations.length - 1];
  var addUid = !!created7 && created7.tecnicoUid === 'u1' && up7.length === 1 && up7[0].tecnicoUid === 'u1';
  var oldOwn = mkPrep({ id: 'au7old', tecnico: 'Test User' }); delete oldOwn.tecnicoUid;
  var oldForeign = mkPrep({ id: 'au7for', tecnico: 'Axel Danyael' }); delete oldForeign.tecnicoUid;
  var fbOk = isOwnPrep(oldOwn) === true && isOwnPrep(oldForeign) === false;
  var oldPart = mkPrep({ id: 'au7part', tecnico: 'Axel Danyael', reasignaciones: [{ de: 'Ana', a: 'Luis', fecha: Date.now(), analista: 'Test User' }] }); delete oldPart.tecnicoUid;
  var partOk = isOwnPrep(oldPart) === true;
  var nBefore7 = state.preparations.length;
  document.getElementById('fReEquipo').value = '__nuevo__'; document.getElementById('fReA').value = 'Luis'; document.getElementById('fReDe').value = 'Ana';
  document.getElementById('fReTipo').value = 'Laptop'; document.getElementById('fReMarca').value = 'Dell'; document.getElementById('fReModelo').value = 'Latitude'; document.getElementById('fReSerie').value = 'S9'; document.getElementById('fReInv').value = '999';
  document.getElementById('btnReGuardar')._h.click[0]();
  var re7 = state.preparations[state.preparations.length - 1];
  var reUidOk = state.preparations.length === nBefore7 + 1 && !!re7 && re7.tecnicoUid === 'u1';
  console.log('AU7) Nuevo equipo guarda tecnicoUid:', addUid, '| viejo por nombre propio:', fbOk, '| viejo con reasignación mía es propio:', partOk, '| reasignado nuevo guarda tecnicoUid:', reUidOk);
  // AU8: la cadena de prepId incluye los botones nuevos.
  var chainAU8 = ['data-asignar', 'data-save-asignar', 'data-solicitar-asignacion', 'data-cancel-solicitud', 'data-aprobar-solicitud', 'data-rechazar-solicitud'].every(function (a) { return SRC.indexOf("q('" + a + "')") !== -1; });
  var btnsAU8 = ['data-asignar', 'data-save-asignar', 'data-solicitar-asignacion', 'data-cancel-solicitud', 'data-aprobar-solicitud', 'data-rechazar-solicitud'].every(function (a) { return SRC.indexOf(a + '="') !== -1; });
  console.log('AU8) cadena prepId con botones nuevos:', chainAU8, '| botones en el código:', btnsAU8);

  // AV: serie nueva 2.3.8 — Listo con pendientes: al pulsar Listo con
  // avance <100% la tarjeta dice 'Equipo con pendientes — faltan N
  // puntos' (no 'Listo para entregar'); al llegar al 100% el letrero se
  // quita y la etiqueta es literalmente 'Listo para entregar' con su
  // botón 'Entregado' normal. realClick reutilizado (serie AT).
  loginAs('u1', 'Test User', 'usuario');
  CLOUD_ENABLED = true;
  adminViewUid = 'todos';
  var upAV = [];
  global.Cloud.upsertPrep = async function (d) { upAV.push(d); };
  var reqAV = requiredItems(mkPrep({}));
  var nReqAV = reqAV.length;
  var checksAlmostAV = {};
  reqAV.slice(0, nReqAV - 1).forEach(function (it) { checksAlmostAV[it.id] = true; });
  var lastIdAV = reqAV[nReqAV - 1].id;
  var checksFullAV = {};
  reqAV.forEach(function (it) { checksFullAV[it.id] = true; });
  function changeCheckAV(prepId, itemId, checked) {
    document.getElementById('list')._h.change[0]({ target: { hasAttribute: function (a) { return a === 'data-check'; }, getAttribute: function (a) { return a === 'data-check' ? itemId : a === 'data-prep' ? prepId : null; }, checked: checked } });
  }
  // AV0: estáticos — letrero, derivado y botón en el código.
  var av0 = SRC.includes('Equipo con pendientes') && SRC.includes('conPendientes') && SRC.includes("pct < 100 ? 'Entregar' : 'Entregado'");
  console.log('AV0) letrero y botón en el código:', av0);
  // AV1: Listo a <100% muestra 'Equipo con pendientes' con el conteo y NO
  // estado 'Listo' ni botón de entrega como si fuera 100%.
  var pAV1 = mkPrepAU({ id: 'av1', checks: Object.assign({}, checksAlmostAV) });
  state.preparations = [pAV1];
  filterStatus = 'preparacion'; searchText = ''; todosPage = 0;
  realClick('data-ready', 'av1');
  var cardAV1 = cardHtml(pAV1);
  var av1 = !!pAV1.readyAt && statusOf(pAV1) === 'listo' && filterStatus === 'listo' &&
    cardAV1.indexOf('⚠️ Equipo con pendientes — faltan 1 puntos') !== -1 &&
    cardAV1.indexOf('>Equipo con pendientes<') !== -1 &&
    cardAV1.indexOf('Listo para entregar') === -1 &&
    cardAV1.indexOf('data-deliver="av1">Entregar<') !== -1 &&
    cardAV1.indexOf('>Entregado<') === -1 &&
    cardAV1.indexOf('data-unready="av1"') !== -1;
  console.log('AV1) Listo a <100%: letrero con faltan 1, sin Listo para entregar ni Entregado:', av1);
  // AV2: Listo al 100% se ve normal: etiqueta literal 'Listo para
  // entregar' (no 'Listo' a secas ni 'Equipo con pendientes') y botón
  // 'Entregado' normal, sin letrero ni 'Quitar listo'.
  var pAV2 = mkPrepAU({ id: 'av2', checks: Object.assign({}, checksFullAV) });
  state.preparations = [pAV2];
  filterStatus = 'preparacion';
  realClick('data-ready', 'av2');
  var cardAV2 = cardHtml(pAV2);
  var av2 = !!pAV2.readyAt && statusOf(pAV2) === 'listo' && progress(pAV2) === 100 &&
    cardAV2.indexOf('>Listo para entregar<') !== -1 &&
    cardAV2.indexOf('>Listo<') === -1 &&
    cardAV2.indexOf('Equipo con pendientes') === -1 &&
    cardAV2.indexOf('data-deliver="av2">Entregado<') !== -1 &&
    cardAV2.indexOf('data-unready="av2"') === -1;
  console.log('AV2) Listo al 100%: etiqueta literal Listo para entregar + Entregado:', av2);
  // AV3: completar el último punto quita el letrero (queda Listo para
  // entregar + Entregado).
  state.preparations = [pAV1];
  changeCheckAV('av1', lastIdAV, true);
  var cardAV3 = cardHtml(pAV1);
  var av3 = progress(pAV1) === 100 && statusOf(pAV1) === 'listo' &&
    cardAV3.indexOf('Equipo con pendientes') === -1 &&
    cardAV3.indexOf('>Listo para entregar<') !== -1 &&
    cardAV3.indexOf('data-deliver="av1">Entregado<') !== -1;
  console.log('AV3) último punto marcado: letrero fuera, Listo para entregar:', av3);
  // AV4: desmarcar un punto trae el letrero de vuelta.
  changeCheckAV('av1', lastIdAV, false);
  var cardAV4 = cardHtml(pAV1);
  var av4 = progress(pAV1) < 100 && statusOf(pAV1) === 'listo' && !!pAV1.readyAt &&
    cardAV4.indexOf('⚠️ Equipo con pendientes — faltan 1 puntos') !== -1 &&
    cardAV4.indexOf('>Equipo con pendientes<') !== -1 &&
    cardAV4.indexOf('data-deliver="av1">Entregar<') !== -1;
  console.log('AV4) punto desmarcado: letrero de vuelta:', av4);
  // AV5: 'Quitar listo' sigue funcionando (vuelve a preparación, sin letrero).
  realClick('data-unready', 'av1');
  var cardAV5 = cardHtml(pAV1);
  var av5 = !pAV1.readyAt && statusOf(pAV1) === 'preparacion' && filterStatus === 'preparacion' &&
    cardAV5.indexOf('Equipo con pendientes') === -1 &&
    cardAV5.indexOf('data-ready="av1"') !== -1 &&
    cardAV5.indexOf('data-deliver="av1"') === -1;
  console.log('AV5) Quitar listo: vuelve a preparación:', av5);
  // AV6: al pulsar Entregar con pendientes sigue apareciendo el panel de
  // confirmación de la 2.3.6; 'Entregar así' entrega.
  realClick('data-ready', 'av1');
  realClick('data-deliver', 'av1');
  var cardAV6 = cardHtml(pAV1);
  var av6a = window._deliverConfirmFor === 'av1' && !pAV1.deliveredAt &&
    cardAV6.indexOf('Este equipo no está al 100%') !== -1 &&
    cardAV6.indexOf('data-deliver-reopen="av1"') !== -1 &&
    cardAV6.indexOf('data-deliver-confirm="av1"') !== -1 &&
    cardAV6.indexOf('Reabrir para completar') !== -1 &&
    cardAV6.indexOf('Entregar así') !== -1;
  realClick('data-deliver-confirm', 'av1');
  var av6b = !!pAV1.deliveredAt && window._deliverConfirmFor === null && filterStatus === 'entregado';
  console.log('AV6) panel de entrega a <100%:', av6a, '| Entregar así entrega:', av6b);
  // AV7: en Todos y en Nuevo el letrero se ve; un equipo ajeno
  // listo-con-pendientes se ve solo lectura con su letrero.
  var pAV7 = mkPrepAU({ id: 'av7', checks: Object.assign({}, checksAlmostAV), readyAt: Date.now() - 60000, equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'ModeloPendiente', serie: 'S-AV7', inventario: '1' } });
  var pAV7f = mkPrepAU({ id: 'av7f', tecnicoUid: 'uAxel', tecnico: 'Axel Danyael', checks: Object.assign({}, checksAlmostAV), readyAt: Date.now() - 60000, equipo: { tipo: 'Laptop', marca: 'HP', modelo: 'ModeloAjenoPend', serie: 'S-AV7F', inventario: '2' } });
  state.preparations = [pAV7, pAV7f];
  // 238b: en 'Todos' los ajenos solo se ven con el interruptor
  // encendido (serie AX: apagado, solo el propio).
  showOthers = true;
  filterStatus = 'todos'; searchText = ''; todosPage = 0; window._expandedId = null;
  render();
  var listTodosAV7 = document.getElementById('list').innerHTML;
  var av7todos = (listTodosAV7.match(/⚠️ Equipo con pendientes — faltan 1 puntos/g) || []).length === 2 &&
    listTodosAV7.indexOf('ModeloPendiente') !== -1 && listTodosAV7.indexOf('ModeloAjenoPend') !== -1;
  filterStatus = 'nuevo';
  render();
  var listNuevoAV7 = document.getElementById('list').innerHTML;
  var av7nuevo = (listNuevoAV7.match(/⚠️ Equipo con pendientes — faltan 1 puntos/g) || []).length === 1 &&
    listNuevoAV7.indexOf('ModeloPendiente') !== -1 && listNuevoAV7.indexOf('ModeloAjenoPend') === -1;
  var cardAV7f = cardHtml(pAV7f);
  var av7f = cardAV7f.indexOf('⚠️ Equipo con pendientes — faltan 1 puntos') !== -1 &&
    ['data-ready', 'data-deliver', 'data-unready', 'data-nolisto', 'data-na', 'data-remove-item', 'data-add-extra', 'data-pdf', 'data-del-prep', 'data-asignar'].every(function (a) { return cardAV7f.indexOf(a + '="') === -1; }) &&
    cardAV7f.indexOf('data-wa="av7f"') !== -1 && cardAV7f.indexOf('data-solicitar-asignacion="av7f"') !== -1;
  console.log('AV7) Todos con letrero en los dos:', av7todos, '| Nuevo solo propio con letrero:', av7nuevo, '| ajeno solo lectura con letrero:', av7f);

  // AW: serie nueva 238b — borrador 'Guardar para después' + 'Completar
  // datos'. Un detectado se guarda como borrador en En preparación y se
  // retoma después sin crear otro equipo; es la ÚNICA forma de cambiar
  // los datos de un equipo ya guardado (serie AR2: sin edición general).
  loginAs('u1', 'Test User', 'usuario');
  CLOUD_ENABLED = true;
  adminViewUid = 'todos';
  showOthers = false;
  var upAW = [];
  global.Cloud.upsertPrep = async function (d) { upAW.push(d); };
  var markedAW = [];
  global.Cloud.markDetectadoUsado = async function (id) { markedAW.push(id); };
  var delAW = [];
  global.Cloud.deletePrep = async function (id) { delAW.push(id); };
  var detAW = { id: 'AW-DET', hostname: 'PC-AW', marca: 'HP', modelo: 'EliteDesk 800', serie: 'AW-DET', cpu: 'Intel Core i7-10700', ramGB: 16, discoGB: 512, so: 'Windows 11 Pro', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: false, checks: { t18: true, t8: 'Office 365' }, detalles: {}, versiones: { so: 'Windows 11 Pro 26H2 (compilación 26200)' } };
  // AW0: estáticos — botón, campo borrador en la nube, 'Completar datos'.
  var aw0 = html.includes('data-det-save="') && html.includes('Guardar para después') &&
    SRC.includes('borrador: p.borrador || false') && SRC.includes('borrador: doc.borrador || false') &&
    SRC.includes('data-completar="') && SRC.includes('Completar datos') && SRC.includes("q('data-completar')") &&
    SRC.includes('prepFromDetectado') && SRC.includes('Borrador — faltan datos');
  console.log('AW0) botón Guardar para después:', aw0);
  // AW1: 'Guardar para después' crea el borrador con los datos detectados.
  var nBeforeAW = state.preparations.length;
  detectados = [detAW];
  renderDetectados();
  var detHtmlAW = document.getElementById('detList').innerHTML;
  var awBtn = detHtmlAW.indexOf('data-det-save="AW-DET"') !== -1 && detHtmlAW.indexOf('Guardar para después') !== -1 && detHtmlAW.indexOf('Usar este equipo') !== -1 && detHtmlAW.indexOf('Descartar') !== -1;
  upAW.length = 0; markedAW.length = 0;
  document.getElementById('detList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-det-save]' ? { getAttribute: function () { return 'AW-DET'; } } : null; } } });
  var draftAW = state.preparations[state.preparations.length - 1];
  var aw1 = state.preparations.length === nBeforeAW + 1 && !!draftAW && draftAW.borrador === true &&
    draftAW.equipo.modelo === 'EliteDesk 800' && draftAW.equipo.serie === 'AW-DET' && draftAW.equipo.hostname === 'PC-AW' &&
    draftAW.equipo.inventario === '' && draftAW.usuario.nombre === '' && draftAW.usuario.area === '' && draftAW.usuario.correo === '' &&
    draftAW.checks.t18 === true && draftAW.checks.t8 === 'Office 365' && draftAW.autoDetectado.join(',') === 't8,t18' &&
    draftAW.versiones.so === 'Windows 11 Pro 26H2 (compilación 26200)' && draftAW.equipo.cpu === 'Intel Core i7-10700' && draftAW.equipo.ramGB === 16 &&
    draftAW.tecnicoUid === 'u1' && draftAW.tecnico === 'Test User' && !draftAW.deliveredAt && !draftAW.readyAt &&
    upAW.length === 1 && upAW[0].borrador === true && upAW[0].autoDetectado.join(',') === 't8,t18' &&
    markedAW.indexOf('AW-DET') !== -1 && detAW.usado === true &&
    document.getElementById('detBox').hidden === true && filterStatus === 'preparacion';
  console.log('AW1) botón en la tarjeta:', awBtn, '| borrador creado con datos detectados y vacíos:', aw1);
  // AW2: el borrador aparece en En preparación propio (pestaña Nuevo) con
  // su marcador, sin botón Listo ni letrero de pendientes.
  var draftIdAW = draftAW.id;
  filterStatus = 'preparacion'; searchText = ''; todosPage = 0;
  var aw2prep = currentList().some(function (p) { return p.id === draftIdAW; });
  filterStatus = 'nuevo';
  var aw2nuevo = currentList().some(function (p) { return p.id === draftIdAW; });
  filterStatus = 'todos';
  render();
  var listAW2 = document.getElementById('list').innerHTML;
  var cardAW2 = cardHtml(draftAW);
  var aw2 = aw2prep && aw2nuevo && listAW2.indexOf('📝 Borrador — faltan datos') !== -1 &&
    listAW2.indexOf('data-completar="' + draftIdAW + '"') !== -1 &&
    cardAW2.indexOf('>Borrador<') !== -1 && cardAW2.indexOf('Borrador — faltan datos: inventario, usuario, área, correo') !== -1 &&
    cardAW2.indexOf('data-ready="' + draftIdAW + '"') === -1 && cardAW2.indexOf('data-deliver="' + draftIdAW + '"') === -1 &&
    cardAW2.indexOf('Equipo con pendientes') === -1;
  console.log('AW2) en En preparación y en Nuevo:', aw2prep && aw2nuevo, '| marcador + Completar datos, sin Listo ni pendientes:', aw2);
  // AW3: 'Completar datos' abre el formulario prellenado y Guardar
  // actualiza EL MISMO equipo y quita el borrador, sin duplicarlo.
  upAW.length = 0;
  realClick('data-completar', draftIdAW);
  var aw3open = window._completarBorradorId === draftIdAW && document.getElementById('newBox').hidden === false && document.getElementById('detBox').hidden === true &&
    document.getElementById('fModelo').value === 'EliteDesk 800' && document.getElementById('fSerie').value === 'AW-DET' && document.getElementById('fHostname').value === 'PC-AW' &&
    document.getElementById('fInv').value === '' && document.getElementById('fUser').value === '' &&
    document.getElementById('btnAdd').textContent.indexOf('Guardar datos completos') !== -1 &&
    document.getElementById('btnAdd').disabled === false && formReady() === true;
  document.getElementById('fInv').value = 'INV-777';
  document.getElementById('fUser').value = 'Ana Pérez';
  document.getElementById('fArea').value = 'Soporte';
  document.getElementById('fCorreo').value = 'ana@empresa.com';
  var nBeforeAW3 = state.preparations.length;
  document.getElementById('btnAdd')._h.click[0]();
  var doneAW = state.preparations.find(function (p) { return p.id === draftIdAW; });
  var aw3 = state.preparations.length === nBeforeAW3 && !!doneAW && !doneAW.borrador &&
    doneAW.equipo.inventario === 'INV-777' && doneAW.usuario.nombre === 'Ana Pérez' && doneAW.usuario.area === 'Soporte' && doneAW.usuario.correo === 'ana@empresa.com' &&
    doneAW.equipo.modelo === 'EliteDesk 800' && doneAW.checks.t18 === true && doneAW.checks.t8 === 'Office 365' &&
    upAW.length === 1 && upAW[0].borrador === false && upAW[0].equipo.inventario === 'INV-777' &&
    window._completarBorradorId === null && document.getElementById('newBox').hidden === true &&
    cardHtml(doneAW).indexOf('Borrador — faltan datos') === -1 && cardHtml(doneAW).indexOf('data-completar=') === -1 &&
    cardHtml(doneAW).indexOf('data-ready="' + draftIdAW + '"') !== -1;
  console.log('AW3) Completar abre prellenado:', aw3open, '| Guardar actualiza el mismo sin duplicar y quita el borrador:', aw3);
  // AW4: un ajeno no ve 'Completar datos' ni puede completarlo por handler
  // directo; el admin sí lo ve (respeta las guardas de la 2.3.7).
  var fAW4 = mkPrepAU({ id: 'aw4', borrador: true, tecnicoUid: 'uAxel', tecnico: 'Axel Danyael', equipo: { tipo: 'Laptop', marca: 'HP', modelo: 'ModeloBorradorAjeno', serie: 'S-AW4', inventario: '' }, usuario: { nombre: '', area: '', correo: '' } });
  state.preparations = [fAW4];
  loginAs('u1', 'Test User', 'usuario');
  upAW.length = 0; document.getElementById('toast').textContent = '';
  var cardAW4 = cardHtml(fAW4);
  var aw4hide = cardAW4.indexOf('data-completar=') === -1 && cardAW4.indexOf('📝 Borrador — faltan datos') !== -1 &&
    cardAW4.indexOf('data-wa="aw4"') !== -1 && cardAW4.indexOf('data-solicitar-asignacion="aw4"') !== -1;
  realClick('data-completar', 'aw4');
  var aw4block = fAW4.borrador === true && upAW.length === 0 && window._completarBorradorId !== 'aw4' && toastTxt().indexOf('otro analista') !== -1;
  loginAs('uGer', 'Gerardo', 'admin');
  var aw4admin = cardHtml(fAW4).indexOf('data-completar="aw4"') !== -1;
  console.log('AW4) ajeno sin Completar datos (marcador sí, WA + solicitar sí):', aw4hide, '| directo bloqueado con aviso:', aw4block, '| admin sí lo ve:', aw4admin);
  // AW5: eliminar el borrador no lo resucita en el panel de detectados.
  loginAs('u1', 'Test User', 'usuario');
  var detAW5 = { id: 'AW5-DET', hostname: 'PC-AW5', marca: 'Dell', modelo: 'Latitude 5420', serie: 'AW5-DET', tipo: 'Laptop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: false, checks: { t18: true }, detalles: {}, versiones: {} };
  detectados = [detAW5];
  renderDetectados();
  document.getElementById('detList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-det-save]' ? { getAttribute: function () { return 'AW5-DET'; } } : null; } } });
  var draftAW5 = state.preparations[state.preparations.length - 1];
  var aw5saved = !!draftAW5 && draftAW5.borrador === true && draftAW5.equipo.serie === 'AW5-DET' && detAW5.usado === true;
  loginAs('uGer', 'Gerardo', 'admin');
  delAW.length = 0;
  realClick('data-del-prep', draftAW5.id);
  answerConfirm(true);
  await sleep(20);
  var aw5gone = state.preparations.every(function (p) { return p.id !== draftAW5.id; }) && delAW.indexOf(draftAW5.id) !== -1;
  var aw5cb = typeof detCbAq === 'function';
  if (aw5cb) detCbAq([Object.assign({}, detAW5, { usado: true })]);
  var panelAW5 = document.getElementById('detList').innerHTML;
  var aw5panel = panelAW5.indexOf('PC-AW5') === -1 && panelAW5.indexOf('No hay equipos detectados pendientes.') !== -1;
  console.log('AW5) borrador guardado y marcado usado:', aw5saved, '| eliminar lo borra (nube):', aw5gone, '| suscripción viva:', aw5cb, '| no vuelve al panel:', aw5panel);

  // AX: serie nueva 238b — equipos de otros analistas OCULTOS por defecto
  // en Por preparar, con interruptor para verlos. El interruptor se
  // recuerda por teléfono (localStorage); al admin no le aplica (usa su
  // selector 'Todos los usuarios'). Renta no cambia.
  loginAs('u1', 'Test User', 'usuario');
  CLOUD_ENABLED = true;
  adminViewUid = 'todos';
  var TAXB = Date.now();
  var eqAXB = function (modelo) { return { tipo: 'Laptop', marca: 'Dell', modelo: modelo, serie: 'S-' + modelo, inventario: '1' }; };
  var pAXown = mkPrepAU({ id: 'ax-own', createdAt: TAXB - 300000, tecnicoUid: 'u1', tecnico: 'Test User', equipo: eqAXB('ModeloPropioAX') });
  var pAXfor = mkPrepAU({ id: 'ax-for', createdAt: TAXB - 200000, tecnicoUid: 'uAxel', tecnico: 'Axel Danyael', equipo: eqAXB('ModeloAjenoAX') });
  // AX0: estáticos — botón, persistencia, filtro en currentList.
  var ax0 = html.includes('id="btnVerOtros"') && html.includes('Ver equipos de otros analistas') && html.includes('id="othersRow"') &&
    SRC.includes('SHOW_OTHERS_KEY') && SRC.includes('checklist-soporte-ver-otros-v1') &&
    SRC.includes("localStorage.getItem(SHOW_OTHERS_KEY) === '1'") && SRC.includes("localStorage.setItem(SHOW_OTHERS_KEY, showOthers ? '1' : '0')") &&
    SRC.includes("if (cloudRole !== 'admin' && !showOthers && !isOwnPrep(p)) return false;");
  console.log('AX0) botón + persistencia + filtro en currentList:', ax0);
  // AX1: por defecto (apagado) solo se ven los propios en Todos y en
  // En preparación, aunque existan ajenos.
  showOthers = false;
  state.preparations = [pAXown, pAXfor];
  filterStatus = 'todos'; searchText = ''; todosPage = 0;
  var ax1todos = currentList().map(function (p) { return p.id; }).join(',') === 'ax-own';
  filterStatus = 'preparacion';
  var ax1prep = currentList().map(function (p) { return p.id; }).join(',') === 'ax-own';
  filterStatus = 'todos';
  render();
  var listAX1 = document.getElementById('list').innerHTML;
  var ax1html = listAX1.indexOf('ModeloPropioAX') !== -1 && listAX1.indexOf('ModeloAjenoAX') === -1 && listAX1.indexOf('Equipos de otros analistas (solo lectura)') === -1;
  var ax1btn = document.getElementById('btnVerOtros').hidden === false && document.getElementById('btnVerOtros').textContent.indexOf('Ver equipos de otros analistas') !== -1;
  console.log('AX1) Todos solo propio:', ax1todos, '| En preparación solo propio:', ax1prep, '| lista sin ajeno ni encabezado:', ax1html, '| botón visible con su texto:', ax1btn);
  // AX2: al encender el interruptor aparecen los ajenos en solo lectura
  // (WhatsApp/correo + Solicitar asignación) y se recuerda en localStorage.
  document.getElementById('btnVerOtros')._h.click[0]();
  var ax2on = showOthers === true && global.localStorage.getItem('checklist-soporte-ver-otros-v1') === '1';
  filterStatus = 'todos'; searchText = ''; todosPage = 0;
  var ax2list = currentList().map(function (p) { return p.id; }).join(',') === 'ax-own,ax-for';
  var listAX2 = document.getElementById('list').innerHTML;
  var iHeadAX2 = listAX2.indexOf('Equipos de otros analistas (solo lectura)'), iForAX2 = listAX2.indexOf('ModeloAjenoAX'), iOwnAX2 = listAX2.indexOf('ModeloPropioAX');
  var ax2html = iOwnAX2 !== -1 && iOwnAX2 < iHeadAX2 && iHeadAX2 < iForAX2;
  var cardAX2 = cardHtml(pAXfor);
  var ax2ro = cardAX2.indexOf('data-wa="ax-for"') !== -1 && cardAX2.indexOf('data-mail="ax-for"') !== -1 && cardAX2.indexOf('data-solicitar-asignacion="ax-for"') !== -1 && cardAX2.indexOf('data-ready="ax-for"') === -1;
  var ax2label = document.getElementById('btnVerOtros').textContent.indexOf('Ocultar equipos de otros analistas') !== -1;
  console.log('AX2) interruptor encendido y recordado:', ax2on, '| lista con los dos:', ax2list, '| sección ajena tras los propios:', ax2html, '| ajeno solo lectura:', ax2ro, '| botón ahora dice Ocultar:', ax2label);
  // AX3: al apagarlo desaparecen de nuevo.
  document.getElementById('btnVerOtros')._h.click[0]();
  var ax3off = showOthers === false && global.localStorage.getItem('checklist-soporte-ver-otros-v1') === '0';
  filterStatus = 'todos'; searchText = '';
  var ax3list = currentList().map(function (p) { return p.id; }).join(',') === 'ax-own';
  var listAX3 = document.getElementById('list').innerHTML;
  var ax3html = listAX3.indexOf('ModeloAjenoAX') === -1 && listAX3.indexOf('ModeloPropioAX') !== -1;
  console.log('AX3) interruptor apagado y recordado:', ax3off, '| lista solo propio:', ax3list, '| HTML sin ajeno:', ax3html);
  // AX4: al admin no le aplica el interruptor (ni lo ve): con 'Todos' ve
  // todos, y con un analista elegido solo los de ese analista.
  loginAs('uGer', 'Gerardo', 'admin');
  adminViewUid = 'todos';
  showOthers = false;
  filterStatus = 'todos'; searchText = '';
  var ax4all = currentList().map(function (p) { return p.id; }).join(',') === 'ax-own,ax-for';
  adminViewUid = 'uAxel';
  var ax4axel = currentList().map(function (p) { return p.id; }).join(',') === 'ax-for';
  adminViewUid = 'todos';
  render();
  var ax4btn = document.getElementById('btnVerOtros').hidden === true;
  console.log('AX4) admin con Todos ve todos en orden de preparación:', ax4all, '| con Axel solo los suyos:', ax4axel, '| botón oculto para el admin:', ax4btn);
  // AX5: las pestañas Nuevo/Reasignado/Devuelto de un usuario normal solo
  // muestran propios con la opción apagada.
  loginAs('u1', 'Test User', 'usuario');
  adminViewUid = 'todos';
  showOthers = false;
  state.preparations = [
    mkPrepAU({ id: 'ax5-nuevo', createdAt: TAXB - 300000, equipo: eqAXB('ModeloAXNuevo') }),
    mkPrepAU({ id: 'ax5-re', createdAt: TAXB - 200000, reasignaciones: [{ de: 'Ana', a: 'Luis', fecha: TAXB - 100000, analista: 'Test User' }], equipo: eqAXB('ModeloAXRe') }),
    mkPrepAU({ id: 'ax5-dev', createdAt: TAXB - 100000, deliveredAt: TAXB - 86400000, readyAt: TAXB - 2 * 86400000, equipo: eqAXB('ModeloAXDev') }),
    mkPrepAU({ id: 'ax5-for', createdAt: TAXB - 50000, tecnicoUid: 'uAxel', tecnico: 'Axel Danyael', reasignaciones: [{ de: 'Ana', a: 'Luis', fecha: TAXB - 100000, analista: 'Axel Danyael' }], equipo: eqAXB('ModeloAXFor') }),
  ];
  filterStatus = 'nuevo'; searchText = '';
  var ax5n = currentList().map(function (p) { return p.id; }).join(',') === 'ax5-nuevo';
  filterStatus = 'reasignado';
  var ax5r = currentList().map(function (p) { return p.id; }).join(',') === 'ax5-re';
  filterStatus = 'devuelto';
  var ax5d = currentList().map(function (p) { return p.id; }).join(',') === 'ax5-dev';
  console.log('AX5) Nuevo solo propio:', ax5n, '| Reasignado solo propio:', ax5r, '| Devuelto solo propio:', ax5d);
  // AX6: la búsqueda respeta el interruptor (un ajeno no aparece al
  // buscarlo con la opción apagada; con ella encendida, sí).
  state.preparations = [pAXown, pAXfor];
  showOthers = false;
  filterStatus = 'todos'; searchText = 'modeloajenoax';
  var ax6off = currentList().length === 0;
  showOthers = true;
  var ax6on = currentList().map(function (p) { return p.id; }).join(',') === 'ax-for';
  searchText = '';
  console.log('AX6) buscar ajeno con opción apagada no lo encuentra:', ax6off, '| encendida sí:', ax6on);
  // AX7: el botón refleja el estado (texto + clase 'on').
  showOthers = false; render();
  var ax7off = document.getElementById('btnVerOtros').textContent.indexOf('Ver equipos de otros analistas') !== -1 && !document.getElementById('btnVerOtros').classList.contains('on');
  showOthers = true; render();
  var ax7on = document.getElementById('btnVerOtros').textContent.indexOf('Ocultar equipos de otros analistas') !== -1 && document.getElementById('btnVerOtros').classList.contains('on');
  showOthers = false; render();
  console.log('AX7) apagado dice Ver sin clase on:', ax7off, '| encendido dice Ocultar con clase on:', ax7on);

  // AY: serie nueva 2.3.9 — botón '💾 Guardar avance' en la tarjeta del
  // equipo en revisión (preparación o listo, propio o admin). Guardado
  // explícito: save() local + cloudUpsertPrep, sin cambiar el estado ni
  // duplicar el equipo, con confirmación visible en el propio botón
  // ('✓ Avance guardado', deshabilitado ~2 s, sin alert). Nunca en
  // equipos ajenos ni en entregados; en borradores sí (su checklist
  // también se revisa). El guardado automático por cambio sigue igual.
  // Clic realista hecho a mano (sin fakeClick): el botón lleva data-prep
  // y su propio atributo; closest devuelve el botón solo para ese
  // selector y hasAttribute solo para ese atributo.
  function clickGuardar(prepId) {
    var btn = { textContent: '💾 Guardar avance', disabled: false,
      getAttribute: function (a) { return (a === 'data-guardar-avance' || a === 'data-prep') ? prepId : null; },
      hasAttribute: function (a) { return a === 'data-guardar-avance'; },
      closest: function (sel) { if (sel === '[data-guardar-avance]' || sel === '[data-prep]') return btn; return null; },
      classList: { contains: function () { return false; } } };
    document.getElementById('list')._h.click[0]({ target: btn });
    return btn;
  }
  // AY0: estáticos — botón en la tarjeta, atributo en la cadena q() del
  // handler de #list, rama de manejo, y en EDIT_ATTRS (guarda defensiva).
  var ay0btn = html.includes('data-guardar-avance="') && html.includes('💾 Guardar avance') && html.includes('✓ Avance guardado');
  var ay0chain = SRC.includes("q('data-guardar-avance')") && SRC.includes("t.hasAttribute('data-guardar-avance')");
  var ay0edit = SRC.includes("'data-completar', 'data-guardar-avance'");
  var ay0place = SRC.includes("if (st === 'preparacion' || st === 'listo') actions += '<button class=\"btn-ghost\" data-guardar-avance=\"'");
  console.log('AY0) botón en tarjeta + confirmación:', ay0btn, '| en cadena q() y rama del handler:', ay0chain, '| en EDIT_ATTRS:', ay0edit, '| solo preparación/listo:', ay0place);
  // AY1: visibilidad por estado y propiedad (cardHtml directo).
  loginAs('u1', 'Test User', 'usuario');
  CLOUD_ENABLED = true;
  adminViewUid = 'todos';
  var TAY = Date.now();
  var eqAY = function (modelo) { return { tipo: 'Laptop', marca: 'Dell', modelo: modelo, serie: 'S-' + modelo, inventario: '1' }; };
  var pAYown = mkPrepAU({ id: 'ay-own', createdAt: TAY - 300000, equipo: eqAY('ModeloPropioAY') });
  var pAYlisto = mkPrepAU({ id: 'ay-listo', createdAt: TAY - 200000, readyAt: TAY - 100000, equipo: eqAY('ModeloListoAY') });
  var pAYentr = mkPrepAU({ id: 'ay-entr', createdAt: TAY - 400000, readyAt: TAY - 200000, deliveredAt: TAY - 86400000, equipo: eqAY('ModeloEntregadoAY') });
  var pAYfor = mkPrepAU({ id: 'ay-for', createdAt: TAY - 100000, tecnicoUid: 'uAxel', tecnico: 'Axel Danyael', equipo: eqAY('ModeloAjenoAY') });
  var pAYbor = mkPrepAU({ id: 'ay-bor', createdAt: TAY - 50000, borrador: true, equipo: eqAY('ModeloBorradorAY') });
  var ay1prep = cardHtml(pAYown).indexOf('data-guardar-avance="ay-own"') !== -1;
  var ay1listo = cardHtml(pAYlisto).indexOf('data-guardar-avance="ay-listo"') !== -1;
  var ay1entr = cardHtml(pAYentr).indexOf('data-guardar-avance') === -1;
  var ay1for = cardHtml(pAYfor).indexOf('data-guardar-avance') === -1;
  var ay1bor = cardHtml(pAYbor).indexOf('data-guardar-avance="ay-bor"') !== -1;
  loginAs('uGer', 'Gerardo', 'admin');
  var ay1admin = cardHtml(pAYfor).indexOf('data-guardar-avance="ay-for"') !== -1;
  console.log('AY1) propio en preparación:', ay1prep, '| propio listo:', ay1listo, '| entregado no:', ay1entr, '| ajeno no:', ay1for, '| borrador sí:', ay1bor, '| admin en ajeno sí:', ay1admin);
  // AY1b: en la lista renderizada (con ajenos visibles) el botón está solo
  // en la tarjeta propia, nunca en la ajena ni en la entregada.
  loginAs('u1', 'Test User', 'usuario');
  showOthers = true;
  state.preparations = [pAYown, pAYfor, pAYentr];
  filterStatus = 'todos'; searchText = ''; todosPage = 0;
  render();
  var listAY1 = document.getElementById('list').innerHTML;
  var ay1b = listAY1.indexOf('data-guardar-avance="ay-own"') !== -1 && listAY1.indexOf('data-guardar-avance="ay-for"') === -1 && listAY1.indexOf('data-guardar-avance="ay-entr"') === -1;
  console.log('AY1b) lista renderizada: botón solo en propio:', ay1b);
  // AY2: al pulsar guarda local + nube, sin duplicar ni cambiar el estado,
  // y confirma en el propio botón (texto + deshabilitado).
  var upAY = [];
  global.Cloud.upsertPrep = async function (d) { upAY.push(d); };
  var pAY2 = mkPrepAU({ id: 'ay2', createdAt: TAY - 300000, checks: { t18: true }, equipo: eqAY('ModeloAY2') });
  state.preparations = [pAY2];
  filterStatus = 'todos'; searchText = ''; todosPage = 0; showOthers = false;
  render();
  global.localStorage.removeItem('checklist-soporte-v1');
  var nAY2 = state.preparations.length;
  var btnAY2 = clickGuardar('ay2');
  var savedAY2 = JSON.parse(global.localStorage.getItem('checklist-soporte-v1') || '{}');
  var lsAY2 = savedAY2.preparations && savedAY2.preparations.length === 1 && savedAY2.preparations[0].id === 'ay2' && savedAY2.preparations[0].checks && savedAY2.preparations[0].checks.t18 === true;
  var upAY2 = upAY.length === 1 && upAY[0].id === 'ay2';
  var nodupAY2 = state.preparations.length === nAY2 && state.preparations.filter(function (p) { return p.id === 'ay2'; }).length === 1;
  var stAY2 = statusOf(pAY2) === 'preparacion' && !pAY2.deliveredAt && !pAY2.readyAt;
  var confAY2 = btnAY2.textContent === '✓ Avance guardado' && btnAY2.disabled === true;
  console.log('AY2) guardado local con sus checks:', lsAY2, '| nube con el equipo:', upAY2, '| sin duplicar:', nodupAY2, '| estado sin cambio:', stAY2, '| confirmación visible y deshabilitado:', confAY2);
  // AY2b: a los 2 s el botón vuelve a su texto y se habilita.
  await sleep(2100);
  var restAY2 = btnAY2.textContent === '💾 Guardar avance' && btnAY2.disabled === false;
  console.log('AY2b) a los 2 s el botón vuelve a su texto y se habilita:', restAY2);
  // AY3: el guardado automático por cambio sigue funcionando (marcar una
  // casilla guarda local + nube y la tarjeta re-renderizada sigue con el
  // botón 'Guardar avance').
  upAY.length = 0;
  global.localStorage.removeItem('checklist-soporte-v1');
  var reqAY = requiredItems(pAY2);
  var chkAY = reqAY[0].id;
  document.getElementById('list')._h.change[0]({ target: { hasAttribute: function (a) { return a === 'data-check'; }, getAttribute: function (a) { return a === 'data-check' ? chkAY : 'ay2'; }, checked: true, classList: { contains: function () { return false; } } } });
  var savedAY3 = JSON.parse(global.localStorage.getItem('checklist-soporte-v1') || '{}');
  var lsAY3 = savedAY3.preparations && savedAY3.preparations[0].checks && savedAY3.preparations[0].checks[chkAY] === true;
  var upAY3 = upAY.length === 1 && upAY[0].id === 'ay2';
  var btnAY3 = document.getElementById('list').innerHTML.indexOf('data-guardar-avance="ay2"') !== -1;
  console.log('AY3) cambio guarda local:', lsAY3, '| cambio sube a nube:', upAY3, '| tarjeta re-renderizada con el botón:', btnAY3);
  // AY4: en un borrador propio el botón guarda el avance (checks
  // detectados incluidos) sin quitar la marca de borrador ni duplicar, y
  // convive con 'Completar datos'.
  var pAY4 = mkPrepAU({ id: 'ay4', createdAt: TAY - 200000, borrador: true, checks: { t18: true }, equipo: eqAY('ModeloAY4') });
  state.preparations = [pAY4];
  filterStatus = 'todos'; searchText = '';
  render();
  var cardAY4 = cardHtml(pAY4);
  var ay4btn = cardAY4.indexOf('data-guardar-avance="ay4"') !== -1 && cardAY4.indexOf('data-completar="ay4"') !== -1;
  upAY.length = 0;
  global.localStorage.removeItem('checklist-soporte-v1');
  var btnAY4 = clickGuardar('ay4');
  var savedAY4 = JSON.parse(global.localStorage.getItem('checklist-soporte-v1') || '{}');
  var lsAY4 = savedAY4.preparations && savedAY4.preparations.length === 1 && savedAY4.preparations[0].borrador === true && savedAY4.preparations[0].checks.t18 === true;
  var upAY4 = upAY.length === 1 && upAY[0].id === 'ay4';
  var confAY4 = btnAY4.textContent === '✓ Avance guardado' && btnAY4.disabled === true;
  console.log('AY4) borrador con botón y Completar datos:', ay4btn, '| guarda local sin quitar borrador:', lsAY4, '| nube:', upAY4, '| confirmación:', confAY4);
  // AY5: el admin puede guardar el avance de un equipo ajeno (canEditPrep).
  loginAs('uGer', 'Gerardo', 'admin');
  adminViewUid = 'todos';
  state.preparations = [pAYfor];
  filterStatus = 'todos'; searchText = '';
  render();
  upAY.length = 0;
  global.localStorage.removeItem('checklist-soporte-v1');
  var btnAY5 = clickGuardar('ay-for');
  var savedAY5 = JSON.parse(global.localStorage.getItem('checklist-soporte-v1') || '{}');
  var lsAY5 = savedAY5.preparations && savedAY5.preparations.length === 1 && savedAY5.preparations[0].id === 'ay-for';
  var upAY5 = upAY.length === 1 && upAY[0].id === 'ay-for';
  var confAY5 = btnAY5.textContent === '✓ Avance guardado' && btnAY5.disabled === true;
  console.log('AY5) admin guarda avance de ajeno: local:', lsAY5, '| nube:', upAY5, '| confirmación:', confAY5);
  // AY6: un usuario normal NO puede guardar el avance de un equipo ajeno
  // ni llamando directo al handler: la guarda defensiva (EDIT_ATTRS) lo
  // bloquea con el aviso de solo lectura, sin guardar nada.
  loginAs('u1', 'Test User', 'usuario');
  adminViewUid = 'todos';
  state.preparations = [pAYfor];
  filterStatus = 'todos'; searchText = ''; showOthers = true;
  render();
  upAY.length = 0;
  global.localStorage.removeItem('checklist-soporte-v1');
  document.getElementById('toast').textContent = '';
  var btnAY6 = clickGuardar('ay-for');
  var noSaveAY6 = global.localStorage.getItem('checklist-soporte-v1') === null;
  var noUpAY6 = upAY.length === 0;
  var toastAY6 = toastTxt().indexOf('otro analista') !== -1;
  var btnAY6ok = btnAY6.textContent === '💾 Guardar avance' && btnAY6.disabled === false;
  console.log('AY6) ajeno bloqueado: sin guardado local:', noSaveAY6, '| sin subida a nube:', noUpAY6, '| aviso de solo lectura:', toastAY6, '| botón sin tocar:', btnAY6ok);

  // AZ: serie nueva 2.4.0 — sin diálogos nativos: toast no modal para
  // avisos, modal inline para confirmaciones y para pedir la contraseña
  // nueva; borrador: 'Usar este equipo' ya no hereda el borrador de
  // 'Completar datos'; diagnóstico de foco en Acerca de.
  // AZ0: estáticos — toast, modal de confirmación y modal de prompt en
  // el HTML; funciones en el script; cero llamadas nativas en el código.
  var az0html = html.includes('id="toast"') && html.includes('id="confirmModal"') && html.includes('id="confirmMsg"') && html.includes('id="confirmYes"') && html.includes('id="confirmNo"') && html.includes('id="promptModal"') && html.includes('id="promptInput"') && html.includes('id="focusDiag"');
  var az0src = SRC.includes('function showToast(') && SRC.includes('function showConfirm(') && SRC.includes('function showPrompt(') && SRC.includes('function updateFocusDiag(') && SRC.includes("document.getElementById('toast')") && SRC.includes("document.getElementById('confirmModal')");
  var az0zero = (SRC.match(/alert\(/g) || []).length === 0 && (SRC.match(/confirm\(/g) || []).length === 0 && (SRC.match(/prompt\(/g) || []).length === 0;
  var az0zeroHtml = (html.match(/alert\(/g) || []).length === 0 && (html.match(/confirm\(/g) || []).length === 0 && (html.match(/prompt\(/g) || []).length === 0;
  console.log('AZ0) toast + modales + foco en HTML:', az0html, '| funciones en el script:', az0src, '| cero nativos en el script:', az0zero, '| cero nativos en todo el HTML:', az0zeroHtml);
  // AZ1: el toast aparece con el mensaje, no roba el foco y se
  // auto-oculta a los ~3 s; no bloquea la ejecución (la línea siguiente
  // corre de inmediato).
  var toastElAZ = document.getElementById('toast');
  toastElAZ.focus = function () { global.toastFocusedAZ = true; };
  global.toastFocusedAZ = false;
  showToast('Aviso de prueba AZ1');
  var az1after = true;
  var az1show = toastElAZ.textContent === 'Aviso de prueba AZ1' && toastElAZ.hidden === false && global.toastFocusedAZ === false && az1after === true;
  await sleep(3100);
  var az1hide = toastElAZ.hidden === true && toastElAZ.textContent === 'Aviso de prueba AZ1';
  console.log('AZ1) toast visible con el mensaje y sin robar foco:', az1show, '| se auto-oculta a los ~3 s:', az1hide);
  // AZ2a: eliminar equipo — modal con su pregunta; con No no borra y
  // cierra; con Sí borra en la nube.
  loginAs('u1', 'Test User', 'usuario');
  CLOUD_ENABLED = true;
  var pAZ2 = mkPrepAU({ id: 'az2', createdAt: Date.now() - 100000 });
  state.preparations = [pAZ2];
  filterStatus = 'todos'; searchText = ''; todosPage = 0; showOthers = false;
  render();
  var delPrepAZ = [];
  global.Cloud.deletePrep = async function (id) { delPrepAZ.push(id); };
  realClick('data-del-prep', 'az2');
  var az2aModal = document.getElementById('confirmModal').hidden === false && document.getElementById('confirmMsg').textContent === '¿Eliminar este equipo y su checklist?';
  var az2aBefore = state.preparations.some(function (p) { return p.id === 'az2'; }) && delPrepAZ.length === 0;
  answerConfirm(false);
  await sleep(20);
  var az2aNo = state.preparations.some(function (p) { return p.id === 'az2'; }) && delPrepAZ.length === 0 && document.getElementById('confirmModal').hidden === true;
  realClick('data-del-prep', 'az2');
  answerConfirm(true);
  await sleep(20);
  var az2aSi = !state.preparations.some(function (p) { return p.id === 'az2'; }) && delPrepAZ.indexOf('az2') !== -1;
  console.log('AZ2a) eliminar equipo: abre el modal con su pregunta:', az2aModal, '| antes de responder no borra:', az2aBefore, '| con No no borra y cierra:', az2aNo, '| con Sí borra en la nube:', az2aSi);
  // AZ2b: borrar mensaje del chat del equipo — solo con Sí.
  cloudUser = { uid: 'u1', email: 'test@checklist.local', nombre: 'Test User' };
  cloudRole = 'admin';
  chatMessages = [{ id: 'mAZ', uid: 'u2', nombre: 'Alejandro', texto: 'Hola', createdAt: Date.now() - 60000 }];
  dmMessages = []; dmPeer = null;
  teamUsers = [{ uid: 'u1', nombre: 'Test User', rol: 'usuario' }, { uid: 'u2', nombre: 'Alejandro', rol: 'usuario' }];
  presenceList = [];
  renderEquipo();
  var delChatAZ = [];
  global.Cloud.deleteChatMessage = async function (id) { delChatAZ.push(id); };
  function clickDelChatAZ() {
    document.getElementById('chatBox')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-del-chat]' ? { getAttribute: function () { return 'mAZ'; } } : null; } } });
  }
  clickDelChatAZ();
  var az2bModal = document.getElementById('confirmModal').hidden === false && document.getElementById('confirmMsg').textContent === '¿Borrar este mensaje para todos?';
  answerConfirm(false);
  await sleep(20);
  var az2bNo = delChatAZ.length === 0;
  clickDelChatAZ();
  answerConfirm(true);
  await sleep(20);
  var az2bSi = delChatAZ.length === 1 && delChatAZ[0] === 'mAZ';
  console.log('AZ2b) borrar mensaje: abre el modal con su pregunta:', az2bModal, '| con No no borra:', az2bNo, '| con Sí borra:', az2bSi);
  // AZ2c: borrar usuario (admin) — solo con Sí.
  cloudUser = { uid: 'u1', email: 'test@checklist.local', nombre: 'Test User' };
  cloudRole = 'admin';
  lastUsers = [{ uid: 'uAZ', nombre: 'Borrar Yo', usuario: 'borraryo', email: 'b@x.com', rol: 'usuario', activo: true }];
  var delUserAZ = [];
  global.Cloud.deleteUserByAdmin = async function (uid) { delUserAZ.push(uid); };
  function clickUserDelAZ() {
    document.getElementById('userList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-user-del]' ? { getAttribute: function () { return 'uAZ'; } } : null; } } });
  }
  clickUserDelAZ();
  var az2cModal = document.getElementById('confirmModal').hidden === false && document.getElementById('confirmMsg').textContent === '¿Eliminar a Borrar Yo? Ya no podrá entrar a la app.';
  answerConfirm(false);
  await sleep(20);
  var az2cNo = delUserAZ.length === 0;
  clickUserDelAZ();
  answerConfirm(true);
  await sleep(20);
  var az2cSi = delUserAZ.length === 1 && delUserAZ[0] === 'uAZ';
  console.log('AZ2c) borrar usuario: abre el modal con su pregunta:', az2cModal, '| con No no borra:', az2cNo, '| con Sí borra:', az2cSi);
  // AZ2d: quitar la clave de la IA — solo con Sí.
  var setAiAZ = [];
  global.Cloud.setAiKey = async function (k) { setAiAZ.push(k); };
  document.getElementById('btnAiQuitar')._h.click[0]();
  var az2dModal = document.getElementById('confirmModal').hidden === false && document.getElementById('confirmMsg').textContent === '¿Quitar la clave de la IA? La IA dejará de funcionar en todos los teléfonos.';
  answerConfirm(false);
  await sleep(20);
  var az2dNo = setAiAZ.length === 0;
  document.getElementById('btnAiQuitar')._h.click[0]();
  answerConfirm(true);
  await sleep(20);
  var az2dSi = setAiAZ.length === 1 && setAiAZ[0] === '';
  console.log('AZ2d) quitar clave IA: abre el modal con su pregunta:', az2dModal, '| con No no la quita:', az2dNo, '| con Sí la quita:', az2dSi);
  // AZ3: 'Usar este equipo' tras 'Completar datos' sin guardar crea un
  // equipo NUEVO y no toca el borrador (bug latente de la 2.3.9).
  loginAs('u1', 'Test User', 'usuario');
  CLOUD_ENABLED = true;
  var upAZ3 = [];
  global.Cloud.upsertPrep = async function (d) { upAZ3.push(d); };
  global.Cloud.markDetectadoUsado = async function () {};
  var borAZ3 = mkPrepAU({ id: 'az3-bor', borrador: true, equipo: { tipo: 'Laptop', marca: 'HP', modelo: 'ModeloBorradorAZ3', serie: 'S-AZ3', inventario: '9' }, usuario: { nombre: 'Viejo', area: '', correo: '' } });
  state.preparations = [borAZ3];
  filterStatus = 'todos'; searchText = ''; todosPage = 0; showOthers = false;
  render();
  realClick('data-completar', 'az3-bor');
  var az3open = window._completarBorradorId === 'az3-bor' && document.getElementById('btnAdd').textContent === '💾 Guardar datos completos';
  detectados = [{ id: 'AZ3-DET', hostname: 'PC-AZ3', marca: 'Lenovo', modelo: 'ThinkCentre AZ3', serie: 'AZ3-DET', cpu: 'i5', ramGB: 8, discoGB: 256, so: 'Windows 11', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: false, checks: { t18: true }, detalles: {}, versiones: {} }];
  renderDetectados();
  document.getElementById('detList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-det-use]' ? { getAttribute: function () { return 'AZ3-DET'; } } : null; } } });
  var az3clean = window._completarBorradorId === null && document.getElementById('btnAdd').textContent === '💾 Guardar equipo';
  document.getElementById('fUser').value = 'Ana AZ3';
  document.getElementById('fTec').value = 'Test User';
  var nAZ3 = state.preparations.length;
  document.getElementById('btnAdd')._h.click[0]();
  var newAZ3 = state.preparations.find(function (p) { return p.equipo && p.equipo.modelo === 'ThinkCentre AZ3'; });
  var borAZ3after = state.preparations.find(function (p) { return p.id === 'az3-bor'; });
  var az3new = state.preparations.length === nAZ3 + 1 && !!newAZ3 && newAZ3.id !== 'az3-bor';
  var az3bor = !!borAZ3after && borAZ3after.borrador === true && borAZ3after.equipo.modelo === 'ModeloBorradorAZ3' && borAZ3after.usuario.nombre === 'Viejo';
  console.log('AZ3) Completar abre el borrador:', az3open, '| Usar limpia el borrador pendiente y el botón:', az3clean, '| Guardar crea un equipo nuevo:', az3new, '| el borrador viejo intacto:', az3bor);
  // AZ4: diagnóstico de foco en Acerca de, actualizado en cada render.
  render();
  var fdAZ4 = document.getElementById('focusDiag').textContent;
  var az4 = fdAZ4.indexOf('Foco: sí') !== -1 && fdAZ4.indexOf('Elemento activo: ninguno') !== -1;
  var az4html = html.includes('id="focusDiag"') && html.includes('Foco:');
  console.log('AZ4) diagnóstico de foco en Acerca de:', az4html, '| actualizado en render:', az4, '| texto:', fdAZ4);
  // AZ5: la contraseña nueva del usuario se pide con modal inline
  // (no prompt nativo): Cancelar no cambia nada, la corta avisa con
  // toast y no cambia, la válida la cambia.
  cloudUser = { uid: 'u1', email: 'test@checklist.local', nombre: 'Test User' };
  cloudRole = 'admin';
  lastUsers = [{ uid: 'uAZ5', nombre: 'Clave Yo', usuario: 'clvyo', email: 'c@x.com', rol: 'usuario', activo: true }];
  var resetAZ5 = [];
  global.Cloud.adminResetPassword = async function (o) { resetAZ5.push(o); };
  function clickUserPassAZ() {
    document.getElementById('userList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-user-pass]' ? { getAttribute: function () { return 'uAZ5'; } } : null; } } });
  }
  clickUserPassAZ();
  var az5Modal = document.getElementById('promptModal').hidden === false && document.getElementById('promptMsg').textContent.indexOf('Nueva contraseña para Clave Yo') !== -1;
  answerPrompt(null);
  await sleep(20);
  var az5Cancel = resetAZ5.length === 0;
  clickUserPassAZ();
  answerPrompt('corta');
  await sleep(20);
  var az5Short = resetAZ5.length === 0 && toastTxt().indexOf('al menos 6 caracteres') !== -1;
  clickUserPassAZ();
  answerPrompt('nueva123');
  await sleep(20);
  var az5Ok = resetAZ5.length === 1 && resetAZ5[0].newPassword === 'nueva123' && resetAZ5[0].uid === 'uAZ5';
  console.log('AZ5) pedir contraseña abre el modal con su pregunta:', az5Modal, '| Cancelar no cambia nada:', az5Cancel, '| corta avisa y no cambia:', az5Short, '| válida la cambia:', az5Ok);

  // BA: serie 2.5.0 — Mantenimientos Preventivos (sin cambios en 2.5.1/2.5.2 salvo BB).
  function mkMant(over) {
    return mantFromCloud(Object.assign({ id: 'm1', createdAt: Date.now(), folio: null, estado: 'borrador', tecnicoUid: 'u1', tecnico: 'Test User', empresa: 'Lapi', anio: 2026, tipo: 'SOFTWARE', area: 'Sistemas', responsable: 'Ana', tiempoReparacion: '2 horas', tiempoViaje: '30 min', tiempoSistemaCaido: '1 hora', fechaServicio: '2026-11-15', fechaTermino: '2026-11-15', tituloCaso: 'Laptop lenta', tipoFalla: 'Software', identificacion: { impresora: true, cpu: true, monitor: true, teclado: true, mouse: true, noBreak: false }, descripcionEquipo: 'Laptop Dell Inspiron', condiciones: { impresora: true, cpu: true, monitor: true, teclado: true, mouse: true, noBreak: false, notas: '' }, preventivo: { impresora: true, cpu: true, monitor: false, teclado: false, mouse: false, noBreak: false }, descripcionCambios: 'Se reinstaló el SO', conclusion: 'Equipo listo', comentarios: '', fechaPlaneacion: '2026-11-14', fechaCompromiso: '2026-11-15', periodoPrueba: '5 días', fechaLiberacion: '2026-11-20', observaciones: 'Sin observaciones', observacionesDetectadas: 'Procesador: Intel i5', equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'Inspiron 3501', serie: 'S1', hostname: 'PC-01', cpu: 'Intel Core i5', ramGB: 8, discoGB: 256, discoTipo: 'SSD', ip: '192.168.1.45', redes: [{ nombre: 'Wi-Fi', ip: '192.168.1.45', ipTipo: 'Dinámica' }], impresora: 'HP LaserJet', anydeskId: '123456789', anydeskAlias: 'Oficina', antivirus: 'ESET NOD32', politicas: { cambioDias: 90, minLongitud: 10, bloqueoIntentos: 5, bloqueoSegundos: 350, cumpleCambio: true, cumpleLongitud: true, cumpleIntentos: true, cumpleBloqueo: true, cumple: true }, usuarioSistemas: true, so: 'Windows 11 Pro', versiones: { so: 'Windows 11 Pro 26H2', antivirus: 'ESET NOD32 Antivirus 18.0.12', esetAgent: '', chrome: '141.0.7390.65' } }, whatsappUsuario: '5512345678', firmaTecnico: '', firma: null }, over || {}));
  }
  function fillMantFormBA(serie, host, modelo) {
    mantOpenForm(null, null);
    document.getElementById('fM-tecnico').value = 'Test User';
    document.getElementById('fM-serie').value = serie;
    document.getElementById('fM-hostname').value = host;
    document.getElementById('fM-modelo').value = modelo;
    document.getElementById('fM-area').value = 'Sistemas';
    document.getElementById('fM-responsable').value = 'Ana';
    document.getElementById('fM-titulo').value = 'Caso ' + serie;
    document.getElementById('fM-tipoFalla').value = 'Software';
    document.getElementById('fM-descEquipo').value = 'Equipo ' + serie;
    document.getElementById('fM-fechaServ').value = '2026-11-15';
    document.getElementById('fM-whatsapp').value = '5512345678';
    mantFirmaData = 'data:image/png;base64,iVBORw0KGgo=';
  }
  // BA0: estáticos — selector, tabs, formulario, firebase.js y reglas.
  var ba0html = html.includes('Versión 2.5.49') && html.includes('Versión: 2.5.49') && !html.includes('2.5.48');
  // (2.5.49) La barra superior solo tiene Inicio y Equipo: ya no hay
  // pestaña de Mantenimientos (se entra desde la tarjeta de Inicio).
  var ba0sel = html.includes('id="viewInicio"') && html.includes('id="btnGoMant"') && html.includes('Mantenimientos Preventivos') && html.includes('data-v="inicio"') && html.includes('data-v="equipo"') && !html.includes('data-v="mant"') && !html.includes('data-v="preparar"');
  var ba0form = ['fM-serie', 'fM-hostname', 'fM-modelo', 'fM-tecnico', 'fM-empresa', 'fM-tipo-sw', 'fM-tipo-hw', 'fM-anio', 'fM-area', 'fM-responsable', 'fM-titulo', 'fM-tipoFalla', 'fM-descEquipo', 'fM-observaciones', 'fM-obsDet', 'fM-whatsapp', 'fM-firmaCanvas', 'btnMantCrear', 'btnMantGuardar', 'btnMantCancelar', 'mantDetList', 'mantAdminFilter', 'mantOrderBox', 'btnMantWaLink', 'btnMantPdf', 'btnMantActualizar', 'btnMantCompartir', 'btnMantCancelarOrden', 'btnMantEliminarOrden'].every(function (id) { return html.includes('id="' + id + '"'); });
  var ba0fb = ['subscribeMantenimientos', 'upsertMant', 'deleteMant', 'getMantenimiento', 'getAllMantenimientos', 'asignarFolio', 'guardarFirma'].every(function (f) { return fb.includes(f); });
  var ba0rules = rules.includes('match /mantenimientos/{id}') && rules.includes('match /config/folios') && rules.includes('allow get: if true') && rules.includes('resource.data.siguiente + 1');
  console.log('BA0) versión 2.5.49 sin 2.5.48:', ba0html, '| selector y tabs solo Inicio/Equipo:', ba0sel, '| formulario y orden completos:', ba0form, '| firebase.js con mantenimientos y folio:', ba0fb, '| reglas mantenimientos y folios:', ba0rules);
  // BA1: el selector es la vista al abrir; los 4 botones navegan; un
  // usuario normal no entra a Usuarios (va al selector, no a Preparar).
  loginAs('u1', 'Test User', 'usuario');
  showVista('inicio');
  var ba1inicio = document.getElementById('viewInicio').hidden === false && document.getElementById('viewPreparar').hidden === true && document.getElementById('viewMant').hidden === true && document.getElementById('viewRenta-rec').hidden === true;
  document.getElementById('btnGoMant')._h.click[0]();
  var ba1mant = document.getElementById('viewMant').hidden === false && document.getElementById('viewInicio').hidden === true;
  document.getElementById('btnGoPreparar')._h.click[0]();
  var ba1prep = document.getElementById('viewPreparar').hidden === false;
  cloudRole = 'usuario';
  showVista('usuarios');
  var ba1nouser = document.getElementById('viewInicio').hidden === false && document.getElementById('viewUsuarios').hidden === true;
  console.log('BA1) al abrir: selector visible:', ba1inicio, '| botón Mantenimientos abre la vista:', ba1mant, '| botón Por preparar navega:', ba1prep, '| usuario normal fuera de Usuarios va al selector:', ba1nouser);
  // BA2: políticas cumple/no cumple (90 días, 10 caracteres, 5 intentos, 350 s).
  var polOk = mantPoliticasCumple({ cambioDias: 90, minLongitud: 10, bloqueoIntentos: 5, bloqueoSegundos: 350 });
  var polOk2 = mantPoliticasCumple({ cambioDias: 30, minLongitud: 12, bloqueoIntentos: 3, bloqueoSegundos: 600 });
  var polBad = mantPoliticasCumple({ cambioDias: 180, minLongitud: 8, bloqueoIntentos: 10, bloqueoSegundos: 60 });
  var polVacio = mantPoliticasCumple({});
  var ba2 = polOk.cumple === true && polOk2.cumple === true && polBad.cumple === false && polBad.cumpleCambio === false && polBad.cumpleLongitud === false && polBad.cumpleIntentos === false && polBad.cumpleBloqueo === false && polVacio.cumple === null;
  var ba2card = mantCardHtml(mkMant()).includes('Políticas: ✓ Cumple');
  var mBad = mkMant();
  mBad.equipo.politicas = { cambioDias: 180, minLongitud: 8, bloqueoIntentos: 10, bloqueoSegundos: 60, cumpleCambio: false, cumpleLongitud: false, cumpleIntentos: false, cumpleBloqueo: false, cumple: false };
  var ba2cardBad = mantCardHtml(mBad).includes('Políticas: ✗ No cumple');
  var ba2txt = politicasText({ cambioDias: 90, minLongitud: 10, bloqueoIntentos: 5, bloqueoSegundos: 350 }).indexOf('Cumple') !== -1;
  console.log('BA2) políticas: justo en lo esperado cumple:', ba2, '| tarjeta cumple:', ba2card, '| tarjeta no cumple:', ba2cardBad, '| texto compilado:', ba2txt);
  // BA3: observaciones detectadas compiladas (software, IPs, AnyDesk,
  // impresora, antivirus, políticas, usuario de sistemas, ids).
  var detBA3 = { id: 'BA3-DET', hostname: 'PC-BA3', marca: 'HP', modelo: 'EliteDesk 800', serie: 'BA3-DET', cpu: 'Intel Core i7-10700', ramGB: 16, discoGB: 512, discoTipo: 'SSD', so: 'Windows 11 Pro', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Gerardo', usado: false, checks: { t18: true }, detalles: { impresora: 'HP LaserJet' }, versiones: { so: 'Windows 11 Pro 26H2 (compilación 26200)', antivirus: 'ESET NOD32 Antivirus 18.0.12', chrome: '141.0.7390.65' }, ip: '192.168.1.45', ipTipo: 'Dinámica', redes: [{ nombre: 'Wi-Fi', ip: '192.168.1.45', ipTipo: 'Dinámica' }, { nombre: 'Ethernet', ip: '10.0.0.20', ipTipo: 'Estática' }], anydeskId: '123456789', anydeskAlias: 'Oficina', politicas: { cambioDias: 90, minLongitud: 10, bloqueoIntentos: 5, bloqueoSegundos: 350 }, usuarioSistemas: true };
  var obsBA3 = compileObservacionesDetectadas(detBA3);
  var ba3 = ['Procesador: Intel Core i7-10700', 'RAM: 16 GB', 'Disco: 512 GB SSD', 'IP: 192.168.1.45', 'Redes: Wi-Fi: 192.168.1.45 (Dinámica) · Ethernet: 10.0.0.20 (Estática)', 'Versiones detectadas: SO: Windows 11 Pro 26H2', 'Antivirus: ESET NOD32 Antivirus 18.0.12', 'Chrome: 141.0.7390.65', 'AnyDesk: 123 456 789 (Oficina)', 'Impresora: HP LaserJet', 'Políticas: cambio cada 90 días ✓', 'Usuario de sistemas: Sí', 'Hostname: PC-BA3', 'Serie: BA3-DET', 'Modelo: HP EliteDesk 800'].every(function (s) { return obsBA3.indexOf(s) !== -1; });
  var mBA3 = mantFromDetectado(detBA3);
  var ba3b = mBA3.equipo.serie === 'BA3-DET' && mBA3.equipo.hostname === 'PC-BA3' && mBA3.equipo.modelo === 'EliteDesk 800' && mBA3.observacionesDetectadas === obsBA3 && mBA3.equipo.politicas.cumple === true && mBA3.equipo.redes.length === 2;
  console.log('BA3) observaciones compiladas con todo:', ba3, '| mantFromDetectado llena serie/host/modelo y políticas:', ba3b);
  // BA4: 'Usar este equipo' en Mantenimientos llena el formulario.
  loginAs('u1', 'Test User', 'usuario');
  CLOUD_ENABLED = true;
  detectados = [detBA3];
  renderMantDetectados();
  document.getElementById('mantDetList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-mant-det-use]' ? { getAttribute: function () { return 'BA3-DET'; } } : null; } } });
  var ba4form = document.getElementById('mantFormBox').hidden === false && document.getElementById('fM-serie').value === 'BA3-DET' && document.getElementById('fM-hostname').value === 'PC-BA3' && document.getElementById('fM-modelo').value === 'EliteDesk 800' && document.getElementById('fM-obsDet').value.indexOf('Procesador: Intel Core i7-10700') !== -1 && document.getElementById('fM-tecnico').value === 'Test User' && document.getElementById('fM-eq-redes').value.indexOf('192.168.1.45') !== -1;
  console.log('BA4) Usar este equipo llena el formulario (serie/host/modelo/obs/tecnico/redes):', ba4form);
  // BA5: crear orden bloqueada sin serie, sin hostname y sin modelo (el
  // toast dice cuál falta); con los tres, crea la orden.
  var upBA5 = [];
  global.Cloud.upsertMant = async function (d) { upBA5.push(d); };
  global.Cloud.asignarFolio = async function () { return '00001'; };
  var nBA5 = mantenimientos.length;
  fillMantFormBA('', '', '');
  document.getElementById('btnMantCrear')._h.click[0](); await sleep(20);
  var ba5sinSerie = mantenimientos.length === nBA5 && toastTxt().indexOf('número de serie') !== -1;
  document.getElementById('fM-serie').value = 'S-BA5';
  document.getElementById('btnMantCrear')._h.click[0](); await sleep(20);
  var ba5sinHost = mantenimientos.length === nBA5 && toastTxt().indexOf('hostname') !== -1;
  document.getElementById('fM-hostname').value = 'PC-BA5';
  document.getElementById('btnMantCrear')._h.click[0](); await sleep(20);
  var ba5sinMod = mantenimientos.length === nBA5 && toastTxt().indexOf('modelo') !== -1;
  document.getElementById('fM-modelo').value = 'Inspiron 3501';
  document.getElementById('btnMantCrear')._h.click[0](); await sleep(20);
  var creadaBA5 = mantenimientos.find(function (m) { return m.folio === '00001'; });
  var ba5creada = !!creadaBA5 && creadaBA5.estado === 'creada' && creadaBA5.equipo.serie === 'S-BA5' && creadaBA5.equipo.hostname === 'PC-BA5' && upBA5.length >= 1 && document.getElementById('mantOrderBox').hidden === false;
  console.log('BA5) sin serie bloquea:', ba5sinSerie, '| sin hostname bloquea:', ba5sinHost, '| sin modelo bloquea:', ba5sinMod, '| con los tres crea la orden con folio:', ba5creada);
  // BA6: folio 00001 y siguiente 00002 (contador simulado de la transacción).
  mantenimientos = [];
  var siguienteBA6 = 1;
  global.Cloud.asignarFolio = async function () { var n = siguienteBA6; siguienteBA6 = n + 1; return String(n).padStart(5, '0'); };
  fillMantFormBA('S-BA6A', 'PC-BA6A', 'Modelo A');
  document.getElementById('btnMantCrear')._h.click[0](); await sleep(20);
  var ordA = mantenimientos.find(function (m) { return m.equipo.serie === 'S-BA6A'; });
  fillMantFormBA('S-BA6B', 'PC-BA6B', 'Modelo B');
  document.getElementById('btnMantCrear')._h.click[0](); await sleep(20);
  var ordB = mantenimientos.find(function (m) { return m.equipo.serie === 'S-BA6B'; });
  var ba6 = !!ordA && ordA.folio === '00001' && !!ordB && ordB.folio === '00002' && siguienteBA6 === 3;
  console.log('BA6) primera orden folio 00001:', ba6, '| segunda orden folio 00002 y contador en 3:', !!ordB && ordB.folio === '00002' && siguienteBA6 === 3);
  // BA7: sin conexión no hay folio: se guarda como borrador sin folio; el
  // borrador también se guarda sin serie/hostname/modelo.
  global.Cloud.asignarFolio = async function () { throw new Error('offline'); };
  fillMantFormBA('S-BA7', 'PC-BA7', 'Modelo BA7');
  document.getElementById('btnMantCrear')._h.click[0](); await sleep(20);
  var borBA7 = mantenimientos.find(function (m) { return m.equipo.serie === 'S-BA7'; });
  var ba7 = !!borBA7 && borBA7.estado === 'borrador' && borBA7.folio === null && toastTxt().indexOf('Sin conexión') !== -1 && toastTxt().indexOf('borrador') !== -1;
  mantOpenForm(null, null);
  document.getElementById('fM-titulo').value = 'Borrador sin ids';
  document.getElementById('btnMantGuardar')._h.click[0]();
  var borBA7b = mantenimientos.find(function (m) { return m.tituloCaso === 'Borrador sin ids 2026'; });
  var ba7b = !!borBA7b && borBA7b.estado === 'borrador' && borBA7b.folio === null && borBA7b.equipo.serie === '' && borBA7b.equipo.hostname === '' && borBA7b.equipo.modelo === '' && borBA7b.tituloCaso === 'Borrador sin ids 2026' && borBA7b.anio === 2026 && toastTxt().indexOf('Borrador guardado') !== -1;
  console.log('BA7) sin conexión: borrador sin folio:', ba7, '| borrador sin serie/host/modelo sí guarda:', ba7b);
  // BA8: link de firma con id y WhatsApp con 52 antepuesto a 10 dígitos.
  var mBA8 = mkMant({ id: 'ba8', folio: '00003', estado: 'creada', whatsappUsuario: '55 1234-5678' });
  var ba8url = mantFirmaUrl(mBA8) === 'https://checklist-soporte.web.app/firma.html?id=ba8';
  var waBA8 = mantFirmaWaUrl(mBA8);
  var ba8wa = waBA8.indexOf('https://wa.me/525512345678?text=') === 0 && decodeURIComponent(waBA8.split('text=')[1]).indexOf('https://checklist-soporte.web.app/firma.html?id=ba8') !== -1 && decodeURIComponent(waBA8.split('text=')[1]).indexOf('folio 00003') !== -1;
  var ba8num = mantWaNumber('5512345678') === '525512345678' && mantWaNumber('+52 55 1234 5678') === '525512345678' && mantWaNumber('123456789012') === '123456789012';
  var openedBA8 = [];
  global.open = function (url, target) { openedBA8.push([url, target]); };
  mantenimientos = [mBA8];
  mantOrderId = 'ba8';
  mantEnviarLink();
  var ba8open = openedBA8.length === 1 && openedBA8[0][0] === waBA8 && openedBA8[0][1] === '_blank';
  console.log('BA8) link de firma con id:', ba8url, '| wa.me con 52 y link:', ba8wa, '| normalización de números:', ba8num, '| Enviar abre wa.me:', ba8open);
  // BA9: PDF bloqueado sin firma del técnico y sin firma del usuario; con
  // ambas, PDF con el formato de papel F0.S1.01 Rev0 (encabezado con las
  // tres empresas, folio en rojo, casillas, secciones y firmas);
  // imágenes JPEG incrustadas.
  var mBA9 = mkMant({ id: 'ba9', folio: '00001', estado: 'creada' });
  mBA9.firmaTecnico = '';
  var ba9sinTec = mantPdfFalta(mBA9) === 'la firma del técnico';
  mBA9.firmaTecnico = 'data:image/png;base64,iVBORw0KGgo=';
  var ba9sinUsr = mantPdfFalta(mBA9) === 'la firma del usuario';
  mBA9.firma = { nombre: 'Ana López', area: 'Ventas', comentarios: 'Todo bien', satisfaccion: 9, firma: 'data:image/png;base64,iVBORw0KGgo=', firmadoEn: Date.now() };
  var ba9ok = mantPdfFalta(mBA9) === null;
  await sharePdfMant(mkMant({ id: 'ba9b', folio: '00002', estado: 'creada', firmaTecnico: '' }));
  var ba9toast = toastTxt().indexOf('firma del técnico') !== -1;
  var pdfBA9 = Buffer.from(await buildPdfMant(mBA9, {}).arrayBuffer()).toString('latin1');
  var ba9need = ['ORDEN DE SERVICIO', 'FOLIO', '00001', 'F0.S1.01', 'Rev0.', 'Lapi', 'Ludi', 'Lapi Hemodiálisis', 'Rosa Blanca 63', '53371283', 'sistemas@lapi.com.mx', 'SOFTWARE', 'HARDWARE', 'ÁREA / UNIDAD', 'RESPONSABLE', 'NOMBRE DE QUIEN PRESTA EL SERVICIO', 'TIEMPO DE REPARACIÓN', 'TÍTULO DEL CASO', 'Laptop lenta', 'TIPO DE FALLA', 'Software', 'IDENTIFICACIÓN DEL EQUIPO', 'DESCRIPCIÓN DEL EQUIPO', 'Serie: S1', 'Hostname: PC-01', 'Modelo: Inspiron 3501', 'CONDICIONES GENERALES', 'MANTENIMIENTO PREVENTIVO', 'SOPLETEO, LIMPIEZA Y REVISIÓN DE:', 'DESCRIPCIÓN DE CAMBIOS', 'Se reinstaló el SO', 'CONCLUSIÓN', 'Equipo listo', 'FECHA DE PLANEACIÓN', 'FECHA DE LIBERACIÓN', '2026-11-20', 'SISTEMAS', 'ÁREA SOLICITANTE', 'Escala de satisfacción', '9 \\(EXCELENTE\\)', '[9]', 'INACEPTABLE', 'ACEPTABLE', 'EXCELENTE', 'FECHA, NOMBRE Y FIRMA DE CONFORMIDAD', 'Ana López', 'Ventas', 'Políticas: cambio cada 90 días', 'Procesador: Intel Core i5', 'Impresora: HP LaserJet', 'AnyDesk: 123 456 789', 'Usuario de sistemas: Sí', 'Observaciones: Sin observaciones', 'Datos del equipo:', 'Comentarios del usuario: Todo bien'];
  var ba9pdf = ba9need.every(function (s) { return pdfBA9.indexOf(s) !== -1; });
  var ba9x = (pdfBA9.match(/\(X\)/g) || []).length === 14;
  var JPEG1X1 = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AvwH/2Q==';
  var jpgBytes = new Uint8Array(Buffer.from(JPEG1X1, 'base64'));
  var pdfImg = Buffer.from(await buildPdfMant(mBA9, { tecnico: { bytes: jpgBytes, w: 1, h: 1 }, usuario: { bytes: jpgBytes, w: 1, h: 1 } }).arrayBuffer()).toString('latin1');
  var ba9img = pdfImg.indexOf('/Subtype /Image') !== -1 && pdfImg.indexOf('/DCTDecode') !== -1 && pdfImg.indexOf('/Imtecnico Do') !== -1 && pdfImg.indexOf('/Imusuario Do') !== -1 && (pdfImg.match(/\/Subtype \/Image/g) || []).length === 2;
  console.log('BA9) sin firma técnico bloquea:', ba9sinTec, '| sin firma usuario bloquea:', ba9sinUsr, '| con ambas listo:', ba9ok, '| botón avisa con toast:', ba9toast, '| PDF formato papel:', ba9pdf, '| 14 casillas marcadas:', ba9x, '| firmas JPEG incrustadas:', ba9img);
  // BA10: compartir copia solo con ambas firmas (botón deshabilitado sin
  // la del usuario; share nativo con el PDF cuando están las dos).
  var mBA10 = mkMant({ id: 'ba10', folio: '00004', estado: 'creada', firmaTecnico: 'data:image/png;base64,iVBORw0KGgo=' });
  mantenimientos = [mBA10];
  mantShowOrder('ba10');
  var ba10dis = document.getElementById('btnMantCompartir').disabled === true && document.getElementById('mantOrderNote').textContent.indexOf('firma del usuario') !== -1;
  await shareMantCopy(mBA10);
  var ba10toast = toastTxt().indexOf('firma del usuario') !== -1;
  mBA10.firma = { nombre: 'Ana López', area: 'Ventas', comentarios: '', satisfaccion: 8, firma: 'data:image/png;base64,iVBORw0KGgo=', firmadoEn: Date.now() };
  var sharedBA10 = [];
  global.Capacitor = { Plugins: { Filesystem: { writeFile: async function (o) { return { uri: 'file:///cache/' + o.path }; } }, Share: { share: async function (o) { sharedBA10.push(o); } } } };
  global.FileReader = class { constructor() { this.result = null; } readAsDataURL(blob) { var self = this; blob.arrayBuffer().then(function (ab) { self.result = 'data:application/pdf;base64,' + Buffer.from(ab).toString('base64'); if (self.onload) self.onload(); }); } };
  mantShowOrder('ba10');
  var ba10en = document.getElementById('btnMantCompartir').disabled === false;
  await shareMantCopy(mBA10);
  var ba10share = sharedBA10.length === 1 && sharedBA10[0].url === 'file:///cache/orden-servicio-00004.pdf' && sharedBA10[0].dialogTitle === 'Compartir copia con el usuario';
  console.log('BA10) sin firma usuario: botón deshabilitado y nota:', ba10dis, '| intento avisa con toast:', ba10toast, '| con ambas: botón habilitado:', ba10en, '| share nativo con el PDF:', ba10share);
  // BA11: visibilidad — el usuario normal solo ve los suyos (con respaldo
  // por nombre para registros viejos); el admin ve todos y filtra por usuario.
  teamUsers = [
    { uid: 'u1', nombre: 'Test User', rol: 'usuario', email: 'test@checklist.local' },
    { uid: 'uAxel', nombre: 'Axel Danyael', rol: 'usuario', email: 'axel@checklist.local' },
    { uid: 'uAle', nombre: 'Alejandro', rol: 'usuario', email: 'alejandro@checklist.local' },
  ];
  mantenimientos = [
    mkMant({ id: 'ba11-own', tecnicoUid: 'u1', tecnico: 'Test User', tituloCaso: 'Mío' }),
    mkMant({ id: 'ba11-axel', tecnicoUid: 'uAxel', tecnico: 'Axel Danyael', tituloCaso: 'De Axel' }),
    mkMant({ id: 'ba11-old', tecnicoUid: '', tecnico: 'Test User', tituloCaso: 'Viejo sin uid' }),
  ];
  loginAs('u1', 'Test User', 'usuario');
  renderMant();
  var htmlU = document.getElementById('mantList').innerHTML;
  var ba11u = htmlU.indexOf('Mío') !== -1 && htmlU.indexOf('De Axel') === -1 && htmlU.indexOf('Viejo sin uid') !== -1 && document.getElementById('mantAdminRow').hidden === true;
  loginAs('uGer', 'Gerardo', 'admin');
  mantAdminViewUid = 'todos';
  renderMant();
  var htmlA = document.getElementById('mantList').innerHTML;
  var ba11a = htmlA.indexOf('Mío') !== -1 && htmlA.indexOf('De Axel') !== -1 && htmlA.indexOf('Viejo sin uid') !== -1 && document.getElementById('mantAdminRow').hidden === false;
  mantAdminViewUid = 'uAxel';
  renderMant();
  var htmlAx = document.getElementById('mantList').innerHTML;
  var ba11ax = htmlAx.indexOf('De Axel') !== -1 && htmlAx.indexOf('Mío') === -1;
  mantAdminViewUid = 'todos';
  var ba11noToggle = html.indexOf('Ver mantenimientos de otros') === -1 && !html.includes('btnVerOtrosMant');
  console.log('BA11) usuario solo ve los suyos (+ respaldo por nombre):', ba11u, '| admin ve todos:', ba11a, '| admin filtra por analista:', ba11ax, '| sin toggle de ver otros:', ba11noToggle);
  // BA12: cancelar orden conserva el registro y el folio.
  var mBA12 = mkMant({ id: 'ba12', folio: '00005', estado: 'creada', tituloCaso: 'Para cancelar' });
  mantenimientos = [mBA12];
  loginAs('u1', 'Test User', 'usuario');
  var btnBA12 = {
    getAttribute: function (a) { return a === 'data-mant-cancel-order' ? 'ba12' : null; },
    hasAttribute: function (a) { return a === 'data-mant-cancel-order'; },
    closest: function (sel) { return sel === '[data-mant-cancel-order]' ? btnBA12 : null; },
    classList: { contains: function () { return false; } }
  };
  document.getElementById('mantList')._h.click[0]({ target: btnBA12 });
  var ba12modal = document.getElementById('confirmModal').hidden === false && document.getElementById('confirmMsg').textContent.indexOf('00005') !== -1;
  answerConfirm(false);
  await sleep(20);
  var ba12no = mantenimientos[0].estado === 'creada';
  document.getElementById('mantList')._h.click[0]({ target: btnBA12 });
  answerConfirm(true);
  await sleep(20);
  var ba12si = mantenimientos[0].estado === 'cancelada' && mantenimientos[0].folio === '00005' && mantenimientos.length === 1;
  console.log('BA12) cancelar pide confirmar con el folio:', ba12modal, '| con No no cancela:', ba12no, '| con Sí cancela y conserva folio:', ba12si);
  // BA13: serie, hostname y modelo arriba de la tarjeta y del formulario.
  var mBA13 = mkMant({ id: 'ba13', tituloCaso: 'Tarjeta ids' });
  var cardBA13 = mantCardHtml(mBA13);
  var ba13card = cardBA13.indexOf('Serie: S1 · Hostname: PC-01 · Modelo: Inspiron 3501') !== -1 && cardBA13.indexOf('mant-id-line') !== -1 && cardBA13.indexOf('mant-id-line') < cardBA13.indexOf('Técnico:');
  var ba13hero = html.indexOf('mant-hero') !== -1 && html.indexOf('id="fM-serie"') < html.indexOf('id="fM-tecnico"') && html.indexOf('id="fM-hostname"') < html.indexOf('id="fM-tecnico"') && html.indexOf('id="fM-modelo"') < html.indexOf('id="fM-tecnico"') && html.includes('No. de serie *') && html.includes('Hostname *') && html.includes('Modelo *');
  console.log('BA13) tarjeta con serie/host/modelo arriba:', ba13card, '| formulario con cuadro destacado arriba:', ba13hero);
  // BA14: al entrar, la suscripción filtra por tecnicoUid para usuarios
  // normales y sin filtro para el admin; el login cae en el selector.
  var subBA14 = [];
  global.Cloud.subscribeMantenimientos = function (cb, uid) { subBA14.push(uid); return function () {}; };
  global.Cloud.subscribeRenta = function () { return function () {}; };
  global.Cloud.subscribePreparations = function () { return function () {}; };
  global.Cloud.subscribeDetectados = function () { return function () {}; };
  global.Cloud.subscribePresence = function () { return function () {}; };
  global.Cloud.subscribeChat = function () { return function () {}; };
  global.Cloud.subscribeDm = function () { return function () {}; };
  global.Cloud.heartbeat = function () {};
  global.Cloud.pruneChat = function () {};
  global.Cloud.clearPresence = function () {};
  global.Cloud.listUsers = async function () { return []; };
  global.Cloud.getAllMantenimientos = async function () { return []; };
  global.Cloud.getUserDoc = async function () { return { activo: true, rol: 'usuario', nombre: 'Test User', email: 'test@checklist.local' }; };
  localStorage.setItem('checklist-soporte-migrado-v2:u1', '1');
  localStorage.setItem('checklist-soporte-migrado-preps-v1:u1', '1');
  localStorage.setItem('checklist-soporte-migrado-mant-v1:u1', '1');
  await onAuthChanged({ uid: 'u1', email: 'test@checklist.local' });
  await sleep(20);
  var ba14user = subBA14.length === 1 && subBA14[0] === 'u1' && document.getElementById('viewInicio').hidden === false;
  global.Cloud.getUserDoc = async function () { return { activo: true, rol: 'admin', nombre: 'Gerardo', email: 'gerardo@checklist.local' }; };
  localStorage.setItem('checklist-soporte-migrado-v2:uGer', '1');
  localStorage.setItem('checklist-soporte-migrado-preps-v1:uGer', '1');
  localStorage.setItem('checklist-soporte-migrado-mant-v1:uGer', '1');
  subBA14.length = 0;
  await onAuthChanged({ uid: 'uGer', email: 'gerardo@checklist.local' });
  await sleep(20);
  var ba14admin = subBA14.length === 1 && subBA14[0] === null;
  console.log('BA14) usuario suscribe solo sus mantenimientos y cae en el selector:', ba14user, '| admin suscribe todo:', ba14admin);
  // BA15: el técnico se pre-llena con el login y lo escrito a mano se respeta.
  loginAs('u1', 'Test User', 'usuario');
  mantOpenForm(null, null);
  var ba15auto = document.getElementById('fM-tecnico').value === 'Test User';
  document.getElementById('fM-tecnico').value = 'Otro Nombre';
  prefillMantTecnico();
  var ba15manual = document.getElementById('fM-tecnico').value === 'Otro Nombre';
  document.getElementById('fM-tecnico').value = '';
  prefillMantTecnico();
  var ba15refill = document.getElementById('fM-tecnico').value === 'Test User';
  console.log('BA15) técnico auto con el login:', ba15auto, '| escrito a mano se respeta:', ba15manual, '| vacío se vuelve a llenar:', ba15refill);
  // BA16: cancelar el formulario pide confirmar solo si tiene datos.
  mantOpenForm(null, null);
  document.getElementById('fM-titulo').value = 'Algo';
  document.getElementById('btnMantCancelar')._h.click[0]();
  var ba16modal = document.getElementById('confirmModal').hidden === false;
  answerConfirm(false);
  await sleep(20);
  var ba16no = document.getElementById('mantFormBox').hidden === false;
  document.getElementById('btnMantCancelar')._h.click[0]();
  answerConfirm(true);
  await sleep(20);
  var ba16si = document.getElementById('mantFormBox').hidden === true;
  mantOpenForm(null, null);
  document.getElementById('btnMantCancelar')._h.click[0]();
  var ba16vacio = document.getElementById('mantFormBox').hidden === true && document.getElementById('confirmModal').hidden === true;
  console.log('BA16) con datos pide confirmar:', ba16modal, '| con No sigue abierto:', ba16no, '| con Sí se descarta:', ba16si, '| vacío se cierra sin preguntar:', ba16vacio);
  // BA17: ida y vuelta a la nube + la firma de más de 700 KB no viaja.
  var mBA17 = mkMant();
  mBA17.firmaTecnico = 'x'.repeat(700001);
  var docBA17 = mantToCloudDoc(mBA17);
  var backBA17 = mantFromCloud(docBA17);
  var ba17 = docBA17.firmaTecnico === '' && backBA17.firmaTecnico === '' && backBA17.equipo.serie === 'S1' && backBA17.equipo.politicas.cumple === true && backBA17.identificacion.impresora === true && backBA17.condiciones.notas === '' && backBA17.firma === null && docBA17.folio === null;
  var mBA17b = mkMant();
  mBA17b.firmaTecnico = 'data:image/png;base64,abc';
  var ba17b = mantToCloudDoc(mBA17b).firmaTecnico === 'data:image/png;base64,abc';
  console.log('BA17) firma >700KB no viaja y el resto vuelve intacto:', ba17, '| firma pequeña sí viaja:', ba17b);
  // BA18: reglas exactas de mantenimientos y folios.
  var ba18 = rules.includes('allow list: if isActive() && (isAdmin() || resource.data.tecnicoUid == request.auth.uid)') && rules.includes("changedKeys().hasOnly(['firma', 'estado'])") && rules.includes("request.resource.data.estado == 'firmada'") && rules.includes('match /config/folios') && rules.includes('request.resource.data.siguiente == resource.data.siguiente + 1') && rules.includes('allow create: if isActive() && request.resource.data.siguiente is int');
  console.log('BA18) reglas: lista propia/admin, firma pública solo firma+estado, folios +1:', ba18);

  // BB: serie nueva 2.5.1 — 12 cambios + punto 13 (conformidad abajo a la derecha).
  var DESC_CAMBIOS_DEF = 'se realiza mantenimiento preventivo en hardware y software, sopleteo y limpieza general, instalación de actualización, revisión de políticas y antivirus, desinstalación de software no permitido';
  function pdfTextRows(pdfStr) {
    var out = [], re = /BT \/(F\d) (\d+(?:\.\d+)?) Tf ([\d.]+) ([\d.]+) Td \(((?:\\.|[^()\\])*)\) Tj ET/g, mm;
    while ((mm = re.exec(pdfStr))) out.push({ f: mm[1], s: Number(mm[2]), x: Number(mm[3]), y: Number(mm[4]), t: mm[5] });
    return out;
  }
  async function pdfStrOf(m, imgs) {
    return Buffer.from(await buildPdfMant(m, imgs || {}).arrayBuffer()).toString('latin1');
  }
  // BB0: versión 2.5.5 en 2 sitios exactos, 0 de 2.5.4 y 0 diálogos nativos.
  var bb0nat = (html.match(/alert\(/g) || []).length === 0 && (html.match(/confirm\(/g) || []).length === 0 && (html.match(/prompt\(/g) || []).length === 0;
  console.log('BB0) 2.5.49 en 2 sitios:', n271 === 3, '| 0 de 2.5.48:', !html.includes('2.5.48'), '| 0 alert/confirm/prompt:', bb0nat);
  // BB1: empresa — default Lapi, se guarda, se ve en tarjeta/orden/PDF;
  // con Ludi el PDF NO lleva el bloque de contacto de Lapi.
  loginAs('u1', 'Test User', 'usuario');
  mantOpenForm(null, null);
  var bb1def = document.getElementById('fM-empresa').value === 'Lapi';
  document.getElementById('fM-empresa').value = 'Ludi';
  var mBB1 = mantReadForm();
  var bb1read = mBB1.empresa === 'Ludi';
  var mBB1ludi = mkMant({ empresa: 'Ludi', tituloCaso: 'Caso Ludi' });
  var bb1card = mantCardHtml(mBB1ludi).indexOf('Ludi') !== -1;
  mantenimientos = [mBB1ludi];
  mantShowOrder(mBB1ludi.id);
  var bb1ord = document.getElementById('mantOrderBody').innerHTML.indexOf('Empresa: Ludi') !== -1;
  var pdfLudi = await pdfStrOf(mBB1ludi);
  var bb1pdfLudi = pdfLudi.indexOf('Ludi') !== -1 && pdfLudi.indexOf('Rosa Blanca 63') === -1 && pdfLudi.indexOf('sistemas@lapi.com.mx') === -1 && pdfLudi.indexOf('53371283') === -1;
  var pdfLapi = await pdfStrOf(mkMant({}));
  var bb1pdfLapi = pdfLapi.indexOf('Rosa Blanca 63') !== -1 && pdfLapi.indexOf('sistemas@lapi.com.mx') !== -1 && pdfLapi.indexOf('53371283') !== -1 && (pdfLapi.match(/\(X\)/g) || []).length === 14;
  console.log('BB1) empresa default Lapi:', bb1def, '| se lee Ludi:', bb1read, '| tarjeta muestra Ludi:', bb1card, '| vista de orden muestra Ludi:', bb1ord, '| PDF Ludi sin contacto Lapi:', bb1pdfLudi, '| PDF Lapi con contacto:', bb1pdfLapi);
  // BB2: tipo — ambos checkboxes marcados al abrir (nuevo y detectado);
  // quitar uno deja solo el otro; quitar los dos bloquea la creación.
  mantOpenForm(null, null);
  var bb2def = document.getElementById('fM-tipo-sw').checked === true && document.getElementById('fM-tipo-hw').checked === true;
  document.getElementById('fM-tipo-hw').checked = false;
  var bb2sw = mantReadForm().tipo === 'SOFTWARE';
  document.getElementById('fM-tipo-sw').checked = false;
  var bb2none = mantReadForm().tipo === '' && mantFaltaCrear(Object.assign(mantReadForm(), { equipo: { serie: 'S', hostname: 'H', modelo: 'M' }, area: 'A', responsable: 'R', tituloCaso: 'T', tipoFalla: 'F', descripcionEquipo: 'D', fechaServicio: '2026-11-16', whatsappUsuario: '5512345678', firmaTecnico: 'data:image/png;base64,xx' })) === 'el tipo de mantenimiento';
  var mBB2old = mkMant({ tipo: 'HARDWARE' });
  mantOpenForm(mBB2old, null);
  var bb2old = document.getElementById('fM-tipo-sw').checked === false && document.getElementById('fM-tipo-hw').checked === true;
  console.log('BB2) ambos marcados al abrir:', bb2def, '| solo SOFTWARE al quitar HARDWARE:', bb2sw, '| ninguno bloquea crear:', bb2none, '| orden vieja HARDWARE marca solo ese:', bb2old);
  // BB3: diagonales — tiempos, tipo de falla y fechas plan/compromiso/
  // periodo se prellenan con '/' solo si están vacíos; lo guardado se respeta.
  mantOpenForm(null, null);
  var bb3def = ['fM-tRep', 'fM-tViaje', 'fM-tCaido', 'fM-tipoFalla', 'fM-fechaPlan', 'fM-fechaComp', 'fM-periodoPrueba'].every(function (id) { return document.getElementById(id).value === '/'; });
  var mBB3 = mkMant({ tiempoReparacion: '3 horas', tiempoViaje: '', tiempoSistemaCaido: '', tipoFalla: 'Disco', fechaPlaneacion: '2026-11-10', fechaCompromiso: '', periodoPrueba: '7 días' });
  mantOpenForm(mBB3, null);
  var bb3keep = document.getElementById('fM-tRep').value === '3 horas' && document.getElementById('fM-tipoFalla').value === 'Disco' && document.getElementById('fM-fechaPlan').value === '2026-11-10' && document.getElementById('fM-periodoPrueba').value === '7 días' && document.getElementById('fM-tViaje').value === '/' && document.getElementById('fM-tCaido').value === '/' && document.getElementById('fM-fechaComp').value === '/';
  console.log('BB3) diagonales por default:', bb3def, '| valores guardados se respetan:', bb3keep);
  // BB4: título compuesto con año — default, año actual, deducción en viejas.
  mantOpenForm(null, null);
  var bb4def = document.getElementById('fM-titulo').value === 'Mantenimiento Preventivo sistemas' && String(document.getElementById('fM-anio').value) === '2026';
  document.getElementById('fM-serie').value = 'S-BB4'; document.getElementById('fM-hostname').value = 'PC-BB4'; document.getElementById('fM-modelo').value = 'Modelo BB4';
  document.getElementById('fM-area').value = 'Sistemas'; document.getElementById('fM-responsable').value = 'Ana';
  document.getElementById('fM-tipoFalla').value = 'Preventivo'; document.getElementById('fM-fechaServ').value = '2026-11-16'; document.getElementById('fM-whatsapp').value = '5512345678';
  mantFirmaData = 'data:image/png;base64,iVBORw0KGgo=';
  var mBB4 = mantReadForm();
  var bb4comp = mBB4.tituloCaso === 'Mantenimiento Preventivo sistemas 2026' && mBB4.anio === 2026;
  var mBB4old = mkMant({ tituloCaso: 'Caso viejo' });
  mantOpenForm(mBB4old, null);
  var bb4old = String(document.getElementById('fM-anio').value) === '2026' && document.getElementById('fM-titulo').value === 'Caso viejo' && mantReadForm().tituloCaso === 'Caso viejo 2026';
  var mBB4y = mkMant({ tituloCaso: 'Mantenimiento Preventivo sistemas 2024', anio: undefined });
  mantOpenForm(mBB4y, null);
  var bb4y = String(document.getElementById('fM-anio').value) === '2024' && mantReadForm().tituloCaso === 'Mantenimiento Preventivo sistemas 2024';
  console.log('BB4) título y año por default:', bb4def, '| guardado compuesto 2026:', bb4comp, '| vieja sin año deduce 2026:', bb4old, '| título con 2024 deduce 2024:', bb4y);
  // BB5: descripción del equipo = hostname (al abrir y al teclear).
  mantOpenForm(mantFromDetectado(detBA3), detBA3.id);
  var bb5det = document.getElementById('fM-descEquipo').value === 'PC-BA3';
  mantOpenForm(null, null);
  document.getElementById('fM-descEquipo').value = '';
  document.getElementById('fM-hostname').value = 'PC-NUEVO';
  document.getElementById('fM-hostname')._h.input[0]();
  var bb5type = document.getElementById('fM-descEquipo').value === 'PC-NUEVO';
  document.getElementById('fM-descEquipo').value = 'Descripción manual';
  document.getElementById('fM-hostname').value = 'PC-OTRO';
  document.getElementById('fM-hostname')._h.input[0]();
  var bb5manual = document.getElementById('fM-descEquipo').value === 'Descripción manual';
  console.log('BB5) detectado llena descripción con hostname:', bb5det, '| teclear hostname la copia si está vacía:', bb5type, '| escrita a mano se respeta:', bb5manual);
  // BB6: descripción de cambios por default (texto exacto), editable.
  mantOpenForm(null, null);
  var bb6def = document.getElementById('fM-descCambios').value === DESC_CAMBIOS_DEF;
  var mBB6 = mkMant({ descripcionCambios: 'Cambios míos' });
  mantOpenForm(mBB6, null);
  var bb6keep = document.getElementById('fM-descCambios').value === 'Cambios míos';
  console.log('BB6) cambios por default exacto:', bb6def, '| guardado se respeta:', bb6keep);
  // BB7: PDF — bloques Planeación/Compromiso/Periodo con '/', Liberación
  // con fecha elegida y ambas firmas.
  var mBB7 = mkMant({ id: 'bb7', folio: '00007', estado: 'creada', fechaPlaneacion: '/', fechaCompromiso: '/', periodoPrueba: '/', fechaLiberacion: '2026-11-20', firmaTecnico: 'data:image/png;base64,iVBORw0KGgo=' });
  mBB7.firma = { nombre: 'Ana López', area: 'Ventas', comentarios: '', satisfaccion: 9, firma: 'data:image/png;base64,iVBORw0KGgo=', firmadoEn: Date.now() };
  var pdfBB7 = await pdfStrOf(mBB7);
  var rowsBB7 = pdfTextRows(pdfBB7);
  var bb7slash = rowsBB7.filter(function (r) { return r.t === '/'; }).length === 3 && pdfBB7.indexOf('FECHA DE PLANEACIÓN') !== -1 && pdfBB7.indexOf('FECHA DE COMPROMISO DE INSTALACIÓN') !== -1 && pdfBB7.indexOf('PERIODO DE PRUEBA') !== -1;
  var bb7lib = pdfBB7.indexOf('2026-11-20') !== -1 && pdfBB7.indexOf('FECHA DE LIBERACIÓN') !== -1 && pdfBB7.indexOf('ÁREA SOLICITANTE') !== -1 && pdfBB7.indexOf('Fecha: ' + fmtFecha(mBB7.firma.firmadoEn)) !== -1 && !!rowsBB7.find(function (r) { return r.t === 'Test User' && r.x > 400; }) && !!rowsBB7.find(function (r) { return r.t === 'Ana López' && r.x > 400; }) && pdfBB7.indexOf('Firma: Ana López \\(guardada en la app\\)') !== -1;
  console.log('BB7) bloques con diagonales:', bb7slash, '| Liberación con fecha y ambas firmas:', bb7lib);
  // BB8: admin elimina órdenes (tarjeta y vista); el usuario no ve el botón.
  var delCloudBB8 = [];
  global.Cloud.deleteMant = async function (id) { delCloudBB8.push(id); };
  var mBB8 = mkMant({ id: 'bb8', folio: '00008', estado: 'creada', tituloCaso: 'Para borrar' });
  cloudRole = 'usuario';
  var bb8nouser = mantCardHtml(mBB8).indexOf('data-mant-del-order') === -1;
  cloudRole = 'admin';
  var bb8admin = mantCardHtml(mBB8).indexOf('data-mant-del-order="bb8"') !== -1;
  mantenimientos = [mBB8];
  mantShowOrder('bb8');
  var bb8view = document.getElementById('btnMantEliminarOrden').hidden === false;
  loginAs('u1', 'Test User', 'usuario');
  mantenimientos = [mBB8];
  mantShowOrder('bb8');
  var bb8viewUser = document.getElementById('btnMantEliminarOrden').hidden === true;
  loginAs('uGer', 'Gerardo', 'admin');
  mantenimientos = [mBB8];
  var btnBB8 = {
    getAttribute: function (a) { return a === 'data-mant-del-order' ? 'bb8' : null; },
    hasAttribute: function (a) { return a === 'data-mant-del-order'; },
    closest: function (sel) { return sel === '[data-mant-del-order]' ? btnBB8 : null; },
    classList: { contains: function () { return false; } }
  };
  document.getElementById('mantList')._h.click[0]({ target: btnBB8 });
  var bb8modal = document.getElementById('confirmModal').hidden === false && document.getElementById('confirmMsg').textContent.indexOf('no se puede deshacer') !== -1;
  answerConfirm(false);
  await sleep(20);
  var bb8no = mantenimientos.length === 1;
  document.getElementById('mantList')._h.click[0]({ target: btnBB8 });
  answerConfirm(true);
  await sleep(20);
  var bb8si = mantenimientos.length === 0 && delCloudBB8.indexOf('bb8') !== -1 && toastTxt().indexOf('eliminada') !== -1;
  console.log('BB8) usuario sin botón en tarjeta:', bb8nouser, '| admin con botón:', bb8admin, '| vista admin muestra Eliminar:', bb8view, '| vista usuario lo oculta:', bb8viewUser, '| pide confirmar:', bb8modal, '| con No no borra:', bb8no, '| con Sí borra local+nube:', bb8si);
  // BB9: firma.html — botón Cerrar, window.close a los 800 ms, aviso y empresa.
  var firmaHtml = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/hosting/public/firma.html', 'utf8');
  var bb9btn = firmaHtml.includes('id="btnCerrarSigned"') && firmaHtml.includes('id="btnCerrarDone"') && firmaHtml.includes('>Cerrar</button>');
  var bb9close = firmaHtml.includes('window.close()') && firmaHtml.includes('}, 800);') && firmaHtml.includes('Ya puedes cerrar esta ventana');
  var bb9emp = firmaHtml.includes("['Empresa', o.empresa || 'Lapi']");
  console.log('BB9) firma.html botón Cerrar en ambas vistas:', bb9btn, '| close + 800 ms + aviso:', bb9close, '| muestra la empresa:', bb9emp);
  // BB10: PDF válido con ambas firmas (bytes > 0 y folio) y compartir
  // habilitado; sin ambas, PDF bloqueado con toast y botón deshabilitado.
  var mBB10 = mkMant({ id: 'bb10', folio: '00010', estado: 'creada', firmaTecnico: 'data:image/png;base64,iVBORw0KGgo=' });
  mBB10.firma = { nombre: 'Ana López', area: 'Ventas', comentarios: '', satisfaccion: 8, firma: 'data:image/png;base64,iVBORw0KGgo=', firmadoEn: Date.now() };
  var blobBB10 = buildPdfMant(mBB10, {});
  var bufBB10 = Buffer.from(await blobBB10.arrayBuffer());
  var bb10pdf = bufBB10.length > 0 && bufBB10.toString('latin1').indexOf('%PDF') === 0 && bufBB10.toString('latin1').indexOf('FOLIO') !== -1 && bufBB10.toString('latin1').indexOf('00010') !== -1;
  mantenimientos = [mBB10];
  mantShowOrder('bb10');
  var bb10en = document.getElementById('btnMantCompartir').disabled === false;
  var mBB10b = mkMant({ id: 'bb10b', folio: '00011', estado: 'creada', firmaTecnico: '' });
  mantenimientos = [mBB10b];
  mantShowOrder('bb10b');
  var bb10dis = document.getElementById('btnMantCompartir').disabled === true && document.getElementById('mantOrderNote').textContent.indexOf('firma del técnico') !== -1;
  await sharePdfMant(mBB10b);
  var bb10toast = toastTxt().indexOf('firma del técnico') !== -1;
  console.log('BB10) PDF válido con folio:', bb10pdf, '| compartir habilitado con ambas:', bb10en, '| sin firma: botón deshabilitado y nota:', bb10dis, '| intento avisa con toast:', bb10toast);
  // BB11: compartir sin Capacitor no miente: descarga el PDF y lo avisa.
  global.Capacitor = undefined;
  global.FileReader = global.FileReader || class { constructor() { this.result = null; } readAsDataURL(blob) { var self = this; blob.arrayBuffer().then(function (ab) { self.result = 'data:application/pdf;base64,' + Buffer.from(ab).toString('base64'); if (self.onload) self.onload(); }); } };
  await shareMantCopy(mBB10);
  var bb11 = toastTxt().indexOf('PDF descargado: orden-servicio-00010.pdf') !== -1;
  console.log('BB11) sin Capacitor: descarga el PDF y avisa (no dice que compartió):', bb11);
  // BB12: punto 13 — la conformidad es el cierre final, abajo a la derecha.
  var JPEG1X1_BB = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AvwH/2Q==';
  var jpgBB = new Uint8Array(Buffer.from(JPEG1X1_BB, 'base64'));
  var pdfBB12 = await pdfStrOf(mBB10, { tecnico: { bytes: jpgBB, w: 1, h: 1 }, usuario: { bytes: jpgBB, w: 1, h: 1 } });
  var rowsBB12 = pdfTextRows(pdfBB12);
  var confBB12 = rowsBB12.find(function (r) { return r.t.indexOf('FECHA, NOMBRE Y FIRMA DE CONFORMIDAD') === 0; });
  var nomBB12 = rowsBB12.find(function (r) { return r.t.indexOf('Nombre: Ana L') === 0; });
  var fecBB12 = rowsBB12.find(function (r) { return r.t.indexOf('Fecha: ') === 0 && r.x > 297; });
  var bb12x = !!confBB12 && Math.abs(confBB12.x - 307) < 1.5;
  var bb12order = pdfBB12.indexOf('FECHA, NOMBRE Y FIRMA DE CONFORMIDAD') > pdfBB12.indexOf('FECHA DE LIBERACIÓN') && pdfBB12.indexOf('FECHA, NOMBRE Y FIRMA DE CONFORMIDAD') < pdfBB12.indexOf('F0.S1.01') && pdfBB12.lastIndexOf('/Imusuario Do') > pdfBB12.indexOf('FECHA, NOMBRE Y FIRMA DE CONFORMIDAD');
  var bb12rows = !!nomBB12 && nomBB12.x > 297 && !!fecBB12 && fecBB12.t.indexOf('Hora: ') === -1 && fecBB12.t === 'Fecha: ' + fmtFecha(mBB10.firma.firmadoEn);
  var pdfBB12b = await pdfStrOf(mkMant({ id: 'bb12b', folio: '00012', estado: 'creada', firmaTecnico: 'data:image/png;base64,iVBORw0KGgo=' }));
  var rowsBB12b = pdfTextRows(pdfBB12b);
  var pendBB12 = rowsBB12b.find(function (r) { return r.t === 'Pendiente de firma.'; });
  var bb12pend = !!pendBB12 && pendBB12.x > 297;
  console.log('BB12) conformidad abajo a la derecha (x=' + (confBB12 ? confBB12.x : '—') + ' esperado 307):', bb12x, '| es el cierre tras Liberación y antes del pie:', bb12order, '| nombre/fecha a la derecha (sin hora):', bb12rows, '| sin firma del usuario: pendiente a la derecha:', bb12pend);

  // 252: serie nueva 2.5.2 — #btnMantDetectar en Mantenimientos.
  function det252(over) { return Object.assign({ id: 'SERIE-M1', hostname: 'PC-MANT-1', marca: 'HP', modelo: 'EliteDesk 800', serie: 'SERIE-M1', cpu: 'Intel i5', ramGB: 8, discoGB: 256, so: 'Windows 11', tipo: 'Desktop', detectadoEn: Date.now() - 60000, detectadoPor: 'Test User', creadoPor: 'u1', usado: false }, over || {}); }
  // 252A: el botón existe en el HTML y se oculta sin Desktop (patrón AN3).
  var btnMantDet252 = document.getElementById('btnMantDetectar');
  var btnDet252 = document.getElementById('btnDetectar');
  var htmlMantBtn252 = html.includes('id="btnMantDetectar" hidden') && html.includes('Detectar equipo') && html.includes('solo en escritorio');
  machineId = null; detectingNow = false; detectados = [];
  global.Desktop = undefined;
  refreshDetectarBtn();
  var hidNoDesk252 = btnMantDet252.hidden === true && btnDet252.hidden === true;
  global.Desktop = { getMachineId: async function () { return 'M1-MACHINE'; }, detect: async function () { return {}; } };
  refreshDetectarBtn();
  var shownDesk252 = btnMantDet252.hidden === false && btnDet252.hidden === false;
  console.log('252A) botón en HTML (id + oculto + texto + small):', htmlMantBtn252, '| sin Desktop ambos ocultos:', hidNoDesk252, '| con Desktop ambos visibles:', shownDesk252);
  // 252B: refreshDetectarBtn() pone a AMBOS botones el mismo estado.
  loginAs('u1', 'Test User', 'usuario');
  CLOUD_ENABLED = true;
  global.Desktop = { getMachineId: async function () { return 'MANT-1'; }, detect: async function () { return {}; } };
  await loadMachineId();
  var mid252 = machineId === 'MANT-1';
  detectados = [det252({ id: 'MANT-1', serie: 'MANT-1' })];
  renderDetectados();
  var blocked252 = btnDet252.disabled === true && btnDet252.innerHTML.indexOf('Equipo detectado') !== -1 && btnMantDet252.disabled === true && btnMantDet252.innerHTML.indexOf('Equipo detectado') !== -1;
  detectados = [];
  renderDetectados();
  var freed252 = btnDet252.disabled === false && btnDet252.innerHTML.indexOf('Detectar este equipo') !== -1 && btnMantDet252.disabled === false && btnMantDet252.innerHTML.indexOf('Detectar equipo') !== -1 && btnMantDet252.innerHTML.indexOf('Detectar este equipo') === -1;
  var rep252b = [];
  global.Cloud.reportDetected = async function (info) { rep252b.push(info); return {}; };
  var resolve252 = null;
  global.Desktop = { getMachineId: async function () { return 'MANT-1'; }, detect: function () { return new Promise(function (res) { resolve252 = res; }); } };
  machineId = null; detectados = [];
  btnDet252.innerHTML = 'Detectar este equipo';
  btnMantDet252.innerHTML = 'Detectar equipo';
  document.getElementById('btnDetectar')._h.click[0]();
  var prog252 = btnDet252.disabled === true && btnDet252.innerHTML.indexOf('Detectando software...') !== -1 && btnMantDet252.disabled === true && btnMantDet252.innerHTML.indexOf('Detectando software...') !== -1;
  resolve252({ hostname: 'PC-PROG252', marca: 'Lenovo', modelo: 'ThinkCentre', serie: 'SPROG252', cpu: 'i5', ramGB: 8, discoGB: 256, so: 'Windows 11', tipo: 'Desktop', detectadoEn: Date.now() });
  await sleep(20);
  var rest252 = btnDet252.disabled === false && btnDet252.innerHTML === 'Detectar este equipo' && btnMantDet252.disabled === false && btnMantDet252.innerHTML.indexOf('Detectar equipo') !== -1 && btnMantDet252.innerHTML.indexOf('Detectar este equipo') === -1;
  console.log('252B) machineId cargado:', mid252, '| pendiente bloquea AMBOS con Equipo detectado:', blocked252, '| al liberar cada uno recupera su etiqueta:', freed252, '| detectando AMBOS en progreso:', prog252, '| al terminar cada uno restaura su etiqueta:', rest252);
  // 252C: pulsar #btnMantDetectar detecta, reporta con el técnico y abre el panel.
  loginAs('u1', 'Test User', 'usuario');
  showVista('mant');
  machineId = null; machineIdTried = false; machineIdDesktop = null; detectingNow = false; detectados = [];
  var reported252 = [];
  global.Desktop = { getMachineId: async function () { return 'M1-MACHINE'; }, detect: async function () { return { hostname: 'PC-MANT-1', marca: 'HP', modelo: 'EliteDesk 800', serie: 'SERIE-M1', cpu: 'Intel i5', ramGB: 8, discoGB: 256, so: 'Windows 11', tipo: 'Desktop', detectadoEn: Date.now() }; } };
  global.Cloud.reportDetected = async function (d) { reported252.push(d); detectados.push(Object.assign({}, d, { id: d.serie || 'X', usado: false, creadoPor: 'u1' })); };
  document.getElementById('mantDetBox').hidden = true;
  document.getElementById('btnMantDetectar')._h.click[0]();
  await sleep(30);
  var rep252c = reported252.length === 1 && reported252[0].hostname === 'PC-MANT-1' && reported252[0].detectadoPor === 'Test User';
  var open252c = document.getElementById('mantDetBox').hidden === false && document.getElementById('mantDetList').innerHTML.indexOf('PC-MANT-1') !== -1;
  var detCb252 = null;
  global.Cloud.getUserDoc = async function () { return { activo: true, rol: 'usuario', nombre: 'Test User', email: 'test@checklist.local' }; };
  global.Cloud.isInitialized = async function () { return true; };
  global.Cloud.getAllRenta = async function () { return []; };
  global.Cloud.upsertRenta = async function () {};
  global.Cloud.getAllPreparations = async function () { return []; };
  global.Cloud.upsertPrep = async function () {};
  global.Cloud.subscribeRenta = function () { return function () {}; };
  global.Cloud.subscribePreparations = function () { return function () {}; };
  global.Cloud.subscribeDetectados = function (cb) { detCb252 = cb; return function () {}; };
  global.Cloud.subscribeMantenimientos = function () { return function () {}; };
  global.Cloud.subscribePresence = function () { return function () {}; };
  global.Cloud.subscribeChat = function () { return function () {}; };
  global.Cloud.subscribeDm = function () { return function () {}; };
  global.Cloud.heartbeat = function () {};
  global.Cloud.pruneChat = function () {};
  global.Cloud.clearPresence = function () {};
  global.Cloud.listUsers = async function () { return []; };
  localStorage.setItem('checklist-soporte-migrado-v2:u1', '1');
  localStorage.setItem('checklist-soporte-migrado-preps-v1:u1', '1');
  localStorage.setItem('checklist-soporte-migrado-mant-v1:u1', '1');
  state.preparations = [];
  state.renta = [];
  await onAuthChanged({ uid: 'u1', email: 'test@checklist.local' });
  await sleep(20);
  var sub252 = typeof detCb252 === 'function';
  var stillOpen252 = document.getElementById('mantDetBox').hidden === false;
  detCb252(detectados.concat([det252({ id: 'SERIE-M2', hostname: 'PC-MANT-2', modelo: 'OptiPlex', serie: 'SERIE-M2', detectadoPor: 'Alejandro' })]));
  var rerender252 = document.getElementById('mantDetList').innerHTML.indexOf('PC-MANT-2') !== -1 && document.getElementById('mantDetList').innerHTML.indexOf('PC-MANT-1') !== -1;
  document.getElementById('mantDetBox').hidden = true;
  detCb252([det252({ id: 'SERIE-M3', hostname: 'PC-MANT-3', modelo: 'ThinkCentre', serie: 'SERIE-M3', detectadoPor: 'Gerardo' })]);
  var noRerender252 = document.getElementById('mantDetList').innerHTML.indexOf('PC-MANT-3') === -1 && document.getElementById('mantDetList').innerHTML.indexOf('PC-MANT-2') !== -1;
  console.log('252C) Detectar desde mant reporta con el técnico:', rep252c, '| abre el panel y lista el equipo:', open252c, '| suscripción capturada:', sub252, '| panel sigue abierto tras entrar:', stillOpen252, '| la suscripción re-renderiza el panel abierto:', rerender252, '| con el panel cerrado no re-renderiza:', noRerender252);
  // 252D: el panel ofrece dar mantenimiento al detectado y prellena el formulario (patrón BA4).
  detectados = [det252()];
  renderMantDetectados();
  var mantList252 = document.getElementById('mantDetList').innerHTML;
  var hasBtn252d = mantList252.indexOf('🔧 Dar mantenimiento a este equipo') !== -1 && mantList252.indexOf('data-mant-det-use="SERIE-M1"') !== -1;
  document.getElementById('mantDetList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-mant-det-use]' ? { getAttribute: function () { return 'SERIE-M1'; } } : null; } } });
  var form252d = document.getElementById('mantFormBox').hidden === false && document.getElementById('fM-serie').value === 'SERIE-M1' && document.getElementById('fM-hostname').value === 'PC-MANT-1' && document.getElementById('fM-modelo').value === 'EliteDesk 800';
  console.log('252D) panel muestra Dar mantenimiento con data-mant-det-use:', hasBtn252d, '| al pulsar abre el formulario prellenado (serie/host/modelo):', form252d);
  // 252E: #btnMantDet sigue alternando el panel y renderiza al abrir.
  document.getElementById('mantDetBox').hidden = true;
  detectados = [det252()];
  document.getElementById('btnMantDet')._h.click[0]();
  var open252e = document.getElementById('mantDetBox').hidden === false && document.getElementById('mantDetList').innerHTML.indexOf('PC-MANT-1') !== -1;
  document.getElementById('btnMantDet')._h.click[0]();
  var closed252e = document.getElementById('mantDetBox').hidden === true;
  document.getElementById('btnMantDet')._h.click[0]();
  var reopen252e = document.getElementById('mantDetBox').hidden === false && document.getElementById('mantDetList').innerHTML.indexOf('PC-MANT-1') !== -1;
  console.log('252E) primer clic abre y renderiza:', open252e, '| segundo clic cierra:', closed252e, '| tercer clic reabre y renderiza:', reopen252e);
  // 252F: detectar desde Por preparar sigue igual y NO abre el panel de mant.
  loginAs('u1', 'Test User', 'usuario');
  machineId = null; detectingNow = false; detectados = [];
  var reported252f = [];
  global.Desktop = { getMachineId: async function () { return 'M1-MACHINE'; }, detect: async function () { return { hostname: 'PC-PREP-1', marca: 'Dell', modelo: 'OptiPlex', serie: 'SERIE-F1', cpu: 'i5', ramGB: 8, discoGB: 256, so: 'Windows 11', tipo: 'Desktop', detectadoEn: Date.now() }; } };
  global.Cloud.reportDetected = async function (d) { reported252f.push(d); return {}; };
  document.getElementById('mantDetBox').hidden = true;
  refreshDetectarBtn();
  document.getElementById('btnDetectar')._h.click[0]();
  await sleep(30);
  var rep252f = reported252f.length === 1 && reported252f[0].hostname === 'PC-PREP-1' && toastTxt() === 'Equipo detectado, ya aparece en los teléfonos';
  var noMant252f = document.getElementById('mantDetBox').hidden === true;
  global.Desktop = undefined;
  console.log('252F) Detectar desde Por preparar reporta y avisa:', rep252f, '| el panel de mant sigue cerrado:', noMant252f);
  // 253: serie nueva 2.5.3 — Entregados y Devuelto ordenan por deliveredAt desc.
  var T253 = Date.now();
  function mkPrep253(over) {
    var base = mkPrep({ id: 'p253', tecnicoUid: 'u1', tecnico: 'Test User' });
    return Object.assign(base, over || {});
  }
  // 253A: filtro 'entregado' — tres entregados en distinto orden de creación
  // y de entrega quedan por deliveredAt desc (el recién entregado arriba).
  loginAs('u1', 'Test User', 'usuario');
  adminViewUid = 'todos'; showOthers = true; searchText = '';
  state.preparations = [
    mkPrep253({ id: 'e253-old', createdAt: T253 - 500000, deliveredAt: T253 - 400000, readyAt: T253 - 450000 }),
    mkPrep253({ id: 'e253-mid', createdAt: T253 - 300000, deliveredAt: T253 - 100000, readyAt: T253 - 150000 }),
    mkPrep253({ id: 'e253-new', createdAt: T253 - 100000, deliveredAt: T253 - 200000, readyAt: T253 - 250000 }),
  ];
  filterStatus = 'entregado';
  var ord253a = currentList().map(function (p) { return p.id; });
  console.log('253A) Entregados por deliveredAt desc (recién entregado arriba):', ord253a.join(',') === 'e253-mid,e253-new,e253-old');
  // 253B: pestaña 'devuelto' igual (solo propios entregados, deliveredAt desc).
  filterStatus = 'devuelto';
  var ord253b = currentList().map(function (p) { return p.id; });
  console.log('253B) Devuelto por deliveredAt desc:', ord253b.join(',') === 'e253-mid,e253-new,e253-old');
  // 253C: 'preparacion' y 'listo' conservan createdAt asc.
  state.preparations = [
    mkPrep253({ id: 'p253-a', createdAt: T253 - 300000 }),
    mkPrep253({ id: 'p253-b', createdAt: T253 - 100000 }),
    mkPrep253({ id: 'p253-c', createdAt: T253 - 200000, readyAt: T253 - 50000 }),
  ];
  filterStatus = 'preparacion';
  var ord253c1 = currentList().map(function (p) { return p.id; });
  filterStatus = 'listo';
  var ord253c2 = currentList().map(function (p) { return p.id; });
  console.log('253C) En preparación conserva createdAt asc:', ord253c1.join(',') === 'p253-a,p253-b', '| Listos conserva createdAt asc:', ord253c2.join(',') === 'p253-c');
  // 253D: no-admin en Entregados — propios primero, deliveredAt desc en cada grupo.
  loginAs('u1', 'Test User', 'usuario');
  showOthers = true; adminViewUid = 'todos'; searchText = '';
  state.preparations = [
    mkPrep253({ id: 'd253-own-old', createdAt: T253 - 500000, deliveredAt: T253 - 100000, readyAt: T253 - 150000, tecnicoUid: 'u1', tecnico: 'Test User' }),
    mkPrep253({ id: 'd253-for-new', createdAt: T253 - 400000, deliveredAt: T253 - 50000, readyAt: T253 - 100000, tecnicoUid: 'uAxel', tecnico: 'Axel Danyael' }),
    mkPrep253({ id: 'd253-own-new', createdAt: T253 - 300000, deliveredAt: T253 - 300000, readyAt: T253 - 350000, tecnicoUid: 'u1', tecnico: 'Test User' }),
    mkPrep253({ id: 'd253-for-old', createdAt: T253 - 200000, deliveredAt: T253 - 200000, readyAt: T253 - 250000, tecnicoUid: 'uAxel', tecnico: 'Axel Danyael' }),
  ];
  filterStatus = 'entregado';
  var ord253d = currentList().map(function (p) { return p.id; });
  console.log('253D) no-admin en Entregados: propios primero y deliveredAt desc en cada grupo:', ord253d.join(',') === 'd253-own-old,d253-own-new,d253-for-new,d253-for-old');
  // 253E: admin en Entregados — deliveredAt desc plano, sin agrupar.
  loginAs('uGer', 'Gerardo', 'admin');
  adminViewUid = 'todos';
  filterStatus = 'entregado';
  var ord253e = currentList().map(function (p) { return p.id; });
  console.log('253E) admin en Entregados: deliveredAt desc plano:', ord253e.join(',') === 'd253-for-new,d253-own-old,d253-for-old,d253-own-new');
  // 253F: el orden se ve en pantalla — render() con Entregados pone el
  // modelo del recién entregado antes que el del entregado hace días.
  loginAs('u1', 'Test User', 'usuario');
  showOthers = true;
  state.preparations = [
    mkPrep253({ id: 'r253-old', createdAt: T253 - 500000, deliveredAt: T253 - 400000, readyAt: T253 - 450000, equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'ModeloViejo253', serie: 'S-VIEJO', inventario: '1' } }),
    mkPrep253({ id: 'r253-new', createdAt: T253 - 100000, deliveredAt: T253 - 100000, readyAt: T253 - 150000, equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'ModeloNuevo253', serie: 'S-NUEVO', inventario: '2' } }),
  ];
  filterStatus = 'entregado';
  render();
  var html253f = document.getElementById('list').innerHTML;
  var iNuevo253 = html253f.indexOf('ModeloNuevo253'), iViejo253 = html253f.indexOf('ModeloViejo253');
  console.log('253F) en pantalla el recién entregado aparece arriba:', iNuevo253 !== -1 && iViejo253 !== -1 && iNuevo253 < iViejo253);

  // 254: serie nueva 2.5.4 — Actualizar, guardado real del PDF con
  // Capacitor, formato de papel F0.S1.01 Rev0 y bloqueo de Mantenimientos.
  // 254A: el botón Actualizar existe en la vista de orden; al pulsarlo
  // re-lee la orden con getMantenimiento y re-renderiza con la firma
  // nueva; sin firma avisa sin cambios; sin nube o con error, toast honesto.
  var m254a = mkMant({ id: 'a254', folio: '00001', estado: 'creada', firmaTecnico: 'data:image/png;base64,iVBORw0KGgo=' });
  mantenimientos = [m254a];
  mantShowOrder('a254');
  var btnAct254 = document.getElementById('btnMantActualizar');
  var a254btn = !!btnAct254 && (btnAct254._h.click || []).length >= 1;
  var a254pend = document.getElementById('mantOrderBody').innerHTML.indexOf('Firma del usuario: pendiente') !== -1;
  var signed254 = mkMant({ id: 'a254', folio: '00001', estado: 'firmada', firmaTecnico: 'data:image/png;base64,iVBORw0KGgo=' });
  signed254.firma = { nombre: 'Ana López', area: 'Ventas', comentarios: '', satisfaccion: 9, firma: 'data:image/png;base64,iVBORw0KGgo=', firmadoEn: Date.now() };
  var getMantCalls254 = [];
  global.Cloud.getMantenimiento = async function (id) { getMantCalls254.push(id); return signed254; };
  await mantActualizarOrden();
  var a254firm = getMantCalls254.indexOf('a254') !== -1 && toastTxt().indexOf('El usuario ya firmó') !== -1 && document.getElementById('mantOrderBody').innerHTML.indexOf('sí ✓ (Ana López)') !== -1 && mantenimientos[0].firma && mantenimientos[0].firma.nombre === 'Ana López';
  var unsigned254 = mkMant({ id: 'a254', folio: '00001', estado: 'creada', firmaTecnico: 'data:image/png;base64,iVBORw0KGgo=' });
  global.Cloud.getMantenimiento = async function (id) { return unsigned254; };
  await mantActualizarOrden();
  var a254sin = toastTxt().indexOf('Sin cambios: el usuario aún no firma.') !== -1;
  global.Cloud.getMantenimiento = async function () { throw new Error('falla de red'); };
  await mantActualizarOrden();
  var a254err = toastTxt().indexOf('No se pudo actualizar: falla de red') !== -1;
  global.Cloud.getMantenimiento = undefined;
  await mantActualizarOrden();
  var a254nocloud = toastTxt().indexOf('No se puede actualizar sin conexión a la nube.') !== -1;
  delete global.Cloud.getMantenimiento;
  console.log('254A) botón Actualizar en la vista:', a254btn, '| antes: pendiente:', a254pend, '| al firmar re-renderiza con la firma:', a254firm, '| sin firma avisa sin cambios:', a254sin, '| error con el error real:', a254err, '| sin nube avisa:', a254nocloud);
  // 254B: sharePdfMant con Capacitor escribe el PDF con Filesystem y
  // solo avisa éxito tras verificarlo; si falla, toast de error, no de éxito.
  var m254b = mkMant({ id: 'b254', folio: '00001', estado: 'creada', firmaTecnico: 'data:image/png;base64,iVBORw0KGgo=' });
  m254b.firma = { nombre: 'Ana López', area: 'Ventas', comentarios: '', satisfaccion: 9, firma: 'data:image/png;base64,iVBORw0KGgo=', firmadoEn: Date.now() };
  var capCalls254 = { write: [], stat: [], open: [], share: [] };
  global.Capacitor = {
    getPlatform: function () { return 'android'; },
    Plugins: {
      Filesystem: {
        writeFile: async function (o) { capCalls254.write.push(o); return { uri: 'file:///documents/' + o.path }; },
        stat: async function (o) { capCalls254.stat.push(o); return { uri: 'file:///documents/' + o.path, size: 1234 }; }
      },
      FileOpener: { open: async function (o) { capCalls254.open.push(o); } },
      Share: { share: async function (o) { capCalls254.share.push(o); } }
    }
  };
  var navShareCalls254 = [];
  global.navigator.share = function (o) { navShareCalls254.push(o); return Promise.resolve(); };
  global.navigator.canShare = function () { return true; };
  await sharePdfMant(m254b);
  var b254ok = capCalls254.write.length === 1 && capCalls254.write[0].path === 'orden-servicio-00001.pdf' && capCalls254.write[0].directory === 'DOCUMENTS' && capCalls254.stat.length === 1 && capCalls254.open.length === 1 && capCalls254.open[0].filePath === 'file:///documents/orden-servicio-00001.pdf' && capCalls254.open[0].contentType === 'application/pdf' && capCalls254.share.length === 0 && navShareCalls254.length === 0 && toastTxt().indexOf('PDF guardado: orden-servicio-00001.pdf (en Documentos).') !== -1;
  global.Capacitor.Plugins.Filesystem.writeFile = async function (o) { capCalls254.write.push(o); if (o.directory === 'DOCUMENTS') throw new Error('sin permiso'); return { uri: 'file:///cache/' + o.path }; };
  global.Capacitor.Plugins.Filesystem.stat = async function (o) { capCalls254.stat.push(o); return { uri: 'file:///cache/' + o.path, size: 999 }; };
  capCalls254.write = []; capCalls254.stat = []; capCalls254.open = [];
  await sharePdfMant(m254b);
  var b254cache = capCalls254.write.length === 2 && capCalls254.write[0].directory === 'DOCUMENTS' && capCalls254.write[1].directory === 'CACHE' && capCalls254.open.length === 1 && toastTxt().indexOf('PDF guardado: orden-servicio-00001.pdf (en archivos temporales).') !== -1;
  global.Capacitor.Plugins.Filesystem.writeFile = async function (o) { capCalls254.write.push(o); throw new Error('disco lleno'); };
  capCalls254.write = []; capCalls254.open = [];
  await sharePdfMant(m254b);
  var b254fail = toastTxt().indexOf('No se pudo guardar el PDF: disco lleno') !== -1 && capCalls254.open.length === 0 && toastTxt().indexOf('PDF guardado:') === -1;
  global.Capacitor = undefined;
  delete global.navigator.share; delete global.navigator.canShare;
  await sharePdfMant(m254b);
  var b254web = toastTxt().indexOf('PDF descargado: orden-servicio-00001.pdf') !== -1;
  console.log('254B) Capacitor escribe en Documentos y abre:', b254ok, '| fallback a CACHE:', b254cache, '| fallo avisa error sin éxito falso:', b254fail, '| web descarga y avisa:', b254web);
  // 254C: el PDF con formato de papel — Ludi y Lapi Hemodiálisis no llevan
  // el contacto de Lapi; sin firma del usuario, conformidad pendiente.
  var pdfLudi254 = await pdfStrOf(mkMant({ empresa: 'Ludi' }));
  var c254ludi = pdfLudi254.indexOf('Ludi') !== -1 && pdfLudi254.indexOf('Rosa Blanca 63') === -1 && pdfLudi254.indexOf('53371283') === -1 && (pdfLudi254.match(/\(X\)/g) || []).length === 14;
  var pdfHemo254 = await pdfStrOf(mkMant({ empresa: 'Lapi Hemodiálisis' }));
  var c254hemo = pdfHemo254.indexOf('Lapi Hemodiálisis') !== -1 && pdfHemo254.indexOf('Rosa Blanca 63') === -1;
  var m254c = mkMant({ id: 'c254', folio: '00003', estado: 'creada', firmaTecnico: 'data:image/png;base64,iVBORw0KGgo=' });
  var pdfSinFirma254 = await pdfStrOf(m254c);
  var c254pend = pdfSinFirma254.indexOf('Pendiente de firma.') !== -1 && pdfSinFirma254.indexOf('Ana López') === -1;
  console.log('254C) Ludi sin contacto Lapi y 14 casillas:', c254ludi, '| Hemodiálisis sin contacto:', c254hemo, '| sin firma: pendiente y sin nombre de usuario:', c254pend);
  // 254D: regresión 2.5.3 — Entregados ordena por deliveredAt desc.
  loginAs('u1', 'Test User', 'usuario');
  showOthers = true;
  state.preparations = [
    mkPrep253({ id: 'd254-old', createdAt: T253 - 500000, deliveredAt: T253 - 400000, readyAt: T253 - 450000, equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'ModeloViejo254', serie: 'S-VIEJO', inventario: '1' } }),
    mkPrep253({ id: 'd254-new', createdAt: T253 - 100000, deliveredAt: T253 - 100000, readyAt: T253 - 150000, equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'ModeloNuevo254', serie: 'S-NUEVO', inventario: '2' } }),
  ];
  filterStatus = 'entregado';
  render();
  var html254d = document.getElementById('list').innerHTML;
  var d254 = html254d.indexOf('ModeloNuevo254') !== -1 && html254d.indexOf('ModeloViejo254') !== -1 && html254d.indexOf('ModeloNuevo254') < html254d.indexOf('ModeloViejo254');
  console.log('254D) regresión 2.5.3: recién entregado arriba en Entregados:', d254);
  // 254E: el admin bloquea a un usuario; el bloqueado ya no entra a
  // Mantenimientos por ninguno de los tres caminos; el admin sigue entrando.
  CLOUD_ENABLED = true;
  var users254 = [
    { uid: 'uAdmin', nombre: 'Gerardo', rol: 'admin', email: 'gerardo@checklist.local', activo: true },
    { uid: 'uAdm2', nombre: 'Otra Admin', rol: 'admin', email: 'admin2@checklist.local', activo: true },
    { uid: 'u1', nombre: 'Test User', rol: 'usuario', email: 'test@checklist.local', activo: true, mantBloqueado: false },
  ];
  var blkCalls254 = [];
  global.Cloud.listUsers = async function () { return users254; };
  global.Cloud.setMantBloqueado = async function (uid, b) { blkCalls254.push([uid, b]); };
  loginAs('uAdmin', 'Gerardo', 'admin');
  await renderUsuarios();
  var box254 = document.getElementById('userList').innerHTML;
  var e254btns = box254.indexOf('data-user-mantblock="u1"') !== -1 && box254.indexOf('Bloquear mantenimientos') !== -1 && box254.indexOf('data-user-mantblock="uAdmin"') === -1 && box254.indexOf('data-user-mantblock="uAdm2"') === -1 && box254.indexOf('🔧 Mantenimientos bloqueados') === -1;
  function clickUser254(uid) {
    var btn = { getAttribute: function (a) { return a === 'data-user-mantblock' ? uid : null; } };
    var t = { closest: function (sel) { return sel === '[data-user-mantblock]' ? btn : null; } };
    document.getElementById('userList')._h.click[0]({ target: t });
  }
  clickUser254('u1');
  await sleep(20);
  var e254blk = blkCalls254.length === 1 && blkCalls254[0][0] === 'u1' && blkCalls254[0][1] === true;
  loginAs('u1', 'Test User', 'usuario');
  cloudUser.mantBloqueado = true;
  refreshMantAccess();
  document.getElementById('btnGoMant')._h.click[0]();
  var e254go = document.getElementById('viewInicio').hidden === false && document.getElementById('viewMant').hidden === true && toastTxt().indexOf('bloqueado') !== -1;
  var tab254 = { getAttribute: function (a) { return a === 'data-v' ? 'mant' : null; } };
  document.getElementById('tabs')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-v]' ? tab254 : null; } } });
  var e254tab = document.getElementById('viewInicio').hidden === false && document.getElementById('viewMant').hidden === true && toastTxt().indexOf('bloqueado') !== -1;
  showVista('mant');
  var e254direct = document.getElementById('viewInicio').hidden === false && document.getElementById('viewMant').hidden === true && toastTxt().indexOf('bloqueado') !== -1;
  var e254btnDis = document.getElementById('btnGoMant').disabled === true;
  loginAs('uAdmin', 'Gerardo', 'admin');
  cloudUser.mantBloqueado = true;
  showVista('mant');
  var e254admin = document.getElementById('viewMant').hidden === false;
  console.log('254E) botón solo en el usuario (no en admins ni en sí mismo):', e254btns, '| clic bloquea:', e254blk, '| bloqueado fuera por botón Inicio:', e254go, '| por pestaña:', e254tab, '| directo:', e254direct, '| botón deshabilitado:', e254btnDis, '| el admin sigue entrando:', e254admin);
  // 254F: el admin desbloquea y el usuario vuelve a entrar.
  loginAs('uAdmin', 'Gerardo', 'admin');
  users254[2].mantBloqueado = true;
  await renderUsuarios();
  var box254f = document.getElementById('userList').innerHTML;
  var f254badge = box254f.indexOf('🔧 Mantenimientos bloqueados') !== -1 && box254f.indexOf('Desbloquear mantenimientos') !== -1;
  clickUser254('u1');
  await sleep(20);
  var f254unblk = blkCalls254.length === 2 && blkCalls254[1][0] === 'u1' && blkCalls254[1][1] === false;
  loginAs('u1', 'Test User', 'usuario');
  cloudUser.mantBloqueado = false;
  showVista('mant');
  var f254entra = document.getElementById('viewMant').hidden === false;
  console.log('254F) insignia y botón Desbloquear:', f254badge, '| clic desbloquea:', f254unblk, '| el usuario vuelve a entrar:', f254entra);
  // 254G: el admin no se puede bloquear a sí mismo ni a otro admin.
  loginAs('uAdmin', 'Gerardo', 'admin');
  await renderUsuarios();
  var nBlk254 = blkCalls254.length;
  clickUser254('uAdmin');
  await sleep(20);
  var g254self = blkCalls254.length === nBlk254 && toastTxt().indexOf('No puedes cambiar tu propio usuario') !== -1;
  clickUser254('uAdm2');
  await sleep(20);
  var g254admin = blkCalls254.length === nBlk254 && toastTxt().indexOf('No se puede bloquear a un administrador.') !== -1;
  console.log('254G) bloquearse a sí mismo se niega:', g254self, '| bloquear a otro admin se niega:', g254admin);
  // 254H: en vivo — la suscripción re-renderiza la orden abierta cuando
  // llega la firma, y el bloqueo llega sin cerrar sesión.
  var liveMantCb254 = null, liveUserCb254 = null;
  global.Cloud.getUserDoc = async function () { return { activo: true, rol: 'usuario', nombre: 'Test User', mantBloqueado: false }; };
  global.Cloud.subscribePreparations = function () { return function () {}; };
  global.Cloud.subscribeMantenimientos = function (cb) { liveMantCb254 = cb; return function () {}; };
  global.Cloud.subscribeUserDoc = function (uid, cb) { liveUserCb254 = cb; return function () {}; };
  global.Cloud.heartbeat = async function () {};
  global.Cloud.subscribePresence = function () { return function () {}; };
  global.Cloud.subscribeChat = function () { return function () {}; };
  global.Cloud.subscribeDm = function () { return function () {}; };
  var m254h = mkMant({ id: 'h254', folio: '00001', estado: 'creada', firmaTecnico: 'data:image/png;base64,iVBORw0KGgo=' });
  mantenimientos = [m254h];
  await onAuthChanged({ uid: 'u1', email: 'test@checklist.local' });
  var h254subs = typeof liveMantCb254 === 'function' && typeof liveUserCb254 === 'function';
  mantShowOrder('h254');
  var h254pend = document.getElementById('mantOrderBody').innerHTML.indexOf('Firma del usuario: pendiente') !== -1;
  var signedDoc254 = mkMant({ id: 'h254', folio: '00001', estado: 'firmada', firmaTecnico: 'data:image/png;base64,iVBORw0KGgo=' });
  signedDoc254.firma = { nombre: 'Ana López', area: 'Ventas', comentarios: '', satisfaccion: 9, firma: 'data:image/png;base64,iVBORw0KGgo=', firmadoEn: Date.now() };
  liveMantCb254([signedDoc254]);
  var h254live = document.getElementById('mantOrderBody').innerHTML.indexOf('sí ✓ (Ana López)') !== -1;
  showVista('mant');
  var h254inMant = document.getElementById('viewMant').hidden === false;
  liveUserCb254({ mantBloqueado: true });
  var h254kick = cloudUser.mantBloqueado === true && document.getElementById('viewInicio').hidden === false && document.getElementById('viewMant').hidden === true && toastTxt().indexOf('bloqueado') !== -1;
  console.log('254H) suscripciones instaladas:', h254subs, '| antes: pendiente:', h254pend, '| la firma llega en vivo a la orden abierta:', h254live, '| estaba en Mantenimientos:', h254inMant, '| el bloqueo en vivo lo saca a Inicio:', h254kick);

  // 255: serie nueva 2.5.5 — responsable/área no obligatorios, campo en
  // rojo, gpedit, PDF con solo hostname en Descripción y carta, renta.
  // 255A: crear orden sin responsable ni área pasa la validación; con la
  // firma llegada, la vista y el PDF muestran firma.nombre/area y el
  // write-back los guarda; sin firma, la vista dice "Pendiente de firma".
  loginAs('u1', 'Test User', 'usuario');
  CLOUD_ENABLED = true;
  fillMantFormBA('S-255A', 'PC-255A', 'Modelo 255A');
  document.getElementById('fM-area').value = '';
  document.getElementById('fM-responsable').value = '';
  var m255aForm = mantReadForm();
  var a255sinResp = mantFaltantesCrear(m255aForm).length === 0 && mantFaltaCrear(m255aForm) === null;
  var nMant255a = mantenimientos.length;
  await mantCrearOrden();
  var m255aSaved = mantenimientos.find(function (x) { return x.equipo && x.equipo.serie === 'S-255A'; });
  var a255creada = !!m255aSaved && m255aSaved.responsable === '' && m255aSaved.area === '' && mantenimientos.length === nMant255a + 1 && toastTxt().indexOf('Falta') === -1;
  var upsertMant255 = [];
  global.Cloud.upsertMant = async function (doc) { upsertMant255.push(doc); return {}; };
  m255aSaved.firma = { nombre: 'Ana López', area: 'Ventas', comentarios: '', satisfaccion: 9, firma: 'data:image/png;base64,iVBORw0KGgo=', firmadoEn: Date.now() };
  var a255wbRet = mantFillFromFirma(m255aSaved);
  var a255wb = a255wbRet === true && m255aSaved.responsable === 'Ana López' && m255aSaved.area === 'Ventas' && upsertMant255.length === 1 && upsertMant255[0].responsable === 'Ana López' && upsertMant255[0].area === 'Ventas';
  var a255wbNoLoop = mantFillFromFirma(m255aSaved) === false && upsertMant255.length === 1;
  mantenimientos = [m255aSaved];
  mantShowOrder(m255aSaved.id);
  var a255vista = document.getElementById('mantOrderBody').innerHTML.indexOf('Responsable: Ana López') !== -1 && document.getElementById('mantOrderBody').innerHTML.indexOf('Área: Ventas') !== -1;
  var pdf255a = await pdfStrOf(m255aSaved);
  var a255pdf = pdf255a.indexOf('Ana López') !== -1 && pdf255a.indexOf('Ventas') !== -1;
  var m255aExt = mkMant({ id: 'ext255', tecnicoUid: 'uAxel', responsable: '', area: '', firma: null });
  m255aExt.firma = { nombre: 'Luis Pérez', area: 'Compras', comentarios: '', satisfaccion: 8, firma: 'data:image/png;base64,iVBORw0KGgo=', firmadoEn: Date.now() };
  var nUp255 = upsertMant255.length;
  var a255ext = mantFillFromFirma(m255aExt) === true && m255aExt.responsable === 'Luis Pérez' && upsertMant255.length === nUp255;
  mantenimientos = [m255aExt];
  mantShowOrder('ext255');
  var a255fb = document.getElementById('mantOrderBody').innerHTML.indexOf('Responsable: Luis Pérez') !== -1 && document.getElementById('mantOrderBody').innerHTML.indexOf('Área: Compras') !== -1;
  var pdf255afb = await pdfStrOf(m255aExt);
  var a255pdfFb = pdf255afb.indexOf('Luis P') !== -1 && pdf255afb.indexOf('Compras') !== -1;
  var m255aPend = mkMant({ id: 'pend255', responsable: '', area: '', firma: null });
  mantenimientos = [m255aPend];
  mantShowOrder('pend255');
  var bodyPend255 = document.getElementById('mantOrderBody').innerHTML;
  var a255pend = bodyPend255.indexOf('Área: Pendiente de firma') !== -1 && bodyPend255.indexOf('Responsable: Pendiente de firma') !== -1;
  delete global.Cloud.upsertMant;
  console.log('255A) crear sin responsable/área pasa validación:', a255sinResp, '| orden creada sin ellos:', a255creada, '| write-back guarda firma:', a255wb, '| sin reescritura en bucle:', a255wbNoLoop, '| vista muestra firma:', a255vista, '| PDF muestra firma:', a255pdf, '| orden ajena se llena local sin subir:', a255ext, '| fallback en vista:', a255fb, '| fallback en PDF:', a255pdfFb, '| sin firma dice Pendiente de firma:', a255pend);
  // 255B: validación fallida marca en rojo exactamente los campos vacíos
  // obligatorios y el toast los nombra; al escribir se quita la marca.
  loginAs('u1', 'Test User', 'usuario');
  mantOpenForm(null, null);
  document.getElementById('fM-serie').value = 'S-255B';
  document.getElementById('fM-modelo').value = 'Modelo 255B';
  document.getElementById('fM-hostname').value = '';
  document.getElementById('fM-titulo').value = '';
  document.getElementById('fM-tipoFalla').value = '';
  document.getElementById('fM-descEquipo').value = '';
  document.getElementById('fM-fechaServ').value = '';
  document.getElementById('fM-whatsapp').value = '';
  mantFirmaData = '';
  // El harness devuelve [] en querySelectorAll, así que las marcas viejas
  // de BA5 (serie/modelo) no se limpian solas como en la app real; se
  // quitan a mano para comprobar que ESTA llamada marca exactamente los 7.
  ['fM-serie', 'fM-hostname', 'fM-modelo', 'fM-titulo', 'fM-tipoFalla', 'fM-descEquipo', 'fM-fechaServ', 'fM-whatsapp', 'fM-firmaCanvas', 'fM-area', 'fM-responsable', 'fM-tipo-sw', 'fM-tipo-hw'].forEach(function (id) { document.getElementById(id).classList.remove('campo-falta'); });
  var nMant255b = mantenimientos.length;
  await mantCrearOrden();
  var b255ids = ['fM-hostname', 'fM-titulo', 'fM-tipoFalla', 'fM-descEquipo', 'fM-fechaServ', 'fM-whatsapp', 'fM-firmaCanvas'];
  var b255marcados = b255ids.every(function (id) { return document.getElementById(id).classList.contains('campo-falta'); });
  var b255noExtras = ['fM-serie', 'fM-modelo', 'fM-area', 'fM-responsable', 'fM-tipo-sw', 'fM-tipo-hw'].every(function (id) { return !document.getElementById(id).classList.contains('campo-falta'); });
  var b255toast = toastTxt().indexOf('hostname') !== -1 && toastTxt().indexOf('título del caso') !== -1 && toastTxt().indexOf('tipo de falla') !== -1 && toastTxt().indexOf('descripción del equipo') !== -1 && toastTxt().indexOf('fecha del servicio') !== -1 && toastTxt().indexOf('WhatsApp') !== -1 && toastTxt().indexOf('firma del técnico') !== -1;
  var b255noCrea = mantenimientos.length === nMant255b;
  document.getElementById('mantFormBox')._h.input[0]({ target: document.getElementById('fM-hostname') });
  var b255quita = !document.getElementById('fM-hostname').classList.contains('campo-falta') && document.getElementById('fM-titulo').classList.contains('campo-falta');
  document.getElementById('fM-hostname').value = 'PC-255B';
  document.getElementById('fM-titulo').value = 'Caso 255B';
  document.getElementById('fM-tipoFalla').value = 'Software';
  document.getElementById('fM-descEquipo').value = 'Equipo 255B';
  document.getElementById('fM-fechaServ').value = '2026-11-16';
  document.getElementById('fM-whatsapp').value = '5512345678';
  mantFirmaData = 'data:image/png;base64,iVBORw0KGgo=';
  document.getElementById('fM-tipo-sw').checked = false;
  document.getElementById('fM-tipo-hw').checked = false;
  await mantCrearOrden();
  var b255tipo = document.getElementById('fM-tipo-sw').classList.contains('campo-falta') && document.getElementById('fM-tipo-hw').classList.contains('campo-falta') && toastTxt().indexOf('tipo de mantenimiento') !== -1;
  document.getElementById('mantFormBox')._h.change[0]({ target: document.getElementById('fM-tipo-sw') });
  var b255tipoQuita = !document.getElementById('fM-tipo-sw').classList.contains('campo-falta') && !document.getElementById('fM-tipo-hw').classList.contains('campo-falta');
  console.log('255B) marca en rojo los 7 vacíos:', b255marcados, '| no marca los llenos ni área/responsable:', b255noExtras, '| toast los nombra:', b255toast, '| no crea la orden:', b255noCrea, '| al escribir se quita solo esa marca:', b255quita, '| tipo vacío marca ambos:', b255tipo, '| al cambiar uno se quitan ambos:', b255tipoQuita);
  // 255C: políticas del detector con bloqueo manual y fuente gpedit en el teléfono.
  var pol255 = { cambioDias: 60, minLongitud: 12, bloqueoIntentos: 3, bloqueoSegundos: 0, bloqueoManual: true };
  var c255 = mantPoliticasCumple(pol255);
  var c255manual = c255.cumpleBloqueo === true && c255.cumple === true && c255.bloqueoManual === true;
  var c255txt = politicasText(pol255).indexOf('bloqueo hasta desbloqueo manual ✓') !== -1;
  var det255 = { tipo: 'Laptop', marca: 'Dell', modelo: 'ProBook', serie: 'S-DET', hostname: 'PC-DET', detalles: { politicas: pol255, politicasFuente: 'gpedit (Registry.pol) + directiva (secedit)' } };
  var m255c = mantFromDetectado(det255);
  var c255det = m255c.equipo.politicas.bloqueoManual === true && m255c.equipo.politicasFuente === 'gpedit (Registry.pol) + directiva (secedit)' && politicasText(m255c.equipo.politicas).indexOf('bloqueo hasta desbloqueo manual ✓') !== -1;
  var c255reg = mantPoliticasCumple({ cambioDias: 90, minLongitud: 10, bloqueoIntentos: 5, bloqueoSegundos: 300 }).cumpleBloqueo === false;
  console.log('255C) bloqueo manual cumple en el teléfono:', c255manual, '| texto manual:', c255txt, '| detectado conserva manual y fuente:', c255det, '| umbrales sin cambio (300 s no cumple):', c255reg);
  // 255D (reescrita en 256): PDF de mantenimiento en carta, Descripción
  // solo hostname, los demás datos al final en el cuadro COMENTARIOS
  // (abajo a la izquierda, ya no en Conclusión); el PDF de preparación
  // sigue en A4.
  var m255d = mkMant({});
  var pdf255d = await pdfStrOf(m255d);
  var d255carta = pdf255d.indexOf('/MediaBox [0 0 612 792]') !== -1 && pdf255d.indexOf('/MediaBox [0 0 595 842]') === -1;
  var d255pag = (pdf255d.match(/\/Type \/Page[^s]/g) || []).length === 1;
  var rows255d = pdfTextRows(pdf255d);
  function rowIdx255(txt) { for (var i = 0; i < rows255d.length; i++) if (rows255d[i].t.indexOf(txt) !== -1) return i; return -1; }
  function rowExact255(txt) { for (var i = 0; i < rows255d.length; i++) if (rows255d[i].t === txt) return i; return -1; }
  var iDesc255 = rowIdx255('DESCRIPCIÓN DEL EQUIPO');
  var iHost255 = rowIdx255('Hostname: PC-01');
  var iCond255 = rowIdx255('CONDICIONES GENERALES');
  var iConcl255 = rowIdx255('CONCLUSIÓN Y/O COMENTARIOS');
  var iCom255 = rowExact255('COMENTARIOS');
  var iSerie255 = rowIdx255('Serie: S1, Modelo: Inspiron 3501');
  var d255soloHost = iDesc255 !== -1 && iHost255 === iDesc255 + 1 && iHost255 < iCond255;
  var d255enComent = iCom255 !== -1 && iSerie255 > iCom255;
  var d255noConcl = (function () { for (var i = iConcl255 + 1; i < rows255d.length && rows255d[i].t.indexOf('FECHA DE PLANEACIÓN') === -1; i++) if (rows255d[i].t.indexOf('Serie:') !== -1 || rows255d[i].t.indexOf('Procesador:') !== -1 || rows255d[i].t.indexOf('Datos del equipo') !== -1) return false; return true; })();
  var d255datos = pdf255d.indexOf('Procesador: Intel Core i5') !== -1 && pdf255d.indexOf('192.168.1.45') !== -1 && pdf255d.indexOf('HP LaserJet') !== -1 && pdf255d.indexOf('123 456 789') !== -1 && pdf255d.indexOf('Windows 11 Pro 26H2') !== -1 && pdf255d.indexOf('Políticas:') !== -1 && pdf255d.indexOf('Usuario de sistemas:') !== -1 && pdf255d.indexOf('Descripción: Laptop Dell Inspiron') !== -1;
  var d255casillas = (pdf255d.match(/\(X\)/g) || []).length === 14;
  var pdfPrep255 = Buffer.from(await buildPdf(mkPrep({})).arrayBuffer()).toString('latin1');
  var d255prepA4 = pdfPrep255.indexOf('/MediaBox [0 0 595 842]') !== -1 && pdfPrep255.indexOf('/MediaBox [0 0 612 792]') === -1;
  console.log('255D) MediaBox carta 612x792:', d255carta, '| 1 página:', d255pag, '| Descripción solo hostname:', d255soloHost, '| serie/modelo en COMENTARIOS y fuera de Conclusión:', d255enComent && d255noConcl, '| ningún dato perdido:', d255datos, '| 14 casillas:', d255casillas, '| preparación sigue en A4:', d255prepA4);
  // 255E: regresión serie 254 (Actualizar, guardado de PDF con Capacitor,
  // formato de papel, bloqueo por usuario).
  var m255e = mkMant({ id: 'e255', folio: '00001', estado: 'creada', firmaTecnico: 'data:image/png;base64,iVBORw0KGgo=' });
  mantenimientos = [m255e];
  mantShowOrder('e255');
  var e255btn = (document.getElementById('btnMantActualizar')._h.click || []).length >= 1;
  var signed255e = mkMant({ id: 'e255', folio: '00001', estado: 'firmada', firmaTecnico: 'data:image/png;base64,iVBORw0KGgo=' });
  signed255e.firma = { nombre: 'Ana López', area: 'Ventas', comentarios: '', satisfaccion: 9, firma: 'data:image/png;base64,iVBORw0KGgo=', firmadoEn: Date.now() };
  global.Cloud.getMantenimiento = async function () { return signed255e; };
  await mantActualizarOrden();
  var e255act = toastTxt().indexOf('El usuario ya firmó') !== -1 && mantenimientos[0].firma && mantenimientos[0].firma.nombre === 'Ana López';
  delete global.Cloud.getMantenimiento;
  var m255eb = mkMant({ id: 'eb255', folio: '00001', estado: 'creada', firmaTecnico: 'data:image/png;base64,iVBORw0KGgo=' });
  m255eb.firma = { nombre: 'Ana López', area: 'Ventas', comentarios: '', satisfaccion: 9, firma: 'data:image/png;base64,iVBORw0KGgo=', firmadoEn: Date.now() };
  var cap255 = { write: [], stat: [], open: [] };
  global.Capacitor = { getPlatform: function () { return 'android'; }, Plugins: { Filesystem: { writeFile: async function (o) { cap255.write.push(o); return { uri: 'file:///documents/' + o.path }; }, stat: async function (o) { cap255.stat.push(o); return { uri: 'file:///documents/' + o.path, size: 1234 }; } }, FileOpener: { open: async function (o) { cap255.open.push(o); } }, Share: { share: async function () {} } } };
  await sharePdfMant(m255eb);
  var e255pdf = cap255.write.length === 1 && cap255.write[0].directory === 'DOCUMENTS' && cap255.stat.length === 1 && cap255.open.length === 1 && toastTxt().indexOf('PDF guardado: orden-servicio-00001.pdf (en Documentos).') !== -1;
  global.Capacitor = undefined;
  var pdfLudi255 = await pdfStrOf(mkMant({ empresa: 'Ludi' }));
  var e255fmt = pdfLudi255.indexOf('Ludi') !== -1 && pdfLudi255.indexOf('Rosa Blanca 63') === -1 && (pdfLudi255.match(/\(X\)/g) || []).length === 14;
  users254[2].mantBloqueado = false;
  blkCalls254.length = 0;
  loginAs('uAdmin', 'Gerardo', 'admin');
  await renderUsuarios();
  var box255e = document.getElementById('userList').innerHTML;
  var e255btns = box255e.indexOf('data-user-mantblock="u1"') !== -1 && box255e.indexOf('data-user-mantblock="uAdmin"') === -1;
  clickUser254('u1');
  await sleep(20);
  var e255blk = blkCalls254.length === 1 && blkCalls254[0][0] === 'u1' && blkCalls254[0][1] === true;
  loginAs('u1', 'Test User', 'usuario');
  cloudUser.mantBloqueado = true;
  refreshMantAccess();
  showVista('mant');
  var e255fuera = document.getElementById('viewInicio').hidden === false && document.getElementById('viewMant').hidden === true && toastTxt().indexOf('bloqueado') !== -1;
  loginAs('uAdmin', 'Gerardo', 'admin');
  cloudUser.mantBloqueado = true;
  showVista('mant');
  var e255admin = document.getElementById('viewMant').hidden === false;
  console.log('255E) Actualizar existe y re-renderiza con firma:', e255btn && e255act, '| PDF Capacitor en Documentos:', e255pdf, '| formato Ludi sin contacto y 14 casillas:', e255fmt, '| bloqueo: botón solo en usuario y clic bloquea:', e255btns && e255blk, '| bloqueado fuera, admin entra:', e255fuera && e255admin);
  // 255F: punto 6 — Exportar a Excel aparece en Recibir y Entrega renta
  // y el constructor del Excel agrupa por tipo con sus columnas.
  var f255html = html.indexOf('id="btnAbrirRec">📊 Exportar a Excel') !== -1 && html.indexOf('id="btnAbrirFor">📊 Exportar a Excel') !== -1;
  state.renta = [{ id: 'r255f', flujo: 'rec', tipo: 'Laptop', modelo: 'ProBook 440', inventario: 'INV-1', accesorios: { cargador: true, mouse: true, maletin: true }, sinDanos: true, danos: '', obs: '', estado: 'recibido', recibidoPor: 'Test User', entregadoPor: '', entregadoAt: null, creadoPor: null, createdAt: Date.now(), fotoDanos: null, danosIA: '' }];
  render();
  var f255btn = document.getElementById('btnAbrirRec').disabled === false;
  var blob255f = buildXlsxRenta(state.renta, 'rec');
  var txt255f = new TextDecoder().decode(await blob255f.arrayBuffer());
  var f255xlsx = txt255f.indexOf('Recibir renta') !== -1 && txt255f.indexOf('*INV-1*') !== -1 && txt255f.indexOf('PROBOOK 440') !== -1 && txt255f.indexOf('Test User') !== -1 && txt255f.indexOf('# Inventario') !== -1 && txt255f.indexOf('Laptop') !== -1;
  var blob255fFor = buildXlsxRenta([{ id: 'r255f2', flujo: 'rec', tipo: 'iPad', modelo: 'iPad 2 Air', inventario: 'INV-9', capacidad: '16 GB', accesorios: {}, sinDanos: true, danos: '', obs: '', estado: 'entregado', recibidoPor: 'Test User', entregadoPor: 'Test User', entregadoAt: Date.now(), creadoPor: null, createdAt: Date.now(), fotoDanos: null, danosIA: '' }], 'for');
  var txt255fFor = new TextDecoder().decode(await blob255fFor.arrayBuffer());
  var f255ipad = txt255fFor.indexOf('Entrega Renta') !== -1 && txt255fFor.indexOf('*INV-9*') !== -1 && txt255fFor.indexOf('IPAD 2 AIR') !== -1;
  state.renta = [];
  render();
  var f255vacio = document.getElementById('btnAbrirRec').disabled === true && document.getElementById('btnAbrirFor').disabled === true;
  console.log('255F) botón Exportar a Excel en ambas vistas:', f255html, '| habilitado con datos:', f255btn, '| Excel Recibir agrupa Laptop con inventario y analista:', f255xlsx, '| Excel Entrega agrupa iPad:', f255ipad, '| deshabilitado sin datos:', f255vacio);
  // 255G: punto 7 — selección y 15 días en Entrega Renta.
  loginAs('u1', 'Test User', 'usuario');
  CLOUD_ENABLED = true;
  global.Cloud.upsertRenta = async function () { return {}; };
  var T255g = Date.now();
  function mkRenta255(id, estado, daysAgo, entregadoPor) {
    return { id: id, flujo: 'rec', tipo: 'Laptop', modelo: 'Modelo ' + id, inventario: 'INV-' + id, accesorios: {}, sinDanos: true, danos: '', obs: '', estado: estado, recibidoPor: 'Test User', entregadoPor: entregadoPor || '', entregadoAt: estado === 'entregado' ? T255g - daysAgo * 86400000 : null, creadoPor: null, createdAt: T255g - daysAgo * 86400000, fotoDanos: null, danosIA: '' };
  }
  function clickListFor255(target) { document.getElementById('list-for')._h.click[0]({ target: target }); }
  state.renta = [
    mkRenta255('g1', 'entregado', 10, 'Test User'),
    mkRenta255('g2', 'entregado', 16, 'Test User'),
    mkRenta255('g3', 'entregado', 2, 'Test User'),
    mkRenta255('g4', 'recibido', 1, ''),
  ];
  render();
  var g255vis10 = rentaList('for').some(function (r) { return r.id === 'g1'; });
  var g255hid16 = !rentaList('for').some(function (r) { return r.id === 'g2'; });
  var g255cola = entregaCola().some(function (r) { return r.id === 'g1'; }) && !entregaCola().some(function (r) { return r.id === 'g2'; });
  loginAs('uAdmin', 'Gerardo', 'admin');
  var g255admin = rentaList('for').some(function (r) { return r.id === 'g2'; });
  loginAs('u1', 'Test User', 'usuario');
  var g5 = mkRenta255('g5', 'entregado', 0, 'Test User');
  g5.entregadoAt = null; g5.createdAt = T255g - 20 * 86400000;
  state.renta.push(g5);
  var g255fbViejo = !rentaList('for').some(function (r) { return r.id === 'g5'; });
  var g6 = mkRenta255('g6', 'entregado', 0, 'Test User');
  g6.entregadoAt = null; g6.createdAt = T255g - 10 * 86400000;
  state.renta.push(g6);
  var g255fbNuevo = rentaList('for').some(function (r) { return r.id === 'g6'; });
  var g4 = state.renta.find(function (r) { return r.id === 'g4'; });
  var btnDel255 = { getAttribute: function (a) { return a === 'data-renta-deliver' ? 'g4' : null; } };
  clickListFor255({ closest: function (sel) { return sel === '[data-renta-deliver]' ? btnDel255 : null; }, hasAttribute: function (a) { return a === 'data-renta-deliver'; } });
  var g255at = g4.estado === 'entregado' && typeof g4.entregadoAt === 'number' && Math.abs(g4.entregadoAt - Date.now()) < 60000 && g4.entregadoPor === 'Test User';
  var btnRe255 = { getAttribute: function (a) { return a === 'data-renta-reopen' ? 'g4' : null; } };
  clickListFor255({ closest: function (sel) { return sel === '[data-renta-reopen]' ? btnRe255 : null; }, hasAttribute: function (a) { return a === 'data-renta-reopen'; } });
  var g255re = g4.estado === 'revisado' && g4.entregadoAt === null && g4.entregadoPor === '';
  state.renta = [
    mkRenta255('s1', 'entregado', 1, 'Test User'),
    mkRenta255('s2', 'entregado', 1, 'Test User'),
    mkRenta255('s3', 'entregado', 1, 'Test User'),
  ];
  render();
  var listForHtml255 = document.getElementById('list-for').innerHTML;
  var g255checks = (listForHtml255.match(/data-renta-sel="/g) || []).length === 3 && listForHtml255.indexOf('data-renta-sel-all') !== -1 && listForHtml255.indexOf('data-renta-sel-none') !== -1;
  var g255btnFor = document.getElementById('btnAbrirFor').disabled === false;
  function changeSel255(id, checked) {
    var cb = { getAttribute: function (a) { return a === 'data-renta-sel' ? id : null; }, checked: checked, closest: function (sel) { return sel === '[data-renta-sel]' ? cb : null; } };
    document.getElementById('list-for')._h.change[0]({ target: cb });
  }
  changeSel255('s1', true);
  changeSel255('s3', true);
  var sel255 = rentaSelListFor();
  var g255sel = sel255.sel.length === 2 && sel255.sel.some(function (r) { return r.id === 's1'; }) && sel255.sel.some(function (r) { return r.id === 's3'; });
  var g255info = document.getElementById('rentaSelInfo').textContent.indexOf('Seleccionados: 2 de 3') !== -1;
  var lastBlob255 = null;
  global.URL.createObjectURL = function (b) { lastBlob255 = b; return 'blob:x'; };
  global.open = function () { return null; };
  await openXlsxRenta('for');
  var txtSel255 = new TextDecoder().decode(await lastBlob255.arrayBuffer());
  var g255expSel = txtSel255.indexOf('*INV-s1*') !== -1 && txtSel255.indexOf('*INV-s3*') !== -1 && txtSel255.indexOf('*INV-s2*') === -1;
  clickListFor255({ closest: function (sel) { return sel === '[data-renta-sel-all]' ? { getAttribute: function () { return ''; } } : null; } });
  var g255all = rentaSelListFor().sel.length === 3;
  clickListFor255({ closest: function (sel) { return sel === '[data-renta-sel-none]' ? { getAttribute: function () { return ''; } } : null; } });
  var g255none = rentaSelListFor().sel.length === 0;
  await openXlsxRenta('for');
  var g255todos = toastTxt().indexOf('Sin selección: se exportan todos los equipos entregados.') !== -1;
  var txtTodos255 = new TextDecoder().decode(await lastBlob255.arrayBuffer());
  var g255expTodos = txtTodos255.indexOf('*INV-s1*') !== -1 && txtTodos255.indexOf('*INV-s2*') !== -1 && txtTodos255.indexOf('*INV-s3*') !== -1;
  var capShare255 = { write: [], share: [] };
  global.Capacitor = { getPlatform: function () { return 'android'; }, Plugins: { Filesystem: { writeFile: async function (o) { capShare255.write.push(o); return { uri: 'file:///cache/' + o.path }; } }, Share: { share: async function (o) { capShare255.share.push(o); } } } };
  changeSel255('s2', true);
  await shareRentaFile('for', 'wa');
  var txtShare255 = Buffer.from(capShare255.write[0].data, 'base64').toString('latin1');
  var g255shareSel = capShare255.share.length === 1 && txtShare255.indexOf('*INV-s2*') !== -1 && txtShare255.indexOf('*INV-s1*') === -1 && txtShare255.indexOf('*INV-s3*') === -1;
  global.Capacitor = undefined;
  delete global.Cloud.upsertRenta;
  console.log('255G) entregado hace 10 días visible:', g255vis10, '| hace 16 días oculto:', g255hid16, '| mismo filtro en la cola:', g255cola, '| admin ve el de 16 días:', g255admin, '| sin entregadoAt usa createdAt (20 días oculto):', g255fbViejo, '| (10 días visible):', g255fbNuevo, '| entregadoAt se guarda al entregar:', g255at, '| reabrir lo limpia:', g255re, '| 3 checkboxes + todos/ninguno:', g255checks, '| exportar habilitado con entregados:', g255btnFor, '| selección 2 de 3:', g255sel, '| contador dice 2 de 3:', g255info, '| exportar con selección trae solo esos 2:', g255expSel, '| seleccionar todos:', g255all, '| ninguno:', g255none, '| sin selección avisa y exporta todos:', g255todos && g255expTodos, '| WhatsApp con selección trae solo ese:', g255shareSel);


  // 256: serie nueva 2.5.6 — una sola hoja carta con orden completa,
  // datos del equipo en COMENTARIOS sin duplicar, fecha de conformidad
  // válida (Timestamp/ISO/ausente) y sin hora en el bloque.
  // 256A: orden completa estilo ROBIT5 (cambios 2 líneas, conclusión,
  // equipo detectado completo, comentarios del usuario) en 1 página carta;
  // y una orden de estrés (falla/cambios/conclusión de 3 líneas, notas
  // largas) también en 1 página.
  var m256a = mkMant({ id: 'a256', folio: '00004', estado: 'firmada',
    descripcionCambios: 'se realiza mantenimiento preventivo en hardware y software, sopleteo y limpieza general, instalación de actualización, revisión de políticas y antivirus, desinstalación de software no permitido',
    conclusion: 'Equipo listo para entregar', observaciones: 'Sin observaciones',
    observacionesDetectadas: 'Procesador: Intel Core i5 · RAM: 8 GB · Disco: 256 GB SSD · IP: 192.168.1.45' });
  m256a.firma = { nombre: 'Ana López', area: 'Ventas', comentarios: 'Todo bien', satisfaccion: 10, firma: 'data:image/png;base64,iVBORw0KGgo=', firmadoEn: { seconds: 1794000000, nanoseconds: 0 } };
  var pdf256a = await pdfStrOf(m256a);
  var a256pag = (pdf256a.match(/\/Type \/Page[^s]/g) || []).length === 1;
  var a256carta = pdf256a.indexOf('/MediaBox [0 0 612 792]') !== -1;
  var m256aStress = mkMant({ id: 'a256s', folio: '00005', estado: 'creada',
    tipoFalla: 'El equipo se apaga solo varias veces al día y tarda mucho en arrancar por las mañanas cuando se enciende',
    descripcionCambios: 'Se realizó mantenimiento preventivo completo en hardware y software con sopleteo y limpieza general, instalación de actualizaciones pendientes y revisión de políticas',
    conclusion: 'Se dejó el equipo funcionando correctamente después de las pruebas de encendido y apagado realizadas en el área',
    condiciones: { impresora: true, cpu: true, monitor: true, teclado: true, mouse: true, noBreak: false, notas: 'Se encontró polvo acumulado en los ventiladores y el teclado tenía dos teclas duras' } });
  var pdf256aStress = await pdfStrOf(m256aStress);
  var a256stressPag = (pdf256aStress.match(/\/Type \/Page[^s]/g) || []).length === 1;
  console.log('256A) orden completa ROBIT5 en 1 página carta:', a256pag && a256carta, '| orden de estrés también en 1 página:', a256stressPag);
  // 256B: datos del equipo en COMENTARIOS (abajo a la izquierda), fuera
  // de Conclusión, cada dato una sola vez y sin "Datos detectados".
  var rows256b = pdfTextRows(pdf256a);
  function rowIdx256(txt) { for (var i = 0; i < rows256b.length; i++) if (rows256b[i].t.indexOf(txt) !== -1) return i; return -1; }
  function rowExact256(txt) { for (var i = 0; i < rows256b.length; i++) if (rows256b[i].t === txt) return i; return -1; }
  function count256(s) { return pdf256a.split(s).length - 1; }
  var iConcl256 = rowIdx256('CONCLUSIÓN Y/O COMENTARIOS');
  var iCom256 = rowExact256('COMENTARIOS');
  var iSerie256 = rowIdx256('Serie: S1, Modelo: Inspiron 3501');
  var b256ubic = iCom256 !== -1 && iSerie256 > iCom256;
  var b256fuera = (function () { for (var i = iConcl256 + 1; i < rows256b.length && rows256b[i].t.indexOf('FECHA DE PLANEACIÓN') === -1; i++) if (rows256b[i].t.indexOf('Serie:') !== -1 || rows256b[i].t.indexOf('Procesador:') !== -1 || rows256b[i].t.indexOf('Datos del equipo') !== -1) return false; return true; })();
  var b256soloConcl = rowIdx256('Conclusión: Equipo listo para entregar') === iConcl256 + 1;
  var b256unaVez = count256('Serie: S1, Modelo: Inspiron 3501') === 1 && count256('Hostname: PC-01') === 1 && count256('Procesador: Intel Core i5') === 1 && count256('RAM: 8 GB') === 1 && count256('HP LaserJet') === 1 && count256('123 456 789') === 1 && count256('Windows 11 Pro 26H2') === 1 && count256('Políticas:') === 1 && count256('Usuario de sistemas:') === 1 && count256('Chrome: 141.0.7390.65') === 1 && count256('Descripción: Laptop Dell Inspiron') === 1 && count256('IP: 192.168.1.45') === 1;
  var b256sinDup = pdf256a.indexOf('Datos detectados') === -1;
  console.log('256B) datos en COMENTARIOS:', b256ubic, '| fuera de Conclusión:', b256fuera, '| Conclusión solo con la conclusión:', b256soloConcl, '| cada dato una sola vez:', b256unaVez, '| sin "Datos detectados":', b256sinDup);
  // 256C: fecha de conformidad válida con firmadoEn como Timestamp de
  // Firestore, string ISO y ausente; sin "Hora:" en el bloque (256).
  var ts256 = { seconds: 1794000000, nanoseconds: 0 };
  var c256tsOk = fmtDate(ts256) !== '-' && fmtDate(ts256).indexOf('Invalid Date') === -1 && fmtFecha(ts256) !== '-' && fmtFecha(ts256).indexOf('Invalid Date') === -1;
  var c256iso = fmtDate('2026-11-17T10:30:00') !== '-' && fmtDate('2026-11-17T10:30:00').indexOf('Invalid Date') === -1;
  var c256nulo = fmtDate(null) === '-' && fmtDate(undefined) === '-' && fmtDate('basura') === '-' && fmtTime(null) === '-' && fmtFecha(null) === '-';
  var c256toDate = fmtDate({ toDate: function () { return new Date(1794000000000); } }) !== '-' && fmtDate({ toDate: function () { return new Date(1794000000000); } }).indexOf('Invalid Date') === -1;
  var c256pdfFecha = pdf256a.indexOf('Fecha: ' + fmtFecha(ts256)) !== -1 && pdf256a.indexOf('Invalid Date') === -1;
  var c256sinHora = pdf256a.indexOf('Hora:') === -1 && pdf256a.indexOf('FECHA, NOMBRE Y FIRMA DE CONFORMIDAD') !== -1 && pdf256a.indexOf('FECHA, HORA,') === -1;
  var c256pie = pdf256a.indexOf('Generado el ') !== -1 && pdf256a.indexOf('Checklist de Soporte') !== -1;
  var m256c2 = mkMant({ id: 'c256b', folio: '00007', estado: 'firmada' });
  m256c2.firma = { nombre: 'Ana López', area: 'Ventas', comentarios: '', satisfaccion: 9, firma: 'data:image/png;base64,iVBORw0KGgo=', firmadoEn: undefined };
  var pdf256c2 = await pdfStrOf(m256c2);
  var c256sinFecha = pdf256c2.indexOf('Fecha: -') !== -1 && pdf256c2.indexOf('Invalid Date') === -1;
  mantenimientos = [m256a];
  mantShowOrder('a256');
  var c256vista = document.getElementById('mantOrderBody').innerHTML.indexOf('Invalid Date') === -1 && document.getElementById('mantOrderBody').innerHTML.indexOf(fmtDate(ts256)) !== -1;
  console.log('256C) Timestamp válido:', c256tsOk, '| ISO válido:', c256iso, '| nulo/basura es "-":', c256nulo, '| toDate() válido:', c256toDate, '| PDF fecha válida:', c256pdfFecha, '| sin "Hora:" y título nuevo:', c256sinHora, '| pie sin cambio:', c256pie, '| sin firmadoEn es "Fecha: -":', c256sinFecha, '| vista de orden sin Invalid Date:', c256vista);


  // 257: serie nueva — contraseña del usuario sistemas (solo escritorio).
  // 257A: botón oculto sin Desktop, visible con Desktop; el panel abre y
  // cierra los demás paneles; campos de contraseña y usuario por defecto.
  global.Desktop = undefined;
  refreshDetectarBtn();
  var a257oculto = document.getElementById('btnPassSistemas').hidden === true;
  var a257panelOculto = document.getElementById('passBox').hidden === true;
  var a257html = html.indexOf('id="btnPassSistemas"') !== -1 && html.indexOf('id="passBox"') !== -1 && html.indexOf('id="fPsUser"') !== -1 && html.indexOf('id="fPsActual"') !== -1 && html.indexOf('id="fPsNueva"') !== -1 && html.indexOf('id="fPsConfirm"') !== -1 && html.indexOf('id="btnPsVerificar"') !== -1 && html.indexOf('id="btnPsCambiar"') !== -1;
  var a257pass = (html.match(/type="password"/g) || []).length >= 3 && html.indexOf('value="sistemas"') !== -1;
  global.Desktop = { verificarPasswordSistemas: async function () { return { ok: true }; }, cambiarPasswordSistemas: async function () { return { ok: true }; } };
  render();
  var a257visible = document.getElementById('btnPassSistemas').hidden === false;
  document.getElementById('passBox').scrollIntoView = function () {};
  document.getElementById('detBox').scrollIntoView = function () {};
  document.getElementById('btnPassSistemas')._h.click[0]();
  var a257abre = document.getElementById('passBox').hidden === false && document.getElementById('detBox').hidden === true;
  document.getElementById('btnPassSistemas')._h.click[0]();
  var a257cierra = document.getElementById('passBox').hidden === true;
  console.log('257A) sin Desktop oculto:', a257oculto, '| panel oculto al inicio:', a257panelOculto, '| HTML con botón+panel+campos:', a257html, '| 3+ campos password y usuario sistemas:', a257pass, '| con Desktop visible:', a257visible, '| clic abre el panel y cierra detBox:', a257abre, '| segundo clic lo cierra:', a257cierra);
  // 257B: Verificar con Desktop simulado: correcta, incorrecta, sin actual.
  var llamadas257 = [];
  global.Desktop = {
    verificarPasswordSistemas: async function (u, a) { llamadas257.push(['ver', u, a]); return { ok: true }; },
    cambiarPasswordSistemas: async function (u, a, n) { llamadas257.push(['cam', u, a, n]); return { ok: true }; }
  };
  document.getElementById('fPsUser').value = 'sistemas';
  document.getElementById('fPsActual').value = 'ContraseñaVieja123';
  document.getElementById('toast').textContent = '';
  document.getElementById('btnPsVerificar')._h.click[0]();
  await sleep(20);
  var b257ok = toastTxt() === 'Contraseña actual correcta ✓' && llamadas257.length === 1 && llamadas257[0][0] === 'ver' && llamadas257[0][1] === 'sistemas' && llamadas257[0][2] === 'ContraseñaVieja123';
  var b257limpio = document.getElementById('fPsActual').value === '';
  global.Desktop.verificarPasswordSistemas = async function (u, a) { llamadas257.push(['ver', u, a]); return { ok: false, error: 'Contraseña actual incorrecta.' }; };
  document.getElementById('fPsActual').value = 'ContraseñaMala123';
  document.getElementById('toast').textContent = '';
  document.getElementById('btnPsVerificar')._h.click[0]();
  await sleep(20);
  var b257mal = toastTxt() === 'Contraseña actual incorrecta.' && llamadas257.length === 2;
  document.getElementById('fPsActual').value = '';
  document.getElementById('toast').textContent = '';
  document.getElementById('btnPsVerificar')._h.click[0]();
  await sleep(20);
  var b257vacio = toastTxt() === 'Escribe la contraseña actual.' && llamadas257.length === 2;
  console.log('257B) verificar correcta avisa y llama con usuario+actual:', b257ok, '| campos limpios después:', b257limpio, '| verificar incorrecta avisa:', b257mal, '| sin actual no llama y avisa:', b257vacio);
  // 257C: Cambiar: validación local (vacía / no coinciden) sin tocar
  // Windows; con confirmación correcta llama y avisa; error del admin.
  document.getElementById('fPsActual').value = 'ContraseñaVieja123';
  document.getElementById('fPsNueva').value = '';
  document.getElementById('fPsConfirm').value = '';
  document.getElementById('toast').textContent = '';
  document.getElementById('btnPsCambiar')._h.click[0]();
  await sleep(20);
  var c257vacia = toastTxt() === 'Escribe la contraseña nueva.' && llamadas257.length === 2;
  document.getElementById('fPsNueva').value = 'NuevaPass123';
  document.getElementById('fPsConfirm').value = 'OtraPass123';
  document.getElementById('toast').textContent = '';
  document.getElementById('btnPsCambiar')._h.click[0]();
  await sleep(20);
  var c257noCoin = toastTxt() === 'La contraseña nueva y su confirmación no coinciden.' && llamadas257.length === 2;
  document.getElementById('fPsNueva').value = 'NuevaPass123';
  document.getElementById('fPsConfirm').value = 'NuevaPass123';
  document.getElementById('toast').textContent = '';
  document.getElementById('btnPsCambiar')._h.click[0]();
  await sleep(20);
  var c257ok = toastTxt() === 'Contraseña cambiada ✓' && llamadas257.length === 3 && llamadas257[2][0] === 'cam' && llamadas257[2][3] === 'NuevaPass123';
  var c257limpio = document.getElementById('fPsActual').value === '' && document.getElementById('fPsNueva').value === '' && document.getElementById('fPsConfirm').value === '';
  global.Desktop.cambiarPasswordSistemas = async function (u, a, n) { llamadas257.push(['cam', u, a, n]); return { ok: false, error: 'Se necesita permiso de administrador para cambiar la contraseña.' }; };
  document.getElementById('fPsActual').value = 'ContraseñaVieja123';
  document.getElementById('fPsNueva').value = 'NuevaPass123';
  document.getElementById('fPsConfirm').value = 'NuevaPass123';
  document.getElementById('toast').textContent = '';
  document.getElementById('btnPsCambiar')._h.click[0]();
  await sleep(20);
  var c257admin = toastTxt() === 'Se necesita permiso de administrador para cambiar la contraseña.' && llamadas257.length === 4;
  console.log('257C) nueva vacía no llama y avisa:', c257vacia, '| no coinciden no llama y avisa:', c257noCoin, '| coinciden llama y avisa cambiada:', c257ok, '| campos limpios después:', c257limpio, '| error de admin avisa:', c257admin);
  // 257D: sin Desktop los botones avisan y no llaman; nada con
  // contraseñas se guarda en localStorage ni se manda a la nube.
  global.Desktop = undefined;
  var nLlam257 = llamadas257.length;
  document.getElementById('fPsActual').value = 'ContraseñaVieja123';
  document.getElementById('fPsNueva').value = 'NuevaPass123';
  document.getElementById('fPsConfirm').value = 'NuevaPass123';
  document.getElementById('toast').textContent = '';
  document.getElementById('btnPsVerificar')._h.click[0]();
  await sleep(20);
  var d257ver = toastTxt() === 'La verificación solo funciona en la app de escritorio.' && llamadas257.length === nLlam257;
  document.getElementById('toast').textContent = '';
  document.getElementById('btnPsCambiar')._h.click[0]();
  await sleep(20);
  var d257cam = toastTxt() === 'El cambio de contraseña solo funciona en la app de escritorio.' && llamadas257.length === nLlam257;
  var ls257 = JSON.stringify(global.localStorage._d);
  var d257noguarda = ls257.indexOf('ContraseñaVieja123') === -1 && ls257.indexOf('NuevaPass123') === -1 && ls257.indexOf('ContraseñaMala123') === -1 && ls257.indexOf('OtraPass123') === -1;
  var d257mailto = html.indexOf('Soporte 271') !== -1;
  console.log('257D) sin Desktop verificar avisa sin llamar:', d257ver, '| cambiar avisa sin llamar:', d257cam, '| nada guardado en localStorage:', d257noguarda, '| mailto 271:', d257mailto);

  // 258: serie nueva — actualizaciones de Windows (solo escritorio).
  // 258A: botón oculto sin Desktop, visible con Desktop; el panel abre y
  // cierra los demás paneles; campos de estado y botones Buscar/Instalar.
  document.getElementById('winUpdBox').scrollIntoView = function () {};
  global.Desktop = undefined;
  refreshDetectarBtn();
  var a258oculto = document.getElementById('btnWinUpd').hidden === true;
  var a258panelOculto = document.getElementById('winUpdBox').hidden === true;
  var a258html = html.indexOf('id="btnWinUpd"') !== -1 && html.indexOf('id="winUpdBox"') !== -1 && html.indexOf('id="wuUltima"') !== -1 && html.indexOf('id="wuUltimaBusqueda"') !== -1 && html.indexOf('id="wuResumen"') !== -1 && html.indexOf('id="wuLista"') !== -1 && html.indexOf('id="wuEstado"') !== -1 && html.indexOf('id="btnWuBuscar"') !== -1 && html.indexOf('id="btnWuInstalar"') !== -1;
  var a258aviso = html.indexOf('NUNCA reinicia sola') !== -1;
  var llamadas258 = [];
  global.Desktop = {
    buscarActualizaciones: async function () { llamadas258.push(['buscar']); return { ok: true, pendientes: [{ kb: 'KB5034123', titulo: 'Actualización acumulada 2026-01' }, { kb: '', titulo: 'Actualización de .NET' }], ultimaInstalada: '2026-11-10', ultimaBusqueda: '2026-11-17' }; },
    instalarActualizaciones: async function () { llamadas258.push(['instalar']); return { ok: true, instaladas: 2, fallidas: 0, reinicioRequerido: true }; }
  };
  refreshDetectarBtn();
  var a258visible = document.getElementById('btnWinUpd').hidden === false;
  document.getElementById('btnWinUpd')._h.click[0]();
  var a258abre = document.getElementById('winUpdBox').hidden === false && document.getElementById('passBox').hidden === true;
  document.getElementById('btnWinUpd')._h.click[0]();
  var a258cierra = document.getElementById('winUpdBox').hidden === true;
  console.log('258A) sin Desktop oculto:', a258oculto, '| panel oculto al inicio:', a258panelOculto, '| HTML con botón+panel+campos:', a258html, '| aviso nunca reinicia:', a258aviso, '| con Desktop visible:', a258visible, '| clic abre el panel y cierra passBox:', a258abre, '| segundo clic lo cierra:', a258cierra);
  // 258B: Buscar con 2 pendientes, con 0, con error; botones bloqueados
  // mientras busca (la búsqueda tarda minutos en Windows real).
  var resuelveBuscar;
  global.Desktop.buscarActualizaciones = function () { llamadas258.push(['buscar']); return new Promise(function (res) { resuelveBuscar = res; }); };
  document.getElementById('btnWinUpd')._h.click[0]();
  document.getElementById('toast').textContent = '';
  document.getElementById('btnWuBuscar')._h.click[0]();
  var b258ocupado = document.getElementById('btnWuBuscar').disabled === true && document.getElementById('btnWuInstalar').disabled === true && document.getElementById('wuEstado').textContent.indexOf('Buscando') !== -1;
  resuelveBuscar({ ok: true, pendientes: [{ kb: 'KB5034123', titulo: 'Actualización acumulada 2026-01' }, { kb: '', titulo: 'Actualización de .NET' }], ultimaInstalada: '2026-11-10', ultimaBusqueda: '2026-11-17' });
  await sleep(20);
  var b258dos = document.getElementById('wuResumen').textContent === 'Actualizaciones pendientes: 2' && document.getElementById('wuLista').innerHTML.indexOf('KB5034123') !== -1 && document.getElementById('wuLista').innerHTML.indexOf('Actualización de .NET') !== -1 && document.getElementById('btnWuInstalar').disabled === false && document.getElementById('wuUltima').textContent.indexOf('2026-11-10') !== -1 && document.getElementById('wuUltimaBusqueda').textContent.indexOf('2026-11-17') !== -1 && toastTxt() === 'Se encontraron 2 actualizaciones pendientes.';
  global.Desktop.buscarActualizaciones = async function () { llamadas258.push(['buscar']); return { ok: true, pendientes: [], ultimaInstalada: '2026-11-17', ultimaBusqueda: '2026-11-17' }; };
  document.getElementById('btnWuBuscar')._h.click[0]();
  await sleep(20);
  var b258cero = document.getElementById('wuResumen').textContent === 'Sin actualizaciones pendientes ✓' && document.getElementById('btnWuInstalar').disabled === true && toastTxt() === 'Windows está actualizado ✓';
  global.Desktop.buscarActualizaciones = async function () { llamadas258.push(['buscar']); return { ok: false, error: 'Windows Update no respondió.' }; };
  document.getElementById('btnWuBuscar')._h.click[0]();
  await sleep(20);
  var b258err = toastTxt() === 'Windows Update no respondió.';
  console.log('258B) botones bloqueados mientras busca:', b258ocupado, '| 2 pendientes con KB y títulos:', b258dos, '| 0 pendientes deshabilita instalar:', b258cero, '| error avisa:', b258err);
  // 258C: Instalar sin pendientes no llama; con pendientes instala y
  // avisa reinicio; error de admin avisa.
  var nLlam258 = llamadas258.length;
  document.getElementById('toast').textContent = '';
  document.getElementById('btnWuInstalar')._h.click[0]();
  await sleep(20);
  var c258sin = toastTxt() === 'No hay actualizaciones pendientes para instalar.' && llamadas258.length === nLlam258;
  global.Desktop.buscarActualizaciones = async function () { llamadas258.push(['buscar']); return { ok: true, pendientes: [{ kb: 'KB5034123', titulo: 'Actualización acumulada 2026-01' }, { kb: 'KB5034444', titulo: 'Actualización de seguridad' }], ultimaInstalada: '2026-11-10', ultimaBusqueda: '2026-11-17' }; };
  document.getElementById('btnWuBuscar')._h.click[0]();
  await sleep(20);
  global.Desktop.instalarActualizaciones = async function () { llamadas258.push(['instalar']); return { ok: true, instaladas: 2, fallidas: 0, reinicioRequerido: true }; };
  document.getElementById('toast').textContent = '';
  document.getElementById('btnWuInstalar')._h.click[0]();
  var c258ocupadoInst = document.getElementById('btnWuBuscar').disabled === true && document.getElementById('btnWuInstalar').disabled === true;
  await sleep(20);
  var c258ok = toastTxt().indexOf('Actualizaciones instaladas: 2') !== -1 && toastTxt().indexOf('Windows pide reiniciar') !== -1 && llamadas258[llamadas258.length - 1][0] === 'instalar' && document.getElementById('wuEstado').textContent.indexOf('Windows pide reiniciar') !== -1 && document.getElementById('wuResumen').textContent.indexOf('Vuelve a buscar') !== -1;
  global.Desktop.buscarActualizaciones = async function () { llamadas258.push(['buscar']); return { ok: true, pendientes: [{ kb: 'KB1', titulo: 'U1' }], ultimaInstalada: '', ultimaBusqueda: '2026-11-17' }; };
  document.getElementById('btnWuBuscar')._h.click[0]();
  await sleep(20);
  global.Desktop.instalarActualizaciones = async function () { llamadas258.push(['instalar']); return { ok: false, error: 'Se necesita permiso de administrador para instalar las actualizaciones.' }; };
  document.getElementById('toast').textContent = '';
  document.getElementById('btnWuInstalar')._h.click[0]();
  await sleep(20);
  var c258admin = toastTxt() === 'Se necesita permiso de administrador para instalar las actualizaciones.';
  console.log('258C) sin pendientes no llama y avisa:', c258sin, '| botones bloqueados al instalar:', c258ocupadoInst, '| instaladas avisan con reinicio:', c258ok, '| error de admin avisa:', c258admin);
  // 258D: sin Desktop los botones avisan y no llaman; nada se guarda en
  // localStorage ni se manda a la nube; mailto 258.
  global.Desktop = undefined;
  var nLlam258b = llamadas258.length;
  document.getElementById('toast').textContent = '';
  document.getElementById('btnWuBuscar')._h.click[0]();
  await sleep(20);
  var d258buscar = toastTxt() === 'La búsqueda solo funciona en la app de escritorio.' && llamadas258.length === nLlam258b;
  document.getElementById('toast').textContent = '';
  document.getElementById('btnWuInstalar')._h.click[0]();
  await sleep(20);
  var d258instalar = toastTxt() === 'La instalación solo funciona en la app de escritorio.' && llamadas258.length === nLlam258b;
  var ls258 = JSON.stringify(global.localStorage._d);
  var d258noguarda = ls258.indexOf('KB5034123') === -1 && ls258.indexOf('Actualización acumulada') === -1;
  var d258mailto = html.indexOf('Soporte 271') !== -1;
  console.log('258D) sin Desktop buscar avisa sin llamar:', d258buscar, '| instalar avisa sin llamar:', d258instalar, '| nada guardado en localStorage:', d258noguarda, '| mailto 271:', d258mailto);

  // 259: serie nueva — compartir características de un equipo detectado
  // por WhatsApp y por correo (ambos paneles).
  // 259A: botones en las tarjetas de #detList y #mantDetList; el texto
  // incluye las características presentes y omite las vacías.
  function det259(over) { return Object.assign({ id: 'DET-SHARE', hostname: 'PC-SHARE', marca: 'Dell', modelo: 'Pro 14 PC14250', serie: '8TKKQJ4', tipo: 'Laptop', cpu: 'Intel Core Ultra 5 235U', ramGB: 16, discoGB: 512, discoTipo: 'NVMe', so: 'Windows 11 Pro 26H2', ip: '192.168.1.78', ipTipo: 'Dinámica', redes: [{ nombre: 'Wi-Fi', ip: '192.168.1.78', ipTipo: 'Dinámica' }, { nombre: 'Ethernet', ip: '192.168.1.10', ipTipo: 'Estática' }], anydeskId: '123456789', anydeskAlias: 'ROBIT5', usado: false, checks: { t18: true }, detalles: { impresora: 'HP LaserJet Pro', politicas: { cambioDias: 42, minLongitud: 0, bloqueoIntentos: 10, bloqueoSegundos: 300, bloqueoManual: false }, politicasFuente: 'directiva (secedit)', usuarioSistemas: true, escritorioRutas: ['C:\\Users\\Gerardo\\Desktop'], atajosVistos: 5, osFuente: 'registro' }, versiones: { so: 'Windows 11 Pro 26H2 (compilación 26300)', antivirus: 'ESET Security 13.1.2036.0', esetAgent: '13.3.1192.0', chrome: '157.0.8103.79' }, detectadoEn: Date.now() - 3600000, detectadoPor: 'Gerardo' }, over || {}); }
  detectados = [det259()];
  renderDetectados();
  var html259det = document.getElementById('detList').innerHTML;
  var a259detBtns = html259det.indexOf('data-det-wa="DET-SHARE"') !== -1 && html259det.indexOf('data-det-mail="DET-SHARE"') !== -1 && html259det.indexOf('Compartir por WhatsApp') !== -1 && html259det.indexOf('Compartir por correo') !== -1 && html259det.indexOf('data-det-use="DET-SHARE"') !== -1 && html259det.indexOf('data-det-save="DET-SHARE"') !== -1 && html259det.indexOf('data-det-del="DET-SHARE"') !== -1;
  renderMantDetectados();
  var html259mant = document.getElementById('mantDetList').innerHTML;
  var a259mantBtns = html259mant.indexOf('data-mant-det-wa="DET-SHARE"') !== -1 && html259mant.indexOf('data-mant-det-mail="DET-SHARE"') !== -1 && html259mant.indexOf('Compartir por WhatsApp') !== -1 && html259mant.indexOf('Compartir por correo') !== -1 && html259mant.indexOf('data-mant-det-use="DET-SHARE"') !== -1;
  var txt259 = detShareText(detectados[0]);
  var a259txt = txt259.indexOf('Dell Pro 14 PC14250') !== -1 && txt259.indexOf('Serie: 8TKKQJ4') !== -1 && txt259.indexOf('Hostname: PC-SHARE') !== -1 && txt259.indexOf('Procesador: Intel Core Ultra 5 235U') !== -1 && txt259.indexOf('RAM: 16 GB') !== -1 && txt259.indexOf('Disco: 512 GB NVMe') !== -1 && txt259.indexOf('IP: 192.168.1.78 (Dinámica)') !== -1 && txt259.indexOf('Wi-Fi: 192.168.1.78 (Dinámica)') !== -1 && txt259.indexOf('AnyDesk: 123 456 789 (ROBIT5)') !== -1 && txt259.indexOf('ESET Security 13.1.2036.0') !== -1 && txt259.indexOf('Agente ESET: 13.3.1192.0') !== -1 && txt259.indexOf('Chrome: 157.0.8103.79') !== -1 && txt259.indexOf('Impresora: HP LaserJet Pro') !== -1 && txt259.indexOf('Políticas:') !== -1 && txt259.indexOf('cambio cada 42 días') !== -1 && txt259.indexOf('Usuario de sistemas: Sí') !== -1 && txt259.indexOf('por Gerardo') !== -1 && (txt259.match(/Detectado:/g) || []).length === 2;
  var txt259min = detShareText({ id: 'MIN', hostname: '', marca: '', modelo: '', serie: '', usado: false });
  var a259min = txt259min.indexOf('Serie:') === -1 && txt259min.indexOf('Hostname:') === -1 && txt259min.indexOf('Procesador:') === -1 && txt259min.indexOf('AnyDesk:') === -1 && txt259min.indexOf('Políticas:') === -1 && txt259min.indexOf('Impresora:') === -1 && txt259min.indexOf('Usuario de sistemas:') === -1 && txt259min.indexOf('sin datos') === -1 && txt259min.indexOf('Equipo detectado') !== -1;
  console.log('259A) botones en #detList:', a259detBtns, '| botones en #mantDetList:', a259mantBtns, '| texto con características:', a259txt, '| mínimo omite vacíos:', a259min);
  // 259B: clic en WhatsApp abre wa.me con el texto (ambos paneles); el
  // equipo sigue sin usar y no se llama a Cloud; id inexistente no abre nada.
  var opened259 = [];
  global.open = function (u) { opened259.push(String(u)); return null; };
  var cloud259 = [];
  global.Cloud.upsertPrep = async function (d) { cloud259.push(['upsertPrep']); };
  global.Cloud.markDetectadoUsado = async function () { cloud259.push(['markUsado']); };
  global.Cloud.deleteDetectado = async function () { cloud259.push(['deleteDetectado']); };
  function clickDet259(sel, id) {
    document.getElementById('detList')._h.click[0]({ target: { closest: function (s) { return s === sel ? { getAttribute: function () { return id; } } : null; } } });
  }
  function clickMant259(sel, id) {
    document.getElementById('mantDetList')._h.click[0]({ target: { closest: function (s) { return s === sel ? { getAttribute: function () { return id; } } : null; } } });
  }
  detectados = [det259()];
  opened259.length = 0;
  clickDet259('[data-det-wa]', 'DET-SHARE');
  var wa259txt = opened259.length === 1 && opened259[0].indexOf('https://wa.me/?text=') === 0 ? decodeURIComponent(opened259[0].split('text=')[1]) : '';
  var b259wa = opened259.length === 1 && wa259txt.indexOf('PC-SHARE') !== -1 && wa259txt.indexOf('8TKKQJ4') !== -1 && wa259txt.indexOf('ESET Security 13.1.2036.0') !== -1;
  var b259sigue = detectados[0].usado === false && detectados.length === 1 && cloud259.length === 0;
  opened259.length = 0;
  clickMant259('[data-mant-det-wa]', 'DET-SHARE');
  var b259mantWa = opened259.length === 1 && opened259[0].indexOf('https://wa.me/?text=') === 0 && decodeURIComponent(opened259[0].split('text=')[1]).indexOf('PC-SHARE') !== -1 && detectados[0].usado === false && cloud259.length === 0;
  opened259.length = 0;
  clickDet259('[data-det-wa]', 'NO-EXISTE');
  var b259nada = opened259.length === 0;
  console.log('259B) WhatsApp #detList abre wa.me con texto:', b259wa, '| sigue sin usar y sin Cloud:', b259sigue, '| WhatsApp #mantDetList:', b259mantWa, '| id inexistente no abre nada:', b259nada);
  // 259C: correo abre mailto con asunto (hostname o modelo) y el mismo
  // texto en el cuerpo; el equipo sigue sin usar.
  global.location.href = '';
  clickDet259('[data-det-mail]', 'DET-SHARE');
  var mail259 = global.location.href;
  var c259mail = mail259.indexOf('mailto:?subject=') === 0 && decodeURIComponent(mail259.split('subject=')[1].split('&body=')[0]) === 'Equipo detectado: PC-SHARE' && decodeURIComponent(mail259.split('&body=')[1]).indexOf('PC-SHARE') !== -1 && decodeURIComponent(mail259.split('&body=')[1]).indexOf('Políticas:') !== -1 && detectados[0].usado === false && cloud259.length === 0;
  global.location.href = '';
  clickMant259('[data-mant-det-mail]', 'DET-SHARE');
  var c259mantMail = global.location.href.indexOf('mailto:?subject=') === 0 && decodeURIComponent(global.location.href.split('subject=')[1].split('&body=')[0]) === 'Equipo detectado: PC-SHARE';
  detectados = [det259({ hostname: '', modelo: 'Pro 14' })];
  global.location.href = '';
  clickDet259('[data-det-mail]', 'DET-SHARE');
  var c259asunto = decodeURIComponent(global.location.href.split('subject=')[1].split('&body=')[0]) === 'Equipo detectado: Pro 14';
  console.log('259C) correo #detList asunto+cuerpo:', c259mail, '| correo #mantDetList:', c259mantMail, '| asunto usa modelo sin hostname:', c259asunto);
  // 259D: compartir no guarda nada en localStorage; mailto 259; botones
  // y funciones presentes en el código.
  var ls259 = JSON.stringify(global.localStorage._d);
  var d259noguarda = ls259.indexOf('PC-SHARE') === -1 && ls259.indexOf('8TKKQJ4') === -1 && ls259.indexOf('ESET Security') === -1;
  var d259mailto = html.indexOf('Soporte 271') !== -1;
  var d259src = SRC.indexOf('data-det-wa') !== -1 && SRC.indexOf('data-det-mail') !== -1 && SRC.indexOf('data-mant-det-wa') !== -1 && SRC.indexOf('data-mant-det-mail') !== -1 && SRC.indexOf('function detShareText') !== -1 && SRC.indexOf('function detShareMail') !== -1;
  console.log('259D) nada guardado en localStorage:', d259noguarda, '| mailto 271:', d259mailto, '| botones y funciones en el código:', d259src);

  // 260: serie nueva — WhatsApp recortado hasta Impresora, correo completo.
  // 260A: detShareText(d, true) termina en Impresora; detShareText(d)
  // (correo) sigue completo; sin impresora no hay línea de Impresora.
  detectados = [det259()];
  var txt260corto = detShareText(detectados[0], true);
  var a260corto = txt260corto.indexOf('Dell Pro 14 PC14250') !== -1 && txt260corto.indexOf('Serie: 8TKKQJ4') !== -1 && txt260corto.indexOf('Hostname: PC-SHARE') !== -1 && txt260corto.indexOf('Procesador: Intel Core Ultra 5 235U') !== -1 && txt260corto.indexOf('RAM: 16 GB') !== -1 && txt260corto.indexOf('Disco: 512 GB NVMe') !== -1 && txt260corto.indexOf('IP: 192.168.1.78 (Dinámica)') !== -1 && txt260corto.indexOf('Wi-Fi: 192.168.1.78 (Dinámica)') !== -1 && txt260corto.indexOf('AnyDesk: 123 456 789 (ROBIT5)') !== -1 && txt260corto.indexOf('ESET Security 13.1.2036.0') !== -1 && txt260corto.indexOf('Agente ESET: 13.3.1192.0') !== -1 && txt260corto.indexOf('Chrome: 157.0.8103.79') !== -1 && txt260corto.indexOf('Impresora: HP LaserJet Pro') !== -1 && txt260corto.trim().split('\n').pop() === 'Impresora: HP LaserJet Pro' && txt260corto.indexOf('Políticas:') === -1 && txt260corto.indexOf('Usuario de sistemas:') === -1 && txt260corto.indexOf('Escritorio revisado') === -1 && txt260corto.indexOf('SO detectado por') === -1 && txt260corto.indexOf('Detectado') === -1 && txt260corto.indexOf('por Gerardo') === -1;
  var txt260full = detShareText(detectados[0]);
  var a260full = txt260full.indexOf('Impresora: HP LaserJet Pro') !== -1 && txt260full.indexOf('Políticas:') !== -1 && txt260full.indexOf('cambio cada 42 días') !== -1 && txt260full.indexOf('Usuario de sistemas: Sí') !== -1 && txt260full.indexOf('por Gerardo') !== -1 && (txt260full.match(/Detectado:/g) || []).length === 2;
  var d260sinImp = det259({ impresora: '', detalles: { impresora: '', politicas: { cambioDias: 42, minLongitud: 0, bloqueoIntentos: 10, bloqueoSegundos: 300, bloqueoManual: false }, politicasFuente: 'directiva (secedit)', usuarioSistemas: true, escritorioRutas: ['C:\\Users\\Gerardo\\Desktop'], atajosVistos: 5, osFuente: 'registro' } });
  var txt260sinImp = detShareText(d260sinImp, true);
  var a260sinImp = txt260sinImp.indexOf('Impresora:') === -1 && txt260sinImp.indexOf('Chrome: 157.0.8103.79') !== -1 && txt260sinImp.trim().endsWith('Chrome: 157.0.8103.79') && txt260sinImp.slice(-1) !== '\n';
  console.log('260A) WhatsApp corto termina en Impresora:', a260corto, '| correo completo:', a260full, '| sin impresora no hay línea Impresora:', a260sinImp);
  // 260B: clic en WhatsApp abre wa.me con el texto CORTO (ambos paneles);
  // el detectado sigue sin usar y sin llamadas a Cloud.
  opened259.length = 0; cloud259.length = 0;
  clickDet259('[data-det-wa]', 'DET-SHARE');
  var wa260txt = opened259.length === 1 && opened259[0].indexOf('https://wa.me/?text=') === 0 ? decodeURIComponent(opened259[0].split('text=')[1]) : '';
  var b260wa = opened259.length === 1 && wa260txt.indexOf('Impresora: HP LaserJet Pro') !== -1 && wa260txt.trim().split('\n').pop() === 'Impresora: HP LaserJet Pro' && wa260txt.indexOf('Políticas:') === -1 && wa260txt.indexOf('Detectado') === -1 && detectados[0].usado === false && cloud259.length === 0;
  opened259.length = 0; cloud259.length = 0;
  clickMant259('[data-mant-det-wa]', 'DET-SHARE');
  var wa260mant = opened259.length === 1 && opened259[0].indexOf('https://wa.me/?text=') === 0 ? decodeURIComponent(opened259[0].split('text=')[1]) : '';
  var b260mantWa = opened259.length === 1 && wa260mant.trim().split('\n').pop() === 'Impresora: HP LaserJet Pro' && wa260mant.indexOf('Políticas:') === -1 && detectados[0].usado === false && cloud259.length === 0;
  console.log('260B) WhatsApp #detList texto corto:', b260wa, '| WhatsApp #mantDetList texto corto:', b260mantWa);
  // 260C: clic en correo abre mailto con el texto COMPLETO (ambos paneles).
  clickDet259('[data-det-mail]', 'DET-SHARE');
  var mail260 = global.location.href;
  var c260body = decodeURIComponent(mail260.split('&body=')[1]);
  var c260mail = mail260.indexOf('mailto:?subject=') === 0 && decodeURIComponent(mail260.split('subject=')[1].split('&body=')[0]) === 'Equipo detectado: PC-SHARE' && c260body.indexOf('Políticas:') !== -1 && c260body.indexOf('cambio cada 42 días') !== -1 && c260body.indexOf('Usuario de sistemas: Sí') !== -1 && c260body.indexOf('por Gerardo') !== -1 && detectados[0].usado === false && cloud259.length === 0;
  clickMant259('[data-mant-det-mail]', 'DET-SHARE');
  var c260mantBody = decodeURIComponent(global.location.href.split('&body=')[1]);
  var c260mantMail = global.location.href.indexOf('mailto:?subject=') === 0 && c260mantBody.indexOf('Políticas:') !== -1 && c260mantBody.indexOf('por Gerardo') !== -1;
  console.log('260C) correo #detList cuerpo completo:', c260mail, '| correo #mantDetList cuerpo completo:', c260mantMail);
  // 260D: el panel en pantalla no cambió (el recorte es solo del texto
  // compartido por WhatsApp): sigue con versiones, detectado por y los
  // dos botones de compartir; nada nuevo en localStorage.
  var d260panel = html259det.indexOf('ESET Security 13.1.2036.0') !== -1 && html259det.indexOf('por Gerardo') !== -1 && html259det.indexOf('Chrome: 157.0.8103.79') !== -1 && html259det.indexOf('data-det-wa="DET-SHARE"') !== -1 && html259det.indexOf('data-det-mail="DET-SHARE"') !== -1;
  var ls260 = JSON.stringify(global.localStorage._d);
  var d260noguarda = ls260.indexOf('PC-SHARE') === -1 && ls260.indexOf('8TKKQJ4') === -1;
  console.log('260D) panel en pantalla sigue completo:', d260panel, '| nada guardado en localStorage:', d260noguarda);



  // 261: serie nueva — vista Responsiva con formulario por WhatsApp.
  // 261A: la vista, el botón y los 6 campos existen en el HTML y en
  // orden; el botón del selector abre la vista (Inicio queda oculta).
  var i261 = ['fResp-nombre', 'fResp-colaborador', 'fResp-sucursal', 'fResp-puesto', 'fResp-jefe', 'fResp-area'].map(function (id) { return html.indexOf('id="' + id + '"'); });
  var a261html = html.indexOf('id="viewResp"') !== -1 && html.indexOf('id="btnGoResp"') !== -1 && html.indexOf('Responsiva') !== -1 && i261.every(function (x) { return x !== -1; }) && i261[0] < i261[1] && i261[1] < i261[2] && i261[2] < i261[3] && i261[3] < i261[4] && i261[4] < i261[5];
  var a261etiquetas = ['Nombre Completo', 'Número de colaborador', 'Sucursal', 'Puesto', 'Jefe Directo', 'Área'].every(function (t) { return html.indexOf(t) !== -1; });
  var a261wa = html.indexOf('id="fResp-wa"') !== -1 && html.indexOf('type="tel"') !== -1 && html.indexOf('5512345678') !== -1 && html.indexOf('id="btnRespEnviar"') !== -1 && html.indexOf('Enviar por WhatsApp') !== -1 && html.indexOf('id="btnRespLimpiar"') !== -1 && html.indexOf('checklist-soporte-resp-wa-v1') !== -1;
  var a261reutiliza = SRC.indexOf('function respEnviar') !== -1 && SRC.indexOf('mantWaNumber(waEl ? waEl.value : ') !== -1 && SRC.indexOf('function respCargarWa') !== -1;
  showVista('inicio');
  var a261inicio = document.getElementById('viewResp').hidden === true;
  document.getElementById('btnGoResp')._h.click[0]();
  var a261vista = document.getElementById('viewResp').hidden === false && document.getElementById('viewInicio').hidden === true && document.getElementById('viewMant').hidden === true;
  console.log('261A) vista y botón existen:', a261html, '| etiquetas en orden:', a261etiquetas, '| campo WA + botones:', a261wa, '| reutiliza mantWaNumber:', a261reutiliza, '| oculta en Inicio:', a261inicio, '| botón abre la vista:', a261vista);
  // 261B: con los campos vacíos no abre WhatsApp, marca en rojo los 6 y
  // el toast nombra los que faltan; al escribir se quita la marca.
  showVista('resp');
  var ids261 = ['fResp-nombre', 'fResp-colaborador', 'fResp-sucursal', 'fResp-puesto', 'fResp-jefe', 'fResp-area'];
  ids261.forEach(function (id) { document.getElementById(id).value = ''; document.getElementById(id).classList.remove('campo-falta'); });
  document.getElementById('fResp-wa').value = '';
  opened259.length = 0;
  document.getElementById('btnRespEnviar')._h.click[0]();
  var b261vacio = opened259.length === 0 && ids261.every(function (id) { return document.getElementById(id).classList.contains('campo-falta'); }) && toastTxt().indexOf('Faltan:') !== -1 && toastTxt().indexOf('Nombre Completo') !== -1 && toastTxt().indexOf('Área') !== -1;
  document.getElementById('respFormBox')._h.input[0]({ target: document.getElementById('fResp-nombre') });
  var b261quita = document.getElementById('fResp-nombre').classList.contains('campo-falta') === false;
  console.log('261B) vacío: no abre WhatsApp y marca en rojo:', b261vacio, '| al escribir se quita la marca:', b261quita);
  // 261C: con los 6 campos y número de 10 dígitos abre wa.me con 52 y
  // el texto con los 6 datos y la fecha de hoy; sin llamada a Cloud.
  var hoy261 = new Date();
  var fecha261 = hoy261.getDate() + '/' + (hoy261.getMonth() + 1) + '/' + hoy261.getFullYear();
  document.getElementById('fResp-nombre').value = 'Juan Pérez López';
  document.getElementById('fResp-colaborador').value = '98765';
  document.getElementById('fResp-sucursal').value = 'Polanco';
  document.getElementById('fResp-puesto').value = 'Técnico';
  document.getElementById('fResp-jefe').value = 'María García';
  document.getElementById('fResp-area').value = 'Sistemas';
  document.getElementById('fResp-wa').value = '5512345678';
  opened259.length = 0; cloud259.length = 0;
  document.getElementById('btnRespEnviar')._h.click[0]();
  var wa261 = opened259.length === 1 && opened259[0].indexOf('https://wa.me/525512345678?text=') === 0 ? decodeURIComponent(opened259[0].split('text=')[1]) : '';
  var c261 = opened259.length === 1 && wa261.indexOf('Responsiva — Checklist de Soporte') !== -1 && wa261.indexOf('Fecha: ' + fecha261) !== -1 && wa261.indexOf('Nombre Completo: Juan Pérez López') !== -1 && wa261.indexOf('Número de colaborador: 98765') !== -1 && wa261.indexOf('Sucursal: Polanco') !== -1 && wa261.indexOf('Puesto: Técnico') !== -1 && wa261.indexOf('Jefe Directo: María García') !== -1 && wa261.indexOf('Área: Sistemas') !== -1 && cloud259.length === 0;
  console.log('261C) wa.me con 52 y texto con los 6 datos y fecha:', c261);
  // 261D: sin número configurado abre wa.me/?text= para elegir contacto
  // y avisa con toast; con número corto (menos de 10 dígitos) no abre nada.
  // (262) Enviar ya vació los campos en 261C: rellenarlos para probar.
  document.getElementById('fResp-nombre').value = 'Juan Pérez López';
  document.getElementById('fResp-colaborador').value = '98765';
  document.getElementById('fResp-sucursal').value = 'Polanco';
  document.getElementById('fResp-puesto').value = 'Técnico';
  document.getElementById('fResp-jefe').value = 'María García';
  document.getElementById('fResp-area').value = 'Sistemas';
  document.getElementById('fResp-wa').value = '';
  opened259.length = 0;
  document.getElementById('btnRespEnviar')._h.click[0]();
  var wa261sin = opened259.length === 1 && opened259[0].indexOf('https://wa.me/?text=') === 0 ? decodeURIComponent(opened259[0].split('text=')[1]) : '';
  var d261sin = opened259.length === 1 && wa261sin.indexOf('Responsiva — Checklist de Soporte') !== -1 && wa261sin.indexOf('Nombre Completo: Juan Pérez López') !== -1 && toastTxt().indexOf('No hay número de WhatsApp guardado') !== -1;
  document.getElementById('fResp-nombre').value = 'Juan Pérez López';
  document.getElementById('fResp-colaborador').value = '98765';
  document.getElementById('fResp-sucursal').value = 'Polanco';
  document.getElementById('fResp-puesto').value = 'Técnico';
  document.getElementById('fResp-jefe').value = 'María García';
  document.getElementById('fResp-area').value = 'Sistemas';
  document.getElementById('fResp-wa').value = '12345';
  opened259.length = 0;
  document.getElementById('btnRespEnviar')._h.click[0]();
  var d261corto = opened259.length === 0 && toastTxt().indexOf('al menos 10 dígitos') !== -1;
  console.log('261D) sin número: wa.me/?text= y aviso:', d261sin, '| número corto: no abre y avisa:', d261corto);
  // 261E: el número se persiste en localStorage al escribir y se carga
  // al abrir la vista; el formulario solo se guarda con Guardar y cerrar
  // (262), no al teclear ni al enviar (261C/261D borraron el borrador).
  document.getElementById('fResp-wa').value = '5512345678';
  document.getElementById('fResp-wa')._h.input[0]({ target: document.getElementById('fResp-wa') });
  var e261guarda = global.localStorage.getItem('checklist-soporte-resp-wa-v1') === '5512345678';
  document.getElementById('fResp-wa').value = '';
  respCargarWa();
  var e261carga = document.getElementById('fResp-wa').value === '5512345678';
  var ls261 = JSON.stringify(global.localStorage._d);
  var e261noguarda = ls261.indexOf('Juan Pérez López') === -1 && ls261.indexOf('Polanco') === -1 && ls261.indexOf('98765') === -1 && ls261.indexOf('María García') === -1;
  console.log('261E) número persiste en localStorage:', e261guarda, '| se carga al abrir:', e261carga, '| el formulario no se guarda:', e261noguarda);
  // 261F: Limpiar vacía los 6 campos (y quita la marca) pero NO el número.
  document.getElementById('btnRespLimpiar')._h.click[0]();
  var f261 = ids261.every(function (id) { return document.getElementById(id).value === ''; }) && document.getElementById('fResp-wa').value === '5512345678';
  console.log('261F) Limpiar vacía los 6 campos y conserva el número:', f261);


  // 262: serie nueva — Responsiva con guardar y cerrar (borrador local).
  // 262A: Guardar y cerrar guarda los 6 campos en localStorage (clave
  // del borrador), muestra el toast y vuelve a Inicio; el número de
  // WhatsApp no forma parte del borrador y queda intacto.
  document.getElementById('fResp-nombre').value = 'Juan Pérez López';
  document.getElementById('fResp-colaborador').value = '98765';
  document.getElementById('fResp-sucursal').value = 'Polanco';
  document.getElementById('fResp-puesto').value = 'Técnico';
  document.getElementById('fResp-jefe').value = 'María García';
  document.getElementById('fResp-area').value = 'Sistemas';
  document.getElementById('fResp-wa').value = '5512345678';
  opened259.length = 0;
  document.getElementById('btnRespGuardar')._h.click[0]();
  var borr262 = null;
  try { borr262 = JSON.parse(global.localStorage.getItem('checklist-soporte-resp-borrador-v1') || 'null'); } catch (e) { borr262 = null; }
  var a262 = !!borr262 && borr262['fResp-nombre'] === 'Juan Pérez López' && borr262['fResp-colaborador'] === '98765' && borr262['fResp-sucursal'] === 'Polanco' && borr262['fResp-puesto'] === 'Técnico' && borr262['fResp-jefe'] === 'María García' && borr262['fResp-area'] === 'Sistemas' && !('fResp-wa' in borr262) && toastTxt().indexOf('Responsiva guardada') !== -1 && document.getElementById('viewInicio').hidden === false && document.getElementById('viewResp').hidden === true && opened259.length === 0;
  var a262wa = global.localStorage.getItem('checklist-soporte-resp-wa-v1') === '5512345678' && document.getElementById('fResp-wa').value === '5512345678';
  console.log('262A) Guardar y cerrar guarda el borrador y vuelve a Inicio:', a262, '| número de WhatsApp intacto:', a262wa);
  // 262B: el borrador puede estar incompleto: se guarda a medias y al
  // reabrir la vista se restaura tal cual (aquí se simula el arranque
  // vaciando los campos a mano y volviendo a abrir la vista).
  document.getElementById('fResp-nombre').value = 'Ana Ruiz';
  document.getElementById('fResp-colaborador').value = '';
  document.getElementById('fResp-sucursal').value = 'Roma Norte';
  document.getElementById('fResp-puesto').value = '';
  document.getElementById('fResp-jefe').value = '';
  document.getElementById('fResp-area').value = '';
  document.getElementById('btnRespGuardar')._h.click[0]();
  var borr262b = null;
  try { borr262b = JSON.parse(global.localStorage.getItem('checklist-soporte-resp-borrador-v1') || 'null'); } catch (e) { borr262b = null; }
  var b262guarda = !!borr262b && borr262b['fResp-nombre'] === 'Ana Ruiz' && borr262b['fResp-colaborador'] === '' && borr262b['fResp-sucursal'] === 'Roma Norte' && borr262b['fResp-puesto'] === '' && borr262b['fResp-jefe'] === '' && borr262b['fResp-area'] === '';
  ids261.forEach(function (id) { document.getElementById(id).value = ''; });
  showVista('resp');
  var b262restaura = document.getElementById('viewResp').hidden === false && document.getElementById('fResp-nombre').value === 'Ana Ruiz' && document.getElementById('fResp-colaborador').value === '' && document.getElementById('fResp-sucursal').value === 'Roma Norte' && document.getElementById('fResp-puesto').value === '' && document.getElementById('fResp-jefe').value === '' && document.getElementById('fResp-area').value === '';
  console.log('262B) borrador incompleto se guarda a medias:', b262guarda, '| al reabrir se restaura:', b262restaura);
  // 262C: Enviar con número abre wa.me y luego borra el borrador y vacía
  // los 6 campos; al reabrir, la vista sigue vacía.
  document.getElementById('fResp-nombre').value = 'Juan Pérez López';
  document.getElementById('fResp-colaborador').value = '98765';
  document.getElementById('fResp-sucursal').value = 'Polanco';
  document.getElementById('fResp-puesto').value = 'Técnico';
  document.getElementById('fResp-jefe').value = 'María García';
  document.getElementById('fResp-area').value = 'Sistemas';
  document.getElementById('fResp-wa').value = '5512345678';
  opened259.length = 0;
  document.getElementById('btnRespEnviar')._h.click[0]();
  var c262abre = opened259.length === 1 && opened259[0].indexOf('https://wa.me/525512345678?text=') === 0;
  var c262limpio = global.localStorage.getItem('checklist-soporte-resp-borrador-v1') === null && ids261.every(function (id) { return document.getElementById(id).value === ''; });
  showVista('resp');
  var c262vacia = ids261.every(function (id) { return document.getElementById(id).value === ''; });
  console.log('262C) Enviar con número abre wa.me:', c262abre, '| borra el borrador y vacía los campos:', c262limpio, '| al reabrir sigue vacía:', c262vacia);
  // 262D: Enviar sin número (shareText, wa.me/?text=) también borra el
  // borrador y vacía los campos.
  document.getElementById('fResp-nombre').value = 'Juan Pérez López';
  document.getElementById('fResp-colaborador').value = '98765';
  document.getElementById('fResp-sucursal').value = 'Polanco';
  document.getElementById('fResp-puesto').value = 'Técnico';
  document.getElementById('fResp-jefe').value = 'María García';
  document.getElementById('fResp-area').value = 'Sistemas';
  document.getElementById('btnRespGuardar')._h.click[0]();
  var d262hay = global.localStorage.getItem('checklist-soporte-resp-borrador-v1') !== null;
  document.getElementById('fResp-wa').value = '';
  opened259.length = 0;
  document.getElementById('btnRespEnviar')._h.click[0]();
  var d262abre = opened259.length === 1 && opened259[0].indexOf('https://wa.me/?text=') === 0;
  var d262limpio = global.localStorage.getItem('checklist-soporte-resp-borrador-v1') === null && ids261.every(function (id) { return document.getElementById(id).value === ''; });
  console.log('262D) había borrador guardado:', d262hay, '| Enviar sin número abre wa.me/?text=:', d262abre, '| borra el borrador y vacía los campos:', d262limpio);
  // 262E: Enviar con validación fallida NO borra el borrador: al reabrir
  // la vista el borrador sigue ahí.
  document.getElementById('fResp-nombre').value = 'Luis Torres';
  document.getElementById('fResp-colaborador').value = '';
  document.getElementById('fResp-sucursal').value = '';
  document.getElementById('fResp-puesto').value = '';
  document.getElementById('fResp-jefe').value = '';
  document.getElementById('fResp-area').value = '';
  document.getElementById('btnRespGuardar')._h.click[0]();
  ids261.forEach(function (id) { document.getElementById(id).value = ''; });
  opened259.length = 0;
  document.getElementById('btnRespEnviar')._h.click[0]();
  var e262falla = opened259.length === 0 && toastTxt().indexOf('Faltan:') !== -1;
  var e262queda = global.localStorage.getItem('checklist-soporte-resp-borrador-v1') !== null;
  showVista('resp');
  var e262restaura = document.getElementById('fResp-nombre').value === 'Luis Torres' && document.getElementById('fResp-colaborador').value === '';
  console.log('262E) validación fallida no abre WhatsApp:', e262falla, '| el borrador sigue guardado:', e262queda, '| al reabrir se restaura:', e262restaura);
  // 262F: Limpiar vacía los 6 campos y borra el borrador, sin tocar el número.
  document.getElementById('fResp-wa').value = '5512345678';
  document.getElementById('btnRespLimpiar')._h.click[0]();
  var f262 = ids261.every(function (id) { return document.getElementById(id).value === ''; }) && global.localStorage.getItem('checklist-soporte-resp-borrador-v1') === null && document.getElementById('fResp-wa').value === '5512345678';
  console.log('262F) Limpiar vacía los campos, borra el borrador y conserva el número:', f262);


  // 263: serie nueva — Responsiva en blanco por WhatsApp (mismo patron
  // que la firma de Mantenimientos): se crea en Firestore y se comparte
  // el enlace responsiva.html?id=<id>; el colaborador la llena en la
  // pagina y la lista se actualiza sola por suscripcion.
  // 263A: el boton, la seccion y la lista existen en el HTML; el codigo
  // (app, firebase.js y reglas) trae lo nuevo.
  var fb263 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var rules263 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var a263html = html.indexOf('id="btnRespBlanco"') !== -1 && html.indexOf('Enviar formulario en blanco') !== -1 &&
    html.indexOf('Responsivas enviadas') !== -1 && html.indexOf('id="respList"') !== -1 &&
    html.includes('Versión 2.5.49') && !html.includes('2.5.48');
  var a263src = SRC.indexOf('function respEnviarEnBlanco') !== -1 && SRC.indexOf('function renderRespList') !== -1 &&
    SRC.indexOf('function respGuardarExcel') !== -1 && SRC.indexOf('function respXlsxBlob') !== -1 &&
    SRC.indexOf('function respCopiarEnlace') !== -1 && SRC.indexOf('function respEnviarCorreo') !== -1 &&
    SRC.indexOf('data-resp-wa') !== -1 && SRC.indexOf('data-resp-mail') !== -1 &&
    SRC.indexOf('data-resp-xlsx') !== -1 && SRC.indexOf('data-resp-copy') !== -1 &&
    SRC.indexOf('responsiva.html?id=') !== -1 && SRC.indexOf('RESP_URL_BASE') !== -1;
  var a263fb = fb263.indexOf('async function crearResponsiva') !== -1 &&
    fb263.indexOf('function subscribeResponsivas') !== -1 &&
    fb263.indexOf("estado: 'pendiente'") !== -1 && fb263.indexOf('crearResponsiva,') !== -1 &&
    fb263.indexOf('subscribeResponsivas,') !== -1;
  var a263rules = rules263.indexOf('match /responsivas/{id}') !== -1 &&
    rules263.indexOf('allow get: if true;') !== -1 &&
    rules263.indexOf("changedKeys().hasOnly(['datos', 'estado', 'llenadoEn'])") !== -1 &&
    rules263.indexOf("request.resource.data.estado == 'llenada'") !== -1 &&
    rules263.indexOf('request.resource.data.datos.nombre is string') !== -1 &&
    rules263.indexOf('request.resource.data.datos.area is string') !== -1;
  console.log('263A) boton + lista en HTML:', a263html, '| funciones en la app:', a263src, '| crearResponsiva + subscribe en firebase.js:', a263fb, '| bloque responsivas en reglas:', a263rules);
  // 263B: sin nube (modo local del harness) el boton avisa con toast y
  // no abre WhatsApp ni llama a Cloud.
  opened259.length = 0;
  document.getElementById('btnRespBlanco')._h.click[0]();
  var b263 = opened259.length === 0 && toastTxt().indexOf('necesita conexión a la nube') !== -1;
  console.log('263B) sin nube: no abre WhatsApp y avisa:', b263);
  // 263C: con Cloud simulado crea la responsiva (con el nombre del
  // tecnico) y, con el número del campo #fResp-wa, abre
  // wa.me/525512345678?text= con la invitación y el enlace
  // responsiva.html?id=... (2.5.49: al número configurado).
  doLogin('usuario');
  var cloud263 = [];
  global.Cloud.crearResponsiva = async function (nombre) { cloud263.push(nombre); return 'RESP-ABC123'; };
  CLOUD_ENABLED = true;
  opened259.length = 0;
  document.getElementById('fResp-wa').value = '5512345678';
  var ok263c = await respEnviarEnBlanco();
  var url263c = opened259.length === 1 ? opened259[0] : '';
  var txt263c = url263c.indexOf('https://wa.me/525512345678?text=') === 0 ? decodeURIComponent(url263c.split('text=')[1]) : '';
  var c263 = ok263c === true && cloud263.length === 1 && cloud263[0] === 'Test User' &&
    opened259.length === 1 && url263c.indexOf('https://wa.me/525512345678?text=') === 0 &&
    txt263c.indexOf('Por favor llena tus datos para crear tu responsiva: https://checklist-soporte.web.app/responsiva.html?id=RESP-ABC123') === 0 &&
    toastTxt().indexOf('Responsiva creada, enviada al número de WhatsApp.') !== -1;
  CLOUD_ENABLED = false;
  console.log('263C) crea con el nombre del tecnico y abre wa.me al número configurado:', c263);
  // 263D: la lista suscrita muestra pendientes y llenadas: la llenada
  // trae los 6 datos y los 3 botones; la pendiente trae Copiar enlace.
  // El usuario normal suscribe solo con su uid.
  var cb263 = null; var uid263 = null;
  global.Cloud.subscribeResponsivas = function (cb, uid) { cb263 = cb; uid263 = uid; return function () {}; };
  CLOUD_ENABLED = true;
  showVista('resp');
  var d263sub = typeof cb263 === 'function' && uid263 === 'u1';
  var r263pend = { id: 'R1', creadoPor: 'u1', creadoPorNombre: 'Test User', creadoEn: Date.now() - 60000, estado: 'pendiente', datos: null };
  var r263llen = { id: 'R2', creadoPor: 'u1', creadoPorNombre: 'Test User', creadoEn: Date.now(), estado: 'llenada', llenadoEn: Date.now(),
    datos: { nombre: 'Juan Pérez López', colaborador: '98765', sucursal: 'Polanco', puesto: 'Técnico', jefe: 'María García', area: 'Sistemas' } };
  cb263([r263pend, r263llen]);
  var list263 = document.getElementById('respList').innerHTML;
  var d263lista = list263.indexOf('Pendiente') !== -1 && list263.indexOf('Llenada') !== -1 &&
    list263.indexOf('Juan Pérez López') !== -1 && list263.indexOf('Número de colaborador: 98765') !== -1 &&
    list263.indexOf('Sucursal: Polanco') !== -1 && list263.indexOf('Puesto: Técnico') !== -1 &&
    list263.indexOf('Jefe Directo: María García') !== -1 && list263.indexOf('Área: Sistemas') !== -1 &&
    list263.indexOf('data-resp-copy="R1"') !== -1 && list263.indexOf('data-resp-wa="R2"') !== -1 &&
    list263.indexOf('data-resp-mail="R2"') !== -1 && list263.indexOf('data-resp-xlsx="R2"') !== -1 &&
    list263.indexOf('Copiar enlace') !== -1 && list263.indexOf('Compartir por WhatsApp') !== -1 &&
    list263.indexOf('Enviar por correo') !== -1 && list263.indexOf('Guardar en Excel') !== -1 &&
    list263.indexOf('data-resp-xlsx') < list263.indexOf('data-resp-copy');
  console.log('263D) suscribe con uid propio:', d263sub, '| lista con pendiente y llenada:', d263lista);
  // 263E: el dispatch delegado de la lista: copiar el enlace de una
  // pendiente, compartir por WhatsApp y por correo una llenada, y
  // guardar su Excel (.xlsx real con los 6 datos); al llegar el
  // llenado, la tarjeta se actualiza sola.
  function clickResp263(attr, id) {
    var t = { classList: { contains() { return false; } },
      closest(sel) { return sel === '[' + attr + ']' ? { getAttribute(a) { return id; } } : null; },
      hasAttribute(a) { return a === attr; },
      getAttribute(a) { return id; } };
    els['respList']._h.click[0]({ target: t });
  }
  opened259.length = 0;
  clickResp263('data-resp-copy', 'R1');
  var url263copy = opened259.length === 1 ? opened259[0] : '';
  var e263copy = opened259.length === 1 && url263copy.indexOf('https://wa.me/?text=') === 0 &&
    decodeURIComponent(url263copy.split('text=')[1]).indexOf('https://checklist-soporte.web.app/responsiva.html?id=R1') !== -1;
  opened259.length = 0;
  clickResp263('data-resp-wa', 'R2');
  var wa263 = opened259.length === 1 && opened259[0].indexOf('https://wa.me/?text=') === 0 ? decodeURIComponent(opened259[0].split('text=')[1]) : '';
  var e263wa = opened259.length === 1 && wa263.indexOf('Responsiva — Checklist de Soporte') !== -1 &&
    wa263.indexOf('Nombre Completo: Juan Pérez López') !== -1 && wa263.indexOf('Número de colaborador: 98765') !== -1 &&
    wa263.indexOf('Sucursal: Polanco') !== -1 && wa263.indexOf('Puesto: Técnico') !== -1 &&
    wa263.indexOf('Jefe Directo: María García') !== -1 && wa263.indexOf('Área: Sistemas') !== -1;
  global.location.href = '';
  clickResp263('data-resp-mail', 'R2');
  var mail263 = global.location.href;
  var e263mail = mail263.indexOf('mailto:?subject=Responsiva%3A%20Juan%20P%C3%A9rez%20L%C3%B3pez') === 0 &&
    decodeURIComponent(mail263.split('&body=')[1]).indexOf('Nombre Completo: Juan Pérez López') !== -1 &&
    decodeURIComponent(mail263.split('&body=')[1]).indexOf('Área: Sistemas') !== -1;
  global.location.href = '';
  var blob263 = respXlsxBlob(r263llen);
  var txt263xlsx = Buffer.from(await blob263.arrayBuffer()).toString('utf8');
  var e263blob = txt263xlsx.indexOf('Juan Pérez López') !== -1 && txt263xlsx.indexOf('98765') !== -1 &&
    txt263xlsx.indexOf('Polanco') !== -1 && txt263xlsx.indexOf('Técnico') !== -1 &&
    txt263xlsx.indexOf('María García') !== -1 && txt263xlsx.indexOf('Sistemas') !== -1 &&
    txt263xlsx.indexOf('Nombre Completo') !== -1 && txt263xlsx.indexOf('Número de colaborador') !== -1;
  clickResp263('data-resp-xlsx', 'R2');
  await sleep(50);
  var e263xlsx = e263blob && toastTxt().indexOf('Excel descargado: responsiva-juan-p-rez-l-pez.xlsx') !== -1;
  var r263pendLlen = { id: 'R1', creadoPor: 'u1', creadoPorNombre: 'Test User', creadoEn: Date.now() - 60000, estado: 'llenada', llenadoEn: Date.now(),
    datos: { nombre: 'Ana Ruiz', colaborador: '11111', sucursal: 'Roma Norte', puesto: 'Analista', jefe: 'Luis Torres', area: 'Ventas' } };
  cb263([r263pendLlen, r263llen]);
  var list263b = document.getElementById('respList').innerHTML;
  var e263vivo = list263b.indexOf('data-resp-copy="R1"') === -1 && list263b.indexOf('Ana Ruiz') !== -1 &&
    list263b.indexOf('data-resp-wa="R1"') !== -1 && list263b.indexOf('data-resp-xlsx="R1"') !== -1;
  console.log('263E) copiar enlace de pendiente:', e263copy, '| WhatsApp de llenada:', e263wa, '| correo de llenada:', e263mail, '| Excel .xlsx con los 6 datos:', e263xlsx, '| al llenarse se actualiza sola:', e263vivo);
  // 263F: el formulario directo del técnico (2.5.11/2.5.12) sigue
  // intacto: Enviar por WhatsApp con número y Guardar y cerrar.
  document.getElementById('fResp-nombre').value = 'Juan Pérez López';
  document.getElementById('fResp-colaborador').value = '98765';
  document.getElementById('fResp-sucursal').value = 'Polanco';
  document.getElementById('fResp-puesto').value = 'Técnico';
  document.getElementById('fResp-jefe').value = 'María García';
  document.getElementById('fResp-area').value = 'Sistemas';
  document.getElementById('fResp-wa').value = '5512345678';
  opened259.length = 0;
  document.getElementById('btnRespEnviar')._h.click[0]();
  var wa263f = opened259.length === 1 && opened259[0].indexOf('https://wa.me/525512345678?text=') === 0 ? decodeURIComponent(opened259[0].split('text=')[1]) : '';
  var f263enviar = opened259.length === 1 && wa263f.indexOf('Responsiva — Checklist de Soporte') !== -1 && wa263f.indexOf('Nombre Completo: Juan Pérez López') !== -1;
  document.getElementById('fResp-nombre').value = 'Juan Pérez López';
  document.getElementById('fResp-colaborador').value = '98765';
  document.getElementById('fResp-sucursal').value = 'Polanco';
  document.getElementById('fResp-puesto').value = 'Técnico';
  document.getElementById('fResp-jefe').value = 'María García';
  document.getElementById('fResp-area').value = 'Sistemas';
  document.getElementById('btnRespGuardar')._h.click[0]();
  var borr263f = null;
  try { borr263f = JSON.parse(global.localStorage.getItem('checklist-soporte-resp-borrador-v1') || 'null'); } catch (e) { borr263f = null; }
  var f263guardar = !!borr263f && borr263f['fResp-nombre'] === 'Juan Pérez López' && toastTxt().indexOf('Responsiva guardada') !== -1;
  CLOUD_ENABLED = false;
  console.log('263F) formulario directo: Enviar por WhatsApp sigue igual:', f263enviar, '| Guardar y cerrar sigue igual:', f263guardar);


  // 264: serie nueva — texto de invitación a llenar la responsiva,
  // botón Archivar y «Ver responsivas anteriores».
  // 264A: el texto exacto está en la vista (junto al botón de enviar
  // en blanco), en el código (mensaje de WhatsApp y render) y en
  // responsiva.html (encabezado, servida en local por HTTP); el
  // toggle y la sección de archivadas existen en el HTML; firebase.js
  // trae archivarResponsiva y la app la expone.
  var fb264 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var respHtml264 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/hosting/public/responsiva.html', 'utf8');
  var a264html = html.indexOf('Por favor llena tus datos para crear tu responsiva') !== -1 &&
    html.indexOf('id="btnRespVerAnt"') !== -1 && html.indexOf('Ver responsivas anteriores') !== -1 &&
    html.indexOf('id="respArchBox"') !== -1 && html.indexOf('id="respArchList"') !== -1 &&
    html.indexOf('Responsivas archivadas') !== -1 &&
    html.includes('Versión 2.5.49') && !html.includes('2.5.48');
  var a264src = SRC.indexOf('function respCardHtml') !== -1 && SRC.indexOf('function respArchivar') !== -1 &&
    SRC.indexOf('function respListClick') !== -1 && SRC.indexOf('respMostrarArchivadas') !== -1 &&
    SRC.indexOf('data-resp-archivar') !== -1 && SRC.indexOf('data-resp-restaurar') !== -1 &&
    SRC.indexOf('No hay responsivas archivadas') !== -1 &&
    SRC.indexOf('¿Archivar esta responsiva? Podrás verla en Responsivas anteriores.') !== -1 &&
    SRC.indexOf('Por favor llena tus datos para crear tu responsiva: ') !== -1;
  var a264fb = fb264.indexOf('async function archivarResponsiva') !== -1 &&
    fb264.indexOf('archivado: true') !== -1 && fb264.indexOf('archivadoEn: Date.now()') !== -1 &&
    fb264.indexOf('archivado: false') !== -1 && fb264.indexOf('archivarResponsiva,') !== -1;
  var a264respFile = respHtml264.indexOf('Por favor llena tus datos para crear tu responsiva') !== -1 &&
    respHtml264.indexOf('Llena tus datos para la responsiva del equipo.') === -1;
  var http264 = require('http');
  var srv264 = http264.createServer(function (req, res) { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(respHtml264); });
  await new Promise(function (res2) { srv264.listen(0, '127.0.0.1', res2); });
  var port264 = srv264.address().port;
  var body264 = await new Promise(function (res2, rej) {
    http264.get({ host: '127.0.0.1', port: port264, path: '/responsiva.html' }, function (r) {
      var b = '';
      r.on('data', function (c) { b += c; });
      r.on('end', function () { res2({ status: r.statusCode, body: b }); });
    }).on('error', rej);
  });
  srv264.close();
  var a264served = body264.status === 200 && body264.body.indexOf('Por favor llena tus datos para crear tu responsiva') !== -1;
  console.log('264A) texto en vista + toggle y archivadas en HTML:', a264html, '| funciones y botones en la app:', a264src, '| archivarResponsiva en firebase.js:', a264fb, '| texto en responsiva.html:', a264respFile, '| servida en local (HTTP 200 con el texto):', a264served);
  // 264B: el mensaje de WhatsApp del enlace en blanco lleva el texto
  // de invitación ANTES del enlace. Sin número en el campo, cae al
  // chooser wa.me/?text= con el toast que lo dice (2.5.49).
  doLogin('usuario');
  var cloud264b = [];
  global.Cloud.crearResponsiva = async function (nombre) { cloud264b.push(nombre); return 'RESP-ABC264'; };
  CLOUD_ENABLED = true;
  opened259.length = 0;
  document.getElementById('fResp-wa').value = '';
  var ok264b = await respEnviarEnBlanco();
  var url264b = opened259.length === 1 ? opened259[0] : '';
  var txt264b = url264b.indexOf('https://wa.me/?text=') === 0 ? decodeURIComponent(url264b.split('text=')[1]) : '';
  var b264 = ok264b === true && cloud264b.length === 1 && opened259.length === 1 &&
    txt264b.indexOf('Por favor llena tus datos para crear tu responsiva: https://checklist-soporte.web.app/responsiva.html?id=RESP-ABC264') === 0 &&
    txt264b.indexOf('Hola, llena tu responsiva') === -1 &&
    toastTxt().indexOf('No hay número de WhatsApp configurado, elige el contacto.') !== -1;
  CLOUD_ENABLED = false;
  console.log('264B) WhatsApp en blanco sin número: chooser con el texto de invitación:', b264);
  // 264C: la lista principal muestra solo las activas (con Archivar);
  // la archivada no está ahí; el toggle muestra la sección con la
  // archivada (datos, estado, fecha de archivado y Restaurar).
  var cb264 = null;
  global.Cloud.subscribeResponsivas = function (cb, uid) { cb264 = cb; return function () {}; };
  global.Cloud.archivarResponsiva = async function (id, arch) { (global.__arch264 = global.__arch264 || []).push([id, arch]); return true; };
  global.__arch264 = [];
  cloudRespUnsub = null;
  CLOUD_ENABLED = true;
  showVista('resp');
  var r264pend = { id: 'R1', creadoPor: 'u1', creadoPorNombre: 'Test User', creadoEn: Date.now() - 60000, estado: 'pendiente', datos: null };
  var r264llen = { id: 'R2', creadoPor: 'u1', creadoPorNombre: 'Test User', creadoEn: Date.now(), estado: 'llenada', llenadoEn: Date.now(),
    datos: { nombre: 'Juan Pérez López', colaborador: '98765', sucursal: 'Polanco', puesto: 'Técnico', jefe: 'María García', area: 'Sistemas' } };
  var r264arch = { id: 'R3', creadoPor: 'u1', creadoPorNombre: 'Test User', creadoEn: Date.now() - 120000, estado: 'llenada', llenadoEn: Date.now() - 120000,
    archivado: true, archivadoEn: Date.now() - 10000,
    datos: { nombre: 'Ana Ruiz', colaborador: '11111', sucursal: 'Roma Norte', puesto: 'Analista', jefe: 'Luis Torres', area: 'Ventas' } };
  cb264([r264pend, r264llen, r264arch]);
  var list264 = document.getElementById('respList').innerHTML;
  var c264main = list264.indexOf('data-resp-archivar="R1"') !== -1 && list264.indexOf('data-resp-archivar="R2"') !== -1 &&
    list264.indexOf('R3') === -1 && list264.indexOf('Ana Ruiz') === -1 &&
    list264.indexOf('Juan Pérez López') !== -1 && list264.indexOf('Pendiente') !== -1 &&
    document.getElementById('respArchBox').hidden === true && document.getElementById('respArchList').innerHTML === '';
  document.getElementById('btnRespVerAnt')._h.click[0]();
  var arch264 = document.getElementById('respArchList').innerHTML;
  var c264arch = document.getElementById('respArchBox').hidden === false &&
    arch264.indexOf('Ana Ruiz') !== -1 && arch264.indexOf('Llenada') !== -1 && arch264.indexOf('Archivada') !== -1 &&
    arch264.indexOf('Número de colaborador: 11111') !== -1 && arch264.indexOf('data-resp-restaurar="R3"') !== -1 &&
    arch264.indexOf('data-resp-wa="R3"') !== -1 && arch264.indexOf('data-resp-xlsx="R3"') !== -1 &&
    document.getElementById('respList').innerHTML.indexOf('R3') === -1;
  console.log('264C) lista principal solo activas con Archivar:', c264main, '| toggle muestra archivada con datos y Restaurar:', c264arch);
  // 264D: Archivar pide confirmación: si dice que no, no archiva; si
  // dice que sí, llama a Cloud y al llegar por suscripción la tarjeta
  // sale de la principal y entra en archivadas.
  function clickResp264(attr, id, listId) {
    var t = { classList: { contains() { return false; } },
      closest(sel) { return sel === '[' + attr + ']' ? { getAttribute(a) { return id; } } : null; },
      hasAttribute(a) { return a === attr; },
      getAttribute(a) { return id; } };
    els[listId || 'respList']._h.click[0]({ target: t });
  }
  global.__arch264 = [];
  clickResp264('data-resp-archivar', 'R2');
  await sleep(10);
  var msg264d = document.getElementById('confirmMsg').textContent || '';
  var d264preg = msg264d.indexOf('¿Archivar esta responsiva? Podrás verla en Responsivas anteriores.') !== -1;
  answerConfirm(false);
  await sleep(10);
  var d264no = global.__arch264.length === 0;
  clickResp264('data-resp-archivar', 'R2');
  await sleep(10);
  answerConfirm(true);
  await sleep(50);
  var d264si = global.__arch264.length === 1 && global.__arch264[0][0] === 'R2' && global.__arch264[0][1] === true &&
    toastTxt().indexOf('Responsiva archivada.') !== -1;
  var r264llenArch = Object.assign({}, r264llen, { archivado: true, archivadoEn: Date.now() });
  cb264([r264pend, r264llenArch, r264arch]);
  var list264d = document.getElementById('respList').innerHTML;
  var arch264d = document.getElementById('respArchList').innerHTML;
  var d264mueve = list264d.indexOf('R2') === -1 && list264d.indexOf('Juan Pérez López') === -1 &&
    list264d.indexOf('data-resp-archivar="R1"') !== -1 &&
    arch264d.indexOf('Juan Pérez López') !== -1 && arch264d.indexOf('data-resp-restaurar="R2"') !== -1 &&
    arch264d.indexOf('Archivada') !== -1;
  console.log('264D) confirmación pedida:', d264preg, '| No no archiva:', d264no, '| Sí archiva y avisa:', d264si, '| sale de principal y entra en archivadas:', d264mueve);
  // 264E: Restaurar desde archivadas vuelve la tarjeta a la lista
  // principal (sin confirmación) y sale de archivadas.
  global.__arch264 = [];
  clickResp264('data-resp-restaurar', 'R2', 'respArchList');
  await sleep(50);
  var e264llama = global.__arch264.length === 1 && global.__arch264[0][0] === 'R2' && global.__arch264[0][1] === false &&
    toastTxt().indexOf('Responsiva restaurada.') !== -1;
  cb264([r264pend, r264llen, r264arch]);
  var list264e = document.getElementById('respList').innerHTML;
  var arch264e = document.getElementById('respArchList').innerHTML;
  var e264vuelve = list264e.indexOf('Juan Pérez López') !== -1 && list264e.indexOf('data-resp-archivar="R2"') !== -1 &&
    arch264e.indexOf('Juan Pérez López') === -1 && arch264e.indexOf('Ana Ruiz') !== -1;
  console.log('264E) restaurar llama con false y avisa:', e264llama, '| vuelve a principal y sale de archivadas:', e264vuelve);
  // 264F: el toggle oculta la sección; sin archivadas muestra el
  // mensaje vacío; con la lista vacía la principal también avisa.
  document.getElementById('btnRespVerAnt')._h.click[0]();
  var f264off = document.getElementById('respArchBox').hidden === true && document.getElementById('respArchList').innerHTML === '';
  cb264([r264pend, r264llen]);
  document.getElementById('btnRespVerAnt')._h.click[0]();
  var f264vacio = document.getElementById('respArchBox').hidden === false &&
    document.getElementById('respArchList').innerHTML.indexOf('No hay responsivas archivadas') !== -1;
  cb264([]);
  var f264nada = document.getElementById('respList').innerHTML.indexOf('Aún no hay responsivas enviadas.') !== -1 &&
    document.getElementById('respArchList').innerHTML.indexOf('No hay responsivas archivadas') !== -1;
  console.log('264F) toggle oculta la sección:', f264off, '| sin archivadas el mensaje vacío:', f264vacio, '| lista vacía: principal y archivadas avisan:', f264nada);
  // 264G: sin nube archivar avisa y no llama; el formulario directo
  // del técnico y la suscripción siguen intactos.
  CLOUD_ENABLED = false;
  global.__arch264 = [];
  var g264sin = await respArchivar('R1', true);
  var g264avisa = g264sin === false && global.__arch264.length === 0 && toastTxt().indexOf('Archivar necesita conexión a la nube.') !== -1;
  document.getElementById('fResp-nombre').value = 'Juan Pérez López';
  document.getElementById('fResp-colaborador').value = '98765';
  document.getElementById('fResp-sucursal').value = 'Polanco';
  document.getElementById('fResp-puesto').value = 'Técnico';
  document.getElementById('fResp-jefe').value = 'María García';
  document.getElementById('fResp-area').value = 'Sistemas';
  document.getElementById('fResp-wa').value = '5512345678';
  opened259.length = 0;
  document.getElementById('btnRespEnviar')._h.click[0]();
  var wa264g = opened259.length === 1 && opened259[0].indexOf('https://wa.me/525512345678?text=') === 0 ? decodeURIComponent(opened259[0].split('text=')[1]) : '';
  var g264directo = opened259.length === 1 && wa264g.indexOf('Responsiva — Checklist de Soporte') !== -1 && wa264g.indexOf('Nombre Completo: Juan Pérez López') !== -1;
  var g264fb = fb264.indexOf('async function crearResponsiva') !== -1 && fb264.indexOf('function subscribeResponsivas') !== -1;
  CLOUD_ENABLED = false;
  console.log('264G) sin nube archivar avisa y no llama:', g264avisa, '| formulario directo sigue igual:', g264directo, '| crear + subscribe intactos:', g264fb);


  // 265: serie nueva — «Enviar formulario en blanco» al número de
  // WhatsApp del campo #fResp-wa (2.5.49): con número válido abre
  // wa.me/<número>?text= con la invitación y el enlace; sin número o
  // inválido cae al chooser wa.me/?text= con el toast que lo dice.
  // 265A: versión 2.5.49 en los 2 sitios, mailto 271, el bundle de
  // Firebase NO cambia (mismo md5 f9c4918d… que en 2.5.48) y el código
  // trae la lógica nueva.
  var crypto265 = require('crypto');
  var bundle265 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js');
  var md5bundle265 = crypto265.createHash('md5').update(bundle265).digest('hex');
  var fb265 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var a265ver = html.includes('Versión 2.5.49') && html.includes('Versión: 2.5.49') && !html.includes('2.5.48');
  var a265bundle = md5bundle265 === '529aad898d1a86b5180220da1d2f4a7c';
  var a265src = SRC.indexOf('No hay número de WhatsApp configurado, elige el contacto.') !== -1 &&
    SRC.indexOf("window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(texto), '_blank');") !== -1 &&
    SRC.indexOf('Responsiva creada, enviada al número de WhatsApp.') !== -1 &&
    fb265.indexOf('async function crearResponsiva') !== -1 && fb265.indexOf('function subscribeResponsivas') !== -1;
  console.log('265A) versión 2.5.49:', a265ver, '| bundle 2.5.49 (c3f07760…):', a265bundle, '| lógica nueva en la app:', a265src);
  // 265B: número ya con 52 en el campo: se respeta y abre
  // wa.me/525512345678?text= con la invitación y el enlace.
  doLogin('usuario');
  var cloud265b = [];
  global.Cloud.crearResponsiva = async function (nombre) { cloud265b.push(nombre); return 'RESP-ABC265'; };
  CLOUD_ENABLED = true;
  opened259.length = 0;
  document.getElementById('fResp-wa').value = '525512345678';
  var ok265b = await respEnviarEnBlanco();
  var url265b = opened259.length === 1 ? opened259[0] : '';
  var txt265b = url265b.indexOf('https://wa.me/525512345678?text=') === 0 ? decodeURIComponent(url265b.split('text=')[1]) : '';
  var b265 = ok265b === true && cloud265b.length === 1 && opened259.length === 1 &&
    url265b.indexOf('https://wa.me/525512345678?text=') === 0 &&
    txt265b.indexOf('Por favor llena tus datos para crear tu responsiva: https://checklist-soporte.web.app/responsiva.html?id=RESP-ABC265') === 0 &&
    toastTxt().indexOf('Responsiva creada, enviada al número de WhatsApp.') !== -1;
  CLOUD_ENABLED = false;
  console.log('265B) número con 52: abre wa.me/525512345678 con invitación y enlace:', b265);
  // 265C: número inválido (menos de 10 dígitos) en el campo: cae al
  // chooser con el toast.
  CLOUD_ENABLED = true;
  opened259.length = 0;
  document.getElementById('fResp-wa').value = '551234';
  var ok265c = await respEnviarEnBlanco();
  var url265c = opened259.length === 1 ? opened259[0] : '';
  var txt265c = url265c.indexOf('https://wa.me/?text=') === 0 ? decodeURIComponent(url265c.split('text=')[1]) : '';
  var c265 = ok265c === true && opened259.length === 1 && url265c.indexOf('https://wa.me/?text=') === 0 &&
    txt265c.indexOf('Por favor llena tus datos para crear tu responsiva: https://checklist-soporte.web.app/responsiva.html?id=RESP-ABC265') === 0 &&
    toastTxt().indexOf('No hay número de WhatsApp configurado, elige el contacto.') !== -1;
  CLOUD_ENABLED = false;
  console.log('265C) número inválido: chooser con el toast:', c265);
  // 265D: número con espacios y guiones: se normaliza a 10 dígitos y
  // abre wa.me/525512345678.
  CLOUD_ENABLED = true;
  opened259.length = 0;
  document.getElementById('fResp-wa').value = '55 1234-5678';
  var ok265d = await respEnviarEnBlanco();
  var url265d = opened259.length === 1 ? opened259[0] : '';
  var txt265d = url265d.indexOf('https://wa.me/525512345678?text=') === 0 ? decodeURIComponent(url265d.split('text=')[1]) : '';
  var d265 = ok265d === true && opened259.length === 1 && url265d.indexOf('https://wa.me/525512345678?text=') === 0 &&
    txt265d.indexOf('https://checklist-soporte.web.app/responsiva.html?id=RESP-ABC265') !== -1 &&
    toastTxt().indexOf('Responsiva creada, enviada al número de WhatsApp.') !== -1;
  CLOUD_ENABLED = false;
  console.log('265D) número con espacios y guiones: se normaliza y abre wa.me/525512345678:', d265);
  // 265E: el envío directo del técnico sigue usando el número del
  // campo como antes (wa.me/525512345678 con los 6 datos).
  document.getElementById('fResp-nombre').value = 'Juan Pérez López';
  document.getElementById('fResp-colaborador').value = '98765';
  document.getElementById('fResp-sucursal').value = 'Polanco';
  document.getElementById('fResp-puesto').value = 'Técnico';
  document.getElementById('fResp-jefe').value = 'María García';
  document.getElementById('fResp-area').value = 'Sistemas';
  document.getElementById('fResp-wa').value = '5512345678';
  opened259.length = 0;
  document.getElementById('btnRespEnviar')._h.click[0]();
  var wa265e = opened259.length === 1 && opened259[0].indexOf('https://wa.me/525512345678?text=') === 0 ? decodeURIComponent(opened259[0].split('text=')[1]) : '';
  var e265 = opened259.length === 1 && wa265e.indexOf('Responsiva — Checklist de Soporte') !== -1 && wa265e.indexOf('Nombre Completo: Juan Pérez López') !== -1;
  console.log('265E) envío directo sigue igual (al número configurado):', e265);


  // 266: serie nueva — Acuse Sistemas y Carta Responsiva FO-SI-10
  // (2.5.49): dos formularios con PDF que reproducen los formatos
  // originales; folio de carta de 5 dígitos asignado al guardar.
  async function pdfStrOf266(blob) { return Buffer.from(await blob.arrayBuffer()).toString('latin1'); }
  function fakeListTarget266(attr, id) {
    return { closest: function (sel) { return sel === '[' + attr + ']' ? { getAttribute: function () { return id; } } : null; } };
  }
  CLOUD_ENABLED = false;
  // 266A: versión 2.5.49 en los 2 sitios, mailto 271, bundle 2.5.48 (sin cambio)
  // (md5 644f4ddd…), firebase.js con las 11 funciones nuevas y reglas
  // con acuses/cartas/foliosCarta.
  var crypto266 = require('crypto');
  var bundle266 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js');
  var md5bundle266 = crypto266.createHash('md5').update(bundle266).digest('hex');
  var fb266 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var rules266 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var a266ver = html.includes('Versión 2.5.49') && html.includes('Versión: 2.5.49') && !html.includes('2.5.48');
  var a266bundle = md5bundle266 === '529aad898d1a86b5180220da1d2f4a7c';
  var a266fb = ['asignarFolioCarta', 'crearAcuse', 'subscribeAcuses', 'upsertAcuse', 'deleteAcuse', 'getAcuse', 'crearCarta', 'subscribeCartas', 'upsertCarta', 'deleteCarta', 'getCarta', 'foliosCarta'].every(function (f) { return fb266.includes(f); });
  var a266rules = rules266.includes('match /acuses/{id}') && rules266.includes('match /cartas/{id}') && rules266.includes('match /config/foliosCarta') && rules266.includes('request.resource.data.creadoPor == request.auth.uid');
  console.log('266A) versión 2.5.49:', a266ver, '| bundle 2.5.49 (c3f07760…):', a266bundle, '| firebase.js con acuses/cartas/folio:', a266fb, '| reglas acuses/cartas/foliosCarta:', a266rules);
  // 266B: el Acuse empieza VACÍO (los datos del ejemplo no se
  // prellenan) y la fecha es la de hoy; la vista Carta existe.
  // (2.5.49: al abrir la Carta el folio YA viene asignado, 5 dígitos,
  // «Se asigna al abrir»; ya no viene vacío como en 2.5.48).
  doLogin('usuario');
  showVista('acuse');
  var b266 = document.getElementById('viewAcuse').hidden === false && document.getElementById('viewCarta').hidden === true &&
    document.getElementById('fAc-para').value === '' && document.getElementById('fAc-de').value === '' && document.getElementById('fAc-anexo').value === '' &&
    document.getElementById('fAc-fecha').value === hoyISO();
  showVista('carta');
  var b266c = document.getElementById('viewCarta').hidden === false && document.getElementById('fCa-nombre').value === '' &&
    document.getElementById('fCa-ip').value === '' && /^\d{5}$/.test(document.getElementById('fCa-folio').value) &&
    html.includes('placeholder="Se asigna al abrir"');
  console.log('266B) acuse vacío por defecto y fecha de hoy:', b266, '| carta vacía, Ip vacía y folio ya asignado al abrir:', b266c);
  // 266C: fecha larga del formato: "1 de Septiembre de 2026" (2.5.49: "día de Mes de año").
  var c266 = fmtFechaLarga('2026-09-01') === '1 de Septiembre de 2026' && fmtFechaLarga('2026-01-05') === '5 de Enero de 2026' &&
    fmtFechaLarga('2026-12-31') === '31 de Diciembre de 2026' && fmtFechaLarga('2026-10-30') === '30 de Octubre de 2026' && fmtFechaLarga('') === '-' && fmtFechaLarga('2026-13-01') === '-';
  console.log('266C) fmtFechaLarga: 1 de Septiembre de 2026 y casos borde:', c266);
  // 266D: PDF del acuse (1 página carta) con fecha larga, PARA/DE/ANEXO
  // con los valores y bloque RECIBE con Nombre/Fecha/Firma.
  var a266d = { id: 'ac1', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', para: 'Beatriz Garduño Dominguez RH - Revolución', de: 'SISTEMAS', anexo: 'Documentacion' } };
  var pdf266d = await pdfStrOf266(buildPdfAcuse(a266d));
  var d266 = (pdf266d.match(/\/Type \/Page[^s]/g) || []).length === 1 && pdf266d.indexOf('/MediaBox [0 0 612 792]') !== -1 &&
    pdf266d.indexOf('1 de Septiembre de 2026') !== -1 && pdf266d.indexOf('PARA:') !== -1 && pdf266d.indexOf('Beatriz Gardu') !== -1 &&
    pdf266d.indexOf('DE:') !== -1 && pdf266d.indexOf('SISTEMAS') !== -1 && pdf266d.indexOf('ANEXO:') !== -1 &&
    pdf266d.indexOf('Documentacion') !== -1 && pdf266d.indexOf('RECIBE:') !== -1 && pdf266d.indexOf('Nombre:') !== -1 &&
    pdf266d.indexOf('Firma:') !== -1 && pdf266d.indexOf('FOLIO:') === -1;
  console.log('266D) PDF acuse: 1 página carta, fecha larga, PARA/DE/ANEXO y RECIBE:', d266);
  // 266E: validación del acuse: sin Para/De no guarda y marca en rojo;
  // con datos guarda en local y aparece en la lista.
  CLOUD_ENABLED = false;
  showVista('acuse');
  document.getElementById('fAc-fecha').value = '2026-09-01';
  document.getElementById('fAc-para').value = '';
  document.getElementById('fAc-de').value = '';
  var ok266e1 = await acuseGuardar();
  var e266val = ok266e1 === false && toastTxt().indexOf('Faltan datos obligatorios') !== -1 && document.getElementById('fAc-para').classList.contains('campo-falta');
  document.getElementById('fAc-para').value = 'Beatriz Garduño Dominguez RH - Revolución';
  document.getElementById('fAc-de').value = 'SISTEMAS';
  document.getElementById('fAc-anexo').value = 'Documentacion';
  var n271eBefore = acuses.length;
  var ok266e2 = await acuseGuardar();
  var saved266e = acuses[acuses.length - 1];
  var e266save = ok266e2 === true && acuses.length === n271eBefore + 1 && saved266e.datos.para === 'Beatriz Garduño Dominguez RH - Revolución' &&
    saved266e.datos.de === 'SISTEMAS' && document.getElementById('acuseList').innerHTML.indexOf('Beatriz Gardu') !== -1 &&
    toastTxt().indexOf('Acuse guardado') !== -1;
  console.log('266E) validación: sin Para/De no guarda y marca en rojo:', e266val, '| con datos guarda en local y en lista:', e266save);
  // 266F: carta con nube mockeada: crearCarta asigna el folio 00042
  // (5 dígitos, como lo haría la transacción asignarFolioCarta en
  // config/foliosCarta) y el folio queda visible en el formulario.
  CLOUD_ENABLED = true;
  doLogin('usuario');
  showVista('carta');
  document.getElementById('fCa-fecha').value = '2026-09-01';
  document.getElementById('fCa-nombre').value = 'Juan Pérez López';
  document.getElementById('fCa-colaborador').value = '12345';
  document.getElementById('fCa-sucursal').value = 'Polanco';
  document.getElementById('fCa-puesto').value = 'Técnico';
  document.getElementById('fCa-jefe').value = 'María García';
  document.getElementById('fCa-ip').value = '192.168.1.50';
  document.getElementById('fCa-observaciones').value = 'Sin observaciones';
  cartaEqFilas = [{ modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' }];
  cartaEqRender();
  var crear266f = [];
  global.Cloud.crearCarta = async function (datos, nombre) { crear266f.push([datos, nombre]); return { id: 'CARTA-266F', folio: '00042' }; };
  var ok266f = await cartaGuardar();
  var saved266f = cartas.find(function (x) { return x.id === 'CARTA-266F'; });
  var f266 = ok266f === true && crear266f.length === 1 && crear266f[0][0].nombre === 'Juan Pérez López' && crear266f[0][0].equipos.length === 1 &&
    crear266f[0][1] === 'Test User' && !!saved266f && saved266f.folio === '00042' && /^\d{5}$/.test(saved266f.folio) &&
    document.getElementById('fCa-folio').value === '00042' && toastTxt().indexOf('folio 00042') !== -1 &&
    fb266.indexOf("doc(db, 'config', 'foliosCarta')") !== -1 && fb266.indexOf("String(n).padStart(5, '0')") !== -1 &&
    fb266.indexOf('runTransaction') !== -1;
  CLOUD_ENABLED = false;
  console.log('266F) carta: folio 00042 (5 dígitos) vía crearCarta y visible en el formulario:', f266);
  // 266G: filas de equipo: empieza con 1, agregar → 2, quitar → 1
  // (queda la segunda); sin equipo con modelo o serie no guarda.
  cartaLimpiarForm();
  var g266a = cartaEqFilas.length === 1;
  cartaEqAddRow();
  var g266b = cartaEqFilas.length === 2;
  cartaEqFilas[0] = { modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' };
  cartaEqFilas[1] = { modelo: 'OptiPlex 7010', marca: 'Dell', serie: 'DEF456', concepto: 'CPU' };
  cartaEqRemoveRow(0);
  var g266c = cartaEqFilas.length === 1 && cartaEqFilas[0].serie === 'DEF456';
  cartaEqFilas = [{ modelo: '', marca: '', serie: '', concepto: '' }];
  document.getElementById('fCa-nombre').value = 'Juan Pérez López';
  CLOUD_ENABLED = false;
  var ok266g = await cartaGuardar();
  var g266d = ok266g === false && toastTxt().indexOf('Faltan datos obligatorios') !== -1;
  console.log('266G) filas: 1 → agregar 2 → quitar 1 (queda la segunda):', g266a && g266b && g266c, '| sin equipo con modelo/serie no guarda:', g266d);
  // 266H: PDF de la carta: 2 páginas carta, encabezado FO-SI-10,
  // campos, tabla de equipos, texto legal verbatim y 2 firmas.
  var c266h = { id: 'CARTA-266H', folio: '00042', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', nombre: 'Juan Pérez López', colaborador: '12345', sucursal: 'Polanco', puesto: 'Técnico', jefe: 'María García', ip: '192.168.1.50', observaciones: 'Sin observaciones', equipos: [{ modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' }, { modelo: 'OptiPlex 7010', marca: 'Dell', serie: 'DEF456', concepto: 'CPU' }] } };
  var pdf266h = await pdfStrOf266(buildPdfCarta(c266h));
  var rows266h = pdfTextRows(pdf266h);
  var txt266h = rows266h.map(function (r) { return r.t; }).join(' ');
  var h266 = (pdf266h.match(/\/Type \/Page[^s]/g) || []).length === 2 && pdf266h.indexOf('/MediaBox [0 0 612 792]') !== -1 &&
    pdf266h.indexOf('FO-SI-10') !== -1 && txt266h.indexOf('Versión: 3') !== -1 && pdf266h.indexOf('25-sep-23') !== -1 &&
    txt266h.indexOf('Página: 1 de 2') !== -1 && pdf266h.indexOf('Página: 2 de 2') !== -1 &&
    pdf266h.indexOf('Juan P') !== -1 && pdf266h.indexOf('Polanco') !== -1 && pdf266h.indexOf('192.168.1.50') !== -1 &&
    pdf266h.indexOf('Latitude 5420') !== -1 && pdf266h.indexOf('ABC123') !== -1 && pdf266h.indexOf('OptiPlex 7010') !== -1 &&
    pdf266h.indexOf('DEF456') !== -1 && pdf266h.indexOf('FOLIO: 00042') !== -1 &&
    txt266h.indexOf('RESPONSABILIDADES DEL USUARIO RESGUARDATARIO') !== -1 &&
    txt266h.indexOf('presta sus servicios laborales para LAPI S.A. DE C.V.') !== -1 &&
    txt266h.indexOf('escritos,electrónicos') !== -1 &&
    txt266h.indexOf('Ley Federal de Protección de Datos Personales') !== -1 &&
    CARTA_RESPONSABILIDADES.length === 8 &&
    (pdf266h.match(/NOMBRE Y FIRMA DEL USUARIO/g) || []).length === 2;
  console.log('266H) PDF carta: 2 páginas carta, FO-SI-10, campos, equipos, texto legal verbatim y 2 firmas:', h266);
  // 266I: visibilidad: el usuario suscribe solo lo propio (uid u1) y
  // el admin todo (null); la tarjeta ajena no trae Eliminar para el
  // usuario y sí para el admin.
  var sub266i = [];
  global.Cloud.subscribeAcuses = function (cb, uidOp) { sub266i.push(['acuses', uidOp]); return function () {}; };
  global.Cloud.subscribeCartas = function (cb, uidOp) { sub266i.push(['cartas', uidOp]); return function () {}; };
  CLOUD_ENABLED = true;
  cloudAcuseUnsub = null; cloudCartaUnsub = null;
  doLogin('usuario');
  acuseSuscribir(); cartaSuscribir();
  var i266u = sub266i.length === 2 && sub266i[0][1] === 'u1' && sub266i[1][1] === 'u1';
  cloudAcuseUnsub = null; cloudCartaUnsub = null;
  sub266i.length = 0;
  doLogin('admin');
  acuseSuscribir(); cartaSuscribir();
  var i266a = sub266i.length === 2 && sub266i[0][1] === null && sub266i[1][1] === null;
  doLogin('usuario');
  var cardU266 = acuseCardHtml({ id: 'ax', creadoEn: Date.now(), creadoPor: 'u2', creadoPorNombre: 'Otro', datos: { fecha: '2026-09-01', para: 'Alguien', de: 'SISTEMAS', anexo: '' } });
  doLogin('admin');
  var cardA266 = acuseCardHtml({ id: 'ax', creadoEn: Date.now(), creadoPor: 'u2', creadoPorNombre: 'Otro', datos: { fecha: '2026-09-01', para: 'Alguien', de: 'SISTEMAS', anexo: '' } });
  var i266del = cardU266.indexOf('data-acuse-del') === -1 && cardA266.indexOf('data-acuse-del') !== -1;
  CLOUD_ENABLED = false;
  console.log('266I) visibilidad: usuario suscribe solo lo propio (u1):', i266u, '| admin suscribe todo (null):', i266a, '| Eliminar ajeno solo admin:', i266del);
  // 266J: reabrir un acuse guardado carga sus datos en el formulario;
  // eliminar con confirmación lo borra.
  CLOUD_ENABLED = false;
  doLogin('usuario');
  var saved266j = acuses[acuses.length - 1];
  acuseLimpiarForm();
  acuseListClick({ target: fakeListTarget266('data-acuse-open', saved266j.id) });
  var j266open = document.getElementById('fAc-para').value === 'Beatriz Garduño Dominguez RH - Revolución' && document.getElementById('fAc-de').value === 'SISTEMAS' && acuseEditId === saved266j.id;
  var n271jBefore = acuses.length;
  acuseListClick({ target: fakeListTarget266('data-acuse-del', saved266j.id) });
  answerConfirm(true);
  await sleep(10);
  var j266del = acuses.length === n271jBefore - 1 && !acuseFind(saved266j.id) && toastTxt().indexOf('Acuse eliminado') !== -1;
  console.log('266J) reabrir: carga los datos en el formulario:', j266open, '| eliminar con confirmación borra el acuse:', j266del);
  // 266K: compartir PDF: la carta por correo abre mailto con el folio
  // y descarga el PDF; por WhatsApp (sin share nativo) descarga el PDF
  // y avisa; el acuse por WhatsApp descarga su PDF.
  CLOUD_ENABLED = false;
  cartaLimpiarForm();
  document.getElementById('fCa-nombre').value = 'Juan Pérez López';
  cartaEqFilas = [{ modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' }];
  var ok266k = await cartaGuardar();
  var c266k = cartas[cartas.length - 1];
  global.location.href = '';
  await cartaCompartirPdf(c266k, 'mail');
  var k266mail = ok266k === true && global.location.href.indexOf('mailto:?subject=') === 0 &&
    decodeURIComponent(global.location.href.split('subject=')[1].split('&')[0]).indexOf('Carta Responsiva folio ' + c266k.folio) !== -1;
  await cartaCompartirPdf(c266k, 'wa');
  var k266wa = toastTxt().indexOf('PDF descargado: carta-responsiva-' + c266k.folio + '.pdf') !== -1;
  var a266k = { id: 'ac-k', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', para: 'Beatriz Garduño Dominguez RH - Revolución', de: 'SISTEMAS', anexo: '' } };
  await acuseCompartirPdf(a266k, 'wa');
  var k266ac = toastTxt().indexOf('PDF descargado: acuse-sistemas-ac-k.pdf') !== -1;
  console.log('266K) compartir: carta por correo abre mailto con folio:', k266mail, '| carta por WhatsApp descarga el PDF:', k266wa, '| acuse por WhatsApp descarga su PDF:', k266ac);
  // 266L: modo local (2.5.49): el folio se asigna al abrir/limpiar,
  // no al guardar: la segunda carta guardada lleva el folio siguiente
  // al de la primera (consecutivos, sin repetir) y ambas quedan en
  // la lista local.
  var prev266l = cartas[cartas.length - 1].folio;
  cartaLimpiarForm();
  document.getElementById('fCa-nombre').value = 'Ana López';
  cartaEqFilas = [{ modelo: 'X1', marca: 'Lenovo', serie: 'ZZ9', concepto: 'Laptop' }];
  var ok266l = await cartaGuardar();
  var c266l = cartas[cartas.length - 1];
  var l266 = ok266l === true && c266l.folio === String(Number(prev266l) + 1).padStart(5, '0') &&
    document.getElementById('cartaList').innerHTML.indexOf('Folio ' + c266l.folio) !== -1 &&
    document.getElementById('cartaList').innerHTML.indexOf('Folio ' + prev266l) !== -1;
  console.log('266L) modo local: folios consecutivos sin repetir, ambas cartas en la lista:', l266);


  // 267: serie nueva — PDF del Acuse como el formato real (2.5.49):
  // logo Lapi, título "ACUSE DE RECIBO", línea naranja, fecha en
  // español largo, tabla RECIBE gris; Carta re-verificada (logo,
  // tabla Código con bordes, encabezado verde, campo Área).
  async function pdfStrOf267(blob) { return Buffer.from(await blob.arrayBuffer()).toString('latin1'); }
  CLOUD_ENABLED = false;
  // 267A: versión 2.5.49 en los 2 sitios, bundle 2.5.48 (sin cambio)
  // (md5 644f4ddd…), logo Lapi en www/assets + base64 en el script.
  var crypto267 = require('crypto');
  var bundle267 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js');
  var md5bundle267 = crypto267.createHash('md5').update(bundle267).digest('hex');
  var logo267 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/assets/logo-lapi.jpg');
  var md5logo267 = crypto267.createHash('md5').update(logo267).digest('hex');
  var a267ver = html.includes('Versión 2.5.49') && html.includes('Versión: 2.5.49') && !html.includes('2.5.48');
  var a267bundle = md5bundle267 === '529aad898d1a86b5180220da1d2f4a7c';
  var a267logo = md5logo267 === 'b9f5fb0c610a42aa47332a07d622f4c3' && html.includes('LOGO_LAPI_JPEG_B64') && html.includes('www/assets/logo-lapi.jpg');
  var img267 = logoLapiImg();
  var a267img = !!img267 && img267.w === 276 && img267.h === 161 && img267.bytes && img267.bytes.length === logo267.length;
  console.log('267A) versión 2.5.49:', a267ver, '| bundle 2.5.49 (c3f07760…):', a267bundle, '| logo Lapi en repo + base64:', a267logo, '| logoLapiImg() 276x161:', a267img);
  // 267B: PDF del acuse con los datos de la captura del formato real:
  // fecha "30 de Octubre de 2026", PARA "Satelite (RECEPCION)", DE
  // "SISTEMAS", ANEXO "Bam"; sin el formato viejo en inglés.
  var a267b = { id: 'ac267', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-10-30', para: 'Satelite (RECEPCION)', de: 'SISTEMAS', anexo: 'Bam' } };
  var pdf267b = await pdfStrOf267(buildPdfAcuse(a267b));
  var b267 = (pdf267b.match(/\/Type \/Page[^s]/g) || []).length === 1 && pdf267b.indexOf('/MediaBox [0 0 612 792]') !== -1 &&
    pdf267b.indexOf('30 de Octubre de 2026') !== -1 && pdf267b.indexOf('Noviembre 25, 2026') === -1 &&
    pdf267b.indexOf('Satelite') !== -1 && pdf267b.indexOf('RECEPCION') !== -1 &&
    pdf267b.indexOf('SISTEMAS') !== -1 && pdf267b.indexOf('Bam') !== -1 &&
    pdf267b.indexOf('ACUSE DE RECIBO') !== -1 && pdf267b.indexOf('RECIBE:') !== -1 &&
    pdf267b.indexOf('Nombre:') !== -1 && pdf267b.indexOf('Fecha:') !== -1 && pdf267b.indexOf('Firma:') !== -1 &&
    pdf267b.indexOf('FOLIO:') === -1;
  console.log('267B) PDF acuse real: fecha 30 de Octubre de 2026, Satelite/SISTEMAS/Bam, título y RECIBE:', b267);
  // 267C: el PDF del acuse lleva el logo como imagen JPEG, la línea
  // naranja de 2.5 pt, la caja gris del título y la tabla RECIBE gris;
  // usa Helvetica-BoldOblique (F4) en PARA/DE/ANEXO y RECIBE.
  var c267 = pdf267b.indexOf('/ImLapi Do') !== -1 && pdf267b.indexOf('/Subtype /Image') !== -1 &&
    pdf267b.indexOf('/DCTDecode') !== -1 && pdf267b.indexOf('1 0.4 0 RG') !== -1 &&
    pdf267b.indexOf('2.5 w') !== -1 && pdf267b.indexOf('0.93 g') !== -1 &&
    pdf267b.indexOf('0.75 g') !== -1 && pdf267b.indexOf('/F4 6 0 R') !== -1 &&
    pdf267b.indexOf('/BaseFont /Helvetica-BoldOblique') !== -1 &&
    pdf267b.indexOf('/F4 24 Tf') !== -1 && pdf267b.indexOf('/F4 11 Tf') !== -1;
  console.log('267C) PDF acuse: logo /ImLapi, línea naranja 2.5 pt, caja gris 0.93, RECIBE 0.75, F4:', c267);
  // 267D: PARA largo ("Beatriz Garduño Dominguez RH - Revolución") se
  // parte en 2 líneas sin salirse de la página; fecha nueva.
  var a267d = { id: 'ac267d', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', para: 'Beatriz Garduño Dominguez RH - Revolución', de: 'SISTEMAS', anexo: '' } };
  var pdf267d = await pdfStrOf267(buildPdfAcuse(a267d));
  var rows267d = pdfTextRows(pdf267d);
  var txt267d = rows267d.map(function (r) { return r.t; }).join(' ');
  var d267 = (pdf267d.match(/\/Type \/Page[^s]/g) || []).length === 1 &&
    txt267d.indexOf('Beatriz Gardu') !== -1 && txt267d.indexOf('Revolución') !== -1 &&
    txt267d.indexOf('1 de Septiembre de 2026') !== -1 &&
    pdf267d.indexOf('ANEXO:') !== -1;
  console.log('267D) PARA largo en 2 líneas, 1 página, fecha nueva:', d267);
  // 267E: PDF de la carta re-verificado contra el original: logo
  // /ImLapi, tabla Código con bordes y negritas, encabezado verde
  // #9BBB59, campo Área con su valor y fecha en español largo.
  var c267e = { id: 'CARTA-267E', folio: '00043', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', nombre: 'Juan Pérez López', colaborador: '12345', sucursal: 'Polanco', puesto: 'Técnico', area: 'Sistemas', jefe: 'María García', ip: '192.168.1.50', observaciones: 'Sin observaciones', equipos: [{ modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' }] } };
  var pdf267e = await pdfStrOf267(buildPdfCarta(c267e));
  var rows267e = pdfTextRows(pdf267e);
  var txt267e = rows267e.map(function (r) { return r.t; }).join(' ');
  var e267 = (pdf267e.match(/\/Type \/Page[^s]/g) || []).length === 2 &&
    pdf267e.indexOf('/ImLapi Do') !== -1 &&
    txt267e.indexOf('Código: FO-SI-10') !== -1 && txt267e.indexOf('Versión: 3') !== -1 &&
    txt267e.indexOf('Fecha de actualización: 25-sep-23') !== -1 && txt267e.indexOf('Página: 1 de 2') !== -1 &&
    pdf267e.indexOf('0.608 0.733 0.349 rg') !== -1 &&
    txt267e.indexOf('Área:') !== -1 && pdf267e.indexOf('Sistemas') !== -1 &&
    txt267e.indexOf('1 de Septiembre de 2026') !== -1 &&
    txt267e.indexOf('FOLIO: 00043') !== -1;
  console.log('267E) PDF carta: logo, Código con bordes, verde #9BBB59, Área y fecha nueva:', e267);
  // 267F: el campo Área del formulario se lee al guardar, se limpia
  // con Limpiar y se recarga al reabrir la carta guardada.
  doLogin('usuario');
  showVista('carta');
  cartaLimpiarForm();
  document.getElementById('fCa-nombre').value = 'Juan Pérez López';
  document.getElementById('fCa-area').value = 'Sistemas';
  cartaEqFilas = [{ modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' }];
  var ok267f = await cartaGuardar();
  var saved267f = cartas[cartas.length - 1];
  var f267a = ok267f === true && !!saved267f && saved267f.datos.area === 'Sistemas';
  cartaLimpiarForm();
  var f267b = document.getElementById('fCa-area').value === '';
  cartaCargarEnForm(saved267f);
  var f267c = document.getElementById('fCa-area').value === 'Sistemas' && document.getElementById('fCa-nombre').value === 'Juan Pérez López';
  console.log('267F) Área: se guarda:', f267a, '| Limpiar la vacía:', f267b, '| reabrir la recarga:', f267c);


  // 268: serie nueva — folio automático AL ABRIR en Acuse y Carta
  // (2.5.49) y cajas con borde visible en el PDF de la Carta, como la
  // imagen del formato original FO-SI-10.
  async function pdfStrOf268(blob) { return Buffer.from(await blob.arrayBuffer()).toString('latin1'); }
  CLOUD_ENABLED = false;
  // 268A: versión 2.5.49 en los 2 sitios, bundle 2.5.48 (sin cambio) en
  // 2.5.49 (firebase.js con asignarFolioAcuse es de 2.5.48) y reglas
  // con el contador nuevo.
  var crypto268 = require('crypto');
  var bundle268 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js');
  var md5bundle268 = crypto268.createHash('md5').update(bundle268).digest('hex');
  var fb268 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var rules268 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var a268ver = html.includes('Versión 2.5.49') && html.includes('Versión: 2.5.49') && !html.includes('2.5.48');
  var a268bundle = md5bundle268 === '529aad898d1a86b5180220da1d2f4a7c';
  var a268fb = fb268.includes('asignarFolioAcuse') && fb268.includes("doc(db, 'config', 'foliosAcuse')") &&
    fb268.includes('crearAcuse(datos, creadoPorNombre, folio)') && fb268.includes('crearCarta(datos, creadoPorNombre, folio)') &&
    fb268.includes('runTransaction');
  var a268rules = rules268.includes('match /config/foliosAcuse') && rules268.includes('match /config/foliosCarta') &&
    rules268.includes('match /acuses/{id}') && rules268.includes('match /cartas/{id}');
  console.log('268A) versión 2.5.49:', a268ver, '| bundle 2.5.49 (c3f07760…):', a268bundle, '| firebase.js con folio Acuse:', a268fb, '| reglas con foliosAcuse:', a268rules);
  // 268B (ACTUALIZADO en 2.5.49): PDF de la Carta con CAJAS CON BORDE
  // VISIBLE en los campos: rectángulos con borde ('x y w h re S') en
  // las posiciones de la captura (izq. x=146 w=184; der. x=410 w=166,
  // Ip de 44 pt y Área y Jefe Directo de 22 pt CADA UNO en su propia
  // caja apilada — antes iban juntos en una sola celda «Área: Jefe
  // Directo:»; Observaciones x=36 w=540 h=22), divisores verticales
  // en la tabla Exclusivo (líneas x=153/270/423), verde #9BBB59.
  var c268b = { id: 'CARTA-268B', folio: '00043', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', nombre: 'Juan Pérez López', colaborador: '12345', sucursal: 'Rosa Blanca', puesto: 'Técnico', area: 'Sistemas', jefe: 'María García', ip: '192.168.1.50', observaciones: 'Sin observaciones', equipos: [{ modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' }] } };
  var pdf268b = await pdfStrOf268(buildPdfCarta(c268b));
  var rows268b = pdfTextRows(pdf268b);
  var txt268b = rows268b.map(function (r) { return r.t; }).join(' ');
  function rects268(pdf) { var out = [], re = /([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+) re S/g, m; while ((m = re.exec(pdf))) out.push([Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])]); return out; }
  function hasRect268(rs, x, w, h) { return rs.some(function (r) { return r[0] === x && r[2] === w && r[3] === h; }); }
  function countRect268(rs, x, w, h) { return rs.filter(function (r) { return r[0] === x && r[2] === w && r[3] === h; }).length; }
  var rs268b = rects268(pdf268b);
  // (2.5.49) Cada etiqueta en su propia fila, con su valor en la
  // misma fila (misma y) y en fila distinta de la otra.
  var rowArea268 = rows268b.filter(function (r) { return r.t === 'Área:'; });
  var rowJefe268 = rows268b.filter(function (r) { return r.t === 'Jefe Directo:'; });
  var b268 = (pdf268b.match(/\/Type \/Page[^s]/g) || []).length === 2 &&
    hasRect268(rs268b, 146, 184, 22) && hasRect268(rs268b, 410, 166, 44) && countRect268(rs268b, 410, 166, 22) === 2 && hasRect268(rs268b, 36, 540, 22) &&
    /153\.0 [\d.]+ m 153\.0 [\d.]+ l S/.test(pdf268b) && /423\.0 [\d.]+ m 423\.0 [\d.]+ l S/.test(pdf268b) &&
    pdf268b.indexOf('0.608 0.733 0.349 rg') !== -1 &&
    txt268b.indexOf('Nombre del colaborador:') !== -1 && txt268b.indexOf('Rosa Blanca') !== -1 &&
    txt268b.indexOf('Área: Jefe Directo:') === -1 &&
    rowArea268.length === 1 && rowJefe268.length === 1 && rowArea268[0].y !== rowJefe268[0].y &&
    rows268b.some(function (r) { return r.t === 'Sistemas' && r.y === rowArea268[0].y; }) &&
    rows268b.some(function (r) { return r.t === 'María García' && r.y === rowJefe268[0].y; }) &&
    txt268b.indexOf('FOLIO: 00043') !== -1;
  console.log('268B) PDF carta: cajas con borde en los campos, divisores Exclusivo, Área y Jefe Directo en cajas separadas:', b268);
  // 268C: folio AL ABRIR en la Carta (local): al entrar a la vista el
  // campo ya trae folio; Limpiar asigna el siguiente; guardar usa ese
  // folio (no asigna otro); el PDF del formulario lleva ese folio.
  doLogin('usuario');
  localStorage.setItem(CARTA_FOLIO_LOCAL_KEY, '1');
  cartaEditId = null;
  document.getElementById('fCa-folio').value = '';
  showVista('carta');
  var c268open = document.getElementById('fCa-folio').value === '00001';
  cartaLimpiarForm();
  var c268limpiar = document.getElementById('fCa-folio').value === '00002';
  document.getElementById('fCa-nombre').value = 'Juan Pérez López';
  cartaEqFilas = [{ modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' }];
  var ok268c = await cartaGuardar();
  var saved268c = cartas[cartas.length - 1];
  var c268save = ok268c === true && !!saved268c && saved268c.folio === '00002' && document.getElementById('fCa-folio').value === '00002';
  var pdf268c = await pdfStrOf268(buildPdfCarta({ id: saved268c.id, folio: document.getElementById('fCa-folio').value, datos: cartaLeerForm() }));
  var c268pdf = pdf268c.indexOf('FOLIO: 00002') !== -1;
  console.log('268C) carta: folio al abrir 00001:', c268open, '| Limpiar asigna 00002:', c268limpiar, '| guardar usa 00002:', c268save, '| PDF del formulario con 00002:', c268pdf);
  // 268D (ACTUALIZADO en 2.5.49): el Acuse YA NO lleva folio en
  // ningún lado: sin campo en el formulario, sin asignar al abrir
  // (no se consume ningún número), la tarjeta no lo muestra, el PDF
  // no lleva la línea FOLIO y el texto para compartir tampoco.
  acuseEditId = null;
  showVista('acuse');
  var d268nofield = html.indexOf('id="fAc-folio"') === -1 && html.indexOf('acuseAsignarFolio') === -1 &&
    html.indexOf('ACUSE_FOLIO_LOCAL_KEY') === -1 && localStorage.getItem('checklist-soporte-folios-acuse-local-v1') === null;
  document.getElementById('fAc-para').value = 'Beatriz Garduño Dominguez RH - Revolución';
  document.getElementById('fAc-de').value = 'SISTEMAS';
  var ok268d = await acuseGuardar();
  var saved268d = acuses[acuses.length - 1];
  var d268save = ok268d === true && !!saved268d && saved268d.folio === undefined &&
    document.getElementById('acuseList').innerHTML.indexOf('Folio') === -1 &&
    acuseTexto(saved268d).indexOf('Folio') === -1 &&
    toastTxt().indexOf('Acuse guardado.') !== -1 && toastTxt().indexOf('folio') === -1;
  var pdf268d = await pdfStrOf268(buildPdfAcuse(saved268d));
  var d268pdf = pdf268d.indexOf('FOLIO:') === -1;
  acuseLimpiarForm();
  var d268limpiar = document.getElementById('fAc-para').value === '' && document.getElementById('fAc-de').value === '';
  console.log('268D) acuse SIN folio: sin campo ni asignación al abrir:', d268nofield, '| guardar sin folio y tarjeta/texto sin folio:', d268save, '| PDF sin FOLIO:', d268pdf, '| Limpiar vacía el formulario:', d268limpiar);
  // 268E (ACTUALIZADO en 2.5.49): abrir el Acuse varias veces NO
  // consume folios: ya no existe contador de acuse (el de la Carta
  // sigue intacto e independiente).
  showVista('acuse');
  var e268a = localStorage.getItem('checklist-soporte-folios-acuse-local-v1') === null;
  showVista('acuse');
  var e268b = localStorage.getItem('checklist-soporte-folios-acuse-local-v1') === null;
  console.log('268E) abrir el Acuse no consume folio (sin contador de acuse):', e268a, '| segunda apertura tampoco:', e268b);
  // 268F (ACTUALIZADO en 2.5.49): Acuse PDF sigue en 1 página con
  // tabla RECIBE con bordes (celda gris x=57 w=76 h=54 y celda blanca
  // x=133 w=441), pero SIN ninguna línea FOLIO aunque el documento
  // traiga un folio viejo (00007, de 2.5.18/2.5.48).
  var a268f = { id: 'ac1', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', folio: '00007', datos: { fecha: '2026-09-01', para: 'Beatriz Garduño Dominguez RH - Revolución', de: 'SISTEMAS', anexo: 'Documentacion' } };
  var pdf268f = await pdfStrOf268(buildPdfAcuse(a268f));
  var rs268f = rects268(pdf268f);
  var f268 = (pdf268f.match(/\/Type \/Page[^s]/g) || []).length === 1 &&
    pdf268f.indexOf('FOLIO:') === -1 && pdf268f.indexOf('00007') === -1 && pdf268f.indexOf('RECIBE:') !== -1 &&
    hasRect268(rs268f, 57, 76, 54) && hasRect268(rs268f, 133, 441, 54);
  console.log('268F) acuse: 1 página, SIN FOLIO ni 00007 aunque el documento lo traiga, RECIBE con bordes:', f268);


  // 269: serie nueva — 2.5.49: Área y Jefe Directo en cajas separadas
  // en el PDF de la Carta; aviso de guardado según la causa real con
  // respaldo local pendiente de sincronizar y reintento automático;
  // barra superior solo con Inicio y Equipo.
  CLOUD_ENABLED = false;
  // 269A: versión 2.5.49 en los 2 sitios, bundle 2.5.48 (sin cambio)
  // (firebase.js no cambió en 2.5.49; el cambio de 2.5.48 sigue:
  // crearAcuse ya no asigna folio;
  // md5 644f4ddd…) y reglas con
  // acuses/cartas y folios.
  var crypto269 = require('crypto');
  var bundle269 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js');
  var md5bundle269 = crypto269.createHash('md5').update(bundle269).digest('hex');
  var a269ver = html.includes('Versión 2.5.49') && html.includes('Versión: 2.5.49') && !html.includes('2.5.48');
  var a269bundle = md5bundle269 === '529aad898d1a86b5180220da1d2f4a7c';
  var rules269 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var a269rules = rules269.includes('match /config/foliosAcuse') && rules269.includes('match /config/foliosCarta') &&
    rules269.includes('match /acuses/{id}') && rules269.includes('match /cartas/{id}');
  console.log('269A) versión 2.5.49:', a269ver, '| bundle 2.5.49 (c3f07760…):', a269bundle, '| reglas con acuses/cartas y folios:', a269rules);
  // 269B: el aviso de guardado distingue la causa real (nada de
  // aviso genérico): permission-denied habla de las reglas en la
  // consola; unavailable dice sin conexión y que quedó en el teléfono;
  // otro error muestra su código; y el aviso genérico viejo ya no
  // existe en el HTML.
  var m269perm = mensajeErrorNube({ code: 'permission-denied' }, 'la carta');
  var m269off = mensajeErrorNube({ code: 'unavailable' }, 'el acuse');
  var m269otro = mensajeErrorNube({ code: 'aborted', message: 'x' }, 'la carta');
  var m269sin = mensajeErrorNube(new Error('boom'), 'el acuse');
  var b269 = m269perm.indexOf('reglas') !== -1 && m269perm.indexOf('consola') !== -1 && m269perm.indexOf('teléfono') !== -1 &&
    m269off.indexOf('Sin conexión') === 0 && m269off.indexOf('teléfono') !== -1 &&
    m269otro.indexOf('aborted') !== -1 && m269otro.indexOf('teléfono') !== -1 &&
    m269sin.indexOf('boom') !== -1 &&
    !html.includes('No se pudo guardar la carta en la nube. Revisa tu conexión.') &&
    !html.includes('No se pudo guardar el acuse en la nube. Revisa tu conexión.');
  console.log('269B) aviso según la causa: reglas en consola / sin conexión / código del error:', b269);
  // 269C: la carta que falla con permission-denied queda guardada EN
  // EL TELÉFONO (mismo folio, marcada pendiente), aparece en la lista
  // con «Pendiente de sincronizar» y botón Reintentar, y el aviso
  // dice lo de las reglas; el folio del formulario se conserva.
  doLogin('usuario');
  CLOUD_ENABLED = true;
  global.Cloud.crearCarta = async function () { var e = new Error('Missing or insufficient permissions.'); e.code = 'permission-denied'; throw e; };
  localStorage.setItem(CARTA_FOLIO_LOCAL_KEY, '1');
  cartaEditId = null;
  document.getElementById('fCa-folio').value = '';
  showVista('carta');
  var folio269c = document.getElementById('fCa-folio').value;
  document.getElementById('fCa-nombre').value = 'Juan Pérez López';
  document.getElementById('fCa-area').value = 'Sistemas';
  document.getElementById('fCa-jefe').value = 'María García';
  cartaEqFilas = [{ modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' }];
  var nCartas269c = cartas.length;
  var ok269c = await cartaGuardar();
  var saved269c = cartas[cartas.length - 1];
  var list269c = document.getElementById('cartaList').innerHTML;
  var ls269c = JSON.parse(localStorage.getItem(CARTA_LS_KEY) || '[]');
  var c269 = folio269c === '00001' && ok269c === true && cartas.length === nCartas269c + 1 &&
    !!saved269c && saved269c.folio === '00001' && saved269c.pendienteSync === true &&
    saved269c.datos.area === 'Sistemas' && saved269c.datos.jefe === 'María García' &&
    list269c.indexOf('Pendiente de sincronizar') !== -1 && list269c.indexOf('data-carta-retry') !== -1 &&
    toastTxt().indexOf('reglas') !== -1 && toastTxt().indexOf('consola') !== -1 &&
    ls269c.some(function (x) { return x.id === saved269c.id && x.pendienteSync === true; });
  console.log('269C) carta con permiso denegado: queda en el teléfono pendiente, folio 00001, aviso de reglas:', c269);
  // 269D: el reintento sincroniza SIN duplicar folio y SIN subir el
  // marcador pendiente; la tarjeta ya no muestra la marca.
  var up269d = [];
  global.Cloud.upsertCarta = async function (rec) { up269d.push(rec); };
  var ok269d = await cartaReintentarSync(saved269c.id);
  var list269d = document.getElementById('cartaList').innerHTML;
  var d269 = ok269d === true && up269d.length === 1 && up269d[0].id === saved269c.id && up269d[0].folio === '00001' &&
    up269d[0].pendienteSync === undefined && saved269c.pendienteSync === false &&
    cartas.length === nCartas269c + 1 && list269d.indexOf('Pendiente de sincronizar') === -1 &&
    (await cartaReintentarSync(saved269c.id)) === false;
  console.log('269D) reintento sincroniza con el mismo folio, sin marcador, sin duplicar:', d269);
  // 269E (ACTUALIZADO en 2.5.49): el acuse que falla SIN RED queda
  // en el teléfono SIN folio, con el aviso de sin conexión, y se
  // reintenta desde el botón de su tarjeta (el reintento sube el
  // documento sin folio y sin el marcador pendiente).
  acuseEditId = null;
  global.Cloud.crearAcuse = async function () { var e = new Error('offline'); e.code = 'unavailable'; throw e; };
  showVista('acuse');
  document.getElementById('fAc-para').value = 'Beatriz Garduño Dominguez RH - Revolución';
  document.getElementById('fAc-de').value = 'SISTEMAS';
  var nAcuses269e = acuses.length;
  var ok269e = await acuseGuardar();
  var saved269e = acuses[acuses.length - 1];
  var list269e = document.getElementById('acuseList').innerHTML;
  var e269a = ok269e === true && acuses.length === nAcuses269e + 1 && !!saved269e &&
    saved269e.folio === undefined && saved269e.pendienteSync === true &&
    list269e.indexOf('Pendiente de sincronizar') !== -1 && list269e.indexOf('data-acuse-retry') !== -1 &&
    toastTxt().indexOf('Sin conexión') === 0;
  var up269e = [];
  global.Cloud.upsertAcuse = async function (rec) { up269e.push(rec); };
  document.getElementById('acuseList')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-acuse-retry]' ? { getAttribute: function () { return saved269e.id; } } : null; } } });
  await sleep(20);
  var e269b = up269e.length === 1 && up269e[0].id === saved269e.id && up269e[0].folio === undefined && up269e[0].pendienteSync === undefined &&
    saved269e.pendienteSync === false && document.getElementById('acuseList').innerHTML.indexOf('Pendiente de sincronizar') === -1;
  console.log('269E) acuse sin red: queda pendiente sin folio, aviso de sin conexión:', e269a, '| botón Reintentar lo sincroniza sin folio:', e269b);
  // 269F: al ABRIR la vista, los pendientes se reintentan SOLOS; sin
  // nube no se reintenta nada.
  var pend269f = { id: 'pend269f', folio: '00009', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', nombre: 'Ana López', equipos: [{ modelo: 'X1', marca: 'Lenovo', serie: 'ZZ9', concepto: 'Laptop' }] }, pendienteSync: true };
  cartas.push(pend269f);
  saveCartaLocal();
  var up269f = [];
  global.Cloud.upsertCarta = async function (rec) { up269f.push(rec); };
  showVista('carta');
  await sleep(30);
  var f269a = up269f.length === 1 && up269f[0].id === 'pend269f' && up269f[0].folio === '00009' && pend269f.pendienteSync === false;
  CLOUD_ENABLED = false;
  var pend269f2 = { id: 'pend269f2', folio: '00010', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', nombre: 'Luis Pérez', equipos: [{ modelo: 'X2', marca: 'HP', serie: 'YY8', concepto: 'Laptop' }] }, pendienteSync: true };
  cartas.push(pend269f2);
  saveCartaLocal();
  showVista('carta');
  await sleep(30);
  var f269b = up269f.length === 1 && pend269f2.pendienteSync === true;
  CLOUD_ENABLED = true;
  console.log('269F) al abrir la vista los pendientes se suben solos:', f269a, '| sin nube no se reintenta:', f269b);
  // 269G: barra superior solo con Inicio y Equipo (las pestañas del
  // medio ya no existen); las 7 tarjetas grandes de Inicio intactas;
  // la navegación funciona en todas las vistas, con «Volver a Inicio»
  // y con la pestaña Equipo; Usuarios se abre con el botón de la
  // barra de sesión (solo admin).
  var g269tabs = !html.includes('data-v="preparar"') && !html.includes('data-v="rec"') && !html.includes('data-v="for"') && !html.includes('data-v="mant"') && !html.includes('data-v="usuarios"') && html.includes('data-v="inicio"') && html.includes('data-v="equipo"');
  var g269cards = ['btnGoPreparar', 'btnGoRec', 'btnGoFor', 'btnGoMant', 'btnGoResp', 'btnGoAcuse', 'btnGoCarta'].every(function (id) { return html.includes('id="' + id + '"'); });
  function vistaVisible269(v, id) { showVista(v); return document.getElementById(id).hidden === false; }
  var g269nav = vistaVisible269('preparar', 'viewPreparar') && vistaVisible269('rec', 'viewRenta-rec') && vistaVisible269('for', 'viewRenta-for') && vistaVisible269('mant', 'viewMant') && vistaVisible269('resp', 'viewResp') && vistaVisible269('acuse', 'viewAcuse') && vistaVisible269('carta', 'viewCarta') && vistaVisible269('equipo', 'viewEquipo');
  showVista('acuse');
  document.getElementById('btnAcuseVolver')._h.click[0]();
  var g269volver = document.getElementById('viewInicio').hidden === false;
  showVista('carta');
  document.getElementById('btnCartaVolver')._h.click[0]();
  g269volver = g269volver && document.getElementById('viewInicio').hidden === false;
  document.getElementById('tabs')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-v]' ? { getAttribute: function () { return 'equipo'; } } : null; } } });
  var g269tabEq = document.getElementById('viewEquipo').hidden === false;
  document.getElementById('tabs')._h.click[0]({ target: { closest: function (sel) { return sel === '[data-v]' ? { getAttribute: function () { return 'inicio'; } } : null; } } });
  var g269tabIn = document.getElementById('viewInicio').hidden === false;
  cloudRole = 'admin'; applyRoleUI();
  var g269usuBtn = document.getElementById('btnUsuarios').hidden === false;
  document.getElementById('btnUsuarios')._h.click[0]();
  var g269usuVista = document.getElementById('viewUsuarios').hidden === false;
  cloudRole = 'usuario'; applyRoleUI();
  var g269usuNo = document.getElementById('btnUsuarios').hidden === true;
  console.log('269G) barra solo Inicio y Equipo:', g269tabs, '| 7 tarjetas de Inicio intactas:', g269cards, '| navegación en todas las vistas:', g269nav, '| Volver a Inicio:', g269volver, '| pestañas Inicio/Equipo:', g269tabEq && g269tabIn, '| Usuarios por botón solo admin:', g269usuBtn && g269usuVista && g269usuNo);


  // 270: serie nueva — 2.5.49: sin duplicados en Cartas/Acuses
  // guardados; Acuse SIN folio en ningún lado; botón Imprimir en
  // Carta y Acuse (formulario y lista).
  CLOUD_ENABLED = false;
  // 270A: versión 2.5.49 en los 2 sitios, bundle 2.5.48 (sin cambio)
  // (firebase.js cambió: crearAcuse ya no asigna folio) y reglas con
  // foliosAcuse intactas (no se tocaron).
  var crypto270 = require('crypto');
  var bundle270 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js');
  var md5bundle270 = crypto270.createHash('md5').update(bundle270).digest('hex');
  var fb270 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var rules270 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var a270ver = html.includes('Versión 2.5.49') && html.includes('Versión: 2.5.49') && !html.includes('2.5.48');
  var a270bundle = md5bundle270 === '529aad898d1a86b5180220da1d2f4a7c';
  var a270fb = fb270.indexOf('folio || (await asignarFolioAcuse())') === -1 && fb270.indexOf('if (folio) data.folio = folio') !== -1 &&
    fb270.includes('asignarFolioCarta') && fb270.includes('crearCarta(datos, creadoPorNombre, folio)');
  var a270rules = rules270.includes('match /config/foliosAcuse') && rules270.includes('match /config/foliosCarta') &&
    rules270.includes('match /acuses/{id}') && rules270.includes('match /cartas/{id}');
  console.log('270A) versión 2.5.49:', a270ver, '| bundle 2.5.49 (c3f07760…):', a270bundle, '| crearAcuse ya no asigna folio:', a270fb, '| reglas con foliosAcuse intactas:', a270rules);
  // 270B: UN documento = UNA entrada. (a) La suscripción trae la
  // carta con el mismo id que la copia local: el merge deja UNA.
  // (b) Mismo folio con otro id (respaldo tras crear* fallido
  // después de escribir en la nube): el merge deja UNA (gana la de
  // la nube, sin pendiente). (c) La lista renderiza UNA tarjeta
  // aunque el array traiga la carta tres veces; igual para acuses.
  var c270nube = { id: 'C-270B', folio: '00050', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', nombre: 'Juan Pérez López', equipos: [{ modelo: 'X1', marca: 'Lenovo', serie: 'ZZ9', concepto: 'Laptop' }] } };
  var c270local = Object.assign({}, c270nube, { pendienteSync: true });
  cartas = [c270local];
  var m270a = mergeCartaWithLocal([c270nube]);
  var b270a = m270a.length === 1 && m270a[0].id === 'C-270B' && m270a[0].pendienteSync !== true;
  var c270otroId = Object.assign({}, c270nube, { id: 'C-270B-LOCAL', pendienteSync: true });
  cartas = [c270otroId];
  var m270b = mergeCartaWithLocal([c270nube]);
  var b270b = m270b.length === 1 && m270b[0].id === 'C-270B';
  cartas = [c270nube, c270local, c270otroId];
  renderCartaList();
  var b270c = (document.getElementById('cartaList').innerHTML.match(/data-carta-open/g) || []).length === 1;
  var a270nube = { id: 'A-270B', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', para: 'Alguien', de: 'SISTEMAS', anexo: '' } };
  var a270local = Object.assign({}, a270nube, { pendienteSync: true });
  acuses = [a270local];
  var m270d = mergeAcuseWithLocal([a270nube]);
  var b270d = m270d.length === 1 && m270d[0].id === 'A-270B' && m270d[0].pendienteSync !== true;
  acuses = [a270nube, a270local];
  renderAcuseList();
  var b270e = (document.getElementById('acuseList').innerHTML.match(/data-acuse-open/g) || []).length === 1;
  console.log('270B) merge mismo id deja 1:', b270a, '| mismo folio otro id deja 1 (gana nube):', b270b, '| lista carta con 3 copias renderiza 1:', b270c, '| merge acuse mismo id deja 1:', b270d, '| lista acuse con 2 copias renderiza 1:', b270e);
  // 270C: doble toque en Guardar NO duplica: dos cartaGuardar()
  // concurrentes llaman a crearCarta UNA sola vez y dejan UNA carta;
  // igual para el Acuse con crearAcuse (y sin pasarle folio).
  CLOUD_ENABLED = true;
  doLogin('usuario');
  localStorage.setItem(CARTA_FOLIO_LOCAL_KEY, '1');
  cartaEditId = null;
  document.getElementById('fCa-folio').value = '';
  showVista('carta');
  document.getElementById('fCa-nombre').value = 'Juan Pérez López';
  cartaEqFilas = [{ modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' }];
  var crear270c = [];
  global.Cloud.crearCarta = async function (datos, nombre, folio) { crear270c.push(folio); await sleep(30); return { id: 'CARTA-270C', folio: folio || '00001' }; };
  cartas = dedupeCartas(cartas);
  var nCartas270c = cartas.length;
  var res270c = await Promise.all([cartaGuardar(), cartaGuardar()]);
  var c270d = crear270c.length === 1 && res270c[0] === true && res270c[1] === false && cartas.length === nCartas270c + 1 &&
    cartas.filter(function (x) { return x.id === 'CARTA-270C'; }).length === 1;
  var crear270a = [];
  global.Cloud.crearAcuse = async function (datos, nombre, folio) { crear270a.push([datos, nombre, folio]); await sleep(30); return 'ACUSE-270C'; };
  acuseEditId = null;
  showVista('acuse');
  document.getElementById('fAc-para').value = 'Beatriz Garduño Dominguez RH - Revolución';
  document.getElementById('fAc-de').value = 'SISTEMAS';
  acuses = dedupeAcuses(acuses);
  var nAcuses270c = acuses.length;
  var res270a = await Promise.all([acuseGuardar(), acuseGuardar()]);
  var saved270a = acuses.find(function (x) { return x.id === 'ACUSE-270C'; });
  var c270e = crear270a.length === 1 && res270a[0] === true && res270a[1] === false && acuses.length === nAcuses270c + 1 &&
    !!saved270a && saved270a.folio === undefined && crear270a[0][2] === undefined;
  CLOUD_ENABLED = false;
  console.log('270C) doble Guardar carta: crearCarta 1 vez, 1 carta:', c270d, '| doble Guardar acuse: crearAcuse 1 vez, 1 acuse sin folio:', c270e);
  // 270D: Acuse SIN folio de extremo a extremo: sin campo en el
  // formulario, abrir la vista no asigna ni consume nada, el PDF no
  // lleva FOLIO, la tarjeta y el texto tampoco; la Carta SÍ conserva
  // su folio en formulario, PDF, tarjeta y texto.
  var d270html = html.indexOf('id="fAc-folio"') === -1 && html.indexOf('acuseAsignarFolio') === -1 &&
    html.indexOf('acuseFolioLocal') === -1 && html.indexOf('ACUSE_FOLIO_LOCAL_KEY') === -1;
  var pdf270ac = await pdfStrOf268(buildPdfAcuse({ id: 'ac270', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', para: 'Beatriz Garduño Dominguez RH - Revolución', de: 'SISTEMAS', anexo: 'Documentacion' } }));
  var d270pdf = pdf270ac.indexOf('FOLIO:') === -1 && pdf270ac.indexOf('RECIBE:') !== -1;
  var card270ac = acuseCardHtml({ id: 'ac270', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', para: 'Beatriz Garduño Dominguez RH - Revolución', de: 'SISTEMAS', anexo: '' } });
  var d270card = card270ac.indexOf('Folio') === -1 && card270ac.indexOf('Beatriz Gardu') !== -1 &&
    acuseTexto({ datos: { fecha: '2026-09-01', para: 'Beatriz Garduño Dominguez RH - Revolución', de: 'SISTEMAS', anexo: '' } }).indexOf('Folio') === -1;
  localStorage.setItem(CARTA_FOLIO_LOCAL_KEY, '1');
  cartaEditId = null;
  document.getElementById('fCa-folio').value = '';
  showVista('carta');
  var d270carta = document.getElementById('fCa-folio').value === '00001' &&
    html.indexOf('id="fCa-folio"') !== -1 && html.indexOf('cartaAsignarFolio') !== -1;
  var pdf270ca = await pdfStrOf268(buildPdfCarta({ id: 'ca270', folio: '00001', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', nombre: 'Juan Pérez López', equipos: [{ modelo: 'X1', marca: 'Lenovo', serie: 'ZZ9', concepto: 'Laptop' }] } }));
  var d270cartaPdf = pdf270ca.indexOf('FOLIO: 00001') !== -1 &&
    cartaTexto({ folio: '00001', datos: { nombre: 'Juan Pérez López' } }).indexOf('folio 00001') !== -1 &&
    cartaCardHtml({ id: 'ca270', folio: '00001', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { nombre: 'Juan Pérez López', equipos: [{ modelo: 'X1', marca: 'Lenovo', serie: 'ZZ9', concepto: 'Laptop' }] } }).indexOf('Folio 00001') !== -1;
  console.log('270D) acuse: sin campo ni asignación en el HTML:', d270html, '| PDF sin FOLIO:', d270pdf, '| tarjeta y texto sin Folio:', d270card, '| carta conserva folio al abrir:', d270carta, '| PDF/tarjeta/texto de carta con folio:', d270cartaPdf);
  // 270E: botón Imprimir en Carta y Acuse, en el formulario: abre
  // el PDF en un iframe oculto y llama a print() de su ventana
  // (diálogo de impresión del sistema).
  var e270btns = html.indexOf('id="btnAcuseImprimir"') !== -1 && html.indexOf('id="btnCartaImprimir"') !== -1 &&
    html.indexOf('🖨️ Imprimir') !== -1 && html.indexOf('data-acuse-print') !== -1 && html.indexOf('data-carta-print') !== -1 &&
    html.indexOf('imprimirPdfDoc') !== -1 && html.indexOf('contentWindow.print()') !== -1;
  var e270wired = (document.getElementById('btnAcuseImprimir')._h.click || []).length === 1 &&
    (document.getElementById('btnCartaImprimir')._h.click || []).length === 1;
  var printed270 = [];
  var origCreate270 = document.createElement;
  var iframe270 = null;
  document.createElement = function (tag) {
    if (tag === 'iframe') {
      iframe270 = { tagName: 'IFRAME', style: {}, src: '', parentNode: null,
        contentWindow: { focus: function () {}, print: function () { printed270.push('print'); } } };
      return iframe270;
    }
    return origCreate270(tag);
  };
  CLOUD_ENABLED = false;
  doLogin('usuario');
  showVista('acuse');
  document.getElementById('fAc-para').value = 'Beatriz Garduño Dominguez RH - Revolución';
  document.getElementById('fAc-de').value = 'SISTEMAS';
  document.getElementById('btnAcuseImprimir')._h.click[0]();
  var e270a = !!iframe270 && iframe270.src === 'blob:x';
  if (iframe270 && iframe270.onload) iframe270.onload();
  var e270b = printed270.length === 1;
  showVista('carta');
  cartaLimpiarForm();
  document.getElementById('fCa-nombre').value = 'Juan Pérez López';
  cartaEqFilas = [{ modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' }];
  iframe270 = null;
  document.getElementById('btnCartaImprimir')._h.click[0]();
  var e270c = !!iframe270 && iframe270.src === 'blob:x';
  if (iframe270 && iframe270.onload) iframe270.onload();
  var e270d = printed270.length === 2;
  document.createElement = origCreate270;
  console.log('270E) botones Imprimir en HTML (formulario y lista):', e270btns, '| cableados:', e270wired, '| imprimir acuse abre iframe del PDF:', e270a, '| y llama a print():', e270b, '| imprimir carta abre iframe del PDF:', e270c, '| y llama a print():', e270d);
  // 270F: Imprimir desde la tarjeta guardada (Carta y Acuse) llama
  // a print() con el PDF de ese documento; el reintento de un
  // pendiente NO duplica la entrada aunque la nube ya lo traiga.
  var printed270f = [];
  var origCreate270f = document.createElement;
  var iframe270f = null;
  document.createElement = function (tag) {
    if (tag === 'iframe') {
      iframe270f = { tagName: 'IFRAME', style: {}, src: '', parentNode: null,
        contentWindow: { focus: function () {}, print: function () { printed270f.push('print'); } } };
      return iframe270f;
    }
    return origCreate270f(tag);
  };
  var c270f = { id: 'CARTA-270F', folio: '00077', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', nombre: 'Juan Pérez López', equipos: [{ modelo: 'X1', marca: 'Lenovo', serie: 'ZZ9', concepto: 'Laptop' }] } };
  cartas.push(c270f);
  cartaListClick({ target: fakeListTarget266('data-carta-print', 'CARTA-270F') });
  var f270a = !!iframe270f && iframe270f.src === 'blob:x';
  if (iframe270f && iframe270f.onload) iframe270f.onload();
  var f270b = printed270f.length === 1;
  var a270f = { id: 'ACUSE-270F', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', para: 'Beatriz Garduño Dominguez RH - Revolución', de: 'SISTEMAS', anexo: '' } };
  acuses.push(a270f);
  iframe270f = null;
  acuseListClick({ target: fakeListTarget266('data-acuse-print', 'ACUSE-270F') });
  var f270c = !!iframe270f && iframe270f.src === 'blob:x';
  if (iframe270f && iframe270f.onload) iframe270f.onload();
  var f270d = printed270f.length === 2;
  document.createElement = origCreate270f;
  var pend270f = { id: 'pend270f', folio: '00078', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', nombre: 'Ana López', equipos: [{ modelo: 'X1', marca: 'Lenovo', serie: 'ZZ9', concepto: 'Laptop' }] }, pendienteSync: true };
  cartas.push(pend270f);
  CLOUD_ENABLED = true;
  doLogin('usuario');
  global.Cloud.upsertCarta = async function (rec) {};
  var ok270f = await cartaReintentarSync('pend270f');
  cartas = [pend270f];
  var m270f = mergeCartaWithLocal([Object.assign({}, pend270f)]);
  var f270e = ok270f === true && pend270f.pendienteSync === false && m270f.length === 1;
  console.log('270F) imprimir carta desde tarjeta abre iframe:', f270a, '| y llama a print():', f270b, '| imprimir acuse desde tarjeta abre iframe:', f270c, '| y llama a print():', f270d, '| reintento con copia en nube deja 1:', f270e);

  // 271: impresión nativa en Android (2.5.49): el botón ya NO usa
  // iframe+print() en el teléfono (el WebView lo ignora); usa
  // Printer.printPdf con el PDF guardado en CACHE, con fallback
  // FileOpener/Share; en web se conserva el iframe.
  // 271A: versión 2.5.49 en los 2 sitios, sin 2.5.48; plugin Printer
  // 8.1.11 registrado (package.json, capacitor.plugins.json,
  // cap-plugins/printer-plugin.js, script en el HTML, gradle 77).
  var pkg271 = JSON.parse(fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/package.json', 'utf8'));
  var plugins271 = JSON.parse(fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/src/main/assets/capacitor.plugins.json', 'utf8'));
  var gradle271 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var printerJs271 = '';
  try { printerJs271 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cap-plugins/printer-plugin.js', 'utf8'); } catch (e) {}
  var a271reg = pkg271.dependencies && pkg271.dependencies['@capgo/capacitor-printer'] === '^8.1.11' &&
    plugins271.some(function (p) { return p.pkg === '@capgo/capacitor-printer' && p.classpath === 'com.capgo.printer.PrinterPlugin'; }) &&
    printerJs271.indexOf("registerPlugin('Printer'") !== -1 &&
    html.indexOf('cap-plugins/printer-plugin.js') !== -1 &&
    gradle271.indexOf('versionCode 103') !== -1 && gradle271.indexOf('versionName "2.5.49"') !== -1;
  var a271ver = html.includes('Versión 2.5.49') && html.includes('Versión: 2.5.49') && !html.includes('2.5.48') && n271 === 3;
  var a271src = html.indexOf('imprimirPdfNativo') !== -1 && html.indexOf('imprimirPdfWeb') !== -1 &&
    html.indexOf('Printer.printPdf') !== -1 && html.indexOf("directory: 'CACHE'") !== -1;
  console.log('271A) versión 2.5.49 en 2 sitios, sin 2.5.48:', a271ver, '| plugin Printer 8.1.11 registrado (package.json, capacitor.plugins.json, cap-plugins, gradle 77):', a271reg, '| rutas nativa/web en la app:', a271src);
  // Stubs Capacitor-Android para 271B–271D y 271F: Filesystem guarda
  // en CACHE y devuelve URI, Printer/FileOpener/Share registran.
  global.FileReader = global.FileReader || class { constructor() { this.result = null; } readAsDataURL(blob) { var self = this; blob.arrayBuffer().then(function (ab) { self.result = 'data:application/pdf;base64,' + Buffer.from(ab).toString('base64'); if (self.onload) self.onload(); }); } };
  var calls271 = { write: [], printPdf: [], open: [], share: [] };
  var iframe271 = 0;
  var wprint271 = [];
  var origCreate271 = document.createElement;
  var hadPrint271 = ('print' in global);
  var origPrint271 = global.print;
  global.print = function () { wprint271.push('print'); };
  document.createElement = function (tag) { if (tag === 'iframe') iframe271++; return origCreate271(tag); };
  function capAndroid271(printerFn) {
    global.Capacitor = { getPlatform: function () { return 'android'; }, Plugins: {
      Filesystem: { writeFile: async function (o) { calls271.write.push(o); return { uri: 'file:///cache/' + o.path }; },
        stat: async function () { return { uri: 'file:///cache/x.pdf', size: 123 }; } },
      Printer: { printPdf: printerFn || (async function (o) { calls271.printPdf.push(o); }) },
      FileOpener: { open: async function (o) { calls271.open.push(o); } },
      Share: { share: async function (o) { calls271.share.push(o); } }
    } };
  }
  var a271 = { id: 'ACUSE-271', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', para: 'Beatriz Garduño Dominguez RH - Revolución', de: 'SISTEMAS', anexo: '' } };
  // 271B: Android con Printer: guarda el PDF en CACHE y llama a
  // printPdf con su URI; NO crea iframe, NO llama a window.print(),
  // NO abre FileOpener ni Share; devuelve true.
  capAndroid271();
  var ok271b = await imprimirPdfDoc(acusePdfBlob(a271));
  var b271 = ok271b === true && calls271.write.length === 1 && calls271.write[0].path === 'acuse-sistemas-ACUSE-271.pdf' &&
    calls271.write[0].directory === 'CACHE' && !!calls271.write[0].data &&
    calls271.printPdf.length === 1 && calls271.printPdf[0].path === 'file:///cache/acuse-sistemas-ACUSE-271.pdf' &&
    calls271.printPdf[0].name === 'acuse-sistemas-ACUSE-271' &&
    calls271.open.length === 0 && calls271.share.length === 0 && iframe271 === 0 && wprint271.length === 0;
  console.log('271B) Android con Printer: guarda en CACHE y printPdf con la URI:', b271, '| sin iframe:', iframe271 === 0, '| sin window.print:', wprint271.length === 0, '| sin FileOpener/Share:', calls271.open.length === 0 && calls271.share.length === 0);
  // 271C: el botón Imprimir de la Carta (formulario) con Printer que
  // falla: cae a FileOpener con el PDF guardado; sin iframe ni print().
  calls271.write.length = 0; calls271.printPdf.length = 0; calls271.open.length = 0; calls271.share.length = 0;
  capAndroid271(async function (o) { calls271.printPdf.push(o); throw new Error('sin servicio de impresión'); });
  CLOUD_ENABLED = false;
  doLogin('usuario');
  showVista('carta');
  cartaLimpiarForm();
  document.getElementById('fCa-nombre').value = 'Juan Pérez López';
  cartaEqFilas = [{ modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' }];
  document.getElementById('btnCartaImprimir')._h.click[0]();
  await sleep(100);
  var c271 = calls271.printPdf.length === 1 && calls271.open.length === 1 &&
    calls271.open[0].contentType === 'application/pdf' && String(calls271.open[0].filePath).indexOf('file:///cache/carta-responsiva-') === 0 &&
    String(calls271.open[0].filePath).slice(-4) === '.pdf' && calls271.share.length === 0 &&
    iframe271 === 0 && wprint271.length === 0;
  console.log('271C) botón Carta con Printer fallido: abre FileOpener con el PDF:', c271, '| printPdf intentado 1 vez:', calls271.printPdf.length === 1, '| sin iframe ni window.print:', iframe271 === 0 && wprint271.length === 0);
  // 271D: sin Printer ni FileOpener: cae a Share con la URI del PDF.
  calls271.write.length = 0; calls271.printPdf.length = 0; calls271.open.length = 0; calls271.share.length = 0;
  capAndroid271();
  delete global.Capacitor.Plugins.Printer;
  delete global.Capacitor.Plugins.FileOpener;
  var ok271d = await imprimirPdfDoc(acusePdfBlob(a271));
  var d271 = ok271d === true && calls271.share.length === 1 && calls271.share[0].url === 'file:///cache/acuse-sistemas-ACUSE-271.pdf' &&
    iframe271 === 0 && wprint271.length === 0;
  console.log('271D) Android sin Printer ni FileOpener: comparte el PDF con Share:', d271, '| sin iframe ni window.print:', iframe271 === 0 && wprint271.length === 0);
  // 271E: sin Capacitor (web/escritorio) se conserva el iframe oculto
  // + window.print() del botón Imprimir del Acuse (formulario).
  delete global.Capacitor;
  var printed271e = [];
  var iframe271e = null;
  document.createElement = function (tag) {
    if (tag === 'iframe') {
      iframe271e = { tagName: 'IFRAME', style: {}, src: '', parentNode: null,
        contentWindow: { focus: function () {}, print: function () { printed271e.push('print'); } } };
      return iframe271e;
    }
    return origCreate271(tag);
  };
  CLOUD_ENABLED = false;
  doLogin('usuario');
  showVista('acuse');
  document.getElementById('fAc-para').value = 'Beatriz Garduño Dominguez RH - Revolución';
  document.getElementById('fAc-de').value = 'SISTEMAS';
  document.getElementById('btnAcuseImprimir')._h.click[0]();
  var e271a = !!iframe271e && iframe271e.src === 'blob:x';
  if (iframe271e && iframe271e.onload) iframe271e.onload();
  var e271b = printed271e.length === 1;
  var e271btns = html.indexOf('id="btnAcuseImprimir"') !== -1 && html.indexOf('id="btnCartaImprimir"') !== -1 &&
    html.indexOf('🖨️ Imprimir') !== -1 && html.indexOf('data-acuse-print') !== -1 && html.indexOf('data-carta-print') !== -1 &&
    (document.getElementById('btnAcuseImprimir')._h.click || []).length === 1 &&
    (document.getElementById('btnCartaImprimir')._h.click || []).length === 1;
  document.createElement = origCreate271;
  console.log('271E) web/escritorio: botón Acuse abre iframe del PDF:', e271a, '| y llama a print():', e271b, '| botones Imprimir en Carta y Acuse (formulario y lista) cableados:', e271btns);
  // 271F: si ni siquiera se puede guardar el PDF (Filesystem falla),
  // imprimirPdfDoc devuelve false, avisa con toast y NO usa iframe
  // ni window.print() (no promete un «guardado» que no ocurrió).
  document.createElement = function (tag) { if (tag === 'iframe') iframe271++; return origCreate271(tag); };
  global.Capacitor = { getPlatform: function () { return 'android'; }, Plugins: {
    Filesystem: { writeFile: async function () { throw new Error('sin almacenamiento'); } },
    Printer: { printPdf: async function (o) { calls271.printPdf.push(o); } },
    FileOpener: { open: async function (o) { calls271.open.push(o); } },
    Share: { share: async function (o) { calls271.share.push(o); } }
  } };
  var n271w = calls271.write.length, n271p = calls271.printPdf.length, n271o = calls271.open.length, n271s = calls271.share.length;
  var ok271f = await imprimirPdfDoc(acusePdfBlob(a271));
  var f271 = ok271f === false && calls271.write.length === n271w && calls271.printPdf.length === n271p &&
    calls271.open.length === n271o && calls271.share.length === n271s && iframe271 === 0 && wprint271.length === 0 &&
    document.getElementById('toast').textContent.indexOf('No se pudo abrir la impresión.') !== -1 &&
    document.getElementById('toast').textContent.indexOf('quedó guardado') === -1;
  document.createElement = origCreate271;
  if (hadPrint271) global.print = origPrint271; else delete global.print;
  delete global.Capacitor;
  console.log('271F) Filesystem falla: devuelve false con toast, sin prometer guardado:', f271, '| sin iframe ni window.print:', iframe271 === 0 && wprint271.length === 0);

  // 272: serie nueva — firma de la Carta Responsiva MÁS ABAJO
  // (2.5.49, a petición de Gerardo: "poner la firma más abajo para
  // dar más espacio a la firma de la responsiva"). Solo cambia la
  // página 1 del PDF de la Carta: el bloque baja 14 pt y la línea
  // queda a y0+85 (antes y0+30), así el hueco limpio entre el título
  // «NOMBRE Y FIRMA DEL USUARIO» y la línea pasa de ~20 pt (7 mm)
  // a ~75 pt (26,5 mm). El resto del formato no se toca y la firma
  // de la página 2 queda como estaba. Medido en el PDF renderizado:
  // antes (2.5.48, 2 equipos) título ytop 312, línea ytop 342,
  // blanco tabla→línea 36 pt (12,7 mm); después título 326, línea
  // 411, blanco tabla→línea 105 pt (37,0 mm).
  async function pdfStrOf272(blob) { return Buffer.from(await blob.arrayBuffer()).toString('latin1'); }
  function sigLines272(pdfStr) {
    var out = [], re = /([\d.]+) ([\d.]+) m ([\d.]+) ([\d.]+) l S/g, m;
    while ((m = re.exec(pdfStr))) {
      if (Math.abs(Number(m[1]) - 180) < 1 && Math.abs(Number(m[3]) - 432) < 1 && m[2] === m[4]) out.push(Number(m[2]));
    }
    return out;
  }
  function ytop272(r) { return 756 - r.y - r.s * 0.8; }
  function rects272(pdf) { var out = [], re = /([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+) re S/g, m; while ((m = re.exec(pdf))) out.push([Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])]); return out; }
  // 272A: versión 2.5.49 en los 2 sitios, sin 2.5.48; bundle SIN
  // cambio (firebase.js no se toca en esta versión).
  var crypto272 = require('crypto');
  var bundle272 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js');
  var md5bundle272 = crypto272.createHash('md5').update(bundle272).digest('hex');
  var a272ver = html.includes('Versión 2.5.49') && html.includes('Versión: 2.5.49') && !html.includes('2.5.48');
  var a272bundle = md5bundle272 === '529aad898d1a86b5180220da1d2f4a7c';
  console.log('272A) versión 2.5.49 en 2 sitios, sin 2.5.48:', a272ver, '| bundle 2.5.49 (c3f07760…):', a272bundle);
  // 272B: la firma de la página 1 quedó más abajo, con hueco limpio
  // de 25–35 mm para firmar (2 equipos, caso 266H). (278) La firma
  // de p2 sube de 540/625 a 518/603 por el re-wrap al justificar el
  // texto legal (39 líneas en vez de 41); el hueco limpio sigue en
  // 75 pt y la página 1 no se mueve.
  var c272 = { id: 'CARTA-272', folio: '00042', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', nombre: 'Juan Pérez López', colaborador: '12345', sucursal: 'Polanco', puesto: 'Técnico', area: 'Sistemas', jefe: 'María García', ip: '192.168.1.50', observaciones: 'Sin observaciones', equipos: [{ modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' }, { modelo: 'OptiPlex 7010', marca: 'Dell', serie: 'DEF456', concepto: 'CPU' }] } };
  var pdf272 = await pdfStrOf272(buildPdfCarta(c272));
  var rows272 = pdfTextRows(pdf272);
  var lines272 = sigLines272(pdf272);
  var tit272 = rows272.filter(function (r) { return r.t === 'NOMBRE Y FIRMA DEL USUARIO'; });
  var lastEq272 = rows272.filter(function (r) { return r.t === 'DEF456'; })[0];
  var tablaFin272 = ytop272(lastEq272) - 3 + 16;
  var linea1272 = 756 - lines272[0];
  var titulo1272 = ytop272(tit272[0]);
  var limpio272 = linea1272 - titulo1272 - 10; // hueco título→línea, sin el título
  var nombre272 = rows272.filter(function (r) { return r.t.indexOf('Juan P') === 0 && ytop272(r) > linea1272; })[0];
  var linea2272 = 756 - lines272[1];
  var titulo2272 = ytop272(tit272[1]);
  var b272 = (pdf272.match(/\/Type \/Page[^s]/g) || []).length === 2 &&
    titulo1272 === 326 && linea1272 === 411 && linea1272 - 342 === 69 &&
    limpio272 === 75 && limpio272 >= 71 && limpio272 <= 99 &&
    linea1272 - tablaFin272 === 105 && !!nombre272 && ytop272(nombre272) === linea1272 + 6 &&
    lines272.length === 2 && titulo2272 === 518 && linea2272 === 603 && linea2272 - titulo2272 === 85 && (756 - sigLines272(pdf272)[1]) - ytop272(tit272[1]) - 10 === 75;
  console.log('272B) firma p1 más abajo: título ytop 326, línea ytop 411 (+69 pt vs 342):', titulo1272 === 326 && linea1272 === 411 && linea1272 - 342 === 69, '| hueco limpio título→línea 75 pt (26,5 mm, entre 25 y 35 mm):', limpio272 === 75 && limpio272 >= 71 && limpio272 <= 99, '| tabla→línea 105 pt:', linea1272 - tablaFin272 === 105, '| nombre 6 pt bajo la línea:', !!nombre272 && ytop272(nombre272) === linea1272 + 6, '| 2 páginas y firma p2 también baja (título 518, línea 603, hueco limpio 75):', (pdf272.match(/\/Type \/Page[^s]/g) || []).length === 2 && titulo2272 === 518 && linea2272 === 603 && linea2272 - titulo2272 === 85, '| todo junto:', b272);
  // 272C: el resto del formato de la Carta NO cambió (mismo caso).
  var txt272 = rows272.map(function (r) { return r.t; }).join(' ');
  var rs272 = rects272(pdf272);
  function hasRect272(x, w, h) { return rs272.some(function (r) { return r[0] === x && r[2] === w && r[3] === h; }); }
  function countRect272(x, w, h) { return rs272.filter(function (r) { return r[0] === x && r[2] === w && r[3] === h; }).length; }
  var rowArea272 = rows272.filter(function (r) { return r.t === 'Área:'; });
  var rowJefe272 = rows272.filter(function (r) { return r.t === 'Jefe Directo:'; });
  var c272ok = pdf272.indexOf('FO-SI-10') !== -1 && pdf272.indexOf('FOLIO: 00042') !== -1 &&
    pdf272.indexOf('/ImLapi Do') !== -1 && pdf272.indexOf('0.608 0.733 0.349 rg') !== -1 &&
    txt272.indexOf('Código: FO-SI-10') !== -1 && txt272.indexOf('Versión: 3') !== -1 &&
    txt272.indexOf('Página: 1 de 2') !== -1 && pdf272.indexOf('Página: 2 de 2') !== -1 &&
    txt272.indexOf('Latitude 5420') !== -1 && txt272.indexOf('OptiPlex 7010') !== -1 &&
    txt272.indexOf('RESPONSABILIDADES DEL USUARIO RESGUARDATARIO') !== -1 &&
    txt272.indexOf('presta sus servicios laborales para LAPI S.A. DE C.V.') !== -1 &&
    txt272.indexOf('escritos,electrónicos') !== -1 &&
    txt272.indexOf('Ley Federal de Protección de Datos Personales') !== -1 &&
    (pdf272.match(/NOMBRE Y FIRMA DEL USUARIO/g) || []).length === 2 &&
    hasRect272(146, 184, 22) && hasRect272(410, 166, 44) && countRect272(410, 166, 22) === 2 && hasRect272(36, 540, 22) &&
    rowArea272.length === 1 && rowJefe272.length === 1 && rowArea272[0].y !== rowJefe272[0].y &&
    rows272.some(function (r) { return r.t === 'Sistemas' && r.y === rowArea272[0].y; }) &&
    rows272.some(function (r) { return r.t === 'María García' && r.y === rowJefe272[0].y; });
  console.log('272C) formato intacto: folio, logo, verde #9BBB59, cajas con borde, Área y Jefe Directo separadas, texto legal verbatim, 2 firmas:', c272ok);
  // 272D: con 1 equipo la firma también baja lo mismo; con 10 y
  // con 20 equipos el PDF sigue en 2 páginas (la firma cabe en p1).
  var c272d1 = JSON.parse(JSON.stringify(c272)); c272d1.datos.equipos = c272d1.datos.equipos.slice(0, 1);
  var pdf272d1 = await pdfStrOf272(buildPdfCarta(c272d1));
  var rows272d1 = pdfTextRows(pdf272d1);
  var tit272d1 = rows272d1.filter(function (r) { return r.t === 'NOMBRE Y FIRMA DEL USUARIO'; });
  var d272a = (pdf272d1.match(/\/Type \/Page[^s]/g) || []).length === 2 &&
    ytop272(tit272d1[0]) === 310 && (756 - sigLines272(pdf272d1)[0]) === 395 &&
    (756 - sigLines272(pdf272d1)[0]) - ytop272(tit272d1[0]) - 10 === 75;
  var c272d10 = JSON.parse(JSON.stringify(c272));
  c272d10.datos.equipos = Array.from({ length: 10 }, function (_, i) { return { modelo: 'M' + i, marca: 'Dell', serie: 'S' + i, concepto: 'Laptop' }; });
  var pdf272d10 = await pdfStrOf272(buildPdfCarta(c272d10));
  var d272b = (pdf272d10.match(/\/Type \/Page[^s]/g) || []).length === 2;
  var c272d20 = JSON.parse(JSON.stringify(c272));
  c272d20.datos.equipos = Array.from({ length: 20 }, function (_, i) { return { modelo: 'M' + i, marca: 'Dell', serie: 'S' + i, concepto: 'Laptop' }; });
  var pdf272d20 = await pdfStrOf272(buildPdfCarta(c272d20));
  var d272c = (pdf272d20.match(/\/Type \/Page[^s]/g) || []).length === 2 &&
    (756 - sigLines272(pdf272d20)[0]) === 699;
  console.log('272D) 1 equipo: título 310, línea 395, hueco 75 pt, 2 páginas:', d272a, '| 10 equipos: 2 páginas:', d272b, '| 20 equipos: 2 páginas, línea en 699:', d272c);
  // 272E: el Acuse no se tocó: sigue en 1 página, sin folio.
  var a272e = { id: 'ac272', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', para: 'Beatriz Garduño Dominguez RH - Revolución', de: 'SISTEMAS', anexo: 'Documentacion' } };
  var pdf272e = await pdfStrOf272(buildPdfAcuse(a272e));
  var e272 = (pdf272e.match(/\/Type \/Page[^s]/g) || []).length === 1 && pdf272e.indexOf('FOLIO:') === -1 && pdf272e.indexOf('RECIBE:') !== -1;
  console.log('272E) acuse intacto: 1 página, sin FOLIO, con RECIBE:', e272);


  // 273: serie nueva — firma de la Carta Responsiva TAMBIÉN MÁS ABAJO
  // en la página 2 (2.5.49, a petición de Gerardo: «Puede ser en ambas
  // hojas»). La página 1 queda como en 2.5.48 (hueco limpio 75 pt); la
  // página 2 baja igual: la línea pasa de y0+30 a y0+85, así el hueco
  // limpio título→línea pasa de ~20 pt (7 mm) a 75 pt (26,5 mm) en
  // ambas hojas, con espacio para firmar a mano también el texto
  // legal. El PDF sigue en 2 páginas con 1, 10 y 20 equipos (el texto
  // legal no depende del número de equipos) y el resto del formato
  // no se toca.
  async function pdfStrOf273(blob) { return Buffer.from(await blob.arrayBuffer()).toString('latin1'); }
  function sigLines273(pdfStr) {
    var out = [], re = /([\d.]+) ([\d.]+) m ([\d.]+) ([\d.]+) l S/g, m;
    while ((m = re.exec(pdfStr))) {
      if (Math.abs(Number(m[1]) - 180) < 1 && Math.abs(Number(m[3]) - 432) < 1 && m[2] === m[4]) out.push(Number(m[2]));
    }
    return out;
  }
  function ytop273(r) { return 756 - r.y - r.s * 0.8; }
  // 273A: versión 2.5.49 en los 2 sitios, sin 2.5.48; bundle SIN
  // cambio (firebase.js no se toca en esta versión); gradle 77.
  var crypto273 = require('crypto');
  var bundle273 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js');
  var md5bundle273 = crypto273.createHash('md5').update(bundle273).digest('hex');
  var a273ver = html.includes('Versión 2.5.49') && html.includes('Versión: 2.5.49') && !html.includes('2.5.48') && n271 === 3;
  var gradle273 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var a273gradle = gradle273.indexOf('versionCode 103') !== -1 && gradle273.indexOf('versionName "2.5.49"') !== -1;
  var a273bundle = md5bundle273 === '529aad898d1a86b5180220da1d2f4a7c';
  console.log('273A) versión 2.5.49 en 2 sitios, sin 2.5.48:', a273ver, '| gradle 77 / 2.5.49:', a273gradle, '| bundle 2.5.49 (c3f07760…):', a273bundle);
  // 273B: firma en AMBAS hojas con hueco limpio de 75 pt (2 equipos,
  // mismo caso que 272B).
  var c273 = { id: 'CARTA-273', folio: '00042', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', nombre: 'Juan Pérez López', colaborador: '12345', sucursal: 'Polanco', puesto: 'Técnico', area: 'Sistemas', jefe: 'María García', ip: '192.168.1.50', observaciones: 'Sin observaciones', equipos: [{ modelo: 'Latitude 5420', marca: 'Dell', serie: 'ABC123', concepto: 'Laptop' }, { modelo: 'OptiPlex 7010', marca: 'Dell', serie: 'DEF456', concepto: 'CPU' }] } };
  var pdf273 = await pdfStrOf273(buildPdfCarta(c273));
  var rows273 = pdfTextRows(pdf273);
  var lines273 = sigLines273(pdf273);
  var tit273 = rows273.filter(function (r) { return r.t === 'NOMBRE Y FIRMA DEL USUARIO'; });
  var linea1273 = 756 - lines273[0];
  var titulo1273 = ytop273(tit273[0]);
  var limpio1273 = linea1273 - titulo1273 - 10;
  var linea2273 = 756 - lines273[1];
  var titulo2273 = ytop273(tit273[1]);
  var limpio2273 = linea2273 - titulo2273 - 10;
  var nombre1273 = rows273.filter(function (r) { return r.t.indexOf('Juan P') === 0 && ytop273(r) > linea1273; })[0];
  var nombre2273 = rows273.filter(function (r) { return r.t.indexOf('Juan P') === 0 && ytop273(r) > linea2273; })[0];
  var b273 = (pdf273.match(/\/Type \/Page[^s]/g) || []).length === 2 &&
    lines273.length === 2 && tit273.length === 2 &&
    titulo1273 === 326 && linea1273 === 411 && limpio1273 === 75 &&
    titulo2273 === 518 && linea2273 === 603 && limpio2273 === 75 &&
    limpio1273 >= 71 && limpio1273 <= 99 && limpio2273 >= 71 && limpio2273 <= 99 &&
    !!nombre1273 && ytop273(nombre1273) === linea1273 + 6 &&
    !!nombre2273 && ytop273(nombre2273) === linea2273 + 6;
  console.log('273B) firma en ambas hojas, hueco 75 pt: p1 título 326, línea 411:', titulo1273 === 326 && linea1273 === 411 && limpio1273 === 75, '| p2 título 518, línea 603:', titulo2273 === 518 && linea2273 === 603 && limpio2273 === 75, '| huecos en 25–35 mm:', limpio1273 >= 71 && limpio1273 <= 99 && limpio2273 >= 71 && limpio2273 <= 99, '| nombre 6 pt bajo cada línea:', !!nombre1273 && ytop273(nombre1273) === linea1273 + 6 && !!nombre2273 && ytop273(nombre2273) === linea2273 + 6, '| todo junto:', b273);
  // 273C: la firma de la página 2 no se solapa con el texto legal:
  // (278) la última línea de RESPONSABILIDADES termina en ytop 493
  // (antes 515 por el re-wrap al justificar) y el título de la
  // firma está en 518 (25 pt después); el bloque termina en 616 pt
  // de 720 útiles, sin empujar a una tercera página.
  var idxP2273 = rows273.findIndex(function (r) { return r.t === 'Página: 2 de 2'; });
  var legal273 = rows273.filter(function (r, i) { return i > idxP2273 && ytop273(r) > 60 && r.t !== 'NOMBRE Y FIRMA DEL USUARIO' && r.t.indexOf('Juan P') !== 0 && r.t.indexOf('Página:') !== 0 && r.t.indexOf('RESPONSABILIDADES') !== 0; });
  var lastLegal273 = Math.max.apply(null, legal273.map(ytop273));
  var c273ok = idxP2273 !== -1 && lastLegal273 === 493 && titulo2273 - lastLegal273 === 25 && titulo2273 + 98 === 616 && titulo2273 + 98 <= 720;
  console.log('273C) sin solape: última línea legal ytop 493, título firma 518 (+25 pt):', idxP2273 !== -1 && lastLegal273 === 493 && titulo2273 - lastLegal273 === 25, '| bloque p2 termina en 616 ≤ 720:', titulo2273 + 98 === 616 && titulo2273 + 98 <= 720);
  // 273D: con 1, 10 y 20 equipos el PDF sigue en 2 páginas y la
  // (278) firma de la página 2 queda en el mismo sitio (línea 603); la
  // de la página 1 baja con la tabla (395 / 539 / 699).
  var c273d1 = JSON.parse(JSON.stringify(c273)); c273d1.datos.equipos = c273d1.datos.equipos.slice(0, 1);
  var pdf273d1 = await pdfStrOf273(buildPdfCarta(c273d1));
  var d273a = (pdf273d1.match(/\/Type \/Page[^s]/g) || []).length === 2 && (756 - sigLines273(pdf273d1)[0]) === 395 && (756 - sigLines273(pdf273d1)[1]) === 603;
  var c273d10 = JSON.parse(JSON.stringify(c273));
  c273d10.datos.equipos = Array.from({ length: 10 }, function (_, i) { return { modelo: 'M' + i, marca: 'Dell', serie: 'S' + i, concepto: 'Laptop' }; });
  var pdf273d10 = await pdfStrOf273(buildPdfCarta(c273d10));
  var d273b = (pdf273d10.match(/\/Type \/Page[^s]/g) || []).length === 2 && (756 - sigLines273(pdf273d10)[0]) === 539 && (756 - sigLines273(pdf273d10)[1]) === 603;
  var c273d20 = JSON.parse(JSON.stringify(c273));
  c273d20.datos.equipos = Array.from({ length: 20 }, function (_, i) { return { modelo: 'M' + i, marca: 'Dell', serie: 'S' + i, concepto: 'Laptop' }; });
  var pdf273d20 = await pdfStrOf273(buildPdfCarta(c273d20));
  var d273c = (pdf273d20.match(/\/Type \/Page[^s]/g) || []).length === 2 && (756 - sigLines273(pdf273d20)[0]) === 699 && (756 - sigLines273(pdf273d20)[1]) === 603;
  console.log('273D) 1 equipo: 2 páginas, líneas p1 395 / p2 603:', d273a, '| 10 equipos: 2 páginas, líneas p1 539 / p2 603:', d273b, '| 20 equipos: 2 páginas, líneas p1 699 / p2 603:', d273c);
  // 273E: el resto del formato de la Carta NO cambió y el Acuse
  // sigue intacto (1 página, sin folio).
  var txt273 = rows273.map(function (r) { return r.t; }).join(' ');
  var e273carta = pdf273.indexOf('FO-SI-10') !== -1 && pdf273.indexOf('FOLIO: 00042') !== -1 &&
    pdf273.indexOf('/ImLapi Do') !== -1 && pdf273.indexOf('0.608 0.733 0.349 rg') !== -1 &&
    txt273.indexOf('RESPONSABILIDADES DEL USUARIO RESGUARDATARIO') !== -1 &&
    txt273.indexOf('Ley Federal de Protección de Datos Personales') !== -1 &&
    (pdf273.match(/NOMBRE Y FIRMA DEL USUARIO/g) || []).length === 2;
  var a273e = { id: 'ac273', creadoEn: Date.now(), creadoPor: 'u1', creadoPorNombre: 'Test User', datos: { fecha: '2026-09-01', para: 'Beatriz Garduño Dominguez RH - Revolución', de: 'SISTEMAS', anexo: 'Documentacion' } };
  var pdf273e = await pdfStrOf273(buildPdfAcuse(a273e));
  var e273acuse = (pdf273e.match(/\/Type \/Page[^s]/g) || []).length === 1 && pdf273e.indexOf('FOLIO:') === -1 && pdf273e.indexOf('RECIBE:') !== -1;
  console.log('273E) formato carta intacto (folio, logo, verde, texto legal, 2 firmas):', e273carta, '| acuse intacto: 1 página, sin FOLIO, con RECIBE:', e273acuse);

  // 274: chat "Solucionar problemas" (2.5.49). El usuario escribe el
  // problema con sus palabras; el chat entiende la intención (matcher
  // por palabras, IA solo como ayuda), pregunta lo que falta, corre el
  // diagnóstico en el escritorio y ofrece cada arreglo como botón
  // dentro del chat. En el teléfono guía con pasos manuales.
  // 274A: versión 2.5.49 en 3 sitios (2 visibles + resumen del chat),
  // sin 2.5.48; gradle 78 / 2.5.49; vista, botón de Inicio y las 3
  // sugerencias presentes; ningún diálogo nativo (sin window.confirm,
  // window.alert ni window.prompt); los arreglos piden showConfirm.
  var html274 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle274 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var a274ver = html274.includes('Versión 2.5.49') && html274.includes('Versión: 2.5.49') && !html274.includes('2.5.48') && n271 === 3;
  var a274gradle = gradle274.indexOf('versionCode 103') !== -1 && gradle274.indexOf('versionName "2.5.49"') !== -1;
  var a274vista = html274.indexOf('id="viewSolucionar"') !== -1 && html274.indexOf('id="btnGoSolucionar"') !== -1 &&
    html274.indexOf('id="solChatBox"') !== -1 && html274.indexOf('id="solChatInput"') !== -1 &&
    html274.indexOf('data-sol-sug="lenta"') !== -1 && html274.indexOf('data-sol-sug="impresora"') !== -1 &&
    html274.indexOf('data-sol-sug="programa"') !== -1 &&
    html274.indexOf('Mi PC está lenta') !== -1 && html274.indexOf('No funciona la impresora') !== -1 &&
    html274.indexOf('No abre un programa') !== -1;
  var a274nodial = html274.indexOf('window.confirm') === -1 && html274.indexOf('window.alert') === -1 &&
    html274.indexOf('window.prompt') === -1 && html274.indexOf('showConfirm(def.confirm)') !== -1;
  console.log('274A) versión 2.5.49 en 3 sitios, sin 2.5.48:', a274ver, '| gradle 78 / 2.5.49:', a274gradle, '| vista + botón Inicio + 3 sugerencias:', a274vista, '| sin diálogos nativos, arreglos con showConfirm:', a274nodial);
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
    h274resumen.indexOf('Versión 2.5.49') !== -1;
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

  // 275: chat "Solucionar problemas" MAS LISTO (2.5.49). La IA lleva
  // la conversación (historial + estado en el prompt, decisión
  // estructurada); matcher tolerante a faltas de ortografía; 6
  // intenciones nuevas; escalera de soluciones; respaldo sin IA;
  // seguridad intacta; 3 sugerencias nuevas.
  // 275A: versión 2.5.49 en 3 sitios (2 visibles + resumen del chat),
  // sin 2.5.48; gradle 79 / 2.5.49; vista y las 6 sugerencias;
  // ningún diálogo nativo.
  var html275 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle275 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var a275ver = html275.includes('Versión 2.5.49') && html275.includes('Versión: 2.5.49') && !html275.includes('2.5.48') && n271 === 3;
  var a275gradle = gradle275.indexOf('versionCode 103') !== -1 && gradle275.indexOf('versionName "2.5.49"') !== -1;
  var a275sug = html275.indexOf('data-sol-sug="lenta"') !== -1 && html275.indexOf('data-sol-sug="impresora"') !== -1 &&
    html275.indexOf('data-sol-sug="programa"') !== -1 && html275.indexOf('data-sol-sug="internet"') !== -1 &&
    html275.indexOf('data-sol-sug="sonido"') !== -1 && html275.indexOf('data-sol-sug="pantallaAzul"') !== -1 &&
    html275.indexOf('Sin internet') !== -1 && html275.indexOf('Sin sonido') !== -1 && html275.indexOf('Pantalla azul') !== -1;
  var a275nodial = html275.indexOf('window.confirm') === -1 && html275.indexOf('window.alert') === -1 &&
    html275.indexOf('window.prompt') === -1 && html275.indexOf('showConfirm(def.confirm)') !== -1;
  console.log('275A) versión 2.5.49 en 3 sitios, sin 2.5.48:', a275ver, '| gradle 79 / 2.5.49:', a275gradle, '| 6 sugerencias (3 viejas + internet/sonido/pantalla azul):', a275sug, '| sin diálogos nativos:', a275nodial);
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
    solResumenTexto().indexOf('Sin internet') !== -1 && solResumenTexto().indexOf('Versión 2.5.49') !== -1;
  console.log('275F) teléfono internet (módem/router):', f275a, '| sonido (bocina):', f275b, '| pantalla azul (mdsched):', f275c, '| virus (Examen rápido):', f275d, '| pantalla negra (Win+Ctrl+Mayús+B):', f275e, '| inicio lento (Ctrl+Mayús+Esc):', f275f, '| escritorio internet: diagnóstico real + renovarIp:', f275g, '| renovarIp ejecuta y resumen "Sin internet" 2.5.49:', f275h);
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

  // 276: chat "Solucionar problemas" con revisión EN VIVO (2.5.49).
  // Bucle de agente estilo Claude Code: decidir -> revisar -> leer el
  // resultado -> seguir (máx. 4 rondas, 60 s); la IA decide con el
  // prompt en vivo o el decisor por reglas si no hay clave; lista fija
  // de solo lectura; refresco a pedido; progreso visible.
  // 276A: versión 2.5.49 en 3 sitios (2 visibles + resumen del chat),
  // sin 2.5.48; gradle 80 / 2.5.49; botón de refresco y nota en vivo.
  var html276 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle276 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var a276ver = html276.includes('Versión 2.5.49') && html276.includes('Versión: 2.5.49') && !html276.includes('2.5.48') && n271 === 3;
  var a276gradle = gradle276.indexOf('versionCode 103') !== -1 && gradle276.indexOf('versionName "2.5.49"') !== -1;
  var a276btn = html276.indexOf('id="btnSolRefrescar"') !== -1 && html276.indexOf('Revisa ahora mismo') !== -1 &&
    html276.indexOf('revisar la PC en vivo mientras hablamos') !== -1 && html276.indexOf('SOL_LIVE_IDS') !== -1 &&
    html276.indexOf('solBucleEnVivo') !== -1 && html276.indexOf('SOL_MAX_RONDAS_VIVO = 4') !== -1;
  console.log('276A) versión 2.5.49 en 3 sitios, sin 2.5.48:', a276ver, '| gradle 80 / 2.5.49:', a276gradle, '| botón refresco + nota en vivo + bucle (máx 4 rondas):', a276btn);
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
  console.log('276H) teléfono: guía manual sin bucle:', h276tel, '| escritorio viejo: aviso de actualizar a 2.5.49:', h276viejo, '| servicios: Spooler parado -> reiniciarCola:', h276servOk, '| eventosError con Disk id 7:', h276evOk, '| texto métricas:', h276txt, '| texto procesosTop:', h276txt2, '| proceso del sistema nunca se ofrece cerrar:', h276sysOk);

  // 277: AnyDesk (conectar por ID) + pantalla remota SOLO VER (2.5.49).
  // AnyDesk: validación 9-10 dígitos, enlace anydesk:, conectar en
  // escritorio (IPC) y en teléfono (esquema + copiar ID), botones en
  // Equipos detectados y en la tarjeta. Remoto: señalización
  // offer/answer/ICE con mocks, visor recibe video, consentimiento y
  // detener, SIN canal de control (nunca createDataChannel).
  // 277A: versión 2.5.49 en 3 sitios, gradle 81, desktop 2.5.49,
  // firebase.js y reglas con las dos colecciones nuevas, bundle nuevo.
  var html277 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle277 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var pkgDesk277 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var fb277 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var rules277 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var crypto277 = require('crypto');
  var md5bundle277 = crypto277.createHash('md5').update(fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js')).digest('hex');
  var a277ver = html277.includes('Versión 2.5.49') && html277.includes('Versión: 2.5.49') && !html277.includes('2.5.48') && n271 === 3;
  var a277gradle = gradle277.indexOf('versionCode 103') !== -1 && gradle277.indexOf('versionName "2.5.49"') !== -1;
  var a277desk = pkgDesk277.indexOf('"version": "2.5.49"') !== -1; // (279) escritorio en 2.5.49: esta entrega lo actualiza.
  var a277fb = ['crearSesionRemota', 'obtenerSesionRemota', 'actualizarSesionRemota', 'agregarCandidatoRemoto', 'subscribeSesionRemota', 'subscribeSesionesRemotas', 'registrarConexionAnydesk', 'arrayUnion'].every(function (f) { return fb277.includes(f); });
  var a277rules = rules277.includes('match /sesionesRemotas/{codigo}') && rules277.includes('match /conexionesAnydesk/{id}');
  var a277bundle = md5bundle277 === '529aad898d1a86b5180220da1d2f4a7c';
  console.log('277A) versión 2.5.49 en 3 sitios, sin 2.5.48:', a277ver, '| gradle 81 / 2.5.49:', a277gradle, '| desktop package 2.5.49:', a277desk, '| firebase.js con remoto + anydesk:', a277fb, '| reglas con las 2 colecciones:', a277rules, '| bundle nuevo 2.5.49 (c3f07760…):', a277bundle);
  // 277B: validación y enlace AnyDesk (puros).
  var b277v9 = anydeskValido('123456789') === true;
  var b277v10 = anydeskValido('1234567890') === true;
  var b277vesp = anydeskValido('123 456 789') === true;
  var b277v8 = anydeskValido('12345678') === false;
  var b277v11 = anydeskValido('12345678901') === false;
  var b277vlet = anydeskValido('12345678a') === false;
  var b277vvac = anydeskValido('') === false;
  var b277vnul = anydeskValido(null) === false;
  var b277u9 = anydeskUrl('123456789') === 'anydesk:123456789';
  var b277uesp = anydeskUrl('123 456 789') === 'anydesk:123456789';
  var b277umal = anydeskUrl('123') === '';
  var b277d9 = anydeskDisplay('123456789') === '123 456 789';
  var b277d10 = anydeskDisplay('1234567890') === '1234567890';
  console.log('277B) válido 9:', b277v9, '| válido 10:', b277v10, '| válido con espacios:', b277vesp, '| 8 no:', b277v8, '| 11 no:', b277v11, '| con letra no:', b277vlet, '| vacío no:', b277vvac, '| null no:', b277vnul, '| url 9:', b277u9, '| url con espacios:', b277uesp, '| url inválido vacío:', b277umal, '| display 9 agrupado:', b277d9, '| display 10 tal cual:', b277d10);
  // 277C: conectarAnydesk en escritorio (IPC) y en teléfono (esquema
  // + copiar ID), con registro en conexionesAnydesk.
  cloudUser = { uid: 'u1', nombre: 'Gerardo', email: 'gerardo@checklist.local' };
  var llamadasDesk277 = [];
  var reg277 = [];
  var open277 = [];
  var clip277 = [];
  global.Cloud.registrarConexionAnydesk = async function (d) { reg277.push(d); };
  global.Desktop = { conectarAnydesk: async function (id) { llamadasDesk277.push(id); return { metodo: 'exe' }; } };
  var c277desk = await conectarAnydesk('123456789', { hostname: 'PC-01', equipoId: 'd1' });
  var c277deskOk = c277desk === true && llamadasDesk277.length === 1 && llamadasDesk277[0] === '123456789' &&
    reg277.length === 1 && reg277[0].anydeskId === '123456789' && reg277[0].usuarioUid === 'u1' && reg277[0].origen === 'escritorio';
  var c277mal = await conectarAnydesk('123');
  var c277malOk = c277mal === false && llamadasDesk277.length === 1 && reg277.length === 1;
  delete global.Desktop;
  global.open = function (url) { open277.push(url); return null; };
  global.navigator.clipboard = { writeText: async function (t) { clip277.push(t); } };
  var c277tel = await conectarAnydesk('123456789', { hostname: 'PC-01', equipoId: 'd1' });
  var c277telOk = c277tel === true && open277.length === 1 && open277[0] === 'anydesk:123456789' && clip277.length === 1 && clip277[0] === '123456789' &&
    reg277.length === 2 && reg277[1].origen === 'telefono' && reg277[1].hostname === 'PC-01';
  console.log('277C) escritorio: IPC con el ID + registro:', c277deskOk, '| ID inválido no intenta nada:', c277malOk, '| teléfono: abre anydesk: + copia ID + registro:', c277telOk);
  // 277D: botón «Conectar por AnyDesk» en Equipos detectados y en la
  // tarjeta del equipo (y sus handlers).
  detectados = [
    { id: 'd1', hostname: 'PC-01', marca: 'Dell', modelo: 'Latitude', serie: 'S1', anydeskId: '123456789', anydeskAlias: 'pc@ad', detectadoEn: Date.now(), usado: false },
    { id: 'd2', hostname: 'PC-02', marca: 'HP', modelo: 'ProBook', serie: 'S2', detectadoEn: Date.now(), usado: false }
  ];
  renderDetectados();
  var detHtml277 = document.getElementById('detList').innerHTML;
  var d277btn = detHtml277.indexOf('data-det-anydesk="123456789"') !== -1 && detHtml277.indexOf('Conectar por AnyDesk') !== -1;
  var d277linea = detHtml277.indexOf('AnyDesk: 123 456 789 (pc@ad)') !== -1;
  var d277uno = (detHtml277.match(/data-det-anydesk/g) || []).length === 1;
  cloudRole = 'admin';
  var prep277 = mkPrep({ id: 'p277', equipo: { tipo: 'Laptop', marca: 'Dell', modelo: 'Latitude', serie: 'S1', inventario: '100', hostname: 'PC-01', anydeskId: '123456789', anydeskAlias: '' } });
  var card277 = cardHtml(prep277);
  var d277card = card277.indexOf('data-anydesk="p277"') !== -1 && card277.indexOf('Conectar por AnyDesk') !== -1 && card277.indexOf('AnyDesk: 123 456 789') !== -1;
  var card277sin = cardHtml(mkPrep({ id: 'p278' }));
  var d277cardSin = card277sin.indexOf('data-anydesk') === -1;
  var llamadasDet277 = [];
  global.Desktop = { conectarAnydesk: async function (id) { llamadasDet277.push(id); return { metodo: 'exe' }; } };
  var tAdk277 = { classList: { contains: function () { return false; } }, hasAttribute: function () { return false; }, getAttribute: function () { return null; }, closest: function (sel) { return sel === '[data-det-anydesk]' ? { getAttribute: function () { return '123456789'; } } : null; } };
  document.getElementById('detList')._h.click[0]({ target: tAdk277 });
  await sleep(50);
  var d277clickDet = llamadasDet277.length === 1 && llamadasDet277[0] === '123456789';
  state.preparations.push(prep277);
  var llamadasList277 = [];
  global.Desktop = { conectarAnydesk: async function (id) { llamadasList277.push(id); return { metodo: 'exe' }; } };
  var tList277 = { classList: { contains: function () { return false; } }, hasAttribute: function (a) { return a === 'data-anydesk'; }, getAttribute: function (a) { return a === 'data-anydesk' ? 'p277' : null; }, closest: function (sel) { return sel === '[data-anydesk]' ? { getAttribute: function () { return 'p277'; } } : null; } };
  document.getElementById('list')._h.click[0]({ target: tList277 });
  await sleep(50);
  var d277clickList = llamadasList277.length === 1 && llamadasList277[0] === '123456789';
  console.log('277D) detectados: botón + línea con alias:', d277btn && d277linea, '| solo el equipo con ID tiene botón:', d277uno, '| tarjeta: botón + ID visible:', d277card, '| tarjeta sin ID: sin botón:', d277cardSin, '| clic en detectados conecta:', d277clickDet, '| clic en tarjeta conecta:', d277clickList);
  // 277E: remoto puro: código, config STUN, estados, documento, aviso,
  // disponibilidad de compartir.
  var e277cod = remotoGenerarCodigo();
  var e277codOk = /^\d{6}$/.test(e277cod) && e277cod.charAt(0) !== '0';
  var e277cod2 = remotoGenerarCodigo();
  var e277codDist = e277cod2 !== e277cod || /^\d{6}$/.test(e277cod2);
  var e277val = remotoCodigoValido('123456') === true && remotoCodigoValido('12345') === false && remotoCodigoValido('1234567') === false && remotoCodigoValido('abcdef') === false;
  var cfg277 = remotoPeerConfig();
  var e277stun = cfg277.iceServers.length === 2 && cfg277.iceServers[0].urls === 'stun:stun.l.google.com:19302' && cfg277.iceServers[1].urls === 'stun:stun1.l.google.com:19302';
  var e277noturn = JSON.stringify(cfg277).indexOf('turn:') === -1;
  var e277est = remotoEsEstadoValido('esperando') && remotoEsEstadoValido('activa') && remotoEsEstadoValido('terminada') && !remotoEsEstadoValido('borrada') && !remotoEsEstadoValido('');
  var doc277 = remotoSesionDoc('u1', 'Gerardo', 'PC-01');
  var e277doc = doc277.estado === 'esperando' && doc277.creadorUid === 'u1' && doc277.creadorNombre === 'Gerardo' && doc277.equipo === 'PC-01' && doc277.offer === null && doc277.answer === null && doc277.visorUid === '';
  var e277aviso = remotoAvisoHtml('Axel') === '🔴 Tu pantalla está siendo vista por Axel.';
  global.Desktop = { listarPantallas: async function () { return [{ id: 's0', name: 'Pantalla 1' }]; } };
  var e277puedeSi = remotoPuedeCompartir() === true;
  delete global.Desktop;
  var e277puedeNo = remotoPuedeCompartir() === false;
  console.log('277E) código 6 dígitos sin 0 inicial:', e277codOk, '| segundo código válido:', e277codDist, '| código válido/inválido:', e277val, '| STUN Google x2:', e277stun, '| sin TURN:', e277noturn, '| estados válido/inválido:', e277est, '| documento de sesión:', e277doc, '| aviso de consentimiento:', e277aviso, '| compartir con escritorio sí / sin él no:', e277puedeSi && e277puedeNo);
  // 277F: flujo completo con mocks (compartir -> unirse -> ver -> detener).
  function MockPC277(cfg) {
    this.cfg = cfg; this.tracks = []; this.ontrack = null; this.onicecandidate = null;
    this.localDescription = null; this.remoteDescription = null; this.connectionState = 'connected'; this.closed = false; this._cands = [];
  }
  MockPC277.prototype.addTrack = function (tr, st) { this.tracks.push(tr); };
  MockPC277.prototype.createOffer = async function () { return { type: 'offer', sdp: 'sdp-offer-277' }; };
  MockPC277.prototype.createAnswer = async function () { return { type: 'answer', sdp: 'sdp-answer-277' }; };
  MockPC277.prototype.setLocalDescription = async function (d) { this.localDescription = d; };
  MockPC277.prototype.setRemoteDescription = async function (d) { this.remoteDescription = d; };
  MockPC277.prototype.addIceCandidate = async function (c) { this._cands.push(c); };
  MockPC277.prototype.close = function () { this.closed = true; };
  global.RTCPeerConnection = MockPC277;
  global.navigator.mediaDevices = { getDisplayMedia: async function () { return { getTracks: function () { return [{ kind: 'video', stop: function () {} }]; } }; } };
  var sesiones277 = {};
  var subCb277 = null;
  global.Cloud.crearSesionRemota = async function (s) { sesiones277[s.codigo] = Object.assign({}, s, { iceCreador: [], iceVisor: [] }); };
  global.Cloud.obtenerSesionRemota = async function (c) { return sesiones277[c] || null; };
  global.Cloud.actualizarSesionRemota = async function (c, patch) { Object.assign(sesiones277[c], patch); };
  global.Cloud.agregarCandidatoRemoto = async function (c, lado, cand) { (lado === 'creador' ? sesiones277[c].iceCreador : sesiones277[c].iceVisor).push(cand); };
  global.Cloud.subscribeSesionRemota = function (c, cb) { subCb277 = cb; return function () { subCb277 = null; }; };
  global.Cloud.subscribeSesionesRemotas = function (cb) { cb(Object.keys(sesiones277).map(function (k) { return sesiones277[k]; })); return function () {}; };
  global.Desktop = { listarPantallas: async function () { return [{ id: 's0', name: 'Pantalla 1' }]; }, elegirPantalla: async function () { return true; } };
  remotoAbrir();
  var f277btnSi = document.getElementById('btnRemotoCompartir').disabled === false;
  var f277share = await remotoIniciarCompartir();
  var cod277 = remotoEstado.codigo;
  var pcShare277 = remotoEstado.pc;
  var f277shareOk = f277share === true && /^\d{6}$/.test(cod277) && sesiones277[cod277] && sesiones277[cod277].estado === 'esperando' &&
    sesiones277[cod277].offer && sesiones277[cod277].offer.sdp === 'sdp-offer-277' && pcShare277.tracks.length === 1 &&
    document.getElementById('remotoCodigoPropio').value === cod277 && document.getElementById('remotoEsperando').hidden === false;
  remotoCerrarLocal();
  var f277join = await remotoUnirse(cod277);
  var pcVer277 = remotoEstado.pc;
  var f277joinOk = f277join === true && pcVer277.remoteDescription && pcVer277.remoteDescription.sdp === 'sdp-offer-277' &&
    sesiones277[cod277].answer && sesiones277[cod277].answer.sdp === 'sdp-answer-277' && sesiones277[cod277].estado === 'activa' &&
    sesiones277[cod277].visorNombre === 'Gerardo' && document.getElementById('remotoPanelVer').hidden === false;
  pcVer277.ontrack({ streams: [{ id: 'stream-277' }] });
  var f277video = document.getElementById('remotoVideo').srcObject && document.getElementById('remotoVideo').srcObject.id === 'stream-277';
  var f277stop = await remotoDetener();
  var f277stopOk = f277stop === true && sesiones277[cod277].estado === 'terminada' && pcVer277.closed === true && remotoEstado.rol === null && document.getElementById('remotoPanelVer').hidden === true;
  var f277malCod = await remotoUnirse('12345');
  var f277sinSes = await remotoUnirse('999999');
  var f277red = html277.indexOf('No se pudo conectar; la red bloquea la conexión directa') !== -1;
  console.log('277F) compartir habilitado en escritorio:', f277btnSi, '| compartir crea sesión + offer + track:', f277shareOk, '| unirse: answer + activa + visor:', f277joinOk, '| el visor recibe el video:', f277video, '| detener cierra y marca terminada:', f277stopOk, '| código corto no une:', f277malCod === false, '| código sin sesión no une:', f277sinSes === false, '| aviso de red bloqueada:', f277red);
  // 277G: SIN canal de control: nunca createDataChannel, nunca eventos
  // de mouse/teclado en el código remoto; el visor solo recibe video.
  var g277html = html277.indexOf('createDataChannel') === -1;
  var g277peer = String(remotoCrearPeer).indexOf('createDataChannel') === -1;
  var g277share = String(remotoIniciarCompartir).indexOf('createDataChannel') === -1;
  var g277join = String(remotoUnirse).indexOf('createDataChannel') === -1;
  var g277cambio = String(remotoAlCambiarSesion).indexOf('createDataChannel') === -1;
  var g277mouse = String(remotoUnirse).indexOf('mousemove') === -1 && String(remotoIniciarCompartir).indexOf('keydown') === -1;
  var g277videoEl = html277.indexOf('id="remotoVideo"') !== -1 && html277.indexOf('<video') !== -1;
  var g277sinCanal = typeof pcVer277.createDataChannel === 'undefined';
  console.log('277G) sin createDataChannel en el HTML:', g277html, '| ni en crearPeer:', g277peer, '| ni en compartir:', g277share, '| ni en unirse:', g277join, '| ni en cambios de sesión:', g277cambio, '| sin mouse/teclado en remoto:', g277mouse, '| elemento <video> presente:', g277videoEl, '| el peer del visor no tiene canal:', g277sinCanal);
  // 277H: consentimiento: la PC ve quién la mira; al terminar, se cierra.
  var pcH277 = new MockPC277(remotoPeerConfig());
  remotoEstado = { rol: 'compartir', codigo: '123456', pc: pcH277, stream: null, visorNombre: '', unsub: null, unsubLista: remotoEstado.unsubLista, sesion: null, iceVistos: 0, temporizador: null };
  await remotoAlCambiarSesion({ codigo: '123456', estado: 'activa', visorUid: 'u2', visorNombre: 'Axel', answer: { type: 'answer', sdp: 'sdp-x' }, iceVisor: [{ candidate: 'cand-1', sdpMid: '0', sdpMLineIndex: 0 }] });
  await sleep(50);
  var h277ver = pcH277.remoteDescription && pcH277.remoteDescription.sdp === 'sdp-x' && pcH277._cands.length === 1;
  var h277banner = document.getElementById('remotoVisorNombre').textContent === 'Axel' && document.getElementById('remotoAviso').hidden === false && document.getElementById('remotoEsperando').hidden === true;
  var h277bannerHtml = html277.indexOf('id="remotoAviso"') !== -1 && html277.indexOf('Tu pantalla está siendo vista por') !== -1 && html277.indexOf('id="btnRemotoDetenerCompartir"') !== -1;
  await remotoAlCambiarSesion({ estado: 'terminada' });
  var h277fin = remotoEstado.rol === null && pcH277.closed === true;
  console.log('277H) al unirse el visor: answer + candidato aplicados:', h277ver, '| aviso con el nombre del visor:', h277banner, '| aviso + Detener en el HTML:', h277bannerHtml, '| al terminar se cierra el peer:', h277fin);
  // 277I: el chat «Solucionar problemas» enlaza a la vista remota.
  var i277html = html277.indexOf('data-sol-sug="remoto"') !== -1 && html277.indexOf('Ver la pantalla de esta PC') !== -1 && html277.indexOf('id="btnGoRemoto"') !== -1 && html277.indexOf('Ver pantalla remota') !== -1;
  var tRem277 = { closest: function (sel) { return sel === '[data-sol-sug]' ? { getAttribute: function () { return 'remoto'; }, textContent: '👁️ Ver la pantalla de esta PC' } : null; } };
  document.getElementById('solSugRow')._h.click[0]({ target: tRem277 });
  var i277nav = document.getElementById('viewRemoto').hidden === false && document.getElementById('viewSolucionar').hidden === true;
  console.log('277I) chip remoto + botón en Inicio en el HTML:', i277html, '| el chip lleva a la vista remota:', i277nav);
  // 277J: flujo detector -> nube y reglas de las colecciones nuevas.
  var j277rep = fb277.indexOf('const d = Object.assign({}, info || {});') !== -1;
  var j277exp = fb277.indexOf('crearSesionRemota,') !== -1 && fb277.indexOf('registrarConexionAnydesk,') !== -1;
  var j277regSes = rules277.indexOf('match /sesionesRemotas/{codigo}') !== -1 && rules277.indexOf('creadorUid == request.auth.uid') !== -1 && rules277.indexOf('request.resource.data.visorUid == request.auth.uid') !== -1;
  var j277regAdk = rules277.indexOf('match /conexionesAnydesk/{id}') !== -1 && rules277.indexOf('usuarioUid == request.auth.uid') !== -1;
  console.log('277J) reportDetected pasa el info tal cual (con anydeskId):', j277rep, '| Cloud exporta remoto + anydesk:', j277exp, '| reglas sesiones (creador/visor):', j277regSes, '| reglas conexiones (uid propio):', j277regAdk);

  // 278: PDF de la Carta con el texto legal JUSTIFICADO (2.5.49) +
  // pase Responsiva -> Carta Responsiva con los datos prellenados.
  // Justificación: wrapTextWidth (wrap por ancho real) + operador Tw
  // en assemblePdfOps; las líneas no-últimas de cada párrafo quedan
  // a ambos márgenes y el texto sigue verbatim. Pase: botón en el
  // formulario (visible con los 6 datos) y en cada responsiva
  // llenada; abre la Carta por su vía normal (folio al abrir) y
  // prellena los 6 campos con el mapeo Nombre→nombre,
  // Número→colaborador, Sucursal→sucursal, Puesto→puesto,
  // Jefe→jefe, Área→area.
  // 278A: versión 2.5.49 en 3 sitios, gradle 91, bundle NUEVO 2.5.49
  // (firebase.js con módulos), escritorio en 2.5.49.
  var html278 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle278 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var pkgDesk278 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var fb278 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var crypto278 = require('crypto');
  var md5bundle278 = crypto278.createHash('md5').update(fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js')).digest('hex');
  var a278ver = html278.includes('Versión 2.5.49') && html278.includes('Versión: 2.5.49') && !html278.includes('2.5.48') && n271 === 3;
  var a278gradle = gradle278.indexOf('versionCode 103') !== -1 && gradle278.indexOf('versionName "2.5.49"') !== -1;
  var a278bundle = md5bundle278 === '529aad898d1a86b5180220da1d2f4a7c';
  var a278fbSin = ['getModulos', 'setModulo', 'subscribeModulos'].every(function (f) { return fb278.indexOf(f) !== -1; });
  var a278desk = pkgDesk278.indexOf('"version": "2.5.49"') !== -1;
  console.log('278A) versión 2.5.49 en 3 sitios, sin 2.5.48:', a278ver, '| gradle 82 / 2.5.49:', a278gradle, '| bundle nuevo 2.5.49 (c3f07760…):', a278bundle, '| firebase.js con módulos:', a278fbSin, '| escritorio 2.5.49:', a278desk);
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

  // Helpers 279.
  var MOD279_BTN = { preparar: 'btnGoPreparar', rec: 'btnGoRec', for: 'btnGoFor', mant: 'btnGoMant', resp: 'btnGoResp', alfalab: 'btnGoAlfalab', acuse: 'btnGoAcuse', carta: 'btnGoCarta', solucionar: 'btnGoSolucionar', inventarios: 'btnGoInventarios', remoto: 'btnGoRemoto' };
  function modReset279() {
    global.__modulosDoc = {};
    modulosConfig = null;
    localStorage.removeItem(MODULOS_CACHE_KEY);
    modulosAplicar({});
  }
  function modFireToggle279(id) {
    var h = els['modulosList']._h.click[0];
    var t = { closest: function (sel) { return sel === '[data-modulo-toggle]' ? { getAttribute: function () { return id; } } : null; } };
    h({ target: t });
  }
  // 279A: versión 2.5.49 en 3 sitios, gradle 91, bundle NUEVO
  // (firebase.js con getModulos/setModulo/subscribeModulos) y reglas
  // con config/modulos; escritorio en 2.5.49 (esta entrega lo actualiza).
  var html279 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle279 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var pkgDesk279 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var fb279 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var rules279 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var fbBundle279 = fs.readFileSync(__dirname + '/../www/cloud/firebase.bundle.js', 'utf8');
  var crypto279 = require('crypto');
  var md5bundle279 = crypto279.createHash('md5').update(fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js')).digest('hex');
  var a279ver = html279.includes('Versión 2.5.49') && html279.includes('Versión: 2.5.49') && !html279.includes('2.5.48') && n271 === 3;
  var a279gradle = gradle279.indexOf('versionCode 103') !== -1 && gradle279.indexOf('versionName "2.5.49"') !== -1;
  var a279fb = ['async function getModulos', 'async function setModulo', 'function subscribeModulos', "doc(db, 'config', 'modulos')"].every(function (f) { return fb279.includes(f); }) && fb279.includes('getModulos,') && fb279.includes('setModulo,') && fb279.includes('subscribeModulos,');
  var a279bundle = md5bundle279 === '529aad898d1a86b5180220da1d2f4a7c' && ['getModulos', 'setModulo', 'subscribeModulos'].every(function (f) { return fbBundle279.includes(f); });
  var _rm279 = rules279.indexOf('match /config/modulos');
  var a279rules = _rm279 !== -1 && rules279.slice(_rm279, _rm279 + 200).indexOf('allow create, update: if isAdmin();') !== -1 && rules279.slice(_rm279, _rm279 + 200).indexOf('allow delete: if false;') !== -1;
  var a279desk = pkgDesk279.indexOf('"version": "2.5.49"') !== -1;
  console.log('279A) versión 2.5.49 en 3 sitios, sin 2.5.48:', a279ver, '| gradle 91 / 2.5.49:', a279gradle, '| firebase.js con módulos:', a279fb, '| bundle nuevo 2.5.49 (c3f07760…):', a279bundle, '| reglas config/modulos:', a279rules, '| escritorio 2.5.49:', a279desk);
  // 279B: por defecto TODO activo: 10 módulos, vistas y botones.
  modReset279();
  doLogin('usuario');
  var b279allOn = MODULOS.length === 12 && MODULOS.map(function (m) { return m.id; }).join(',') === 'preparar,rec,for,mant,resp,alfalab,acuse,carta,solucionar,inventarios,mochilas,remoto' &&
    MODULOS.every(function (m) { return moduloActivo(m.id) && VISTA_MODULO[m.vista] === m.id; });
  var b279btns = MODULOS.every(function (m) { var b = document.getElementById(MOD279_BTN[m.id]); return b && b.hidden === false && !b.classList.contains('modulo-off'); });
  var b279alfalab = MODULOS.some(function (m) { return m.id === 'alfalab' && m.vista === 'alfalab' && m.btn === 'btnGoAlfalab' && m.nombre === 'Creación de usuarios de Alfalab'; });
  console.log('279B) por defecto todo activo (10 módulos):', b279allOn, '| 10 botones visibles sin marca:', b279btns, '| alfalab es el décimo:', b279alfalab);
  // 279C: analista: módulo apagado se OCULTA; admin: lo ve atenuado.
  doLogin('usuario');
  showVista('inicio');
  modulosAplicar({ mant: false, remoto: false });
  var c279usu = document.getElementById('btnGoMant').hidden === true && document.getElementById('btnGoRemoto').hidden === true &&
    document.getElementById('btnGoResp').hidden === false && document.getElementById('btnGoCarta').hidden === false &&
    document.getElementById('btnGoPreparar').hidden === false && document.getElementById('btnGoSolucionar').hidden === false;
  doLogin('admin');
  var c279adm = document.getElementById('btnGoMant').hidden === false && document.getElementById('btnGoRemoto').hidden === false &&
    document.getElementById('btnGoMant').classList.contains('modulo-off') && document.getElementById('btnGoRemoto').classList.contains('modulo-off') &&
    !document.getElementById('btnGoResp').classList.contains('modulo-off');
  console.log('279C) analista: mant+remoto ocultos, resto visible:', c279usu, '| admin: los ve atenuados y marcados:', c279adm);
  modReset279();
  // 279D: guarda de ruta: el analista no entra al módulo apagado
  // (ni por botón ni por llamada directa); el admin sí entra.
  doLogin('usuario');
  showVista('inicio');
  modulosAplicar({ mant: false, remoto: false });
  showVista('mant');
  var d279mant = document.getElementById('viewMant').hidden === true && document.getElementById('viewInicio').hidden === false && toastTxt().indexOf('desactivado') !== -1;
  showVista('remoto');
  var d279remoto = document.getElementById('viewRemoto').hidden === true && document.getElementById('viewInicio').hidden === false && toastTxt().indexOf('desactivado') !== -1;
  showVista('resp');
  var d279resp = document.getElementById('viewResp').hidden === false && document.getElementById('viewInicio').hidden === true;
  doLogin('admin');
  showVista('mant');
  var d279adm = document.getElementById('viewMant').hidden === false;
  console.log('279D) guarda: mant bloqueado para analista:', d279mant, '| remoto bloqueado:', d279remoto, '| resp activo entra:', d279resp, '| admin entra a mant:', d279adm);
  modReset279();
  // 279E: panel de módulos: solo admin, 10 filas con su interruptor.
  CLOUD_ENABLED = true;
  doLogin('admin');
  await loadModulos();
  var e279html = document.getElementById('modulosList').innerHTML || '';
  var e279filas = (e279html.match(/data-modulo-toggle="/g) || []).length;
  var e279nombres = ['Por preparar', 'Recibir renta', 'Entrega Renta', 'Mantenimientos Preventivos', 'Responsiva', 'Creación de usuarios de Alfalab', 'Acuse Sistemas', 'Carta Responsiva', 'Solucionar problemas', 'Ver pantalla remota'].every(function (n) { return e279html.indexOf(n) !== -1; });
  modulosAplicar({ carta: false });
  var e279html2 = document.getElementById('modulosList').innerHTML || '';
  var e279carta = e279html2.indexOf('data-modulo-toggle="carta"') !== -1 && e279html2.indexOf('Deshabilitado') !== -1 && e279html2.indexOf('>Activar<') !== -1;
  doLogin('usuario');
  renderModulosPanel();
  var e279usu = (document.getElementById('modulosList').innerHTML || '') === '';
  console.log('279E) panel admin: 10 interruptores:', e279filas === 12, '| 10 nombres:', e279nombres, '| carta apagada se marca y ofrece Activar:', e279carta, '| analista: panel vacío:', e279usu);
  CLOUD_ENABLED = false;
  modReset279();
  // 279F: interruptor: apaga y enciende, persiste en la nube y en caché.
  CLOUD_ENABLED = true;
  doLogin('admin');
  modReset279();
  modFireToggle279('mant');
  await sleep(50);
  var f279off = global.__modulosDoc.mant === false && moduloActivo('mant') === false &&
    JSON.parse(localStorage.getItem(MODULOS_CACHE_KEY) || '{}').mant === false;
  modFireToggle279('mant');
  await sleep(50);
  var f279on = global.__modulosDoc.mant === true && moduloActivo('mant') === true;
  // Apagar uno no toca los demás (merge).
  global.__modulosDoc = { mant: false };
  await window.Cloud.setModulo('resp', false);
  var f279merge = global.__modulosDoc.mant === false && global.__modulosDoc.resp === false;
  console.log('279F) toggle apaga mant (nube + caché):', f279off, '| toggle lo vuelve a encender:', f279on, '| setModulo hace merge:', f279merge);
  CLOUD_ENABLED = false;
  modReset279();
  // 279G: si estaba dentro de un módulo que se apaga, se le saca a Inicio.
  doLogin('usuario');
  modReset279();
  showVista('inicio');
  showVista('mant');
  var g279dentro = document.getElementById('viewMant').hidden === false;
  modulosAplicar({ mant: false });
  var g279fuera = document.getElementById('viewMant').hidden === true && document.getElementById('viewInicio').hidden === false && toastTxt().indexOf('desactivado') !== -1;
  doLogin('admin');
  showVista('mant');
  modulosAplicar({ mant: false });
  var g279adm = document.getElementById('viewMant').hidden === false;
  console.log('279G) analista dentro de mant:', g279dentro, '| al apagarlo sale a Inicio:', g279fuera, '| al admin no se le saca:', g279adm);
  modReset279();
  // 279H: sin conexión, el último estado conocido en localStorage manda;
  // caché corrupta se ignora y todo queda activo.
  CLOUD_ENABLED = false;
  doLogin('usuario');
  localStorage.setItem(MODULOS_CACHE_KEY, JSON.stringify({ resp: false, acuse: false }));
  modulosConfig = null;
  var h279lee = modulosLeerCache() === true && moduloActivo('resp') === false && moduloActivo('acuse') === false && moduloActivo('mant') === true;
  refreshModulosAccess();
  var h279btns = document.getElementById('btnGoResp').hidden === true && document.getElementById('btnGoAcuse').hidden === true && document.getElementById('btnGoMant').hidden === false;
  localStorage.setItem(MODULOS_CACHE_KEY, '{no-json');
  modulosConfig = null;
  var h279corr = modulosLeerCache() === false && moduloActivo('resp') === true;
  console.log('279H) caché sin conexión: resp+acuse apagados, resto activo:', h279lee, '| botones ocultos:', h279btns, '| caché corrupta se ignora:', h279corr);
  modReset279();
  // 279I: suscripción en vivo: al llegar la config, se aplica al instante.
  doLogin('usuario');
  modReset279();
  showVista('inicio');
  var unsub279 = window.Cloud.subscribeModulos(function (d) { modulosAplicar(d); });
  global.__modulosCb({ remoto: false, solucionar: false });
  var i279off = document.getElementById('btnGoRemoto').hidden === true && document.getElementById('btnGoSolucionar').hidden === true && document.getElementById('btnGoResp').hidden === false;
  global.__modulosCb({});
  var i279on = document.getElementById('btnGoRemoto').hidden === false && document.getElementById('btnGoSolucionar').hidden === false;
  unsub279();
  var i279unsub = global.__modulosCb === null;
  console.log('279I) suscripción apaga remoto+solucionar en vivo:', i279off, '| al vaciarse vuelven:', i279on, '| unsubscribe limpia:', i279unsub);
  modReset279();
  CLOUD_ENABLED = false;

  // 280: serie nueva — Creación de usuarios de Alfalab, espejo del
  // módulo de Responsivas: formulario con dos secciones (Usuario nuevo
  // y Usuario de referencia, 5 campos), envío en blanco por WhatsApp
  // con enlace alfalab.html?id=<id>, lista suscrita, compartir WA /
  // correo, Excel, archivar/restaurar, y módulo apagable nº 10.
  // 280A: versión 2.5.49 en 3 sitios, gradle 84, bundle NUEVO
  // (firebase.js con crearUsuarioAlfalab / subscribeUsuariosAlfalab /
  // archivarUsuarioAlfalab) y reglas con /usuariosAlfalab; escritorio
  // en 2.5.49; alfalab.html con los 5 campos en dos secciones.
  var html280 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle280 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var pkgDesk280 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var fb280 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var rules280 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var alfHtml280 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/hosting/public/alfalab.html', 'utf8');
  var fbBundle280 = fs.readFileSync(__dirname + '/../www/cloud/firebase.bundle.js', 'utf8');
  var crypto280 = require('crypto');
  var md5bundle280 = crypto280.createHash('md5').update(fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js')).digest('hex');
  var a280ver = html280.includes('Versión 2.5.49') && html280.includes('Versión: 2.5.49') && !html280.includes('2.5.48') && n271 === 3;
  var a280gradle = gradle280.indexOf('versionCode 103') !== -1 && gradle280.indexOf('versionName "2.5.49"') !== -1;
  var a280fb = ['async function crearUsuarioAlfalab', 'function subscribeUsuariosAlfalab', 'async function archivarUsuarioAlfalab', "collection(db, 'usuariosAlfalab')"].every(function (f) { return fb280.includes(f); }) && fb280.includes('crearUsuarioAlfalab,') && fb280.includes('subscribeUsuariosAlfalab,') && fb280.includes('archivarUsuarioAlfalab,');
  var a280bundle = md5bundle280 === '529aad898d1a86b5180220da1d2f4a7c' && ['crearUsuarioAlfalab', 'subscribeUsuariosAlfalab', 'archivarUsuarioAlfalab'].every(function (f) { return fbBundle280.includes(f); });
  var _ru280 = rules280.indexOf('match /usuariosAlfalab/{id}');
  var a280rules = _ru280 !== -1 && rules280.slice(_ru280, _ru280 + 400).indexOf('allow get: if true;') !== -1 &&
    rules280.slice(_ru280, _ru280 + 1200).indexOf("changedKeys().hasOnly(['datos', 'estado', 'llenadoEn'])") !== -1 &&
    rules280.indexOf("request.resource.data.estado == 'llenada'") !== -1 &&
    rules280.slice(_ru280, _ru280 + 1600).indexOf('request.resource.data.datos.departamento is string') !== -1 &&
    rules280.slice(_ru280, _ru280 + 1600).indexOf('request.resource.data.datos.refNombre is string') !== -1;
  var a280desk = pkgDesk280.indexOf('"version": "2.5.49"') !== -1;
  var a280alf = alfHtml280.indexOf('Creación de usuario de Alfalab') !== -1 &&
    alfHtml280.indexOf('Usuario nuevo') !== -1 && alfHtml280.indexOf('Usuario de referencia') !== -1 &&
    alfHtml280.indexOf('id="nombre"') !== -1 && alfHtml280.indexOf('id="departamento"') !== -1 &&
    alfHtml280.indexOf('id="area"') !== -1 && alfHtml280.indexOf('id="clave"') !== -1 &&
    alfHtml280.indexOf('id="refNombre"') !== -1 &&
    alfHtml280.indexOf("collection('usuariosAlfalab')") !== -1 &&
    alfHtml280.indexOf('Por favor llena tus datos para la creación de tu usuario de Alfalab') !== -1 &&
    alfHtml280.toLowerCase().indexOf('responsiva') === -1;
  console.log('280A) versión 2.5.49 en 3 sitios, sin 2.5.48:', a280ver, '| gradle 84 / 2.5.49:', a280gradle, '| firebase.js con Alfalab:', a280fb, '| bundle nuevo 2.5.49 (128ddd2e…):', a280bundle, '| reglas usuariosAlfalab:', a280rules, '| escritorio 2.5.49:', a280desk, '| alfalab.html 5 campos:', a280alf);
  // 280B: por defecto TODO activo: 10 módulos, alfalab el décimo,
  // botón visible sin marca.
  modReset279();
  doLogin('usuario');
  var b280allOn = MODULOS.length === 12 && MODULOS.map(function (m) { return m.id; }).join(',') === 'preparar,rec,for,mant,resp,alfalab,acuse,carta,solucionar,inventarios,mochilas,remoto' &&
    MODULOS.every(function (m) { return moduloActivo(m.id) && VISTA_MODULO[m.vista] === m.id; });
  var b280btns = MODULOS.every(function (m) { var b = document.getElementById(MOD279_BTN[m.id]); return b && b.hidden === false && !b.classList.contains('modulo-off'); });
  var b280alf = MODULOS.some(function (m) { return m.id === 'alfalab' && m.vista === 'alfalab' && m.btn === 'btnGoAlfalab' && m.view === 'viewAlfalab' && m.nombre === 'Creación de usuarios de Alfalab'; });
  console.log('280B) por defecto todo activo (10 módulos):', b280allOn, '| 10 botones visibles sin marca:', b280btns, '| alfalab es el décimo:', b280alf);
  // 280C: analista: alfalab apagado se OCULTA; admin: lo ve atenuado.
  doLogin('usuario');
  showVista('inicio');
  modulosAplicar({ alfalab: false });
  var c280usu = document.getElementById('btnGoAlfalab').hidden === true &&
    document.getElementById('btnGoResp').hidden === false && document.getElementById('btnGoAcuse').hidden === false;
  doLogin('admin');
  var c280adm = document.getElementById('btnGoAlfalab').hidden === false &&
    document.getElementById('btnGoAlfalab').classList.contains('modulo-off') &&
    !document.getElementById('btnGoResp').classList.contains('modulo-off');
  console.log('280C) analista: alfalab oculto, resto visible:', c280usu, '| admin: lo ve atenuado y marcado:', c280adm);
  modReset279();
  // 280D: guarda de ruta: el analista no entra a alfalab apagado
  // (ni por botón ni por llamada directa); el admin sí entra.
  doLogin('usuario');
  showVista('inicio');
  modulosAplicar({ alfalab: false });
  showVista('alfalab');
  var d280bloq = document.getElementById('viewAlfalab').hidden === true && document.getElementById('viewInicio').hidden === false && toastTxt().indexOf('desactivado') !== -1;
  showVista('resp');
  var d280resp = document.getElementById('viewResp').hidden === false && document.getElementById('viewInicio').hidden === true;
  doLogin('admin');
  showVista('alfalab');
  var d280adm = document.getElementById('viewAlfalab').hidden === false;
  console.log('280D) guarda: alfalab bloqueado para analista:', d280bloq, '| resp activo entra:', d280resp, '| admin entra a alfalab:', d280adm);
  modReset279();
  // 280E: panel de módulos: 10 interruptores con el nombre de Alfalab;
  // apagarlo desde el panel lo marca Deshabilitado y ofrece Activar.
  CLOUD_ENABLED = true;
  doLogin('admin');
  await loadModulos();
  var e280html = document.getElementById('modulosList').innerHTML || '';
  var e280filas = (e280html.match(/data-modulo-toggle="/g) || []).length;
  var e280nombre = e280html.indexOf('Creación de usuarios de Alfalab') !== -1 && e280html.indexOf('data-modulo-toggle="alfalab"') !== -1;
  modulosAplicar({ alfalab: false });
  var e280html2 = document.getElementById('modulosList').innerHTML || '';
  var e280apag = e280html2.indexOf('data-modulo-toggle="alfalab"') !== -1 && e280html2.indexOf('Deshabilitado') !== -1 && e280html2.indexOf('>Activar<') !== -1;
  console.log('280E) panel admin: 10 interruptores:', e280filas === 12, '| nombre y toggle de alfalab:', e280nombre, '| alfalab apagado se marca y ofrece Activar:', e280apag);
  CLOUD_ENABLED = false;
  modReset279();
  // 280F: la vista Alfalab existe en el HTML con sus dos secciones, los
  // 5 campos, el texto de invitación y los 4 botones; el código trae
  // las funciones espejo; alfalab.html se sirve en local (HTTP 200).
  var f280html = html.indexOf('id="btnGoAlfalab"') !== -1 && html.indexOf('Creación de usuarios de Alfalab') !== -1 &&
    html.indexOf('id="viewAlfalab"') !== -1 && html.indexOf('Usuario nuevo') !== -1 &&
    html.indexOf('Usuario de referencia') !== -1 &&
    html.indexOf('id="fAlf-nombre"') !== -1 && html.indexOf('id="fAlf-departamento"') !== -1 &&
    html.indexOf('id="fAlf-area"') !== -1 && html.indexOf('id="fAlf-clave"') !== -1 &&
    html.indexOf('id="fAlf-refnombre"') !== -1 && html.indexOf('id="fAlf-wa"') !== -1 &&
    html.indexOf('id="btnAlfEnviar"') !== -1 && html.indexOf('id="btnAlfBlanco"') !== -1 &&
    html.indexOf('id="btnAlfGuardar"') !== -1 && html.indexOf('id="btnAlfLimpiar"') !== -1 &&
    html.indexOf('Solicitudes enviadas') !== -1 && html.indexOf('id="alfList"') !== -1 &&
    html.indexOf('id="btnAlfVerAnt"') !== -1 && html.indexOf('Ver solicitudes anteriores') !== -1 &&
    html.indexOf('id="alfArchBox"') !== -1 && html.indexOf('id="alfArchList"') !== -1 &&
    html.indexOf('Solicitudes archivadas') !== -1 &&
    html.indexOf('Por favor llena tus datos para la creación de tu usuario de Alfalab') !== -1;
  var f280src = SRC.indexOf('function alfEnviarEnBlanco') !== -1 && SRC.indexOf('function renderAlfList') !== -1 &&
    SRC.indexOf('function alfGuardarExcel') !== -1 && SRC.indexOf('function alfXlsxBlob') !== -1 &&
    SRC.indexOf('function alfCopiarEnlace') !== -1 && SRC.indexOf('function alfEnviarCorreo') !== -1 &&
    SRC.indexOf('function alfCardHtml') !== -1 && SRC.indexOf('function alfArchivar') !== -1 &&
    SRC.indexOf('function alfListClick') !== -1 && SRC.indexOf('alfMostrarArchivadas') !== -1 &&
    SRC.indexOf('data-alf-wa') !== -1 && SRC.indexOf('data-alf-mail') !== -1 &&
    SRC.indexOf('data-alf-xlsx') !== -1 && SRC.indexOf('data-alf-copy') !== -1 &&
    SRC.indexOf('data-alf-archivar') !== -1 && SRC.indexOf('data-alf-restaurar') !== -1 &&
    SRC.indexOf('alfalab.html?id=') !== -1 && SRC.indexOf('ALF_URL_BASE') !== -1 &&
    SRC.indexOf('No hay solicitudes archivadas') !== -1 &&
    SRC.indexOf('¿Archivar esta solicitud? Podrás verla en Solicitudes anteriores.') !== -1 &&
    SRC.indexOf('Por favor llena tus datos para la creación de tu usuario de Alfalab: ') !== -1;
  var http280 = require('http');
  var srv280 = http280.createServer(function (req, res) { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(alfHtml280); });
  await new Promise(function (res2) { srv280.listen(0, '127.0.0.1', res2); });
  var port280 = srv280.address().port;
  var body280 = await new Promise(function (res2, rej) {
    http280.get({ host: '127.0.0.1', port: port280, path: '/alfalab.html' }, function (r) {
      var b = '';
      r.on('data', function (c) { b += c; });
      r.on('end', function () { res2({ status: r.statusCode, body: b }); });
    }).on('error', rej);
  });
  srv280.close();
  var f280served = body280.status === 200 && body280.body.indexOf('Por favor llena tus datos para la creación de tu usuario de Alfalab') !== -1 &&
    body280.body.indexOf('Usuario nuevo') !== -1 && body280.body.indexOf('Usuario de referencia') !== -1;
  console.log('280F) vista + 2 secciones + 5 campos + botones en HTML:', f280html, '| funciones espejo en la app:', f280src, '| alfalab.html servida en local (HTTP 200):', f280served);
  // 280G: sin nube el botón avisa con toast y no abre WhatsApp ni
  // llama a Cloud; con Cloud crea la solicitud (con el nombre del
  // técnico) y abre wa.me al número configurado; sin número cae al
  // chooser con el texto de invitación.
  // (278) reasignó global.open a open278; se restaura el stub 259.
  global.open = function (u) { opened259.push(String(u)); return null; };
  opened259.length = 0;
  document.getElementById('btnAlfBlanco')._h.click[0]();
  var g280sin = opened259.length === 0 && toastTxt().indexOf('necesita conexión a la nube') !== -1;
  doLogin('usuario');
  var cloud280 = [];
  global.Cloud.crearUsuarioAlfalab = async function (nombre) { cloud280.push(nombre); return 'ALF-ABC123'; };
  CLOUD_ENABLED = true;
  opened259.length = 0;
  document.getElementById('fAlf-wa').value = '5512345678';
  var ok280g = await alfEnviarEnBlanco();
  var url280g = opened259.length === 1 ? opened259[0] : '';
  var txt280g = url280g.indexOf('https://wa.me/525512345678?text=') === 0 ? decodeURIComponent(url280g.split('text=')[1]) : '';
  var g280con = ok280g === true && cloud280.length === 1 && cloud280[0] === 'Test User' &&
    opened259.length === 1 && url280g.indexOf('https://wa.me/525512345678?text=') === 0 &&
    txt280g.indexOf('Por favor llena tus datos para la creación de tu usuario de Alfalab: https://checklist-soporte.web.app/alfalab.html?id=ALF-ABC123') === 0 &&
    toastTxt().indexOf('Solicitud creada, enviada al número de WhatsApp.') !== -1;
  opened259.length = 0;
  document.getElementById('fAlf-wa').value = '';
  var ok280g2 = await alfEnviarEnBlanco();
  var url280g2 = opened259.length === 1 ? opened259[0] : '';
  var txt280g2 = url280g2.indexOf('https://wa.me/?text=') === 0 ? decodeURIComponent(url280g2.split('text=')[1]) : '';
  var g280chooser = ok280g2 === true && opened259.length === 1 &&
    txt280g2.indexOf('Por favor llena tus datos para la creación de tu usuario de Alfalab: https://checklist-soporte.web.app/alfalab.html?id=ALF-ABC123') === 0 &&
    toastTxt().indexOf('No hay número de WhatsApp configurado, elige el contacto.') !== -1;
  CLOUD_ENABLED = false;
  console.log('280G) sin nube: no abre WhatsApp y avisa:', g280sin, '| con número crea y abre wa.me:', g280con, '| sin número: chooser con el texto:', g280chooser);
  // 280H: la lista suscrita muestra pendientes y llenadas: la llenada
  // trae los 5 datos y los 3 botones; la pendiente trae Copiar enlace.
  // El usuario normal suscribe solo con su uid.
  var cb280 = null; var uid280 = null;
  global.Cloud.subscribeUsuariosAlfalab = function (cb, uid) { cb280 = cb; uid280 = uid; return function () {}; };
  CLOUD_ENABLED = true;
  cloudAlfUnsub = null;
  showVista('alfalab');
  var h280sub = typeof cb280 === 'function' && uid280 === 'u1';
  var r280pend = { id: 'A1', creadoPor: 'u1', creadoPorNombre: 'Test User', creadoEn: Date.now() - 60000, estado: 'pendiente', datos: null };
  var r280llen = { id: 'A2', creadoPor: 'u1', creadoPorNombre: 'Test User', creadoEn: Date.now(), estado: 'llenada', llenadoEn: Date.now(),
    datos: { nombre: 'Carlos Méndez', departamento: 'Sistemas', area: 'Soporte', clave: 'ALF-042', refNombre: 'Laura Gómez' } };
  cb280([r280pend, r280llen]);
  var list280 = document.getElementById('alfList').innerHTML;
  var h280lista = list280.indexOf('Pendiente') !== -1 && list280.indexOf('Llenada') !== -1 &&
    list280.indexOf('Carlos Méndez') !== -1 && list280.indexOf('Departamento: Sistemas') !== -1 &&
    list280.indexOf('Área: Soporte') !== -1 && list280.indexOf('Clave (usuario): ALF-042') !== -1 &&
    list280.indexOf('Nombre completo (referencia): Laura Gómez') !== -1 &&
    list280.indexOf('data-alf-copy="A1"') !== -1 && list280.indexOf('data-alf-wa="A2"') !== -1 &&
    list280.indexOf('data-alf-mail="A2"') !== -1 && list280.indexOf('data-alf-xlsx="A2"') !== -1 &&
    list280.indexOf('Copiar enlace') !== -1 && list280.indexOf('Compartir por WhatsApp') !== -1 &&
    list280.indexOf('Enviar por correo') !== -1 && list280.indexOf('Guardar en Excel') !== -1 &&
    list280.indexOf('data-alf-xlsx') < list280.indexOf('data-alf-copy');
  console.log('280H) suscribe con uid propio:', h280sub, '| lista con pendiente y llenada (5 datos):', h280lista);
  // 280I: el dispatch delegado de la lista: copiar el enlace de una
  // pendiente, compartir por WhatsApp y por correo una llenada, y
  // guardar su Excel (.xlsx real con los 5 datos); al llegar el
  // llenado, la tarjeta se actualiza sola.
  function clickAlf280(attr, id) {
    var t = { classList: { contains() { return false; } },
      closest(sel) { return sel === '[' + attr + ']' ? { getAttribute(a) { return id; } } : null; },
      hasAttribute(a) { return a === attr; },
      getAttribute(a) { return id; } };
    els['alfList']._h.click[0]({ target: t });
  }
  // (277) dejó un stub de navigator.clipboard: con él, copiar va al
  // portapapeles; sin él, cae al chooser wa.me (como 263E).
  var nClip280 = clip277.length;
  opened259.length = 0;
  clickAlf280('data-alf-copy', 'A1');
  var i280copyClip = clip277.length === nClip280 + 1 && clip277[clip277.length - 1] === 'https://checklist-soporte.web.app/alfalab.html?id=A1' && opened259.length === 0;
  global.navigator.clipboard = undefined;
  opened259.length = 0;
  clickAlf280('data-alf-copy', 'A1');
  var url280copy = opened259.length === 1 ? opened259[0] : '';
  var i280copy = opened259.length === 1 && url280copy.indexOf('https://wa.me/?text=') === 0 &&
    decodeURIComponent(url280copy.split('text=')[1]).indexOf('https://checklist-soporte.web.app/alfalab.html?id=A1') !== -1;
  opened259.length = 0;
  clickAlf280('data-alf-wa', 'A2');
  var wa280 = opened259.length === 1 && opened259[0].indexOf('https://wa.me/?text=') === 0 ? decodeURIComponent(opened259[0].split('text=')[1]) : '';
  var i280wa = opened259.length === 1 && wa280.indexOf('Creación de usuario de Alfalab — Checklist de Soporte') !== -1 &&
    wa280.indexOf('Nombre Completo: Carlos Méndez') !== -1 && wa280.indexOf('Departamento: Sistemas') !== -1 &&
    wa280.indexOf('Área: Soporte') !== -1 && wa280.indexOf('Clave (usuario): ALF-042') !== -1 &&
    wa280.indexOf('Nombre completo (referencia): Laura Gómez') !== -1;
  global.location.href = '';
  clickAlf280('data-alf-mail', 'A2');
  var mail280 = global.location.href;
  var i280mail = mail280.indexOf('mailto:?subject=Creaci%C3%B3n%20de%20usuario%20de%20Alfalab%3A%20Carlos%20M%C3%A9ndez') === 0 &&
    decodeURIComponent(mail280.split('&body=')[1]).indexOf('Nombre Completo: Carlos Méndez') !== -1 &&
    decodeURIComponent(mail280.split('&body=')[1]).indexOf('Clave (usuario): ALF-042') !== -1;
  global.location.href = '';
  var blob280 = alfXlsxBlob(r280llen);
  var txt280xlsx = Buffer.from(await blob280.arrayBuffer()).toString('utf8');
  var i280blob = txt280xlsx.indexOf('Carlos Méndez') !== -1 && txt280xlsx.indexOf('Sistemas') !== -1 &&
    txt280xlsx.indexOf('Soporte') !== -1 && txt280xlsx.indexOf('ALF-042') !== -1 &&
    txt280xlsx.indexOf('Laura Gómez') !== -1 &&
    txt280xlsx.indexOf('Nombre Completo') !== -1 && txt280xlsx.indexOf('Departamento') !== -1 &&
    txt280xlsx.indexOf('Clave (usuario)') !== -1;
  clickAlf280('data-alf-xlsx', 'A2');
  await sleep(50);
  var i280xlsx = i280blob && toastTxt().indexOf('Excel descargado: alfalab-carlos-m-ndez.xlsx') !== -1;
  var r280pendLlen = { id: 'A1', creadoPor: 'u1', creadoPorNombre: 'Test User', creadoEn: Date.now() - 60000, estado: 'llenada', llenadoEn: Date.now(),
    datos: { nombre: 'Ana Ruiz', departamento: 'Ventas', area: 'RH', clave: 'ALF-007', refNombre: 'Luis Torres' } };
  cb280([r280pendLlen, r280llen]);
  var list280b = document.getElementById('alfList').innerHTML;
  var i280vivo = list280b.indexOf('data-alf-copy="A1"') === -1 && list280b.indexOf('Ana Ruiz') !== -1 &&
    list280b.indexOf('data-alf-wa="A1"') !== -1 && list280b.indexOf('data-alf-xlsx="A1"') !== -1;
  console.log('280I) copiar enlace de pendiente (portapapeles):', i280copyClip, '| copiar enlace (chooser wa.me):', i280copy, '| WhatsApp de llenada:', i280wa, '| correo de llenada:', i280mail, '| Excel .xlsx con los 5 datos:', i280xlsx, '| al llenarse se actualiza sola:', i280vivo);
  // 280J: archivar pide confirmación: si dice que no, no archiva; si
  // dice que sí, llama a Cloud y al llegar por suscripción la tarjeta
  // sale de la principal y entra en archivadas; restaurar la devuelve.
  global.Cloud.archivarUsuarioAlfalab = async function (id, arch) { (global.__arch280 = global.__arch280 || []).push([id, arch]); return true; };
  global.__arch280 = [];
  cloudAlfUnsub = null;
  CLOUD_ENABLED = true;
  showVista('alfalab');
  var r280arch = { id: 'A3', creadoPor: 'u1', creadoPorNombre: 'Test User', creadoEn: Date.now() - 120000, estado: 'llenada', llenadoEn: Date.now() - 120000,
    archivado: true, archivadoEn: Date.now() - 10000,
    datos: { nombre: 'Ana Ruiz', departamento: 'Ventas', area: 'RH', clave: 'ALF-007', refNombre: 'Luis Torres' } };
  cb280([r280pend, r280llen, r280arch]);
  var list280j = document.getElementById('alfList').innerHTML;
  var j280main = list280j.indexOf('data-alf-archivar="A1"') !== -1 && list280j.indexOf('data-alf-archivar="A2"') !== -1 &&
    list280j.indexOf('A3') === -1 && list280j.indexOf('Ana Ruiz') === -1 &&
    list280j.indexOf('Carlos Méndez') !== -1 && list280j.indexOf('Pendiente') !== -1 &&
    document.getElementById('alfArchBox').hidden === true && document.getElementById('alfArchList').innerHTML === '';
  document.getElementById('btnAlfVerAnt')._h.click[0]();
  var arch280 = document.getElementById('alfArchList').innerHTML;
  var j280arch = document.getElementById('alfArchBox').hidden === false &&
    arch280.indexOf('Ana Ruiz') !== -1 && arch280.indexOf('Llenada') !== -1 && arch280.indexOf('Archivada') !== -1 &&
    arch280.indexOf('Departamento: Ventas') !== -1 && arch280.indexOf('Clave (usuario): ALF-007') !== -1 &&
    arch280.indexOf('data-alf-restaurar="A3"') !== -1 &&
    arch280.indexOf('data-alf-wa="A3"') !== -1 && arch280.indexOf('data-alf-xlsx="A3"') !== -1 &&
    document.getElementById('alfList').innerHTML.indexOf('A3') === -1;
  function clickAlf280b(attr, id, listId) {
    var t = { classList: { contains() { return false; } },
      closest(sel) { return sel === '[' + attr + ']' ? { getAttribute(a) { return id; } } : null; },
      hasAttribute(a) { return a === attr; },
      getAttribute(a) { return id; } };
    els[listId || 'alfList']._h.click[0]({ target: t });
  }
  global.__arch280 = [];
  clickAlf280b('data-alf-archivar', 'A2');
  await sleep(10);
  var msg280j = document.getElementById('confirmMsg').textContent || '';
  var j280preg = msg280j.indexOf('¿Archivar esta solicitud? Podrás verla en Solicitudes anteriores.') !== -1;
  answerConfirm(false);
  await sleep(10);
  var j280no = global.__arch280.length === 0;
  clickAlf280b('data-alf-archivar', 'A2');
  await sleep(10);
  answerConfirm(true);
  await sleep(50);
  var j280si = global.__arch280.length === 1 && global.__arch280[0][0] === 'A2' && global.__arch280[0][1] === true &&
    toastTxt().indexOf('Solicitud archivada.') !== -1;
  var r280llenArch = Object.assign({}, r280llen, { archivado: true, archivadoEn: Date.now() });
  cb280([r280pend, r280llenArch, r280arch]);
  var list280jd = document.getElementById('alfList').innerHTML;
  var arch280d = document.getElementById('alfArchList').innerHTML;
  var j280mueve = list280jd.indexOf('A2') === -1 && list280jd.indexOf('Carlos Méndez') === -1 &&
    list280jd.indexOf('data-alf-archivar="A1"') !== -1 &&
    arch280d.indexOf('Carlos Méndez') !== -1 && arch280d.indexOf('data-alf-restaurar="A2"') !== -1 &&
    arch280d.indexOf('Archivada') !== -1;
  clickAlf280b('data-alf-restaurar', 'A2', 'alfArchList');
  await sleep(50);
  var j280rest = global.__arch280.length === 2 && global.__arch280[1][0] === 'A2' && global.__arch280[1][1] === false &&
    toastTxt().indexOf('Solicitud restaurada.') !== -1;
  cb280([r280pend, r280llen, r280arch]);
  var list280jr = document.getElementById('alfList').innerHTML;
  var j280vuelve = list280jr.indexOf('Carlos Méndez') !== -1 && list280jr.indexOf('data-alf-archivar="A2"') !== -1;
  console.log('280J) lista principal solo activas con Archivar:', j280main, '| toggle muestra archivada con datos y Restaurar:', j280arch, '| confirmación pedida:', j280preg, '| No no archiva:', j280no, '| Sí archiva y avisa:', j280si, '| sale de principal y entra en archivadas:', j280mueve, '| restaurar vuelve a la principal:', j280rest && j280vuelve);
  CLOUD_ENABLED = false;
  modReset279();
  // 280K: el formulario directo del técnico sigue el patrón de
  // Responsivas: validación de los 5 campos, Enviar por WhatsApp con
  // número, Guardar y cerrar con borrador que se restaura al reabrir,
  // y Limpiar que vacía y borra el borrador sin tocar el número.
  var ids280 = ['fAlf-nombre', 'fAlf-departamento', 'fAlf-area', 'fAlf-clave', 'fAlf-refnombre'];
  var vals280 = ['Carlos Méndez', 'Sistemas', 'Soporte', 'ALF-042', 'Laura Gómez'];
  function setAlf280(vals) {
    ids280.forEach(function (id, k) { document.getElementById(id).value = vals[k]; });
  }
  document.getElementById('fAlf-wa').value = '5512345678';
  // El número se guarda en localStorage al teclear (evento input),
  // como en el teléfono real; así alfCargarWa lo restaura al reabrir.
  document.getElementById('fAlf-wa')._h.input[0]({ target: document.getElementById('fAlf-wa') });
  setAlf280(['Carlos Méndez', 'Sistemas', 'Soporte', 'ALF-042', '']);
  opened259.length = 0;
  document.getElementById('btnAlfEnviar')._h.click[0]();
  var k280falla = opened259.length === 0 && toastTxt().indexOf('Faltan: Nombre completo (referencia).') !== -1;
  setAlf280(vals280);
  opened259.length = 0;
  document.getElementById('btnAlfEnviar')._h.click[0]();
  var wa280k = opened259.length === 1 && opened259[0].indexOf('https://wa.me/525512345678?text=') === 0 ? decodeURIComponent(opened259[0].split('text=')[1]) : '';
  var k280enviar = opened259.length === 1 && wa280k.indexOf('Creación de usuario de Alfalab — Checklist de Soporte') !== -1 &&
    wa280k.indexOf('Nombre Completo: Carlos Méndez') !== -1 && wa280k.indexOf('Departamento: Sistemas') !== -1 &&
    wa280k.indexOf('Área: Soporte') !== -1 && wa280k.indexOf('Clave (usuario): ALF-042') !== -1 &&
    wa280k.indexOf('Nombre completo (referencia): Laura Gómez') !== -1;
  var k280limpio = ids280.every(function (id) { return document.getElementById(id).value === ''; }) &&
    global.localStorage.getItem('checklist-soporte-alf-borrador-v1') === null;
  setAlf280(vals280);
  document.getElementById('btnAlfGuardar')._h.click[0]();
  var borr280k = null;
  try { borr280k = JSON.parse(global.localStorage.getItem('checklist-soporte-alf-borrador-v1') || 'null'); } catch (e) { borr280k = null; }
  var k280guardar = !!borr280k && borr280k['fAlf-nombre'] === 'Carlos Méndez' && borr280k['fAlf-clave'] === 'ALF-042' && toastTxt().indexOf('Solicitud guardada') !== -1;
  showVista('alfalab');
  var k280restaura = document.getElementById('fAlf-nombre').value === 'Carlos Méndez' && document.getElementById('fAlf-refnombre').value === 'Laura Gómez';
  document.getElementById('btnAlfLimpiar')._h.click[0]();
  var k280limpiar = ids280.every(function (id) { return document.getElementById(id).value === ''; }) &&
    global.localStorage.getItem('checklist-soporte-alf-borrador-v1') === null &&
    document.getElementById('fAlf-wa').value === '5512345678';
  console.log('280K) validación fallida no abre WhatsApp:', k280falla, '| envío WA con número y 5 campos:', k280enviar, '| tras enviar limpia y borra borrador:', k280limpio, '| Guardar y cerrar guarda borrador:', k280guardar, '| al reabrir se restaura:', k280restaura, '| Limpiar vacía, borra borrador y conserva número:', k280limpiar);

  // 281: serie nueva — pista bajo «Usuario de referencia» en el
  // formulario de Alfalab (app y página pública): el usuario existente
  // para copiar sus permisos. Nada más cambia.
  // 281A: versión 2.5.49 en 3 sitios, gradle 85, pista en ambos HTML.
  var html281 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle281 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var alfHtml281 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/hosting/public/alfalab.html', 'utf8');
  var HINT281 = '(Coloca el usuario existente para copiar sus permisos)';
  var a281ver = html281.includes('Versión 2.5.49') && html281.includes('Versión: 2.5.49') && !html281.includes('2.5.48') && (html281.match(/2\.5\.49/g) || []).length === 3;
  var a281gradle = gradle281.indexOf('versionCode 103') !== -1 && gradle281.indexOf('versionName "2.5.49"') !== -1;
  var _h281 = html281.indexOf('<b>Usuario de referencia</b>');
  var a281app = _h281 !== -1 && html281.slice(_h281, _h281 + 200).indexOf('<div class="share-note">' + HINT281 + '</div>') !== -1 &&
    (html281.match(/Coloca el usuario existente para copiar sus permisos/g) || []).length === 1;
  var _a281 = alfHtml281.indexOf('<h3 class="grp">Usuario de referencia</h3>');
  var a281pub = _a281 !== -1 && alfHtml281.slice(_a281, _a281 + 200).indexOf('<p class="hint">' + HINT281 + '</p>') !== -1 &&
    (alfHtml281.match(/Coloca el usuario existente para copiar sus permisos/g) || []).length === 1;
  var a281campos = ['id="fAlf-nombre"', 'id="fAlf-departamento"', 'id="fAlf-area"', 'id="fAlf-clave"', 'id="fAlf-refnombre"'].every(function (f) { return html281.includes(f); }) &&
    ['id="nombre"', 'id="departamento"', 'id="area"', 'id="clave"', 'id="refNombre"'].every(function (f) { return alfHtml281.includes(f); });
  console.log('281A) versión 2.5.49 en 3 sitios, sin 2.5.48:', a281ver, '| gradle 85 / 2.5.49:', a281gradle, '| pista en la app (share-note bajo Usuario de referencia):', a281app, '| pista en alfalab.html (hint bajo el h3):', a281pub, '| los 5 campos intactos en ambos:', a281campos);
  // 282: equipos detectados por estado + BitLocker + limpiar menú
  // Inicio de Windows 11.
  // 282A: versión 2.5.49 en 3 sitios, gradle 86, escritorio 2.5.49,
  // bundle nuevo con setDetectadoEstado, reglas detectados ya permiten
  // leer/escribir a usuarios activos (sin cambio de reglas).
  var html282 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle282 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var fb282 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var rules282 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var pkg282 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var crypto282 = require('crypto');
  var md5bundle282 = crypto282.createHash('md5').update(fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js')).digest('hex');
  var a282ver = html282.includes('Versión 2.5.49') && html282.includes('Versión: 2.5.49') && !html282.includes('2.5.48') && (html282.match(/2\.5\.49/g) || []).length === 3;
  var a282gradle = gradle282.indexOf('versionCode 103') !== -1 && gradle282.indexOf('versionName "2.5.49"') !== -1;
  var a282desk = pkg282.indexOf('"version": "2.5.49"') !== -1;
  var a282bundle = md5bundle282 === '529aad898d1a86b5180220da1d2f4a7c' && fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js', 'utf8').includes('setDetectadoEstado');
  var a282fb = fb282.includes('async function setDetectadoEstado') && fb282.includes("estadoActualizadoEn") && fb282.includes("estadoActualizadoPor");
  var a282rules = rules282.includes('allow list, get: if isActive() && (isAdmin() || resource.data.creadoPor == request.auth.uid);');
  console.log('282A) versión 2.5.49 en 3 sitios, sin 2.5.48:', a282ver, '| gradle 86 / 2.5.49:', a282gradle, '| escritorio 2.5.49:', a282desk, '| bundle nuevo con setDetectadoEstado:', a282bundle, '| firebase.js setDetectadoEstado:', a282fb, '| reglas detectados propio/admin (283):', a282rules);

  // 282B: principal = más reciente, sin duplicar; resto agrupado por
  // estado con contadores; sin estado = pendiente; usados fuera.
  var ahora282 = Date.now();
  function det282(id, host, mins, estado, extra) {
    return Object.assign({ id: id, hostname: host, marca: 'Dell', modelo: 'Pro 14', serie: id, tipo: 'Laptop', cpu: 'i7', ramGB: 16, discoGB: 512, so: 'Windows 11 Pro', usado: false, detectadoEn: ahora282 - mins * 60000, detectadoPor: 'Gerardo' }, estado ? { estado: estado } : {}, extra || {});
  }
  var lista282 = [
    det282('D-VIEJO-SIN', 'PC-SIN-ESTADO', 50, null),
    det282('D-GUARD', 'PC-GUARDADA', 40, 'guardado'),
    det282('D-ENTR', 'PC-ENTREGADA', 30, 'entregado'),
    det282('D-PEND', 'PC-PENDIENTE', 20, 'pendiente'),
    det282('D-NUEVO', 'PC-NUEVA-282', 1, 'pendiente'),
    det282('D-USADO', 'PC-USADA-282', 0, 'pendiente', { usado: true })
  ];
  var ag282 = agruparDetectados(lista282);
  var b282principal = ag282.principal && ag282.principal.id === 'D-NUEVO' && ag282.total === 5;
  var b282grupos = ag282.grupos.pendiente.map(function (d) { return d.id; }).join(',') === 'D-PEND,D-VIEJO-SIN' &&
    ag282.grupos.guardado.length === 1 && ag282.grupos.guardado[0].id === 'D-GUARD' &&
    ag282.grupos.entregado.length === 1 && ag282.grupos.entregado[0].id === 'D-ENTR';
  var b282sinEstado = detEstado({}) === 'pendiente' && detEstado({ estado: 'raro' }) === 'pendiente' && detEstado({ estado: 'guardado' }) === 'guardado';
  detectados = lista282;
  renderDetectados();
  var htmlDet282 = document.getElementById('detList').innerHTML;
  var b282html = htmlDet282.indexOf('🆕 Recién detectado') !== -1 &&
    (htmlDet282.match(/PC-NUEVA-282/g) || []).length === 1 &&
    htmlDet282.indexOf('Pendientes (2)') !== -1 && htmlDet282.indexOf('Guardados (1)') !== -1 && htmlDet282.indexOf('Entregados (1)') !== -1 &&
    htmlDet282.indexOf('PC-USADA-282') === -1 &&
    htmlDet282.indexOf('data-det-estado="D-NUEVO"') !== -1;
  var idxPrincipal282 = htmlDet282.indexOf('PC-NUEVA-282');
  var b282orden = idxPrincipal282 !== -1 && idxPrincipal282 < htmlDet282.indexOf('Pendientes (2)') &&
    htmlDet282.indexOf('Pendientes (2)') < htmlDet282.indexOf('Guardados (1)') &&
    htmlDet282.indexOf('Guardados (1)') < htmlDet282.indexOf('Entregados (1)');
  renderMantDetectados();
  var htmlMant282 = document.getElementById('mantDetList').innerHTML;
  var b282mant = htmlMant282.indexOf('🆕 Recién detectado') !== -1 && htmlMant282.indexOf('Pendientes (2)') !== -1 &&
    htmlMant282.indexOf('data-mant-det-use="D-NUEVO"') !== -1 && (htmlMant282.match(/PC-NUEVA-282/g) || []).length === 1;
  console.log('282B) principal es el más reciente (usado fuera):', b282principal, '| resto agrupado por estado:', b282grupos, '| sin estado o inválido = pendiente:', b282sinEstado, '| HTML principal único + contadores:', b282html, '| orden principal/Pendientes/Guardados/Entregados:', b282orden, '| mant mismo agrupado:', b282mant);

  // 282C: cambio de estado desde la tarjeta (principal y grupo),
  // sincronización simulada a Firestore y estado inválido rechazado.
  doLogin('usuario');
  CLOUD_ENABLED = true;
  var estados282 = [];
  global.Cloud.setDetectadoEstado = async function (id, estado, por) { estados282.push([id, estado, por]); };
  function clickEstado282(id, estado) {
    document.getElementById('detList')._h.click[0]({ target: { closest: function (sel) {
      return sel === '[data-det-estado]' ? { getAttribute: function (a) { return a === 'data-estado' ? estado : id; } } : null;
    } } });
  }
  clickEstado282('D-NUEVO', 'guardado');
  await sleep(20);
  var c282principal = detectados.find(function (d) { return d.id === 'D-NUEVO'; }).estado === 'guardado' &&
    estados282.length === 1 && estados282[0][0] === 'D-NUEVO' && estados282[0][1] === 'guardado' && !!estados282[0][2];
  var htmlTras282 = document.getElementById('detList').innerHTML;
  var c282siguePrincipal = (htmlTras282.match(/PC-NUEVA-282/g) || []).length === 1 &&
    htmlTras282.indexOf('PC-NUEVA-282') < htmlTras282.indexOf('Pendientes (2)') &&
    htmlTras282.indexOf('aria-pressed="true">Guardado') !== -1;
  clickEstado282('D-PEND', 'entregado');
  await sleep(20);
  var c282grupo = detectados.find(function (d) { return d.id === 'D-PEND'; }).estado === 'entregado' &&
    estados282.length === 2 && estados282[1][1] === 'entregado' &&
    document.getElementById('detList').innerHTML.indexOf('Entregados (2)') !== -1;
  var okInvalido282 = await cloudSetDetectadoEstado('D-PEND', 'borrado');
  var c282invalido = okInvalido282 === false && estados282.length === 2 &&
    detectados.find(function (d) { return d.id === 'D-PEND'; }).estado === 'entregado';
  // Llega un equipo más nuevo: el principal anterior baja a su grupo.
  detectados = lista282.concat([det282('D-MAS-NUEVO', 'PC-MAS-NUEVA', 0, 'pendiente')]);
  renderDetectados();
  var htmlNuevo282 = document.getElementById('detList').innerHTML;
  var c282rota = htmlNuevo282.indexOf('PC-MAS-NUEVA') < htmlNuevo282.indexOf('Pendientes') &&
    htmlNuevo282.indexOf('Guardados (2)') !== -1 && (htmlNuevo282.match(/PC-NUEVA-282/g) || []).length === 1;
  console.log('282C) principal cambia a guardado y sincroniza:', c282principal, '| sigue principal sin duplicar, botón marcado:', c282siguePrincipal, '| grupo pendiente→entregado sincroniza y reconta:', c282grupo, '| estado inválido rechazado sin sincronizar:', c282invalido, '| equipo más nuevo rota principal y anterior baja a Guardados:', c282rota);

  // 282D: redetección sin reiniciar estado (firebase.js lee el
  // documento previo; con estado válido no viaja `estado` en el merge;
  // nuevo o sin estado nace pendiente).
  var d282lee = fb282.includes("const snap = await getDoc(doc(db, 'detectados', String(d.id)))") &&
    fb282.includes('DET_ESTADOS_VALIDOS.indexOf(snap.data().estado)');
  var d282preserva = fb282.includes('delete d.estado;') && fb282.includes('delete d.estadoActualizadoEn;') &&
    fb282.includes('delete d.estadoActualizadoPor;');
  var d282nuevo = fb282.includes("d.estado = 'pendiente';") &&
    fb282.includes("return setDoc(doc(db, 'detectados', String(d.id)), d, { merge: true })");
  console.log('282D) reportDetected lee estado previo:', d282lee, '| con estado válido no lo sobrescribe (delete en merge):', d282preserva, '| nuevo/sin estado nace pendiente, merge intacto:', d282nuevo);

  // 282E: BitLocker en tarjeta, texto compartido y observaciones de
  // mantenimiento; no verificado nunca dice desactivado.
  var blOn282 = { disponible: true, activado: true, estadoProteccion: 'activada', estadoVolumen: 'cifrado', porcentajeCifrado: 100, volumen: 'C:', fuente: 'Get-BitLockerVolume', requiereAdmin: false, detalle: 'FullyEncrypted' };
  var dBl282 = det282('D-BL', 'PC-BITLOCKER', 1, 'pendiente', { detalles: { bitlocker: blOn282, impresora: 'HP LaserJet Pro' } });
  var e282on = bitlockerLine(dBl282) === 'BitLocker: Activado · Protección activada · 100% cifrado · C:';
  var e282off = bitlockerLine({ detalles: { bitlocker: { disponible: true, activado: false, estadoProteccion: 'desactivada', estadoVolumen: 'descifrado', porcentajeCifrado: 0, volumen: 'C:' } } }) === 'BitLocker: Desactivado · 0% cifrado · C:';
  var e282parcial = bitlockerLine({ detalles: { bitlocker: { disponible: true, activado: true, estadoProteccion: 'activada', estadoVolumen: 'cifrando', porcentajeCifrado: 47, volumen: 'C:' } } }) === 'BitLocker: Activado · Protección activada · cifrando · 47% cifrado · C:';
  var lineaNoVer282 = bitlockerLine({ detalles: { bitlocker: { disponible: false, activado: null, requiereAdmin: true, detalle: 'requiere administrador' } } });
  var e282noVer = lineaNoVer282 === 'BitLocker: no se pudo verificar (requiere administrador)' && lineaNoVer282.indexOf('Desactivado') === -1;
  var e282sinDato = bitlockerLine({}) === '' && bitlockerLine({ detalles: {} }) === '';
  detectados = [dBl282];
  renderDetectados();
  var e282tarjeta = document.getElementById('detList').innerHTML.indexOf('BitLocker: Activado · Protección activada · 100% cifrado · C:') !== -1;
  var txtBl282 = detShareText(dBl282);
  var txtBlCorto282 = detShareText(dBl282, true);
  var e282share = txtBl282.indexOf('BitLocker: Activado') !== -1 && txtBlCorto282.trim().split('\n').pop().indexOf('BitLocker: Activado') === 0;
  var e282obs = compileObservacionesDetectadas(dBl282).indexOf('BitLocker: Activado · Protección activada · 100% cifrado · C:') !== -1;
  console.log('282E) BitLocker activado/protegido/100%:', e282on, '| desactivado:', e282off, '| cifrando parcial 47%:', e282parcial, '| no verificado (admin) sin afirmar apagado:', e282noVer, '| sin dato sin línea:', e282sinDato, '| en tarjeta:', e282tarjeta, '| en texto compartido WA y correo:', e282share, '| en observaciones de mantenimiento:', e282obs);

  // 282F: Limpiar menú Inicio solo Windows, confirmación obligatoria,
  // cancelación sin ejecución y resultado estructurado.
  global.Desktop = undefined;
  refreshLimpiarInicioBtn();
  var f282tel = document.getElementById('btnLimpiarInicio').disabled === true &&
    document.getElementById('inicioCleanNote').textContent.indexOf('desde el teléfono no se puede') !== -1 &&
    limpiarInicioDisponible() === false;
  global.Desktop = { platform: 'linux', limpiarMenuInicio: async function () { throw new Error('no debe llamarse'); } };
  refreshLimpiarInicioBtn();
  var f282linux = document.getElementById('btnLimpiarInicio').disabled === true &&
    document.getElementById('inicioCleanNote').textContent.indexOf('en este sistema no aplica') !== -1;
  var limpiezas282 = 0;
  global.Desktop = { platform: 'win32', limpiarMenuInicio: async function () {
    limpiezas282++;
    return { ok: true, parcial: false, pasos: ['Anclados vacíos (LayoutModification.json con pinnedList []).'], advertencias: [], respaldos: ['C:\\respaldo\\start2.bin'], requiereCerrarSesion: true, error: '' };
  } };
  refreshLimpiarInicioBtn();
  var f282win = document.getElementById('btnLimpiarInicio').disabled === false && limpiarInicioDisponible() === true;
  var promCancel282 = limpiarMenuInicioUI();
  await sleep(10);
  var msg282 = document.getElementById('confirmMsg').textContent || '';
  var f282confirmTxt = msg282.indexOf('Edge, Office, Store, Xbox, Vantage/Lenovo, WhatsApp, Paint') !== -1 &&
    msg282.indexOf('Recomendaciones') !== -1 && msg282.indexOf('No se borran programas ni archivos') !== -1 &&
    msg282.indexOf('respaldo recuperable') !== -1 && msg282.indexOf('cerrar sesión o reiniciar') !== -1;
  answerConfirm(false);
  var cancel282 = await promCancel282;
  var f282cancel = cancel282 === false && limpiezas282 === 0;
  var promOk282 = limpiarMenuInicioUI();
  await sleep(10);
  answerConfirm(true);
  var res282 = await promOk282;
  var f282ok = limpiezas282 === 1 && res282 && res282.ok === true &&
    document.getElementById('inicioCleanResult').textContent.indexOf('Menú Inicio limpio.') !== -1 &&
    document.getElementById('inicioCleanResult').textContent.indexOf('cerrar sesión o reiniciar') !== -1 &&
    toastTxt().indexOf('Menú Inicio limpio') !== -1;
  global.Desktop = { platform: 'win32', limpiarMenuInicio: async function () {
    return { ok: false, parcial: true, pasos: ['Anclados vacíos.'], advertencias: ['No se pudo regenerar start2.bin.'], respaldos: [], requiereCerrarSesion: true, error: '' };
  } };
  var promParcial282 = limpiarMenuInicioUI();
  await sleep(10);
  answerConfirm(true);
  var resParcial282 = await promParcial282;
  var f282parcial = resParcial282 && resParcial282.parcial === true &&
    document.getElementById('inicioCleanResult').textContent.indexOf('limpio en parte') !== -1 &&
    document.getElementById('inicioCleanResult').textContent.indexOf('No se pudo regenerar start2.bin') !== -1;
  global.Desktop = undefined;
  refreshLimpiarInicioBtn();
  console.log('282F) teléfono deshabilitado con explicación:', f282tel, '| Linux deshabilitado con explicación:', f282linux, '| Windows habilitado:', f282win, '| confirmación describe anclados/recomendaciones/respaldo:', f282confirmTxt, '| cancelar no ejecuta nada:', f282cancel, '| aceptar ejecuta 1 vez y muestra resultado:', f282ok, '| parcial muestra avisos:', f282parcial);

  // 282G: código de escritorio (detect/main/preload) con BitLocker,
  // limpieza segura e IPC.
  var detect282 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/detect.js', 'utf8');
  var main282 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/main.js', 'utf8');
  var preload282 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/preload.js', 'utf8');
  var g282bl = detect282.includes('Get-BitLockerVolume') && detect282.includes("'manage-bde'") &&
    detect282.includes('detalles.bitlocker') && detect282.includes('parseBitLockerOutput') && detect282.includes('parseManageBdeOutput');
  var g282script = detect282.includes('pinnedList') && detect282.includes('ConfigureStartPins') &&
    detect282.includes('HideRecommendedSection') && detect282.includes('Start_TrackProgs') &&
    detect282.includes('Start_TrackDocs') && detect282.includes('Start_IrisRecommendations') &&
    detect282.includes('respaldo-menu-inicio') && detect282.includes('start2.bin') &&
    detect282.includes('StartMenuExperienceHost');
  var scriptInicio282 = detect282.slice(detect282.indexOf('function buildLimpiarMenuInicioScript'), detect282.indexOf('function parseLimpiarMenuInicioOutput'));
  var g282seguro = scriptInicio282.indexOf('-Recurse') === -1 &&
    scriptInicio282.indexOf('Remove-Item -LiteralPath $start2 -Force') !== -1 &&
    (scriptInicio282.match(/Remove-Item/g) || []).length === 1 &&
    scriptInicio282.indexOf('Copy-Item -LiteralPath $layout') !== -1 &&
    scriptInicio282.indexOf('Copy-Item -LiteralPath $start2') !== -1;
  var g282ipc = main282.includes("ipcMain.handle('desktop-limpiar-menu-inicio'") &&
    preload282.includes('limpiarMenuInicio: () => ipcRenderer.invoke') &&
    preload282.includes('platform: process.platform');
  console.log('282G) detect.js BitLocker PS+manage-bde en detalles:', g282bl, '| script Inicio completo (pins/recomendaciones/respaldo/start2):', g282script, '| sin borrado recursivo, solo start2 exacto:', g282seguro, '| IPC main/preload:', g282ipc);

  // 283: BitLocker con admin (motivo real), analista solo ve los
  // suyos y organización con recién detectado solo.
  // 283A: versión 2.5.49 en 3 sitios, gradle 89, escritorio 2.5.49,
  // bundle nuevo, reglas detectados propio/admin.
  var html283 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle283 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var fb283 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var rules283 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var pkg283 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var md5bundle283 = require('crypto').createHash('md5').update(fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js')).digest('hex');
  var a283ver = html283.includes('Versión 2.5.49') && html283.includes('Versión: 2.5.49') && !html283.includes('2.5.48') && (html283.match(/2\.5\.49/g) || []).length === 3;
  var a283gradle = gradle283.indexOf('versionCode 103') !== -1 && gradle283.indexOf('versionName "2.5.49"') !== -1;
  var a283desk = pkg283.indexOf('"version": "2.5.49"') !== -1;
  var a283bundle = md5bundle283 === '529aad898d1a86b5180220da1d2f4a7c' && fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js', 'utf8').includes('creadoPor');
  var bloqueDet283 = rules283.slice(rules283.indexOf('match /detectados/{id}'), rules283.indexOf('// Chat individual'));
  var a283rules = bloqueDet283.includes('allow list, get: if isActive() && (isAdmin() || resource.data.creadoPor == request.auth.uid);') &&
    bloqueDet283.includes('allow delete: if isActive() && (isAdmin() || resource.data.creadoPor == request.auth.uid);') &&
    !bloqueDet283.includes('allow read, write: if isActive();');
  console.log('283A) versión 2.5.49 en 3 sitios, sin 2.5.48:', a283ver, '| gradle 89 / 2.5.49:', a283gradle, '| escritorio 2.5.49:', a283desk, '| bundle nuevo con creadoPor:', a283bundle, '| reglas detectados list/get/delete propio o admin:', a283rules);

  // 283B: reportDetected guarda creadoPor/creadoPorNombre y la
  // suscripción del analista filtra por creadoPor SIN orderBy (sin
  // índice compuesto); la del admin sigue con orderBy+limit.
  var b283report = fb283.includes('d.creadoPor = u.uid;') && fb283.includes('d.creadoPorNombre = d.detectadoPor || u.email') &&
    fb283.includes('typeof auth');
  var sub283 = fb283.slice(fb283.indexOf('function subscribeDetectados'), fb283.indexOf('async function deleteDetectado'));
  var b283sub = sub283.includes("where('creadoPor', '==', uidOpcional)") && sub283.includes("orderBy('detectadoEn', 'desc')") &&
    sub283.indexOf("where('creadoPor'") < sub283.indexOf('orderBy') &&
    !/where\('creadoPor'[^)]*\)[^;]*orderBy/.test(sub283.split(':')[0]);
  var b283llamada = html283.includes("}, cloudRole === 'admin' ? null : (cloudUser ? cloudUser.uid : null));") &&
    html283.includes('detVisiblePara(docs || [], cloudUser ? cloudUser.uid : null, cloudRole === \'admin\')');
  console.log('283B) reportDetected guarda creadoPor uid+nombre:', b283report, '| suscripción analista where creadoPor sin orderBy, admin orderBy:', b283sub, '| app pasa uid solo si no es admin y filtra en cliente:', b283llamada);

  // 283C: visibilidad en cliente: analista solo los suyos, admin
  // todos, viejos sin creadoPor solo admin.
  var lista283c = [
    { id: 'MIO', creadoPor: 'u1' }, { id: 'OTRO', creadoPor: 'u2' },
    { id: 'VIEJO' }, { id: 'VIEJO2', creadoPor: '' }
  ];
  var c283analista = detVisiblePara(lista283c, 'u1', false).map(function (d) { return d.id; }).join(',') === 'MIO';
  var c283admin = detVisiblePara(lista283c, 'u1', true).length === 4;
  var c283sinUid = detVisiblePara(lista283c, null, false).length === 0 && detVisiblePara(null, 'u1', false).length === 0;
  console.log('283C) analista solo ve los suyos:', c283analista, '| admin ve todos (incluidos viejos sin creadoPor):', c283admin, '| sin uid no ve nada:', c283sinUid);

  // 283D: suscripción real (onAuthChanged): al analista se le pasa
  // su uid y solo entran los suyos; al admin null y entran todos.
  var subArgs283 = [];
  var detCb283 = null;
  global.Cloud.getUserDoc = async function () { return { activo: true, rol: 'usuario', nombre: 'Test User', email: 'test@checklist.local' }; };
  global.Cloud.isInitialized = async function () { return true; };
  global.Cloud.getAllRenta = async function () { return []; };
  global.Cloud.upsertRenta = async function () {};
  global.Cloud.getAllPreparations = async function () { return []; };
  global.Cloud.upsertPrep = async function () {};
  global.Cloud.subscribeRenta = function () { return function () {}; };
  global.Cloud.subscribePreparations = function () { return function () {}; };
  global.Cloud.subscribeDetectados = function (cb, uid) { detCb283 = cb; subArgs283.push(uid); return function () {}; };
  global.Cloud.subscribePresence = function () { return function () {}; };
  global.Cloud.subscribeChat = function () { return function () {}; };
  global.Cloud.subscribeDm = function () { return function () {}; };
  global.Cloud.heartbeat = function () {};
  global.Cloud.pruneChat = function () {};
  global.Cloud.clearPresence = function () {};
  global.Cloud.listUsers = async function () { return []; };
  localStorage.setItem('checklist-soporte-migrado-v2:u1', '1');
  localStorage.setItem('checklist-soporte-migrado-preps-v1:u1', '1');
  state.preparations = []; state.renta = [];
  await onAuthChanged({ uid: 'u1', email: 'test@checklist.local' });
  var ahora283 = Date.now();
  function det283(id, host, mins, estado, creadoPor, extra) {
    return Object.assign({ id: id, hostname: host, marca: 'Lenovo', modelo: 'ThinkPad', serie: id, tipo: 'Laptop', cpu: 'i5', ramGB: 16, discoGB: 512, so: 'Windows 11 Pro', usado: false, detectadoEn: ahora283 - mins * 60000, detectadoPor: 'Test User', creadoPor: creadoPor }, estado ? { estado: estado } : {}, extra || {});
  }
  detCb283([
    det283('D-MIO-NUEVO', 'PC-MIA-NUEVA', 1, 'pendiente', 'u1'),
    det283('D-OTRO', 'PC-DE-OTRO', 0, 'pendiente', 'u2'),
    det283('D-VIEJO-SIN-DUENO', 'PC-VIEJA-SIN-DUENO', 2, null, undefined)
  ]);
  var d283analista = subArgs283[subArgs283.length - 1] === 'u1' && detectados.length === 1 && detectados[0].id === 'D-MIO-NUEVO' &&
    document.getElementById('detList').innerHTML.indexOf('PC-DE-OTRO') === -1 &&
    document.getElementById('detList').innerHTML.indexOf('PC-VIEJA-SIN-DUENO') === -1;
  global.Cloud.getUserDoc = async function () { return { activo: true, rol: 'admin', nombre: 'Admin', email: 'admin@checklist.local' }; };
  await onAuthChanged({ uid: 'u1', email: 'test@checklist.local' });
  detCb283([
    det283('D-MIO-NUEVO', 'PC-MIA-NUEVA', 1, 'pendiente', 'u1'),
    det283('D-OTRO', 'PC-DE-OTRO', 0, 'pendiente', 'u2'),
    det283('D-VIEJO-SIN-DUENO', 'PC-VIEJA-SIN-DUENO', 2, null, undefined)
  ]);
  var d283admin = subArgs283[subArgs283.length - 1] === null && detectados.length === 3 &&
    document.getElementById('detList').innerHTML.indexOf('PC-DE-OTRO') !== -1;
  console.log('283D) analista: suscripción con su uid y solo entra lo suyo:', d283analista, '| admin: suscripción sin filtro y entra todo:', d283admin);

  // 283E: organización: recién detectado solo arriba (con contador),
  // resto agrupado con contadores, viejos sin estado en Pendientes,
  // estado con mayúsculas/espacios normalizado y detectadoEn en
  // formatos raros (texto/Timestamp) sin romper el orden.
  var lista283e = [
    det283('E-VIEJO', 'PC-E-VIEJA', 90, null, 'u1'),
    det283('E-GUARD', 'PC-E-GUARDADA', 60, ' Guardado ', 'u1'),
    det283('E-ENTR', 'PC-E-ENTREGADA', 40, 'ENTREGADO', 'u1'),
    det283('E-PEND', 'PC-E-PENDIENTE', 20, 'pendiente', 'u1'),
    det283('E-NUEVO', 'PC-E-NUEVA', 1, 'pendiente', 'u1', { detectadoEn: String(ahora283 - 60000) }),
    det283('E-TS', 'PC-E-TIMESTAMP', 10, 'guardado', 'u1', { detectadoEn: { seconds: Math.floor((ahora283 - 10 * 60000) / 1000) } })
  ];
  var ag283 = agruparDetectados(lista283e);
  var e283principal = ag283.principal && ag283.principal.id === 'E-NUEVO' && ag283.total === 6;
  var e283grupos = ag283.grupos.pendiente.map(function (d) { return d.id; }).join(',') === 'E-PEND,E-VIEJO' &&
    ag283.grupos.guardado.map(function (d) { return d.id; }).join(',') === 'E-TS,E-GUARD' &&
    ag283.grupos.entregado.length === 1 && ag283.grupos.entregado[0].id === 'E-ENTR';
  detectados = lista283e;
  renderDetectados();
  var html283e = document.getElementById('detList').innerHTML;
  var e283html = html283e.indexOf('🆕 Recién detectado (1)') !== -1 &&
    (html283e.match(/PC-E-NUEVA/g) || []).length === 1 &&
    html283e.indexOf('Pendientes (2)') !== -1 && html283e.indexOf('Guardados (2)') !== -1 && html283e.indexOf('Entregados (1)') !== -1 &&
    html283e.indexOf('PC-E-NUEVA') < html283e.indexOf('Pendientes (2)') &&
    html283e.indexOf('Pendientes (2)') < html283e.indexOf('Guardados (2)') &&
    html283e.indexOf('Guardados (2)') < html283e.indexOf('Entregados (1)');
  renderMantDetectados();
  var html283m = document.getElementById('mantDetList').innerHTML;
  var e283mant = html283m.indexOf('🆕 Recién detectado (1)') !== -1 && html283m.indexOf('Pendientes (2)') !== -1 &&
    (html283m.match(/PC-E-NUEVA/g) || []).length === 1;
  var e283time = detTime({ detectadoEn: 123 }) === 123 && detTime({ detectadoEn: '456' }) === 456 &&
    detTime({ detectadoEn: { seconds: 2 } }) === 2000 && detTime({ detectadoEn: { _seconds: 3 } }) === 3000 &&
    detTime({ detectadoEn: 'basura' }) === 0 && detTime({}) === 0;
  console.log('283E) principal es el más reciente aun con fecha texto:', e283principal, '| grupos con estado normalizado y Timestamp ordenado:', e283grupos, '| HTML recién solo + contadores en orden:', e283html, '| mant mismo agrupado:', e283mant, '| detTime robusto:', e283time);

  // 283F: línea BitLocker por motivo: sinPermisos = requiere
  // administrador; sinBitLocker = edición sin BitLocker; error =
  // causa real; documento viejo sin motivo conserva texto 282.
  var f283perm = bitlockerLine({ detalles: { bitlocker: { disponible: false, activado: null, motivo: 'sinPermisos', requiereAdmin: true, detalle: 'requiere administrador' } } }) === 'BitLocker: no se pudo verificar (requiere administrador)';
  var f283sinBl = bitlockerLine({ detalles: { bitlocker: { disponible: false, activado: null, motivo: 'sinBitLocker', requiereAdmin: false, detalle: 'BitLocker no está disponible en esta edición de Windows' } } }) === 'BitLocker: no disponible en esta edición de Windows';
  var f283error = bitlockerLine({ detalles: { bitlocker: { disponible: false, activado: null, motivo: 'error', requiereAdmin: false, detalle: 'Acceso denegado' } } }) === 'BitLocker: no se pudo verificar (Acceso denegado)';
  var f283viejo = bitlockerLine({ detalles: { bitlocker: { disponible: false, activado: null, requiereAdmin: true, detalle: 'requiere administrador' } } }) === 'BitLocker: no se pudo verificar (requiere administrador)';
  var f283ok = bitlockerLine({ detalles: { bitlocker: { disponible: true, activado: true, estadoProteccion: 'activada', estadoVolumen: 'cifrado', porcentajeCifrado: 100, volumen: 'C:', motivo: '', elevado: true } } }) === 'BitLocker: Activado · Protección activada · 100% cifrado · C:';
  console.log('283F) sinPermisos dice requiere administrador:', f283perm, '| sinBitLocker dice edición sin BitLocker:', f283sinBl, '| error muestra causa real sin culpar permisos:', f283error, '| documento viejo sin motivo igual que 282:', f283viejo, '| activado con admin igual:', f283ok);

  // 283G: código de escritorio con las tres vías y clasificación por
  // elevación real.
  var detect283 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/detect.js', 'utf8');
  var g283vias = detect283.includes('PS_BITLOCKER_CIM') && detect283.includes('Win32_EncryptableVolume') &&
    detect283.includes('microsoftvolumeencryption') && detect283.includes('GetConversionStatus') &&
    detect283.includes("'manage-bde'") && detect283.includes('IsInRole');
  var g283motivo = detect283.includes("motivo: ''|'sinPermisos'|'sinBitLocker'|'error'") &&
    detect283.includes("elevadoFinal === false") && detect283.includes("elevadoFinal === true");
  var g283exec = detect283.includes("'-ExecutionPolicy', 'Bypass'");
  console.log('283G) detect.js tres vías (cmdlet/CIM/manage-bde) con elevación:', g283vias, '| motivo estructurado y clasificación por elevación:', g283motivo, '| PowerShell con ExecutionPolicy Bypass:', g283exec);

  // ===== 284: Ollama en un servidor como opción de IA =====
  // 284A: versión/gradle/escritorio/bundle, reglas config/ai (lee
  // activo, escribe solo admin: sin cambio), UI admin completa con
  // instrucciones y aviso de seguridad, cleartext Android/Capacitor.
  var html284 = fs.readFileSync(__dirname + '/../www/index.html', 'utf8');
  var gradle284 = fs.readFileSync(__dirname + '/../android/app/build.gradle', 'utf8');
  var desk284 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var fb284 = fs.readFileSync(__dirname + '/../www/cloud/firebase.js', 'utf8');
  var rules284 = fs.readFileSync(__dirname + '/../firestore.rules', 'utf8');
  var manifest284 = fs.readFileSync(__dirname + '/../android/app/src/main/AndroidManifest.xml', 'utf8');
  var cap284 = fs.readFileSync(__dirname + '/../capacitor.config.json', 'utf8');
  var crypto284 = require('crypto');
  var md5bundle284 = crypto284.createHash('md5').update(fs.readFileSync(__dirname + '/../www/cloud/firebase.bundle.js')).digest('hex');
  var a284ver = html284.includes('Versión 2.5.49') && html284.includes('Versión: 2.5.49') && !html284.includes('2.5.48') && (html284.match(/2\.5\.49/g) || []).length === 3;
  var a284gradle = gradle284.indexOf('versionCode 103') !== -1 && gradle284.indexOf('versionName "2.5.49"') !== -1;
  var a284desk = desk284.indexOf('"version": "2.5.49"') !== -1;
  var a284bundle = md5bundle284 === '529aad898d1a86b5180220da1d2f4a7c' && fb284.includes('getAiProviderConfig') && fb284.includes('setAiProviderConfig') && fb284.includes("doc(db, 'config', 'ai')");
  var a284rules = /match \/config\/ai \{\s*allow read: if isActive\(\);\s*allow create, update: if isAdmin\(\);/.test(rules284);
  var a284ui = ['fAiProvider', 'fOllamaUrl', 'fOllamaModel', 'fOllamaModelSel', 'btnOllamaProbar', 'btnOllamaGuardar', 'ollamaStatus'].every(function (id) { return html284.includes('id="' + id + '"'); }) &&
    html284.includes('Ollama en un servidor') && html284.includes('http://192.168.1.50:11434');
  var a284instr = html284.includes('ollama pull llama3.2') && html284.includes('OLLAMA_HOST=0.0.0.0:11434') && html284.includes('OLLAMA_ORIGINS=*') &&
    html284.includes('No lo expongas a internet') && html284.includes('no pide contraseña') && html284.includes('Tailscale');
  var a284clear = manifest284.includes('android:usesCleartextTraffic="true"') && cap284.includes('"cleartext": true');
  console.log('284A) versión 2.5.49 en 3 sitios, sin 2.5.48:', a284ver, '| gradle 89 / 2.5.49:', a284gradle, '| escritorio 2.5.49:', a284desk, '| bundle nuevo con config Ollama en config/ai:', a284bundle, '| reglas config/ai lee activo / escribe admin:', a284rules, '| UI admin completa:', a284ui, '| instrucciones + seguridad:', a284instr, '| cleartext Android/Capacitor:', a284clear);

  // Servidor Ollama simulado + Gemini/DeepSeek simulados.
  var fetchOrig284 = global.fetch;
  var llamadas284 = [];
  function resp284(ok, status, data) { return { ok: ok, status: status, json: async function () { return data; } }; }
  var modo284 = 'ok';
  global.fetch = async function (url, opts) {
    llamadas284.push({ url: String(url), opts: opts || {} });
    if (String(url).includes('/api/tags')) {
      if (modo284 === 'caido') throw new Error('ECONNREFUSED');
      return resp284(true, 200, { models: [{ name: 'llama3.2:latest' }, { name: 'qwen2.5:latest' }] });
    }
    if (String(url).includes('/api/chat')) {
      if (modo284 === 'caido') throw new Error('ECONNREFUSED');
      if (modo284 === 'sinmodelo') return resp284(false, 404, { error: "model 'x' not found" });
      return resp284(true, 200, { message: { role: 'assistant', content: 'Respuesta del servidor Ollama' } });
    }
    if (String(url).includes('generativelanguage')) return resp284(true, 200, { candidates: [{ content: { parts: [{ text: 'Respuesta Gemini' }] } }] });
    if (String(url).includes('api.deepseek.com')) return resp284(true, 200, { choices: [{ message: { content: 'Respuesta DeepSeek' } }] });
    throw new Error('url inesperada ' + url);
  };
  var estado284 = { aiKey: aiKey, aiKeyDs: aiKeyDs, aiProvider: aiProvider, ollamaUrl: ollamaUrl, ollamaModel: ollamaModel };

  // 284B: normalizar dirección + probar conexión lista modelos.
  var b284norm = normalizeOllamaUrl(' 192.168.1.50:11434/ ') === 'http://192.168.1.50:11434' &&
    normalizeOllamaUrl('https://servidor.tailnet.ts.net:11434') === 'https://servidor.tailnet.ts.net:11434' &&
    normalizeOllamaUrl('') === '';
  llamadas284 = []; modo284 = 'ok';
  var modelos284 = await ollamaListModels('192.168.1.50:11434');
  var b284tags = modelos284.join(',') === 'llama3.2:latest,qwen2.5:latest' &&
    llamadas284.length === 1 && llamadas284[0].url === 'http://192.168.1.50:11434/api/tags' && llamadas284[0].opts.method === 'GET';
  modo284 = 'caido';
  var b284caido = false;
  try { await ollamaListModels('http://192.168.1.50:11434'); } catch (e) { b284caido = e.provider === 'ollama' && e.message === 'ollama-sin-respuesta'; }
  console.log('284B) dirección normalizada (sin esquema/diagonal):', b284norm, '| /api/tags lista modelos:', b284tags, '| servidor caído = error ollama:', b284caido);

  // 284C: pregunta/respuesta Ollama por /api/chat (con foto en base64).
  aiProvider = 'ollama'; ollamaUrl = 'http://192.168.1.50:11434'; ollamaModel = 'llama3.2';
  aiKey = 'clave-gemini'; aiKeyDs = 'clave-deepseek';
  llamadas284 = []; modo284 = 'ok';
  var txt284c = await askAI('¿Qué reviso?', 'data:image/jpeg;base64,QUJD');
  var body284c = JSON.parse(llamadas284[0].opts.body);
  var c284chat = txt284c === 'Respuesta del servidor Ollama' && llamadas284.length === 1 &&
    llamadas284[0].url === 'http://192.168.1.50:11434/api/chat' && body284c.model === 'llama3.2' &&
    body284c.stream === false && body284c.messages[0].content === '¿Qué reviso?' &&
    body284c.messages[0].images[0] === 'QUJD';
  console.log('284C) Ollama elegido responde él solo (sin llamar a la nube), /api/chat con modelo y foto:', c284chat);

  // 284D: servidor caído -> respaldo Gemini con aviso claro, una sola
  // respuesta; sin clave Gemini -> respaldo DeepSeek con aviso.
  llamadas284 = []; modo284 = 'caido';
  var txt284d = await askAI('pregunta');
  var d284gemini = txt284d.indexOf('⚠️ El servidor Ollama no respondió') === 0 && txt284d.includes('Respuesta Gemini') &&
    llamadas284.filter(function (l) { return l.url.includes('generativelanguage'); }).length === 1;
  aiKey = ''; llamadas284 = [];
  var txt284d2 = await askAI('pregunta');
  var d284ds = txt284d2.indexOf('⚠️ El servidor Ollama no respondió') === 0 && txt284d2.includes('Respuesta DeepSeek');
  aiKey = 'clave-gemini';
  // Sin claves de nube y servidor caído: error claro de Ollama.
  aiKey = ''; aiKeyDs = '';
  var d284sin = '';
  try { await askAI('pregunta'); } catch (e) { d284sin = aiErrorText(e); }
  var d284err = d284sin.includes('El servidor Ollama no respondió') && d284sin.includes('11434');
  // Modelo no instalado (404) sin respaldo: mensaje con ollama pull.
  modo284 = 'sinmodelo';
  var d284404 = '';
  try { await askAI('pregunta'); } catch (e) { d284404 = aiErrorText(e); }
  var d284pull = d284404.includes('ollama pull llama3.2');
  console.log('284D) caído -> Gemini con aviso, una respuesta:', d284gemini, '| sin Gemini -> DeepSeek con aviso:', d284ds, '| sin respaldo = error claro:', d284err, '| modelo no instalado sugiere ollama pull:', d284pull);

  // 284E: sin Ollama elegido, comportamiento de siempre (Gemini directo,
  // sin aviso ni llamadas al servidor); Ollama elegido sin configurar
  // cae a la nube avisando; sin nada, error de configuración.
  aiProvider = 'nube'; aiKey = 'clave-gemini'; aiKeyDs = 'clave-deepseek'; modo284 = 'ok'; llamadas284 = [];
  var txt284e = await askAI('pregunta');
  var e284nube = txt284e === 'Respuesta Gemini' && llamadas284.length === 1 && llamadas284[0].url.includes('generativelanguage');
  aiProvider = 'ollama'; ollamaUrl = ''; ollamaModel = ''; llamadas284 = [];
  var txt284e2 = await askAI('pregunta');
  var e284sincfg = txt284e2.indexOf('⚠️ Ollama está elegido pero falta') === 0 && txt284e2.includes('Respuesta Gemini');
  aiKey = ''; aiKeyDs = '';
  var e284err = '';
  try { await askAI('pregunta'); } catch (e) { e284err = aiErrorText(e); }
  var e284msg = e284err.includes('falta la dirección del servidor o el modelo');
  var e284disp = aiDisponible() === false;
  ollamaUrl = 'http://192.168.1.50:11434'; ollamaModel = 'llama3.2';
  var e284disp2 = aiDisponible() === true;
  console.log('284E) sin Ollama = Gemini directo sin aviso:', e284nube, '| elegido sin configurar cae avisando:', e284sincfg, '| sin nada = error de config:', e284msg, '| aiDisponible sin/con Ollama:', e284disp && e284disp2);

  // 284F: la config se guarda compartida (botón Guardar -> Cloud
  // setAiProviderConfig con provider/url/modelo) y se lee al entrar
  // (loadAiKey). Probar conexión llena el selector de modelos.
  var guardado284 = null;
  window.Cloud.setAiProviderConfig = async function (cfg) { guardado284 = cfg; };
  window.Cloud.getAiProviderConfig = async function () { return { provider: 'ollama', ollamaUrl: 'http://100.64.0.9:11434', ollamaModel: 'qwen2.5' }; };
  window.Cloud.getAiKey = async function () { return 'clave-gemini'; };
  window.Cloud.getDeepseekKey = async function () { return ''; };
  document.getElementById('fAiProvider').value = 'ollama';
  document.getElementById('fOllamaUrl').value = '192.168.1.50:11434/';
  document.getElementById('fOllamaModel').value = 'llama3.2';
  document.getElementById('btnOllamaGuardar')._h.click[0]();
  await sleep(10);
  var f284guardar = !!guardado284 && guardado284.provider === 'ollama' &&
    guardado284.ollamaUrl === 'http://192.168.1.50:11434' && guardado284.ollamaModel === 'llama3.2' &&
    aiProvider === 'ollama' && ollamaUrl === 'http://192.168.1.50:11434' && ollamaModel === 'llama3.2';
  modo284 = 'ok';
  document.getElementById('fOllamaModel').value = '';
  document.getElementById('btnOllamaProbar')._h.click[0]();
  await sleep(10);
  var f284probar = document.getElementById('fOllamaModelSel').innerHTML.includes('llama3.2:latest') &&
    document.getElementById('fOllamaModelSel').innerHTML.includes('qwen2.5:latest') &&
    document.getElementById('fOllamaModel').value === 'llama3.2:latest' &&
    document.getElementById('ollamaStatus').textContent.includes('Conexión ✓');
  var cloudEnabled284 = CLOUD_ENABLED, cloudUser284 = cloudUser;
  CLOUD_ENABLED = true; cloudUser = { uid: 'admin1' };
  aiProvider = 'nube'; ollamaUrl = ''; ollamaModel = '';
  await loadAiKey();
  var f284leer = aiProvider === 'ollama' && ollamaUrl === 'http://100.64.0.9:11434' && ollamaModel === 'qwen2.5' &&
    document.getElementById('fAiProvider').value === 'ollama';
  CLOUD_ENABLED = cloudEnabled284; cloudUser = cloudUser284;
  console.log('284F) Guardar deja config compartida provider/url/modelo:', f284guardar, '| Probar conexión lista y elige modelo:', f284probar, '| al entrar se lee la config guardada:', f284leer);

  // 284G: sin código de localhost como diseño (el servidor es por red)
  // y el chat «Solucionar problemas» acepta Ollama sin claves de nube.
  var g284sinLocal = !html284.includes('localhost:11434') && html284.includes('/api/tags') && html284.includes('/api/chat');
  aiProvider = 'ollama'; ollamaUrl = 'http://192.168.1.50:11434'; ollamaModel = 'llama3.2'; aiKey = ''; aiKeyDs = '';
  console.log('284G) servidor por red, nada de localhost:11434:', g284sinLocal, '| chat IA disponible solo con Ollama:', aiDisponible() === true);

  aiKey = estado284.aiKey; aiKeyDs = estado284.aiKeyDs; aiProvider = estado284.aiProvider;
  ollamaUrl = estado284.ollamaUrl; ollamaModel = estado284.ollamaModel;
  global.fetch = fetchOrig284;

  // ================= 287: fuera Técnico IA e Invgate; entra Inventarios (2.5.49) =================
  // Gerardo pidió quitar los módulos Técnico IA (285) y Tickets
  // Invgate (286) —solo esos dos— y agregar Inventarios. El chat
  // «Solucionar problemas» y la config de IA (Ollama/Gemini/DeepSeek
  // en config/ai) se quedan intactos. Los datos viejos de Firestore
  // no se borran: solo ya no se muestran (las reglas de
  // sesionesTecnicoIA y config/invgate se conservan).
  var html287 = fs.readFileSync(__dirname + '/../www/index.html', 'utf8');
  var gradle287 = fs.readFileSync(__dirname + '/../android/app/build.gradle', 'utf8');
  var deskPkg287 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var deskMain287 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/main.js', 'utf8');
  var deskPreload287 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/preload.js', 'utf8');
  var fb287 = fs.readFileSync(__dirname + '/../www/cloud/firebase.js', 'utf8');
  var rules287 = fs.readFileSync(__dirname + '/../firestore.rules', 'utf8');
  var crypto287 = require('crypto');
  var md5bundle287 = crypto287.createHash('md5')
    .update(fs.readFileSync(__dirname + '/../www/cloud/firebase.bundle.js')).digest('hex');

  // 287A: versión/gradle/escritorio/bundle.
  var a287ver = html287.includes('Versión 2.5.49') && html287.includes('Versión: 2.5.49') &&
    !html287.includes('2.5.48') && (html287.match(/2\.5\.49/g) || []).length === 3;
  var a287gradle = gradle287.indexOf('versionCode 103') !== -1 &&
    gradle287.indexOf('versionName "2.5.49"') !== -1;
  var a287desk = deskPkg287.indexOf('"version": "2.5.49"') !== -1 &&
    !deskPkg287.includes('tecnico-ia') && !deskPkg287.includes('invgate-desktop');
  var a287bundle = md5bundle287 === '529aad898d1a86b5180220da1d2f4a7c' &&
    ['subscribeInventarios', 'upsertInventario', 'subscribeInventarioItems',
     'upsertInventarioItem', 'deleteInventarioItem', 'deleteInventario']
      .every(function (f) { return fb287.includes(f); }) &&
    fb287.includes("collection(db, 'inventarios')") &&
    !fb287.includes('TecnicoIA') && !fb287.includes('Invgate');
  console.log('287A) versión 2.5.49 en 3 sitios, sin 2.5.48:', a287ver,
    '| gradle 91 / 2.5.49:', a287gradle,
    '| escritorio 2.5.49 sin tecnico/invgate en files:', a287desk,
    '| bundle nuevo con Inventarios y sin TécnicoIA/Invgate:', a287bundle);

  // 287B: Técnico IA e Invgate FUERA: sin tarjetas, sin vistas, sin
  // scripts, sin panel de config, sin IPC, sin archivos de código.
  var b287ui = ['btnGoTecnicoIA', 'viewTecnicoIA', 'tecnicoIAProblema', 'btnTecnicoIAIniciar',
      'btnGoInvgate', 'viewInvgate', 'invgateLista', 'fInvgateInstancia', 'fInvgateUsuario',
      'fInvgateToken', 'btnInvgateGuardar', 'btnInvgateProbar']
    .every(function (id) { return !html287.includes('id="' + id + '"'); }) &&
    !html287.includes('src="tecnico-ia/') && !html287.includes('src="invgate/') &&
    !html287.includes("showVista('tecnicoIA')") && !html287.includes("showVista('invgate')");
  var b287archivos = !fs.existsSync(__dirname + '/../www/tecnico-ia') &&
    !fs.existsSync(__dirname + '/../www/invgate') &&
    !fs.existsSync('/home/hatch/workspace/android/checklist-desktop/tecnico-ia-desktop.js') &&
    !fs.existsSync('/home/hatch/workspace/android/checklist-desktop/invgate-desktop.js') &&
    !fs.existsSync('/home/hatch/workspace/android/checklist-desktop/tecnico-ia');
  var b287ipc = !deskMain287.includes('tecnico-ia-desktop') &&
    !deskMain287.includes('invgate-desktop') &&
    !deskPreload287.includes('desktop-tecnico-ia') &&
    !deskPreload287.includes('desktop-invgate') &&
    !deskPreload287.includes('invgatePeticion');
  var b287modulos = MODULOS.length === 12 &&
    MODULOS.map(function (m) { return m.id; }).join(',') ===
      'preparar,rec,for,mant,resp,alfalab,acuse,carta,solucionar,inventarios,mochilas,remoto' &&
    !VISTA_MODULO.tecnicoIA && !VISTA_MODULO.invgate &&
    VISTA_MODULO.inventarios === 'inventarios';
  console.log('287B) sin tarjetas/vistas/scripts/panel config:', b287ui,
    '| archivos de código borrados:', b287archivos,
    '| sin IPC en escritorio:', b287ipc,
    '| MODULOS 11 sin tecnicoIA/invgate, con inventarios:', b287modulos);

  // 287C: guarda de ruta limpia: showVista('tecnicoIA'/'invgate') ya
  // no abre nada (cae sin vista de módulo; Inicio sigue mandando) y
  // 'inventarios' abre su vista. Solucionar problemas y config de IA
  // intactos (tarjeta, vista, chat y panel Ollama/Gemini/DeepSeek).
  doLogin('usuario');
  modReset279();
  showVista('inicio');
  showVista('tecnicoIA');
  var c287tec = document.getElementById('viewInventarios').hidden === true &&
    document.getElementById('viewSolucionar').hidden === true;
  showVista('invgate');
  var c287inv = document.getElementById('viewInventarios').hidden === true;
  showVista('inventarios');
  var c287inventarios = document.getElementById('viewInventarios').hidden === false &&
    document.getElementById('viewInicio').hidden === true;
  showVista('inicio');
  var c287solucionar = html287.includes('id="btnGoSolucionar"') &&
    html287.includes('id="viewSolucionar"') &&
    MODULOS.some(function (m) { return m.id === 'solucionar'; }) &&
    typeof solAbrir === 'function' && typeof askAI === 'function';
  var c287ia = ['fAiKey', 'fAiKeyDs', 'fAiProvider', 'fOllamaUrl', 'fOllamaModel',
      'btnOllamaProbar', 'btnOllamaGuardar']
    .every(function (id) { return html287.includes('id="' + id + '"'); }) &&
    fb287.includes('getAiProviderConfig') && fb287.includes('setAiProviderConfig') &&
    fb287.includes("doc(db, 'config', 'ai')") &&
    rules287.includes('match /config/ai');
  console.log('287C) guarda: tecnicoIA no abre vista:', c287tec,
    '| invgate no abre vista:', c287inv,
    '| inventarios abre su vista:', c287inventarios,
    '| Solucionar problemas intacto:', c287solucionar,
    '| config IA (Ollama/Gemini/DeepSeek) intacta:', c287ia);

  // 287D: reglas de inventarios (patrón detectados: dueño/admin,
  // items con creadoPor denormalizado) y reglas viejas conservadas
  // (datos de Técnico IA/Invgate no se borran).
  var d287rules = rules287.includes('match /inventarios/{id}') &&
    rules287.includes('match /items/{itemId}') &&
    rules287.includes('resource.data.creadoPor == request.auth.uid');
  var d287viejas = rules287.includes('match /sesionesTecnicoIA/{id}') &&
    rules287.includes('match /config/invgate');
  console.log('287D) reglas inventarios dueño/admin + items:', d287rules,
    '| reglas viejas conservadas (datos no borrados):', d287viejas);

  // 287E: crear inventario y agregar equipo a mano (modo local).
  CLOUD_ENABLED = false;
  doLogin('usuario');
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  var inv287 = invCrear('Inventario Sucursal Centro', '2026-12-20', 'Sucursal Centro');
  var e287crear = !!inv287 && inv287.nombre === 'Inventario Sucursal Centro' &&
    inv287.fecha === '2026-12-20' && inv287.area === 'Sucursal Centro' &&
    invSeleccionado === inv287.id && inventarios.length === 1;
  var eq287 = invAgregarEquipo({ equipo: 'Laptop Dell Latitude 5420', serie: 'ABC12345',
    ubicacion: 'Oficina 2', responsable: 'Ana' });
  var e287mano = !!eq287 && eq287.estado === 'pendiente' &&
    eq287.serieEsperada === 'ABC12345' && invItemsDe(inv287.id).length === 1 &&
    invResumen(invItemsDe(inv287.id)).total === 1 &&
    document.getElementById('invItems').innerHTML.includes('Laptop Dell Latitude 5420');
  var e287lista = document.getElementById('invLista').innerHTML.includes('Inventario Sucursal Centro') &&
    document.getElementById('invAvance').textContent.includes('Verificados 0 de 1');
  console.log('287E) crear inventario:', e287crear,
    '| agregar equipo a mano:', e287mano,
    '| lista y avance 0 de 1:', e287lista);

  // 287F: subir Excel y parsearlo. Se genera un .xlsx de prueba con
  // el propio buildXlsxFromTable (columnas en otro orden y con
  // acentos) y otro DEFLATE como el de Excel real (zlib), más CSV.
  var xlsx287 = buildXlsxFromTable(
    ['Responsable', 'Serie', 'Equipo / Modelo', 'Ubicación'],
    [['Luis', 'XYZ98765', 'PC HP ProDesk 400', 'Almacén'],
     ['María', 'SERIE-001', 'Monitor Dell P2422H', 'Oficina 1'],
     ['Ana', 'ABC12345', 'Laptop Dell Latitude 5420', 'Oficina 2']],
    'Equipos');
  var filas287 = await invParseXlsx(await xlsx287.arrayBuffer());
  var parsed287 = invEquiposDesdeFilas(filas287);
  var f287parse = parsed287.conEncabezados && parsed287.equipos.length === 3 &&
    parsed287.equipos[0].equipo === 'PC HP ProDesk 400' &&
    parsed287.equipos[0].serieEsperada === 'XYZ98765' &&
    parsed287.equipos[0].ubicacion === 'Almacén' &&
    parsed287.equipos[0].responsable === 'Luis';
  var imp287 = invImportarEquipos(parsed287.equipos);
  var f287import = imp287.agregados === 2 && imp287.duplicados === 1 &&
    invItemsDe(inv287.id).length === 3;
  // Excel DEFLATE con sharedStrings (como Excel/LibreOffice).
  var zlib287 = require('zlib');
  function zipDeflate287(files) {
    var enc = new TextEncoder();
    var parts = [], central = [], offset = 0;
    files.forEach(function (f) {
      var nameB = enc.encode(f.name);
      var comp = zlib287.deflateRawSync(f.data);
      var crc = crc32(f.data);
      var local = concatBytes([enc.encode('PK\x03\x04'), u16(20), u16(0x0800), u16(8),
        u16(0), u16(0), u32(crc), u32(comp.length), u32(f.data.length),
        u16(nameB.length), u16(0), nameB, comp]);
      parts.push(local);
      central.push(concatBytes([enc.encode('PK\x01\x02'), u16(20), u16(20), u16(0x0800), u16(8),
        u16(0), u16(0), u32(crc), u32(comp.length), u32(f.data.length),
        u16(nameB.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset), nameB]));
      offset += local.length;
    });
    var centralBytes = concatBytes(central);
    parts.push(centralBytes);
    parts.push(concatBytes([enc.encode('PK\x05\x06'), u16(0), u16(0),
      u16(files.length), u16(files.length), u32(centralBytes.length), u32(offset), u16(0)]));
    return concatBytes(parts).buffer;
  }
  var enc287 = new TextEncoder();
  var shared287 = ['Equipo', 'No. de serie', 'Ubicación', 'Responsable',
    'Impresora HP LaserJet', 'PRN55555', 'Recepción', 'Jorge'];
  var ssXml287 = '<?xml version="1.0"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    shared287.map(function (t) { return '<si><t>' + t + '</t></si>'; }).join('') + '</sst>';
  var sheetXml287 = '<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' +
    '<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="s"><v>2</v></c><c r="D1" t="s"><v>3</v></c></row>' +
    '<row r="2"><c r="A2" t="s"><v>4</v></c><c r="B2" t="s"><v>5</v></c><c r="C2" t="s"><v>6</v></c><c r="D2" t="s"><v>7</v></c></row>' +
    '</sheetData></worksheet>';
  var deflate287 = zipDeflate287([
    { name: 'xl/sharedStrings.xml', data: enc287.encode(ssXml287) },
    { name: 'xl/worksheets/sheet1.xml', data: enc287.encode(sheetXml287) }
  ]);
  var parsedDef287 = invEquiposDesdeFilas(await invParseXlsx(deflate287));
  var f287deflate = parsedDef287.equipos.length === 1 &&
    parsedDef287.equipos[0].equipo === 'Impresora HP LaserJet' &&
    parsedDef287.equipos[0].serieEsperada === 'PRN55555' &&
    parsedDef287.equipos[0].responsable === 'Jorge';
  var parsedCsv287 = invEquiposDesdeFilas(invParseCsv(
    'Equipo;Serie;Ubicación;Responsable\nTablet Samsung;TAB11111;Sala;Elena'));
  var f287csv = parsedCsv287.equipos.length === 1 &&
    parsedCsv287.equipos[0].serieEsperada === 'TAB11111';
  var sinEnc287 = invEquiposDesdeFilas([['Laptop Lenovo', 'LEN22222', 'Oficina 3', 'Pedro']]);
  var f287sinEnc = !sinEnc287.conEncabezados && sinEnc287.equipos.length === 1 &&
    sinEnc287.equipos[0].equipo === 'Laptop Lenovo' &&
    sinEnc287.equipos[0].responsable === 'Pedro';
  console.log('287F) Excel generado parseado (orden/acentos):', f287parse,
    '| importar salta duplicado por serie:', f287import,
    '| Excel DEFLATE + sharedStrings:', f287deflate,
    '| CSV:', f287csv, '| sin encabezados posicional:', f287sinEnc);

  // 287G: verificar con serie (coincide / diferencia), con foto,
  // no encontrado, desmarcar y avance.
  var items287 = invItemsDe(inv287.id);
  var lap287 = items287.filter(function (x) { return x.serieEsperada === 'ABC12345'; })[0];
  var pc287 = items287.filter(function (x) { return x.serieEsperada === 'XYZ98765'; })[0];
  var mon287 = items287.filter(function (x) { return x.serieEsperada === 'SERIE-001'; })[0];
  var g287serie = invVerificarConSerie(lap287.id, 'abc-12345') === 'verificado' &&
    lap287.serieCapturada === 'abc-12345' && !!lap287.verificadoPor && !!lap287.verificadoEn;
  var g287dif = invVerificarConSerie(pc287.id, 'OTRA99999') === 'diferencia' &&
    pc287.estado === 'diferencia' &&
    document.getElementById('invItems').innerHTML.includes('no coincide');
  var foto287 = 'data:image/jpeg;base64,' + 'A'.repeat(4000);
  var g287foto = invVerificarConFoto(mon287.id, foto287) === 'verificado' &&
    mon287.foto === foto287 && !!mon287.verificadoEn;
  var r287 = invResumen(invItemsDe(inv287.id));
  var g287avance = r287.total === 3 && r287.verificados === 2 && r287.diferencias === 1 &&
    r287.pendientes === 0 &&
    document.getElementById('invAvance').textContent.includes('Verificados 2 de 3');
  var g287noEnc = invMarcarNoEncontrado(mon287.id) === 'no_encontrado' &&
    invResumen(invItemsDe(inv287.id)).noEncontrados === 1;
  var g287desmarcar = invDesmarcar(mon287.id) === 'pendiente' &&
    invResumen(invItemsDe(inv287.id)).pendientes === 1;
  invVerificarConFoto(mon287.id, foto287);
  console.log('287G) verificar con serie que coincide:', g287serie,
    '| diferencia de serie señalada:', g287dif,
    '| verificar con foto:', g287foto,
    '| avance 2 de 3 con diferencia:', g287avance,
    '| no encontrado:', g287noEnc, '| desmarcar:', g287desmarcar);

  // 287H: reporte de verificados (Excel + PDF + texto WA/correo).
  var tabla287 = invReporteFilas(inv287, invItemsDe(inv287.id));
  var h287filas = tabla287.rows.length === 3 &&
    tabla287.headers[11] === 'ESTADO' && tabla287.headers[12] === 'FOTO' &&
    tabla287.rows.some(function (r) { return r[11].indexOf('Verificado') === 0 && r[5] === 'abc-12345'; }) &&
    tabla287.rows.some(function (r) { return r[11].indexOf('Diferencia de serie') === 0; }) &&
    tabla287.rows.some(function (r) { return r[12] === 'Sí'; });
  var xlsxRep287 = invReporteXlsxBlob(inv287, invItemsDe(inv287.id));
  var filasRep287 = await invParseXlsx(await xlsxRep287.arrayBuffer());
  var h287xlsx = filasRep287.length === 4 && filasRep287[0][0] === 'Equipo / modelo' &&
    filasRep287[0][11] === 'ESTADO' && filasRep287[0][12] === 'FOTO' &&
    filasRep287.some(function (f) { return String(f[11] || '').indexOf('Diferencia de serie') === 0; });
  var pdfRep287 = await invReportePdfBlob(inv287, invItemsDe(inv287.id));
  var pdfTxt287 = new TextDecoder('latin1').decode(await pdfRep287.arrayBuffer());
  var h287pdf = pdfRep287.type === 'application/pdf' && pdfTxt287.indexOf('%PDF') === 0 &&
    pdfTxt287.includes('Inventario Sucursal Centro') &&
    pdfTxt287.includes('Verificados 2 de 3') &&
    pdfTxt287.includes('NO COINCIDE');
  var texto287 = invReporteTexto(inv287, invItemsDe(inv287.id));
  var h287texto = texto287.includes('Verificados 2 de 3') &&
    texto287.includes('Diferencias de serie') && texto287.includes('OTRA99999');
  console.log('287H) filas del reporte:', h287filas,
    '| Excel del reporte releído:', h287xlsx,
    '| PDF del reporte generado:', h287pdf,
    '| texto para WhatsApp/correo:', h287texto);

  // 287I: módulo Inventarios apagable (oculto analista / atenuado
  // admin / guarda de ruta), patrón de los demás módulos.
  doLogin('usuario');
  modReset279();
  showVista('inicio');
  modulosAplicar({ inventarios: false });
  var i287usu = document.getElementById('btnGoInventarios').hidden === true;
  showVista('inventarios');
  var i287guarda = document.getElementById('viewInventarios').hidden === true &&
    document.getElementById('viewInicio').hidden === false;
  doLogin('admin');
  modulosAplicar({ inventarios: false });
  var i287adm = document.getElementById('btnGoInventarios').hidden === false &&
    document.getElementById('btnGoInventarios').classList.contains('modulo-off');
  showVista('inventarios');
  var i287admEntra = document.getElementById('viewInventarios').hidden === false;
  modReset279();
  doLogin('usuario');
  showVista('inicio');
  var i287activo = moduloActivo('inventarios') === true &&
    document.getElementById('btnGoInventarios').hidden === false;
  console.log('287I) apagado: oculto para analista:', i287usu,
    '| guarda de ruta lo devuelve a Inicio:', i287guarda,
    '| admin lo ve atenuado:', i287adm, '| admin sí entra:', i287admEntra,
    '| por defecto activo:', i287activo);

  // 287J: sincronización con nube simulada (crear + verificar sube
  // inventario e items con creadoPor del dueño; suscripción filtra).
  var nube287 = { invs: {}, items: {}, subs: [] };
  var cloudOrig287 = window.Cloud;
  window.Cloud = Object.assign({}, cloudOrig287, {
    upsertInventario: async function (inv) { nube287.invs[inv.id] = inv; },
    upsertInventarioItem: async function (invId, item) {
      nube287.items[invId + '/' + item.id] = item;
    },
    subscribeInventarios: function (cb, uid) {
      nube287.subs.push(uid);
      cb(Object.keys(nube287.invs).map(function (k) { return nube287.invs[k]; })
        .filter(function (inv) { return !uid || inv.creadoPor === uid; }));
      return function () {};
    },
    subscribeInventarioItems: function (invId, cb) {
      cb(Object.keys(nube287.items)
        .filter(function (k) { return k.indexOf(invId + '/') === 0; })
        .map(function (k) { return nube287.items[k]; }));
      return function () {};
    },
    deleteInventario: async function (id) { delete nube287.invs[id]; },
    deleteInventarioItem: async function (invId, itemId) {
      delete nube287.items[invId + '/' + itemId];
    }
  });
  CLOUD_ENABLED = true;
  doLogin('usuario');
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  cloudInvUnsub = null; cloudInvItemsUnsub = null;
  invSuscribir();
  var invNube287 = invCrear('Inventario Nube', '2026-12-20', 'Almacén');
  var eqNube287 = invAgregarEquipo({ equipo: 'PC Dell', serie: 'NUBE1234',
    ubicacion: 'Almacén', responsable: 'Ana' });
  invVerificarConSerie(eqNube287.id, 'NUBE1234');
  await sleep(50);
  var j287sube = !!nube287.invs[invNube287.id] &&
    nube287.invs[invNube287.id].creadoPor === 'u1' &&
    nube287.invs[invNube287.id].resumen.verificados === 1 &&
    !!nube287.items[invNube287.id + '/' + eqNube287.id] &&
    nube287.items[invNube287.id + '/' + eqNube287.id].estado === 'verificado' &&
    nube287.items[invNube287.id + '/' + eqNube287.id].creadoPor === 'u1' &&
    !('pendienteSync' in nube287.items[invNube287.id + '/' + eqNube287.id]);
  var j287filtro = nube287.subs[0] === 'u1';
  window.Cloud = cloudOrig287;
  CLOUD_ENABLED = false;
  cloudInvUnsub = null; cloudInvItemsUnsub = null;
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  invGuardarLocal();
  console.log('287J) nube: inventario+item verificados con creadoPor dueño:', j287sube,
    '| suscripción del analista filtrada por uid:', j287filtro);

  // 287K: plantilla de inventarios entregada a Gerardo (encabezados
  // Serie, Equipo, Marca, Modelo, Usuario, Ubicación, Estado,
  // Observaciones + hoja Instrucciones): se sube sin cambios.
  // Marca/Modelo se combinan con Equipo, Usuario es el responsable,
  // Estado/Observaciones quedan en observaciones y NADA nace
  // verificado por la columna Estado.
  var encPlantilla287 = ['Serie', 'Equipo', 'Marca', 'Modelo', 'Usuario',
    'Ubicación', 'Estado', 'Observaciones'];
  var xlsxPlantilla287 = buildXlsxFromTable(encPlantilla287,
    [['EJEMPLO-001', 'Laptop', 'HP', 'ProBook 440', 'Nombre del usuario',
      'Oficina / piso', 'Por verificar', 'Fila de ejemplo: bórrala antes de usar'],
     ['EJEMPLO-002', 'Monitor', 'Dell', 'P2422H', '', '', 'Por verificar', ''],
     ['EJEMPLO-003', 'Impresora', 'HP', 'LaserJet', '', '', 'Verificado', 'Con tóner nuevo']],
    'Inventario');
  var parsedPlantilla287 = invEquiposDesdeFilas(
    await invParseXlsx(await xlsxPlantilla287.arrayBuffer()));
  var k287replica = parsedPlantilla287.conEncabezados &&
    parsedPlantilla287.equipos.length === 3 &&
    parsedPlantilla287.equipos[0].equipo === 'Laptop HP ProBook 440' &&
    parsedPlantilla287.equipos[0].marca === 'HP' &&
    parsedPlantilla287.equipos[0].modelo === 'ProBook 440' &&
    parsedPlantilla287.equipos[0].serieEsperada === 'EJEMPLO-001' &&
    parsedPlantilla287.equipos[0].responsable === 'Nombre del usuario' &&
    parsedPlantilla287.equipos[0].ubicacion === 'Oficina / piso' &&
    parsedPlantilla287.equipos[0].observaciones ===
      'Fila de ejemplo: bórrala antes de usar' &&
    parsedPlantilla287.equipos[1].equipo === 'Monitor Dell P2422H' &&
    parsedPlantilla287.equipos[2].observaciones ===
      'Con tóner nuevo · Estado en Excel: Verificado';
  // Archivo real de la plantilla, si está en la máquina de Gerardo.
  var k287real = true, k287realNota = 'sin archivo real (réplica fiel)';
  var rutaPlantilla287 = '/home/hatch/workspace/proactivity/plantilla-inventarios-checklist-2026-12-20.xlsx';
  if (fs.existsSync(rutaPlantilla287)) {
    var bufPlantilla287 = fs.readFileSync(rutaPlantilla287);
    var filasReal287 = await invParseXlsx(bufPlantilla287.buffer.slice(
      bufPlantilla287.byteOffset, bufPlantilla287.byteOffset + bufPlantilla287.byteLength));
    var parsedReal287 = invEquiposDesdeFilas(filasReal287);
    k287real = JSON.stringify(filasReal287[0]) === JSON.stringify(
        ['Serie', 'Tipo', 'Equipo', 'Marca', 'Modelo', 'Usuario',
         'Ubicación', 'Estado', 'Observaciones']) &&
      parsedReal287.equipos.length === 8 &&
      parsedReal287.equipos[0].equipo === 'Laptop HP ProBook 440' &&
      parsedReal287.equipos[0].tipoHardware === 'Computadora/Laptop' &&
      parsedReal287.equipos[0].responsable === 'Nombre del usuario' &&
      parsedReal287.equipos[1].tipoHardware === 'Impresora' &&
      parsedReal287.equipos[2].equipo === 'Radio Motorola R2' &&
      parsedReal287.equipos[2].tipoHardware === 'Radio' &&
      parsedReal287.equipos[3].tipoHardware === 'Mochila' &&
      parsedReal287.equipos[4].tipoHardware === 'Mouse' &&
      parsedReal287.equipos[6].tipoHardware === 'Escáner de pistola' &&
      parsedReal287.equipos[7].tipoHardware === 'Monitor';
    k287realNota = 'plantilla real con Tipo leída (8 ejemplos), Instrucciones ignorada';
  }
  // Importar la réplica: todo nace pendiente aunque Estado diga
  // Verificado, y las observaciones llegan al item y al reporte.
  doLogin('usuario');
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  var invPlantilla287 = invCrear('Inventario Plantilla', '2026-12-20', '');
  var impPlantilla287 = invImportarEquipos(parsedPlantilla287.equipos);
  var itemsPlantilla287 = invItemsDe(invPlantilla287.id);
  var k287import = impPlantilla287.agregados === 3 &&
    itemsPlantilla287.every(function (it) { return it.estado === 'pendiente'; }) &&
    itemsPlantilla287[0].observaciones ===
      'Fila de ejemplo: bórrala antes de usar' &&
    itemsPlantilla287[2].marca === 'HP' &&
    document.getElementById('invItems').innerHTML.includes('Laptop HP ProBook 440');
  var tablaPlantilla287 = invReporteFilas(invPlantilla287, itemsPlantilla287);
  var k287reporte = tablaPlantilla287.headers[10] === 'Observaciones' && tablaPlantilla287.headers[1] === 'Tipo' &&
    tablaPlantilla287.rows[2][10].includes('Estado en Excel: Verificado');
  // Orden cambiado, mayúsculas, sin acentos y columna extra.
  var variante287 = invEquiposDesdeFilas([
    ['OBSERVACIONES', 'Extra', 'ESTADO', 'ubicacion', 'USUARIO', 'modelo', 'MARCA', 'equipo', 'SERIE'],
    ['Pantalla con detalle', 'x', 'Verificado', 'Planta 2', 'María',
     'Latitude 5420', 'Dell', 'Laptop', 'ABC123']]);
  var k287variante = variante287.equipos.length === 1 &&
    variante287.equipos[0].equipo === 'Laptop Dell Latitude 5420' &&
    variante287.equipos[0].responsable === 'María' &&
    variante287.equipos[0].observaciones ===
      'Pantalla con detalle · Estado en Excel: Verificado';
  console.log('287K) plantilla (Serie/Equipo/Marca/Modelo/Usuario/Ubicación/Estado/Observaciones) mapeada:', k287replica,
    '| ' + k287realNota + ':', k287real,
    '| importa pendiente, sin heredar verificado:', k287import,
    '| observaciones en reporte:', k287reporte,
    '| orden/mayúsculas/acentos/columna extra:', k287variante);

  // 288: etiquetas Word 56 × 25 mm para rollo con QR al registro
  // público del equipo (token aleatorio, página inventario.html).
  var html288 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var rules288 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var fb288 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var bundle288 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.bundle.js', 'utf8');
  var pagina288 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/hosting/public/inventario.html', 'utf8');
  var a288ui = html288.includes('id="btnInvEtiquetas"') &&
    html288.includes('🏷️ Etiquetas Word') &&
    html288.includes('id="invEtiquetasAlcance"') &&
    html288.includes('Solo verificados') && html288.includes('56 × 25 mm');
  var a288iniciales = invIniciales('Gerardo Cruz') === 'G.C.' &&
    invIniciales('María José Pérez') === 'M.J.' &&
    invIniciales('gerardo.cruzhz@linux.com') === 'G.C.' &&
    invFechaHoraEtiqueta(new Date(2026, 11, 20, 10, 15).getTime()) === '20/12/2026 · 10:15';
  console.log('288A) botón y selector de etiquetas en Inventarios:', a288ui,
    '| iniciales y fecha/hora de etiqueta:', a288iniciales);

  doLogin('usuario');
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  var inv288 = invCrear('Inventario Etiquetas', '2026-12-20', 'Sistemas');
  var eq288a = invAgregarEquipo({ equipo: 'Laptop HP ProBook 440', marca: 'HP', modelo: 'ProBook 440', serie: 'SERIE-001', ubicacion: 'Oficina 1', responsable: 'Ana' });
  var eq288b = invAgregarEquipo({ equipo: 'Monitor Dell P2422H', marca: 'Dell', modelo: 'P2422H', serie: 'SERIE-002', ubicacion: 'Oficina 2', responsable: 'Luis' });
  var eq288c = invAgregarEquipo({ equipo: 'Impresora HP LaserJet', serie: 'SERIE-003' });
  invVerificarConSerie(eq288a.id, 'SERIE-001');
  invVerificarConSerie(eq288b.id, 'SERIE-002');
  [eq288a, eq288b].forEach(function (it) {
    it.verificadoPor = 'Gerardo Cruz';
    it.verificadoEn = new Date(2026, 11, 20, 10, 15).getTime();
  });
  var token288 = invAsegurarTokenPublico(eq288a);
  var url288 = invUrlPublica(eq288a);
  var a288token = invTokenPublicoValido(token288) && token288.length === 22 &&
    url288 === 'https://checklist-soporte.web.app/inventario.html?t=' + token288 &&
    url288.length === 74 && invAsegurarTokenPublico(eq288a) === token288;
  var reg288 = invRegistroPublico(inv288, eq288a);
  var a288registro = reg288.equipo === 'Laptop HP ProBook 440' &&
    reg288.marca === 'HP' && reg288.modelo === 'ProBook 440' &&
    reg288.serieEsperada === 'SERIE-001' && reg288.serieCapturada === 'SERIE-001' &&
    reg288.estado === 'verificado' && reg288.verificadoPor === 'Gerardo Cruz' &&
    reg288.ubicacion === 'Oficina 1' && reg288.responsable === 'Ana' &&
    !('publicToken' in reg288);
  console.log('288B) token QR de 128 bits y URL pública:', a288token,
    '| registro público completo sin token dentro:', a288registro);

  var qr288 = qrMatriz(url288);
  var png288 = qrPngBytes(url288);
  var a288qr = qr288.version === 5 && qr288.size === 37 &&
    qr288.modulos[0][0] === true && qr288.modulos[0][7] === false &&
    qr288.modulos[6][8] === true && qr288.modulos[qr288.size - 8][8] === true &&
    png288[0] === 137 && png288[1] === 80 && png288[2] === 78 && png288[3] === 71 &&
    png288.length > 10000;
  console.log('288C) QR versión 5 (37×37) y PNG 1 bit generado offline:', a288qr,
    '| bytes PNG:', png288.length);

  var docx288 = invEtiquetasDocxBlob(inv288, [eq288a, eq288b]);
  var zip288 = await invZipEntradas(await docx288.arrayBuffer());
  var dec288 = new TextDecoder();
  var docXml288 = dec288.decode(await invZipLeer(zip288, 'word/document.xml'));
  var rels288 = dec288.decode(await invZipLeer(zip288, 'word/_rels/document.xml.rels'));
  var tipos288 = dec288.decode(await invZipLeer(zip288, '[Content_Types].xml'));
  var media288 = Object.keys(zip288.entradas).filter(function (k) { return k.indexOf('word/media/qr') === 0; });
  var a288docx = docXml288.includes('<w:pgSz w:w="3175" w:h="1417" w:orient="landscape"/>') &&
    docXml288.includes('<w:pgMar w:top="30" w:right="50" w:bottom="30" w:left="50"') &&
    (docXml288.match(/<w:pageBreakBefore\/>/g) || []).length === 1 &&
    (docXml288.match(/REVISADO/g) || []).length === 2 &&
    !docXml288.includes('VERIFICADO') && !docXml288.includes('POR VERIFICAR') &&
    docXml288.includes('20/12/2026 · 10:15') && docXml288.includes('GERARDO') &&
    !docXml288.includes('G.C.') &&
    docXml288.includes('Serie: SERIE-001') && docXml288.includes('Serie: SERIE-002') &&
    media288.length === 2 && rels288.includes('media/qr1.png') &&
    rels288.includes('media/qr2.png') && tipos288.includes('Extension="png"') &&
    tipos288.includes('wordprocessingml.document.main+xml');
  console.log('288D) docx página exacta 56×25 mm (3175×1417 twips), 1 etiqueta/página, contenido y QR:', a288docx,
    '| bytes docx:', docx288.size);

  // Generación completa: solo verificados por defecto, registro
  // público sincronizado por equipo; «todos» incluye el pendiente.
  var publicos288 = {};
  window.Cloud.upsertInventario = async function () {};
  window.Cloud.upsertInventarioItem = async function () {};
  window.Cloud.upsertInventarioPublico = async function (token, datos) { publicos288[token] = datos; };
  window.Cloud.deleteInventarioPublico = async function (token) { delete publicos288[token]; };
  CLOUD_ENABLED = true;
  document.getElementById('invEtiquetasAlcance').value = 'verificados';
  var gen288 = await invGenerarEtiquetas();
  var a288gen = !!gen288 && gen288.etiquetas === 2 && gen288.sincronizados === 2 &&
    Object.keys(publicos288).length === 2 &&
    publicos288[eq288a.publicToken].serieCapturada === 'SERIE-001' &&
    gen288.name.endsWith('.docx');
  document.getElementById('invEtiquetasAlcance').value = 'todos';
  var gen288todos = await invGenerarEtiquetas();
  var a288todos = !!gen288todos && gen288todos.etiquetas === 3 &&
    Object.keys(publicos288).length === 3 &&
    publicos288[eq288c.publicToken].estado === 'pendiente';
  console.log('288E) generar etiquetas solo verificados + QR sincronizado:', a288gen,
    '| selector todos incluye pendiente:', a288todos);

  var a288nube = fb288.includes('upsertInventarioPublico') &&
    fb288.includes('deleteInventarioPublico') &&
    bundle288.includes('inventarioPublico') &&
    rules288.includes('match /inventarioPublico/{token}') &&
    rules288.includes('allow get: if true;') &&
    rules288.includes('allow list: if false;') &&
    pagina288.includes("collection('inventarioPublico')") &&
    pagina288.includes('Serie esperada') && pagina288.includes('Serie capturada') &&
    pagina288.includes('fotoEquipo') && pagina288.includes('Verificado por');
  console.log('288F) página pública inventario.html + regla get-sí/list-no + bundle:', a288nube);


  // 289: Inventarios — tipo de hardware (selector con Otro libre,
  // columna Tipo en Excel, filtro) y observaciones editables en la
  // app (agregar, editar y al verificar) (2.5.49).
  var html289 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle289 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var desk289 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var pagina289 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/hosting/public/inventario.html', 'utf8');
  var a289ver = (html289.match(/2\.5\.49/g) || []).length === 3 &&
    !html289.includes('2.5.48') &&
    gradle289.includes('versionCode 103') &&
    gradle289.includes('versionName "2.5.49"') &&
    desk289.includes('"version": "2.5.49"');
  var a289ui = html289.includes('id="fInvEqTipo"') &&
    html289.includes('<option>Radio</option>') &&
    html289.includes('<option>Mochila</option>') &&
    html289.includes('<option>Escáner de pistola</option>') &&
    html289.includes('<option>Otro</option>') &&
    html289.includes('id="fInvEqTipoOtro"') &&
    html289.includes('id="fInvEqObservaciones"') &&
    html289.includes('id="invFiltroTipo"') &&
    pagina289.includes('Tipo de hardware') &&
    pagina289.includes('d.tipoHardware');
  console.log('289A) versión 2.5.49 / versionCode 103 / desktop:', a289ver,
    '| selector de tipo + Otro + observaciones + filtro + página pública:', a289ui);

  // 289B: agregar a mano con tipo (normalizado) y observaciones;
  // Otro con texto libre; y desde el formulario (selector + Otro).
  CLOUD_ENABLED = false;
  doLogin('usuario');
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  invFiltro = 'todos'; invFiltroTipo = 'todos'; invEditandoId = null;
  var inv289 = invCrear('Inventario Hardware', '2026-12-20', 'Sistemas');
  var radio289 = invAgregarEquipo({ equipo: 'Radio Motorola R2', serie: 'RAD-001',
    tipoHardware: 'radio', ubicacion: 'Caseta', responsable: 'Ana',
    observaciones: 'Con batería y cargador' });
  var b289radio = radio289.tipoHardware === 'Radio' &&
    radio289.observaciones === 'Con batería y cargador' &&
    document.getElementById('invItems').innerHTML.includes('Tipo: Radio') &&
    document.getElementById('invItems').innerHTML.includes('Observaciones: Con batería y cargador') &&
    document.getElementById('invItems').innerHTML.includes('id="invObs-' + radio289.id + '"') &&
    document.getElementById('invItems').innerHTML.includes('data-inv-editar="' + radio289.id + '"');
  var monitor289 = invAgregarEquipo({ equipo: 'Monitor Dell P2422H', serie: 'MON-001',
    tipoHardware: 'Monitor', observaciones: 'Otro tipo libre' });
  var b289otro = monitor289.tipoHardware === 'Monitor' &&
    invTipoHardwareOpcionesHtml('Monitor').includes('<option selected>Otro</option>');
  document.getElementById('fInvEqEquipo').value = 'Mochila Targus';
  document.getElementById('fInvEqSerie').value = 'MOC-001';
  document.getElementById('fInvEqUbicacion').value = 'Almacén';
  document.getElementById('fInvEqResponsable').value = 'Luis';
  document.getElementById('fInvEqTipo').value = 'Mochila';
  document.getElementById('fInvEqTipoOtro').value = '';
  document.getElementById('fInvEqObservaciones').value = 'Para laptop de 15.6';
  var mochila289 = invAgregarEquipo();
  var b289form = !!mochila289 && mochila289.tipoHardware === 'Mochila' &&
    mochila289.observaciones === 'Para laptop de 15.6';
  document.getElementById('fInvEqEquipo').value = 'Tablet Samsung';
  document.getElementById('fInvEqSerie').value = 'TAB-001';
  document.getElementById('fInvEqTipo').value = 'Otro';
  document.getElementById('fInvEqTipoOtro').value = 'Tablet';
  document.getElementById('fInvEqObservaciones').value = '';
  var tablet289 = invAgregarEquipo();
  var b289formOtro = !!tablet289 && tablet289.tipoHardware === 'Tablet';
  console.log('289B) agregar radio con tipo+observaciones en tarjeta:', b289radio,
    '| Otro libre (Monitor):', b289otro,
    '| formulario Mochila+observaciones:', b289form,
    '| formulario Otro=Tablet:', b289formOtro);

  // 289C: editar equipo (tipo, observaciones y demás) + panel de
  // edición en la tarjeta.
  var edit289 = invEditarEquipo(monitor289.id, { tipoHardware: 'impresora',
    observaciones: 'En realidad es impresora de red', ubicacion: 'Recepción' });
  var c289editar = !!edit289 && monitor289.tipoHardware === 'Impresora' &&
    monitor289.observaciones === 'En realidad es impresora de red' &&
    monitor289.ubicacion === 'Recepción' &&
    document.getElementById('invItems').innerHTML.includes('Tipo: Impresora');
  invEditarEquipo(monitor289.id, { tipoHardware: 'Monitor',
    observaciones: 'Otro tipo libre' });
  invEditandoId = radio289.id;
  invRenderDetalle();
  var c289panel = document.getElementById('invItems').innerHTML
      .includes('id="invEditTipo-' + radio289.id + '"') &&
    document.getElementById('invItems').innerHTML
      .includes('id="invEditObs-' + radio289.id + '"') &&
    document.getElementById('invItems').innerHTML
      .includes('data-inv-editar-guardar="' + radio289.id + '"');
  invEditandoId = null;
  invRenderDetalle();
  console.log('289C) editar tipo+observaciones+ubicación:', c289editar,
    '| panel de edición con tipo y observaciones:', c289panel);

  // 289D: Excel con columna Tipo (encabezado flexible, valores
  // normalizados o libres) y sin columna Tipo (plantilla anterior).
  var parsedTipo289 = invEquiposDesdeFilas([
    ['TIPO DE HARDWARE', 'Serie', 'Equipo', 'Observaciones'],
    ['radio', 'RAD-100', 'Radio Motorola', 'Con cargador'],
    ['Mouse', 'MOU-100', 'Mouse Logitech', ''],
    ['escáner', 'ESC-100', 'Escáner Honeywell', 'Pistola de códigos'],
    ['PC', 'PC-100', 'PC HP', ''],
    ['Cargador', 'CAR-100', 'Cargador USB-C', 'Tipo libre'],
    ['teclado', 'TEC-100', 'Teclado Logitech', '']]);
  var d289conTipo = parsedTipo289.equipos.length === 6 &&
    parsedTipo289.equipos[0].tipoHardware === 'Radio' &&
    parsedTipo289.equipos[0].observaciones === 'Con cargador' &&
    parsedTipo289.equipos[1].tipoHardware === 'Mouse' &&
    parsedTipo289.equipos[2].tipoHardware === 'Escáner de pistola' &&
    parsedTipo289.equipos[3].tipoHardware === 'Computadora/Laptop' &&
    parsedTipo289.equipos[4].tipoHardware === 'Cargador' &&
    parsedTipo289.equipos[5].tipoHardware === 'Teclado';
  var parsedSinTipo289 = invEquiposDesdeFilas([
    ['Serie', 'Equipo', 'Marca', 'Modelo', 'Usuario', 'Ubicación', 'Estado', 'Observaciones'],
    ['EJEMPLO-001', 'Laptop', 'HP', 'ProBook 440', 'Ana', 'Oficina', 'Por verificar', 'Sin tipo']]);
  var d289sinTipo = parsedSinTipo289.equipos.length === 1 &&
    parsedSinTipo289.equipos[0].tipoHardware === '' &&
    parsedSinTipo289.equipos[0].equipo === 'Laptop HP ProBook 440' &&
    parsedSinTipo289.equipos[0].observaciones === 'Sin tipo';
  // Copia de la plantilla anterior (sin Tipo), si sigue en /tmp.
  var d289vieja = true, d289viejaNota = 'sin copia anterior (réplica fiel)';
  var rutaVieja289 = '/tmp/plantilla-sin-tipo-2.5.48.xlsx';
  if (fs.existsSync(rutaVieja289)) {
    var bufVieja289 = fs.readFileSync(rutaVieja289);
    var parsedVieja289 = invEquiposDesdeFilas(await invParseXlsx(
      bufVieja289.buffer.slice(bufVieja289.byteOffset,
        bufVieja289.byteOffset + bufVieja289.byteLength)));
    d289vieja = parsedVieja289.equipos.length === 3 &&
      parsedVieja289.equipos.every(function (e) { return e.tipoHardware === ''; }) &&
      parsedVieja289.equipos[0].equipo === 'Laptop HP ProBook 440';
    d289viejaNota = 'plantilla anterior sin Tipo importa igual';
  }
  console.log('289D) Excel con Tipo normaliza/libre:', d289conTipo,
    '| Excel sin Tipo (réplica anterior):', d289sinTipo,
    '| ' + d289viejaNota + ':', d289vieja);

  // 289E: observaciones al verificar (serie desde la tarjeta y foto
  // con valor), guardar observaciones y refresco del registro
  // público + pendienteSync sin conexión.
  invRenderDetalle();
  document.getElementById('invObs-' + radio289.id).value = 'Obs al verificar: batería al 90%';
  var e289serie = invVerificarConSerie(radio289.id, 'RAD-001') === 'verificado' &&
    radio289.observaciones === 'Obs al verificar: batería al 90%';
  var foto289 = 'data:image/jpeg;base64,' + 'B'.repeat(4000);
  var e289foto = invVerificarConFoto(mochila289.id, foto289, null,
      'Obs con foto: cierre en buen estado') === 'verificado' &&
    mochila289.observaciones === 'Obs con foto: cierre en buen estado';
  var publicos289 = {}, itemsNube289 = {};
  window.Cloud.upsertInventario = async function () {};
  window.Cloud.upsertInventarioItem = async function (invId, item) {
    itemsNube289[item.id] = item;
  };
  window.Cloud.upsertInventarioPublico = async function (token, datos) {
    publicos289[token] = datos;
  };
  CLOUD_ENABLED = true;
  var token289 = invAsegurarTokenPublico(radio289);
  invGuardarObservaciones(radio289.id, 'Obs editada ya verificado');
  await sleep(50);
  var reg289 = publicos289[token289] || {};
  var e289publico = reg289.tipo === 'inventario-equipo' &&
    reg289.tipoHardware === 'Radio' &&
    reg289.observaciones === 'Obs editada ya verificado' &&
    (itemsNube289[radio289.id] || {}).tipoHardware === 'Radio' &&
    radio289.pendienteSync === false;
  window.Cloud.upsertInventarioItem = async function () {
    throw new Error('sin conexión');
  };
  invEditarEquipo(radio289.id, { observaciones: 'Obs offline' });
  await sleep(50);
  var e289offline = radio289.pendienteSync === true &&
    String(localStorage.getItem(INV_LS_KEY) || '').includes('Obs offline') &&
    String(localStorage.getItem(INV_LS_KEY) || '').includes('Radio');
  CLOUD_ENABLED = false;
  invGuardarObservaciones(radio289.id, 'Obs al verificar: batería al 90%');
  console.log('289E) observaciones al verificar con serie:', e289serie,
    '| al verificar con foto:', e289foto,
    '| editar obs. refresca registro público (tipoHardware):', e289publico,
    '| offline: pendienteSync + caché local:', e289offline);

  // 289F: tipo y observaciones en reporte Excel/PDF, etiqueta Word y
  // registro público; equipo viejo sin tipo no se rompe; filtro.
  var tabla289 = invReporteFilas(inv289, invItemsDe(inv289.id));
  var filaRadio289 = tabla289.rows.filter(function (r) {
    return r[0] === 'Radio Motorola R2';
  })[0] || [];
  var f289excel = tabla289.headers[1] === 'Tipo' &&
    tabla289.headers[10] === 'Observaciones' &&
    tabla289.headers[11] === 'ESTADO' && tabla289.headers[12] === 'FOTO' &&
    filaRadio289[1] === 'Radio' &&
    filaRadio289[10] === 'Obs al verificar: batería al 90%';
  var xlsx289 = invReporteXlsxBlob(inv289, invItemsDe(inv289.id));
  var hojasXlsx289 = await invParseXlsxHojas(await xlsx289.arrayBuffer());
  var filasXlsx289 = [];
  hojasXlsx289.forEach(function (h) { filasXlsx289 = filasXlsx289.concat(h.filas); });
  var f289xlsx = hojasXlsx289.some(function (h) { return h.nombre === 'Radios'; }) &&
    hojasXlsx289.some(function (h) { return h.nombre === 'Mochilas'; }) &&
    filasXlsx289.some(function (f) { return f[1] === 'Mochila'; });
  var pdf289 = await invReportePdfBlob(inv289, invItemsDe(inv289.id));
  var pdfTxt289 = new TextDecoder('latin1').decode(await pdf289.arrayBuffer());
  var f289pdf = pdfTxt289.includes('Tipo: Radio') &&
    pdfTxt289.includes('Tipo: Mochila') &&
    pdfTxt289.includes('Observaciones: Obs al verificar');
  var docx289 = invEtiquetasDocxBlob(inv289, [radio289]);
  var zip289 = await invZipEntradas(await docx289.arrayBuffer());
  var docXml289 = new TextDecoder().decode(
    await invZipLeer(zip289, 'word/document.xml'));
  var f289etiqueta = docXml289.includes('Radio') &&
    docXml289.includes('REVISADO') && !docXml289.includes('VERIFICADO');
  var viejo289 = { id: 'viejo289', equipo: 'Equipo viejo', serieEsperada: 'OLD-001',
    serieCapturada: '', ubicacion: '', responsable: '', inventario: '',
    marca: '', modelo: '', observaciones: '', estado: 'pendiente',
    foto: '', verificadoPor: '', verificadoEn: null, creadoPor: 'u1',
    createdAt: Date.now(), updatedAt: Date.now(), pendienteSync: false };
  invItemsPorInv[inv289.id].push(viejo289);
  invRenderDetalle();
  var tablaViejo289 = invReporteFilas(inv289, [viejo289]);
  var regViejo289 = invRegistroPublico(inv289, viejo289);
  var f289viejo = invTipoHardwareDe(viejo289) === '' &&
    tablaViejo289.rows[0][1] === '—' &&
    regViejo289.tipoHardware === '' &&
    regViejo289.tipo === 'inventario-equipo' &&
    document.getElementById('invItems').innerHTML.includes('Equipo viejo') &&
    !document.getElementById('invItems').innerHTML.includes('undefined');
  invFiltroTipo = 'Radio';
  invRenderDetalle();
  var f289filtro = document.getElementById('invItems').innerHTML
      .includes('Radio Motorola R2') &&
    !document.getElementById('invItems').innerHTML.includes('Mochila Targus');
  invFiltroTipo = '__sin_tipo__';
  invRenderDetalle();
  var f289sinTipo = document.getElementById('invItems').innerHTML
      .includes('Equipo viejo') &&
    !document.getElementById('invItems').innerHTML.includes('Radio Motorola R2');
  invFiltroTipo = 'todos';
  invRenderDetalle();
  console.log('289F) tipo+obs. en reporte Excel:', f289excel,
    '| Excel releído:', f289xlsx,
    '| PDF:', f289pdf,
    '| etiqueta Word con tipo:', f289etiqueta,
    '| equipo viejo sin tipo no se rompe:', f289viejo,
    '| filtro por tipo:', f289filtro,
    '| filtro sin tipo:', f289sinTipo);

  // 289G: importación multi-pestaña (Gerardo: «El reporte que subí
  // tiene varias pestañas» / «Que lea todas las pestañas del excel» /
  // «Cada pestaña es un tipo de equipo»). Se construye un .xlsx
  // DEFLATE de 6 pestañas con workbook+rels (archivos sheetN en otro
  // orden y targets en formatos distintos): Portada e Instrucciones
  // sin encabezados (saltadas), Radios sin columna Tipo (tipo del
  // nombre), Impresoras con columna Tipo (manda la fila; la pestaña
  // rellena la fila sin Tipo), Monitores (tipo desconocido: se
  // conserva el nombre, singular ligero) y Escáneres. Serie repetida
  // entre pestañas: deduplicada, gana la primera.
  var g289mapa = invTipoDesdeNombreHoja('Radios') === 'Radio' &&
    invTipoDesdeNombreHoja('radio') === 'Radio' &&
    invTipoDesdeNombreHoja('IMPRESORAS') === 'Impresora' &&
    invTipoDesdeNombreHoja('Mochilas') === 'Mochila' &&
    invTipoDesdeNombreHoja('Mouse') === 'Mouse' &&
    invTipoDesdeNombreHoja('Teclados') === 'Teclado' &&
    invTipoDesdeNombreHoja('Escáneres') === 'Escáner de pistola' &&
    invTipoDesdeNombreHoja('scanners') === 'Escáner de pistola' &&
    invTipoDesdeNombreHoja('Laptops') === 'Computadora/Laptop' &&
    invTipoDesdeNombreHoja('Computadoras') === 'Computadora/Laptop' &&
    invTipoDesdeNombreHoja('Monitores') === 'Monitor' &&
    invTipoDesdeNombreHoja('Tablets') === 'Tablet' &&
    invTipoDesdeNombreHoja('Cargadores') === 'Cargador' &&
    invTipoDesdeNombreHoja('Puntos de acceso') === 'Puntos de acceso' &&
    invTipoDesdeNombreHoja('Inventario') === '' &&
    invTipoDesdeNombreHoja('Hoja1') === '' &&
    invTipoDesdeNombreHoja('Sheet1') === '' &&
    invTipoDesdeNombreHoja('Equipos') === '' &&
    invTipoDesdeNombreHoja('Lista') === '';
  function hojaXml289(filas) {
    return '<?xml version="1.0" encoding="UTF-8"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' +
      filas.map(function (fila, r) {
        return '<row r="' + (r + 1) + '">' + fila.map(function (celda, c) {
          return '<c r="' + String.fromCharCode(65 + c) + (r + 1) +
            '" t="inlineStr"><is><t>' + xmlEsc(celda) + '</t></is></c>';
        }).join('') + '</row>';
      }).join('') + '</sheetData></worksheet>';
  }
  var hojasMulti289 = [
    { nombre: 'Portada', ruta: 'xl/worksheets/sheet3.xml', target: 'worksheets/sheet3.xml',
      filas: [['Reporte de inventario'], ['Generado por Sistemas'], ['Fecha', '20/12/2026']] },
    { nombre: 'Radios', ruta: 'xl/worksheets/sheet1.xml', target: '/xl/worksheets/sheet1.xml',
      filas: [['Serie', 'Equipo', 'Marca', 'Modelo', 'Usuario', 'Ubicación'],
        ['RAD-001', 'Radio', 'Motorola', 'R2', 'Ana', 'Caseta'],
        ['RAD-002', 'Radio', 'Motorola', 'R7', 'Luis', 'Caseta'],
        ['DUP-001', 'Radio de respaldo', 'Motorola', 'R2', '', 'Almacén']] },
    { nombre: 'Impresoras', ruta: 'xl/worksheets/sheet5.xml', target: './worksheets/sheet5.xml',
      filas: [['Serie', 'Tipo', 'Equipo', 'Marca', 'Modelo'],
        ['PRN-001', '', 'Impresora', 'HP', 'LaserJet'],
        ['PRN-002', 'Monitor', 'Monitor de red', 'Dell', 'P2422H'],
        ['DUP-001', 'Impresora', 'HP', 'LaserJet', '']] },
    { nombre: 'Monitores', ruta: 'xl/worksheets/sheet2.xml', target: 'worksheets/sheet2.xml',
      filas: [['Serie', 'Equipo'],
        ['MON-001', 'Monitor Dell P2422H'],
        ['MON-002', 'Monitor HP E24']] },
    { nombre: 'Escáneres', ruta: 'xl/worksheets/sheet4.xml', target: 'worksheets/sheet4.xml',
      filas: [['Serie', 'Equipo'],
        ['ESC-001', 'Escáner Honeywell Voyager']] },
    { nombre: 'Instrucciones', ruta: 'xl/worksheets/sheet6.xml', target: 'worksheets/sheet6.xml',
      filas: [['Cómo usar este reporte'], ['No borres las pestañas.']] }
  ];
  var wbMulti289 = '<?xml version="1.0" encoding="UTF-8"?>' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
    hojasMulti289.map(function (h, i) {
      // Una pestaña con r:id antes que name: el orden no debe importar.
      return i === 1
        ? '<sheet r:id="rId' + (i + 1) + '" sheetId="' + (i + 1) + '" name="' + xmlEsc(h.nombre) + '"/>'
        : '<sheet name="' + xmlEsc(h.nombre) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>';
    }).join('') + '</sheets></workbook>';
  var relsMulti289 = '<?xml version="1.0" encoding="UTF-8"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    hojasMulti289.map(function (h, i) {
      return '<Relationship Id="rId' + (i + 1) + '" ' +
        'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" ' +
        'Target="' + h.target + '"/>';
    }).join('') + '</Relationships>';
  var bufMulti289 = zipDeflate287(
    [{ name: 'xl/workbook.xml', data: enc287.encode(wbMulti289) },
     { name: 'xl/_rels/workbook.xml.rels', data: enc287.encode(relsMulti289) }]
    .concat(hojasMulti289.map(function (h) {
      return { name: h.ruta, data: enc287.encode(hojaXml289(h.filas)) };
    })));
  var hojasLeidas289 = await invParseXlsxHojas(bufMulti289);
  var g289orden = hojasLeidas289.length === 6 &&
    hojasLeidas289.map(function (h) { return h.nombre; }).join(',') ===
      'Portada,Radios,Impresoras,Monitores,Escáneres,Instrucciones' &&
    hojasLeidas289[1].filas[1][0] === 'RAD-001' &&
    hojasLeidas289[2].filas[1][0] === 'PRN-001';
  var primeraHoja289 = await invParseXlsx(bufMulti289);
  var g289primera = primeraHoja289[0][0] === 'Reporte de inventario';
  var parsedMulti289 = invEquiposDesdeHojas(hojasLeidas289);
  var infoPorNombre289 = {};
  parsedMulti289.hojas.forEach(function (h) { infoPorNombre289[h.nombre] = h; });
  var eqPorSerie289 = {};
  parsedMulti289.equipos.forEach(function (e) {
    (eqPorSerie289[e.serieEsperada] = eqPorSerie289[e.serieEsperada] || []).push(e);
  });
  var g289saltadas = infoPorNombre289.Portada.saltada === true &&
    infoPorNombre289.Portada.motivo === 'sin encabezados reconocibles' &&
    infoPorNombre289.Instrucciones.saltada === true &&
    infoPorNombre289.Radios.saltada === false &&
    parsedMulti289.equipos.length === 9;
  var g289tipos = eqPorSerie289['RAD-001'][0].tipoHardware === 'Radio' &&
    eqPorSerie289['RAD-001'][0].hoja === 'Radios' &&
    eqPorSerie289['PRN-001'][0].tipoHardware === 'Impresora' &&
    eqPorSerie289['PRN-002'][0].tipoHardware === 'Monitor' &&
    eqPorSerie289['MON-001'][0].tipoHardware === 'Monitor' &&
    eqPorSerie289['ESC-001'][0].tipoHardware === 'Escáner de pistola';
  console.log('289G) mapeo pestaña->tipo (conocido/desconocido/genérico):', g289mapa,
    '| todas las pestañas en orden workbook:', g289orden,
    '| invParseXlsx sigue dando la primera hoja:', g289primera,
    '| portada/instrucciones saltadas con motivo, 9 equipos:', g289saltadas,
    '| tipo de pestaña y columna Tipo manda:', g289tipos);

  // Importar el multi-pestaña completo con invSubirExcelArchivo:
  // desglose por pestaña, saltadas nombradas y duplicado entre
  // pestañas deduplicado (gana Radios, la primera).
  CLOUD_ENABLED = false;
  doLogin('usuario');
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  var invMulti289 = invCrear('Inventario Multi', '2026-12-20', 'Sucursal');
  var subidaMulti289 = await invSubirExcelArchivo({
    name: 'reporte-varias-pestanas.xlsx',
    arrayBuffer: async function () { return bufMulti289; }
  });
  var itemsMulti289 = invItemsDe(invMulti289.id);
  var dup289 = itemsMulti289.filter(function (it) {
    return it.serieEsperada === 'DUP-001';
  });
  var g289import = !!subidaMulti289 && subidaMulti289.agregados === 9 &&
    subidaMulti289.duplicados === 0 && itemsMulti289.length === 9 &&
    dup289.length === 2 &&
    itemsMulti289.filter(function (it) { return it.tipoHardware === 'Radio'; }).length === 3 &&
    itemsMulti289.filter(function (it) { return it.tipoHardware === 'Monitor'; }).length === 3 &&
    itemsMulti289.filter(function (it) { return it.tipoHardware === 'Impresora'; }).length === 2 &&
    itemsMulti289.filter(function (it) { return it.tipoHardware === 'Escáner de pistola'; }).length === 1;
  var msgMulti289 = 'Excel leído: 9 equipo(s) agregado(s) de 4 pestañas ' +
    '(Radios: 3; Impresoras: 3; Monitores: 2; Escáneres: 1; ' +
    'se saltó: Portada, Instrucciones).';
  var g289resumen = !!subidaMulti289 && subidaMulti289.mensaje === msgMulti289 &&
    document.getElementById('invExcelStatus').textContent === msgMulti289;
  console.log('289G2) importa todas juntas, dedup entre pestañas:', g289import,
    '| resumen con desglose y saltadas:', g289resumen,
    '| mensaje:', subidaMulti289 && subidaMulti289.mensaje);

  // 289H: regresión. Plantilla de dos hojas (Inventario +
  // Instrucciones): importa los ejemplos, salta Instrucciones y la
  // hoja «Inventario» NO fuerza tipo «Inventario» (la columna Tipo
  // manda; sin Tipo queda sin tipo). Réplica construida + archivo
  // real si está en la máquina.
  var bufPlantilla2Hojas289 = zipDeflate287([
    { name: 'xl/workbook.xml', data: enc287.encode(
      '<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
      '<sheet name="Inventario" sheetId="1" r:id="rId1"/>' +
      '<sheet name="Instrucciones" sheetId="2" r:id="rId2"/></sheets></workbook>') },
    { name: 'xl/_rels/workbook.xml.rels', data: enc287.encode(
      '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/></Relationships>') },
    { name: 'xl/worksheets/sheet1.xml', data: enc287.encode(hojaXml289([
      ['Serie', 'Tipo', 'Equipo', 'Marca', 'Modelo'],
      ['EJ-001', 'Radio', 'Radio', 'Motorola', 'R2'],
      ['EJ-002', '', 'Equipo sin tipo', '', '']])) },
    { name: 'xl/worksheets/sheet2.xml', data: enc287.encode(hojaXml289([
      ['Instrucciones de uso'], ['Llena una fila por equipo.']])) }
  ]);
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  var invPlantilla2Hojas289 = invCrear('Inventario Plantilla 2 hojas', '2026-12-20', '');
  var subidaPlantilla289 = await invSubirExcelArchivo({
    name: 'plantilla.xlsx',
    arrayBuffer: async function () { return bufPlantilla2Hojas289; }
  });
  var itemsPlantilla2Hojas289 = invItemsDe(invPlantilla2Hojas289.id);
  var h289plantilla = !!subidaPlantilla289 &&
    subidaPlantilla289.agregados === 2 &&
    subidaPlantilla289.mensaje === 'Excel leído: 2 equipo(s) agregado(s) de 1 pestaña ' +
      '(Inventario: 2; se saltó: Instrucciones).' &&
    itemsPlantilla2Hojas289[0].tipoHardware === 'Radio' &&
    itemsPlantilla2Hojas289[1].tipoHardware === '' &&
    subidaPlantilla289.hojas[0].tipoHoja === '';
  var h289real = true, h289realNota = 'sin archivo real (réplica de 2 hojas)';
  if (fs.existsSync(rutaPlantilla287)) {
    inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
    var invReal289 = invCrear('Inventario Plantilla Real', '2026-12-20', '');
    var bufReal289 = fs.readFileSync(rutaPlantilla287);
    var subidaReal289 = await invSubirExcelArchivo({
      name: 'plantilla-inventarios-checklist-2026-12-20.xlsx',
      arrayBuffer: async function () {
        return bufReal289.buffer.slice(bufReal289.byteOffset,
          bufReal289.byteOffset + bufReal289.byteLength);
      }
    });
    var itemsReal289 = invItemsDe(invReal289.id);
    h289real = !!subidaReal289 && subidaReal289.agregados === 8 &&
      subidaReal289.duplicados === 0 &&
      subidaReal289.mensaje === 'Excel leído: 8 equipo(s) agregado(s) de 1 pestaña ' +
        '(Inventario: 8; se saltó: Instrucciones).' &&
      itemsReal289.length === 8 &&
      itemsReal289.every(function (it) { return it.tipoHardware !== 'Inventario'; }) &&
      itemsReal289[0].tipoHardware === 'Computadora/Laptop' &&
      itemsReal289[2].tipoHardware === 'Radio';
    h289realNota = 'plantilla real: 8 ejemplos, Instrucciones saltada, sin tipo «Inventario»';
  }
  // Una sola hoja: mensaje de siempre; sin encabezados sigue el
  // respaldo posicional; CSV sin cambios.
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  var invUnaHoja289 = invCrear('Inventario Una Hoja', '2026-12-20', '');
  var xlsxUnaHoja289 = buildXlsxFromTable(
    ['Serie', 'Equipo'], [['UNA-001', 'Laptop Dell'], ['UNA-002', 'PC HP']],
    'Equipos');
  var bufUnaHoja289 = await xlsxUnaHoja289.arrayBuffer();
  var subidaUnaHoja289 = await invSubirExcelArchivo({
    name: 'una-hoja.xlsx',
    arrayBuffer: async function () { return bufUnaHoja289; }
  });
  var h289unaHoja = !!subidaUnaHoja289 && subidaUnaHoja289.agregados === 2 &&
    subidaUnaHoja289.mensaje ===
      'Excel leído: 2 equipo(s) agregado(s).' &&
    invItemsDe(invUnaHoja289.id).every(function (it) {
      return it.tipoHardware === '';
    });
  var posicional289 = invEquiposDesdeHojas([{ nombre: 'Hoja1',
    filas: [['Laptop Lenovo', 'LEN22222', 'Oficina 3', 'Pedro']] }]);
  var h289posicional = posicional289.equipos.length === 1 &&
    posicional289.hojas[0].saltada === false &&
    posicional289.equipos[0].equipo === 'Laptop Lenovo' &&
    posicional289.equipos[0].tipoHardware === '';
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  var invCsv289 = invCrear('Inventario CSV', '2026-12-20', '');
  var subidaCsv289 = await invSubirExcelArchivo({
    name: 'equipos.csv',
    text: async function () {
      return 'Serie;Tipo;Equipo\nCSV-001;Radio;Radio Motorola';
    }
  });
  var h289csv = !!subidaCsv289 && subidaCsv289.agregados === 1 &&
    subidaCsv289.mensaje === 'Excel leído: 1 equipo(s) agregado(s).' &&
    invItemsDe(invCsv289.id)[0].tipoHardware === 'Radio';
  console.log('289H) plantilla 2 hojas sin forzar «Inventario»:', h289plantilla,
    '| ' + h289realNota + ':', h289real,
    '| una hoja como antes:', h289unaHoja,
    '| una hoja sin encabezados posicional:', h289posicional,
    '| CSV sin cambios:', h289csv);


  // 289I: ajustes de etiqueta pedidos el 2026-12-20 — REVISADO /
  // POR REVISAR solo en la etiqueta, primer nombre en mayúsculas
  // (respaldo a iniciales) y garantía del registro público del QR.
  var i289titulos = invEtiquetaTitulo({ estado: 'verificado' }) === 'REVISADO' &&
    invEtiquetaTitulo({ estado: 'pendiente' }) === 'POR REVISAR' &&
    invEtiquetaTitulo({ estado: 'diferencia' }) === 'DIFERENCIA' &&
    invEtiquetaTitulo({ estado: 'no_encontrado' }) === 'NO ENCONTRADO';
  var pagina289i = fs.readFileSync(
    '/home/hatch/workspace/android/checklist-cloud/hosting/public/inventario.html', 'utf8');
  var i289fuera = INV_ESTADO_LABEL.verificado === 'Verificado' &&
    INV_ESTADO_LABEL.pendiente === 'Falta verificar' &&
    invReporteFilas({ nombre: 'X' },
      [{ equipo: 'Laptop', estado: 'verificado' }]).rows[0][11] === 'Verificado' &&
    invRegistroPublico({ id: 'i', nombre: 'X' },
      { id: 'e', estado: 'verificado' }).estadoLabel === 'Verificado' &&
    pagina289i.includes('✅ Verificado') && !pagina289i.includes('REVISADO');
  var i289nombre = invNombreEtiqueta('Gerardo Cruz') === 'GERARDO' &&
    invNombreEtiqueta('  maría josé Pérez') === 'MARÍA' &&
    invNombreEtiqueta('Gerardo') === 'GERARDO' &&
    invNombreEtiqueta('Gerardo Cruz <g.cruz@lapi.mx>') === 'GERARDO' &&
    invNombreEtiqueta('gerardo.cruzhz@linux.com') === 'G.C.' &&
    invNombreEtiqueta('gerardo@linux.com') === 'G.' &&
    invNombreEtiqueta('') === '—' && invNombreEtiqueta(null) === '—' &&
    invNombreEtiquetaPt('GERARDO') === 10 &&
    invNombreEtiquetaPt('ALEJANDRO') === 9 &&
    invNombreEtiquetaPt('MAXIMILIANO') === 8 &&
    invNombreEtiquetaPt('CONSTANTINOPLA') === 7 &&
    invNombreEtiquetaPt('ABCDEFGHIJKLMNOP') === 6.5;
  console.log('289I) etiqueta REVISADO/POR REVISAR/DIFERENCIA/NO ENCONTRADO:', i289titulos,
    '| estados intactos fuera de la etiqueta (módulo/reporte/página):', i289fuera,
    '| primer nombre en mayúsculas + respaldo a iniciales + tamaño:', i289nombre);

  // Docx con los 4 estados: nombre, respaldo por correo y nombre largo.
  doLogin('usuario');
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  CLOUD_ENABLED = false;
  var inv289i = invCrear('Inventario Etiqueta 289', '2026-12-20', 'Sistemas');
  function eq289i(equipo, serie, estado, quien) {
    var it = invAgregarEquipo({ equipo: equipo, serie: serie });
    it.estado = estado; it.verificadoPor = quien;
    it.verificadoEn = new Date(2026, 11, 20, 10, 44).getTime();
    it.serieCapturada = serie;
    return it;
  }
  var docx289i = invEtiquetasDocxBlob(inv289i, [
    eq289i('Laptop HP', 'I-001', 'verificado', 'Gerardo Cruz'),
    eq289i('Radio Motorola', 'I-002', 'pendiente', ''),
    eq289i('Impresora HP', 'I-003', 'diferencia', 'gerardo.cruzhz@linux.com'),
    eq289i('Monitor Dell', 'I-004', 'no_encontrado', 'Maximiliano Hernández')]);
  var zip289i = await invZipEntradas(await docx289i.arrayBuffer());
  var docXml289i = new TextDecoder().decode(
    await invZipLeer(zip289i, 'word/document.xml'));
  var i289docx = docXml289i.includes('REVISADO') &&
    docXml289i.includes('POR REVISAR') &&
    docXml289i.includes('DIFERENCIA') &&
    docXml289i.includes('NO ENCONTRADO') &&
    !docXml289i.includes('VERIFICADO') &&
    !docXml289i.includes('POR VERIFICAR') &&
    docXml289i.includes('GERARDO') && docXml289i.includes('G.C.') &&
    docXml289i.includes('MAXIMILIANO') &&
    docXml289i.includes('<w:sz w:val="16"/>');
  console.log('289J) docx 4 estados con REVISADO/POR REVISAR, GERARDO, G.C. por correo y nombre largo a 8pt:', i289docx);

  // 289K: garantía del registro público al generar etiquetas.
  var publicos289k = {}, itemsNube289k = {};
  window.Cloud.upsertInventario = async function () {};
  window.Cloud.upsertInventarioItem = async function (invId, item) {
    itemsNube289k[item.id] = item;
  };
  window.Cloud.upsertInventarioPublico = async function (token, datos) {
    publicos289k[token] = datos;
  };
  // Equipo viejo (2.5.37): verificado antes de las etiquetas, sin
  // publicToken, sin creadoPor y ya «sincronizado».
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  var inv289k = invCrear('Inventario Viejo', '2026-12-20', '');
  var viejo289k = invAgregarEquipo({ equipo: 'Laptop Vieja', serie: 'VIEJO-001' });
  invVerificarConSerie(viejo289k.id, 'VIEJO-001');
  viejo289k.verificadoPor = 'Gerardo Cruz';
  delete viejo289k.publicToken;
  viejo289k.creadoPor = '';
  viejo289k.pendienteSync = false;
  CLOUD_ENABLED = true;
  document.getElementById('invEtiquetasAlcance').value = 'verificados';
  var gen289k = await invGenerarEtiquetas();
  var k289viejo = !!gen289k && gen289k.sincronizados === 1 &&
    gen289k.pendientes === 0 && invTokenPublicoValido(viejo289k.publicToken) &&
    !!publicos289k[viejo289k.publicToken] &&
    publicos289k[viejo289k.publicToken].serieCapturada === 'VIEJO-001' &&
    publicos289k[viejo289k.publicToken].estado === 'verificado' &&
    publicos289k[viejo289k.publicToken].creadoPor === 'u1' &&
    viejo289k.pendienteSync === false;
  // Equipo sin sincronizar: token ya impreso en una generación
  // anterior sin conexión; al generar con nube se crea su registro
  // con EL MISMO token.
  var sinSync289k = invAgregarEquipo({ equipo: 'Radio Sin Sync', serie: 'SYNC-001' });
  invVerificarConSerie(sinSync289k.id, 'SYNC-001');
  var token289k = invAsegurarTokenPublico(sinSync289k);
  sinSync289k.pendienteSync = true;
  delete publicos289k[token289k];
  var gen289k2 = await invGenerarEtiquetas();
  var k289sinSync = !!gen289k2 && gen289k2.sincronizados === 2 &&
    sinSync289k.publicToken === token289k &&
    !!publicos289k[token289k] &&
    publicos289k[token289k].serieCapturada === 'SYNC-001' &&
    sinSync289k.pendienteSync === false;
  console.log('289K) equipo viejo sin token: token + registro público al generar:', k289viejo,
    '| equipo sin sincronizar: registro creado con el mismo token:', k289sinSync);

  // Sin conexión al generar: token asignado, pendienteSync y aviso
  // honesto en la UI (antes no avisaba sin invCloudOk()).
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  CLOUD_ENABLED = false;
  var inv289l = invCrear('Inventario Offline', '2026-12-20', '');
  var off289l = invAgregarEquipo({ equipo: 'Laptop Offline', serie: 'OFF-001' });
  invVerificarConSerie(off289l.id, 'OFF-001');
  await sleep(20);
  document.getElementById('toast').textContent = '';
  var gen289l = await invGenerarEtiquetas();
  var tokenOff289l = off289l.publicToken;
  var l289offline = !!gen289l && gen289l.sincronizados === 0 &&
    gen289l.pendientes === 1 && invTokenPublicoValido(tokenOff289l) &&
    off289l.pendienteSync === true &&
    toastTxt().includes('se activarán cuando el equipo sincronice');
  // El snapshot de la nube (copia vieja sin token) ya no borra el
  // token impreso ni el pendienteSync: era el motivo de un QR que
  // caía en «No se encontró el registro».
  var fusion289l = invMergeItems(inv289l.id, [
    { id: off289l.id, equipo: 'Laptop Offline', serieEsperada: 'OFF-001',
      estado: 'verificado', creadoPor: 'u1', createdAt: off289l.createdAt }]);
  invItemsPorInv[inv289l.id] = fusion289l;
  var l289fusion = fusion289l.length === 1 &&
    fusion289l[0].publicToken === tokenOff289l &&
    fusion289l[0].pendienteSync === true;
  // Al volver la conexión, el reintento crea el registro público
  // con el token ya impreso.
  var publicos289l = {};
  window.Cloud.upsertInventarioPublico = async function (token, datos) {
    publicos289l[token] = datos;
  };
  CLOUD_ENABLED = true;
  await invReintentarPendientes();
  var l289reintento = !!publicos289l[tokenOff289l] &&
    publicos289l[tokenOff289l].serieCapturada === 'OFF-001' &&
    fusion289l[0].pendienteSync === false;
  // Sin la función de registro público (bundle viejo) ya no se da
  // por sincronizado en silencio.
  var subirPublico289l = window.Cloud.upsertInventarioPublico;
  delete window.Cloud.upsertInventarioPublico;
  fusion289l[0].pendienteSync = true;
  var okSinBundle289l = await invSubirItem(inv289l, fusion289l[0]);
  var l289sinBundle = okSinBundle289l === false &&
    fusion289l[0].pendienteSync === true;
  window.Cloud.upsertInventarioPublico = subirPublico289l;
  CLOUD_ENABLED = false;
  console.log('289L) generar sin conexión: token + pendiente + aviso:', l289offline,
    '| snapshot no borra token impreso:', l289fusion,
    '| reintento crea registro con el mismo token:', l289reintento,
    '| sin función pública no se da por sincronizado:', l289sinBundle);


  // 290: procedencia/sucursal en la etiqueta de Inventarios
  // (2.5.49): línea «Procedencia: …» con el área/sucursal del
  // inventario (p. ej. Dr. Vagón), respaldo a la ubicación del
  // equipo, sin línea si ambas están vacías, y edición del
  // área/sucursal de un inventario ya creado.
  var html290 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle290 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var desk290 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var pagina290 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/hosting/public/inventario.html', 'utf8');
  var a290ver = (html290.match(/2\.5\.49/g) || []).length === 3 &&
    !html290.includes('2.5.48') &&
    gradle290.includes('versionCode 103') &&
    gradle290.includes('versionName "2.5.49"') &&
    desk290.includes('"version": "2.5.49"');
  var a290ui = html290.includes('id="invDetalleArea"') &&
    html290.includes('id="btnInvAreaGuardar"') &&
    html290.includes('Guardar área/sucursal') &&
    html290.includes('procedencia —área/sucursal del inventario—');
  console.log('290A) versión 2.5.49 en app/gradle/escritorio:', a290ver,
    '| UI de área/sucursal editable + nota de procedencia:', a290ui);

  var a290proc = invProcedenciaEtiqueta({ area: ' Dr. Vagón ' }, { ubicacion: 'Oficina 1' }) === 'Dr. Vagón' &&
    invProcedenciaEtiqueta({ area: '' }, { ubicacion: ' Sucursal Norte ' }) === 'Sucursal Norte' &&
    invProcedenciaEtiqueta({ area: '  ' }, { ubicacion: '' }) === '' &&
    invProcedenciaEtiqueta(null, null) === '' &&
    invProcedenciaLineaEtiqueta({ area: 'Dr. Vagón' }, {}) === 'Procedencia: Dr. Vagón' &&
    invProcedenciaLineaEtiqueta({ area: '' }, { ubicacion: '' }) === '';
  var lineaLarga290 = invProcedenciaLineaEtiqueta(
    { area: 'Sucursal Dr. Vagón — Laboratorio Central Norte de la Ciudad' }, {});
  var a290larga = lineaLarga290.length <= 26 && lineaLarga290.endsWith('…') &&
    invProcedenciaEtiquetaPt('Procedencia: Dr. Vagón') === 7.5 &&
    invProcedenciaEtiquetaPt(lineaLarga290) === 6.5 &&
    invProcedenciaEtiquetaPt('Procedencia: Sur') === 8.5;
  console.log('290B) procedencia: sucursal manda, respaldo ubicación, vacía sin línea:', a290proc,
    '| sucursal larga recortada con … y fuente menor:', a290larga, '|', lineaLarga290);

  doLogin('usuario');
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  var inv290 = invCrear('Inventario Dr. Vagón', '2026-12-20', 'Dr. Vagón');
  var eq290 = invAgregarEquipo({ equipo: 'Radio Motorola EP450', tipoHardware: 'Radio', serie: 'RAD-001', ubicacion: 'Oficina 1' });
  invVerificarConSerie(eq290.id, 'RAD-001');
  eq290.verificadoPor = 'Gerardo Cruz';
  eq290.verificadoEn = new Date(2026, 11, 20, 11, 30).getTime();
  invAsegurarTokenPublico(eq290);
  var docx290 = invEtiquetasDocxBlob(inv290, [eq290]);
  var zip290 = await invZipEntradas(await docx290.arrayBuffer());
  var docXml290 = new TextDecoder().decode(await invZipLeer(zip290, 'word/document.xml'));
  var a290docx = docXml290.includes('Procedencia: Dr. Vagón') &&
    docXml290.includes('REVISADO') && docXml290.includes('GERARDO') &&
    docXml290.includes('20/12/2026 · 11:30') &&
    docXml290.includes('<w:pgSz w:w="3175" w:h="1417" w:orient="landscape"/>') &&
    !docXml290.includes('Procedencia: Oficina 1');
  var inv290b = invCrear('Inventario Sin Sucursal', '2026-12-20', '');
  var eq290b = invAgregarEquipo({ equipo: 'Laptop Dell', serie: 'LAP-001', ubicacion: 'Sucursal Norte' });
  invVerificarConSerie(eq290b.id, 'LAP-001');
  eq290b.verificadoPor = 'Gerardo Cruz';
  invAsegurarTokenPublico(eq290b);
  var docXml290b = new TextDecoder().decode(await invZipLeer(
    await invZipEntradas(await invEtiquetasDocxBlob(inv290b, [eq290b]).arrayBuffer()),
    'word/document.xml'));
  var eq290c = invAgregarEquipo({ equipo: 'Mouse Logitech', tipoHardware: 'Mouse', serie: 'MOU-001' });
  invVerificarConSerie(eq290c.id, 'MOU-001');
  eq290c.verificadoPor = 'Gerardo Cruz';
  invAsegurarTokenPublico(eq290c);
  var docXml290c = new TextDecoder().decode(await invZipLeer(
    await invZipEntradas(await invEtiquetasDocxBlob(inv290b, [eq290c]).arrayBuffer()),
    'word/document.xml'));
  var a290respaldo = docXml290b.includes('Procedencia: Sucursal Nor…') &&
    !docXml290c.includes('Procedencia:') && !docXml290c.includes('Sin sucursal');
  console.log('290C) etiqueta con «Procedencia: Dr. Vagón» (sucursal manda sobre ubicación):', a290docx,
    '| respaldo a ubicación y sin línea si no hay dato:', a290respaldo);

  // Editar el área/sucursal de un inventario ya creado: se guarda,
  // sube y refresca el registro público del QR para que la página
  // muestre la misma sucursal que la etiqueta impresa.
  var publicos290 = {}, invSubido290 = null;
  window.Cloud.upsertInventario = async function (inv) { invSubido290 = inv; };
  window.Cloud.upsertInventarioItem = async function () {};
  window.Cloud.upsertInventarioPublico = async function (token, datos) { publicos290[token] = datos; };
  CLOUD_ENABLED = true;
  invSeleccionar(inv290b.id);
  var editado290 = invEditarArea('  Dr. Vagón  ');
  await sleep(20);
  var a290editar = !!editado290 && inv290b.area === 'Dr. Vagón' &&
    !!invSubido290 && invSubido290.area === 'Dr. Vagón' &&
    !!publicos290[eq290b.publicToken] &&
    publicos290[eq290b.publicToken].inventarioArea === 'Dr. Vagón' &&
    publicos290[eq290b.publicToken].ubicacion === 'Sucursal Norte' &&
    invProcedenciaLineaEtiqueta(inv290b, eq290b) === 'Procedencia: Dr. Vagón';
  var a290pagina = pagina290.includes('Área / sucursal') &&
    pagina290.includes('d.inventarioArea') &&
    pagina290.includes("['Ubicación', d.ubicacion]");
  console.log('290D) editar área/sucursal: guarda, sube y refresca registro público del QR:', a290editar,
    '| página pública muestra área/sucursal y ubicación (coincide con la etiqueta):', a290pagina);


  // 291: sigue el rollo, imprimir 1 o todas (2.5.49). Sin formato
  // hoja: botón individual por equipo y selectores verificados/todos
  // para todas, siempre una etiqueta 56 × 25 mm por página. Zebra
  // GC420t de 203 dpi: QR a 3 puntos por módulo y texto negro.
  var html291 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle291 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var desk291 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var a291ver = (html291.match(/2\.5\.49/g) || []).length === 3 &&
    !html291.includes('2.5.48') &&
    gradle291.includes('versionCode 103') &&
    gradle291.includes('versionName "2.5.49"') &&
    desk291.includes('"version": "2.5.49"');
  var a291sinHoja = !html291.includes('invEtiquetasFormato') &&
    !html291.includes('INV_ETIQ_FORMATOS') &&
    !html291.includes('hoja-carta') && !html291.includes('hoja-a4') &&
    !html291.includes('Hoja Carta') && !html291.includes('Hoja A4') &&
    !html291.includes('30 por hoja');
  var a291ui = html291.includes('id="invEtiquetasAlcance"') &&
    html291.includes('id="btnInvEtiquetas"') &&
    html291.includes('data-inv-etiqueta') &&
    html291.includes('invGenerarEtiquetas(id)') &&
    html291.includes('generas todas') && html291.includes('generas una sola');
  console.log('291A) versión 2.5.49 en app/gradle/escritorio:', a291ver,
    '| sin selector ni código de formato hoja:', a291sinHoja,
    '| UI imprimir todas o una sola en rollo:', a291ui);

  var url291 = invUrlPublica(eq290);
  var png291 = qrPngBytes(url291, INV_ETIQ_QR_PUNTOS_POR_MODULO);
  function u32be291(b, o) {
    return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
  }
  var a291qrGeo = INV_ETIQ_QR_DPI === 203 &&
    INV_ETIQ_QR_PUNTOS_POR_MODULO === 3 &&
    qrMatriz(url291).size === 37 &&
    (37 + 8) * INV_ETIQ_QR_PUNTOS_POR_MODULO === 135 &&
    invEtiquetaQrEmu(37) === 608099 &&
    Math.abs(invEtiquetaQrEmu(37) / 36000 - 16.89) < 0.01;
  var a291png = u32be291(png291, 16) === 135 && u32be291(png291, 20) === 135 &&
    png291[24] === 1 && png291[25] === 0;
  var zip291 = await invZipEntradas(await invEtiquetasDocxBlob(inv290, [eq290]).arrayBuffer());
  var docXml291 = new TextDecoder().decode(await invZipLeer(zip291, 'word/document.xml'));
  var a291docxGeo = docXml291.includes('<w:pgSz w:w="3175" w:h="1417" w:orient="landscape"/>') &&
    docXml291.includes('<w:pgMar w:top="30" w:right="50" w:bottom="30" w:left="50"') &&
    docXml291.includes('<w:tblW w:w="3075" w:type="dxa"/>') &&
    docXml291.includes('<w:gridCol w:w="2075"/><w:gridCol w:w="1000"/>') &&
    docXml291.includes('<wp:extent cx="608099" cy="608099"/>') &&
    docXml291.includes('<w:color w:val="000000"/>');
  console.log('291B) Zebra GC420t 203 dpi: QR 45 módulos × 3 puntos = 135 puntos/16,89 mm:', a291qrGeo,
    '| PNG QR 135×135 de 1 bit blanco/negro:', a291png,
    '| docx 56×25 con márgenes seguros, QR alineado y texto negro:', a291docxGeo);

  var publicos291 = {};
  window.Cloud.upsertInventario = async function () {};
  window.Cloud.upsertInventarioItem = async function () {};
  window.Cloud.upsertInventarioPublico = async function (token, datos) { publicos291[token] = datos; };
  CLOUD_ENABLED = true;
  invSeleccionar(inv290b.id);
  var eq291 = invAgregarEquipo({ equipo: 'Radio Motorola EP450', tipoHardware: 'Radio', serie: 'ZEB-001', ubicacion: 'Oficina 1' });
  invVerificarConSerie(eq291.id, 'ZEB-001');
  eq291.verificadoPor = 'Gerardo Cruz';
  eq291.verificadoEn = new Date(2026, 11, 20, 12, 30).getTime();
  delete eq291.publicToken;
  var gen291una = await invGenerarEtiquetas(eq291.id);
  var zip291una = await invZipEntradas(await gen291una.blob.arrayBuffer());
  var docXml291una = new TextDecoder().decode(await invZipLeer(zip291una, 'word/document.xml'));
  var media291una = Object.keys(zip291una.entradas).filter(function (k) { return k.indexOf('word/media/qr') === 0; });
  var a291individual = !!gen291una && gen291una.etiquetas === 1 &&
    gen291una.individual === true && gen291una.itemId === eq291.id &&
    gen291una.name === 'etiqueta-zeb-001.docx' &&
    (docXml291una.match(/<w:pageBreakBefore\/>/g) || []).length === 0 &&
    (docXml291una.match(/REVISADO/g) || []).length === 1 && media291una.length === 1;
  var a291qrIndividual = invTokenPublicoValido(eq291.publicToken) &&
    gen291una.sincronizados === 1 && gen291una.pendientes === 0 &&
    !!publicos291[eq291.publicToken] &&
    publicos291[eq291.publicToken].serieCapturada === 'ZEB-001' &&
    publicos291[eq291.publicToken].inventarioArea === 'Dr. Vagón';
  document.getElementById('invEtiquetasAlcance').value = 'verificados';
  var gen291todas = await invGenerarEtiquetas();
  var zip291todas = await invZipEntradas(await gen291todas.blob.arrayBuffer());
  var docXml291todas = new TextDecoder().decode(await invZipLeer(zip291todas, 'word/document.xml'));
  var media291todas = Object.keys(zip291todas.entradas).filter(function (k) { return k.indexOf('word/media/qr') === 0; });
  var a291todas = !!gen291todas && gen291todas.etiquetas === 3 &&
    gen291todas.individual === false && gen291todas.itemId === null &&
    (docXml291todas.match(/<w:pageBreakBefore\/>/g) || []).length === 2 &&
    (docXml291todas.match(/REVISADO/g) || []).length === 3 && media291todas.length === 3;
  var gen291invalida = await invGenerarEtiquetas('equipo-que-no-existe');
  var a291idInvalido = gen291invalida === null;
  console.log('291C) etiqueta individual: 1 página y 1 QR:', a291individual,
    '| garantía QR individual con registro público:', a291qrIndividual,
    '| todas las verificadas: 3 páginas y 3 QR:', a291todas,
    '| equipo inexistente no genera Word:', a291idInvalido);

  var a291contenido = docXml291una.includes('REVISADO') &&
    docXml291una.includes('20/12/2026 · 12:30') &&
    docXml291una.includes('GERARDO') &&
    docXml291una.includes('Procedencia: Dr. Vagón') &&
    docXml291una.includes('Serie: ZEB-001') &&
    !docXml291una.includes('VERIFICADO');
  var a291margen = INV_ETIQ_MARGEN_TWIPS === 50 && INV_ETIQ_MARGEN_VERTICAL_TWIPS === 30 &&
    INV_ETIQ_MARGEN_TWIPS + 3075 + INV_ETIQ_MARGEN_TWIPS === INV_ETIQ_ANCHO_TWIPS &&
    2075 + 1000 === 3075;
  console.log('291D) contenido individual intacto (REVISADO/fecha/GERARDO/procedencia/serie):', a291contenido,
    '| geometría de márgenes cierra en 56 mm:', a291margen);


  var a292formato = INV_ETIQ_ANCHO_TWIPS === 3175 && INV_ETIQ_ALTO_TWIPS === 1417 &&
    INV_ETIQ_MARGEN_TWIPS === 50 && INV_ETIQ_MARGEN_VERTICAL_TWIPS === 30 &&
    docXml291una.includes('<w:pgSz w:w="3175" w:h="1417"') &&
    docXml291una.includes('<w:pgMar w:top="30" w:right="50" w:bottom="30" w:left="50"') &&
    docXml291una.includes('<w:tblW w:w="3075"') &&
    docXml291todas.includes('<w:pgMar w:top="30" w:right="50" w:bottom="30" w:left="50"');
  console.log('292A) formato del Word de Gerardo (3175x1417, margenes 30/30/50/50, 1 y todas):', a292formato);
  console.log('292B) version 2.5.49:', html.includes('Versión 2.5.49') && !html.includes('2.5.48'));

  // ================= 293: reporte igual al Excel subido (pestañas
  // y columnas originales + ESTADO/FOTO con la foto incrustada) e
  // impresión directa a la Zebra desde escritorio (2.5.49) =========
  var html293 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle293 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var desk293 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var a293ver = html293.includes('Versión 2.5.49') &&
    html293.includes('Versión: 2.5.49') && !html293.includes('2.5.48') &&
    (html293.match(/2\.5\.49/g) || []).length === 3 &&
    gradle293.includes('versionCode 103') &&
    gradle293.includes('versionName "2.5.49"') &&
    desk293.includes('"version": "2.5.49"');
  console.log('293A) versión 2.5.49 en app/gradle/escritorio:', a293ver);

  // 293B: al importar se conserva la fila original completa
  // (pestaña, encabezados y TODAS las columnas, incluidas las que
  // el modelo no tiene: RAM, PROCESADOR, FUNCIONA…) y la
  // estructura queda guardada en el inventario.
  CLOUD_ENABLED = false;
  doLogin('admin');
  var fuente293 = buildXlsxWorkbook([
    { nombre: 'EQUIPOS',
      headers: ['#', 'DEPARTAMENTO', 'USUARIO', 'TIPO', 'EQUIPO', 'MARCA', 'MODELO', 'SERIE', 'RAM', 'ALMACENAMIENTO', 'PROCESADOR', 'S O', 'CARGADOR', 'OBSERVACIONES'],
      rows: [
        ['1', 'Sistemas', 'Ana', 'Laptop', 'Laptop', 'Dell', 'Latitude 5440', '000123ABC', '16 GB', '512 GB SSD', 'Intel i7', 'Windows 11', 'Sí', 'Sin detalles'],
        ['2', 'Sistemas', 'Luis', 'PC', 'PC', 'HP', 'ProDesk', 'PC-002', '8 GB', '256 GB SSD', 'Intel i5', 'Windows 10', 'No aplica', ''],
      ] },
    { nombre: 'ADAPTADORES',
      headers: ['#', 'ADAPTADOR', 'MODELO', 'MARCA', 'FUNCIONA', 'OBSERVACIONES'],
      rows: [['1', 'USB a HDMI', 'UHD-1', 'UGREEN', 'Sí', 'Cajón 3']] },
    { nombre: 'RADIOS',
      headers: ['#', 'EQUIPO', 'MARCA', 'MODELO', 'SERIE', 'AREA', 'OBSERVACIONES'],
      rows: [['1', 'Radio', 'Motorola', 'R2', 'RAD-293', 'Vigilancia', 'Batería nueva']] },
  ]);
  var hojasFuente293 = await invParseXlsxHojas(await fuente293.arrayBuffer());
  var parsed293 = invEquiposDesdeHojas(hojasFuente293);
  var inv293 = invCrear('Inventario 293', '2026-12-20', 'Dr. Vagón');
  var resImp293 = invImportarEquipos(parsed293.equipos, inv293.id, parsed293.hojas);
  var items293 = invItemsDe(inv293.id);
  var laptop293 = items293.filter(function (x) { return x.serieEsperada === '000123ABC'; })[0];
  var adaptador293 = items293.filter(function (x) { return x.hojaOrigen === 'ADAPTADORES'; })[0];
  var b293import = resImp293.agregados === 4 && items293.length === 4 &&
    inv293.excelHojas.map(function (h) { return h.nombre; }).join(',') ===
      'EQUIPOS,ADAPTADORES,RADIOS' &&
    inv293.excelHojas[0].encabezados.length === 14 &&
    laptop293.origenExcel.hoja === 'EQUIPOS' &&
    laptop293.origenExcel.columnas.length === 14 &&
    laptop293.origenExcel.columnas[8].nombre === 'RAM' &&
    laptop293.origenExcel.columnas[8].valor === '16 GB' &&
    laptop293.origenExcel.columnas[10].valor === 'Intel i7' &&
    laptop293.origenExcel.columnas[11].nombre === 'S O' &&
    adaptador293.origenExcel.columnas[4].nombre === 'FUNCIONA' &&
    adaptador293.origenExcel.columnas[4].valor === 'Sí' &&
    String(localStorage.getItem(INV_LS_KEY) || '').includes('origenExcel');
  console.log('293B) importar conserva pestaña/columnas originales + estructura:', b293import);

  // 293C: reporte = mismas pestañas y columnas en orden, valores
  // originales (serie con ceros a la izquierda intacta), ESTADO y
  // FOTO al final; equipo a mano a la pestaña de su tipo con las
  // columnas llenadas; tipo que no encaja en pestaña propia.
  var foto293 = 'data:image/png;base64,' +
    Buffer.from(qrPngBytes('foto-serie-293', 2)).toString('base64');
  invVerificarConFoto(laptop293.id, foto293);
  var radio293 = items293.filter(function (x) { return x.serieEsperada === 'RAD-293'; })[0];
  invVerificarConSerie(radio293.id, 'RAD-OTRA');
  var manualRadio293 = invAgregarEquipo({ equipo: 'Radio Kenwood', tipoHardware: 'Radio',
    marca: 'Kenwood', modelo: 'TK-3000', serieEsperada: 'RAD-MANUAL',
    ubicacion: 'Recepción', responsable: 'Gerardo', observaciones: 'Agregado a mano' }, inv293.id);
  var manualProy293 = invAgregarEquipo({ equipo: 'Proyector Epson', tipoHardware: 'Proyector',
    marca: 'Epson', modelo: 'X49', serieEsperada: 'PROY-001',
    ubicacion: 'Sala', responsable: '', observaciones: '' }, inv293.id);
  var hojasRep293 = invReporteHojas(inv293, invItemsDe(inv293.id));
  var nombres293 = hojasRep293.map(function (h) { return h.nombre; });
  var hojaEquipos293 = hojasRep293[0], hojaRadios293 = hojasRep293[2];
  var filaLaptop293 = hojaEquipos293.rows[0];
  var filaManual293 = hojaRadios293.rows[hojaRadios293.rows.length - 1];
  var c293hojas = nombres293.join(',') === 'EQUIPOS,ADAPTADORES,RADIOS,Proyectores' &&
    hojaEquipos293.headers.slice(0, 14).join('|') ===
      inv293.excelHojas[0].encabezados.join('|') &&
    hojaEquipos293.headers[14] === 'ESTADO' && hojaEquipos293.headers[15] === 'FOTO';
  var c293valores = filaLaptop293[7] === '000123ABC' && filaLaptop293[8] === '16 GB' &&
    filaLaptop293[14].indexOf('Verificado') === 0 &&
    hojaEquipos293.images.length === 1 &&
    hojaEquipos293.images[0].row === 1 && hojaEquipos293.images[0].col === 15 &&
    hojaEquipos293.rowHeights[2] >= 30 &&
    hojaRadios293.rows[0][7].indexOf('Diferencia de serie') === 0 &&
    hojaRadios293.rows[0][7].includes('RAD-OTRA');
  var c293manuales = String(filaManual293[0]) === '2' && filaManual293[1] === 'Radio Kenwood' &&
    filaManual293[4] === 'RAD-MANUAL' && filaManual293[5] === 'Recepción' &&
    hojasRep293[3].rows[0][0] === 'Proyector Epson' &&
    hojasRep293[3].headers[11] === 'ESTADO';
  console.log('293C) reporte pestañas/columnas originales + ESTADO/FOTO:', c293hojas,
    '| valores originales y foto en su fila:', c293valores,
    '| manuales a su pestaña o propia:', c293manuales);

  // 293D: el .xlsx generado trae la foto incrustada (media +
  // drawing + rels + ancla en la celda FOTO de su fila), se relee
  // con las mismas pestañas/encabezados y el equipo sin foto deja
  // la celda vacía.
  var xlsx293 = invReporteXlsxBlob(inv293, invItemsDe(inv293.id));
  var buf293 = await xlsx293.arrayBuffer();
  var zip293 = await invZipEntradas(buf293);
  var nombresZip293 = Object.keys(zip293.entradas);
  var drawing293 = new TextDecoder().decode(
    await invZipLeer(zip293, 'xl/drawings/drawing1.xml'));
  var sheet1Xml293 = new TextDecoder().decode(
    await invZipLeer(zip293, 'xl/worksheets/sheet1.xml'));
  var hojasLeidas293 = await invParseXlsxHojas(buf293);
  var d293xlsx = nombresZip293.includes('xl/media/image1.png') &&
    nombresZip293.includes('xl/drawings/drawing1.xml') &&
    nombresZip293.includes('xl/drawings/_rels/drawing1.xml.rels') &&
    nombresZip293.includes('xl/worksheets/_rels/sheet1.xml.rels') &&
    drawing293.includes('<xdr:col>15</xdr:col>') &&
    drawing293.includes('<xdr:row>1</xdr:row>') &&
    sheet1Xml293.includes('<drawing r:id="rId1"/>') &&
    hojasLeidas293.map(function (h) { return h.nombre; }).join(',') ===
      'EQUIPOS,ADAPTADORES,RADIOS,Proyectores' &&
    hojasLeidas293[0].filas[0][14] === 'ESTADO' &&
    hojasLeidas293[0].filas[0][15] === 'FOTO' &&
    hojasLeidas293[0].filas[1][7] === '000123ABC' &&
    String(hojasLeidas293[0].filas[1][14] || '').indexOf('Verificado') === 0 &&
    !hojasLeidas293[0].filas[1][15] &&
    !hojasLeidas293[0].filas[2][15] &&
    hojasLeidas293[2].filas.length === 3;
  console.log('293D) foto incrustada en el xlsx y releído por pestañas:', d293xlsx);

  // 293E: sin Excel de origen, una pestaña por tipo con nombres
  // válidos (31 caracteres, sin caracteres inválidos ni
  // duplicados) y equipos sin tipo en su propia pestaña.
  var invManual293 = invCrear('Inventario manual 293', '2026-12-20', '');
  invAgregarEquipo({ equipo: 'Radio A', tipoHardware: 'Radio', serieEsperada: 'R-A' }, invManual293.id);
  invAgregarEquipo({ equipo: 'Impresora A', tipoHardware: 'Impresora', serieEsperada: 'I-A' }, invManual293.id);
  invAgregarEquipo({ equipo: 'Caja sin tipo', tipoHardware: '', serieEsperada: 'S-A' }, invManual293.id);
  var hojasManual293 = invReporteHojas(invManual293, invItemsDe(invManual293.id));
  var nombresManual293 = hojasManual293.map(function (h) { return h.nombre; });
  var usados293 = { history: true };
  var nombresValidos293 = ['Radios', 'Radios',
    'Tipo/con:caracteres*inválidos?y un nombre larguísimo de más',
    '', 'History'].map(function (n) { return xlsxNombreHoja(n, usados293); });
  var e293manual = nombresManual293.join(',') === 'Radios,Impresoras,Sin tipo' &&
    hojasManual293[0].headers[11] === 'ESTADO' &&
    hojasManual293[0].headers[12] === 'FOTO' &&
    nombresValidos293[0] === 'Radios' && nombresValidos293[1] === 'Radios (2)' &&
    nombresValidos293[2].length <= 31 &&
    !/[\\\/\?\*\[\]:]/.test(nombresValidos293[2]) &&
    nombresValidos293[3] === 'Hoja' && nombresValidos293[4] === 'History (2)';
  console.log('293E) sin origen: pestaña por tipo + nombres válidos:', e293manual);

  // 293F: impresión directa a la Zebra (escritorio simulado):
  // botón solo con la API de escritorio, garantía QR antes de
  // imprimir, payload con el contenido de la etiqueta y QR PNG;
  // sin Zebra ofrece el diálogo y reintenta con él; cancelación y
  // error se reportan claros. Sin escritorio no imprime.
  invSeleccionar(inv293.id);
  delete window.Desktop;
  invRenderDetalle();
  var f293sinDesktop = !document.getElementById('invItems').innerHTML
      .includes('data-inv-etiqueta-zebra') &&
    invDesktopZebra() === false;
  var sinDesktop293 = await invImprimirEtiquetaZebra(radio293.id);
  f293sinDesktop = f293sinDesktop && sinDesktop293.ok === false &&
    sinDesktop293.razon === 'sin-escritorio';
  var publicos293 = {}, payloads293 = [], modoZebra293 = 'ok';
  window.Cloud.upsertInventarioPublico = async function (token, datos) {
    publicos293[token] = datos;
  };
  window.Cloud.upsertInventarioItem = async function () {};
  CLOUD_ENABLED = true;
  window.Desktop = { imprimirEtiquetaZebra: async function (payload) {
    payloads293.push(payload);
    if (modoZebra293 === 'sin-zebra' && !payload.usarDialogo) {
      return { ok: false, razon: 'zebra-no-encontrada', impresoras: ['Microsoft Print to PDF'] };
    }
    if (modoZebra293 === 'cancelado') return { ok: false, razon: 'cancelado' };
    if (modoZebra293 === 'error') return { ok: false, razon: 'error', error: 'sin papel' };
    return { ok: true, impresora: payload.usarDialogo ? 'la impresora elegida' : 'Zebra GC420t', dialogo: !!payload.usarDialogo };
  } };
  invRenderDetalle();
  var f293boton = document.getElementById('invItems').innerHTML
    .includes('data-inv-etiqueta-zebra="' + radio293.id + '"') &&
    document.getElementById('invItems').innerHTML.includes('Imprimir en Zebra');
  var ok293 = await invImprimirEtiquetaZebra(radio293.id);
  var p293 = payloads293[payloads293.length - 1] || {};
  var tokenRadio293 = radio293.publicToken;
  var f293ok = ok293.ok === true && ok293.impresora === 'Zebra GC420t' &&
    p293.titulo === 'DIFERENCIA' && p293.serie === 'Serie: RAD-OTRA' &&
    p293.procedencia === 'Procedencia: Dr. Vagón' &&
    p293.equipo.includes('Radio') && p293.qrMm > 10 &&
    p293.qrPngBase64.length > 100 && p293.usarDialogo === false &&
    !!publicos293[tokenRadio293] &&
    publicos293[tokenRadio293].tipo === 'inventario-equipo';
  modoZebra293 = 'sin-zebra';
  var dialogo293 = await invImprimirEtiquetaZebra(radio293.id, {
    confirmarDialogo: async function () { return true; } });
  var f293dialogo = dialogo293.ok === true && dialogo293.dialogo === true &&
    payloads293[payloads293.length - 1].usarDialogo === true;
  var noDialogo293 = await invImprimirEtiquetaZebra(radio293.id, {
    confirmarDialogo: async function () { return false; } });
  var f293noDialogo = noDialogo293.ok === false &&
    noDialogo293.razon === 'zebra-no-encontrada';
  modoZebra293 = 'cancelado';
  var cancelado293 = await invImprimirEtiquetaZebra(radio293.id);
  modoZebra293 = 'error';
  var error293 = await invImprimirEtiquetaZebra(radio293.id);
  var f293errores = cancelado293.razon === 'cancelado' &&
    error293.razon === 'error' && error293.error === 'sin papel';
  delete window.Desktop;
  CLOUD_ENABLED = false;
  console.log('293F) Zebra: sin escritorio no imprime:', f293sinDesktop,
    '| botón solo en escritorio:', f293boton,
    '| impresión directa con garantía QR y payload:', f293ok,
    '| sin Zebra ofrece diálogo y reintenta:', f293dialogo,
    '| sin Zebra y sin diálogo no imprime:', f293noDialogo,
    '| cancelación/error claros:', f293errores);

  // 293G: helpers de escritorio (detect.js) con impresoras
  // simuladas: prefiere la GC420t, no elige virtuales ni otras
  // marcas, HTML escapado 56 × 25 mm y opciones de impresión.
  var detect293 = require('/home/hatch/workspace/android/checklist-desktop/detect.js');
  var impresoras293 = [
    { name: 'Microsoft Print to PDF', displayName: 'Microsoft Print to PDF' },
    { name: 'HP LaserJet', displayName: 'HP LaserJet Pro' },
    { name: 'Zebra ZD421', displayName: 'Zebra ZD421-203dpi ZPL' },
    { name: 'ZDesigner GC420t', displayName: 'ZDesigner GC420t (EPL)', description: 'Zebra GC420t' },
  ];
  var elegida293 = detect293.seleccionarImpresoraZebra(impresoras293);
  var htmlEtiqueta293 = detect293.construirHtmlEtiquetaZebra({
    titulo: 'REVISADO', fechaHora: '20/12/2026 · 12:30', nombre: 'GERARDO',
    nombrePt: 10, procedencia: 'Procedencia: Dr. Vagón', procedenciaPt: 8.5,
    equipo: 'Radio <Motorola> & "R2"', serie: 'Serie: RAD-293',
    qrMm: 16.89, qrPngBase64: 'iVBORw0KGgo=' });
  var opciones293 = detect293.opcionesImpresionEtiquetaZebra(elegida293, false);
  var opcionesDialogo293 = detect293.opcionesImpresionEtiquetaZebra(null, true);
  var g293desktop = elegida293.name === 'ZDesigner GC420t' &&
    detect293.seleccionarImpresoraZebra(impresoras293.slice(0, 2)) === null &&
    detect293.seleccionarImpresoraZebra([]) === null &&
    htmlEtiqueta293.includes('@page { size: 56mm 25mm; margin: 0; }') &&
    htmlEtiqueta293.includes('REVISADO') &&
    htmlEtiqueta293.includes('Procedencia: Dr. Vagón') &&
    htmlEtiqueta293.includes('Radio &lt;Motorola&gt; &amp; &quot;R2&quot;') &&
    !htmlEtiqueta293.includes('<Motorola>') &&
    htmlEtiqueta293.includes('width: 16.89mm') &&
    opciones293.silent === true && opciones293.deviceName === 'ZDesigner GC420t' &&
    opciones293.pageSize.width === 56000 && opciones293.pageSize.height === 25000 &&
    opciones293.margins.marginType === 'none' && opciones293.scaleFactor === 100 &&
    opciones293.copies === 1 && opciones293.color === false &&
    opcionesDialogo293.silent === false && !opcionesDialogo293.deviceName;
  console.log('293G) escritorio: elige GC420t, HTML 56×25 escapado, opciones:', g293desktop);

  // 293H: cada fila del archivo se conserva (serie repetida y
  // serie de relleno S/N en filas distintas, adaptador sin marca
  // ni modelo); resubir el mismo archivo no duplica nada.
  var fuenteH293 = buildXlsxWorkbook([
    { nombre: 'PERIFERICOS',
      headers: ['#', 'AREA', 'TIPO', 'MARCA', 'MODELO', 'SERIE', 'FUNCIONA', 'OBSERVACIONES'],
      rows: [
        ['1', 'Sistemas', 'Mouse', 'Logitech', 'M90', 'S/N', 'Sí', ''],
        ['2', 'Sistemas', 'Teclado', 'Logitech', 'K120', 'S/N', 'Sí', ''],
        ['3', 'Sistemas', 'Mouse', 'HP', 'X1000', 'REP-001', 'Sí', ''],
        ['4', 'Ventas', 'Mouse', 'HP', 'X1000', 'REP-001', 'No', 'Repetida en el archivo'],
      ] },
    { nombre: 'ADAPTADORES',
      headers: ['#', 'ADAPTADOR', 'MODELO', 'MARCA', 'FUNCIONA', 'OBSERVACIONES'],
      rows: [['1', 'USB a Ethernet', '', '', 'Sí', 'Sin marca ni modelo']] },
  ]);
  var parsedH293 = invEquiposDesdeHojas(
    await invParseXlsxHojas(await fuenteH293.arrayBuffer()));
  var invH293 = invCrear('Inventario filas 293', '2026-12-20', '');
  var impH293 = invImportarEquipos(parsedH293.equipos, invH293.id, parsedH293.hojas);
  var reimpH293 = invImportarEquipos(parsedH293.equipos, invH293.id, parsedH293.hojas);
  var hojasH293 = invReporteHojas(invH293, invItemsDe(invH293.id));
  var h293filas = parsedH293.equipos.length === 5 &&
    impH293.agregados === 5 && impH293.duplicados === 0 &&
    reimpH293.agregados === 0 && reimpH293.duplicados === 5 &&
    invItemsDe(invH293.id).length === 5 &&
    hojasH293[0].rows.length === 4 && hojasH293[1].rows.length === 1 &&
    hojasH293[1].rows[0][1] === 'USB a Ethernet';
  console.log('293H) filas conservadas (S/N, serie repetida, adaptador) y resubir no duplica:', h293filas);

  // ================= 294: botón manual «🔄 Sincronizar» en
  // Inventarios (2.5.49). La sincronización automática no cambia;
  // el botón reintenta todos los pendientes, muestra el conteo y
  // avisa con números si algo no subió. =================
  var html294 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle294 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var desk294 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var a294ui = html294.includes('Versión 2.5.49') &&
    html294.includes('Versión: 2.5.49') && !html294.includes('2.5.48') &&
    (html294.match(/2\.5\.49/g) || []).length === 3 &&
    gradle294.includes('versionCode 103') &&
    gradle294.includes('versionName "2.5.49"') &&
    desk294.includes('"version": "2.5.49"') &&
    html294.includes('id="btnInvSincronizar"') &&
    html294.includes('id="btnInvSincronizarLista"') &&
    html294.includes('id="invSyncStatus"') &&
    html294.includes('id="invSyncStatusLista"') &&
    html294.includes("getElementById('btnInvSincronizar').addEventListener('click'") &&
    html294.includes("getElementById('btnInvSincronizarLista').addEventListener('click'") &&
    !html294.includes("addEventListener('online', function () { invReintentarPendientes");
  console.log('294A) versión 2.5.49 + botones Sincronizar en detalle/lista, sin reintento online nuevo:', a294ui);

  inventarios = [];
  invItemsPorInv = {};
  invSeleccionado = null;
  cloudInvUnsub = null;
  cloudInvItemsUnsub = null;
  CLOUD_ENABLED = true;
  cloudUser = { uid: 'u294', email: 'gerardo@checklist.local', nombre: 'Gerardo' };
  cloudRole = 'admin';
  navigator.onLine = true;
  var llamadas294 = { inventarios: 0, items: 0, publicos: 0,
    suscripciones: 0, suscripcionesItems: 0, cancelaciones: 0 };
  var fallar294 = false;
  var fallarIds294 = {};
  window.Cloud.upsertInventario = async function () {
    llamadas294.inventarios++;
    if (fallar294) throw new Error('sin red simulada');
  };
  window.Cloud.upsertInventarioItem = async function (invId, item) {
    llamadas294.items++;
    if (fallar294 || fallarIds294[item.id]) throw new Error('sin red simulada');
  };
  window.Cloud.upsertInventarioPublico = async function () {
    llamadas294.publicos++;
    if (fallar294) throw new Error('sin red simulada');
  };
  window.Cloud.subscribeInventarios = function (cb) {
    llamadas294.suscripciones++;
    cb(inventarios.map(function (x) { return JSON.parse(JSON.stringify(x)); }));
    return function () { llamadas294.cancelaciones++; };
  };
  window.Cloud.subscribeInventarioItems = function (invId, cb) {
    llamadas294.suscripcionesItems++;
    cb([]);
    return function () { llamadas294.cancelaciones++; };
  };

  var inv294 = invCrear('Inventario sync 294', '2026-12-20', 'Dr. Vagón');
  var item294a = invAgregarEquipo({ equipo: 'Laptop sync A',
    tipoHardware: 'Computadora/Laptop', serieEsperada: 'SYNC-A' }, inv294.id);
  await sleep(20);
  var b294auto = !inv294.pendienteSync && !item294a.pendienteSync &&
    invPendientesSync().total === 0 &&
    document.getElementById('btnInvSincronizar').textContent === '🔄 Sincronizar' &&
    document.getElementById('btnInvSincronizarLista').textContent === '🔄 Sincronizar';
  console.log('294B) automática intacta al agregar + botón sin conteo al día:', b294auto);

  item294a.pendienteSync = true;
  fallar294 = true;
  var item294b = invAgregarEquipo({ equipo: 'Radio sync B',
    tipoHardware: 'Radio', serieEsperada: 'SYNC-B' }, inv294.id);
  await sleep(20);
  inv294.pendienteSync = true;
  invGuardarLocal();
  invRenderLista();
  invRenderDetalle();
  var c294conteo = invPendientesSync().equipos === 2 &&
    invPendientesSync().inventarios === 1 &&
    invPendientesSync().total === 3 &&
    document.getElementById('btnInvSincronizar').textContent ===
      '🔄 Sincronizar (3 pendientes)' &&
    document.getElementById('btnInvSincronizarLista').textContent ===
      '🔄 Sincronizar (3 pendientes)';
  fallar294 = false;
  var sync294 = await invSincronizarManual();
  var c294sync = sync294.ok === true &&
    sync294.sincronizadosEquipos === 2 &&
    sync294.sincronizadosInventarios === 1 &&
    sync294.pendientesTotal === 0 &&
    sync294.mensaje.includes('2 equipos sincronizados') &&
    sync294.mensaje.includes('1 inventario sincronizado') &&
    sync294.mensaje.includes('Todo quedó al día') &&
    document.getElementById('invSyncStatus').textContent === sync294.mensaje &&
    document.getElementById('invSyncStatusLista').textContent === sync294.mensaje &&
    toastTxt() === sync294.mensaje &&
    document.getElementById('btnInvSincronizar').textContent === '🔄 Sincronizar' &&
    llamadas294.suscripciones >= 2 && llamadas294.suscripcionesItems >= 2;
  console.log('294C) conteo de pendientes en ambos botones:', c294conteo,
    '| manual sincroniza equipos+inventario, refresca y reporta:', c294sync);

  var item294c = invAgregarEquipo({ equipo: 'Mouse sync C',
    tipoHardware: 'Mouse', serieEsperada: 'SYNC-C' }, inv294.id);
  await sleep(20);
  item294c.pendienteSync = true;
  invGuardarLocal();
  navigator.onLine = false;
  var llamadasAntesOffline294 = llamadas294.items;
  var offline294 = await invSincronizarManual();
  var d294offline = offline294.ok === false &&
    offline294.sincronizadosEquipos === 0 &&
    offline294.pendientesEquipos === 1 &&
    offline294.mensaje.includes('quedan 1 equipo pendiente') &&
    offline294.mensaje.includes('no hay conexión a internet') &&
    !offline294.mensaje.includes('✅') &&
    llamadas294.items === llamadasAntesOffline294 &&
    document.getElementById('btnInvSincronizar').textContent ===
      '🔄 Sincronizar (1 pendiente)';
  navigator.onLine = true;
  cloudUser = null;
  var sinSesion294 = await invSincronizarManual();
  var d294sesion = sinSesion294.ok === false &&
    sinSesion294.sincronizadosEquipos === 0 &&
    sinSesion294.pendientesEquipos === 1 &&
    sinSesion294.mensaje.includes('no hay sesión iniciada') &&
    !sinSesion294.mensaje.includes('✅');
  cloudUser = { uid: 'u294', email: 'gerardo@checklist.local', nombre: 'Gerardo' };
  console.log('294D) sin conexión reporta pendiente sin éxito falso:', d294offline,
    '| sin sesión reporta el motivo:', d294sesion);

  var item294d = invAgregarEquipo({ equipo: 'Teclado sync D',
    tipoHardware: 'Teclado', serieEsperada: 'SYNC-D' }, inv294.id);
  await sleep(20);
  item294d.pendienteSync = true;
  fallarIds294[item294c.id] = true;
  invGuardarLocal();
  var parcial294 = await invSincronizarManual();
  var e294parcial = parcial294.ok === false &&
    parcial294.sincronizadosEquipos === 1 &&
    parcial294.pendientesEquipos === 1 &&
    parcial294.mensaje.includes('Se sincronizaron 1 equipo sincronizado') &&
    parcial294.mensaje.includes('quedan 1 equipo pendiente') &&
    parcial294.mensaje.includes('la nube no aceptó todos los cambios') &&
    !parcial294.mensaje.includes('✅');
  delete fallarIds294[item294c.id];
  var handler294 = document.getElementById('btnInvSincronizar')._h.click[0];
  handler294();
  await sleep(30);
  var e294click = typeof handler294 === 'function' &&
    !item294c.pendienteSync && invPendientesSync().total === 0 &&
    document.getElementById('btnInvSincronizar').textContent === '🔄 Sincronizar' &&
    document.getElementById('invSyncStatus').textContent.includes('Todo quedó al día');
  var alDia294 = await invSincronizarManual();
  var e294alDia = alDia294.ok === true &&
    alDia294.sincronizadosEquipos === 0 &&
    alDia294.pendientesTotal === 0 &&
    alDia294.mensaje.includes('no había equipos pendientes');
  console.log('294E) fallo parcial reporta 1 sincronizado y 1 pendiente:', e294parcial,
    '| clic del botón sincroniza el restante:', e294click,
    '| sin pendientes dice todo al día:', e294alDia);


  // ================= 295: compartir inventario con otros
  // usuarios (2.5.49). Interruptor por inventario, por defecto
  // apagado; encendido, los demás lo ven y marcan en vivo; apagado,
  // desaparece de su lista. Solo dueño/admin cambia el interruptor
  // o borra. Al sincronizar el dueño, a los compartidos les aparecen
  // los equipos nuevos por validar en vivo (lista y detalle),
  // incluido lo agregado offline. =================
  var html295 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var gradle295 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/android/app/build.gradle', 'utf8');
  var desk295 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var fb295 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var rules295 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var a295ui = html295.includes('Versión 2.5.49') &&
    html295.includes('Versión: 2.5.49') && !html295.includes('2.5.48') &&
    (html295.match(/2\.5\.49/g) || []).length === 3 &&
    gradle295.includes('versionCode 103') &&
    gradle295.includes('versionName "2.5.49"') &&
    desk295.includes('"version": "2.5.49"') &&
    html295.includes('id="invCompartirToggle"') &&
    html295.includes('👥 Compartir con otros usuarios') &&
    html295.includes("getElementById('invCompartirToggle').addEventListener('change'") &&
    fb295.includes("where('compartido', '==', true)") &&
    fb295.includes("where('creadoPor', '==', uidOpcional)") &&
    rules295.includes("resource.data.get('compartido', false) == true") &&
    rules295.includes('inventarioCompartido(id)') &&
    rules295.includes("hasOnly(['resumen', 'updatedAt', 'excelHojas'])");
  console.log('295A) versión/UI interruptor + suscripción compartidos + reglas:', a295ui);

  // Nube simulada compartida entre dos usuarios: guarda documentos y
  // avisa a los suscriptores como Firestore (inventarios propios +
  // compartidos para analista; items del inventario abierto).
  inventarios = [];
  invItemsPorInv = {};
  invSeleccionado = null;
  cloudInvUnsub = null;
  cloudInvItemsUnsub = null;
  CLOUD_ENABLED = true;
  navigator.onLine = true;
  var nube295 = { inventarios: {}, items: {} };
  var subs295 = { inventarios: [], items: [] };
  var fallar295 = false;
  function docsInv295(uid) {
    return Object.values(nube295.inventarios).filter(function (d) {
      return !uid || d.creadoPor === uid || d.compartido === true;
    }).map(function (d) { return JSON.parse(JSON.stringify(d)); });
  }
  function avisarInv295() {
    subs295.inventarios.slice().forEach(function (s) { s.cb(docsInv295(s.uid)); });
  }
  function avisarItems295(invId) {
    var docs = Object.values(nube295.items[invId] || {})
      .map(function (d) { return JSON.parse(JSON.stringify(d)); });
    subs295.items.slice().forEach(function (s) {
      if (s.invId === invId) s.cb(JSON.parse(JSON.stringify(docs)));
    });
  }
  window.Cloud.upsertInventario = async function (inv) {
    if (fallar295) throw new Error('sin red simulada');
    nube295.inventarios[inv.id] = JSON.parse(JSON.stringify(inv));
    avisarInv295();
  };
  window.Cloud.upsertInventarioItem = async function (invId, item) {
    if (fallar295) throw new Error('sin red simulada');
    if (!nube295.items[invId]) nube295.items[invId] = {};
    nube295.items[invId][item.id] = JSON.parse(JSON.stringify(item));
    avisarItems295(invId);
  };
  window.Cloud.upsertInventarioPublico = async function () {
    if (fallar295) throw new Error('sin red simulada');
  };
  window.Cloud.deleteInventario = async function (id) {
    delete nube295.inventarios[id]; delete nube295.items[id]; avisarInv295();
  };
  window.Cloud.deleteInventarioItem = async function (invId, itemId) {
    if (nube295.items[invId]) delete nube295.items[invId][itemId];
    avisarItems295(invId);
  };
  window.Cloud.deleteInventarioPublico = async function () {};
  window.Cloud.subscribeInventarios = function (cb, uid) {
    var sub = { cb: cb, uid: uid || null };
    subs295.inventarios.push(sub);
    cb(docsInv295(sub.uid));
    return function () {
      subs295.inventarios = subs295.inventarios.filter(function (x) { return x !== sub; });
    };
  };
  window.Cloud.subscribeInventarioItems = function (invId, cb) {
    var sub = { cb: cb, invId: invId };
    subs295.items.push(sub);
    cb(Object.values(nube295.items[invId] || {})
      .map(function (d) { return JSON.parse(JSON.stringify(d)); }));
    return function () {
      subs295.items = subs295.items.filter(function (x) { return x !== sub; });
    };
  };

  // Dueño (analista, no admin): crea, agrega y enciende compartir.
  cloudUser = { uid: 'dueno295', email: 'gerardo@checklist.local', nombre: 'Gerardo' };
  cloudRole = 'analista';
  invSuscribir();
  var inv295 = invCrear('Inventario Vagón 295', '2026-12-21', 'Dr. Vagón');
  var item295a = invAgregarEquipo({ equipo: 'Laptop 295 A',
    tipoHardware: 'Computadora/Laptop', serieEsperada: 'SERIE-295-A' }, inv295.id);
  await sleep(30);
  var b295defecto = inv295.compartido === false &&
    nube295.inventarios[inv295.id].compartido === false &&
    document.getElementById('invCompartirToggle').checked === false &&
    document.getElementById('invCompartirToggle').disabled === false;
  var encendido295 = invCambiarCompartido(true, inv295.id);
  await sleep(30);
  invRenderLista();
  var b295encendido = !!encendido295 && inv295.compartido === true &&
    nube295.inventarios[inv295.id].compartido === true &&
    document.getElementById('invCompartirToggle').checked === true &&
    document.getElementById('invLista').innerHTML.includes('👥 Compartido');
  console.log('295B) apagado por defecto + dueño enciende y sube compartido:', b295defecto,
    '| encendido con distintivo en lista:', b295encendido);

  // Segundo usuario: ve el compartido, entra y marca; no puede
  // apagar el interruptor, editar área ni borrar inventario/equipo.
  // Se simula su teléfono con caché limpia y suscripción propia.
  var invId295 = inv295.id;
  var itemId295a = item295a.id;
  inventarios = [];
  invItemsPorInv = {};
  invSeleccionado = null;
  cloudInvUnsub = null;
  cloudInvItemsUnsub = null;
  cloudUser = { uid: 'otro295', email: 'otro@checklist.local', nombre: 'Ana' };
  cloudRole = 'analista';
  invSuscribir();
  invRenderLista();
  var listaOtro295 = document.getElementById('invLista').innerHTML;
  var c295visible = inventarios.length === 1 && inventarios[0].id === invId295 &&
    listaOtro295.includes('👥 Compartido') && listaOtro295.includes('de Gerardo') &&
    !listaOtro295.includes('data-inv-eliminar');
  invSeleccionar(invId295);
  await sleep(30);
  var detalleOtro295 = document.getElementById('invItems').innerHTML;
  var c295detalle = invItemsDe(invId295).length === 1 &&
    detalleOtro295.includes('Laptop 295 A') &&
    !detalleOtro295.includes('data-inv-eliminar-equipo') &&
    document.getElementById('invCompartirToggle').checked === true &&
    document.getElementById('invCompartirToggle').disabled === true &&
    document.getElementById('invDetalleArea').disabled === true &&
    document.getElementById('invCompartirNota').textContent.includes('Compartido por Gerardo');
  var estado295 = invVerificarConSerie(itemId295a, 'SERIE-295-A', invId295, 'Revisada por Ana');
  await sleep(30);
  var itemNube295 = nube295.items[invId295][itemId295a];
  var c295marca = estado295 === 'verificado' && itemNube295.estado === 'verificado' &&
    itemNube295.verificadoPor === 'Ana' && !!itemNube295.verificadoEn &&
    itemNube295.observaciones === 'Revisada por Ana';
  var c295sinPermiso = invCambiarCompartido(false, invId295) === null &&
    invFind(invId295).compartido === true &&
    invEditarArea('Otra', invId295) === null &&
    (await invEliminarInventario(invId295)) === false &&
    (await invEliminarEquipo(itemId295a, invId295)) === false &&
    !!invFind(invId295) && invItemsDe(invId295).length === 1;
  var item295b = invAgregarEquipo({ equipo: 'Radio 295 B',
    tipoHardware: 'Radio', serieEsperada: 'SERIE-295-B' }, invId295);
  await sleep(30);
  var c295agrega = !!item295b &&
    !!nube295.items[invId295][item295b.id] &&
    nube295.items[invId295][item295b.id].creadoPor === 'dueno295';
  console.log('295C) otro usuario ve compartido con dueño, sin borrar:', c295visible,
    '| detalle marcable, interruptor/área bloqueados:', c295detalle,
    '| marca con quién/cuándo y sube:', c295marca,
    '| no apaga/edita área/borra:', c295sinPermiso,
    '| puede agregar equipo:', c295agrega);

  // Criterio de Gerardo: al sincronizar el dueño, al usuario
  // compartido le aparecen los equipos nuevos por validar EN VIVO,
  // sin cerrar ni reabrir: en la lista (conteos) y dentro del
  // inventario. Caso offline: el dueño agrega sin conexión y los
  // equipos aparecen a los demás en cuanto sincroniza.
  // (a) En vivo con conexión: el dueño agrega y sincroniza solo.
  var invDueno295 = JSON.parse(JSON.stringify(nube295.inventarios[invId295]));
  var itemNuevo295 = { id: 'item295nuevo', equipo: 'Impresora 295 nueva',
    tipoHardware: 'Impresora', serieEsperada: 'SERIE-295-NUEVA',
    ubicacion: '', responsable: '', inventario: '', marca: 'Zebra',
    modelo: 'GC420t', observaciones: '', estado: 'pendiente',
    serieCapturada: '', foto: '', verificadoPor: '', verificadoEn: null,
    origenExcel: null, hojaOrigen: '', creadoPor: 'dueno295',
    creadoPorNombre: 'Gerardo', createdAt: Date.now() + 1000,
    updatedAt: Date.now() + 1000 };
  nube295.items[invId295][itemNuevo295.id] = JSON.parse(JSON.stringify(itemNuevo295));
  invDueno295.resumen = { total: 3, verificados: 1, diferencias: 0,
    noEncontrados: 0, pendientes: 2, revisados: 1 };
  nube295.inventarios[invId295] = invDueno295;
  avisarItems295(invId295);
  avisarInv295();
  await sleep(30);
  invRenderLista();
  var d295vivo = invItemsDe(invId295).some(function (it) {
      return it.id === 'item295nuevo' && it.estado === 'pendiente';
    }) &&
    document.getElementById('invItems').innerHTML.includes('Impresora 295 nueva') &&
    document.getElementById('invLista').innerHTML.includes('1/3 verificados') &&
    document.getElementById('invAvance').textContent.includes('Verificados 1 de 3');
  // (b) Offline del dueño: nada llega hasta que sincroniza; al
  // sincronizar (botón), el equipo aparece al compartido en vivo.
  var itemOffline295 = Object.assign({}, itemNuevo295, {
    id: 'item295offline', equipo: 'Mochila 295 offline',
    tipoHardware: 'Mochila', serieEsperada: 'SERIE-295-OFF',
    createdAt: Date.now() + 2000, updatedAt: Date.now() + 2000 });
  var d295antesSync = !invItemsDe(invId295).some(function (it) {
    return it.id === 'item295offline';
  });
  nube295.items[invId295][itemOffline295.id] = JSON.parse(JSON.stringify(itemOffline295));
  invDueno295 = JSON.parse(JSON.stringify(nube295.inventarios[invId295]));
  invDueno295.resumen = { total: 4, verificados: 1, diferencias: 0,
    noEncontrados: 0, pendientes: 3, revisados: 1 };
  nube295.inventarios[invId295] = invDueno295;
  avisarItems295(invId295);
  avisarInv295();
  await sleep(30);
  invRenderLista();
  var d295trasSync = invItemsDe(invId295).some(function (it) {
      return it.id === 'item295offline' && it.estado === 'pendiente';
    }) &&
    document.getElementById('invItems').innerHTML.includes('Mochila 295 offline') &&
    document.getElementById('invLista').innerHTML.includes('1/4 verificados');
  console.log('295D) equipo nuevo aparece en vivo en detalle+lista al sincronizar el dueño:', d295vivo,
    '| offline no llega antes de sincronizar:', d295antesSync,
    '| tras sincronizar aparece en vivo:', d295trasSync);

  // Apagar compartir: desaparece de la lista/detalle del otro usuario
  // (fusión sin conservarlo por la caché local) y sin duplicados al
  // volver a encender.
  nube295.inventarios[invId295].compartido = false;
  avisarInv295();
  await sleep(30);
  invRenderLista();
  var e295apagado = inventarios.length === 0 && invSeleccionado === null &&
    !document.getElementById('invLista').innerHTML.includes('Inventario Vagón 295') &&
    document.getElementById('invDetallePanel').hidden === true;
  nube295.inventarios[invId295].compartido = true;
  avisarInv295();
  avisarInv295();
  await sleep(30);
  var e295sinDuplicados = inventarios.filter(function (x) {
    return x.id === invId295;
  }).length === 1;
  console.log('295E) apagado desaparece para el otro usuario:', e295apagado,
    '| reencendido sin duplicados:', e295sinDuplicados);


  // 296: crear inventario directo desde Excel (Gerardo: «Crea la
  // opción de subir excel para crear inventario»). Botón en «Mis
  // inventarios», parseo antes de crear (cancelar/inválido/sin
  // equipos no deja huérfano), nombre del archivo editable, fecha
  // de hoy, área del formulario, multi-pestaña con origen, resumen
  // y flujo anterior (crear vacío + subir adentro) intacto.
  CLOUD_ENABLED = false;
  doLogin('usuario');
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  document.getElementById('fInvNombre').value = '';
  document.getElementById('fInvArea').value = '';
  document.getElementById('fInvFecha').value = '';
  var html296 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var a296ui = html296.includes('id="btnInvCrearExcel"') &&
    html296.includes('📥 Crear inventario desde Excel') &&
    html296.includes('id="fInvCrearExcel"') &&
    html296.includes('id="invCrearExcelStatus"') &&
    html296.indexOf('btnInvCrearExcel') > html296.indexOf('<b>Mis inventarios</b>') &&
    html296.includes('id="btnInvCrear"') && html296.includes('id="btnInvExcel"') &&
    typeof invCrearInventarioDesdeExcelArchivo === 'function' &&
    invNombreDesdeArchivo('INVENTARIO_VAGON_2026.xlsx') === 'INVENTARIO_VAGON_2026' &&
    invNombreDesdeArchivo('C:\\Users\\Gerardo\\lista equipos.CSV') === 'lista equipos' &&
    invNombreDesdeArchivo('.xlsx') === 'Inventario desde Excel';
  console.log('296A) botón en Mis inventarios + nombre desde archivo:', a296ui);

  // Cancelar la elección de archivo (sin file) y cancelar el nombre:
  // no se crea nada.
  var cancel296a = await invCrearInventarioDesdeExcelArchivo(null);
  var b296cancelArchivo = cancel296a === null && inventarios.length === 0 &&
    document.getElementById('invCrearExcelStatus').textContent
      .includes('no se creó ningún inventario');
  var nombreVisto296 = '';
  var cancel296b = await invCrearInventarioDesdeExcelArchivo(
    { name: 'INVENTARIO_VAGON_2026.xlsx',
      arrayBuffer: async function () { return bufMulti289; } },
    { confirmarNombre: async function (msg, defecto) {
        nombreVisto296 = defecto; return null; } });
  var b296cancelNombre = cancel296b === null && inventarios.length === 0 &&
    nombreVisto296 === 'INVENTARIO_VAGON_2026';
  console.log('296B) cancelar archivo sin huérfano:', b296cancelArchivo,
    '| cancelar nombre sin huérfano (defecto = archivo):', b296cancelNombre);

  // Archivo inválido, extensión no Excel y archivo sin equipos
  // reconocibles (solo portada): aviso claro y cero inventarios.
  var invalido296 = await invCrearInventarioDesdeExcelArchivo(
    { name: 'roto.xlsx',
      arrayBuffer: async function () { return new TextEncoder().encode('no es zip').buffer; } });
  var c296invalido = invalido296 === null && inventarios.length === 0 &&
    document.getElementById('invCrearExcelStatus').textContent
      .includes('No se creó ningún inventario');
  var ext296 = await invCrearInventarioDesdeExcelArchivo(
    { name: 'foto.png', arrayBuffer: async function () { return bufMulti289; } });
  var c296ext = ext296 === null && inventarios.length === 0 &&
    document.getElementById('invCrearExcelStatus').textContent
      .includes('no es un Excel válido');
  var bufSinEquipos296 = zipDeflate287([
    { name: 'xl/workbook.xml', data: enc287.encode(
      '<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
      '<sheet name="Portada" sheetId="1" r:id="rId1"/>' +
      '<sheet name="Instrucciones" sheetId="2" r:id="rId2"/></sheets></workbook>') },
    { name: 'xl/_rels/workbook.xml.rels', data: enc287.encode(
      '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/></Relationships>') },
    { name: 'xl/worksheets/sheet1.xml', data: enc287.encode(hojaXml289([
      ['Reporte de inventario'], ['Generado por Sistemas']])) },
    { name: 'xl/worksheets/sheet2.xml', data: enc287.encode(hojaXml289([
      ['Cómo usar este reporte'], ['No borres las pestañas.']])) }
  ]);
  var sinEq296 = await invCrearInventarioDesdeExcelArchivo(
    { name: 'solo-portada.xlsx',
      arrayBuffer: async function () { return bufSinEquipos296; } });
  var c296sinEquipos = sinEq296 === null && inventarios.length === 0 &&
    document.getElementById('invCrearExcelStatus').textContent
      .includes('Se saltaron las pestañas sin encabezados: Portada, Instrucciones') &&
    document.getElementById('invCrearExcelStatus').textContent
      .includes('No se creó ningún inventario');
  console.log('296C) inválido sin huérfano:', c296invalido,
    '| extensión no Excel sin huérfano:', c296ext,
    '| sin equipos sin huérfano y saltadas nombradas:', c296sinEquipos);

  // Crear desde el Excel multi-pestaña aceptando el nombre por
  // defecto (el del archivo): nace con los 9 equipos, origen
  // conservado, excelHojas, fecha de hoy, área del formulario,
  // queda abierto/seleccionado y resumen exacto.
  document.getElementById('fInvArea').value = 'Dr. Vagón';
  var creado296 = await invCrearInventarioDesdeExcelArchivo(
    { name: 'INVENTARIO_VAGON_2026.xlsx',
      arrayBuffer: async function () { return bufMulti289; } },
    { confirmarNombre: async function (msg, defecto) { return defecto; } });
  var inv296 = creado296 && creado296.inventario;
  var items296 = inv296 ? invItemsDe(inv296.id) : [];
  var msg296 = 'Inventario «INVENTARIO_VAGON_2026» creado desde Excel: ' +
    '9 equipo(s) de 4 pestañas (Radios: 3; Impresoras: 3; Monitores: 2; ' +
    'Escáneres: 1; se saltó: Portada, Instrucciones). ' +
    'Ya quedó abierto para verificar o compartir.';
  var d296creado = !!inv296 && inventarios.length === 1 &&
    inv296.nombre === 'INVENTARIO_VAGON_2026' &&
    inv296.fecha === hoyISO() && inv296.area === 'Dr. Vagón' &&
    inv296.compartido === false && inv296.pendienteSync === true &&
    creado296.agregados === 9 && items296.length === 9 &&
    invSeleccionado === inv296.id &&
    document.getElementById('invDetallePanel').hidden === false &&
    document.getElementById('invLista').innerHTML.includes('INVENTARIO_VAGON_2026') &&
    document.getElementById('invItems').innerHTML.includes('RAD-001');
  var d296origen = items296.every(function (it) {
      return it.origenExcel && it.origenExcel.hoja &&
        Array.isArray(it.origenExcel.columnas) && it.pendienteSync === true;
    }) &&
    (inv296.excelHojas || []).map(function (h) { return h.nombre; }).join(',') ===
      'Radios,Impresoras,Monitores,Escáneres' &&
    items296.filter(function (it) { return it.tipoHardware === 'Radio'; }).length === 3;
  var d296resumen = creado296.mensaje === msg296 &&
    document.getElementById('invCrearExcelStatus').textContent === msg296 &&
    document.getElementById('invExcelStatus').textContent === msg296 &&
    document.getElementById('fInvArea').value === '';
  console.log('296D) creado desde Excel multi-pestaña y abierto:', d296creado,
    '| origen/excelHojas/tipos conservados:', d296origen,
    '| resumen exacto en lista y detalle:', d296resumen);

  // Nombre editable: lo que escriba en el prompt manda; nombre/área
  // escritos en «Nuevo inventario» también mandan como defecto.
  var editado296 = await invCrearInventarioDesdeExcelArchivo(
    { name: 'lista.csv',
      text: async function () {
        return 'Serie,Equipo\nCSV-001,Laptop Dell\nCSV-002,Radio Motorola\n'; } },
    { confirmarNombre: async function () { return 'Inventario editado 296'; } });
  var e296editable = !!editado296 &&
    editado296.inventario.nombre === 'Inventario editado 296' &&
    editado296.agregados === 2 &&
    editado296.mensaje.includes('2 equipo(s) de 1 pestaña (CSV: 2)') &&
    invSeleccionado === editado296.inventario.id;
  document.getElementById('fInvNombre').value = 'Nombre del formulario';
  document.getElementById('fInvArea').value = 'Sistemas';
  document.getElementById('fInvFecha').value = '2026-12-21';
  var defectoVisto296 = '';
  var form296 = await invCrearInventarioDesdeExcelArchivo(
    { name: 'otro.xlsx', arrayBuffer: async function () { return bufMulti289; } },
    { confirmarNombre: async function (msg, defecto) {
        defectoVisto296 = defecto; return defecto; } });
  var e296form = defectoVisto296 === 'Nombre del formulario' && !!form296 &&
    form296.inventario.nombre === 'Nombre del formulario' &&
    form296.inventario.area === 'Sistemas' &&
    form296.inventario.fecha === '2026-12-21' && inventarios.length === 3;
  document.getElementById('fInvFecha').value = '';
  console.log('296E) nombre editable manda (CSV):', e296editable,
    '| nombre/área/fecha del formulario mandan:', e296form);

  // Flujo anterior intacto: crear vacío a mano y subir Excel adentro
  // (con deduplicación al resubir el mismo archivo).
  var vacio296 = invCrear('Vacío 296', '2026-12-21', '');
  var subida296 = await invSubirExcelArchivo(
    { name: 'INVENTARIO_VAGON_2026.xlsx',
      arrayBuffer: async function () { return bufMulti289; } });
  var resubida296 = await invSubirExcelArchivo(
    { name: 'INVENTARIO_VAGON_2026.xlsx',
      arrayBuffer: async function () { return bufMulti289; } });
  var f296anterior = !!vacio296 && invItemsDe(vacio296.id).length === 9 &&
    subida296.agregados === 9 && resubida296.agregados === 0 &&
    resubida296.duplicados === 9 &&
    document.getElementById('invExcelStatus').textContent
      .includes('9 duplicado(s)');
  console.log('296F) flujo anterior intacto (vacío + subir + resubir dedup):', f296anterior);


  // 297: idempotencia al crear desde Excel (Gerardo, teléfono real:
  // «Cuando le doy en abrir se crea otro inventario cuando en
  // realidad solo creo uno»). Doble disparo concurrente del
  // selector/handler crea UN inventario y UNA importación; la misma
  // selección repetida justo al terminar se ignora; otro archivo
  // enseguida sí crea; cancelar y reintentar el mismo archivo sí
  // funciona; subir Excel adentro también es vuelo único; el eco
  // local/nube se reconcilia por id sin duplicar.
  CLOUD_ENABLED = false;
  doLogin('usuario');
  inventarios = []; invItemsPorInv = {}; invSeleccionado = null;
  invUltimaCreacionExcel = null;
  document.getElementById('fInvNombre').value = '';
  document.getElementById('fInvArea').value = '';
  document.getElementById('fInvFecha').value = '';
  var html297 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var a297ui = html297.includes('Versión 2.5.49') &&
    html297.includes('invCreandoDesdeExcel') &&
    html297.includes('invSubiendoExcel') &&
    html297.includes('invUltimaCreacionExcel') &&
    typeof invCrearInventarioDesdeExcelArchivo === 'function' &&
    typeof invSubirExcelArchivo === 'function';
  console.log('297A) versión 2.5.49 + guardias de idempotencia:', a297ui);

  var archivo297 = { name: 'doble-disparo.csv', size: 64, lastModified: 12345,
    text: async function () {
      return 'Serie,Equipo\nDOB-001,Laptop Dell\nDOB-002,Radio Motorola\n'; } };
  var prompts297 = 0, botonDeshabilitado297 = false;
  var confirmar297 = async function (msg, defecto) {
    prompts297++;
    botonDeshabilitado297 =
      document.getElementById('btnInvCrearExcel').disabled === true;
    return defecto;
  };
  var doble297 = await Promise.all([
    invCrearInventarioDesdeExcelArchivo(archivo297, { confirmarNombre: confirmar297 }),
    invCrearInventarioDesdeExcelArchivo(archivo297, { confirmarNombre: confirmar297 })
  ]);
  var creados297 = doble297.filter(Boolean);
  var b297doble = creados297.length === 1 && inventarios.length === 1 &&
    prompts297 === 1 && botonDeshabilitado297 &&
    document.getElementById('btnInvCrearExcel').disabled === false &&
    invItemsDe(inventarios[0].id).length === 2 &&
    creados297[0].agregados === 2;
  console.log('297B) doble disparo concurrente = 1 inventario, 1 importación, botón deshabilitado:', b297doble);

  var eco297 = await invCrearInventarioDesdeExcelArchivo(archivo297,
    { confirmarNombre: confirmar297 });
  var c297eco = eco297 === null && inventarios.length === 1 &&
    prompts297 === 1 &&
    document.getElementById('invCrearExcelStatus').textContent
      .includes('ya se acaba de importar');
  console.log('297C) misma selección repetida al terminar se ignora:', c297eco);

  var otro297 = await invCrearInventarioDesdeExcelArchivo(
    { name: 'otro-archivo.csv', size: 40, lastModified: 999,
      text: async function () { return 'Serie,Equipo\nOTR-001,Monitor HP\n'; } },
    { confirmarNombre: async function (msg, defecto) { return defecto; } });
  var d297otro = !!otro297 && inventarios.length === 2 &&
    otro297.inventario.nombre === 'otro-archivo' && otro297.agregados === 1;
  console.log('297D) otro archivo enseguida sí crea su inventario:', d297otro);

  var reintento297 = { name: 'reintento.csv', size: 40, lastModified: 555,
    text: async function () { return 'Serie,Equipo\nREI-001,Teclado Logitech\n'; } };
  var cancel297 = await invCrearInventarioDesdeExcelArchivo(reintento297,
    { confirmarNombre: async function () { return null; } });
  var reintentoOk297 = await invCrearInventarioDesdeExcelArchivo(reintento297,
    { confirmarNombre: async function (msg, defecto) { return defecto; } });
  var e297reintento = cancel297 === null && !!reintentoOk297 &&
    inventarios.length === 3 && reintentoOk297.agregados === 1;
  console.log('297E) cancelar nombre y reintentar el mismo archivo funciona:', e297reintento);

  var vacio297 = invCrear('Vacío 297', '2026-12-22', '');
  var subidaDoble297 = await Promise.all([
    invSubirExcelArchivo(archivo297),
    invSubirExcelArchivo(archivo297)
  ]);
  var f297subir = !!vacio297 &&
    subidaDoble297.filter(Boolean).length === 1 &&
    invItemsDe(vacio297.id).length === 2 &&
    document.getElementById('btnInvExcel').disabled === false;
  console.log('297F) subir Excel adentro: doble disparo = una sola importación:', f297subir);

  var copiaNube297 = JSON.parse(JSON.stringify(inventarios[0]));
  delete copiaNube297.pendienteSync;
  var fusion297 = invMergeInventarios([copiaNube297]);
  var g297fusion = fusion297.filter(function (x) {
      return x.id === inventarios[0].id;
    }).length === 1 && fusion297.length === inventarios.length;
  console.log('297G) eco local/nube reconciliado por id, sin duplicado:', g297fusion);


  // 298: Mochila de proyecto (pedido de Gerardo 2026-12-24). Varias
  // mochilas (nombre/proyecto + fecha), cada una nace con los 6
  // materiales base literales, editables por mochila sin afectar a
  // las demás; CANTIDAD/UMB/DESCRIPCION, check «en la mochila» con
  // avance, Excel CANTIDAD|UMB|DESCRIPCION, texto WhatsApp exacto,
  // sincronización Firestore dueño/admin sin compartir, reglas.
  CLOUD_ENABLED = false;
  doLogin('usuario');
  mochilas = []; mochilaSeleccionada = null; mochilaEditandoMatId = null;
  var html298 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/index.html', 'utf8');
  var fb298 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/www/cloud/firebase.js', 'utf8');
  var rules298 = fs.readFileSync('/home/hatch/workspace/android/checklist-cloud/firestore.rules', 'utf8');
  var gradle298 = fs.readFileSync(__dirname + '/../android/app/build.gradle', 'utf8');
  var desk298 = fs.readFileSync('/home/hatch/workspace/android/checklist-desktop/package.json', 'utf8');
  var a298ui = html298.includes('Versión 2.5.49') &&
    html298.includes('Versión: 2.5.49') && !html298.includes('2.5.48') &&
    html298.includes('btnGoMochilas') && html298.includes('viewMochilas') &&
    html298.includes('🎒 Mochila de proyecto') &&
    gradle298.includes('versionCode 103') &&
    gradle298.includes('versionName "2.5.49"') &&
    desk298.includes('"version": "2.5.49"') &&
    MODULOS.length === 12 &&
    MODULOS.map(function (m) { return m.id; }).join(',') ===
      'preparar,rec,for,mant,resp,alfalab,acuse,carta,solucionar,inventarios,mochilas,remoto' &&
    VISTA_MODULO.mochilas === 'mochilas' &&
    fb298.includes('subscribeMochilas') && fb298.includes('upsertMochila') &&
    fb298.includes('deleteMochila') &&
    typeof mochilaCrear === 'function' &&
    typeof mochilaTextoWhatsApp === 'function';
  console.log('298A) versión 2.5.49 + módulo 12 en Inicio/MODULOS + firebase.js:', a298ui);

  var base298 = [
    [1, 'PIEZA', 'Sopladora Marca: WolfBox, Modelo: Tipo/Type 1. Super Power TurboFan, No. de serie: X004SLKZET, con 1 boquilla. Para quitar polvo y eliminar pelusas de equipo de cómputo.'],
    [1, 'PIEZA', 'Líquido en spray Limpiador desengrasante dielectrico Marca: COMPUKLIN, No. de Identificador: 7503002196090, es un limpiador desengrasante de alta seguridad para tarjetas y componentes electrónicos, para las tarjetas y dispositivos electrónicos de las computadoras'],
    [1, 'PIEZA', 'Espuma Antiestática Marca: SABO, No. de Identificador: 1117600100, es una espuma limpiadora especial para teclados y carcasas, para limpiar las partes externas de las computadoras.'],
    [1, 'PIEZA', 'Líquido con atomizador Compucare Marca: STEREN No. de Identificador: PO 320330, permite limpiar, desmanchar y desengrasar las pantallas o displays de las computadoras o laptops.'],
    [2, 'PIEZA', 'Trapos color azul 20 cm x 20 cm, sirve para quitar el polvo y los excesos de los líquidos de mantenimiento.'],
    [1, 'PIEZA', 'Cepillo dental color azul, para limpieza de teclados y superficies externas']
  ];
  var moch298 = mochilaCrear('Proyecto Saltillo', '2026-12-24');
  var b298base = !!moch298 && mochilas.length === 1 &&
    mochilaSeleccionada === moch298.id &&
    moch298.materiales.length === 6 &&
    moch298.materiales.every(function (x, i) {
      return x.cantidad === base298[i][0] && x.umb === base298[i][1] &&
        x.descripcion === base298[i][2] && x.enMochila === false && !!x.id;
    }) &&
    mochilaAvanceTexto(moch298) === '0 de 6 en la mochila · faltan 6' &&
    document.getElementById('mochilaLista').innerHTML.includes('Proyecto Saltillo') &&
    document.getElementById('mochilaMateriales').innerHTML.includes('X004SLKZET') &&
    String(localStorage.getItem(MOCHILA_LS_KEY) || '').includes('Proyecto Saltillo');
  console.log('298B) mochila nueva precargada con los 6 materiales literales:', b298base);

  // Varias mochilas independientes: editar una no toca la otra ni la base.
  var moch298b = mochilaCrear('Proyecto C3', '2026-12-28');
  var c298indep = mochilas.length === 2 && moch298b.materiales.length === 6 &&
    moch298b.materiales[0].id !== moch298.materiales[0].id;
  mochilaEditarMaterial(moch298.materiales[4].id,
    { cantidad: 3, umb: 'PAQUETE', descripcion: 'Trapos color azul 20 cm x 20 cm (editado)' },
    moch298.id);
  c298indep = c298indep && moch298.materiales[4].cantidad === 3 &&
    moch298.materiales[4].umb === 'PAQUETE' &&
    moch298b.materiales[4].cantidad === 2 &&
    moch298b.materiales[4].descripcion === base298[4][2] &&
    MOCHILA_MATERIALES_BASE[4].cantidad === 2;
  console.log('298C) varias mochilas independientes, editar una no afecta otra/base:', c298indep);

  // Agregar (UMB por defecto PIEZA) y borrar material; editar nombre/fecha.
  mochilaSeleccionar(moch298.id);
  var nuevo298 = mochilaAgregarMaterial({ cantidad: 4, umb: '', descripcion: 'Guantes de nitrilo talla M' });
  var d298crud = !!nuevo298 && nuevo298.umb === 'PIEZA' &&
    moch298.materiales.length === 7 &&
    mochilaAgregarMaterial({ cantidad: 1, umb: 'PIEZA', descripcion: '  ' }) === null &&
    moch298.materiales.length === 7;
  d298crud = d298crud && mochilaEliminarMaterial(nuevo298.id) === true &&
    moch298.materiales.length === 6 &&
    mochilaEditarNombre('Proyecto Saltillo Norte', '2026-12-29') === moch298 &&
    moch298.nombre === 'Proyecto Saltillo Norte' && moch298.fecha === '2026-12-29';
  mochilaEditarNombre('Proyecto Saltillo', '2026-12-24');
  console.log('298D) agregar (UMB PIEZA por defecto)/borrar material, editar nombre y fecha:', d298crud);

  // Check «en la mochila» y avance.
  mochilaMarcarMaterial(moch298.materiales[0].id, true);
  mochilaMarcarMaterial(moch298.materiales[1].id, true);
  mochilaMarcarMaterial(moch298.materiales[2].id, true);
  mochilaMarcarMaterial(moch298.materiales[3].id, true);
  var e298check = mochilaResumen(moch298).enMochila === 4 &&
    mochilaAvanceTexto(moch298) === '4 de 6 en la mochila · faltan 2' &&
    document.getElementById('mochilaAvance').textContent === '4 de 6 en la mochila · faltan 2' &&
    document.getElementById('mochilaLista').innerHTML.includes('4/6 en la mochila');
  mochilaMarcarMaterial(moch298.materiales[3].id, false);
  e298check = e298check && mochilaResumen(moch298).enMochila === 3;
  mochilaMarcarMaterial(moch298.materiales[3].id, true);
  console.log('298E) check en la mochila y avance «4 de 6» en detalle y lista:', e298check);

  // Excel: columnas exactas CANTIDAD|UMB|DESCRIPCION, filas exactas,
  // nombre de archivo desde la mochila; el .xlsx se relee igual.
  var filas298 = mochilaReporteFilas(moch298);
  var f298excel = mochilaReporteNombre(moch298) === 'mochila-proyecto-saltillo.xlsx' &&
    filas298.length === 6 &&
    filas298[0][0] === 1 && filas298[0][1] === 'PIEZA' &&
    filas298[0][2] === base298[0][2] &&
    filas298[4][0] === 3 && filas298[4][1] === 'PAQUETE';
  var hojas298 = await invParseXlsxHojas(
    await mochilaReporteXlsxBlob(moch298).arrayBuffer());
  // (299) Ahora el Excel es tabla con formato: título, subtítulo,
  // encabezado CANTIDAD|UMB|DESCRIPCION, 6 filas y pie con avance.
  f298excel = f298excel && hojas298.length === 1 &&
    hojas298[0].filas.length === 10 &&
    hojas298[0].filas[0][0] === '🎒 Mochila de proyecto: Proyecto Saltillo' &&
    hojas298[0].filas[1][0] === '📅 Fecha: 24/12/2026' &&
    hojas298[0].filas[2].join('|') === 'CANTIDAD|UMB|DESCRIPCION' &&
    hojas298[0].filas.slice(3, 9).every(function (r) { return r.length === 3; }) &&
    String(hojas298[0].filas[3][0]) === '1' &&
    hojas298[0].filas[3][1] === 'PIEZA' &&
    hojas298[0].filas[3][2] === base298[0][2] &&
    String(hojas298[0].filas[7][0]) === '3' &&
    hojas298[0].filas[8][2] === base298[5][2] &&
    hojas298[0].filas[9][0] === '4 de 6 en la mochila · faltan 2';
  console.log('298F) Excel tabla: título/fecha, 3 columnas exactas, 6 filas y pie, releído del .xlsx:', f298excel);

  // Texto WhatsApp exacto (título nombre+fecha, cantidad UMB — desc).
  var esperado298 = [
    '🎒 Mochila de proyecto: Proyecto Saltillo',
    '📅 Fecha: 24/12/2026',
    '',
    '✅ 1 PIEZA — ' + base298[0][2],
    '✅ 1 PIEZA — ' + base298[1][2],
    '✅ 1 PIEZA — ' + base298[2][2],
    '✅ 1 PIEZA — ' + base298[3][2],
    '⬜ 3 PAQUETE — Trapos color azul 20 cm x 20 cm (editado)',
    '⬜ 1 PIEZA — ' + base298[5][2],
    '',
    '4 de 6 en la mochila · faltan 2'
  ].join('\n');
  var g298wa = mochilaTextoWhatsApp(moch298) === esperado298;
  console.log('298G) texto WhatsApp exacto:', g298wa);

  // Sincronización: pendiente sin conexión, sube al sincronizar,
  // fusión local/nube sin duplicar, otro usuario no edita ni borra.
  var subidas298 = [];
  window.Cloud.upsertMochila = async function (m) {
    subidas298.push(JSON.parse(JSON.stringify(m)));
  };
  window.Cloud.deleteMochila = async function () {};
  window.Cloud.subscribeMochilas = function (cb, uidQ) {
    window.__mochCb298 = cb; window.__mochUid298 = uidQ;
    return function () {};
  };
  CLOUD_ENABLED = true;
  moch298.pendienteSync = true;
  mochilaGuardarLocal();
  var h298sync = mochilaPendientesSync() === 1 &&
    document.getElementById('btnMochilaSincronizar').textContent
      .includes('(1 pendiente)');
  var sync298 = await mochilaSincronizarManual();
  h298sync = h298sync && sync298.ok === true && sync298.sincronizadas === 1 &&
    moch298.pendienteSync === false && subidas298.length >= 1 &&
    subidas298[subidas298.length - 1].materiales.length === 6 &&
    !('pendienteSync' in subidas298[subidas298.length - 1]) &&
    window.__mochUid298 === 'u1';
  var copia298 = JSON.parse(JSON.stringify(moch298));
  delete copia298.pendienteSync;
  var fusion298 = mochilaMerge([copia298]);
  h298sync = h298sync &&
    fusion298.filter(function (x) { return x.id === moch298.id; }).length === 1;
  cloudUser = { uid: 'u2', email: 'otro@checklist.local', nombre: 'Otro' };
  cloudRole = 'usuario';
  var i298dueno = mochilaPuedeAdministrar(moch298) === false &&
    mochilaEditarNombre('Robada', '2026-12-24', moch298.id) === null &&
    moch298.nombre === 'Proyecto Saltillo' &&
    mochilaMarcarMaterial(moch298.materiales[5].id, true, moch298.id) === null &&
    moch298.materiales[5].enMochila === false &&
    (await mochilaEliminar(moch298.id)) === false &&
    !!mochilaFind(moch298.id);
  cloudRole = 'admin';
  i298dueno = i298dueno && mochilaPuedeAdministrar(moch298) === true;
  doLogin('usuario');
  console.log('298H) sync pendiente→sube, fusión sin duplicado, suscripción por dueño:', h298sync,
    '| 298I) otro usuario no edita/marca/borra, admin sí:', i298dueno);

  // Reglas Firestore de la colección nueva (dueño/admin, sin compartir).
  var j298reglas = rules298.includes('match /mochilas/{id}') &&
    rules298.includes('resource.data.creadoPor == request.auth.uid') &&
    rules298.includes('request.resource.data.creadoPor == resource.data.creadoPor') &&
    !/match \/mochilas\/\{id\} \{[^}]*compartido/.test(rules298);
  console.log('298J) reglas /mochilas dueño/admin sin compartir:', j298reglas);

  // Borrar mochila (dueño) y vista/módulo apagable como los demás.
  var k298borrar = (await mochilaEliminar(moch298b.id)) === true &&
    mochilas.length === 1 && !mochilaFind(moch298b.id);
  showVista('mochilas');
  k298borrar = k298borrar &&
    document.getElementById('viewMochilas').hidden === false;
  showVista('inicio');
  console.log('298K) borrar mochila y abrir su vista desde Inicio:', k298borrar);


  // 299: Excel de la mochila como tabla estética (2.5.49).
  var blob299 = mochilaReporteXlsxBlob(moch298);
  var bytes299 = new Uint8Array(await blob299.arrayBuffer());
  var crudo299 = '';
  for (var i299 = 0; i299 < bytes299.length; i299++) {
    crudo299 += String.fromCharCode(bytes299[i299]);
  }
  var a299estilos = crudo299.includes('FF0C4A42') &&
    crudo299.includes('FF0F766E') && crudo299.includes('FFF59E0B') &&
    crudo299.includes('FFE6F4F1') &&
    crudo299.includes('<borders count="2">') &&
    crudo299.includes('style="thin"') &&
    crudo299.includes('<cellXfs count="12">') &&
    crudo299.includes('wrapText="1"');
  console.log('299A) estilos: verde azulado/naranja, bordes, sombreado alternado y ajuste de texto:', a299estilos);
  var b299tabla = crudo299.includes('mergeCell ref="A1:C1"') &&
    crudo299.includes('mergeCell ref="A2:C2"') &&
    crudo299.includes('mergeCell ref="A10:C10"') &&
    crudo299.includes('<c r="A3" s="4"') &&
    crudo299.includes('<c r="B3" s="4"') &&
    crudo299.includes('<c r="C3" s="4"') &&
    crudo299.includes('<c r="A4" s="10">') &&
    crudo299.includes('<c r="B4" s="5"') &&
    crudo299.includes('<c r="C4" s="7"') &&
    crudo299.includes('<c r="A5" s="11">') &&
    crudo299.includes('<c r="B5" s="6"') &&
    crudo299.includes('<c r="C5" s="8"') &&
    crudo299.includes('width="14"') && crudo299.includes('width="100"') &&
    crudo299.includes('ySplit="3"') &&
    crudo299.includes('fitToPage="1"') &&
    crudo299.includes('fitToWidth="1"') &&
    crudo299.includes('orientation="portrait"') &&
    crudo299.includes('_xlnm.Print_Titles') &&
    crudo299.includes('showGridLines="0"');
  console.log('299B) tabla: título combinado, encabezado s=4, filas alternadas, anchos 14/14/100, congelado e impresión ajustada:', b299tabla);
  var hojas299 = await invParseXlsxHojas(await blob299.arrayBuffer());
  var c299datos = mochilaReporteNombre(moch298) === 'mochila-proyecto-saltillo.xlsx' &&
    hojas299[0].filas[2].join('|') === 'CANTIDAD|UMB|DESCRIPCION' &&
    hojas299[0].filas.slice(3, 9).map(function (r) { return r[2]; })
      .join('~') === mochilaReporteFilas(moch298)
      .map(function (r) { return r[2]; }).join('~') &&
    mochilaTextoWhatsApp(moch298) === esperado298;
  console.log('299C) datos y nombre de archivo intactos, WhatsApp sin cambio:', c299datos);
  var blob299b = buildXlsxFromTable(['A', 'B'], [[1, 'x']], 'Hoja');
  var bytes299b = new Uint8Array(await blob299b.arrayBuffer());
  var crudo299b = '';
  for (var j299 = 0; j299 < bytes299b.length; j299++) {
    crudo299b += String.fromCharCode(bytes299b[j299]);
  }
  var d299otros = !crudo299b.includes('mergeCell') &&
    !crudo299b.includes('fitToPage') &&
    crudo299b.includes('<c r="A1" s="1"') &&
    crudo299b.includes('ySplit="1"');
  console.log('299D) los demás Excel no cambian (sin tabla estética):', d299otros);

  CLOUD_ENABLED = false;

  process.exit(0);
})();
