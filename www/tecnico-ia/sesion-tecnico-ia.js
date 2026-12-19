'use strict';
/*
 * sesion-tecnico-ia.js — Máquina de estados y orquestación de una
 * sesión Técnico IA (2.5.35). Sin dependencias: todo se inyecta.
 *
 * Modelo (mapa/MAPA-INTEGRACION.md §3): UN documento Firestore
 * sesionesTecnicoIA por propuesta de arreglo. La PC crea la sesión,
 * diagnostica con el bucle del motor (IA vía askAI + parser estricto,
 * diagnósticos/reparación vía IPC de escritorio), escribe la
 * propuesta y espera la aprobación del celular; solo con aprobación
 * registrada reclama la ejecución (transacción) y ejecuta UNA vez.
 *
 * Estados: creada → diagnosticando → esperandoAprobacion →
 * aprobada → ejecutando → terminada, con salidas rechazada,
 * sinArreglo, error, errorEjecucion, cancelada, expirada.
 * Terminales no se reabren: reintentar = sesión nueva.
 *
 * UMD ligero: Node (tests, deps por require del llamador) o www con
 * <script> (window.TecnicoIA.sesion; el pegamento de www inyecta
 * window.Cloud, window.Desktop, askAI y MotorTecnicoIA).
 */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrica();
  } else {
    raiz.TecnicoIA = raiz.TecnicoIA || {};
    raiz.TecnicoIA.sesion = fabrica();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  var EXPIRACION_MS = 15 * 60 * 1000; // mapa §3.3; reglas acotan <31 min

  var ESTADOS = ['creada', 'diagnosticando', 'esperandoAprobacion',
    'aprobada', 'rechazada', 'ejecutando', 'terminada',
    'errorEjecucion', 'sinArreglo', 'error', 'cancelada', 'expirada'];
  var TERMINALES = ['terminada', 'errorEjecucion', 'rechazada',
    'sinArreglo', 'error', 'cancelada', 'expirada'];
  /* Espejo de las transiciones que permiten firestore.rules. */
  var TRANSICIONES = {
    creada: ['diagnosticando', 'cancelada', 'expirada'],
    diagnosticando: ['diagnosticando', 'esperandoAprobacion',
      'sinArreglo', 'error', 'cancelada', 'expirada'],
    esperandoAprobacion: ['aprobada', 'rechazada', 'cancelada', 'expirada'],
    aprobada: ['ejecutando', 'cancelada', 'expirada'],
    ejecutando: ['terminada', 'errorEjecucion'],
    rechazada: [], terminada: [], errorEjecucion: [],
    sinArreglo: [], error: [], cancelada: [], expirada: []
  };
  var ETIQUETAS_ESTADO = {
    creada: 'Creada', diagnosticando: 'Diagnosticando',
    esperandoAprobacion: '⏳ Esperando aprobación',
    aprobada: 'Aprobada', rechazada: 'Rechazada',
    ejecutando: 'Ejecutando', terminada: 'Terminada ✓',
    errorEjecucion: 'Error al ejecutar', sinArreglo: 'Sin arreglo seguro',
    error: 'Error', cancelada: 'Cancelada', expirada: 'Vencida'
  };
  var ETIQUETAS_RIESGO = {
    ninguno: 'Sin riesgo (solo lectura)', bajo: 'Riesgo bajo',
    medio: 'Riesgo medio', alto: 'Riesgo alto'
  };

  function puedeTransitar(de, a) {
    return (TRANSICIONES[de] || []).indexOf(a) !== -1;
  }
  function esTerminal(estado) { return TERMINALES.indexOf(estado) !== -1; }

  /* expiraEn/creadoEn pueden venir como ms, Date o Timestamp de
   * Firestore ({seconds,nanoseconds} o con toMillis()). */
  function aMs(valor) {
    if (valor == null) return null;
    if (typeof valor === 'number') return valor;
    if (valor instanceof Date) return valor.getTime();
    if (typeof valor.toMillis === 'function') return valor.toMillis();
    if (typeof valor.seconds === 'number') return valor.seconds * 1000;
    var n = Date.parse(valor);
    return isNaN(n) ? null : n;
  }
  function tiempoRestanteMs(sesion, ahoraMs) {
    var exp = sesion ? aMs(sesion.expiraEn) : null;
    if (exp === null) return null;
    return exp - (ahoraMs == null ? Date.now() : ahoraMs);
  }

  /* Red de seguridad en cliente (las reglas y la query ya filtran):
   * analista solo lo suyo, admin todo. */
  function esSesionVisiblePara(sesion, uid, esAdmin) {
    if (!sesion) return false;
    if (esAdmin) return true;
    return !!uid && sesion.creadoPor === uid;
  }

  /* Agrupa para la vista: esperando / en curso / terminadas,
   * recientes primero dentro de cada grupo. */
  function agruparSesiones(sesiones) {
    var grupos = { esperando: [], enCurso: [], terminadas: [] };
    (sesiones || []).slice()
      .sort(function (a, b) { return (aMs(b.creadoEn) || 0) - (aMs(a.creadoEn) || 0); })
      .forEach(function (s) {
        if (s.estado === 'esperandoAprobacion') grupos.esperando.push(s);
        else if (esTerminal(s.estado)) grupos.terminadas.push(s);
        else grupos.enCurso.push(s);
      });
    return grupos;
  }

  function truncar(texto, max) {
    texto = String(texto == null ? '' : texto);
    return texto.length <= max ? texto : texto.slice(0, max) + '…';
  }

  /* Resultado del ejecutor (desktop) → texto corto para IA/UI/Firestore.
   * Nunca se sube la salida cruda completa: resumen acotado. */
  function textoResultadoEjecutor(r) {
    if (!r || typeof r !== 'object') return 'Sin resultado.';
    if (r.ok === false) {
      var msg = (r.error && r.error.mensaje) || r.error || 'Falló sin detalle.';
      return truncar(String(msg), 500);
    }
    var base = r.salidaResumen || r.resumen || '';
    if (!base && r.datos) {
      try { base = JSON.stringify(r.datos); } catch (e) { base = ''; }
    }
    if (r.disponible === false) {
      base = 'No disponible en este equipo. ' + base;
    }
    return truncar(base || 'Listo.', 800);
  }

  /* Propuesta del bucle → campo `propuesta` del documento (inmutable
   * desde que se escribe; el celular aprueba ESTO, con su riesgo). */
  function propuestaDocDesde(propuesta, nonce, ahoraMs) {
    return {
      accionId: propuesta.id,
      parametros: propuesta.parametros || {},
      etiqueta: propuesta.nombre || propuesta.id,
      descripcion: propuesta.descripcion || '',
      motivoIA: truncar(propuesta.motivo || '', 500),
      riesgo: propuesta.riesgo || 'bajo',
      requiereAdmin: !!propuesta.requiereAdmin,
      reinicio: propuesta.reinicio || 'no',
      puntoRestauracion: !!propuesta.puntoRestauracion,
      advertencias: (propuesta.advertencias || []).slice(0, 5),
      verificacionSugerida: (propuesta.verificacionSugerida || []).slice(0, 3),
      timeoutMs: propuesta.timeoutMs || null,
      nonce: nonce,
      propuestaEn: ahoraMs
    };
  }

  function generarNonce() {
    var c = typeof crypto !== 'undefined' ? crypto : null;
    if (c && c.getRandomValues) {
      var a = new Uint8Array(16);
      c.getRandomValues(a);
      return Array.prototype.map.call(a, function (b) {
        return ('0' + b.toString(16)).slice(-2);
      }).join('');
    }
    return 'n' + Date.now().toString(36) +
      Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
  }

  /*
   * crearSesionPC(deps)
   * deps.cloud:   funciones Cloud.*TecnicoIA (ver cloud/firebase-tecnico-ia.js)
   * deps.desktop: window.Desktop con tecnicoDiagnosticar/tecnicoReparar
   * deps.askAI:   askAI(prompt) existente de www
   * deps.motor:   { catalogo, validador, bucle } (MotorTecnicoIA)
   * deps.prompt:  ia/prompt-ia.js (TecnicoIA.prompt)
   * deps.alCambiar(info): { fase, sesionId, mensaje, propuesta? } para la UI
   * deps.ahora, deps.generarNonce, deps.proveedorIA: inyectables (tests)
   *
   * Devuelve { ejecutar({problema, creadoPorNombre, equipo}), cancelar() }.
   * ejecutar resuelve { sesionId, estadoFinal, motivoCierre, auditoria,
   * historial, reparacionesEjecutadas } y nunca ejecuta sin aprobación.
   */
  function crearSesionPC(deps) {
    deps = deps || {};
    var cloud = deps.cloud, desktop = deps.desktop;
    if (!cloud || typeof cloud.crearSesionTecnicoIA !== 'function') {
      throw new Error('crearSesionPC necesita las funciones Cloud.*TecnicoIA.');
    }
    if (!desktop || typeof desktop.tecnicoDiagnosticar !== 'function' ||
        typeof desktop.tecnicoReparar !== 'function') {
      var e = new Error('El Técnico IA solo diagnostica y repara desde la app de escritorio actualizada. En el celular solo se aprueba.');
      e.codigo = 'SIN_ESCRITORIO';
      throw e;
    }
    if (typeof deps.askAI !== 'function' || !deps.motor || !deps.prompt) {
      throw new Error('crearSesionPC necesita askAI, motor y prompt inyectados.');
    }
    var ahora = typeof deps.ahora === 'function' ? deps.ahora : Date.now;
    var nonceFn = typeof deps.generarNonce === 'function' ? deps.generarNonce : generarNonce;
    var alCambiar = typeof deps.alCambiar === 'function' ? deps.alCambiar : function () {};
    var plataforma = desktop.platform === 'linux' ? 'linux' : 'win32';

    var sesionId = null, expiraEnMs = null, fase = 'creada';
    var lecturas = [], rechazos = [], propuestaEscrita = null;
    var bucle = null, cancelarEspera = null, canceladaPorUsuario = false;
    var nombre = '';

    function avisar(faseNueva, mensaje, extra) {
      fase = faseNueva;
      alCambiar(Object.assign(
        { fase: faseNueva, sesionId: sesionId, mensaje: mensaje }, extra || {}));
    }
    function evento(tipo, detalle) {
      if (!sesionId || typeof cloud.registrarEventoTecnicoIA !== 'function') {
        return Promise.resolve();
      }
      return Promise.resolve(
        cloud.registrarEventoTecnicoIA(sesionId, tipo, truncar(detalle || '', 1000), nombre)
      ).catch(function () { /* auditoría best-effort, no tumba la sesión */ });
    }
    function diagnosticoDoc(resumen) {
      return {
        resumen: truncar(resumen || '', 1000),
        lecturas: lecturas.slice(0, 20),
        proveedorIA: deps.proveedorIA || '',
        rechazosIA: rechazos.length
      };
    }

    function esperarAprobacion(nonce) {
      return new Promise(function (resolve) {
        var resuelto = false, unsub = null, temporizador = null;
        function terminar(decision) {
          if (resuelto) return;
          resuelto = true;
          if (temporizador) clearTimeout(temporizador);
          if (unsub) { try { unsub(); } catch (e) {} }
          cancelarEspera = null;
          resolve(decision);
        }
        cancelarEspera = function () {
          terminar({ aprobado: false, aprobadoPor: '', nota: 'cancelada' });
        };
        var restante = Math.max(expiraEnMs - ahora(), 0);
        temporizador = setTimeout(function () {
          /* Venció sin aprobación: marcar expirada (las reglas exigen
           * vencimiento real) y resolver como no aprobado. */
          Promise.resolve(cloud.actualizarSesionTecnicoIA(sesionId, {
            estado: 'expirada',
            cierre: { motivo: 'expirada', porUid: '', en: ahora() }
          })).catch(function () {}).then(function () {
            evento('expirada', 'Sin aprobación en 15 minutos.');
            avisar('expirada', 'La sesión venció sin aprobación: no se hizo ningún cambio.');
            terminar({ aprobado: false, aprobadoPor: '', nota: 'expirada' });
          });
        }, restante + 250);
        unsub = cloud.subscribeSesionTecnicoIA(sesionId, function (doc) {
          if (!doc) return;
          if (doc.estado === 'aprobada' || doc.estado === 'rechazada') {
            var ap = doc.aprobacion || {};
            if (ap.nonce !== nonce) {
              terminar({ aprobado: false, aprobadoPor: '',
                nota: 'La aprobación no corresponde a esta propuesta (nonce distinto).' });
              return;
            }
            avisar(doc.estado, doc.estado === 'aprobada'
              ? 'Aprobado por ' + (ap.porNombre || 'el celular') + '. Ejecutando…'
              : 'Rechazado por ' + (ap.porNombre || 'el celular') + '. No se hizo ningún cambio.');
            terminar({
              aprobado: doc.estado === 'aprobada',
              aprobadoPor: ap.porNombre || ap.porUid || '',
              nota: ap.nota || ''
            });
          } else if (doc.estado === 'cancelada' || doc.estado === 'expirada') {
            terminar({ aprobado: false, aprobadoPor: '', nota: doc.estado });
          }
        });
      });
    }

    function aprobador(propuesta) {
      if (propuestaEscrita) {
        return Promise.resolve({ aprobado: false, aprobadoPor: '',
          nota: 'Una sola propuesta por sesión; crea una sesión nueva para otro arreglo.' });
      }
      if (ahora() >= expiraEnMs) {
        return Promise.resolve({ aprobado: false, aprobadoPor: '', nota: 'expirada' });
      }
      var nonce = nonceFn();
      propuestaEscrita = propuestaDocDesde(propuesta, nonce, ahora());
      avisar('esperandoAprobacion',
        'Propuesta enviada. Apruébala o recházala en tu celular (Técnico IA). ' +
        'Si no respondes en 15 minutos, la sesión vence y no se hace ningún cambio.',
        { propuesta: propuestaEscrita });
      return Promise.resolve(cloud.actualizarSesionTecnicoIA(sesionId, {
        estado: 'esperandoAprobacion',
        diagnostico: diagnosticoDoc(propuesta.motivo || propuesta.nombre),
        propuesta: propuestaEscrita
      })).then(function () {
        return evento('propuesta', propuestaEscrita.etiqueta +
          ' (riesgo ' + propuestaEscrita.riesgo + ')');
      }).then(function () {
        return esperarAprobacion(nonce);
      });
    }

    var ejecutor = {
      diagnosticar: function (id, parametros) {
        return Promise.resolve(desktop.tecnicoDiagnosticar(id, parametros || {}))
          .then(function (r) {
            var texto = textoResultadoEjecutor(r);
            lecturas.push({ id: id, ok: !r || r.ok !== false, texto: truncar(texto, 300) });
            avisar(fase, 'Revisando: ' + id + ' — ' + truncar(texto, 160));
            return { ok: !r || r.ok !== false, resumen: texto,
                     datos: r && r.datos ? r.datos : null,
                     error: r && r.ok === false ? texto : undefined };
          });
      },
      ejecutar: function (id, parametros) {
        /* Reclamo transaccional aprobada→ejecutando con el nonce:
         * si otra ventana/PC ya reclamó, aquí no se ejecuta nada. */
        var nonce = propuestaEscrita ? propuestaEscrita.nonce : '';
        var inicioEn = ahora();
        return Promise.resolve(cloud.reclamarEjecucionTecnicoIA(sesionId, nonce))
          .then(function (reclamada) {
            if (!reclamada) {
              return { ok: false, error: 'No se pudo reclamar la ejecución (¿ya se ejecutó, venció o se canceló?). No se hizo ningún cambio.' };
            }
            avisar('ejecutando', 'Ejecutando el arreglo aprobado… Puede pedir permiso de administrador en esta PC.');
            return evento('ejecutando', propuestaEscrita.etiqueta)
              .then(function () {
                return desktop.tecnicoReparar(id, parametros || {});
              })
              .then(function (r) {
                var texto = textoResultadoEjecutor(r);
                var ok = !!r && r.ok !== false;
                var estadoFinal = ok ? 'terminada' : 'errorEjecucion';
                return Promise.resolve(cloud.actualizarSesionTecnicoIA(sesionId, {
                  estado: estadoFinal,
                  ejecucion: {
                    nonce: nonce, inicioEn: inicioEn, finEn: ahora(), ok: ok,
                    mensaje: truncar(texto, 1000), detalle: '',
                    error: ok ? '' : truncar(texto, 500)
                  }
                })).catch(function () { /* el resultado igual se muestra en la PC */ })
                  .then(function () { return evento(estadoFinal, texto); })
                  .then(function () {
                    avisar(estadoFinal, ok
                      ? 'Listo ✓ ' + texto
                      : 'No se pudo hacer el arreglo: ' + texto);
                    return { ok: ok, resumen: texto,
                             datos: r && r.datos ? r.datos : null,
                             error: ok ? undefined : texto };
                  });
              });
          });
      }
    };

    function ejecutar(entrada) {
      entrada = entrada || {};
      var problema = truncar(String(entrada.problema || '').trim(), 1000);
      if (!problema) return Promise.reject(new Error('Describe el problema primero.'));
      nombre = String(entrada.creadoPorNombre || '');
      expiraEnMs = ahora() + (deps.expiracionMs || EXPIRACION_MS); // inyectable en tests
      var equipo = Object.assign({}, entrada.equipo || {});
      var machineIdP = typeof desktop.getMachineId === 'function'
        ? Promise.resolve(desktop.getMachineId()).catch(function () { return ''; })
        : Promise.resolve('');
      return machineIdP.then(function (machineId) {
        if (machineId) equipo.machineId = String(machineId);
        equipo.plataforma = plataforma;
        return cloud.crearSesionTecnicoIA({
          creadoPorNombre: nombre,
          grupoId: entrada.grupoId || nonceFn().slice(0, 32),
          problema: problema,
          equipo: equipo,
          // Ticket Invgate vinculado (2.5.36): snapshot inmutable o
          // null; el saneador de Cloud lo acota antes de guardar.
          invgate: entrada.invgate || null,
          expiraEnMs: expiraEnMs
        });
      }).then(function (id) {
        sesionId = id;
        avisar('creada', 'Sesión creada. Diagnosticando esta PC…');
        return evento('creada', problema);
      }).then(function () {
        return cloud.actualizarSesionTecnicoIA(sesionId, {
          estado: 'diagnosticando', diagnostico: diagnosticoDoc('Diagnosticando…')
        });
      }).then(function () {
        avisar('diagnosticando', 'Diagnosticando esta PC con la IA…');
        var iaBase = deps.prompt.crearIa({
          askAI: deps.askAI,
          plataforma: plataforma,
          registrarRechazo: function (registro) {
            rechazos.push(registro);
            avisar(fase, 'La IA pidió algo fuera de la lista segura y se rechazó. Sigue diagnosticando…');
          }
        });
        var ia = function (contexto) {
          if (!propuestaEscrita && ahora() >= expiraEnMs) {
            return Promise.resolve({ tipo: 'sin_solucion',
              motivo: 'La sesión venció (15 minutos) antes de proponer un arreglo.' });
          }
          /* Tras ejecutar/rechazar, la IA solo puede verificar y cerrar:
           * una propuesta por sesión (documento inmutable). */
          return iaBase(contexto).then(function (respuesta) {
            if (propuestaEscrita && respuesta && respuesta.accion) {
              return { tipo: 'sin_solucion',
                motivo: 'Ya hubo una propuesta en esta sesión; para otro arreglo crea una sesión nueva.' };
            }
            return respuesta;
          });
        };
        bucle = deps.motor.bucle.crearBucle({
          ia: ia,
          ejecutor: ejecutor,
          aprobador: aprobador,
          config: {
            maxRondas: 8,
            /* Diagnóstico+aprobación ≤15 min (expiración) + reparación
             * larga (DISM hasta 90 min) + verificación. */
            tiempoMaximoMs: 135 * 60 * 1000,
            timeoutIaMs: 120 * 1000,       // Ollama 90 s + respaldo nube
            timeoutAprobacionMs: 16 * 60 * 1000, // manda expiraEn (15 min)
            timeoutEjecutorMs: null,       // SFC/DISM no se abandonan
            plataforma: plataforma
          }
        });
        return bucle.ejecutarSesion({
          descripcion: problema,
          solicitadoPor: nombre || 'analista'
        });
      }).then(function (resultado) {
        return cerrarSiQuedoAbierta(resultado).then(function () {
          return Object.assign({ sesionId: sesionId }, resultado);
        });
      });
    }

    /* Si el bucle terminó sin propuesta (o detenido esperando), el
     * documento no debe quedar colgado en un estado no terminal. */
    function cerrarSiQuedoAbierta(resultado) {
      if (esTerminal(fase) || fase === 'aprobada' || fase === 'ejecutando') {
        return Promise.resolve();
      }
      var motivo = resultado && resultado.motivoCierre;
      var estadoFinal, detalle;
      if (canceladaPorUsuario || motivo === 'detenido_por_usuario') {
        estadoFinal = 'cancelada'; detalle = 'Cancelada desde la PC.';
      } else if (motivo === 'error_ia' || motivo === 'timeout_ia' ||
                 motivo === 'error_interno' || motivo === 'error_aprobacion') {
        estadoFinal = fase === 'esperandoAprobacion' ? 'cancelada' : 'error';
        detalle = 'Cerrada por error (' + motivo + ').';
      } else if (fase === 'esperandoAprobacion') {
        estadoFinal = ahora() >= expiraEnMs ? 'expirada' : 'cancelada';
        detalle = 'Cerrada sin aprobación (' + motivo + ').';
      } else {
        estadoFinal = 'sinArreglo';
        detalle = 'La IA no propuso un arreglo seguro (' + motivo + ').';
      }
      if (!puedeTransitar(fase, estadoFinal)) return Promise.resolve();
      var patch = { estado: estadoFinal };
      if (estadoFinal === 'cancelada' || estadoFinal === 'expirada') {
        patch.cierre = { motivo: estadoFinal, porUid: '', en: ahora() };
      } else {
        patch.diagnostico = diagnosticoDoc(detalle);
      }
      avisar(estadoFinal, detalle);
      return Promise.resolve(cloud.actualizarSesionTecnicoIA(sesionId, patch))
        .catch(function () {})
        .then(function () { return evento(estadoFinal, detalle); });
    }

    function cancelar() {
      canceladaPorUsuario = true;
      if (cancelarEspera) cancelarEspera();
      if (bucle) bucle.detener();
    }

    return {
      ejecutar: ejecutar,
      cancelar: cancelar,
      obtenerSesionId: function () { return sesionId; },
      obtenerFase: function () { return fase; }
    };
  }

  return {
    EXPIRACION_MS: EXPIRACION_MS,
    ESTADOS: ESTADOS.slice(),
    TERMINALES: TERMINALES.slice(),
    TRANSICIONES: JSON.parse(JSON.stringify(TRANSICIONES)),
    ETIQUETAS_ESTADO: ETIQUETAS_ESTADO,
    ETIQUETAS_RIESGO: ETIQUETAS_RIESGO,
    puedeTransitar: puedeTransitar,
    esTerminal: esTerminal,
    aMs: aMs,
    tiempoRestanteMs: tiempoRestanteMs,
    esSesionVisiblePara: esSesionVisiblePara,
    agruparSesiones: agruparSesiones,
    textoResultadoEjecutor: textoResultadoEjecutor,
    propuestaDocDesde: propuestaDocDesde,
    crearSesionPC: crearSesionPC
  };
});
