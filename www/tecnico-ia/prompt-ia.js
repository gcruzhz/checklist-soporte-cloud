'use strict';
/*
 * prompt-ia.js — Prompt y parser de la IA del Técnico IA (2.5.35).
 *
 * La IA (Ollama en servidor, respaldo Gemini/DeepSeek vía askAI de
 * www/index.html) SOLO puede pedir herramientas del catálogo cerrado,
 * en JSON estricto. Nunca comandos, nunca rutas, nunca texto libre
 * ejecutable. El parser es tolerante con el envoltorio (cercas
 * ```json, texto antes/después, aviso de respaldo de askAI) y
 * ESTRICTO con el contenido: todo pasa por motor/validador.js y lo
 * fuera-de-catálogo se rechaza y se registra.
 *
 * UMD ligero: Node/CommonJS (tests) o www con <script> cargando antes
 * motor/catalogo.js y motor/validador.js (window.MotorTecnicoIA).
 * En www se pega tras el motor; queda en window.TecnicoIA.prompt.
 */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica(
      require('./catalogo.js'),
      require('./validador.js'));
  } else {
    var ns = raiz.MotorTecnicoIA || {};
    raiz.TecnicoIA = raiz.TecnicoIA || {};
    raiz.TecnicoIA.prompt = fabrica(ns.catalogo, ns.validador);
  }
})(typeof self !== 'undefined' ? self : this, function (catalogo, validador) {

  if (!catalogo || !validador) {
    throw new Error('prompt-ia.js necesita motor/catalogo.js y motor/validador.js cargados antes.');
  }

  var MAX_TEXTO_CRUDO = 4000;   // registro de rechazos acotado
  var MAX_CONTEXTO = 3500;      // observación/historial en el prompt

  /* Resumen compacto del catálogo para el prompt (resumenParaIA
   * completo son ~10.5 KB; esto deja lo que la IA necesita decidir:
   * id, nombre, parámetros con valores/rangos y, en reparaciones,
   * riesgo/admin/reinicio). Sin comandos ni rutas, como siempre. */
  function resumenCompacto(plataforma) {
    var r = catalogo.resumenParaIA();
    function compactar(item) {
      if (plataforma && item.plataformas.indexOf(plataforma) === -1) return null;
      var c = { id: item.id, nombre: item.nombre, parametros: item.parametros };
      if (item.tipo === 'reparacion') {
        c.riesgo = item.riesgo;
        c.requiereAdmin = item.requiereAdmin;
        c.reinicio = item.reinicio;
      }
      return c;
    }
    return {
      diagnosticos: r.diagnosticos.map(compactar).filter(Boolean),
      reparaciones: r.reparaciones.map(compactar).filter(Boolean)
    };
  }

  function truncar(texto, max) {
    texto = String(texto == null ? '' : texto);
    return texto.length <= max ? texto : texto.slice(0, max) + '…[truncado]';
  }

  /*
   * construirPrompt(contexto, opciones?)
   * contexto: el que entrega motor/bucle.js a ia(contexto):
   *   { solicitud:{descripcion, solicitadoPor}, ronda, maxRondas,
   *     observacion, historial, catalogo }
   * opciones: { plataforma: 'win32'|'linux' }
   * Devuelve el prompt completo para askAI(prompt) (un solo mensaje;
   * askAI no separa system/user en ninguno de los proveedores).
   */
  function construirPrompt(contexto, opciones) {
    opciones = opciones || {};
    contexto = contexto || {};
    var solicitud = contexto.solicitud || {};
    var plataforma = opciones.plataforma || null;
    var sistema = [
      'Eres el técnico IA de Checklist de Soporte. Diagnosticas una PC y propones UN arreglo seguro de una lista cerrada. Un humano aprueba en su celular antes de que se ejecute cualquier reparación.',
      '',
      'REGLAS DURAS (sin excepciones):',
      '1. Responde SOLO con un objeto JSON en una línea. Nada de texto antes o después, nada de markdown.',
      '2. Solo puedes pedir ids EXACTOS del catálogo de abajo. Nunca inventes ids, nunca pidas comandos, terminal, rutas, scripts ni programas.',
      '3. Formas válidas, una sola por respuesta:',
      '   {"tipo":"diagnostico","id":"<id de diagnóstico>","parametros":{}}',
      '   {"tipo":"reparacion","id":"<id de reparación>","parametros":{},"motivo":"por qué, en español claro, máx. 200 caracteres"}',
      '   {"tipo":"cierre","mensaje":"ya quedó, en español claro"}',
      '   {"tipo":"sin_solucion","motivo":"por qué no hay arreglo seguro de la lista"}',
      '4. Parámetros: solo los definidos para ese id, con el tipo y rango indicados. Si un parámetro es opcional y no lo necesitas, omítelo. Unidad con formato "C:". Servicio solo con las claves de la lista. Impresora solo con un nombre que haya aparecido en un diagnóstico.',
      '5. Primero diagnostica (solo lectura, no necesita aprobación). Propón reparación solo con evidencia del diagnóstico. Una sola reparación por sesión: elige la más segura que ataque la causa.',
      '6. No repitas un arreglo que ya falló ni uno que el humano rechazó (viene en el historial).',
      '7. "cierre" solo si la verificación posterior a la reparación muestra que quedó bien. Si no hay evidencia o el problema sigue, pide otro diagnóstico o "sin_solucion".',
      '8. Prefiere riesgo bajo; riesgo alto (SFC/DISM) solo si el diagnóstico apunta a archivos/imagen del sistema. Ten en cuenta requiereAdmin (pedirá permiso en la PC) y reinicio.',
      plataforma === 'linux'
        ? '9. Esta PC es Linux: el catálogo ya viene filtrado a lo disponible en Linux. Lo de Windows no existe aquí; no lo pidas.'
        : '9. Esta PC es Windows.',
      '',
      'CATÁLOGO CERRADO (lo único que puedes pedir):',
      JSON.stringify(resumenCompacto(plataforma))
    ].join('\n');

    var observacion = truncar(JSON.stringify(contexto.observacion || {}), MAX_CONTEXTO);
    var historial = truncar(JSON.stringify(contexto.historial || []), MAX_CONTEXTO);
    return sistema + '\n\n' +
      'PROBLEMA REPORTADO: ' + truncar(solicitud.descripcion || '', 1000) + '\n' +
      'RONDA: ' + (contexto.ronda || 1) + ' de ' + (contexto.maxRondas || 8) + '\n' +
      'OBSERVACIÓN (último resultado): ' + observacion + '\n' +
      'HISTORIAL DE LA SESIÓN: ' + historial + '\n\n' +
      'Responde solo el JSON de tu siguiente paso.';
  }

  /* Extrae el primer objeto JSON balanceado del texto, tolerando
   * cercas ```json, prosa alrededor y el aviso de respaldo que
   * askAI antepone cuando Ollama no responde. */
  function extraerJson(texto) {
    if (typeof texto !== 'string') return null;
    var t = texto.replace(/^\s*⚠️[^\n]*\n+/, ''); // aviso Ollama->nube de askAI
    var inicio = t.indexOf('{');
    while (inicio !== -1) {
      var profundidad = 0, enCadena = false, escape = false;
      for (var i = inicio; i < t.length; i++) {
        var ch = t.charAt(i);
        if (enCadena) {
          if (escape) escape = false;
          else if (ch === '\\') escape = true;
          else if (ch === '"') enCadena = false;
        } else if (ch === '"') enCadena = true;
        else if (ch === '{') profundidad++;
        else if (ch === '}') {
          profundidad--;
          if (profundidad === 0) {
            try { return JSON.parse(t.slice(inicio, i + 1)); }
            catch (e) { break; } // seguir buscando otro objeto
          }
        }
      }
      inicio = t.indexOf('{', inicio + 1);
    }
    return null;
  }

  var CLAVES_IA = ['tipo', 'id', 'herramienta', 'accion', 'parametros', 'motivo', 'mensaje'];

  /*
   * parsearRespuestaIA(texto, opciones?)
   * opciones: { plataforma, registrarRechazo(registro), ahora }
   * Éxito: { ok:true, respuesta } con respuesta lista para el bucle:
   *   { herramienta, parametros } | { accion, parametros, motivo }
   *   | { tipo:'cierre', mensaje } | { tipo:'sin_solucion', motivo }
   * Fallo: { ok:false, error:{codigo,mensaje} } y el rechazo queda
   * registrado (texto crudo acotado + error) vía registrarRechazo.
   */
  function parsearRespuestaIA(texto, opciones) {
    opciones = opciones || {};
    function rechazar(codigo, mensaje) {
      var error = { codigo: codigo, mensaje: mensaje };
      if (typeof opciones.registrarRechazo === 'function') {
        try {
          var ahora = typeof opciones.ahora === 'function' ? opciones.ahora() : Date.now();
          opciones.registrarRechazo({
            fecha: new Date(ahora).toISOString(),
            origen: 'ia',
            textoCrudo: truncar(texto, MAX_TEXTO_CRUDO),
            error: error
          });
        } catch (e) { /* el registro nunca tumba el parser */ }
      }
      return { ok: false, error: error };
    }

    if (typeof texto !== 'string' || !texto.trim()) {
      return rechazar('respuesta_vacia', 'La IA no devolvió texto.');
    }
    var obj = extraerJson(texto);
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      return rechazar('sin_json', 'La IA no respondió con el JSON pedido; se descarta su respuesta.');
    }
    var claves = Object.keys(obj);
    for (var i = 0; i < claves.length; i++) {
      if (CLAVES_IA.indexOf(claves[i]) === -1) {
        return rechazar('campo_no_permitido',
          'La IA mandó el campo "' + claves[i] + '", que no está permitido. Solo ids del catálogo en JSON.');
      }
    }

    if (obj.tipo === 'cierre' || obj.tipo === 'sin_solucion') {
      var textoCierre = obj.tipo === 'cierre' ? obj.mensaje : obj.motivo;
      if (typeof textoCierre !== 'string' || !textoCierre.trim()) {
        textoCierre = obj.tipo === 'cierre' ? 'Ya quedó.' : 'Sin arreglo seguro en la lista.';
      }
      if (textoCierre.length > 500 || /[\u0000-\u001f]/.test(textoCierre)) {
        return rechazar('tipo_invalido', 'El mensaje de cierre de la IA es inválido o demasiado largo.');
      }
      var salida = { tipo: obj.tipo };
      salida[obj.tipo === 'cierre' ? 'mensaje' : 'motivo'] = textoCierre.trim();
      return { ok: true, respuesta: salida };
    }

    /* Herramienta: normalizar a la forma del validador y validar
     * estricto (catálogo, parámetros, inyección, plataforma). */
    var peticion;
    if (obj.herramienta !== undefined || obj.accion !== undefined) {
      peticion = obj;
    } else if (obj.tipo === 'diagnostico' || obj.tipo === 'reparacion') {
      peticion = { tipo: obj.tipo, id: obj.id, parametros: obj.parametros, motivo: obj.motivo };
      if (peticion.parametros === undefined) delete peticion.parametros;
      if (peticion.motivo === undefined) delete peticion.motivo;
    } else {
      return rechazar('peticion_invalida',
        'La IA no pidió una herramienta válida (falta tipo/id del catálogo).');
    }
    var validado = validador.validarPeticion(peticion, {
      plataforma: opciones.plataforma || undefined,
      ahora: opciones.ahora
    });
    if (!validado.ok) {
      return rechazar(validado.error.codigo, validado.error.mensaje);
    }
    var respuesta = validado.tipo === 'diagnostico'
      ? { herramienta: validado.id, parametros: validado.parametros }
      : { accion: validado.id, parametros: validado.parametros };
    if (typeof obj.motivo === 'string' && obj.motivo.trim()) {
      respuesta.motivo = obj.motivo.trim().slice(0, 500);
    }
    return { ok: true, respuesta: respuesta, validado: validado };
  }

  /*
   * crearIa({ askAI, plataforma?, registrarRechazo?, alRechazar? })
   * Devuelve ia(contexto) para motor/bucle.js. askAI es la función
   * existente de www (Ollama servidor, respaldo Gemini/DeepSeek).
   * Si la IA pide algo fuera de catálogo, se registra el rechazo y se
   * devuelve una petición inválida a propósito: el bucle la rechaza,
   * la audita y la siguiente ronda le dice a la IA que pida solo ids
   * del catálogo (la ronda cuenta; insistir agota las rondas).
   * Errores de askAI (sin clave, Ollama caído sin respaldo) se
   * propagan: el bucle cierra con error_ia y la UI lo explica.
   */
  function crearIa(opciones) {
    opciones = opciones || {};
    if (typeof opciones.askAI !== 'function') {
      throw new Error('crearIa necesita askAI(prompt) (la de www/index.html).');
    }
    return function ia(contexto) {
      var prompt = construirPrompt(contexto, { plataforma: opciones.plataforma });
      return Promise.resolve(opciones.askAI(prompt)).then(function (texto) {
        var r = parsearRespuestaIA(texto, {
          plataforma: opciones.plataforma,
          registrarRechazo: opciones.registrarRechazo,
          ahora: opciones.ahora
        });
        if (r.ok) return r.respuesta;
        if (typeof opciones.alRechazar === 'function') {
          try { opciones.alRechazar(r.error, texto); } catch (e) { /* aviso opcional */ }
        }
        return { accion: 'fuera_de_catalogo', parametros: {},
                 motivo: 'Rechazado: ' + r.error.mensaje };
      });
    };
  }

  return {
    construirPrompt: construirPrompt,
    parsearRespuestaIA: parsearRespuestaIA,
    crearIa: crearIa,
    resumenCompacto: resumenCompacto,
    extraerJson: extraerJson
  };
});
