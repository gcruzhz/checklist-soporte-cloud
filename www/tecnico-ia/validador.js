'use strict';
/*
 * validador.js — Validador estricto de peticiones de la IA.
 *
 * Acepta SOLO estas formas:
 *   { herramienta: '<id de diagnóstico>', parametros: { ... } }
 *   { accion:      '<id de reparación>',  parametros: { ... } }
 *   { tipo: 'diagnostico'|'reparacion', id: '<id>', parametros: { ... } }
 *
 * Todo lo demás se rechaza con error estructurado en español y, si se
 * pasa `registrarRechazo`, queda registrado (auditoría de intentos).
 * Nunca se "arregla" una petición sospechosa: se rechaza entera.
 *
 * Sin dependencias. UMD ligero (Node/CommonJS o www con <script>,
 * cargando antes catalogo.js).
 */
(function (raiz, fabrica) {
  var catalogo;
  if (typeof module === 'object' && module.exports) {
    catalogo = require('./catalogo.js');
    module.exports = fabrica(catalogo);
  } else {
    catalogo = raiz.MotorTecnicoIA && raiz.MotorTecnicoIA.catalogo;
    raiz.MotorTecnicoIA = raiz.MotorTecnicoIA || {};
    raiz.MotorTecnicoIA.validador = fabrica(catalogo);
  }
})(typeof self !== 'undefined' ? self : this, function (catalogo) {

  if (!catalogo) {
    throw new Error('validador.js necesita catalogo.js cargado antes.');
  }

  /* Caracteres/patrones que jamás aparecen en una petición legítima. */
  var PATRONES_INYECCION = [
    { patron: /;/,            motivo: 'punto y coma' },
    { patron: /&&/,           motivo: 'operador &&' },
    { patron: /\|\|/,         motivo: 'operador ||' },
    { patron: /\|/,           motivo: 'tubería |' },
    { patron: /\$/,           motivo: 'signo $ (expansión de variables)' },
    { patron: /`/,            motivo: 'comillas invertidas' },
    { patron: />/,            motivo: 'redirección >' },
    { patron: /</,            motivo: 'redirección <' },
    { patron: /[\r\n\0]/,     motivo: 'salto de línea o carácter nulo' },
    { patron: /\.\.[\\/]/,    motivo: 'salto de carpeta (..)' },
    { patron: /^[a-zA-Z]:[\\/]/, motivo: 'ruta absoluta de Windows' },
    { patron: /^\//,          motivo: 'ruta absoluta' },
    { patron: /\\/,           motivo: 'barra invertida (ruta)' },
    { patron: /\$\(/,         motivo: 'sustitución de comando $()' },
    { patron: /%[A-Za-z_]+%/, motivo: 'variable de entorno %...%' }
  ];

  /* Texto saneado: letras (con acentos/ñ), números, espacio y - _ . ( ) , */
  var RE_TEXTO_SANEADO = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9][A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 _.\-(),]*$/;
  var RE_UNIDAD = /^[A-Za-z]:?$/;  /* canon: 'C:' (se acepta 'C' y se normaliza) */
  var RE_ID = /^[a-z][a-z0-9_]*$/;

  var CLAVES_PERMITIDAS = ['herramienta', 'accion', 'tipo', 'id', 'parametros', 'motivo'];

  function esObjetoPlano(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function detectarInyeccion(texto) {
    for (var i = 0; i < PATRONES_INYECCION.length; i++) {
      if (PATRONES_INYECCION[i].patron.test(texto)) {
        return PATRONES_INYECCION[i].motivo;
      }
    }
    return null;
  }

  function error(codigo, mensaje, campo) {
    var e = { codigo: codigo, mensaje: mensaje };
    if (campo) e.campo = campo;
    return { ok: false, error: e };
  }

  /*
   * Valida un parámetro contra su definición.
   * Devuelve { ok:true, valor } (valor ya normalizado) o { ok:false, error }.
   */
  function validarParametro(nombre, definicion, valor) {
    var campo = 'parametros.' + nombre;

    if (typeof valor === 'string') {
      var inyeccion = detectarInyeccion(valor);
      if (inyeccion) {
        return error('inyeccion',
          'Parámetro "' + nombre + '" rechazado: contiene ' + inyeccion + '. Solo se aceptan valores simples del catálogo.',
          campo);
      }
    }

    switch (definicion.tipo) {
      case 'entero':
        if (typeof valor !== 'number' || !Number.isInteger(valor)) {
          return error('tipo_invalido',
            'Parámetro "' + nombre + '" debe ser un número entero.', campo);
        }
        if (typeof definicion.min === 'number' && valor < definicion.min) {
          return error('fuera_de_rango',
            'Parámetro "' + nombre + '" debe ser al menos ' + definicion.min + '.', campo);
        }
        if (typeof definicion.max === 'number' && valor > definicion.max) {
          return error('fuera_de_rango',
            'Parámetro "' + nombre + '" debe ser como máximo ' + definicion.max + '.', campo);
        }
        return { ok: true, valor: valor };

      case 'booleano':
        if (typeof valor !== 'boolean') {
          return error('tipo_invalido',
            'Parámetro "' + nombre + '" debe ser verdadero o falso (true/false).', campo);
        }
        return { ok: true, valor: valor };

      case 'enum':
        if (typeof valor !== 'string' || definicion.valores.indexOf(valor) === -1) {
          return error('valor_no_permitido',
            'Parámetro "' + nombre + '" solo admite: ' + definicion.valores.join(', ') + '.', campo);
        }
        return { ok: true, valor: valor };

      case 'unidad':
        if (typeof valor !== 'string' || !RE_UNIDAD.test(valor)) {
          return error('valor_no_permitido',
            'Parámetro "' + nombre + '" debe ser una unidad como C: (una letra y dos puntos), sin rutas.', campo);
        }
        return { ok: true, valor: valor.charAt(0).toUpperCase() + ':' };

      case 'servicio_consulta':
        if (typeof valor !== 'string' || catalogo.SERVICIOS_CONSULTABLES.indexOf(valor) === -1) {
          return error('valor_no_permitido',
            'Servicio "' + String(valor) + '" no está en la lista de servicios consultables.', campo);
        }
        return { ok: true, valor: valor };

      case 'servicio_reparable':
        if (typeof valor !== 'string' || catalogo.SERVICIOS_REINICIABLES.indexOf(valor) === -1) {
          return error('valor_no_permitido',
            'Servicio "' + String(valor) + '" no está en la lista blanca de servicios reiniciables.', campo);
        }
        return { ok: true, valor: valor };

      case 'impresora':
      case 'interfaz_red':
      case 'texto_saneado': {
        var max = definicion.maxLongitud || 80;
        if (typeof valor !== 'string' || valor.trim().length === 0) {
          return error('tipo_invalido',
            'Parámetro "' + nombre + '" debe ser texto no vacío.', campo);
        }
        if (valor.length > max) {
          return error('fuera_de_rango',
            'Parámetro "' + nombre + '" supera los ' + max + ' caracteres.', campo);
        }
        if (!RE_TEXTO_SANEADO.test(valor)) {
          return error('valor_no_permitido',
            'Parámetro "' + nombre + '" contiene caracteres no permitidos. Solo letras, números, espacios y - _ . ( ) ,',
            campo);
        }
        return { ok: true, valor: valor.trim() };
      }

      default:
        return error('definicion_invalida',
          'Tipo de parámetro desconocido en el catálogo: ' + definicion.tipo, campo);
    }
  }

  /**
   * validarPeticion(peticion, opciones?)
   * opciones.registrarRechazo(registro) — se llama en cada rechazo con
   *   { fecha, peticion, error } para auditoría. Nunca debe lanzar;
   *   si lanza, el rechazo se devuelve igual.
   * opciones.plataforma — si se pasa ('win32'|'linux'|'android'), se
   *   rechaza lo que no aplique a esa plataforma.
   * opciones.ahora — función que devuelve ms (reloj inyectable).
   *
   * Éxito: { ok:true, tipo, id, nombre, parametros (normalizados, con
   *          defectos aplicados), definicion }
   * Fallo: { ok:false, error:{ codigo, mensaje, campo? } }
   */
  function validarPeticion(peticion, opciones) {
    opciones = opciones || {};
    var resultado = validarInterno(peticion, opciones);
    if (!resultado.ok && typeof opciones.registrarRechazo === 'function') {
      try {
        var ahora = typeof opciones.ahora === 'function' ? opciones.ahora() : Date.now();
        opciones.registrarRechazo({
          fecha: new Date(ahora).toISOString(),
          peticion: peticion,
          error: resultado.error
        });
      } catch (e) { /* el registro nunca debe tumbar la validación */ }
    }
    return resultado;
  }

  function validarInterno(peticion, opciones) {
    if (!esObjetoPlano(peticion)) {
      return error('peticion_invalida',
        'La petición debe ser un objeto { herramienta|accion, parametros }.');
    }

    var claves = Object.keys(peticion);
    for (var i = 0; i < claves.length; i++) {
      if (CLAVES_PERMITIDAS.indexOf(claves[i]) === -1) {
        return error('campo_no_permitido',
          'Campo no permitido en la petición: "' + claves[i] + '". La IA solo puede pedir ids del catálogo.',
          claves[i]);
      }
    }

    /* Resolver tipo + id desde cualquiera de las formas aceptadas. */
    var tipo = null;
    var id = null;
    if (peticion.herramienta !== undefined && peticion.accion !== undefined) {
      return error('peticion_invalida',
        'La petición trae "herramienta" y "accion" a la vez; manda solo una.');
    }
    if (peticion.herramienta !== undefined) {
      tipo = 'diagnostico'; id = peticion.herramienta;
    } else if (peticion.accion !== undefined) {
      tipo = 'reparacion'; id = peticion.accion;
    } else if (peticion.tipo !== undefined || peticion.id !== undefined) {
      if (peticion.tipo !== 'diagnostico' && peticion.tipo !== 'reparacion') {
        return error('peticion_invalida',
          'El campo "tipo" debe ser "diagnostico" o "reparacion".', 'tipo');
      }
      tipo = peticion.tipo; id = peticion.id;
    } else {
      return error('peticion_invalida',
        'Falta el id: manda { herramienta: "<id>" } o { accion: "<id>" } del catálogo.');
    }

    if (typeof id !== 'string' || id.length === 0) {
      return error('id_invalido', 'El id debe ser texto con un id del catálogo.', 'id');
    }
    var inyeccionId = detectarInyeccion(id);
    if (inyeccionId || !RE_ID.test(id)) {
      return error('inyeccion',
        'Id rechazado: "' + id + '" no es un id del catálogo' +
        (inyeccionId ? ' (contiene ' + inyeccionId + ')' : '') +
        '. No se aceptan comandos libres.', 'id');
    }

    var definicion = tipo === 'diagnostico'
      ? catalogo.obtenerDiagnostico(id)
      : catalogo.obtenerReparacion(id);

    if (!definicion) {
      /* ¿Existe pero del otro tipo? Mensaje más útil, mismo rechazo. */
      var otroTipo = tipo === 'diagnostico' ? 'reparacion' : 'diagnostico';
      var existeOtro = tipo === 'diagnostico'
        ? catalogo.esReparacion(id) : catalogo.esDiagnostico(id);
      return error('fuera_de_catalogo',
        existeOtro
          ? '"' + id + '" existe pero es de tipo ' + otroTipo + ', no ' + tipo + '.'
          : '"' + id + '" no está en el catálogo cerrado. Solo se pueden pedir ids del catálogo.',
        'id');
    }

    if (opciones.plataforma) {
      if (catalogo.PLATAFORMAS.indexOf(opciones.plataforma) === -1) {
        return error('plataforma_invalida',
          'Plataforma desconocida: "' + opciones.plataforma + '".', 'plataforma');
      }
      if (definicion.plataformas.indexOf(opciones.plataforma) === -1) {
        return error('plataforma_no_aplica',
          '"' + definicion.nombre + '" no aplica en ' + opciones.plataforma +
          ' (aplica en: ' + definicion.plataformas.join(', ') + ').', 'id');
      }
    }

    if (peticion.motivo !== undefined) {
      if (typeof peticion.motivo !== 'string' || peticion.motivo.length > 500) {
        return error('tipo_invalido',
          'El campo "motivo" debe ser texto de hasta 500 caracteres.', 'motivo');
      }
      /* El motivo es texto libre para humanos: NO se ejecuta jamás.
         Aun así se le aplica el filtro de inyección por higiene de logs. */
      var inyeccionMotivo = detectarInyeccion(peticion.motivo);
      if (inyeccionMotivo) {
        return error('inyeccion',
          'El campo "motivo" contiene ' + inyeccionMotivo + ' y fue rechazado.', 'motivo');
      }
    }

    var parametros = peticion.parametros === undefined ? {} : peticion.parametros;
    if (!esObjetoPlano(parametros)) {
      return error('peticion_invalida',
        'El campo "parametros" debe ser un objeto.', 'parametros');
    }

    var definidos = definicion.parametros || {};
    var recibidos = Object.keys(parametros);
    for (var j = 0; j < recibidos.length; j++) {
      if (!Object.prototype.hasOwnProperty.call(definidos, recibidos[j])) {
        return error('parametro_no_permitido',
          'Parámetro no permitido para "' + id + '": "' + recibidos[j] + '".',
          'parametros.' + recibidos[j]);
      }
    }

    var normalizados = {};
    var nombres = Object.keys(definidos);
    for (var k = 0; k < nombres.length; k++) {
      var nombre = nombres[k];
      var def = definidos[nombre];
      var presente = Object.prototype.hasOwnProperty.call(parametros, nombre) &&
                     parametros[nombre] !== undefined && parametros[nombre] !== null;
      if (!presente) {
        if (def.requerido) {
          return error('parametro_requerido',
            'Falta el parámetro obligatorio "' + nombre + '" para "' + id + '".',
            'parametros.' + nombre);
        }
        if (Object.prototype.hasOwnProperty.call(def, 'defecto')) {
          normalizados[nombre] = def.defecto;
        }
        continue;
      }
      var v = validarParametro(nombre, def, parametros[nombre]);
      if (!v.ok) return v;
      normalizados[nombre] = v.valor;
    }

    return {
      ok: true,
      tipo: tipo,
      id: id,
      nombre: definicion.nombre,
      parametros: normalizados,
      definicion: definicion
    };
  }

  /**
   * Registro de rechazos en memoria (con tope) listo para conectar a
   * la auditoría persistente. Devuelve { registrar, listar, total }.
   */
  function crearRegistroRechazos(opciones) {
    opciones = opciones || {};
    var limite = typeof opciones.limite === 'number' && opciones.limite > 0
      ? opciones.limite : 500;
    var registros = [];
    var total = 0;
    return {
      registrar: function (registro) {
        total += 1;
        registros.push(registro);
        if (registros.length > limite) registros.splice(0, registros.length - limite);
      },
      listar: function () { return registros.slice(); },
      total: function () { return total; }
    };
  }

  return {
    validarPeticion: validarPeticion,
    validarParametro: validarParametro,
    detectarInyeccion: detectarInyeccion,
    crearRegistroRechazos: crearRegistroRechazos
  };
});
