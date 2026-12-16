'use strict';
/*
 * bucle.js — Máquina de estados del bucle de agente técnico IA.
 *
 *   observar → pensar → proponer → esperando_aprobacion → ejecutar
 *        ↑                                                    ↓
 *        └────────────────── verificar ←──────────────────────┘
 *   (repetir, o cerrar con "ya quedó")
 *
 * Reglas duras (no configurables):
 *  - Nada fuera del catálogo cerrado se ejecuta (validador.js).
 *  - Ninguna reparación se ejecuta sin aprobación registrada
 *    (quién aprobó + cuándo). Sin aprobador, no hay reparación.
 *  - Un arreglo que ya falló (o que el humano rechazó) no se repite.
 *  - Todo paso queda en la auditoría: quién pidió, quién aprobó,
 *    qué se hizo y el resultado antes/después.
 *
 * IA, ejecutor y aprobador son INYECTABLES: en producción serán el
 * modelo + IPC de Electron + aprobación desde el celular; en tests,
 * simulados. Este archivo no toca red, disco ni procesos.
 *
 * UMD ligero (Node/CommonJS o www con <script>, cargando antes
 * catalogo.js y validador.js).
 */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica(require('./catalogo.js'), require('./validador.js'));
  } else {
    var ns = raiz.MotorTecnicoIA || {};
    raiz.MotorTecnicoIA = ns;
    ns.bucle = fabrica(ns.catalogo, ns.validador);
  }
})(typeof self !== 'undefined' ? self : this, function (catalogo, validador) {

  if (!catalogo || !validador) {
    throw new Error('bucle.js necesita catalogo.js y validador.js cargados antes.');
  }

  var ESTADOS = [
    'inactivo', 'observar', 'pensar', 'proponer', 'esperando_aprobacion',
    'ejecutar', 'verificar', 'cerrado', 'detenido'
  ];

  /* Transiciones permitidas. Lo que no está aquí, es un bug interno. */
  var TRANSICIONES = {
    inactivo:             ['observar', 'cerrado', 'detenido'],
    observar:             ['pensar', 'cerrado', 'detenido'],
    pensar:               ['proponer', 'cerrado', 'detenido'],
    proponer:             ['esperando_aprobacion', 'ejecutar', 'observar', 'cerrado', 'detenido'],
    esperando_aprobacion: ['ejecutar', 'observar', 'cerrado', 'detenido'],
    ejecutar:             ['verificar', 'cerrado', 'detenido'],
    verificar:            ['observar', 'cerrado', 'detenido'],
    cerrado:              [],
    detenido:             []
  };

  var CONFIG_DEFECTO = {
    maxRondas: 8,                    // rondas pensar→…→verificar
    tiempoMaximoMs: 10 * 60 * 1000,  // 10 min por sesión (configurable;
                                     // SFC/DISM pueden necesitar más)
    timeoutIaMs: 60 * 1000,          // la IA no responde → parada limpia
    timeoutAprobacionMs: 5 * 60 * 1000,
    timeoutEjecutorMs: null,         // null = sin timeout (SFC/DISM tardan);
                                     // ojo: un timeout aquí NO cancela el
                                     // proceso real, solo deja de esperarlo
    plataforma: null                 // 'win32'|'linux'|'android' o null
  };

  function esObjetoPlano(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function claveIntento(id, parametros) {
    var claves = Object.keys(parametros || {}).sort();
    var partes = claves.map(function (c) {
      return c + '=' + JSON.stringify(parametros[c]);
    });
    return id + '(' + partes.join(',') + ')';
  }

  function validarConfig(config) {
    var cfg = {};
    Object.keys(CONFIG_DEFECTO).forEach(function (k) { cfg[k] = CONFIG_DEFECTO[k]; });
    if (config === undefined) return cfg;
    if (!esObjetoPlano(config)) {
      throw new Error('La configuración del bucle debe ser un objeto.');
    }
    Object.keys(config).forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(CONFIG_DEFECTO, k)) {
        throw new Error('Opción de configuración desconocida: "' + k + '".');
      }
      cfg[k] = config[k];
    });
    if (!Number.isInteger(cfg.maxRondas) || cfg.maxRondas < 1 || cfg.maxRondas > 100) {
      throw new Error('maxRondas debe ser un entero entre 1 y 100.');
    }
    ['tiempoMaximoMs', 'timeoutIaMs', 'timeoutAprobacionMs'].forEach(function (k) {
      if (typeof cfg[k] !== 'number' || !(cfg[k] > 0)) {
        throw new Error(k + ' debe ser un número mayor que 0.');
      }
    });
    if (cfg.timeoutEjecutorMs !== null &&
        (typeof cfg.timeoutEjecutorMs !== 'number' || !(cfg.timeoutEjecutorMs > 0))) {
      throw new Error('timeoutEjecutorMs debe ser null o un número mayor que 0.');
    }
    if (cfg.plataforma !== null &&
        catalogo.PLATAFORMAS.indexOf(cfg.plataforma) === -1) {
      throw new Error('plataforma debe ser una de: ' + catalogo.PLATAFORMAS.join(', ') + '.');
    }
    return cfg;
  }

  /**
   * crearBucle({ ia, ejecutor, aprobador?, config?, reloj?, alAuditar? })
   *
   * ia(contexto) → Promise<respuesta>   (o respuesta directa)
   *   contexto: { solicitud, ronda, observacion, historial, catalogo }
   *   respuesta: { herramienta, parametros }              diagnóstico
   *            | { accion, parametros, motivo }           reparación
   *            | { tipo:'cierre', mensaje }               "ya quedó"
   *            | { tipo:'sin_solucion', motivo }
   *
   * ejecutor: { diagnosticar(id, parametros), ejecutar(id, parametros) }
   *   o una función (tipo, id, parametros). Devuelve { ok, resumen?, datos? }.
   *   Solo recibe ids ya validados del catálogo.
   *
   * aprobador(propuesta) → Promise<{ aprobado, aprobadoPor, nota? } | boolean>
   *   propuesta: { id, nombre, parametros, riesgo, requiereAdmin,
   *                reinicio, puntoRestauracion, advertencias, timeoutMs,
   *                verificacionSugerida, motivo, ronda }
   *   Si falta aprobador o falta aprobadoPor, NO se ejecuta nada.
   *
   * reloj: { ahora() → ms } inyectable (tests / auditoría).
   * alAuditar(entrada): se llama con cada entrada de auditoría (persistir).
   */
  function crearBucle(opciones) {
    opciones = opciones || {};
    if (typeof opciones.ia !== 'function') {
      throw new Error('crearBucle necesita una función ia(contexto) inyectable.');
    }
    var ejecutor = opciones.ejecutor;
    var diagnosticar, ejecutarReparacion;
    if (typeof ejecutor === 'function') {
      diagnosticar = function (id, p) { return ejecutor('diagnostico', id, p); };
      ejecutarReparacion = function (id, p) { return ejecutor('reparacion', id, p); };
    } else if (esObjetoPlano(ejecutor) &&
               typeof ejecutor.diagnosticar === 'function' &&
               typeof ejecutor.ejecutar === 'function') {
      diagnosticar = ejecutor.diagnosticar.bind(ejecutor);
      ejecutarReparacion = ejecutor.ejecutar.bind(ejecutor);
    } else {
      throw new Error('crearBucle necesita un ejecutor { diagnosticar, ejecutar } o una función (tipo, id, parametros).');
    }
    var aprobador = typeof opciones.aprobador === 'function' ? opciones.aprobador : null;
    var config = validarConfig(opciones.config);
    var reloj = esObjetoPlano(opciones.reloj) && typeof opciones.reloj.ahora === 'function'
      ? opciones.reloj : { ahora: function () { return Date.now(); } };
    var alAuditar = typeof opciones.alAuditar === 'function' ? opciones.alAuditar : null;

    var estado = 'inactivo';
    var auditoria = [];
    var historial = [];          // observaciones/respuestas para la IA
    var secuencia = 0;
    var inicioMs = null;
    var rondasUsadas = 0;
    var corriendo = false;
    var motivoCierre = null;
    var solicitadoPor = null;
    var intentosFallidos = {};   // claveIntento → true
    var intentosRechazados = {}; // claveIntento → true (humano dijo no)
    var reparacionesEjecutadas = [];
    var diagnosticosEjecutados = [];
    var detenerSolicitado = false;
    var resolverDetencion = null;
    var promesaDetencion = new Promise(function (res) { resolverDetencion = res; });

    function fechaAhora() {
      return new Date(reloj.ahora()).toISOString();
    }

    function auditar(tipo, actor, detalle) {
      secuencia += 1;
      var entrada = {
        seq: secuencia,
        fecha: fechaAhora(),
        estado: estado,
        tipo: tipo,
        actor: actor,
        detalle: detalle || {}
      };
      auditoria.push(entrada);
      if (alAuditar) {
        try { alAuditar(entrada); } catch (e) { /* persistir no tumba el bucle */ }
      }
      return entrada;
    }

    function transitar(nuevo, actor, detalle) {
      var permitidas = TRANSICIONES[estado] || [];
      if (permitidas.indexOf(nuevo) === -1) {
        throw new Error('Transición de estado no permitida: ' + estado + ' → ' + nuevo + '.');
      }
      var anterior = estado;
      estado = nuevo;
      auditar('transicion', actor || 'motor',
        Object.assign({ de: anterior, a: nuevo }, detalle || {}));
    }

    /*
     * Espera una promesa con timeout y con parada limpia (detener()).
     * Devuelve { tipo:'valor', valor } | { tipo:'timeout' } |
     *          { tipo:'detenido' } | { tipo:'error', error }.
     */
    function esperar(promesa, timeoutMs) {
      var temporizador = null;
      var participantes = [
        Promise.resolve(promesa).then(
          function (valor) { return { tipo: 'valor', valor: valor }; },
          function (error) { return { tipo: 'error', error: error }; }
        ),
        promesaDetencion.then(function () { return { tipo: 'detenido' }; })
      ];
      if (typeof timeoutMs === 'number') {
        participantes.push(new Promise(function (res) {
          /* Sin unref(): si la IA nunca responde, este temporizador
             es lo único que garantiza la parada limpia. */
          temporizador = setTimeout(function () { res({ tipo: 'timeout' }); },
            Math.max(timeoutMs, 0));
        }));
      }
      return Promise.race(participantes).then(function (r) {
        if (temporizador) clearTimeout(temporizador);
        return r;
      });
    }

    function tiempoRestanteMs() {
      if (inicioMs === null) return config.tiempoMaximoMs;
      return config.tiempoMaximoMs - (reloj.ahora() - inicioMs);
    }

    /*
     * Timeout efectivo: el menor entre el propio y el tiempo de sesión.
     * null = sin timeout propio y tampoco lo impone la sesión: una
     * reparación larga (SFC/DISM) no se abandona a mitad; el límite de
     * sesión se revisa entre rondas y en las esperas de IA/aprobación.
     */
    function timeoutEfectivo(propioMs) {
      if (propioMs === null || propioMs === undefined) return null;
      return Math.max(Math.min(propioMs, tiempoRestanteMs()), 0);
    }

    function cerrar(motivo, actor, detalle) {
      motivoCierre = motivo;
      transitar(motivo === 'detenido_por_usuario' ? 'detenido' : 'cerrado',
        actor || 'motor',
        Object.assign({ motivoCierre: motivo, rondasUsadas: rondasUsadas }, detalle || {}));
    }

    function resultadoFinal() {
      return {
        estadoFinal: estado,
        motivoCierre: motivoCierre,
        rondasUsadas: rondasUsadas,
        solicitadoPor: solicitadoPor,
        diagnosticosEjecutados: diagnosticosEjecutados.slice(),
        reparacionesEjecutadas: reparacionesEjecutadas.slice(),
        historial: historial.slice(),
        auditoria: auditoria.slice()
      };
    }

    /*
     * Corre un diagnóstico ya validado y lo audita.
     * Devuelve { ok, resumen?, datos?, error? } normalizado.
     */
    function correrDiagnostico(validado, actor, etiqueta) {
      diagnosticosEjecutados.push(validado.id);
      auditar('diagnostico_inicio', actor, {
        etiqueta: etiqueta || 'diagnostico',
        id: validado.id, nombre: validado.nombre, parametros: validado.parametros
      });
      var llamada;
      try {
        llamada = diagnosticar(validado.id, validado.parametros);
      } catch (e) {
        llamada = Promise.reject(e);
      }
      return esperar(llamada, timeoutEfectivo(config.timeoutEjecutorMs))
        .then(function (r) {
          if (r.tipo === 'detenido') return { ok: false, detenido: true };
          if (r.tipo === 'timeout') {
            auditar('diagnostico_timeout', 'motor', { id: validado.id });
            return { ok: false, error: 'El diagnóstico "' + validado.nombre + '" tardó demasiado.' };
          }
          if (r.tipo === 'error') {
            var msg = r.error && r.error.message ? r.error.message : String(r.error);
            auditar('diagnostico_error', 'ejecutor', { id: validado.id, error: msg });
            return { ok: false, error: msg };
          }
          var valor = esObjetoPlano(r.valor) ? r.valor : { ok: true, datos: r.valor };
          var salida = {
            ok: valor.ok !== false,
            resumen: typeof valor.resumen === 'string' ? valor.resumen : null,
            datos: valor.datos !== undefined ? valor.datos : null
          };
          if (!salida.ok && typeof valor.error === 'string') salida.error = valor.error;
          auditar('diagnostico_resultado', 'ejecutor', {
            etiqueta: etiqueta || 'diagnostico',
            id: validado.id, ok: salida.ok, resumen: salida.resumen,
            error: salida.error || null
          });
          return salida;
        });
    }

    /**
     * ejecutarSesion(solicitud)
     * solicitud: { descripcion, solicitadoPor, diagnosticoInicial? }
     *   diagnosticoInicial: { herramienta, parametros } (solo lectura,
     *   no necesita aprobación, sí validación).
     * Devuelve Promise<resultadoFinal>.
     */
    function ejecutarSesion(solicitud) {
      if (corriendo) {
        return Promise.reject(new Error('Ya hay una sesión corriendo en este bucle.'));
      }
      if (!esObjetoPlano(solicitud) ||
          typeof solicitud.descripcion !== 'string' ||
          solicitud.descripcion.trim().length === 0) {
        return Promise.reject(new Error('La solicitud necesita una descripción del problema.'));
      }
      if (typeof solicitud.solicitadoPor !== 'string' ||
          solicitud.solicitadoPor.trim().length === 0) {
        return Promise.reject(new Error('La solicitud necesita quién la pide (solicitadoPor) para la auditoría.'));
      }
      corriendo = true;
      solicitadoPor = solicitud.solicitadoPor.trim();
      inicioMs = reloj.ahora();
      auditar('sesion_inicio', solicitadoPor, {
        descripcion: solicitud.descripcion,
        config: {
          maxRondas: config.maxRondas,
          tiempoMaximoMs: config.tiempoMaximoMs,
          plataforma: config.plataforma
        }
      });

      var observacion = {
        descripcion: solicitud.descripcion,
        diagnosticoInicial: null,
        ultimoResultado: null,
        ultimoError: null
      };

      function paso() {
        /* --- límites antes de cada ronda --- */
        if (detenerSolicitado) {
          cerrar('detenido_por_usuario', solicitadoPor);
          return Promise.resolve(resultadoFinal());
        }
        if (rondasUsadas >= config.maxRondas) {
          cerrar('limite_rondas', 'motor', { maxRondas: config.maxRondas });
          return Promise.resolve(resultadoFinal());
        }
        if (tiempoRestanteMs() <= 0) {
          cerrar('limite_tiempo', 'motor', { tiempoMaximoMs: config.tiempoMaximoMs });
          return Promise.resolve(resultadoFinal());
        }

        rondasUsadas += 1;
        var ronda = rondasUsadas;

        /* --- observar --- */
        transitar('observar', 'motor', { ronda: ronda });
        auditar('observacion', 'motor', {
          ronda: ronda,
          tieneDiagnosticoInicial: !!observacion.diagnosticoInicial,
          ultimoError: observacion.ultimoError
        });

        /* --- pensar --- */
        transitar('pensar', 'ia', { ronda: ronda });
        var contexto = {
          solicitud: {
            descripcion: solicitud.descripcion,
            solicitadoPor: solicitadoPor
          },
          ronda: ronda,
          maxRondas: config.maxRondas,
          observacion: observacion,
          historial: historial.slice(),
          catalogo: catalogo.resumenParaIA()
        };
        var llamadaIa;
        try {
          llamadaIa = opciones.ia(contexto);
        } catch (e) {
          llamadaIa = Promise.reject(e);
        }
        return esperar(llamadaIa, timeoutEfectivo(config.timeoutIaMs))
          .then(function (r) {
            if (r.tipo === 'detenido' || detenerSolicitado) {
              cerrar('detenido_por_usuario', solicitadoPor, { durante: 'pensar' });
              return resultadoFinal();
            }
            if (r.tipo === 'timeout') {
              var porTiempoTotal = tiempoRestanteMs() <= 0;
              auditar('ia_timeout', 'motor', { ronda: ronda, porTiempoTotal: porTiempoTotal });
              cerrar(porTiempoTotal ? 'limite_tiempo' : 'timeout_ia', 'motor', { ronda: ronda });
              return resultadoFinal();
            }
            if (r.tipo === 'error') {
              var msg = r.error && r.error.message ? r.error.message : String(r.error);
              auditar('ia_error', 'ia', { ronda: ronda, error: msg });
              cerrar('error_ia', 'motor', { ronda: ronda, error: msg });
              return resultadoFinal();
            }
            return procesarRespuesta(r.valor, ronda);
          });
      }

      function procesarRespuesta(respuesta, ronda) {
        /* --- cierre declarado por la IA --- */
        if (esObjetoPlano(respuesta) && respuesta.tipo === 'cierre') {
          auditar('cierre_ia', 'ia', {
            ronda: ronda,
            mensaje: typeof respuesta.mensaje === 'string' ? respuesta.mensaje : 'Ya quedó.'
          });
          cerrar('ya_quedo', 'ia', { ronda: ronda });
          return Promise.resolve(resultadoFinal());
        }
        if (esObjetoPlano(respuesta) && respuesta.tipo === 'sin_solucion') {
          auditar('sin_solucion_ia', 'ia', {
            ronda: ronda,
            motivo: typeof respuesta.motivo === 'string' ? respuesta.motivo : null
          });
          cerrar('sin_solucion', 'ia', { ronda: ronda });
          return Promise.resolve(resultadoFinal());
        }

        /* --- proponer: validar contra el catálogo cerrado --- */
        transitar('proponer', 'ia', { ronda: ronda });
        var validado = validador.validarPeticion(respuesta, {
          plataforma: config.plataforma || undefined,
          ahora: reloj.ahora,
          registrarRechazo: function (registro) {
            auditar('peticion_rechazada', 'ia', {
              ronda: ronda, peticion: registro.peticion, error: registro.error
            });
          }
        });
        if (!validado.ok) {
          historial.push({
            ronda: ronda, tipo: 'rechazo',
            error: validado.error
          });
          observacion = {
            descripcion: solicitud.descripcion,
            diagnosticoInicial: observacion.diagnosticoInicial,
            ultimoResultado: null,
            ultimoError: 'Petición rechazada: ' + validado.error.mensaje +
              ' Pide solo ids del catálogo.'
          };
          /* La ronda cuenta: una IA que insiste fuera de catálogo
             agota las rondas y la sesión cierra limpia. */
          return paso();
        }

        auditar('propuesta', 'ia', {
          ronda: ronda, tipo: validado.tipo, id: validado.id,
          nombre: validado.nombre, parametros: validado.parametros,
          motivo: typeof respuesta.motivo === 'string' ? respuesta.motivo : null
        });

        if (validado.tipo === 'diagnostico') {
          return ejecutarDiagnosticoPropuesto(validado, ronda);
        }
        return proponerReparacion(validado, respuesta, ronda);
      }

      function ejecutarDiagnosticoPropuesto(validado, ronda) {
        transitar('ejecutar', 'motor', { ronda: ronda, id: validado.id, tipo: 'diagnostico' });
        return correrDiagnostico(validado, 'ia', 'diagnostico')
          .then(function (resultado) {
            if (resultado.detenido || detenerSolicitado) {
              cerrar('detenido_por_usuario', solicitadoPor, { durante: 'ejecutar' });
              return resultadoFinal();
            }
            transitar('verificar', 'motor', { ronda: ronda, id: validado.id });
            historial.push({
              ronda: ronda, tipo: 'diagnostico', id: validado.id,
              parametros: validado.parametros, resultado: resultado
            });
            observacion = {
              descripcion: solicitud.descripcion,
              diagnosticoInicial: observacion.diagnosticoInicial,
              ultimoResultado: { tipo: 'diagnostico', id: validado.id, resultado: resultado },
              ultimoError: resultado.ok ? null : (resultado.error || 'El diagnóstico falló.')
            };
            auditar('verificacion', 'motor', {
              ronda: ronda, id: validado.id, ok: resultado.ok
            });
            return paso();
          });
      }

      function proponerReparacion(validado, respuesta, ronda) {
        var clave = claveIntento(validado.id, validado.parametros);

        if (intentosFallidos[clave]) {
          auditar('reparacion_repetida_bloqueada', 'motor', {
            ronda: ronda, id: validado.id, parametros: validado.parametros,
            razon: 'Este arreglo ya se intentó y falló; no se repite.'
          });
          historial.push({ ronda: ronda, tipo: 'bloqueo', id: validado.id,
                           razon: 'arreglo_ya_fallado' });
          observacion = {
            descripcion: solicitud.descripcion,
            diagnosticoInicial: observacion.diagnosticoInicial,
            ultimoResultado: null,
            ultimoError: 'El arreglo "' + validado.nombre + '" ya se intentó y falló. ' +
              'Propón otra cosa o cierra con sin_solucion.'
          };
          return paso();
        }
        if (intentosRechazados[clave]) {
          auditar('reparacion_repetida_bloqueada', 'motor', {
            ronda: ronda, id: validado.id, parametros: validado.parametros,
            razon: 'El humano ya rechazó este arreglo; no se vuelve a pedir.'
          });
          historial.push({ ronda: ronda, tipo: 'bloqueo', id: validado.id,
                           razon: 'arreglo_rechazado_por_humano' });
          observacion = {
            descripcion: solicitud.descripcion,
            diagnosticoInicial: observacion.diagnosticoInicial,
            ultimoResultado: null,
            ultimoError: 'El humano ya rechazó "' + validado.nombre + '". ' +
              'Propón otra cosa o cierra con sin_solucion.'
          };
          return paso();
        }

        var def = validado.definicion;
        var propuesta = {
          ronda: ronda,
          id: validado.id,
          nombre: validado.nombre,
          descripcion: def.descripcion,
          parametros: validado.parametros,
          riesgo: def.riesgo,
          requiereAdmin: def.requiereAdmin,
          reinicio: def.reinicio,
          puntoRestauracion: def.puntoRestauracion,
          advertencias: (def.advertencias || []).slice(),
          timeoutMs: def.timeoutMs,
          verificacionSugerida: (def.verificacionSugerida || []).slice(),
          motivo: typeof respuesta.motivo === 'string' ? respuesta.motivo : null,
          solicitadoPor: solicitadoPor
        };

        transitar('esperando_aprobacion', 'motor', {
          ronda: ronda, id: validado.id, riesgo: def.riesgo
        });
        auditar('aprobacion_solicitada', 'ia', propuesta);

        if (!aprobador) {
          auditar('aprobacion_imposible', 'motor', {
            ronda: ronda, id: validado.id,
            razon: 'No hay aprobador conectado; ninguna reparación se ejecuta sin aprobación registrada.'
          });
          cerrar('sin_aprobador', 'motor', { ronda: ronda, id: validado.id });
          return Promise.resolve(resultadoFinal());
        }

        var llamadaAprobacion;
        try {
          llamadaAprobacion = aprobador(propuesta);
        } catch (e) {
          llamadaAprobacion = Promise.reject(e);
        }
        return esperar(llamadaAprobacion, timeoutEfectivo(config.timeoutAprobacionMs))
          .then(function (r) {
            if (r.tipo === 'detenido' || detenerSolicitado) {
              cerrar('detenido_por_usuario', solicitadoPor, { durante: 'esperando_aprobacion' });
              return resultadoFinal();
            }
            if (r.tipo === 'timeout') {
              auditar('aprobacion_timeout', 'motor', { ronda: ronda, id: validado.id });
              cerrar(tiempoRestanteMs() <= 0 ? 'limite_tiempo' : 'timeout_aprobacion',
                'motor', { ronda: ronda, id: validado.id });
              return resultadoFinal();
            }
            if (r.tipo === 'error') {
              var msg = r.error && r.error.message ? r.error.message : String(r.error);
              auditar('aprobacion_error', 'motor', { ronda: ronda, id: validado.id, error: msg });
              cerrar('error_aprobacion', 'motor', { ronda: ronda, id: validado.id, error: msg });
              return resultadoFinal();
            }

            var decision = r.valor;
            var aprobado = decision === true ||
              (esObjetoPlano(decision) && decision.aprobado === true);
            var aprobadoPor = esObjetoPlano(decision) &&
              typeof decision.aprobadoPor === 'string'
              ? decision.aprobadoPor.trim() : '';

            if (!aprobado) {
              intentosRechazados[clave] = true;
              auditar('aprobacion_rechazada', aprobadoPor || 'humano', {
                ronda: ronda, id: validado.id, parametros: validado.parametros,
                nota: esObjetoPlano(decision) && typeof decision.nota === 'string'
                  ? decision.nota : null
              });
              historial.push({ ronda: ronda, tipo: 'aprobacion_rechazada', id: validado.id });
              observacion = {
                descripcion: solicitud.descripcion,
                diagnosticoInicial: observacion.diagnosticoInicial,
                ultimoResultado: null,
                ultimoError: 'El humano rechazó "' + validado.nombre + '". ' +
                  'Propón otra cosa o cierra con sin_solucion.'
              };
              return paso();
            }

            if (!aprobadoPor) {
              /* Aprobado sin quién = no aprobado. Regla dura. */
              auditar('aprobacion_sin_registro', 'motor', {
                ronda: ronda, id: validado.id,
                razon: 'La aprobación no trae quién aprobó (aprobadoPor); no se ejecuta nada.'
              });
              cerrar('aprobacion_sin_registro', 'motor', { ronda: ronda, id: validado.id });
              return resultadoFinal();
            }

            var aprobacion = {
              aprobadoPor: aprobadoPor,
              fecha: fechaAhora(),
              nota: typeof decision.nota === 'string' ? decision.nota : null
            };
            auditar('aprobacion_registrada', aprobadoPor, {
              ronda: ronda, id: validado.id, parametros: validado.parametros,
              riesgo: def.riesgo, requiereAdmin: def.requiereAdmin,
              reinicio: def.reinicio,
              puntoRestauracion: def.puntoRestauracion,
              fecha: aprobacion.fecha
            });

            return ejecutarReparacionAprobada(validado, propuesta, aprobacion, ronda, clave);
          });
      }

      function ejecutarReparacionAprobada(validado, propuesta, aprobacion, ronda, clave) {
        var def = validado.definicion;
        transitar('ejecutar', aprobacion.aprobadoPor, {
          ronda: ronda, id: validado.id, tipo: 'reparacion'
        });

        /* Antes: diagnóstico de verificación (evidencia "antes"). */
        var antesPromise = Promise.resolve(null);
        if (def.verificacionSugerida && def.verificacionSugerida[0]) {
          var vAntes = validador.validarPeticion(
            { herramienta: def.verificacionSugerida[0], parametros: {} },
            { plataforma: config.plataforma || undefined });
          if (vAntes.ok) {
            antesPromise = correrDiagnostico(vAntes, 'motor', 'antes');
          }
        }

        return antesPromise.then(function (antes) {
          if (antes && antes.detenido) {
            cerrar('detenido_por_usuario', solicitadoPor, { durante: 'antes' });
            return resultadoFinal();
          }
          auditar('reparacion_inicio', aprobacion.aprobadoPor, {
            ronda: ronda, id: validado.id, nombre: validado.nombre,
            parametros: validado.parametros,
            aprobadoPor: aprobacion.aprobadoPor, fechaAprobacion: aprobacion.fecha,
            antes: antes
          });
          var llamada;
          try {
            llamada = ejecutarReparacion(validado.id, validado.parametros);
          } catch (e) {
            llamada = Promise.reject(e);
          }
          return esperar(llamada, timeoutEfectivo(config.timeoutEjecutorMs))
            .then(function (r) {
              var resultado;
              if (r.tipo === 'detenido') {
                /* Ojo: detener() no cancela un proceso ya lanzado en el
                   ejecutor real; queda auditado como interrumpido. */
                auditar('reparacion_interrumpida', solicitadoPor, {
                  ronda: ronda, id: validado.id,
                  nota: 'Parada pedida con la reparación en curso; el ejecutor real puede seguir hasta terminar.'
                });
                cerrar('detenido_por_usuario', solicitadoPor, { durante: 'ejecutar' });
                return resultadoFinal();
              }
              if (r.tipo === 'timeout') {
                resultado = { ok: false, error: 'La reparación tardó demasiado y se dejó de esperar.' };
                auditar('reparacion_timeout', 'motor', { ronda: ronda, id: validado.id });
              } else if (r.tipo === 'error') {
                var msg = r.error && r.error.message ? r.error.message : String(r.error);
                resultado = { ok: false, error: msg };
              } else {
                var valor = esObjetoPlano(r.valor) ? r.valor : { ok: true, datos: r.valor };
                resultado = {
                  ok: valor.ok !== false,
                  resumen: typeof valor.resumen === 'string' ? valor.resumen : null,
                  datos: valor.datos !== undefined ? valor.datos : null
                };
                if (!resultado.ok && typeof valor.error === 'string') {
                  resultado.error = valor.error;
                }
              }

              reparacionesEjecutadas.push({
                ronda: ronda, id: validado.id, parametros: validado.parametros,
                aprobadoPor: aprobacion.aprobadoPor, ok: resultado.ok
              });
              if (!resultado.ok) intentosFallidos[clave] = true;

              /* Después: mismo diagnóstico (evidencia "después"). */
              transitar('verificar', 'motor', { ronda: ronda, id: validado.id });
              var despuesPromise = Promise.resolve(null);
              if (def.verificacionSugerida && def.verificacionSugerida[0]) {
                var vDespues = validador.validarPeticion(
                  { herramienta: def.verificacionSugerida[0], parametros: {} },
                  { plataforma: config.plataforma || undefined });
                if (vDespues.ok) {
                  despuesPromise = correrDiagnostico(vDespues, 'motor', 'despues');
                }
              }
              return despuesPromise.then(function (despues) {
                auditar('reparacion_resultado', 'ejecutor', {
                  ronda: ronda, id: validado.id, ok: resultado.ok,
                  resumen: resultado.resumen || null,
                  error: resultado.error || null,
                  aprobadoPor: aprobacion.aprobadoPor,
                  antes: antes, despues: despues
                });
                historial.push({
                  ronda: ronda, tipo: 'reparacion', id: validado.id,
                  parametros: validado.parametros,
                  aprobadoPor: aprobacion.aprobadoPor,
                  resultado: resultado, antes: antes, despues: despues
                });
                observacion = {
                  descripcion: solicitud.descripcion,
                  diagnosticoInicial: observacion.diagnosticoInicial,
                  ultimoResultado: {
                    tipo: 'reparacion', id: validado.id,
                    resultado: resultado, antes: antes, despues: despues
                  },
                  ultimoError: resultado.ok ? null
                    : (resultado.error || 'La reparación falló.')
                };
                if (detenerSolicitado) {
                  cerrar('detenido_por_usuario', solicitadoPor, { durante: 'verificar' });
                  return resultadoFinal();
                }
                return paso();
              });
            });
        });
      }

      /* --- arranque: diagnóstico inicial opcional (solo lectura) --- */
      var arranque = Promise.resolve(null);
      if (solicitud.diagnosticoInicial !== undefined) {
        var vInicial = validador.validarPeticion(solicitud.diagnosticoInicial, {
          plataforma: config.plataforma || undefined,
          ahora: reloj.ahora,
          registrarRechazo: function (registro) {
            auditar('peticion_rechazada', solicitadoPor, {
              peticion: registro.peticion, error: registro.error,
              etiqueta: 'diagnostico_inicial'
            });
          }
        });
        if (!vInicial.ok || vInicial.tipo !== 'diagnostico') {
          var razon = !vInicial.ok
            ? vInicial.error.mensaje
            : 'El diagnóstico inicial debe ser un diagnóstico, no una reparación.';
          auditar('diagnostico_inicial_invalido', 'motor', { razon: razon });
          cerrar('solicitud_invalida', 'motor', { razon: razon });
          corriendo = false;
          return Promise.resolve(resultadoFinal());
        }
        /* Corre en estado 'inactivo', antes de la primera ronda. */
        arranque = correrDiagnostico(vInicial, solicitadoPor, 'inicial')
          .then(function (resultado) {
            observacion.diagnosticoInicial = {
              id: vInicial.id, parametros: vInicial.parametros, resultado: resultado
            };
            historial.push({
              ronda: 0, tipo: 'diagnostico_inicial',
              id: vInicial.id, resultado: resultado
            });
          });
      }

      return arranque
        .then(function () { return paso(); })
        .then(function (res) { corriendo = false; return res; })
        .catch(function (e) {
          corriendo = false;
          var msg = e && e.message ? e.message : String(e);
          try {
            auditar('error_interno', 'motor', { error: msg });
            if (estado !== 'cerrado' && estado !== 'detenido') {
              motivoCierre = 'error_interno';
              estado = 'detenido';
            }
          } catch (ignorado) { /* nada más que hacer */ }
          return resultadoFinal();
        });
    }

    /** Parada limpia: interrumpe esperas de IA/aprobación. */
    function detener() {
      if (!detenerSolicitado) {
        detenerSolicitado = true;
        auditar('detencion_solicitada', solicitadoPor || 'humano', { estado: estado });
        resolverDetencion();
      }
    }

    return {
      ejecutarSesion: ejecutarSesion,
      detener: detener,
      obtenerEstado: function () { return estado; },
      obtenerAuditoria: function () { return auditoria.slice(); },
      obtenerConfig: function () {
        var c = {};
        Object.keys(config).forEach(function (k) { c[k] = config[k]; });
        return c;
      }
    };
  }

  return {
    crearBucle: crearBucle,
    ESTADOS: ESTADOS.slice(),
    TRANSICIONES: JSON.parse(JSON.stringify(TRANSICIONES)),
    CONFIG_DEFECTO: Object.assign({}, CONFIG_DEFECTO)
  };
});
