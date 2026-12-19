'use strict';
/*
 * invgate-cliente.js — Cliente de la API de Invgate Service Desk
 * (2.5.36). Lógica pura y testeable: el transporte HTTP se inyecta
 * (escritorio vía IPC del proceso main, celular vía CapacitorHttp,
 * respaldo fetch). Sin dependencias.
 *
 * API (spec pública, ver docs/CHANGELOG.md 2.5.36):
 *   base https://{instancia}/api/v1, Basic usuario:token,
 *   rutas con puntos literales (incident.comment), escrituras
 *   application/x-www-form-urlencoded con banderas 1/0.
 * Muchas escrituras devuelven HTTP 200 con {status:"ERROR"}: se
 * revisa siempre el cuerpo, no solo el código HTTP.
 *
 * El token NUNCA va en errores, logs ni eventos: los mensajes de la
 * API se sanean (se borra cualquier aparición del token) y se acotan.
 *
 * UMD ligero: Node (tests) o www con <script>
 * (window.InvgateCliente).
 */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica();
  } else {
    raiz.InvgateCliente = fabrica();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  var INSTANCIA_DEFECTO = 'lapi-it.sd.cloud.invgate.net';
  var USUARIO_DEFECTO = 'api';
  var TIMEOUT_MS = 15000;

  /* Endpoints que esta app puede llamar (lista cerrada; el IPC de
   * escritorio valida contra la misma lista, nunca URL libre).
   * OJO: incident.solution.accept/reject NO están: la aceptación es
   * del usuario en Invgate; la app solo la consulta/detecta. */
  var ENDPOINTS_PERMITIDOS = [
    { metodo: 'GET', ruta: 'sd.version' },
    { metodo: 'GET', ruta: 'incident' },
    { metodo: 'GET', ruta: 'incidents.by.agent' },
    { metodo: 'GET', ruta: 'incident.attributes.status' },
    { metodo: 'GET', ruta: 'user.by' },
    { metodo: 'GET', ruta: 'user' },
    { metodo: 'POST', ruta: 'incident.comment' }
  ];
  function endpointPermitido(metodo, ruta) {
    metodo = String(metodo || '').toUpperCase();
    ruta = String(ruta || '');
    return ENDPOINTS_PERMITIDOS.some(function (e) {
      return e.metodo === metodo && e.ruta === ruta;
    });
  }

  /* Tipos de evento de auditoría (subcolección eventos de la sesión
   * Técnico IA; espejo de la whitelist en firestore.rules). */
  var EVENTOS = {
    loReviso: 'invgate_lo_reviso',
    nota: 'invgate_nota',
    solucion: 'invgate_solucion',
    confirmacion: 'invgate_confirmacion',
    confirmadoAnalista: 'invgate_confirmado_analista',
    error: 'invgate_error'
  };

  var PRIORIDADES = { 1: 'Baja', 2: 'Media', 3: 'Alta', 4: 'Urgente', 5: 'Crítica' };

  function errorInvgate(codigo, mensaje, status) {
    var e = new Error(mensaje);
    e.codigo = codigo;
    e.provider = 'invgate';
    if (status) e.status = status;
    return e;
  }

  /* Instancia tal como la escribe el admin -> host limpio. Acepta
   * "lapi-it.sd.cloud.invgate.net" o con https:// y diagonal final.
   * Devuelve '' si no parece un host válido. */
  function normalizarInstancia(v) {
    var s = String(v == null ? '' : v).trim().toLowerCase();
    s = s.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(s)) return '';
    return s;
  }
  function urlInstancia(instancia) {
    var h = normalizarInstancia(instancia) || INSTANCIA_DEFECTO;
    return 'https://' + h;
  }
  function baseApi(instancia) { return urlInstancia(instancia) + '/api/v1'; }

  /* URL web del ticket: NO hay patrón público confirmado para el
   * enlace directo (verificar contra la instancia real copiando la
   * URL del navegador). Mientras tanto se enlaza a la raíz de la
   * instancia y se muestra el número para buscarlo; no se inventa
   * ninguna ruta. */
  function urlWebTicket(instancia) { return urlInstancia(instancia); }

  function base64Utf8(s) {
    s = String(s);
    if (typeof Buffer !== 'undefined') return Buffer.from(s, 'utf8').toString('base64');
    return btoa(unescape(encodeURIComponent(s)));
  }
  function cabeceraBasic(usuario, token) {
    return 'Basic ' + base64Utf8(String(usuario || USUARIO_DEFECTO) + ':' + String(token || ''));
  }

  /* Objeto -> application/x-www-form-urlencoded. Booleanos 1/0,
   * arreglos estilo PHP clave[]=v (como pide la API). */
  function codificarForm(datos) {
    var partes = [];
    Object.keys(datos || {}).forEach(function (k) {
      var v = datos[k];
      if (v === undefined || v === null) return;
      if (Array.isArray(v)) {
        v.forEach(function (item) {
          partes.push(encodeURIComponent(k + '[]') + '=' +
            encodeURIComponent(typeof item === 'boolean' ? (item ? '1' : '0') : String(item)));
        });
      } else {
        partes.push(encodeURIComponent(k) + '=' +
          encodeURIComponent(typeof v === 'boolean' ? (v ? '1' : '0') : String(v)));
      }
    });
    return partes.join('&');
  }
  function codificarQuery(datos) { return codificarForm(datos); }

  /* Mensaje de la API saneado: sin token, sin HTML, acotado. Nunca
   * se muestra el cuerpo crudo (un proxy podría reflejar el header
   * Authorization en el error). */
  function sanearMensajeApi(texto, token) {
    var s = String(texto == null ? '' : texto);
    if (token) s = s.split(String(token)).join('•••');
    s = s.replace(/Basic\s+[A-Za-z0-9+/=]+/g, 'Basic •••')
         .replace(/<[^>]*>/g, ' ')
         .replace(/\s+/g, ' ').trim();
    return s.length > 240 ? s.slice(0, 240) + '…' : s;
  }

  function mensajePorStatus(status, detalleApi) {
    var extra = detalleApi ? ' (' + detalleApi + ')' : '';
    if (status === 401) return 'Invgate rechazó el token (401): revisa que el token y el usuario API sean correctos en Usuarios → Tickets Invgate.' + extra;
    if (status === 403) return 'Invgate no permitió la operación (403): el token no tiene permisos o la API no está habilitada en el plan.' + extra;
    if (status === 404) return 'Invgate no encontró lo pedido (404): revisa el número de ticket y la instancia configurada.' + extra;
    if (status === 429) return 'Invgate limitó las peticiones (429): espera un minuto y vuelve a intentarlo.' + extra;
    if (status >= 500) return 'Invgate respondió con un error del servidor (' + status + '): inténtalo de nuevo en unos minutos.' + extra;
    return 'Invgate respondió con error (' + status + ').' + extra;
  }

  /* Respuesta del transporte {status, cuerpo} -> datos o error
   * tipado en español. cuerpo puede ser texto JSON, objeto o texto
   * pelado. HTTP 200 con {status:"ERROR"} también es error. */
  function parsearRespuesta(resp, token) {
    var status = resp && typeof resp.status === 'number' ? resp.status : 0;
    var cuerpo = resp ? resp.cuerpo : null;
    var datos = cuerpo;
    if (typeof cuerpo === 'string') {
      var t = cuerpo.trim();
      if (!t) datos = null;
      else {
        try { datos = JSON.parse(t); } catch (e) { datos = t; }
      }
    }
    var detalle = '';
    if (datos && typeof datos === 'object') {
      detalle = sanearMensajeApi(datos.error || datos.info || datos.message || '', token);
    }
    if (status < 200 || status >= 300) {
      var codigo = status === 401 ? 'token-invalido'
        : status === 403 ? 'sin-permisos'
        : status === 404 ? 'no-encontrado'
        : status === 429 ? 'limite' : 'http';
      throw errorInvgate(codigo, mensajePorStatus(status, detalle), status);
    }
    if (datos && typeof datos === 'object' && !Array.isArray(datos) &&
        typeof datos.status === 'string' && datos.status.toUpperCase() === 'ERROR') {
      throw errorInvgate('api-error',
        'Invgate rechazó la operación' + (detalle ? ': ' + detalle : '.') +
        ' Revisa el número de ticket y tus datos en Invgate.', status);
    }
    return datos;
  }

  /* Número de ticket tal como lo teclea el analista ("6358",
   * "#6358") -> entero positivo o null. */
  function parsearTicketId(v) {
    var s = String(v == null ? '' : v).trim().replace(/^#/, '');
    if (!/^\d+$/.test(s)) return null;
    var n = parseInt(s, 10);
    return n > 0 ? n : null;
  }

  /* pretty_id ("#6358", configurable por instancia) -> número que
   * lleva dentro, o null si no trae dígitos. */
  function numeroDePrettyId(prettyId) {
    if (prettyId == null) return null;
    var m = String(prettyId).match(/(\d+)\s*$/);
    return m ? parseInt(m[1], 10) : null;
  }

  function textoPrioridad(id) {
    return PRIORIDADES[id] || (id ? 'Prioridad ' + id : '');
  }

  /* Objeto crudo de GET incident -> ticket mapeado. Valida que el
   * pretty_id corresponda al número pedido: si la instancia usa
   * otra numeración visible, no se asume que es el mismo ticket. */
  function mapearTicket(crudo, idPedido, catalogoEstados) {
    var t = crudo;
    if (Array.isArray(t)) t = t[0];
    if (t && typeof t === 'object' && t.request && typeof t.request === 'object') t = t.request;
    if (!t || typeof t !== 'object' || t.id == null) {
      throw errorInvgate('no-encontrado',
        'Invgate no devolvió ese ticket. Revisa el número y vuelve a intentarlo.');
    }
    var pretty = t.pretty_id != null ? String(t.pretty_id) : '';
    if (idPedido != null && pretty) {
      var nPretty = numeroDePrettyId(pretty);
      if (nPretty !== null && nPretty !== Number(idPedido)) {
        throw errorInvgate('pretty-no-coincide',
          'El ticket que devolvió Invgate es ' + pretty + ', no el #' + idPedido +
          ' que pediste. No se vinculó nada: verifica el número visible en Invgate.');
      }
    }
    var estadoId = t.status_id != null ? Number(t.status_id) : null;
    var estadoNombre = '';
    if (catalogoEstados && estadoId != null) {
      estadoNombre = catalogoEstados[estadoId] || catalogoEstados[String(estadoId)] || '';
    }
    return {
      ticketId: Number(t.id),
      prettyId: pretty || ('#' + t.id),
      titulo: String(t.title || ''),
      solicitanteId: t.user_id != null ? Number(t.user_id) : null,
      solicitante: '',
      asignadoId: t.assigned_id != null ? Number(t.assigned_id) : null,
      estadoId: estadoId,
      estadoNombre: estadoNombre,
      prioridad: t.priority_id != null ? Number(t.priority_id) : null,
      prioridadNombre: textoPrioridad(t.priority_id != null ? Number(t.priority_id) : null),
      creadoEn: t.created_at || '',
      actualizadoEn: t.last_update || '',
      solucionadoEn: t.solved_at || '',
      cerradoEn: t.closed_at || '',
      motivoCierre: t.closed_reason != null && t.closed_reason !== '' ? Number(t.closed_reason) : null,
      calificacion: t.rating != null ? Number(t.rating) : null
    };
  }

  /* Catálogo de estados en vivo -> mapa id -> nombre. La forma
   * puede ser arreglo [{id,name}] o sobre {status, ...}. */
  function mapearEstados(datos) {
    var lista = datos;
    if (datos && !Array.isArray(datos)) {
      lista = datos.statuses || datos.data || datos.info || [];
      if (lista && !Array.isArray(lista) && typeof lista === 'object') {
        lista = Object.keys(lista).map(function (k) { return lista[k]; });
      }
    }
    var mapa = {};
    (Array.isArray(lista) ? lista : []).forEach(function (e) {
      if (e && e.id != null) mapa[Number(e.id)] = String(e.name || e.nombre || '');
    });
    return mapa;
  }

  /* Estado de confirmación del usuario, derivado de releer el
   * ticket. La aceptación solo se afirma con closed_reason=1 +
   * closed_at. El rechazo NO tiene bandera explícita en la API
   * (por verificar en vivo): sin aceptación y con el ticket abierto
   * tras publicar la solución se dice "esperando confirmación",
   * nunca "rechazado" sin evidencia. */
  function estadoConfirmacion(ticket, haySolucionPublicada) {
    if (!ticket) return { codigo: 'sin-solucion', etiqueta: 'Sin solución publicada' };
    if (ticket.motivoCierre === 1 && ticket.cerradoEn) {
      return { codigo: 'confirmado',
        etiqueta: 'Confirmado por el usuario ✓' +
          (ticket.calificacion ? ' (' + ticket.calificacion + '★)' : '') };
    }
    if (ticket.cerradoEn && (ticket.motivoCierre === 2 || ticket.motivoCierre === 3)) {
      return { codigo: 'rechazado-desconocido',
        etiqueta: 'Cerrado sin aceptación registrada (no consta rechazo del usuario)' };
    }
    if (ticket.cerradoEn) {
      return { codigo: 'rechazado-desconocido',
        etiqueta: 'Cerrado en Invgate (sin aceptación registrada)' };
    }
    if (haySolucionPublicada || ticket.solucionadoEn) {
      return { codigo: 'esperando', etiqueta: 'Esperando confirmación del usuario' };
    }
    return { codigo: 'sin-solucion', etiqueta: 'Sin solución publicada' };
  }

  /* Snapshot inmutable que se guarda en la sesión al vincular. */
  function snapshotDesdeTicket(ticket, ahoraMs) {
    if (!ticket) return null;
    return {
      ticketId: Number(ticket.ticketId),
      prettyId: String(ticket.prettyId || ('#' + ticket.ticketId)).slice(0, 32),
      titulo: String(ticket.titulo || '').slice(0, 300),
      solicitante: String(ticket.solicitante || '').slice(0, 120),
      estadoId: ticket.estadoId != null ? Number(ticket.estadoId) : null,
      prioridad: ticket.prioridad != null ? Number(ticket.prioridad) : null,
      vinculadoEn: ahoraMs || Date.now()
    };
  }
  /* Solo el número, cuando la API falla o no hay token: la sesión
   * se crea igual y el seguimiento se puede retomar después. */
  function snapshotSoloNumero(ticketId, ahoraMs) {
    return {
      ticketId: Number(ticketId),
      prettyId: '#' + Number(ticketId),
      titulo: '', solicitante: '', estadoId: null, prioridad: null,
      vinculadoEn: ahoraMs || Date.now()
    };
  }

  /* Seguimiento derivado de los eventos de auditoría de la sesión.
   * Es la fuente para idempotencia: si ya hay evento de una acción,
   * no se vuelve a publicar. */
  function derivarSeguimiento(eventos) {
    var seg = { loReviso: null, nota: null, solucion: null,
      confirmadoAnalista: null, confirmacion: null, errores: 0 };
    (eventos || []).forEach(function (e) {
      if (!e || !e.tipo) return;
      if (e.tipo === EVENTOS.loReviso && !seg.loReviso) seg.loReviso = e;
      else if (e.tipo === EVENTOS.nota && !seg.nota) seg.nota = e;
      else if (e.tipo === EVENTOS.solucion && !seg.solucion) seg.solucion = e;
      else if (e.tipo === EVENTOS.confirmadoAnalista && !seg.confirmadoAnalista) seg.confirmadoAnalista = e;
      else if (e.tipo === EVENTOS.confirmacion) seg.confirmacion = e; // la última consulta manda
      else if (e.tipo === EVENTOS.error) seg.errores++;
    });
    seg.haySolucion = !!seg.solucion;
    return seg;
  }
  function yaPublicado(eventos, tipoEvento) {
    return (eventos || []).some(function (e) { return e && e.tipo === tipoEvento; });
  }

  /* Texto de estado del token para la UI admin: jamás se muestra
   * el token completo tras guardarlo. */
  function estadoTokenTexto(cfg) {
    return cfg && cfg.token
      ? 'Token configurado •••• — ya se puede usar Invgate en los equipos del equipo.'
      : 'Sin token guardado: Invgate está apagado hasta que el administrador pegue un token.';
  }
  function enmascararToken() { return '••••'; }

  /* Textos por defecto (editables antes de publicar; nada se
   * publica solo). */
  function textoLoReviso() { return 'Hola, lo reviso y te aviso en cuanto quede. Gracias por tu paciencia.'; }
  function textoNotaInterna(sesion) {
    var s = sesion || {};
    var partes = ['Nota interna (Checklist de Soporte · Técnico IA):'];
    if (s.problema) partes.push('Problema reportado: ' + s.problema);
    if (s.diagnostico && s.diagnostico.resumen) partes.push('Diagnóstico: ' + s.diagnostico.resumen);
    if (s.propuesta && s.propuesta.etiqueta) partes.push('Arreglo aprobado: ' + s.propuesta.etiqueta);
    if (s.ejecucion && (s.ejecucion.mensaje || s.ejecucion.error)) {
      partes.push('Resultado: ' + (s.ejecucion.ok ? '✓ ' : '✖ ') + (s.ejecucion.mensaje || s.ejecucion.error));
    }
    return partes.join('\n');
  }
  function textoSolucion(sesion) {
    var s = sesion || {};
    var que = (s.propuesta && s.propuesta.etiqueta) || 'el arreglo aplicado';
    return 'Hola, ya quedó aplicado: ' + que + '. ¿Puedes confirmar en este ticket si ya funciona bien? ' +
      'Si sigue fallando, respóndenos por aquí y lo seguimos revisando. Gracias.';
  }

  /*
   * crearCliente({instancia, usuario, token, transporte, timeoutMs})
   * transporte(peticion) -> Promise<{status, cuerpo}>
   * peticion = {metodo, ruta, url, cabeceras, cuerpo, timeoutMs}
   * El transporte puede rechazar con error.codigo 'red'|'timeout'|
   * 'cors'; si rechaza con otra cosa se traduce a error de red.
   */
  function crearCliente(opciones) {
    opciones = opciones || {};
    var instancia = normalizarInstancia(opciones.instancia) || INSTANCIA_DEFECTO;
    var usuario = String(opciones.usuario || USUARIO_DEFECTO).trim() || USUARIO_DEFECTO;
    var token = String(opciones.token || '');
    var transporte = opciones.transporte;
    var timeoutMs = opciones.timeoutMs || TIMEOUT_MS;

    function exigirToken() {
      if (!token) {
        throw errorInvgate('sin-token',
          'Invgate no está configurado: falta el token. El administrador lo guarda en Usuarios → Tickets Invgate.');
      }
    }
    function pedir(metodo, ruta, query, form) {
      exigirToken();
      if (!endpointPermitido(metodo, ruta)) {
        throw errorInvgate('ruta-no-permitida', 'Esa operación de Invgate no está permitida en esta app.');
      }
      if (typeof transporte !== 'function') {
        throw errorInvgate('sin-transporte',
          'Este equipo no puede llamar a Invgate (sin transporte disponible). Prueba desde la app de escritorio actualizada o el celular.');
      }
      var url = baseApi(instancia) + '/' + ruta;
      var qs = query ? codificarQuery(query) : '';
      if (qs) url += '?' + qs;
      var cabeceras = { Authorization: cabeceraBasic(usuario, token), Accept: 'application/json' };
      var cuerpo = null;
      if (form) {
        cuerpo = codificarForm(form);
        cabeceras['Content-Type'] = 'application/x-www-form-urlencoded';
      }
      var peticion = { metodo: metodo, ruta: ruta, url: url,
        cabeceras: cabeceras, cuerpo: cuerpo, timeoutMs: timeoutMs,
        instancia: instancia, usuario: usuario,
        query: query || null, form: form || null };
      return Promise.resolve().then(function () { return transporte(peticion); })
        .then(function (resp) { return parsearRespuesta(resp, token); })
        .catch(function (e) {
          if (e && e.provider === 'invgate') throw e;
          if (e && e.codigo === 'timeout') {
            throw errorInvgate('timeout',
              'Invgate tardó demasiado en responder. Revisa tu conexión y vuelve a intentarlo.');
          }
          if (e && e.codigo === 'cors') {
            throw errorInvgate('cors',
              'El navegador bloqueó la llamada a Invgate (CORS). Usa la app de escritorio actualizada o el celular, donde la llamada es nativa.');
          }
          throw errorInvgate('red',
            'No se pudo llegar a Invgate (' + instancia + '). Revisa tu conexión a internet y que la instancia sea correcta.');
        });
    }

    return {
      instancia: instancia,
      usuario: usuario,
      tieneToken: !!token,
      probarConexion: function () {
        return pedir('GET', 'sd.version').then(function (d) {
          var version = '';
          if (typeof d === 'string') version = d;
          else if (d && typeof d === 'object') version = String(d.version || d.sd_version || '');
          return { ok: true, instancia: instancia, version: version };
        });
      },
      obtenerEstados: function () {
        return pedir('GET', 'incident.attributes.status').then(mapearEstados);
      },
      obtenerTicket: function (ticketId, catalogoEstados) {
        var id = parsearTicketId(ticketId);
        if (!id) throw errorInvgate('ticket-invalido', 'Escribe un número de ticket válido (solo dígitos).');
        return pedir('GET', 'incident', { id: id, date_format: 'iso8601', comments: 'true' })
          .then(function (d) { return mapearTicket(d, id, catalogoEstados); });
      },
      /* Nombre del solicitante/autor por id (best-effort en la UI). */
      obtenerUsuario: function (userId) {
        return pedir('GET', 'user', { id: userId }).then(function (d) {
          var u = Array.isArray(d) ? d[0] : d;
          if (!u || typeof u !== 'object' || u.id == null) return null;
          return { id: Number(u.id),
            nombre: [u.name, u.lastname].filter(Boolean).join(' ').trim(),
            email: String(u.email || '') };
        });
      },
      /* author_id del analista a partir de su correo en Invgate. */
      resolverAutor: function (email) {
        var correo = String(email || '').trim();
        if (!correo || correo.indexOf('@') === -1) {
          throw errorInvgate('sin-correo',
            'Escribe tu correo en Invgate para poder publicar con tu nombre.');
        }
        return pedir('GET', 'user.by', { email: correo }).then(function (d) {
          var u = Array.isArray(d) ? d[0] : d;
          if (!u || typeof u !== 'object' || u.id == null) {
            throw errorInvgate('autor-no-encontrado',
              'Invgate no encontró un usuario con el correo ' + correo +
              '. Revisa que sea el mismo correo con el que entras a Invgate.');
          }
          return { id: Number(u.id),
            nombre: [u.name, u.lastname].filter(Boolean).join(' ').trim(),
            email: String(u.email || correo) };
        });
      },
      publicarComentario: function (datos) {
        datos = datos || {};
        var id = parsearTicketId(datos.ticketId);
        if (!id) throw errorInvgate('ticket-invalido', 'Falta el número de ticket de Invgate.');
        if (!datos.authorId) {
          throw errorInvgate('sin-autor',
            'Falta tu correo en Invgate: sin él no se puede publicar con tu nombre.');
        }
        var texto = String(datos.texto || '').trim();
        if (!texto) throw errorInvgate('sin-texto', 'Escribe el texto antes de publicar.');
        return pedir('POST', 'incident.comment', null, {
          request_id: id,
          comment: texto,
          author_id: Number(datos.authorId),
          customer_visible: datos.visible ? 1 : 0,
          is_solution: datos.esSolucion ? 1 : 0
        }).then(function () { return { ok: true, ticketId: id }; });
      },
      /* "Mis tickets" abiertos por correo del agente. */
      misTickets: function (email, catalogoEstados) {
        var correo = String(email || '').trim();
        if (!correo || correo.indexOf('@') === -1) {
          throw errorInvgate('sin-correo', 'Escribe tu correo en Invgate para ver tus tickets.');
        }
        return pedir('GET', 'incidents.by.agent', { email: correo, limit: 50 })
          .then(function (d) {
            var reqs = d && typeof d === 'object' ? (d.requests || d) : [];
            var lista = Array.isArray(reqs)
              ? reqs
              : Object.keys(reqs || {}).map(function (k) { return reqs[k]; });
            return lista.filter(function (t) { return t && t.id != null; })
              .map(function (t) {
                try { return mapearTicket(t, null, catalogoEstados); }
                catch (e) { return null; }
              })
              .filter(Boolean);
          });
      },
      consultarConfirmacion: function (ticketId, haySolucionPublicada, catalogoEstados) {
        return this.obtenerTicket(ticketId, catalogoEstados).then(function (ticket) {
          return { ticket: ticket,
            confirmacion: estadoConfirmacion(ticket, haySolucionPublicada) };
        });
      }
    };
  }

  return {
    INSTANCIA_DEFECTO: INSTANCIA_DEFECTO,
    USUARIO_DEFECTO: USUARIO_DEFECTO,
    TIMEOUT_MS: TIMEOUT_MS,
    ENDPOINTS_PERMITIDOS: ENDPOINTS_PERMITIDOS,
    EVENTOS: EVENTOS,
    endpointPermitido: endpointPermitido,
    errorInvgate: errorInvgate,
    normalizarInstancia: normalizarInstancia,
    urlInstancia: urlInstancia,
    urlWebTicket: urlWebTicket,
    baseApi: baseApi,
    cabeceraBasic: cabeceraBasic,
    codificarForm: codificarForm,
    codificarQuery: codificarQuery,
    sanearMensajeApi: sanearMensajeApi,
    mensajePorStatus: mensajePorStatus,
    parsearRespuesta: parsearRespuesta,
    parsearTicketId: parsearTicketId,
    numeroDePrettyId: numeroDePrettyId,
    textoPrioridad: textoPrioridad,
    mapearTicket: mapearTicket,
    mapearEstados: mapearEstados,
    estadoConfirmacion: estadoConfirmacion,
    snapshotDesdeTicket: snapshotDesdeTicket,
    snapshotSoloNumero: snapshotSoloNumero,
    derivarSeguimiento: derivarSeguimiento,
    yaPublicado: yaPublicado,
    estadoTokenTexto: estadoTokenTexto,
    enmascararToken: enmascararToken,
    textoLoReviso: textoLoReviso,
    textoNotaInterna: textoNotaInterna,
    textoSolucion: textoSolucion,
    crearCliente: crearCliente
  };
});
