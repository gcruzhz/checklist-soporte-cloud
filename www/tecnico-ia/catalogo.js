'use strict';
/*
 * catalogo.js — Catálogo CERRADO de herramientas del técnico IA.
 *
 * Motor puro: sin dependencias, sin acceso a disco/red/procesos.
 * Solo describe QUÉ se puede pedir. La ejecución real vive fuera
 * (Electron main / plugin nativo) y solo debe aceptar ids de aquí.
 *
 * La IA NUNCA manda comandos: solo ids de este catálogo + parámetros
 * validados por validador.js.
 *
 * CANON RECONCILIADO (integracion/RECONCILIACION.md): mismos ids,
 * parámetros, riesgo/admin/reinicio que ejecutor/catalogo.js.
 * UMD ligero: CommonJS en Node/Electron; en www se carga con <script>
 * antes que validador.js y bucle.js y queda en window.MotorTecnicoIA.
 */
(function (raiz, fabrica) {
  var api = fabrica();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    raiz.MotorTecnicoIA = raiz.MotorTecnicoIA || {};
    raiz.MotorTecnicoIA.catalogo = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {

  var PLATAFORMAS = ['win32', 'linux', 'android'];
  var NIVELES_RIESGO = ['ninguno', 'bajo', 'medio', 'alto'];
  var NIVELES_REINICIO = ['no', 'posible', 'si'];

  /*
   * Servicios que se pueden CONSULTAR (diagnóstico, solo lectura).
   * Nombres internos de Windows; la UI muestra el nombre en español.
   */
  /* Lista fija que consulta servicios_clave en Windows (canon ejecutor). */
  var SERVICIOS_CONSULTABLES = [
    'Spooler', 'wuauserv', 'BITS', 'Dnscache', 'Audiosrv',
    'LanmanWorkstation', 'W32Time', 'CryptSvc', 'WinDefend', 'EventLog',
    'Dhcp', 'Schedule'
  ];

  /*
   * Servicios que se pueden REINICIAR (lista blanca de reparación).
   * Subconjunto deliberadamente corto: nada de seguridad crítica
   * (WinDefend, EventLog quedan fuera a propósito).
   */
  /* Claves en español (canon ejecutor): el nombre real de Windows
   * nunca viene de la IA; lo resuelve el ejecutor en la PC. */
  var SERVICIOS_REINICIABLES = [
    'cola-impresion', 'windows-update', 'bits', 'dns', 'audio',
    'hora', 'dhcp', 'criptografia', 'estacion-trabajo'
  ];

  /*
   * Tipos de parámetro admitidos por el validador:
   *  - entero:            número entero con min/max
   *  - booleano:          true/false estricto
   *  - enum:              uno de `valores`
   *  - texto_saneado:     letras/números/espacio y - _ . ( ) ,  (sin shell)
   *  - impresora:         como texto_saneado, pensado para nombre de impresora
   *  - interfaz_red:      como texto_saneado, más corto
   *  - unidad:            una letra A-Z (se normaliza a mayúscula)
   *  - servicio_consulta: debe estar en SERVICIOS_CONSULTABLES
   *  - servicio_reparable: debe estar en SERVICIOS_REINICIABLES
   */

  var DIAGNOSTICOS = [
    {
      id: "red_ip_gateway_dns",
      tipo: "diagnostico",
      nombre: "Red: IP, puerta de enlace y DNS",
      descripcion: "Adaptadores, IP, puerta de enlace, servidores DNS, DHCP y pruebas de alcance. Solo lectura.",
      plataformas: ["win32", "linux"],
      riesgo: "ninguno",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 45000,
      verificacionSugerida: [],
      advertencias: [],
      parametros: {}
    },
    {
      id: "impresoras_cola_spooler",
      tipo: "diagnostico",
      nombre: "Impresoras, cola y servicio de impresión",
      descripcion: "Impresoras instaladas, predeterminada, trabajos en cola y estado del servicio de impresión (Spooler/CUPS). Solo lectura.",
      plataformas: ["win32", "linux"],
      riesgo: "ninguno",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 45000,
      verificacionSugerida: [],
      advertencias: [],
      parametros: {}
    },
    {
      id: "servicios_clave",
      tipo: "diagnostico",
      nombre: "Servicios clave",
      descripcion: "Estado y tipo de inicio de los servicios clave del sistema (lista fija). Solo lectura.",
      plataformas: ["win32", "linux"],
      riesgo: "ninguno",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 30000,
      verificacionSugerida: [],
      advertencias: [],
      parametros: {}
    },
    {
      id: "disco_espacio_salud",
      tipo: "diagnostico",
      nombre: "Disco: espacio y salud",
      descripcion: "Volúmenes con espacio libre/total y salud de los discos físicos. Solo lectura.",
      plataformas: ["win32", "linux"],
      riesgo: "ninguno",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 45000,
      verificacionSugerida: [],
      advertencias: [],
      parametros: {}
    },
    {
      id: "cpu_ram",
      tipo: "diagnostico",
      nombre: "CPU y memoria RAM",
      descripcion: "Uso de CPU/RAM y procesos que más consumen. Solo lectura.",
      plataformas: ["win32", "linux"],
      riesgo: "ninguno",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 30000,
      verificacionSugerida: [],
      advertencias: [],
      parametros: {}
    },
    {
      id: "programas_arranque",
      tipo: "diagnostico",
      nombre: "Arranque y programas de inicio",
      descripcion: "Último arranque, tiempo encendido, programas de inicio y reinicio pendiente. Solo lectura.",
      plataformas: ["win32", "linux"],
      riesgo: "ninguno",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 45000,
      verificacionSugerida: [],
      advertencias: [],
      parametros: {}
    },
    {
      id: "windows_update",
      tipo: "diagnostico",
      nombre: "Windows Update",
      descripcion: "Servicio, última actualización instalada y reinicio pendiente. Con buscarPendientes=true también busca actualizaciones pendientes (puede tardar minutos). Solo lectura.",
      plataformas: ["win32"],
      riesgo: "ninguno",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 30000,
      verificacionSugerida: [],
      advertencias: [],
      parametros: {
        buscarPendientes: { tipo: "booleano", requerido: false, defecto: false, descripcion: "Buscar actualizaciones pendientes con la API WUA (lento)." }
      }
    },
    {
      id: "defender_estado",
      tipo: "diagnostico",
      nombre: "Microsoft Defender",
      descripcion: "Protección en tiempo real, firmas, último análisis rápido y servicio WinDefend. Solo lectura.",
      plataformas: ["win32"],
      riesgo: "ninguno",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 45000,
      verificacionSugerida: [],
      advertencias: [],
      parametros: {}
    },
    {
      id: "eventos_errores_recientes",
      tipo: "diagnostico",
      nombre: "Errores recientes del registro de eventos",
      descripcion: "Errores y advertencias recientes del registro del sistema y de aplicaciones. Solo lectura.",
      plataformas: ["win32", "linux"],
      riesgo: "ninguno",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 60000,
      verificacionSugerida: [],
      advertencias: [],
      parametros: {
        horas: { tipo: "entero", requerido: false, min: 1, max: 720, defecto: 24, descripcion: "Horas hacia atrás a revisar (1 a 720)." },
        limite: { tipo: "entero", requerido: false, min: 1, max: 100, defecto: 30, descripcion: "Máximo de eventos a devolver (1 a 100)." }
      }
    },
    {
      id: "dispositivos_problema",
      tipo: "diagnostico",
      nombre: "Dispositivos con problema",
      descripcion: "Dispositivos presentes con estado distinto de OK o código de problema. Solo lectura.",
      plataformas: ["win32", "linux"],
      riesgo: "ninguno",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 60000,
      verificacionSugerida: [],
      advertencias: [],
      parametros: {}
    },
    {
      id: "pantallas_azules_recientes",
      tipo: "diagnostico",
      nombre: "Pantallas azules recientes",
      descripcion: "Eventos BugCheck (1001) y Kernel-Power 41 recientes, y minidumps existentes (solo nombres/fechas, no se leen). Solo lectura.",
      plataformas: ["win32"],
      riesgo: "ninguno",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 60000,
      verificacionSugerida: [],
      advertencias: [],
      parametros: {
        dias: { tipo: "entero", requerido: false, min: 1, max: 365, defecto: 30, descripcion: "Días hacia atrás a revisar (1 a 365)." },
        limite: { tipo: "entero", requerido: false, min: 1, max: 100, defecto: 20, descripcion: "Máximo de eventos a devolver (1 a 100)." }
      }
    },
    {
      id: "bateria",
      tipo: "diagnostico",
      nombre: "Batería",
      descripcion: "Presencia, carga, estado y salud de la batería si el equipo tiene una. Solo lectura.",
      plataformas: ["win32", "linux"],
      riesgo: "ninguno",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 45000,
      verificacionSugerida: [],
      advertencias: [],
      parametros: {}
    },
    {
      id: "bitlocker_estado",
      tipo: "diagnostico",
      nombre: "BitLocker (solo lectura)",
      descripcion: "Estado de cifrado del volumen por tres vías de solo lectura. Nunca devuelve claves de recuperación ni afirma apagado si no se pudo verificar.",
      plataformas: ["win32"],
      riesgo: "ninguno",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 15000,
      verificacionSugerida: [],
      advertencias: [],
      parametros: {
        unidad: { tipo: "unidad", requerido: false, defecto: null, descripcion: "Unidad a revisar, formato C: (opcional; por defecto la del sistema)." }
      }
    }
  ];

  /*
   * Reparaciones (lista blanca). `verificarCon` = diagnóstico que el
   * bucle corre ANTES y DESPUÉS para dejar evidencia antes/después.
   */
  var REPARACIONES = [
    {
      id: "vaciar_cache_dns",
      tipo: "reparacion",
      nombre: "Vaciar la caché DNS",
      descripcion: "Limpia la caché de resolución DNS para forzar consultas nuevas. No corta la conexión.",
      plataformas: ["win32", "linux"],
      riesgo: "bajo",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 60000,
      verificacionSugerida: ["red_ip_gateway_dns"],
      advertencias: [],
      parametros: {}
    },
    {
      id: "renovar_ip",
      tipo: "reparacion",
      nombre: "Renovar la dirección IP",
      descripcion: "Libera y renueva la IP por DHCP. La red se corta unos segundos.",
      plataformas: ["win32"],
      riesgo: "medio",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 180000,
      verificacionSugerida: ["red_ip_gateway_dns"],
      advertencias: ["La conexión de red se interrumpe unos segundos; una sesión remota puede caerse."],
      parametros: {}
    },
    {
      id: "limpiar_cola_impresion_reiniciar_spooler",
      tipo: "reparacion",
      nombre: "Limpiar cola de impresión y reiniciar el servicio",
      descripcion: "Detiene la cola de impresión, borra los trabajos atorados y vuelve a iniciar el servicio (Spooler).",
      plataformas: ["win32"],
      riesgo: "medio",
      requiereAdmin: true,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 180000,
      verificacionSugerida: ["impresoras_cola_spooler"],
      advertencias: ["Se cancelan todos los trabajos de impresión pendientes."],
      parametros: {}
    },
    {
      id: "reiniciar_servicio",
      tipo: "reparacion",
      nombre: "Reiniciar un servicio permitido",
      descripcion: "Reinicia uno de los servicios de la lista blanca (parámetro servicio, clave en español).",
      plataformas: ["win32"],
      riesgo: "medio",
      requiereAdmin: true,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 180000,
      verificacionSugerida: ["servicios_clave"],
      advertencias: ["El servicio y sus dependientes se interrumpen unos segundos."],
      parametros: {
        servicio: { tipo: "servicio_reparable", requerido: true, descripcion: "Clave de la lista blanca: cola-impresion, windows-update, bits, dns, audio, hora, dhcp, criptografia, estacion-trabajo." }
      }
    },
    {
      id: "sfc_scannow",
      tipo: "reparacion",
      nombre: "Reparar archivos del sistema (SFC)",
      descripcion: "Comprueba y repara archivos protegidos de Windows (SFC).",
      plataformas: ["win32"],
      riesgo: "alto",
      requiereAdmin: true,
      reinicio: "posible",
      puntoRestauracion: true,
      timeoutMs: 3600000,
      verificacionSugerida: ["eventos_errores_recientes"],
      advertencias: ["Puede tardar de 15 a 60 minutos. No apagues el equipo durante el análisis."],
      parametros: {}
    },
    {
      id: "dism_restorehealth",
      tipo: "reparacion",
      nombre: "Reparar la imagen de Windows (DISM)",
      descripcion: "Repara la imagen de Windows (DISM RestoreHealth).",
      plataformas: ["win32"],
      riesgo: "alto",
      requiereAdmin: true,
      reinicio: "posible",
      puntoRestauracion: true,
      timeoutMs: 5400000,
      verificacionSugerida: ["windows_update", "eventos_errores_recientes"],
      advertencias: ["Puede tardar de 20 a 90 minutos y puede necesitar Windows Update/internet para descargar archivos de reparación."],
      parametros: {}
    },
    {
      id: "chkdsk_escaneo",
      tipo: "reparacion",
      nombre: "Escanear el disco (sin reparar)",
      descripcion: "Escanea el volumen en busca de errores sin corregirlos ni programar reparación.",
      plataformas: ["win32"],
      riesgo: "bajo",
      requiereAdmin: true,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 3600000,
      verificacionSugerida: ["disco_espacio_salud"],
      advertencias: ["Solo escaneo: no corrige errores ni programa reparación al reiniciar."],
      parametros: {
        unidad: { tipo: "unidad", requerido: false, defecto: null, descripcion: "Unidad a escanear, formato C: (opcional; por defecto la del sistema)." }
      }
    },
    {
      id: "limpieza_temporales",
      tipo: "reparacion",
      nombre: "Limpiar archivos temporales (rutas seguras)",
      descripcion: "Borra temporales antiguos solo de rutas seguras conocidas (temporales del usuario). Nunca Descargas ni documentos.",
      plataformas: ["win32", "linux"],
      riesgo: "bajo",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 600000,
      verificacionSugerida: ["disco_espacio_salud"],
      advertencias: ["Los archivos en uso se saltan. Con antiguedadDias=0 puede interferir con instaladores en curso."],
      parametros: {
        antiguedadDias: { tipo: "entero", requerido: false, min: 0, max: 90, defecto: 7, descripcion: "Borrar solo archivos con al menos esta antigüedad en días (0 a 90)." }
      }
    },
    {
      id: "analisis_rapido_defender",
      tipo: "reparacion",
      nombre: "Análisis rápido de Microsoft Defender",
      descripcion: "Ejecuta un análisis rápido de Microsoft Defender.",
      plataformas: ["win32"],
      riesgo: "bajo",
      requiereAdmin: true,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 3600000,
      verificacionSugerida: ["defender_estado"],
      advertencias: ["Puede tardar varios minutos y consumir CPU/disco mientras analiza."],
      parametros: {}
    },
    {
      id: "pagina_prueba_impresora",
      tipo: "reparacion",
      nombre: "Imprimir página de prueba",
      descripcion: "Envía la página de prueba a la impresora indicada (parámetro impresora, nombre validado).",
      plataformas: ["win32", "linux"],
      riesgo: "bajo",
      requiereAdmin: false,
      reinicio: "no",
      puntoRestauracion: false,
      timeoutMs: 120000,
      verificacionSugerida: ["impresoras_cola_spooler"],
      advertencias: [],
      parametros: {
        impresora: { tipo: "impresora", requerido: true, maxLongitud: 80, descripcion: "Nombre exacto de la impresora instalada." }
      }
    }
  ];

  function indexar(lista) {
    var mapa = {};
    lista.forEach(function (item) { mapa[item.id] = item; });
    return mapa;
  }

  var DIAGNOSTICOS_POR_ID = indexar(DIAGNOSTICOS);
  var REPARACIONES_POR_ID = indexar(REPARACIONES);

  function copiaProfunda(valor) {
    return JSON.parse(JSON.stringify(valor));
  }

  return {
    PLATAFORMAS: PLATAFORMAS.slice(),
    NIVELES_RIESGO: NIVELES_RIESGO.slice(),
    NIVELES_REINICIO: NIVELES_REINICIO.slice(),
    SERVICIOS_CONSULTABLES: SERVICIOS_CONSULTABLES.slice(),
    SERVICIOS_REINICIABLES: SERVICIOS_REINICIABLES.slice(),

    /** Copias profundas: quien consume no puede mutar el catálogo. */
    listarDiagnosticos: function () { return copiaProfunda(DIAGNOSTICOS); },
    listarReparaciones: function () { return copiaProfunda(REPARACIONES); },

    obtenerDiagnostico: function (id) {
      var d = DIAGNOSTICOS_POR_ID[id];
      return d ? copiaProfunda(d) : null;
    },
    obtenerReparacion: function (id) {
      var r = REPARACIONES_POR_ID[id];
      return r ? copiaProfunda(r) : null;
    },
    esDiagnostico: function (id) {
      return Object.prototype.hasOwnProperty.call(DIAGNOSTICOS_POR_ID, id);
    },
    esReparacion: function (id) {
      return Object.prototype.hasOwnProperty.call(REPARACIONES_POR_ID, id);
    },

    /**
     * Resumen compacto para dárselo a la IA como contexto: solo ids,
     * nombres y parámetros. Sin comandos, sin rutas, sin internos.
     */
    resumenParaIA: function () {
      function resumir(item, tipo) {
        var params = {};
        Object.keys(item.parametros).forEach(function (nombre) {
          var p = item.parametros[nombre];
          params[nombre] = {
            tipo: p.tipo,
            requerido: !!p.requerido
          };
          if (p.valores) params[nombre].valores = p.valores.slice();
          if (p.tipo === 'servicio_consulta') params[nombre].valores = SERVICIOS_CONSULTABLES.slice();
          if (p.tipo === 'servicio_reparable') params[nombre].valores = SERVICIOS_REINICIABLES.slice();
          if (Object.prototype.hasOwnProperty.call(p, 'defecto')) params[nombre].defecto = p.defecto;
          if (typeof p.min === 'number') params[nombre].min = p.min;
          if (typeof p.max === 'number') params[nombre].max = p.max;
        });
        var r = {
          tipo: tipo,
          id: item.id,
          nombre: item.nombre,
          descripcion: item.descripcion,
          plataformas: item.plataformas.slice(),
          parametros: params
        };
        r.riesgo = item.riesgo;
        r.requiereAdmin = item.requiereAdmin;
        r.reinicio = item.reinicio;
        r.puntoRestauracion = item.puntoRestauracion;
        r.timeoutMs = item.timeoutMs;
        r.verificacionSugerida = item.verificacionSugerida.slice();
        r.advertencias = item.advertencias.slice();
        return r;
      }
      return {
        diagnosticos: DIAGNOSTICOS.map(function (d) { return resumir(d, 'diagnostico'); }),
        reparaciones: REPARACIONES.map(function (r) { return resumir(r, 'reparacion'); })
      };
    }
  };
});
