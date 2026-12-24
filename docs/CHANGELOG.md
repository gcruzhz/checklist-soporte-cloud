# Changelog — Checklist de Soporte (nube)

Resumen por versión, 2.0.0 → 2.5.15. Fuentes: el historial registrado
del proyecto (memoria 2026-11-12 a 2026-11-17) y las series de tests
(`tests/test20*.js`). Las versiones 2.0.1–2.0.4 no tienen registro y
no se documentan con supuestos.

## 2.5.49 — 2026-12-24

- **Excel de la mochila como tabla con formato estético.** Pedido de Gerardo («Puedes darle una formato como tabla al excel que se vea estetico»): el reporte de «🎒 Mochila de proyecto» ahora sale como tabla en los colores del logo — título combinado «🎒 Mochila de proyecto: <proyecto>» sobre verde azulado oscuro (#0C4A42) con texto blanco grande, franja naranja (#F59E0B) con la fecha, encabezado CANTIDAD | UMB | DESCRIPCION en verde azulado (#0F766E) con texto blanco en negrita centrado, bordes en toda la tabla, filas alternadas blanco/verde muy suave (#E6F4F1), cantidad en negrita y UMB centradas (columnas de 14), descripción ancha (100) con ajuste de texto y alto de fila según el largo para leerse completa, pie combinado con el avance («4 de 6 en la mochila · faltan 2») sobre amarillo suave, sin cuadrícula, encabezado congelado (filas 1–3) e impresión ajustada al ancho de la hoja en vertical con títulos repetidos. Los datos no cambian: mismas 3 columnas, mismos materiales y mismo nombre de archivo; el texto de WhatsApp queda intacto y los demás Excel de la app no cambian.
- Verificación: tests node `tests/test20299.js`: **1667 true / 0 false** (serie 299: estilos/colores/bordes/sombreado/ajuste de texto en el .xlsx, título combinado y encabezado, filas alternadas, anchos 14/14/100, congelado e impresión, datos y WhatsApp intactos releídos, demás Excel sin cambio). Vista previa renderizada con LibreOffice desde el .xlsx real generado. Humo de escritorio `scripts/smoke-299-mochila-excel.js`: **VEREDICTO OK**. Versión 2.5.49 (versionCode 103). Bundle sin cambio md5 `529aad898d1a86b5180220da1d2f4a7c`; `www/index.html` md5 `37709ffb3744495cc305aebe8a0c8e6e` idéntico en cloud y escritorio. Sin probar aún: abrir el Excel en su teléfono/PC e instalar sobre la 2.5.48 conservando datos.

## 2.5.48 — 2026-12-24

- **Módulo nuevo «🎒 Mochila de proyecto».** Pedido de Gerardo: varias mochilas, una por proyecto (nombre/proyecto + fecha), en Inicio con su interruptor de visibilidad para analistas como los demás módulos (quedan 12). Cada mochila nueva nace precargada con los 6 materiales base de limpieza que dictó (sopladora WolfBox serie X004SLKZET, limpiador desengrasante dieléctrico COMPUKLIN, espuma antiestática SABO, Compucare STEREN, 2 trapos azules 20 × 20 cm y cepillo dental azul; descripciones literales), editables por mochila sin afectar a las demás ni a la base. Cada material: CANTIDAD (número), UMB (texto, por defecto PIEZA) y DESCRIPCION (texto largo); editar, agregar y borrar materiales, editar nombre/fecha de la mochila y borrar la mochila. Check «ya está en la mochila» por material con avance visible («4 de 6 en la mochila») en detalle y lista.
- **Sincronización como Inventarios:** colección Firestore `mochilas` (un documento por mochila con sus materiales), caché local, pendientes sin conexión con botón «🔄 Sincronizar» y conteo, visibilidad dueño/admin. Sin compartir con otros usuarios (no se pidió). Reglas publicadas por CLI (segundo deploy «already up to date»): leer/crear/actualizar/borrar solo dueño o admin, dueño inmutable.
- **Reportes:** Excel con columnas exactas CANTIDAD | UMB | DESCRIPCION y una fila por material, nombre de archivo desde el nombre de la mochila (`mochila-<proyecto>.xlsx`), compartible/descargable como el de Inventarios; texto listo para WhatsApp (título con nombre y fecha + «cantidad UMB — descripción» por material, ✅ en lo que ya va en la mochila y avance al final) por compartir nativo en teléfono y WhatsApp web en escritorio, más botón «📋 Copiar texto».
- Verificación: tests node `tests/test20298.js`: **1663 true / 0 false** (serie 298: versión/módulo 12, precarga literal de los 6, mochilas independientes, agregar/borrar/editar, check y avance, Excel 3 columnas releído del .xlsx, texto WhatsApp exacto, sync pendiente→sube y fusión sin duplicado, otro usuario no edita/marca/borra, reglas, borrar mochila). Humo de escritorio `scripts/smoke-298-mochila.js`: **VEREDICTO OK** (Electron real con xvfb). Versión 2.5.48 (versionCode 102). Bundle reconstruido md5 `529aad898d1a86b5180220da1d2f4a7c`; `www/index.html` md5 `1651259588eacb9f1c874546952c0417` idéntico en cloud y escritorio. Sin probar aún: crear su mochila en su teléfono, mandar el reporte por WhatsApp real, abrir el Excel e instalar sobre la 2.5.47 conservando datos.

## 2.5.47 — 2026-12-22

- **Arreglo: crear desde Excel ya no duplica el inventario.** Reportado por Gerardo desde su teléfono real («Cuando le doy en abrir se crea otro inventario cuando en realidad solo creo uno»). Causa: el flujo de la 2.5.46 no tenía ninguna guardia de idempotencia — un doble disparo del evento `change` del selector de archivo en el WebView de Android (o una segunda invocación del handler) corría la creación dos veces, cada una con su propio id; la fusión local/nube por id estaba bien, eran dos inventarios distintos. Arreglo: vuelo único para todo el flujo (parseo, diálogo de nombre e importación), botón «📥 Crear inventario desde Excel» deshabilitado mientras corre, clics repetidos ignorados, y la misma selección repetida justo al terminar (eco del selector) se ignora con aviso; cancelar o fallar y reintentar el mismo archivo sigue permitido, y otro archivo enseguida sí crea su inventario. La misma causa podía duplicar equipos al subir Excel dentro de un inventario abierto (las filas con origen/serie real ya deduplicaban, las de serie de relleno sin origen no): ese flujo también quedó con vuelo único y botón deshabilitado. Los inventarios duplicados ya creados no se borran solos: se eliminan desde la app.
- Verificación: tests node `tests/test20297.js`: **1652 true / 0 false** (serie 297: doble disparo concurrente = 1 inventario y 1 importación con botón deshabilitado, eco de la misma selección ignorado, otro archivo enseguida sí crea, cancelar y reintentar el mismo archivo funciona, subir adentro con doble disparo = una importación, eco local/nube reconciliado por id). Humo de escritorio `scripts/smoke-297-idempotencia-excel.js`: **VEREDICTO OK** (Electron real con xvfb, prompt real, doble disparo concurrente y eco). Versión 2.5.47 (versionCode 101). Bundle sin cambio md5 `c3f077603f44af47e8cb7bd9eef54474`; `www/index.html` md5 `6df1fbe4c974aa5fa674147b6de292ed` idéntico en cloud, escritorio y assets Android. Sin probar aún: crear desde Excel en su teléfono sin que se duplique e instalar sobre la 2.5.46 conservando datos.

## 2.5.46 — 2026-12-21

- **Crear inventario directo desde Excel.** Pedido de Gerardo («Crea la opción de subir excel para crear inventario»): botón «📥 Crear inventario desde Excel» en la lista «Mis inventarios». En un paso: eliges el archivo .xlsx (o .csv), se parsea y valida **antes** de crear nada, se confirma el nombre (por defecto el nombre del archivo sin extensión, editable en el diálogo; si escribiste nombre/área/fecha en «Nuevo inventario», esos mandan, y si no la fecha es la de hoy y el área la del formulario), se crea el inventario y se importan **todas las pestañas** con el parser, la deduplicación y el origen conservado de siempre (`origenExcel`/`excelHojas`, para que el reporte reproduzca el archivo), y queda abierto listo para verificar o compartir con el resumen («X equipo(s) de N pestañas», desglose por pestaña y pestañas saltadas por nombre) en la lista y en el detalle. Si cancelas la elección del archivo o el nombre, si el archivo no es .xlsx/.csv válido o si no trae equipos reconocibles (p. ej. solo portada/instrucciones), **no se crea ningún inventario vacío huérfano** y se avisa el motivo. El flujo anterior (crear vacío y subir Excel adentro), compartir, sincronizar, etiquetas y reporte quedan intactos.
- Verificación: tests node `tests/test20296.js`: **1645 true / 0 false** (serie 296: botón en «Mis inventarios» y nombre desde archivo, cancelar archivo/nombre sin huérfano, inválido/extensión/sin equipos sin huérfano con saltadas nombradas, creado multi-pestaña con nombre del archivo/fecha de hoy/área del formulario/origen y abierto con resumen exacto, nombre editable y formulario mandan, flujo anterior intacto con deduplicación al resubir). Humo de escritorio `scripts/smoke-296-crear-excel.js`: **VEREDICTO OK**. Versión 2.5.46 (versionCode 100). Bundle sin cambio md5 `c3f077603f44af47e8cb7bd9eef54474`; `www/index.html` md5 `03c188b473f330d669d9875f3dbd3489` idéntico en cloud y escritorio. Sin probar aún: crear su inventario desde su Excel real en su teléfono e instalar sobre la 2.5.45 conservando datos.

## 2.5.45 — 2026-12-21

- **Compartir un inventario con otros usuarios.** Pedido de Gerardo («Necesito que los otros usuarios vean el inventario que subí con opción a que no lo puedan ver también»): interruptor por inventario «👥 Compartir con otros usuarios» en el detalle, apagado por defecto en inventarios existentes y nuevos. Encendido, los demás usuarios con cuenta ven ese inventario en su lista (distintivo «👥 Compartido» y nombre del dueño), abren sus equipos y marcan/verifican en vivo (serie, foto, observaciones, estado; cada marca guarda quién y cuándo) y pueden agregar equipos; no pueden cambiar el interruptor, editar el área/sucursal ni borrar el inventario o sus equipos (solo dueño/admin, también en reglas). Apagado, desaparece de la lista y del detalle de los demás (la fusión con la caché local ya no lo conserva). Suscripción del analista en dos consultas fusionadas sin duplicados (propios + `compartido == true`; no emite hasta tener ambas). Al sincronizar el dueño (automático o botón «🔄 Sincronizar»), a los compartidos les aparecen los equipos nuevos por validar en vivo sin reabrir la app: conteos/avance en la lista y equipos nuevos dentro del inventario, incluido lo agregado offline en cuanto el dueño sincroniza.
- **Reglas de Firestore publicadas** (deploy por CLI, segundo deploy «already up to date»): lectura del inventario si dueño/admin o `compartido == true`; items legibles/marcables/agregables si el padre es propio, del admin o compartido; el usuario compartido solo puede actualizar `resumen`/`updatedAt`/`excelHojas` del inventario (no el interruptor ni el dueño); borrado de inventario/equipos solo dueño/admin; el registro público del QR también se refresca desde un inventario compartido. Verificación en emulador intentada sin éxito por la red del sandbox (REST/SDK colgados contra el emulador local); las reglas compilaron y se publicaron en producción.
- Verificación: tests node `tests/test20295.js`: **1633 true / 0 false** (serie 295: versión/UI/reglas, apagado por defecto, dueño enciende, segundo usuario simulado ve/marca/agrega sin poder apagar/editar área/borrar, equipo nuevo en vivo en detalle+lista tras sincronizar el dueño, offline aparece tras sincronizar, apagado desaparece y reencendido sin duplicados). Humo de escritorio `scripts/smoke-295-compartir.js`: **VEREDICTO OK**. Versión 2.5.45 (versionCode 99). Bundle reconstruido md5 `c3f077603f44af47e8cb7bd9eef54474`; `www/index.html` md5 `a6ae60bd1fa135600f884f7610e95fab` idéntico en cloud y escritorio. Sin probar aún: compartir su inventario real con otro usuario y marcar entre dos teléfonos, apagar la visibilidad en real e instalar sobre la 2.5.44 conservando datos.

## 2.5.44 — 2026-12-20

- **Botón manual «🔄 Sincronizar» en Inventarios.** Pedido de Gerardo («Puedes agregar un botón para sincronizar cada que agregue un equipo»): botón visible en el detalle del inventario abierto y en la lista de inventarios. La sincronización automática no cambia (cada cambio sube al momento si hay conexión); al tocar el botón se reintentan **todos** los equipos e inventarios pendientes (`invReintentarPendientes` ahora devuelve conteos), se refrescan las suscripciones/vista y se avisa con números: cuántos equipos/inventarios se sincronizaron y si todo quedó al día, o cuántos siguen pendientes y por qué (sin conexión, sin sesión o la nube no aceptó todos los cambios). Nada de éxito silencioso si algo no subió. Si hay pendientes, ambos botones muestran el conteo («🔄 Sincronizar (3 pendientes)»); sin pendientes, botón normal. No se agregó reintento automático al volver el internet: el alcance fue solo el botón.
- Verificación: tests node `tests/test20294.js`: **1620 true / 0 false** (serie 294: versión/UI en detalle y lista, automática intacta al agregar, conteo en ambos botones, manual sincroniza equipos+inventario y reporta, sin conexión y sin sesión reportan el motivo sin éxito falso, fallo parcial 1 sincronizado/1 pendiente, clic del botón y todo al día). Humo de escritorio `scripts/smoke-294-sincronizar.js`: **VEREDICTO OK** (Electron real con xvfb: arranque 2.5.44, botones, conteo «(2 pendientes)», clic sincroniza y reporta, offline reporta el pendiente). Versión 2.5.44 (versionCode 98). Bundle sin cambio md5 `d21ec1a7f37bd370cba5d55a89f39ef0`; `www/index.html` md5 `658a6f3f2904fddeba710b4fab07acd1` idéntico en cloud, escritorio y assets Android. Sin probar aún: sincronizar desde su teléfono tras agregar un equipo e instalar sobre la 2.5.43 conservando datos.

## 2.5.43 — 2026-12-20

- **Reporte Excel de Inventarios igual al archivo subido.** Al importar se conserva la fila original completa de cada equipo (pestaña de origen, encabezados y todas las columnas con sus valores, incluidas RAM, ALMACENAMIENTO, PROCESADOR, S O, CARGADOR y FUNCIONA, que el modelo de la app no tiene) y la estructura de pestañas/encabezados en el inventario. El reporte final reproduce las mismas pestañas y columnas en el mismo orden con los valores originales (series con ceros a la izquierda intactas) y agrega al final de cada pestaña **ESTADO** (verificado/diferencia/no encontrado/pendiente, con quién/cuándo y la serie capturada si hay diferencia) y **FOTO** con la foto de la serie incrustada en su fila (alto de fila ajustado; sin foto, celda vacía). Los equipos agregados a mano van a la pestaña de su tipo (Computadora/Laptop→EQUIPOS, impresora/mouse/teclado/escáner/mochila→PERIFERICOS, radio→RADIOS, cable→CABLES, adaptador→ADAPTADORES, nobreak→NOBREAKS) con las columnas de esa pestaña llenadas desde los campos de la app, o a una pestaña propia si el tipo no encaja. Sin Excel de origen (inventario a mano o importado antes de esta versión): una pestaña por tipo de equipo y equipos sin tipo en «Sin tipo». El escritor XLSX ahora es multipestaña con imágenes (`xl/media` + `xl/drawings`), anchos de columna, encabezado en negrita y congelado, nombres de pestaña válidos (31 caracteres, sin caracteres inválidos ni duplicados); sin dependencias nuevas.
- **Cada fila del archivo se conserva.** La deduplicación al importar ya no es por serie (el archivo de Gerardo trae series repetidas y de relleno tipo S/N en filas distintas): solo se salta la misma fila de la misma pestaña al resubir el archivo, o una serie real ya presente sin origen (agregada a mano o de una importación anterior). La columna ADAPTADOR se reconoce como nombre del equipo y una fila con datos pero sin equipo/serie reconocibles ya no se pierde.
- **Imprimir etiqueta directo a la Zebra desde la app de computadora.** Cada equipo trae, solo en escritorio, «🖨️ Imprimir en Zebra»: mismo contenido que la etiqueta Word (REVISADO, fecha/hora, GERARDO, Procedencia, equipo/serie/tipo y QR, compartido por `invEtiquetaContenido`), render de 56 × 25 mm e impresión por el driver del sistema buscando la Zebra GC420t por nombre entre las impresoras instaladas (página 56 × 25 mm, márgenes cero, escala 100 %, blanco y negro, 203 dpi). Si la Zebra no aparece, no imprime en otra: avisa claro y ofrece el diálogo normal de impresión. La garantía del QR aplica igual (registro público creado/refrescado antes de imprimir). La generación Word de 1 o todas queda intacta.
- Verificación: ida y vuelta con el Excel real de Gerardo (`INVENTARIO_VAGON_2026_2_kxju.xlsx`): 6 pestañas en orden (EQUIPOS 12, PERIFERICOS 23, CABLES 10, ADAPTADORES 17, NOBREAKS 13, RADIOS 19; 94 equipos —la fila 18 de ADAPTADORES venía numerada pero en blanco y no es un equipo—), encabezados idénticos + ESTADO/FOTO, 731 celdas comparadas con **0 diferencias**; LibreOffice abrió el reporte y las 6 fotos sintéticas de prueba se ven, una en cada pestaña. Tests node `tests/test20293.js`: **1611 true / 0 false** (serie 293: versión, importación conserva origen, reporte pestañas/columnas/ESTADO/FOTO/manuales, foto incrustada y releída, sin origen por tipo con nombres válidos, Zebra simulada con garantía QR/diálogo/cancelación/error, helpers de escritorio, filas conservadas y resubir sin duplicar). Humo de escritorio `scripts/smoke-293-reporte-zebra.js`: **VEREDICTO OK** (IPC real sin Zebra en el sandbox responde `zebra-no-encontrada` sin imprimir). Versión 2.5.43 (versionCode 97). Bundle sin cambio md5 `d21ec1a7f37bd370cba5d55a89f39ef0`; `www/index.html` md5 `559e84e3d85ac9134913b6117e5a1ea0` idéntico en cloud y escritorio. Sin probar aún: imprimir directo en la Zebra GC420t real desde su computadora, su reporte ya verificado/fotografiado en uso diario e instalar sobre la 2.5.42 conservando datos.

## 2.5.42 — 2026-12-20

- **Etiquetas de Inventarios: tamaño y márgenes del Word de Gerardo.** Pidió que las etiquetas se impriman como su `ETIQUETAS ZEBRA56x25mm.docx`, confirmando «Solo el tamaño y márgenes de ese Word, el contenido como está». La página ya era 3175 × 1417 twips (56 × 25 mm); los márgenes de página pasan de 57 twips a los lados y 28 arriba/abajo a **50 a los lados y 30 arriba/abajo**, exactos como ese Word. La tabla se ajusta al ancho útil (3075 twips: texto 2075 + QR 1000). Contenido intacto: REVISADO, fecha/hora, GERARDO, procedencia, equipo/serie/tipo y QR; imprimir 1 o todas igual, sin logo ni hoja carta.
- Verificación: Word de ejemplo de 2 etiquetas convertido con LibreOffice a 2 páginas de 56,0 × 25,0 mm, `pgMar top=30 right=50 bottom=30 left=50`, nada cortado en el render a 203 dpi y ambos QR decodifican a su URL (zxing-cpp). Tests node `tests/test20292.js`: **1596 true / 0 false** (serie 292: formato 3175×1417 con márgenes 30/30/50/50 en 1 y todas, versión). Humo de escritorio `scripts/smoke-292-margenes-etiquetas.js`: **VEREDICTO OK**. Versión 2.5.42 (versionCode 96). Bundle sin cambio md5 `d21ec1a7f37bd370cba5d55a89f39ef0`; `www/index.html` md5 `28e0b5794a67a4ab365d2e9cb768ed77` idéntico en cloud, escritorio y assets Android. Sin probar aún: imprimir en la Zebra GC420t real de Gerardo e instalar sobre la 2.5.41 conservando datos.

## 2.5.41 — 2026-12-20

- **Etiquetas de Inventarios: sigue el rollo, imprimir 1 o todas.** Alcance confirmado por Gerardo («Sigue el rollo, solo imprimir 1 o todas»): no hay formato hoja Carta/A4 ni cuadrícula; se revirtió el selector y las constantes de hoja del intento anterior. Cada equipo trae botón «🏷️ Etiqueta» para generar el Word con **solo esa etiqueta** (1 página de 56 × 25 mm, nombre `etiqueta-<serie>.docx`), y «🏷️ Etiquetas Word» conserva los selectores solo verificados/todos para generar **todas**, una por página. El contenido no cambia (REVISADO, fecha/hora, nombre de quien revisó, procedencia, equipo/serie/tipo y QR) y la garantía de la 2.5.39 también aplica a la individual: token y registro público se crean/refrescan antes de entregar el Word.
- **Validación para Zebra GC420t (térmica de rollo, 203 dpi / 8 puntos por mm).** Página exacta 56 × 25 mm (3175 × 1417 twips), márgenes de página de 1,0 mm a los lados y 0,5 mm arriba/abajo, texto explícitamente negro (`000000`) y QR/PNG de 1 bit blanco/negro. El QR ya no va a 18 mm con módulos partidos: se dibuja a **3 puntos de impresora por módulo** incluyendo la zona tranquila; para la URL actual (QR versión 5, 37 módulos) son 45 × 3 = **135 puntos = 16,89 mm**, con PNG de 135 × 135 px. LibreOffice convirtió el Word de 1 etiqueta a 1 página, el de todas a 3 páginas y una etiqueta larga a 1 página, todas de 56,0 × 25,0 mm; al renderizar a 203 dpi la tinta quedó a ≥2,0 mm de los bordes (normal: izquierda 2,0, arriba 2,75, derecha 3,25, abajo 4,38 mm; larga: 2,0 / 2,25 / 3,25 / 3,25 mm) y el QR renderizado se decodificó a su URL. Para imprimir: elegir la Zebra GC420t en Word, papel/etiqueta 56 × 25 mm en preferencias de la impresora, imprimir al 100 % sin «ajustar a página» y calibrar el sensor si se salta alguna etiqueta.
- Tests node `tests/test20291.js`: **1594 true / 0 false** (serie 291: versión, sin selector/código de hoja, UI 1/todas, geometría Zebra 203 dpi y PNG 135×135, etiqueta individual con garantía QR, todas verificadas, equipo inexistente, contenido y márgenes). Humo de escritorio `scripts/smoke-291-etiqueta-individual.js`: **VEREDICTO OK**. Versión 2.5.41 (versionCode 95). Bundle sin cambio md5 `d21ec1a7f37bd370cba5d55a89f39ef0`; `www/index.html` md5 `404624fb540ed0b3db6ae0a4a7d6b30c` idéntico en cloud, escritorio y assets Android. Sin probar aún: imprimir 1 etiqueta en la Zebra GC420t real de Gerardo e instalar sobre la 2.5.40 conservando datos.

## 2.5.40 — 2026-12-20

- **Procedencia/sucursal en las etiquetas de Inventarios.** Pedido de Gerardo: «En las etiquetas agrega la procedencia del equipo de inventario sucursal que se anoté por ejemplo de dr vagon como los que agregue». La etiqueta Word 56 × 25 mm agrega la línea en negrita «Procedencia: …» bajo el nombre de quien revisó: primero el área/sucursal anotada en el inventario (p. ej. «Procedencia: Dr. Vagón»); si el inventario no la trae, la ubicación del equipo; si ambas están vacías, la línea no se imprime. La línea se recorta a 26 caracteres con … y baja de fuente según el largo (8.5/7.5/6.5 pt), y con procedencia el equipo se recorta a 26 caracteres, para que la etiqueta siga cabiendo en su página: verificado con LibreOffice (Dr. Vagón, sucursal larga con equipo/serie largos y respaldo a ubicación: 1 página de 56.0 × 25.0 mm cada una, nada fuera de la etiqueta).
- **Área/sucursal editable en inventarios ya creados** (antes solo se anotaba al crear): campo «Área o sucursal (procedencia en las etiquetas)» + botón «💾 Guardar área/sucursal» en el detalle del inventario (`invEditarArea`). Guardar sube el inventario y refresca el registro público de los equipos que ya tienen QR, para que la página `inventario.html` muestre la misma sucursal que la etiqueta impresa (ya mostraba «Área / sucursal» y «Ubicación»; confirmado).
- Tests node `tests/test20290.js`: **1582 true / 0 false** (serie 290: versión/UI, procedencia sucursal/respaldo/vacía/recorte, docx con «Procedencia: Dr. Vagón», edición de área con refresco del registro público, página pública). Humo de escritorio `scripts/smoke-290-procedencia.js`: **VEREDICTO OK**. Versión 2.5.40 (versionCode 94). Bundle sin cambio md5 `d21ec1a7f37bd370cba5d55a89f39ef0`; `www/index.html` md5 `31108acea084b9b0cb6f6f6a93b7b671` idéntico en cloud, escritorio y assets Android. Sin probar aún: etiqueta de un equipo de Dr. Vagón impresa en su rollo e instalar sobre la 2.5.39 conservando datos.

## 2.5.38 — 2026-12-20

- **Etiquetas Word de Inventarios para rollo 56 × 25 mm.** Botón «🏷️ Etiquetas Word» con selector (solo verificados por defecto, o todos): genera un `.docx` en la app, sin dependencias, con tamaño de página exacto 56 × 25 mm (3175 × 1417 twips, horizontal, márgenes de 0.5 mm) y una etiqueta por página. Cada etiqueta lleva VERIFICADO (o el estado real si se eligen todos), fecha y hora de verificación, iniciales de quien verificó (Gerardo Cruz → G.C.), equipo y serie en letra chica, y QR de 18 × 18 mm. Codificador QR propio (modo byte, corrección M, versiones 1-10; la URL cae en versión 5) y PNG de 1 bit generado offline; el Word se comparte en teléfono y se descarga en escritorio como los demás reportes.
- **QR al registro del equipo:** el QR abre `https://checklist-soporte.web.app/inventario.html?t=<token>` con token aleatorio de 128 bits (no el id predecible del equipo). La página pública de solo lectura muestra equipo, marca/modelo, serie esperada/capturada, estado, quién y cuándo verificó, ubicación, responsable, observaciones y foto si hay. El registro vive en `inventarioPublico/<token>` (copia que se refresca al sincronizar el equipo y se borra al eliminar equipo/inventario); reglas publicadas y verificadas: `get` público solo con el token, `list` prohibido, escritura solo dueño/admin. Hosting y reglas desplegados por CLI; página viva verificada con un equipo de prueba (creado, leído sin cuenta, listado rechazado 403 y borrado). **Cualquiera que escanee el QR ve ese registro.**
- Tests node `tests/test20288.js`: **1530 true / 0 false** (serie 288: UI, iniciales/fecha, token/URL, registro público, QR/PNG, docx 56×25 con una etiqueta por página, generación verificados/todos con sincronización simulada, página/reglas/bundle). LibreOffice convirtió un docx de 2 etiquetas a PDF de 2 páginas de 56.0 × 25.0 mm y los QR renderizados se decodificaron a su URL. Humo de escritorio `scripts/smoke-288-etiquetas.js`: **VEREDICTO OK**. Versión 2.5.38 (versionCode 92). Bundle md5 `d21ec1a7f37bd370cba5d55a89f39ef0`; `www/index.html` md5 `fab59ba967edf541b34caff0c7f96985`. Sin probar aún: imprimir en la impresora de rollo real, escanear con el teléfono e instalar sobre la 2.5.37 conservando datos.

## 2.5.37 — 2026-12-20

- **Fuera Técnico IA y Tickets Invgate; entra Inventarios.** A petición de Gerardo (alcance confirmado: «Solo Técnico IA e Invgate») se quitaron los dos módulos: tarjetas de Inicio, vistas, entradas en `MODULOS` (quedan 11 módulos), guarda de ruta en `showVista`, panel admin de config Invgate en Usuarios, scripts `www/tecnico-ia/` y `www/invgate/` (borrados), bloque JS completo en `www/index.html`, funciones `Cloud.*TecnicoIA` y `get/setInvgateConfig` en `www/cloud/firebase.js` (bundle reconstruido con `pnpm build:cloud`) y, en escritorio, `tecnico-ia-desktop.js`, `invgate-desktop.js`, `tecnico-ia/ejecutor/`, canales IPC y métodos del preload. El chat «Solucionar problemas» y la configuración de IA (Ollama/Gemini/DeepSeek en `config/ai`) quedan intactos. **Los datos viejos no se borran:** las sesiones de Técnico IA y la config de Invgate siguen en Firestore (sus reglas se conservan), solo ya no se muestran; la config de Invgate ya no existe en la interfaz. El punto t12 «Equipo registrado en Invgate» de la plantilla de preparación y la detección del agente Invgate se conservan (no son el módulo).
- **Módulo nuevo apagable «📦 Inventarios»** en Inicio (por defecto activo; oculto para el analista si el admin lo apaga, atenuado para el admin, guarda de ruta, patrón de los demás módulos). Crear un inventario (nombre, fecha, área o sucursal) y poblarlo de dos formas: agregar equipos a mano (equipo/modelo, serie esperada, ubicación, responsable) o subir un Excel `.xlsx` (también `.csv`) parseado dentro de la app con un parser zip+XML mínimo sin dependencias (entradas DEFLATE con `DecompressionStream`, sharedStrings e inlineStr, primera hoja): detecta columnas por encabezados comunes (equipo/modelo, serie, ubicación, responsable, no. inventario) con acentos y en cualquier orden, tolera filas de título arriba y, sin encabezados, asume equipo/serie/ubicación/responsable; al importar salta duplicados por serie ya presente. Flujo de checklist por equipo: capturar la serie escrita o leída de la foto con el OCR Tesseract que ya trae la app, o tomar foto del equipo; marcar verificado (quién y cuándo), diferencia si la serie capturada no coincide con la esperada, o no encontrado; avance «Verificados X de Y», faltantes y filtros (faltan/verificados/diferencias/no encontrados).
- **Plantilla de Excel alineada:** la plantilla entregada a Gerardo (encabezados Serie, Equipo, Marca, Modelo, Usuario, Ubicación, Estado, Observaciones + hoja Instrucciones) se sube sin cambios: primera hoja, Marca/Modelo se combinan con Equipo (y quedan guardados aparte), Usuario es el responsable, Estado/Observaciones quedan en observaciones del equipo y nada nace verificado por la columna Estado (se verifica en la app con serie/foto); tolera otro orden, mayúsculas, sin acentos y columnas extra (serie 287K, probada contra el archivo real de la plantilla).
- **Reporte de lo verificado:** Excel (con `buildXlsxFromTable`: equipo, serie esperada/capturada, ubicación, responsable, estado, quién/cuándo, foto sí/no) y PDF (con las fotos incrustadas), compartibles por WhatsApp o correo con el patrón de Acuse/Carta.
- **Sincronización:** colección Firestore `inventarios` con subcolección `items` (un documento por equipo; la foto comprimida a máx. 800 px JPEG vive en el documento del equipo, lejos del límite de 1 MiB; el inventario lleva resumen denormalizado para el avance). Reglas nuevas con el patrón de detectados (cada analista ve sus inventarios, el admin todos; `creadoPor` del dueño denormalizado en cada item) **publicadas por CLI y verificadas vivas** (segundo deploy: «already up to date»). Offline: caché local en localStorage + `pendienteSync` con reintento al abrir el módulo, además de la caché persistente de Firestore.
- Tests node `tests/test20287.js` (series 285/286 retiradas con sus módulos; `test20285.js`/`test20286.js` borrados): **1521 true / 0 false**, incluida la serie 287 (módulos fuera sin botones/vistas/MODULOS/guarda limpia, Solucionar e IA intactos, crear/agregar a mano, Excel generado y DEFLATE con sharedStrings parseado, verificar con serie y foto, diferencia señalada, reporte Excel/PDF, módulo apagable, nube simulada). Humo de escritorio `scripts/smoke-287-inventarios.js`: **VEREDICTO OK**. Versión 2.5.37 (versionCode 91). Bundle de Firebase md5 `ad554877360ba1dbf6b2512316fca1af`; `www/index.html` md5 `cbd9d4e557239812192b2f258a7853ff` (copiado a escritorio con `node scripts/copy-www.js`, md5 idénticos en ambos; `npx cap sync android` ya corrido). Sin builds en esta fase (APK, instaladores, Drive y GitHub los hace la fase 2). Sin probar aún en teléfono real: cámara/OCR de Inventarios, subida de un Excel real de Excel/LibreOffice y sincronización con cuentas reales.

## 2.5.36 — 2026-12-19

- **Tickets Invgate: integración con la API de Invgate Service Desk sobre Técnico IA.** Nuevo módulo apagable 12 «🎫 Tickets Invgate» en Inicio (vista de seguimiento propia; si el admin lo apaga se oculta su UI sin romper Técnico IA) y el vínculo con el ticket vive dentro de la sesión Técnico IA. Config del admin en Usuarios → Tickets Invgate (junto a la IA): instancia prellenada `lapi-it.sd.cloud.invgate.net` (editable), usuario API (defecto `api`) y token guardado en el documento Firestore `config/invgate` (mismo patrón que `config/ai`: lee cualquier usuario activo, escribe solo el admin, nadie borra; quitar = escribir `''`; funciones `Cloud.getInvgateConfig/setInvgateConfig` en `firebase.js`). La UI enmascara el token: tras guardar nunca se muestra completo, solo «configurado ••••» + botón quitar, con aviso honesto de que el token llega a los dispositivos del equipo como las claves de IA y debe ser un token dedicado. Botón «Probar conexión» (`GET /api/v1/sd.version`, Basic `api:<token>`) con errores en español (sin token, 401 token inválido, 403 sin permisos, instancia inalcanzable/red/timeout). Cliente puro y testeable en `www/invgate/invgate-cliente.js` (transporte inyectable: escritorio vía IPC nuevo del main —HTTPS nativo sin CORS, lista cerrada de endpoints, nunca URL libre—, celular vía CapacitorHttp si está disponible, respaldo `fetch` con mensaje claro si CORS bloquea; rutas con puntos literales, escrituras `application/x-www-form-urlencoded` con banderas 1/0, revisión del cuerpo `{status:"ERROR"}` aun con HTTP 200, errores tipados en español, el token nunca va en logs/eventos/errores). Al iniciar una sesión Técnico IA en PC hay un campo opcional «N.º de ticket Invgate»: si hay token se trae el ticket (`GET incident`, validando que el `pretty_id` coincida con el número tecleado, estado vía catálogo `incident.attributes.status` en vivo sin hardcodear ids, prioridad y solicitante resuelto si se puede) y se guarda un snapshot inmutable `invgate{ticketId,prettyId,titulo,solicitante,estadoId,prioridad,vinculadoEn}` en la sesión (saneador en `firebase.js`, reglas con `invgate` en `hasOnly`, validación de tipos/tamaños y `baseInmutable`, con guarda para sesiones anteriores sin el campo); si la API falla o no hay token, la sesión se crea igual con solo el número y aviso. El ticket se muestra en la tarjeta y el detalle de la sesión (PC y celular) con enlace a la instancia Invgate y el número para buscarlo: **la URL web directa al ticket no está confirmada públicamente y no se inventó ningún patrón; queda por verificar copiando la URL real del navegador**. Acciones de seguimiento en el detalle (PC y celular), cada una con confirmación y texto editable antes de publicar, nada automático: publicar «lo reviso» (editable a «lo revisamos», comentario visible), nota interna con diagnóstico/arreglo aprobado y resultado, publicar solución (comentario visible `is_solution=1`) pidiendo confirmación al usuario, consultar confirmación (relee el ticket y detecta la aceptación solo con `closed_reason=1` + `closed_at` + calificación si viene; **nunca se falsifica la aceptación del usuario** —`incident.solution.accept/reject` están fuera de la lista permitida— y el rechazo no tiene bandera explícita en la API: sin aceptación y con el ticket abierto tras la solución se muestra «esperando confirmación», sin afirmar rechazo; **la detección de rechazo queda por verificar en vivo** rechazando una solución de prueba), y confirmar solucionado por el analista (solo con confirmación explícita; publica la solución si falta y registra, sin accept falso ni cierre silencioso). El `author_id` sale del correo local por dispositivo («tu correo en Invgate», localStorage) resuelto con `GET user.by?email=` y cacheado; si falta se pide antes de publicar. Idempotencia y auditoría: cada publicación exitosa registra un evento en la subcolección `eventos` (tipos nuevos `invgate_lo_reviso`, `invgate_nota`, `invgate_solucion`, `invgate_confirmacion`, `invgate_confirmado_analista`, `invgate_error`, whitelist actualizada en reglas) con quién, cuándo, ticket y respuesta resumida sin token; antes de publicar, si ya existe el evento de esa acción se bloquea el duplicado («ya publicado»), y el estado de seguimiento se deriva de los eventos. Vista de seguimiento: sesiones propias con ticket vinculado (admin todas) con estado Invgate (snapshot + refresco manual por ticket) y estado de confirmación derivado, más «Mis tickets en Invgate» vía `incidents.by.agent` con el correo configurado, degradando con explicación si falla. Sin token todo degrada con explicación clara y Técnico IA funciona como antes; errores 401/403/404/red/timeout en español sencillo. Reglas de Firestore nuevas (`config/invgate`, `invgate` en sesiones, tipos de evento nuevos) **publicadas por CLI y verificadas** (segundo deploy: «already up to date»). **Sin token real probado: todo se probó con mocks contra la spec pública; nada se probó contra la instancia real** (forma exacta de `sd.version`, `id` vs `pretty_id` en la instancia, catálogo real de estados, si `is_solution=1` pasa a Solucionado, códigos de error reales, CORS y URL directa al ticket quedan para la primera conexión con el token que pegue el admin).
- Tests `tests/test20286.js`: **1538 aserciones, 1538 true / 0 false** (1500 heredadas + 38 nuevas 286A–286G: versión/gradle/escritorio/bundle/reglas/UI/módulo 12/IPC, cliente puro con Basic/form-urlencoded/mapeos, errores 401/403/404/red/timeout/`{status:"ERROR"}` en 200/sin-token/`pretty_id` que no coincide sin filtrar el token, estados de confirmación y seguimiento/idempotencia puros, flujo UI con mocks —lo reviso con `author_id` resuelto, duplicado bloqueado, nota interna `customer_visible=0`, solución `is_solution=1`, consultar confirmación, confirmar analista sin duplicar ni accept falso—, degradaciones sin token/módulo apagado/enmascarado/mis tickets, y vínculo al iniciar con snapshot completo y degradado a solo número). Escritorio: `scripts/test-286-invgate.js` **9 pass / 0 fail**, `scripts/test-285-tecnico-ia.js` **46/0**, heredados `test-detect-checks.js` **473/0**, `test-283` **26/0**, `test-282` **35/0**, `test-solucionar-2.5.24` **60/0**, `2.5.25` **107/0**, `2.5.26` **139 OK / 1 FAIL** (el FAIL ambiental preexistente de procesoDetalle «node» en Linux real de esta VM), `test-remoto-2.5.27` **45/0**. Humo `scripts/smoke-286-invgate.js`: **VEREDICTO OK** (Electron real con xvfb: versión 2.5.36, tarjeta/vista Invgate, campo ticket, cliente cargado, IPC en el preload, aprobación simulada). Bundle de Firebase CON cambio (`get/setInvgateConfig`, saneador `invgate`), reconstruido con `pnpm build:cloud`, md5 `f80f5ed13da867bd494b9fc8e0664816`; `www/index.html` md5 `f1ea6d3a00948d9c43e51f6c63d5131e` (idénticos en cloud, assets Android tras `npx cap sync` y desktop tras `copy-www.js`, igual que `www/invgate/invgate-cliente.js` md5 `d14538f330a5b13b365833256a8ee0e5`). Versión 2.5.36 en los 3 sitios; `versionCode 90`. Sin builds en esta fase (APK, instaladores, Drive y GitHub los hace otro agente).

## 2.5.35 — 2026-12-16

- **Módulo Técnico IA: diagnóstico y reparación con IA, con aprobación en el celular.** Nuevo botón «🤖 Técnico IA» en Inicio (módulo 11, apagable por el admin en Usuarios → Módulos como los demás) y vista `#viewTecnicoIA`. En la PC (app de escritorio) escribes el problema, la IA existente (`askAI`: Ollama en servidor de la 2.5.34, respaldo Gemini/DeepSeek) diagnostica con 13 revisiones de solo lectura y propone UN arreglo de una lista blanca cerrada de 10 reparaciones (cola de impresión/spooler, renovar IP, vaciar caché DNS, limpiar temporales, reiniciar servicios permitidos, SFC, DISM, análisis de Defender, CHKDSK programado, página de prueba), cada uno con riesgo, si pide permiso de administrador, si puede pedir reinicio y si crea punto de restauración antes. La IA solo puede pedir ids del catálogo en JSON estricto: fuera de catálogo o con comandos se rechaza y queda registrado, nunca se ejecuta. La propuesta se escribe en Firestore (colección nueva `sesionesTecnicoIA`, un documento por propuesta, propuesta inmutable, expira a los 15 min) y **nada se ejecuta hasta aprobarlo en el celular**: el analista ve solo sus sesiones (admin todas, misma regla que detectados), con riesgo/admin/reinicio visibles y confirmación antes de aprobar; también puede rechazar. Solo con la aprobación registrada (quién y cuándo) la PC que creó la sesión reclama la ejecución en transacción con nonce, ejecuta una sola vez, verifica el resultado y cierra; todo queda en el historial con auditoría de eventos append-only. En el celular no se diagnostica ni se ejecuta nada, solo se aprueba/rechaza y se ve el historial (sin push: las aprobaciones llegan con la app abierta, la tarjeta de Inicio marca las pendientes). En Linux lo que es solo de Windows se explica como no disponible; un escritorio viejo (≤2.5.34) pide actualizar el instalador; sin IA configurada muestra el aviso y no ejecuta nada. Reglas de Firestore nuevas para `/sesionesTecnicoIA/{id}` y su subcolección `eventos` (dueño/admin, máquina de estados cerrada, propuesta inmutable, nonce en aprobación/ejecución, `delete` prohibido desde la app, eventos append-only) **publicadas por CLI y verificadas** (segundo deploy: «already up to date»). Motor en `www/tecnico-ia/` (catálogo, validador, bucle, prompt/parser IA, sesión) y funciones `Cloud.*TecnicoIA` en `firebase.js`.
- Tests `tests/test20285.js`: **1500 aserciones, 1500 true / 0 false** (1476 heredadas + 24 nuevas 285A–285G: versión/gradle/escritorio/bundle/reglas/UI/módulo 11/IPC, flujo feliz diagnosticar→proponer→aprobar en celular→ejecutar una vez→verificar→terminada con auditoría, rechazo sin ejecutar, expiración e IA fuera de catálogo rechazada y registrada, analista solo lo suyo y admin todo, propuesta inmutable y reclamo con nonce una sola vez, degradación celular/escritorio viejo/sin IA). Escritorio: `scripts/test-285-tecnico-ia.js` **46 pass / 0 fail**, heredados `test-detect-checks.js` **473/0**, `test-283` **26/0**, `test-282` **35/0**, `test-solucionar-2.5.24` **60/0**, `2.5.25` **107/0**, `2.5.26` **139 OK / 1 FAIL** (procesoDetalle «node» en Linux real de esta VM; detect.js no se tocó y la misma llamada a mano responde bien), `test-remoto-2.5.27` **45/0**. Humo `scripts/smoke-285-tecnico-ia.js`: **VEREDICTO OK** (Electron real con xvfb: versión 2.5.35, tarjeta y vista, catálogo 13/10, métodos Desktop.tecnico* del preload real, aprobación simulada con riesgo/admin visibles). Bundle de Firebase CON cambio (`Cloud.*TecnicoIA` + `Timestamp`), reconstruido con `pnpm build:cloud`, md5 `7db3fe5a5363b80df639f118c571ea71`; `www/index.html` md5 `4b88edad42ee52c5577050ba90b94608` (idénticos en cloud, assets Android tras `npx cap sync` y desktop tras `copy-www.js`, igual que `www/tecnico-ia/*`). Versión 2.5.35 en los 3 sitios; `versionCode 89`. Sin builds en esta fase (APK, instaladores, Drive y GitHub los hace otro agente). Nada probado aún en PC Windows ni celular reales: UAC, SFC/DISM/Defender/CHKDSK reales, punto de restauración, aprobación con dos cuentas reales (analista ajeno no ve, admin aprueba lo de otro), Ollama real y respaldo nube, e instalar sobre la 2.5.34 conservando datos.

## 2.5.34 — 2026-12-15

- **Ollama en un servidor como opción de IA.** En Usuarios → Inteligencia artificial el admin ahora elige qué IA usa la app: «Gemini / DeepSeek (como hasta ahora)» u «Ollama en un servidor». Con Ollama elegido, el teléfono y el escritorio mandan las preguntas por la red a un servidor propio (ej. `http://192.168.1.50:11434` o nombre/IP de Tailscale) en vez de a Gemini/DeepSeek, sin costo por uso. La elección, la dirección y el modelo se guardan compartidos en Firestore `config/ai` (campos `provider`/`ollamaUrl`/`ollamaModel`, funciones nuevas `getAiProviderConfig`/`setAiProviderConfig` en `firebase.js`); las reglas existentes ya cubrían esto (lee cualquier usuario activo, escribe solo el admin), así que **no hubo cambio ni deploy de reglas**. Botón «Probar conexión»: `GET /api/tags` lista los modelos instalados para elegir uno. Preguntas por `POST /api/chat` sin streaming (timeout 90 s; la foto va en base64 para modelos con visión). Si el servidor no responde (apagado, fuera de la red, modelo no instalado, timeout), la app cae sola a Gemini/DeepSeek y la respuesta lo dice claro al principio («⚠️ El servidor Ollama no respondió; esta respuesta es de Gemini/DeepSeek de respaldo.»), una sola respuesta, nunca sin ayuda si hay claves de nube; sin respaldo, el error explica la causa (incluye el `ollama pull <modelo>` si falta el modelo). Sin Ollama elegido, el comportamiento es idéntico al de antes. El panel trae instrucciones sencillas (instalar Ollama en el servidor, `ollama pull llama3.2`, `OLLAMA_HOST=0.0.0.0:11434`, `OLLAMA_ORIGINS=*` para que acepte la app, abrir el puerto solo en red local) y aviso de seguridad claro: Ollama no pide contraseña, **no exponerlo a internet**, dejarlo en red local o Tailscale/VPN. Para que el teléfono pueda hablar HTTP con la red local se habilitó cleartext en Android (`android:usesCleartextTraffic="true"` en el manifest y `"server": {"cleartext": true}` en `capacitor.config.json`); sin eso el WebView bloqueaba la conexión. No hay diseño localhost: el servidor es por red para teléfono y escritorio.
- Tests `tests/test20284.js`: **1476 aserciones, 1476 true / 0 false** (1451 heredadas + 25 nuevas 284A–284G: versión/gradle/escritorio/bundle/reglas/UI/instrucciones/cleartext, normalizar dirección y `/api/tags` con servidor simulado, `/api/chat` con modelo y foto, respaldo Gemini y DeepSeek con aviso y errores claros, comportamiento sin Ollama elegido, guardar/leer config compartida y probar conexión, nada de localhost). Humo `scripts/smoke-284-ollama.js` en escritorio: **VEREDICTO OK** (Electron real con xvfb: versión 2.5.34, UI Ollama completa, flujo con servidor simulado y respaldo con aviso). Bundle de Firebase CON cambio (`getAiProviderConfig`/`setAiProviderConfig`), reconstruido con `pnpm build:cloud`, md5 `9833f580a6992b5a606ef9030a4acc49`; `www/index.html` md5 `3ae1d1182aee8aeac41797cd3a6c3603` (idénticos en cloud y desktop tras `copy-www.js`). Versión 2.5.34 en los 3 sitios; `versionCode 88`. Sin builds en esta fase (APK, instaladores, Drive y GitHub los hace otro agente; antes de compilar la APK correr `npx cap sync` para que el cleartext de Capacitor llegue al proyecto Android). Nada probado aún contra un servidor Ollama real ni en teléfono real: conexión por red local/Tailscale desde el teléfono (cleartext + `OLLAMA_ORIGINS=*`), tiempo de respuesta del modelo elegido y foto con modelo de visión.

## 2.5.33 — 2026-12-14

- **BitLocker ya no dice «requiere administrador» cuando sí va como administrador.** Reporte de la 2.5.32 en PC real (Windows 11, Lenovo, usuario SISTEMAS): aun ejecutando como admin la tarjeta decía «no se pudo verificar (requiere administrador)». Causas: la regex de admin coincidía con cualquier texto que mencionara «administrador» (la NOTA de `manage-bde` lo menciona también en errores de otra causa, p. ej. edición Home sin BitLocker completo) y el flujo convertía todo en el mensaje genérico perdiendo el error real; además la salida de `manage-bde` en español llega en página de códigos OEM y los acentos («protección/conversión») llegaban con mojibake. Corrección en el detector de escritorio (ver changelog desktop): tres vías (`Get-BitLockerVolume`, CIM `Win32_EncryptableVolume` en `root\cimv2\security\microsoftvolumeencryption`, `manage-bde -status`), cada script reporta la elevación real del proceso (`IsInRole`) y el resultado trae `motivo` estructurado (`sinPermisos|sinBitLocker|error`) y `elevado`. La tarjeta ahora dice «requiere administrador» solo si de verdad faltan permisos, «BitLocker: no disponible en esta edición de Windows» si la edición no lo trae, y la causa real en cualquier otro fallo; los documentos viejos sin `motivo` conservan el texto de la 2.5.32.
- **Cada analista solo ve los equipos que él escaneó; el admin ve todos.** `reportDetected` ahora guarda `creadoPor` (uid) y `creadoPorNombre`; la suscripción del analista filtra `where('creadoPor','==',uid)` SIN `orderBy` (sin índice compuesto; el orden lo hace el cliente) y la del admin sigue con `orderBy('detectadoEn','desc')`, con filtro `detVisiblePara` en cliente como red de seguridad. Reglas de Firestore nuevas para `/detectados/{id}` (mismo patrón que responsivas/usuariosAlfalab: `list,get,delete` propio o admin; `create` con creadoPor propio —o sin creadoPor por compatibilidad con clientes 2.5.32—; `update` propio, admin o adopción poniendo el uid propio, así redetectar el equipo de otro analista transfiere la propiedad al que escaneó de último) **publicadas por CLI y verificadas** (segundo deploy: «already up to date»). Los documentos viejos sin `creadoPor` solo los ve el admin hasta que alguien los redetecta y los adopta.
- **Equipos detectados organizados de verdad.** La agrupación de la 2.5.32 existía, pero en la práctica se veía todo junto: la suscripción traía los equipos de TODOS los analistas (hasta 50) y los documentos viejos sin estado inundaban Pendientes, así que el recién detectado propio quedaba enterrado o ni siquiera era el principal (principal = el más reciente de todos). Con el filtro por analista la lista es solo la propia; además el orden ya no se rompe con `detectadoEn` en formatos raros (texto/Timestamp: la resta daba NaN y el principal salía cualquiera; nuevo `detTime`), el estado se normaliza (mayúsculas/espacios), los encabezados de sección se ven como bandas verdes con contador («🆕 Recién detectado (1)», «Pendientes (n)», «Guardados (n)», «Entregados (n)») en ambos paneles (Equipos detectados y Mantenimientos), y la nota del panel explica la visibilidad por analista.
- Tests `tests/test20283.js`: **1451 aserciones, 1451 true / 0 false** (1425 heredadas + 26 nuevas 283A–283G: versión/gradle/escritorio/bundle/reglas, creadoPor y suscripción sin índice compuesto, visibilidad analista/admin/viejos sin dueño, suscripción real por rol, organización con recién solo y contadores con fechas raras, línea BitLocker por motivo, código de escritorio). Escritorio: `scripts/test-283-bitlocker-detectados.js` **26 pasaron / 0 fallaron**, `scripts/test-282-detectados-bitlocker-inicio.js` heredado **35/0**, `scripts/test-detect-checks.js` heredado **473/0**. Humo `scripts/smoke-283-detectados.js`: **VEREDICTO OK** (Electron real con xvfb: versión 2.5.33, principal único, contadores, BitLocker, clic de estado, Limpiar deshabilitado en Linux). Bundle de Firebase CON cambio (`creadoPor` en `reportDetected`, suscripción filtrada), reconstruido con `pnpm build:cloud`, md5 `6b6edf865d2a85dd28faa3aef7bf1a44`; `www/index.html` md5 `b08d1b80c138a8f4d567d37d96223b01` (idénticos en cloud y desktop tras `copy-www.js`). Versión 2.5.33 en los 3 sitios; `versionCode 87`. Sin builds en esta fase (APK, instaladores, Drive y GitHub los hace otro agente). Nada probado aún en PC Windows ni teléfonos reales: BitLocker con admin en la Lenovo de Gerardo (y su edición de Windows), que un analista deje de ver los equipos de otro con las reglas ya vivas, y la organización en su lista real.

## 2.5.32 — 2026-12-14

- **Equipos detectados organizados por estado.** En «Equipos detectados» (y en el panel de Mantenimientos) el equipo más reciente aparece solo como principal en la sección «🆕 Recién detectado» (tarjeta con borde verde, sin duplicarse abajo) y los demás se organizan en «Pendientes (n)», «Guardados (n)» y «Entregados (n)» con contadores. Cada tarjeta trae su estado cambiable con botones accesibles Pendiente/Guardado/Entregado (`aria-pressed` en el activo); el principal también cambia su estado desde su tarjeta y baja a su grupo cuando llega un equipo más nuevo. El estado vive en Firestore en el mismo documento de la colección `detectados` (campo `estado`: `pendiente|guardado|entregado`, con `estadoActualizadoEn` y `estadoActualizadoPor`; función nueva `Cloud.setDetectadoEstado`), así se ve igual en teléfonos y escritorio por la suscripción existente. Recién detectado = pendiente solo si el documento es nuevo o no tenía estado válido (documentos viejos sin estado se tratan como pendiente); al redetectar el mismo equipo, `reportDetected` lee el documento previo y NO reinicia un estado guardado/entregado. Las reglas de Firestore no necesitaron cambio (`/detectados/{id}` ya permite leer/escribir a usuarios activos), así que no hay deploy de reglas pendiente por este cambio.
- **BitLocker en el equipo detectado (solo lectura).** El detector de escritorio Windows revisa el volumen del sistema con `Get-BitLockerVolume` y respaldo `manage-bde -status`, y deja el resultado estructurado en `detalles.bitlocker` (`disponible`, `activado` true/false/null, `estadoProteccion`, `estadoVolumen`, `porcentajeCifrado`, `volumen`, `fuente`, `requiereAdmin`, `detalle`). La tarjeta muestra p. ej. «BitLocker: Activado · Protección activada · 100% cifrado · C:», «BitLocker: Desactivado · 0% cifrado · C:» o «BitLocker: no se pudo verificar (requiere administrador)» cuando el detalle requiere administrador o el cmdlet no está disponible (nunca se afirma que está apagado). La línea va también en el texto compartido por WhatsApp/correo y en las observaciones detectadas de Mantenimientos.
- **Limpiar menú Inicio de Windows 11.** En el panel «Equipos detectados» hay una tarjeta «🧹 Menú Inicio de Windows 11» con el botón «🧹 Limpiar menú Inicio»: solo habilitado en la app de escritorio de Windows; en teléfono y Linux queda deshabilitado con la explicación. Al pulsarlo siempre pide confirmación con el modal `showConfirm` (quita anclados tipo Edge, Office, Store, Xbox, Vantage/Lenovo, WhatsApp, Paint, etc., limpia/oculta Recomendaciones, no borra programas ni archivos, deja respaldo recuperable y puede requerir cerrar sesión/reiniciar); si se cancela, no se ejecuta nada. La limpieza (usuario actual, sin UAC) escribe `LayoutModification.json` con `pinnedList []`, `ConfigureStartPins` con `pinnedList []` y `HideRecommendedSection=1` en HKCU PolicyManager, pone `Start_TrackProgs`/`Start_TrackDocs`/`Start_IrisRecommendations` en 0, respalda `LayoutModification.json` y `start2.bin` con marca de tiempo en `%LOCALAPPDATA%\ChecklistSoporte\respaldo-menu-inicio\<fecha>\`, regenera `start2.bin` (único borrado, ruta exacta) y reinicia solo `StartMenuExperienceHost`; devuelve pasos, advertencias, respaldos y si puede requerir cerrar sesión, con mensaje de éxito/parcial/error en la app.
- Tests `tests/test20282.js`: **1425 aserciones, 1425 true / 0 false** (1386 heredadas + 39 nuevas 282A–282G: versión/gradle/escritorio/bundle/reglas, principal único y grupos con contadores, sin estado = pendiente, cambio de estado con sincronización simulada y rotación de principal, redetección sin reiniciar estado, presentación BitLocker y compartido, limpiar Inicio solo Windows con confirmación/cancelación/resultado, código de escritorio e IPC). Tests de escritorio `scripts/test-282-detectados-bitlocker-inicio.js`: **35 pasaron / 0 fallaron**; `scripts/test-detect-checks.js` heredado: **473 pasaron / 0 fallaron**. Humo `scripts/smoke-282-detectados.js`: **VEREDICTO OK** (Electron real con xvfb en Linux: versión 2.5.32, principal único, Pendientes (2)/Guardados (1)/Entregados (1), línea BitLocker, clic real de estado a Guardado, botón Limpiar deshabilitado en Linux con explicación). Bundle de Firebase CON cambio (`setDetectadoEstado` y preservación de estado en `reportDetected`), reconstruido con `pnpm build:cloud`, md5 `128ddd2eb5d84df1cc8736347abcdf97`; `www/index.html` md5 `27fb1b60a1e921f495f31296ae9427ac`. Versión 2.5.32 visible en los 3 sitios de la app (login, Acerca de y resumen del chat); `versionCode 86` en `android/app/build.gradle`. Sin builds en esta entrega (APK, instaladores, Drive y GitHub los hace otro agente). Nada probado aún en teléfono ni PC Windows reales: sincronización del estado entre dispositivos, redetección conservando guardado/entregado en Firestore real, lectura BitLocker con y sin administrador, y la limpieza completa del menú Inicio en Windows 11 (anclados vacíos, Recomendaciones ocultas, respaldo y posible cierre de sesión).

## 2.5.31 — 2026-12-07

- **Pista en «Usuario de referencia» del módulo Alfalab.** En el formulario de «Creación de usuarios de Alfalab», bajo el encabezado «Usuario de referencia», ahora se lee «(Coloca el usuario existente para copiar sus permisos)» en texto pequeño atenuado, con el mismo estilo `share-note`/`hint` que ya usa la app. El cambio está en los dos sitios: en la app (`www/index.html`, vista `#viewAlfalab`) y en la página pública en blanco (`hosting/public/alfalab.html`, línea 131), para que el colaborador también vea la pista al llenar el formulario por el enlace de WhatsApp. No cambia ningún otro texto, campo ni comportamiento. Hosting redesplegado y verificado en vivo (`https://checklist-soporte.web.app/alfalab.html`, HTTP 200, la pista aparece 1 vez).
- Tests `tests/test20281.js`: **1386 aserciones, 1386 true / 0 false** (1381 heredadas + 5 nuevas 281A: versión 2.5.31 en los 3 sitios, gradle 85, pista en la app, pista en alfalab.html, 5 campos intactos en ambos). Humo `scripts/smoke-281-alfalab-hint.js`: **VEREDICTO OK** (Electron real con xvfb: versión 2.5.31, `pista: true` en el paso 3, resto de pasos igual que 2.5.30). Bundle de Firebase SIN cambio (firebase.js no se tocó), md5 `d3daeb10d9e26f51ab308aed939c1457`; `www/index.html` md5 `1ccb5af7e61decd0102291f22caee5bc`. Versión 2.5.31 visible en los 3 sitios de la app (login, Acerca de y resumen del chat); `versionCode 85` en `android/app/build.gradle`. Artefactos 2.5.31 verificados: APK **15.868.050 B md5 `4a80deab132260b3589c355c297b212e`** (https://drive.google.com/file/d/1ccrp9DZxX6zbMYQhBzGlVCsKIZi91dJz/view?usp=drivesdk, versionCode 85, firmado con el keystore permanente, misma firma que 2.5.30); AppImage **123.412.310 B md5 `e4717188f05e4aa731322a988fa6e61f`** (https://drive.google.com/file/d/1Fizd0ArDuGiDu4tEK7gPGpZYKL8Cbate/view?usp=drivesdk); .deb **97.194.956 B md5 `b2e9da1a8776e66eb3e6ef3f8eac1a5f`** (https://drive.google.com/file/d/1ENtDXkzsBRDAmb6fH2GRbb09sxq3jbBq/view?usp=drivesdk); .rpm **86.279.297 B md5 `5d49d1eb792d17c2034781b471c86d17`** (https://drive.google.com/file/d/1LyGgX1oy9MJ7NuBTvm27_bXu6RyfCE-E/view?usp=drivesdk); Windows portable .exe **99.217.448 B md5 `e463c1d04828529c359659acb78bea22`** en ZIP **99.211.590 B md5 `b7e7078e32d2b16a414dc13611a16b47`** (https://is.gd/kYiI8o); ZIP de devs **51.375.546 B md5 `998ea16d7a380497aea108061c956e06`** (https://drive.google.com/file/d/1M4_JE36Ab1bZqZaJipVMOfs-7bd8HPfT/view?usp=drivesdk, 715 archivos, sin node_modules/dist/.git/wine/APKs/keystores ni firebase-config.js; la única mención de `AIza` en el ZIP es el texto literal de la entrada 2.5.29 de este changelog, no hay claves). Nada probado aún en teléfono real: instalar 2.5.31 sobre 2.5.30 conservando datos, y el flujo completo de Alfalab con un colaborador real llenando el formulario en blanco por WhatsApp. El lanzamiento del AppImage como usuario no-root no se pudo verificar en el sandbox (el entorno bloquea ejecutar el binario de Electron como `nobody`, no es defecto del paquete).

## 2.5.30 — 2026-12-07

- **Creación de usuarios de Alfalab (décimo módulo).** Nuevo botón «Creación de usuarios de Alfalab» en Inicio y vista espejo de Responsivas con dos secciones: Usuario nuevo (Nombre Completo, Departamento, Área) y Usuario de referencia (Clave (usuario), Nombre completo). El formulario directo se envía por WhatsApp al número configurado (con borrador en localStorage y «Guardar y cerrar»); «Enviar formulario en blanco» crea la solicitud en Firestore (colección nueva `usuariosAlfalab`, estado `pendiente`, sin datos) y comparte el enlace público `https://checklist-soporte.web.app/alfalab.html?id=<id>` para que el colaborador lo llene en la página y aparezca como «Llenada» en «Solicitudes enviadas» por suscripción en vivo. Las solicitudes llenadas se comparten por WhatsApp o correo y se guardan a Excel real (.xlsx); hay archivado con «Ver solicitudes anteriores» y restauración. Página pública nueva `hosting/public/alfalab.html` (clon de `responsiva.html` con los 5 campos en dos secciones). Reglas de Firestore nuevas para `/usuariosAlfalab/{id}` (espejo de `/responsivas/{id}`: lectura por id pública, creación con creadoPor propio y estado `pendiente`, llenado público solo de `datos`/`estado`/`llenadoEn` con los 5 campos no vacíos) publicadas por CLI y verificadas (segundo deploy completo), y hosting desplegado (alfalab.html en vivo, HTTP 200). El módulo es el décimo interruptor del panel «🧩 Módulos»: por defecto activo; apagado se oculta para el analista y la guarda de ruta lo devuelve a Inicio con aviso, el admin lo ve atenuado.
- Tests `tests/test20280.js`: **1381 aserciones, 1381 true / 0 false** (1336 heredadas + 45 nuevas 280A–280K: versión y gradle, bundle nuevo, reglas usuariosAlfalab, alfalab.html con 5 campos, 10 módulos por defecto, alfalab oculto para analista y atenuado para admin, guarda de ruta, panel de 10 interruptores, vista con 2 secciones y 5 campos, envío en blanco por WhatsApp con enlace, lista suscrita pendiente/llenada, copiar enlace (portapapeles y chooser), compartir WA/correo, Excel, archivar/restaurar con confirmación, formulario directo con validación, borrador y Limpiar). Humo `scripts/smoke-280-alfalab.js`: **VEREDICTO OK** (Electron real con xvfb: versión 2.5.30, 10 botones, clic real a la vista con 2 secciones y 5 campos, Guardar y cerrar con borrador que se restaura, blanco sin nube con aviso, Limpiar, módulo apagado oculto con guarda de ruta, 10 botones al limpiar caché). Bundle de Firebase CON cambio (funciones nuevas crearUsuarioAlfalab/subscribeUsuariosAlfalab/archivarUsuarioAlfalab en firebase.js), md5 `d3daeb10d9e26f51ab308aed939c1457`; `www/index.html` md5 `88d35dfb24a739ec9e247896adc4e52b`. Versión 2.5.30 visible en los 3 sitios de la app (login, Acerca de y resumen del chat); `versionCode 84` en `android/app/build.gradle`. Artefactos 2.5.30 verificados: APK **15.868.022 B md5 `62907e184026357a8e73812fbc087bae`** (https://drive.google.com/file/d/1eUJd-BxQKq7EFRaJkscdFFg22nsGOFAG/view?usp=drivesdk, versionCode 84, firmado con el keystore permanente); AppImage **123.412.033 B md5 `5a80007a3a0c2fb4f37b99f48a7bbc04`** (https://drive.google.com/file/d/1cN1QoCBG5w3GPUNFY8Dw9ylflN0SzR4P/view?usp=drivesdk); .deb **97.203.176 B md5 `5b214cb4a0a0cffbbc79db1fe5c16832`** (https://drive.google.com/file/d/1IOTYOMj7ogrh7BdWpbJjmRJrl3XiK8oJ/view?usp=drivesdk); .rpm **86.256.821 B md5 `f3ca9dba98564df00ae7e929920a013b`** (https://drive.google.com/file/d/1NpLHIyqd_HTcdEZRKjNHKqNwSoMVy0bj/view?usp=drivesdk); Windows portable .exe **99.216.264 B md5 `e305795c95b378bd8011d02907785e6c`** en ZIP **99.210.334 B md5 `d3dc34e896e8d5a6221fc3f5c156fd2c`** (https://is.gd/YvHhQi); ZIP de devs **50.844.421 B md5 `90bf1071bceda55b6f6e9db0e39cfd00`** (https://drive.google.com/file/d/1hKdD3zmzxkpErYdU1Rv3lAfSmVBaG0Qd/view?usp=drivesdk, 822 archivos, sin node_modules/dist/.git/wine/APKs/keystores ni firebase-config.js; la única mención de `AIza` en el ZIP es el texto literal «0 `AIza`» de la entrada 2.5.29 de este changelog, no hay claves). Nada probado aún en teléfono real: el flujo completo con un colaborador real llenando el formulario en blanco por WhatsApp, e instalar 2.5.30 sobre 2.5.29 conservando datos.

## 2.5.29 — 2026-12-05

- **Módulos activables por el admin.** En Usuarios hay un panel nuevo «🧩 Módulos» con un interruptor por cada una de las 9 secciones de Inicio — Por preparar, Recibir renta, Entrega Renta, Mantenimientos Preventivos, Responsiva, Acuse Sistemas, Carta Responsiva, Solucionar problemas y Ver pantalla remota — incluida «Ver pantalla remota» como noveno módulo. Al apagar un módulo, su botón desaparece de Inicio para los usuarios normales (analistas) y la guarda de ruta lo devuelve a Inicio con aviso si intenta entrar por enlace directo (pase Responsiva → Carta, sugerencia del chat a remoto); si estaba dentro del módulo cuando se apaga, se le saca a Inicio en vivo. El admin sigue viendo todos los botones: el apagado va atenuado y marcado «Deshabilitado», y puede entrar en él. Al volver a encenderlo aparece de nuevo en todos los teléfonos al instante. La config vive en el documento nuevo `config/modulos` (mapa id → true/false; lo ausente es activo, así por defecto todo está activo; reglas publicadas: lectura para activos, escritura solo admin), con suscripción en vivo y último estado conocido en localStorage si no hay conexión.
- Tests `tests/test20279.js`: **1336 aserciones, 1336 true / 0 false** (1305 heredadas + 31 nuevas 279A–279I: versión y gradle, bundle nuevo, reglas config/modulos, todo activo por defecto, módulo oculto para analista y atenuado para admin, guarda de ruta, panel de 9 interruptores, toggle con merge y caché, expulsión en vivo, caché sin conexión y suscripción en vivo). Bundle de Firebase CON cambio (funciones nuevas getModulos/setModulo/subscribeModulos en firebase.js), md5 `bc4d5e99ba4b244750b950787086de8e`; `www/index.html` md5 `0414be902bcf022a2e11a1563ccaf9df`. Versión 2.5.29 visible en los 3 sitios de la app (login, Acerca de y resumen del chat); `versionCode 83` en `android/app/build.gradle`. Reglas de Firestore con `config/modulos` publicadas por CLI y verificadas (segundo deploy: «already up to date»). Artefactos 2.5.29 verificados: APK **15.865.870 B md5 `0a120de7880392763bc1f13e3da01479`** (https://drive.google.com/file/d/12sKRXChm-BTvE4vmoPkyvMJljRuMszsD/view?usp=drivesdk, versionCode 83, firmado con el keystore permanente); AppImage **123.412.361 B md5 `ad7c6f76f7a6ee7f726e9978dc5e9f26`** (https://drive.google.com/file/d/1KtU2B3MzD_RWUeHnQjlHZdEsSAYQDrLn/view?usp=drivesdk); .deb **97.201.316 B md5 `ecdb7ebfc5865a57241748a532c45c1c`** (https://drive.google.com/file/d/1n2GThjDefR44ndcsB9lqvSYmjRpOLr35/view?usp=drivesdk); .rpm **86.278.857 B md5 `9336a9ac24877e6ba8e5fcac3e1ebe59`** (https://drive.google.com/file/d/1xVJjRHVCMgwBNGyihgDrIOpv8FAtbznT/view?usp=drivesdk); Windows portable .exe **99.215.077 B md5 `24c830d9718c49b50dbb2d58c53e01cf`** en ZIP **99.209.198 B md5 `4aa66a2db88dc1aad8dc5935d507d64e`** (https://is.gd/2rYaCF); ZIP de devs **52.468.070 B md5 `b567de64d75bcf71d885784f2d859171`** (https://drive.google.com/file/d/1BMJZXr2s1pDUy1Yis7nJirLPsSgjc2Fx/view?usp=drivesdk, sin node_modules/dist/.git/wine/APKs/keystores ni firebase-config.js, 0 `AIza`). Nada probado aún en teléfono real: apagar un módulo y confirmar que desaparece en el teléfono de un analista, volver a activarlo desde el admin.

## 2.5.28 — 2026-12-05

- **PDF de la Carta Responsiva con el texto legal JUSTIFICADO.** En la página 2, el texto de «RESPONSABILIDADES DEL USUARIO RESGUARDATARIO» y el resto del texto legal ya no va alineado solo a la izquierda con el borde derecho irregular: ahora va justificado, a ambos márgenes, como un documento formal. Se implementó con wrap por ancho real (nueva `wrapTextWidth`, que reparte las palabras por el ancho real de Helvetica en vez de contar caracteres) y el operador `Tw` de PDF (espaciado extra por palabra, con soporte nuevo `op.tw` en `assemblePdfOps`): las 31 líneas no-últimas llegan a 528 pt (±0,15 pt) con un Tw de 0,01 a 2,17 pt por espacio (el espacio normal es 2,50 pt, así que no hay ríos de blanco); la última línea de cada párrafo queda a la izquierda, como es costumbre. El contenido legal NO cambia: es el mismo verbatim, byte a byte al unir las líneas (verificado en tests y en el render de la página 2). Solo cambian los cortes de línea (39 líneas en total en vez de 41), así que la firma de la página 2 sube 22 pt (título 518, línea 603, última legal 493, bloque termina en 616 de 720 útiles); el hueco limpio para firmar sigue en 75 pt (26,5 mm) en ambas hojas y el PDF sigue en 2 páginas carta. La página 1 queda intacta (título 326, línea 411) y el Acuse no se toca (1 página, sin folio, sin Tw).
- **De la Responsiva a la Carta Responsiva con los datos ya llenados.** En el formulario de Responsiva hay un botón nuevo «📑 Crear Carta Responsiva», visible solo cuando los 6 datos del usuario están llenos (se actualiza al escribir y al abrir la vista), y el mismo botón está en cada responsiva llenada de la lista (también en las archivadas; las pendientes no lo llevan porque aún no tienen datos). Al tocarlo abre la Carta Responsiva por su vía normal — `showVista('carta')` asigna el folio al abrir, como siempre, sin consumir un folio extra (y si el campo ya trae un folio, lo conserva) — y prellena los 6 campos con el mapeo Nombre Completo → Nombre del colaborador, Número de colaborador → Número de colaborador, Sucursal → Sucursal, Puesto → Puesto, Jefe Directo → Jefe Directo, Área → Área. Es una carta nueva (no una edición): el equipo, la Ip de Red y las Observaciones quedan limpios para que el usuario solo agregue el equipo y guarde o genere el PDF. La Responsiva en sí no cambia: su formulario, su envío por WhatsApp, su enlace en blanco y su lista siguen igual.
- Tests `tests/test20278.js`: **1305 aserciones, 1305 true / 0 false** (1258 heredadas + 47 nuevas 278A–278I: versión y gradle, wrap por ancho con texto verbatim, Tw en el PDF con posiciones nuevas de la firma, pase desde el formulario con folio, botón en formulario y en guardadas, folio previo conservado, Responsiva intacta con guardado y PDF del pase, flujo normal de la Carta y Acuse intacto). Tests heredados actualizados por cambio intencionado: 272B/273B/273C/273D (firma de p2 540/625 → 518/603, última legal 515 → 493, bloque 638 → 616 por el re-wrap al justificar; hueco limpio sigue en 75 pt). Bundle de Firebase SIN cambio (firebase.js no se tocó), md5 `644f4dddfb52426a0504f5829403cccf`; `www/index.html` md5 `b58748ba4ab5ce0c703cc13bff4ca28d`. Versión 2.5.28 visible en los 3 sitios de la app (login, Acerca de y resumen del chat); `versionCode 82` en `android/app/build.gradle`. Sin builds en esta entrega (APK, escritorio, Drive y GitHub los hace otro agente). El escritorio sigue en 2.5.27 (lo actualiza otro agente). Nada probado aún en teléfono real: el PDF justificado en una impresora física ni el pase Responsiva → Carta con datos reales.

## 2.5.27 — 2026-12-04

- **Conectar por AnyDesk.** El ID de AnyDesk (9-10 dígitos, que el detector ya leía) ahora se puede usar: en «Equipos detectados» y en la tarjeta de cada equipo, junto a la línea «AnyDesk: 123 456 789 (alias)», hay un botón «🖥️ Conectar por AnyDesk». En la app de escritorio usa el IPC nuevo `desktop-conectar-anydesk`: en Windows lanza `AnyDesk.exe <id>` y si no está instalado cae al esquema `anydesk:<id>`; si nada abre, avisa claro («AnyDesk no está instalado en esta PC»). En el teléfono intenta abrir el esquema `anydesk:<id>` y copia el ID al portapapeles por si la app no se abrió. El ID inválido se rechaza sin intentar nada. Cada conexión se registra en la colección nueva `conexionesAnydesk` (ID, hostname, equipoId, usuario, fecha, origen escritorio/teléfono; reglas publicadas). El flujo detector → Firestore → teléfono se verificó en código: `detect.js` devuelve `anydeskId`/`anydeskAlias` al nivel superior, `main.js` los pasa a `Cloud.reportDetected` y `reportDetected` guarda el info tal cual.
- **Ver pantalla remota (SOLO VER, SIN controlar).** Nueva vista «👁️ Ver pantalla remota» (botón en Inicio y sugerencia «Ver la pantalla de esta PC» en el chat «Solucionar problemas»). La PC comparte con «Compartir mi pantalla» (solo en la app de escritorio; genera un código de 6 dígitos; si tiene más de una pantalla puede elegir cuál) y el visor se une con el código o eligiendo una sesión activa de la lista; el video se ve en vivo en un `<video>`. La conexión es WebRTC solo-video con señalización por Firestore (colección nueva `sesionesRemotas`: código, offer/answer, candidatos ICE, estado esperando/activa/terminada) y solo STUN públicos de Google, sin TURN propio: si la red bloquea la conexión directa, la app lo dice claro («No se pudo conectar; la red bloquea la conexión directa.»). Seguridad (no negociable): NUNCA se crea un canal de datos ni se envía ningún evento de mouse/teclado — el visor no puede controlar nada (verificado en tests: `createDataChannel` no aparece en ningún sitio de la app). Consentimiento: la sesión solo se inicia al pulsar «Compartir mi pantalla» en la PC, y mientras comparte la PC muestra el aviso permanente «🔴 Tu pantalla está siendo vista por <nombre>» con botón «Detener»; al detener (cualquiera de los dos lados) se cierra el peer y la sesión queda `terminada` en Firestore. En el teléfono solo se puede unir a ver (compartir está deshabilitado con su aviso).
- Tests `tests/test20277.js`: **1258 aserciones, 1258 true / 0 false** (1195 heredadas + 63 nuevas 277A–277J: versión y gradle, validación y enlace AnyDesk, conectar en escritorio y teléfono con registro, botones en detectados y tarjeta con sus clics, código/config STUN/estados/documento/aviso, flujo completo compartir → unirse → video → detener con mocks de RTCPeerConnection, sin canal de control, consentimiento y cierre, enlace desde el chat, flujo detector → nube y reglas). Escritorio: `scripts/test-remoto-2.5.27.js`: **45 OK / 0 FAIL** (validación, lanzar en Windows con/sin exe, Linux con/sin handler, IDs inválidos, parsers viejos, main/preload y web sin canal de control); `scripts/test-solucionar-2.5.26.js` heredado: **140 OK / 0 FAIL** (ojo: el check «procesoDetalle node en Linux real» es flaky preexistente de 2.5.26, no de esta versión: solo pasa si hay otro proceso `node -e` vivo, porque el propio runner se reporta a systeminformation con el nombre del script; sin él da 139/1; la 2.5.27 no toca ese código). Humo `scripts/smoke-277-remoto.js`: **VEREDICTO OK** (Electron real con xvfb: versión, IPC AnyDesk real — ID inválido rechazado; vista remota; compartir real con getDisplayMedia y código + offer; unión real con ontrack y sesión `activa`; aviso de consentimiento con nombre; detener → `terminada`; chat enlaza; teléfono con compartir deshabilitado). Bundle de Firebase CON cambio (funciones nuevas en firebase.js), md5 `644f4dddfb52426a0504f5829403cccf`; `www/index.html` md5 `b401805304564c230b6bc9ed6af695c9`. Reglas de Firestore con `sesionesRemotas` y `conexionesAnydesk` publicadas por CLI y verificadas (segundo deploy: «already up to date»). Versión 2.5.27 visible en los 3 sitios de la app (login, Acerca de y resumen del chat); `versionCode 81` en `android/app/build.gradle`. Sin builds en esta entrega (APK, escritorio, Drive y GitHub los hace otro agente). Nada probado aún con datos reales: sesión remota real entre una PC con Windows y el teléfono en redes distintas, ID de AnyDesk en una PC real con AnyDesk instalado, el límite de TURN en redes restrictivas, visor en WebView del teléfono. En el sandbox el video no pudo fluir: el UDP en loopback está bloqueado a nivel de VM (verificado con un socket dgram de Node) y el ICE falló en ambos lados pese a intercambiarse los 4 candidatos de cada lado (señalización verificada de punta a punta); la app avisó correctamente que la red bloquea la conexión directa.

## 2.5.26 — 2026-12-04

- **«Solucionar problemas» con revisión EN VIVO estilo Claude Code (a petición de Gerardo: chat más listo, con revisión del sistema en tiempo real).** El chat ya no se queda con el diagnóstico inicial: tras diagnosticar, sigue revisando en vivo lo que hace falta y decide el siguiente paso según lo que encuentra (bucle de agente: decidir → revisar → leer el resultado → seguir). Si la CPU está al 92%, revisa qué proceso la está usando; si el proceso es chrome al 68%, revisa sus detalles; si la cola está parada, revisa los servicios. El chat muestra lo que está revisando («Revisando los procesos que más consumen…», «El proceso que más CPU usa es chrome (68%).») y resume con valores actuales («Revisión en vivo terminada (3 lectura(s)…»). El bucle está acotado: como máximo 4 rondas y 60 segundos por conversación, y nunca repite una revisión ya hecha. El usuario también puede pedirlo: botón «Revisa ahora mismo» o escribir «revisa ahora» / «revisa de nuevo» vuelve a diagnosticar con valores actuales y sigue el bucle. La IA decide la siguiente revisión con un prompt que trae el área, los hallazgos del diagnóstico y las lecturas en vivo que ya hay, más la lista fija de revisiones permitidas; si no hay clave de IA, si está ocupada o si falla, decide el decisor por reglas. Seguridad (no negociable): la IA NUNCA tiene acceso a una terminal ni ejecuta comandos arbitrarios. Las revisiones en vivo son una lista fija de consultas de SOLO LECTURA (métricas ahora mismo, procesos top, detalle de un proceso, servicios clave, red, disco, errores recientes, cola de impresión, programas de inicio); el escritorio rechaza cualquier id fuera de la lista sin ejecutar nada, y el detalle de un proceso solo acepta nombres simples de procesos que la app ya haya listado. Si la IA pide algo fuera de la lista, el chat lo dice claro («Eso no lo puedo revisar desde aquí: solo hago revisiones de solo lectura de esta lista… No ejecuto comandos ni abro una terminal.») y ofrece los pasos manuales. Los arreglos siguen pasando solo por los botones con confirmación (showConfirm) y UAC donde haga falta; un proceso del sistema (svchost, explorer…) nunca se ofrece cerrar solo. Se conserva todo lo de 2.5.25: las 9 áreas, la escalera, el cierre con «ya quedó», el respaldo por matcher sin clave de IA. En el teléfono el chat sigue guiando con pasos manuales (las revisiones en vivo solo existen en el escritorio; un escritorio viejo sin ellas avisa que hay que actualizarlo al pedir un refresco). En Linux, métricas, procesos, disco y red usan systeminformation; servicios y errores recientes solo funcionan en Windows. En escritorio, `detect.js` añade `revisarEnVivo()` con la lista fija (parsers y constructores PS exportados para pruebas; en Linux, métricas/procesos/disco/red reales) y `main.js`/`preload.js` exponen `window.Desktop.revisarEnVivo`. Corrección al fusionar datos en vivo: el detalle de un proceso trae su hora de arranque como `iniciado` (antes `inicio`, que pisaba el array de programas de inicio y rompía `solArreglos`; el test 276E lo cazó) y `solArreglos` ya no confía en el tipo de `datos.inicio`.
- Tests `tests/test20276.js`: **1195 aserciones, 1195 true / 0 false** (1142 heredadas + 53 nuevas 276A–276H: versión y gradle, decisor por reglas que itera según los hallazgos sin repetir, validación del parámetro de procesoDetalle, parser de la decisión IA en vivo con rechazo fuera de lista, bucle completo sin IA en orden con progreso y resumen, bucle acotado a 4 rondas, bucle con la IA (prompt en vivo + lecturas, resumen de la IA, terminal rechazada sin ejecutar), refresco a pedido por frase y por botón con valores actuales, teléfono sin revisiones en vivo, escritorio viejo con aviso de actualizar, hallazgos y textos en vivo, proceso del sistema que nunca se ofrece cerrar). Escritorio: `scripts/test-solucionar-2.5.26.js`: **140 OK / 0 FAIL** (107 heredadas + 33 nuevas: parsers nuevos, lista fija, cada revisión en Windows simulado y en Linux real, validación del parámetro, textos en una línea). Humo `scripts/smoke-276-solucionar.js`: **VEREDICTO OK** (bucle en vivo real en Electron con IPC simulado: red, servicios, errores, procesosTop → detalle chrome → disco; refresco sin repetir revisiones; escalera y cierre intactos). Bundle de Firebase SIN cambio (firebase.js no se tocó), md5 `c4fb1cce63c0d71ae96b1aee931ee740`; `www/index.html` md5 `6a80d983f3455da4ba8c1347f03e892d`. Versión 2.5.26 visible en los 2 sitios de la app (login y Acerca de); `versionCode 80` en `android/app/build.gradle`. Sin cambios de modelo de datos ni reglas de Firestore. APK 2.5.26 compilada y verificada: **15,854,630 B, md5 `50ca7358287d81b1de8215b12e6dd71d`, versionCode 80, apksigner-verified v2** (keystore permanente, CN=Gerardo Cruz Hernandez), instala sobre la 2.5.25. Nada probado aún en teléfono real ni contra Windows real: las revisiones en vivo solo se verificaron con salidas de PowerShell simuladas y con systeminformation real en Linux.

## 2.5.25 — 2026-12-04

- **«Solucionar problemas» más listo (a petición de Gerardo:
  «déjalo más listo»).** La IA ahora lleva la conversación: el
  prompt trae el HISTORIAL (últimos mensajes) + el estado actual
  (área, programa/impresora, último diagnóstico con sus hallazgos
  reales de ESTA computadora, arreglos ya intentados) y la IA devuelve
  una decisión estructurada (área + pregunta de aclaración). Si no hay
  clave de IA, si la IA está ocupada o si falla, el chat sigue
  funcionando con el matcher ampliado. La IA nunca ejecuta arreglos:
  solo decide área/pregunta; los arreglos siguen pasando por los
  botones + confirmación. El matcher tolera faltas de ortografía
  (Levenshtein: «imprezora», «lentaa», «interne») y formas variadas de
  decir lo mismo. Seis intenciones nuevas, cada una con su diagnóstico
  (en escritorio donde sea posible) o guía manual (teléfono/Linux):
  sin internet/Wi-Fi (adaptadores, IP, puerta de enlace, ping al router
  y a internet, DNS; arreglos: renovar IP, limpiar DNS, reiniciar
  adaptador), sin sonido (dispositivos de audio, servicio de audio;
  arreglo: reiniciar el servicio), pantalla azul o reinicios (últimos
  eventos 1001 y minidumps, con el código; sin arreglo automático:
  pasos manuales con mdsched.exe), inicio lento (tiempo de arranque y
  programas de inicio; arreglo: desactivar inicio), posible
  virus/malware (antivirus, protección en tiempo real, definiciones;
  arreglos: actualizar definiciones, activar protección, escaneo
  rápido) y pantalla negra (tarjeta de video y monitores; sin arreglo
  automático: atajo Windows + Ctrl + Mayús + B y pasos manuales).
  Escalera de soluciones: el chat lleva registro de los arreglos ya
  intentados; «sigue igual» ofrece el SIGUIENTE paso y nunca repite
  uno fallido (tampoco uno que falló al ejecutarse); «ya quedó» cierra
  la conversación («¡Qué bueno! ¿Algo más?»); «era la otra
  impresora/programa» corrige la entidad y vuelve a diagnosticar;
  «¿y ahora qué hago?» ofrece el siguiente paso. Sugerencias rápidas:
  se mantienen las 3 y se agregan sin internet, sin sonido y pantalla
  azul. Seguridad intacta: TODOS los arreglos (viejos y nuevos) piden
  confirmación (modal `showConfirm`, nunca diálogos nativos); solo
  acciones seguras y reversibles; nunca se borran archivos del usuario;
  lo que necesita administrador usa UAC; el resumen para compartir
  sigue igual. En escritorio, `detect.js` añade las 6 áreas a
  `diagnosticarProblemas()` y los 7 arreglos nuevos a
  `solucionarProblemas()` (parsers y constructores PS exportados para
  pruebas; en Linux, internet usa systeminformation y el inicio lento
  no se mide; sonido/pantalla azul/virus/pantalla negra solo funcionan
  en Windows y lo dicen claro). `main.js`/`preload.js` no cambian.
- Tests `tests/test20275.js`: **1142 aserciones, 1142 true / 0
  false** (1080 heredadas + 62 nuevas 275A–275H: versión y gradle,
  matcher nuevo con faltas de ortografía, IA con historial y estado
  — clasifica, pregunta, sigue al responder y cae a aclaración si la
  IA falla —, escalera completa, cierre y corrección de entidad,
  diagnósticos de las 6 áreas nuevas, guías en teléfono, escritorio
  simulado con internet, los 7 arreglos nuevos con confirmación y sin
  repetir fallidos, y las 3 sugerencias nuevas). Escritorio:
  `scripts/test-solucionar-2.5.25.js`: **107 OK / 0 FAIL** (60
  heredadas + 47 nuevas: parsers nuevos, las 6 áreas con PowerShell
  simulado, cada arreglo nuevo, UAC y Linux);
  `scripts/test-solucionar-2.5.24.js` heredado: **60 OK / 0 FAIL**;
  `scripts/test-detect-checks.js` heredado: **473 pasaron, 0
  fallaron**. Bundle de Firebase SIN cambio (firebase.js no se tocó),
  md5 `c4fb1cce63c0d71ae96b1aee931ee740`; `www/index.html` md5
  `881d2a60c4b9fec0220876931e5f184f`. Versión 2.5.25 visible en los 2
  sitios de la app (login y Acerca de); `versionCode 79` en
  `android/app/build.gradle`. Sin cambios de modelo de datos ni reglas
  de Firestore. APK 2.5.25: **pendiente de compilación por el agente
  de build** (nada probado aún en teléfono real ni contra Windows
  real: los diagnósticos y arreglos nuevos solo se verificaron con
  salidas de PowerShell simuladas).

## 2.5.24 — 2026-12-04

- **«Solucionar problemas» ahora es un CHAT (a petición de Gerardo).**
  En Inicio hay una tarjeta nueva «🛠️ Solucionar problemas» que abre
  un chat dentro de la app: el usuario escribe el problema con sus
  palabras («la compu está lenta», «no imprime», «no abre Word») y el
  chat responde, pregunta lo que necesita, corre los diagnósticos y
  ofrece los arreglos como botones dentro del chat. Al abrirlo muestra
  las 3 sugerencias rápidas («Mi PC está lenta», «No funciona la
  impresora», «No abre un programa»). La intención se entiende con un
  matcher por palabras clave; si el matcher no reconoce el mensaje, el
  chat pregunta a la IA (Gemini primero, DeepSeek de respaldo, la misma
  `askAI` de la app con las claves de Firestore) solo para clasificarlo
  en lenta/impresora/programa/otra, y si tampoco hay IA pide
  aclaración. Preguntas de aclaración: «¿Qué programa no abre?» si
  falta el nombre, «¿la impresora es de red o USB?» si falta la
  conexión. Diagnóstico por área, en lenguaje claro: PC lenta (CPU,
  RAM, espacio libre, programas de inicio, tamaño de temporales);
  impresora (cola de impresión, instaladas, predeterminada, estado sin
  conexión/error, trabajos atorados); programa (instalado, proceso
  atorado, acceso directo roto, ubicación de instalación). Arreglos
  seguros como botones del chat: limpiar temporales (solo %TEMP%),
  desactivar inicio (HKCU; HKLM solo avisa con pasos manuales), vaciar
  papelera (opcional), reiniciar cola de impresión, poner
  predeterminada, limpiar trabajos atorados, página de prueba, cerrar
  proceso atorado, abrir la ubicación de instalación y guía de
  reparación con pasos manuales. Seguridad: TODOS los arreglos piden
  confirmación (modal `showConfirm`, nunca diálogos nativos); solo
  acciones seguras y reversibles; nunca se borran archivos del usuario;
  lo que necesita administrador usa UAC (como el cambio de contraseña);
  si algo no se puede hacer desde la app, el chat lo dice con los
  pasos manuales. En el teléfono el chat guía con pasos manuales (no
  puede revisar ni arreglar la PC); en el escritorio corre diagnóstico
  y arreglos de verdad por `window.Desktop` (detect.js). El chat vive
  solo en la sesión: nada se guarda ni se manda a la nube. Resumen de
  resultados compartible por WhatsApp/correo, como los demás reportes.
- Tests `tests/test20274.js`: **1080 aserciones, 1080 true / 0
  false** (1041 heredadas + 39 nuevas 274A–274H: versión y gradle,
  matcher de los 3 problemas, extracción del programa, preguntas de
  aclaración y guía en teléfono, diagnósticos de las 3 áreas, arreglos
  con confirmación — al decir que no, ningún cambio —, Desktop
  simulado, sugerencias y resumen para compartir). Bundle de Firebase
  SIN cambio (firebase.js no se tocó), md5
  `c4fb1cce63c0d71ae96b1aee931ee740`; `www/index.html` md5
  `d3f65135b2ddd1ee28d4522901046cc9`. Versión 2.5.24 visible en los 2
  sitios de la app (login y Acerca de); `versionCode 78` en
  `android/app/build.gradle`. Sin cambios de modelo de datos ni reglas
  de Firestore. APK 2.5.24: **15,841,066 B, md5
  `93bb952c54e45606c41496a72e0dd4bc`, versionCode 78, versionName 2.5.24**,
  firmada con el keystore permanente (apksigner v2, 1 firmante, SHA-256
  `a82a9e169534b69d910aee12496c9abe6457744b679cdf75203ac03f82fa9c42`).
  Humo 274 (`scripts/smoke-274-solucionar.js`): **VEREDICTO OK**.

## 2.5.23 — 2026-12-01

- **Firma de la Carta Responsiva también más abajo en la página 2
  del PDF.** A petición de Gerardo («Puede ser en ambas hojas»): el
  bloque «NOMBRE Y FIRMA DEL USUARIO» de la página 2 baja igual que
  el de la página 1 — la línea pasa de y0+30 a y0+85 y el hueco
  limpio título→línea pasa de ~20 pt (7 mm) a 75 pt (26,5 mm) en
  ambas hojas, con espacio para firmar a mano también el texto
  legal; el nombre sigue 6 pt bajo la línea en cada hoja. Medido en
  el PDF renderizado (caso 2 equipos, folio 00042): página 1 título
  ytop 326, línea ytop 411 (sin cambio respecto a 2.5.22); página 2
  título ytop 540, línea ytop 625, última línea del texto legal en
  ytop 515 (25 pt antes del título, sin solape) y el bloque termina
  en ytop 638 de 720 útiles. El PDF sigue en 2 páginas con 1, 10 y
  20 equipos (línea p1 en 395 / 539 / 699; línea p2 siempre en 625);
  no hizo falta compactar el texto legal, que queda verbatim. El
  resto del formato queda igual: folio, logo Lapi, tabla Código
  FO-SI-10, cajas con borde (Área y Jefe Directo en cajas
  separadas), encabezado verde #9BBB59. El Acuse no se tocó
  (1 página, sin folio) ni el botón Imprimir.
- Tests `tests/test20273.js`: **1041 aserciones, 1041 true / 0
  false** (1026 heredadas + 15 nuevas 273A–273E: versión y bundle,
  firma en ambas hojas con hueco 75 pt, sin solape con el texto
  legal, 1/10/20 equipos, formato y acuse intactos). La serie 272B
  heredada se actualizó a la nueva posición de la firma p2 (línea
  625, hueco bruto 85 / limpio 75). Bundle de Firebase SIN cambio
  (firebase.js no se tocó), md5
  `c4fb1cce63c0d71ae96b1aee931ee740`; `www/index.html` md5
  `72c96b7637ea31817d1468ff6ceb447e`. Versión 2.5.23 visible en los
  2 sitios de la app (login y Acerca de); `versionCode 77` en
  `android/app/build.gradle`. Sin cambios de modelo de datos ni
  reglas de Firestore. APK construida tras el parche: 15,833,170 B,
  md5 `bee049a4b0225cd7ef9e7fafb1c0facc`, apksigner v2 OK, 1
  firmante (keystore permanente, alias checklist); escritorio
  2.5.23 con los mismos números en el `docs/CHANGELOG.md` del
  repo desktop.

## 2.5.22 — 2026-12-01

- **Firma de la Carta Responsiva más abajo (página 1 del PDF).** A
  petición de Gerardo («poner la firma más abajo para dar más espacio
  a la firma de la responsiva»): el bloque «NOMBRE Y FIRMA DEL
  USUARIO» baja 14 pt y la línea de firma queda a y0+85 (antes
  y0+30). Medido en el PDF renderizado (caso 2 equipos, folio
  00042): antes título ytop 312, línea ytop 342, hueco limpio
  título→línea ~20 pt (7 mm) y tabla→línea 36 pt (12,7 mm);
  después título ytop 326, línea ytop 411 (+69 pt), hueco limpio
  título→línea 75 pt (26,5 mm, dentro del objetivo 25–35 mm) y
  tabla→línea 105 pt (37,0 mm); el nombre sigue 6 pt bajo la línea.
  Con 1 equipo: título 310, línea 395, mismo hueco de 75 pt. Con
  10 y con 20 equipos el PDF sigue en 2 páginas (con 20, línea en
  ytop 699); el tope baja de 24 a 20 equipos por página 1, caso
  irreal en la práctica. La firma de la página 2 NO se tocó
  (título 540, línea 570, hueco 30, render de p2 byte-idéntico al
  de 2.5.21) y el resto del formato queda igual: folio, logo Lapi,
  tabla Código FO-SI-10, cajas con borde (Área y Jefe Directo en
  cajas separadas), encabezado verde #9BBB59, texto legal verbatim.
  El Acuse no se tocó (1 página, sin folio).
- Tests `tests/test20272.js`: **1026 aserciones, 1026 true / 0
  false** (1013 heredadas + 13 nuevas 272A–272E: versión y bundle,
  posición de la firma medida, formato intacto, 1/10/20 equipos,
  acuse intacto). Nota de build: el chequeo heredado 271A fijaba
  `versionCode 75` junto a `versionName "2.5.22"`, imposible de
  cumplir tras el bump a 76; se corrigió el literal del test a 76
  y la suite quedó 1026/0. Bundle de Firebase SIN cambio
  (firebase.js no se tocó), md5
  `c4fb1cce63c0d71ae96b1aee931ee740`; `www/index.html` md5
  `f7de613d851f0210163b3fa95ec8f408`. Versión 2.5.22 visible en los
  2 sitios de la app (login y Acerca de). Sin cambios de modelo de
  datos ni reglas de Firestore.
- APK 2.5.22: versionCode 76, 15,833,046 B, md5
  `a04172b7b07a4b96bfc9b023a52b4451`, apksigner v2 OK, 1 firmante
  (SHA-256 `a82a9e169534b69d910aee12496c9abe6457744b679cdf75203ac03f82fa9c42`).

## 2.5.21 — 2026-11-26

- **Botón «🖨️ Imprimir» arreglado de raíz en el teléfono (Carta y
  Acuse).** Causa real: la 2.5.20 abría el PDF en un iframe oculto y
  llamaba a `contentWindow.print()`, pero el WebView de Android
  (Capacitor) ignora `window.print()` y no renderiza PDFs en iframes:
  era un no-op silencioso, sin error, por eso «no hacía nada».
  Ahora `imprimirPdfDoc()` tiene 3 rutas: (1) en Android/iOS nativo
  guarda el PDF con Filesystem (CACHE) y lo imprime con el plugin
  nuevo `@capgo/capacitor-printer` 8.1.11 (`Printer.printPdf`, que usa
  el PrintManager de Android y abre el diálogo de impresión del
  sistema); (2) si el plugin no está o falla, abre el PDF guardado
  con FileOpener (el visor de PDF del sistema, que sí tiene Imprimir)
  y si tampoco hay visor lo comparte con Share; en el teléfono NUNCA
  se usa el iframe; (3) en escritorio (Electron) y navegador se
  conserva el iframe oculto + `window.print()`, que ahí sí funciona.
  Se descartaron: el plugin Cordova de katzer (0.8.0, sin actualizar
  desde 2022, librerías Android obsoletas, no pensado para Capacitor
  8) y el plugin de Capawesome (de pago, solo para suscriptores).
  El plugin quedó registrado en Android (`com.capgo.printer.
  PrinterPlugin` en `capacitor.plugins.json`, vía `npx cap sync`) y
  su JS en `www/cap-plugins/printer-plugin.js`. La impresión en una
  impresora física real sigue pendiente de prueba por Gerardo.

## 2.5.20 — 2026-11-26

- **Sin duplicados en «Cartas guardadas» (y «Acuses guardados»).**
  Causa real, 3 vías: (a) la suscripción de la nube llegaba entre el
  `crearCarta`/`crearAcuse` y el `push` local, y el push
  incondicional metía la 2ª copia con el MISMO id (el `merge*` solo
  dedupaba si la copia local ya estaba en el array); (b) doble toque
  en Guardar: dos `crear*` concurrentes creaban dos documentos con
  el mismo folio; (c) el `crear*` fallaba DESPUÉS de escribir en la
  nube y el respaldo local tomaba un id nuevo, así que el reintento
  con `upsert` dejaba un 2º documento con el mismo folio. Corrección:
  `dedupeDocs()` por id (gana la copia no pendiente) y por folio
  (mismo folio = mismo documento), aplicado en `merge*`, al guardar
  (dedupe en vez de push), al cargar local y al renderizar; y guarda
  en curso (`cartaGuardando`/`acuseGuardando`) que bloquea el doble
  toque. UN documento = UNA entrada por todos los caminos.
- **El Acuse de Recibo NO lleva folio (corrección de 2.5.18).**
  Gerardo confirmó que el formato original del Acuse no tiene folio:
  se quitó la línea «FOLIO: …» del PDF, el campo del formulario, la
  asignación/consumo de folio al abrir (ni nube ni local) y el folio
  de la tarjeta y de los textos de WhatsApp/correo. El PDF ignora el
  folio aunque un documento viejo lo traiga. `crearAcuse` en
  `firebase.js` ya no pide `asignarFolioAcuse()` cuando no se le pasa
  folio (antes gastaba un número que nadie veía); la función y las
  reglas de `config/foliosAcuse` se quedan como están, sin tocar.
  La Carta SÍ conserva su folio en todos lados (formulario, PDF,
  tarjeta, textos).
- **Botón «🖨️ Imprimir» en Carta y Acuse** (formulario y lista de
  guardados): `imprimirPdfDoc()` abre el PDF generado en un iframe
  oculto y llama a `print()` en su ventana, lo que abre el diálogo
  de impresión del sistema (WebView del teléfono y Electron de
  escritorio); si el iframe no puede imprimir, usa `window.print`
  como respaldo. La impresión en una impresora física real sigue
  pendiente de prueba por Gerardo.
- Tests `tests/test20270.js`: **996 true / 0 false** (serie 270;
  nuevas 270A–270F: versión y bundle nuevo, dedupe sin duplicados,
  doble Guardar no duplica, Acuse sin folio de extremo a extremo +
  Carta con folio, Imprimir en formulario y en tarjeta; 268D/268E/
  268F y 269E actualizadas al Acuse sin folio). Bundle de Firebase
  NUEVO (firebase.js cambió: `crearAcuse` sin folio), md5
  `c4fb1cce63c0d71ae96b1aee931ee740`; `www/index.html` md5
  `d0ae3c865687cd54bc33cd62410ebf31`. Humo
  `scripts/smoke-270-formatos.js` (escritorio): Acuse sin folio,
  Carta con folio, Imprimir crea el iframe oculto del PDF y llama a
  print() (contado 1 en Acuse y 2 en Carta; el diálogo nativo se
  sustituye por un stub en el humo porque en Electron bloquearía el
  renderer — el primer intento se colgó en 5c y se corrigió el humo,
  no la app).
- APK versionCode 74, 15,813,825 B, md5
  `85946f4d3036c4aa5fe1726b193d9b81` (firma permanente, apksigner: v2,
  1 firmante, SHA-256 del keystore `a82a9e16…`). Escritorio 2.5.20:
  AppImage 123,362,968 B md5 `bab27815ce68af02beba344e55dce80e`;
  .deb 97,158,716 B md5 `45ac0511c8d10261eface4e3625d45c0`; .rpm
  86,226,153 B md5 `254e0eee30374ae9a7e71a553adc2639`; Windows
  portable .exe 99,177,929 B md5
  `367e3ad518206ab99274ed21281bf1bd` y su ZIP 99,173,499 B md5
  `ac3e0f7b8f8706a9f572001f4e1c0ba8`; app.asar md5
  `54722be8af69d643769b8cabb986ea7f`, modo 644 en los tres paquetes
  Linux (y el mismo app.asar dentro del .exe Windows). Humo
  `scripts/smoke-270-formatos.js`: VEREDICTO OK (también como
  usuario `nobody` sobre el AppImage extraído, viva 33 s sin errores
  de acceso a app.asar; el error `synapse is not defined` en consola
  es preexistente desde 2.4.0, no es de esta versión).

## 2.5.19 — 2026-11-25

- **PDF de la Carta Responsiva: Área y Jefe Directo ya no van
  juntos.** Antes el PDF ponía «Área: Jefe Directo» en UNA sola
  celda con los dos valores unidos; ahora son DOS cajas apiladas,
  cada una con su borde visible y su valor («Área:» y «Jefe
  Directo:»), como las demás del formato FO-SI-10. El formulario ya
  tenía los campos por separado; la corrección es solo el layout del
  PDF (misma función `cajaCampo()`). Todo lo demás igual: cajas con
  borde, tabla verde #9BBB59, texto legal verbatim, 2 páginas.
- **Reglas de Firestore PUBLICADAS con la CLI.** `firebase deploy
  --only firestore:rules` (desde `~/workspace/android/firebase-cli/`,
  con el shim LD_PRELOAD) terminó con «✔ firestore: released rules
  firestore.rules to cloud.firestore»: las reglas de `acuses`,
  `cartas`, `config/foliosCarta` y `config/foliosAcuse` ya están en
  la consola desde 2.5.19, así que el guardado en nube ya no
  debería dar `permission denied`. Es lo que causaba el aviso «No
  se pudo guardar la carta en la nube. Revisa tu conexión.» de la
  captura.
- **Aviso de guardado según la causa real (Carta y Acuse).**
  `mensajeErrorNube()`: `permission-denied` → avisa que faltan las
  reglas en la consola de Firebase; sin red / `unavailable` → «Sin
  conexión: se guardó en el teléfono»; cualquier otro error →
  muestra su código. Nada de mensaje genérico.
- **Respaldo local con reintento automático.** Cuando la nube falla,
  la carta/acuse queda guardada EN EL TELÉFONO (mismo folio,
  `pendienteSync: true` en `localStorage`, nunca viaja a la nube)
  y aparece en la lista marcada «⏳ Pendiente de sincronizar». La
  app la reintenta SOLA al abrir la vista y al recuperar conexión
  (listener `online`), y cada tarjeta pendiente tiene su botón
  «🔄 Reintentar». El reintento usa `upsert` con el mismo id y
  folio: el folio no se duplica al sincronizar.
- **Barra superior sin repetir: solo «Inicio» y «Equipo».** Se
  eliminaron las pestañas del medio (Por preparar, Recibir renta,
  Entrega Renta, Mantenimientos y Usuarios). Las 7 tarjetas grandes
  de Inicio NO se tocan: son la vía para entrar a cada sección.
  Usuarios (solo admin) se abre ahora desde el botón
  «👥 Usuarios» de la barra de sesión; la vista y su lógica no
  cambiaron. La navegación se verificó en todas las vistas
  (tarjetas, «Volver a Inicio» y pestaña Equipo). El asunto del
  correo «Reporte de problema» ahora dice Serie 269.
- Tests `tests/test20269.js`: **968 true / 0 false** (serie 269;
  nuevas 269A–269G: versión y bundle sin cambio, aviso según la
  causa, respaldo local pendiente, reintento sin duplicar folio,
  reintento automático al abrir la vista, barra solo Inicio/Equipo).
  Bundle de Firebase SIN cambio (firebase.js intacto), md5
  `9d4f0a81f3108d0f92f50f08fc48c752`; `www/index.html` md5
  `97917c56481ed4a7d913505195a5ac0a`. APK versionCode 73,
  15,812,461 B, md5 `61be26f415ae4cdefe03e88324cfd972` (firma
  permanente, apksigner: v2, 1 firmante). Escritorio 2.5.19:
  AppImage 123,363,092 B md5 `664ec5573f74f1acb5737d4ac7976254`;
  .deb 97,156,812 B md5 `e35981cc3649cdf52ac7ba66df752175`; .rpm
  86,220,697 B md5 `8e082ca0cc836929ff84eb4deb6755b3`; Windows
  portable .exe 99,175,886 B md5
  `b62f177679407a72730cd2025240103f` y su ZIP 99,168,580 B md5
  `6d683fbd1513e0e86fd461a6ec3ca733`; app.asar md5
  `3cb435c866099427189cd331654a2c8b`, modo 644 en los tres
  paquetes Linux. Humo `scripts/smoke-269-formatos.js`:
  VEREDICTO OK (también como usuario `nobody` sobre el AppImage
  extraído, viva 30 s sin errores de acceso a app.asar).

## 2.5.18 — 2026-11-25

- **PDF de la Carta Responsiva: campos del solicitante ahora con
  cajas con borde visible, como en la imagen de referencia
  (FO-SI-10 en el visor PDF del teléfono).** Cada campo en su celda
  con borde: a la izquierda Nombre, Número, Sucursal y Puesto en 4
  cajas apiladas; a la derecha Ip de Red (caja de 2 filas de alto) y
  «Área: Jefe Directo» (Área + Jefe Directo en una sola celda);
  Observaciones como caja larga de ancho completo con borde.
  Seguridad / Fecha / FOLIO ahora en una sola línea (como el
  original) y títulos «DATOS DEL SOLICITANTE» y «Exclusivo de
  Sistemas» centrados. La tabla «Exclusivo de Sistemas» se verificó
  contra la imagen: verde #9BBB59 con sus divisores verticales.
  Comparación visual del PDF generado (render a 130 dpi) contra la
  imagen de referencia: coinciden encabezado, cajas, tabla verde y
  NOMBRE Y FIRMA en p. 1; p. 2 con RESPONSABILIDADES intacta. El
  Acuse se re-verificó con el mismo criterio: PARA / DE / ANEXO sin
  borde (así es el formato original) y tabla RECIBE con bordes.
  «Rosa Blanca» en Sucursal es solo el ejemplo de la imagen, no se
  prellena.
- **Folio automático AL ABRIR en ambas formas.** La Carta ya no
  asigna el folio al guardar: al abrir el formulario ya trae su
  folio (misma transacción, `config/foliosCarta`). El Acuse ahora
  tiene folio: nueva secuencia independiente con transacción de
  Firestore (`config/foliosAcuse`); se ve en el formulario (campo
  de solo lectura) y en el PDF, arriba a la derecha bajo la fecha.
  Si el formulario se abandona sin guardar, el folio queda
  consumido (hueco en la numeración) — comportamiento normal de
  folios, sin lógica de devolución. El folio se muestra en las
  tarjetas de guardados, en los textos de WhatsApp/correo y en los
  avisos («Acuse guardado con folio …» / «Carta guardada con folio
  …»).
- **firestore.rules con el contador nuevo.** Regla
  `config/foliosAcuse` (espejo de `foliosCarta`). ⚠️ El archivo de
  reglas que se entrega incluye TODO (acuses, cartas, ambos
  contadores) porque **Gerardo todavía NO ha pegado las reglas de
  2.5.16 en la consola**: el guardado en nube sigue dando
  `permission denied` hasta pegarlas.
- Tests `tests/test20268.js`: **952 true / 0 false** (serie 268;
  nuevas 268A–268F: cajas con borde en el PDF de la Carta, folio al
  abrir en ambas formas, secuencias independientes, folio consumido
  al abandonar, regla del contador nuevo). Bundle de Firebase
  reconstruido, md5 `9d4f0a81f3108d0f92f50f08fc48c752`. APK
  versionCode 72, 15,810,673 B, md5
  `4d2ba438c6758f08e4a24b644454068d`, firma permanente verificada
  con apksigner.

## 2.5.17 — 2026-11-25

- **PDF del Acuse Sistemas corregido para verse IGUAL que el formato
  real.** El PDF de la 2.5.16 era una tablita simple sin logo, sin
  título, sin línea naranja y con la fecha en formato inglés. Ahora,
  de 1 página carta: logo Lapi real arriba a la izquierda (recortado
  del encabezado del docx de la Carta Responsiva —
  `www/assets/logo-lapi.jpg`, 276×161 px, también incrustado en
  base64 en `index.html` para que el PDF lo lleve sin fetch;
  compartido entre Acuse y Carta), título «ACUSE DE RECIBO» en
  negrita 22 pt gris oscuro dentro de un rectángulo gris claro,
  línea horizontal NARANJA de 2.5 pt bajo el encabezado, fecha
  alineada a la derecha en español largo («30 de Octubre de 2026»),
  bloque PARA / DE en negrita cursiva 24 pt con los valores desde
  x=170 (~28% del ancho) y mucho espacio vertical entre filas,
  ANEXO en texto normal 14 pt con el valor en negrita cursiva
  SUBRAYADO, y tabla RECIBE de ancho completo con encabezado gris
  #BFBFBF y «RECIBE:» centrado en negrita y 3 filas altas (54 pt)
  con las etiquetas (Nombre / Fecha / Firma) en gris y las celdas
  blancas vacías para escribir a mano. Comparación visual del PDF
  generado (render a 150 dpi) contra la captura del formato real:
  logo, título, línea, fecha, layout PARA / DE / ANEXO y tabla
  RECIBE coinciden.
- **Fecha en español largo en toda la app.** `fmtFechaLarga` ahora
  devuelve día sin cero inicial + «de» + mes CON MAYÚSCULA + «de» +
  año («25 de Noviembre de 2026»); afecta la fecha del Acuse, la
  «Fecha de solicitud:» de la Carta y los títulos de las tarjetas de
  guardados.
- **Carta Responsiva re-verificada y corregida contra el docx
  original.** Logo Lapi en imagen en el encabezado (antes solo
  texto); tabla Código con líneas internas y etiquetas/valores en
  negrita (antes sin rejilla interna); encabezado «Exclusivo de
  Sistemas» en verde #9BBB59 (antes gris); anchos de columna según
  el original (Modelo/Marca 117 pt, Número de serie/Concepto
  153 pt); campo nuevo «Área» en el formulario y en DATOS DEL
  SOLICITANTE (antes no existía). El PDF sigue en 2 páginas carta:
  encabezado FO-SI-10 con folio, tabla de equipo, NOMBRE Y FIRMA
  DEL USUARIO en p1 y las RESPONSABILIDADES VERBATIM en p2.
  Comparación visual del PDF generado contra el docx original:
  coincide.
- Versión 2.5.17 / versionCode 71. El bundle de Firebase no cambió
  (mismo md5 `d8ad9d102d13ef69925d7bdab65b9e33`). Tests:
  `tests/test20267.js`, **937 true / 0 false** (serie nueva 267A–267F:
  logo, fecha, línea naranja, RECIBE gris, Carta verde/Área).
  ⚠️ Las reglas de Firestore de la 2.5.16 siguen sin publicarse:
  Gerardo las pega en la consola de Firebase antes de que el guardado
  en la nube funcione.

## 2.5.16 — 2026-11-25

- **Dos formularios nuevos con PDF: «Acuse Sistemas» y «Carta
  Responsiva» (FO-SI-10).** Dos botones en Inicio (grid, patrón
  Responsiva): «📄 Acuse Sistemas» (dark) y «📑 Carta Responsiva»
  (green); dos vistas nuevas `viewAcuse` y `viewCarta` (formulario +
  lista de guardados con PDF / WhatsApp / Correo / Eliminar + volver),
  sin tabs nuevas. Cada guardado se reabre tocándolo (carga sus datos
  en el formulario para reimprimir o compartir) y se elimina con
  confirmación (admin o dueño). Sin nube los guardados van a
  localStorage; con nube van a Firestore (colecciones nuevas `acuses`
  y `cartas`, documento `{creadoPor, creadoPorNombre, creadoEn,
  datos}`; la carta además lleva `folio`) y la lista llega por
  suscripción (cada técnico ve los suyos, el admin todos).
- **Acuse:** campos Fecha (por defecto hoy), Para*, De*, Anexo
  (opcional). Empieza vacío (los datos del ejemplo — Beatriz Garduño
  Dominguez RH - Revolución, SISTEMAS, Documentacion, Septiembre 01,
  2026 — no se prellenan). PDF de 1 página carta: fecha arriba en
  formato «Septiembre 01, 2026» (mes en español, día a 2 dígitos, año;
  formateador nuevo `fmtFechaLarga`), tabla PARA / DE / ANEXO con
  etiquetas en negrita y bloque RECIBE con Nombre / Fecha / Firma en
  blanco para llenar a mano. Para y De obligatorios (en rojo si
  faltan). Sin folio.
- **Carta:** campos Fecha de solicitud (por defecto hoy), Folio (solo
  lectura, «Se asigna al guardar»), Nombre del colaborador*, Número de
  colaborador, Sucursal, Puesto, Jefe Directo, Ip de Red (vacío por
  defecto, no se auto-llena) y Observaciones; equipo como tabla con
  filas que se agregan/quitan (Modelo, Marca, Número de serie,
  Concepto). Obligatorios: nombre del colaborador y al menos 1 fila
  con Modelo o Número de serie. El folio (5 dígitos) se asigna al
  GUARDAR con transacción nueva `asignarFolioCarta()` en
  `config/foliosCarta` (empieza en 1, espejo de `asignarFolio()`); en
  modo local, contador en localStorage. PDF de 2 páginas carta como el
  original: p1 encabezado fijo con texto (Lapi grande + «Laboratorio
  Médico» + título centrado + tabla Código: FO-SI-10, Versión: 3,
  Fecha de actualización: 25-sep-23, Página: 1 de 2 — no hay asset de
  logo Lapi en el repo), «Seguridad de la Información» + Fecha de
  solicitud + FOLIO, DATOS DEL SOLICITANTE, tabla «Exclusivo de
  Sistemas» (una fila por equipo) y NOMBRE Y FIRMA DEL USUARIO; p2
  (Página: 2 de 2) título RESPONSABILIDADES DEL USUARIO RESGUARDATARIO
  + el texto legal VERBATIM del docx (8 párrafos, con sus rarezas de
  puntuación) + firma final. Los PDFs reusan el modelo de ops de
  `buildPdfMant` y el guardado/compartido de `sharePdfMant`
  (`guardarPdfCapacitor` + share web + descarga; el correo descarga el
  PDF y abre mailto con el texto).
- **Reglas nuevas en `firestore.rules` (acuses, cartas y
  `config/foliosCarta`, espejo del patrón de responsivas/folios; get NO
  público, no hay página pública para estos formatos). ⚠️ Las reglas
  NO se publicaron por CLI desde el sandbox
  (firebaserules.googleapis.com inalcanzable): hay que pegarlas en la
  consola de Firebase antes de que los acuses/cartas se puedan guardar
  (sin eso darán permiso denegado).**
- `firebase.js`: funciones nuevas `asignarFolioCarta`, `crearAcuse`,
  `subscribeAcuses`, `upsertAcuse`, `deleteAcuse`, `getAcuse`,
  `crearCarta`, `subscribeCartas`, `upsertCarta`, `deleteCarta`,
  `getCarta` + exports en `window.Cloud`. Bundle reconstruido con
  `pnpm build:cloud`: md5 `d8ad9d102d13ef69925d7bdab65b9e33` (508 719 B);
  `npx cap sync` aplicado (mismo bundle en Android e iOS).
- Tests `test20266.js`: **926 true / 0 false** (903 de 2.5.15 + 23
  nuevas de la serie 266 en 12 casos: acuse vacío por defecto, fecha
  «Septiembre 01, 2026», PDF del acuse con PARA/DE/ANEXO/RECIBE,
  validación de obligatorios, carta con folio de 5 dígitos vía
  `crearCarta` (transacción mockeada), filas de equipo agregar/quitar,
  PDF de carta FO-SI-10 con encabezado + campos + tabla de equipos +
  fragmento VERBATIM de responsabilidades + 2 páginas, visibilidad
  propia vs admin, reabrir/eliminar, compartir PDF por WhatsApp/correo
  y folio local 00001/00002). El parche web y el de tests son
  reproducibles (`tests/patch_20266_web.py`, `tests/patch_20266_test.py`).
- APK 2.5.16 (versionCode 70) pendiente de compilar; tampoco se subió
  nada a Drive ni a GitHub.

## 2.5.15 — 2026-11-19

- **Vista «Responsiva»: «Enviar formulario en blanco» al número de
  WhatsApp configurado.** El botón `#btnRespBlanco` ahora lee el
  número del campo «Número de WhatsApp para enviar el formulario»
  (`#fResp-wa`) en el momento de pulsar y, si es válido, abre
  `wa.me/<número>?text=` con el mismo mensaje de invitación y el
  enlace `responsiva.html?id=…` (normalizador `mantWaNumber`: 10
  dígitos → prefijo 52; un número ya con 52 se respeta; espacios y
  guiones se quitan). Si el campo está vacío o el número no es válido
  (menos de 10 dígitos), mantiene el comportamiento anterior: abre
  `wa.me/?text=` para elegir contacto y avisa con «No hay número de
  WhatsApp configurado, elige el contacto». Con número avisa
  «Responsiva creada, enviada al número de WhatsApp.». Cómo se guarda
  el número y el envío directo del formulario del técnico NO cambian.
  Nada más cambia: ni `responsiva.html`, ni `firebase.js`, ni
  `firestore.rules`, ni el flujo de archivar/ver anteriores. El bundle
  de Firebase NO cambia esta vez: md5 `f9c4918d91bfbf4057433c43c54d708a`
  (506 932 B), mismo en APK y escritorio.
- Tests `test20265.js`: **903 true / 0 false** (896 de 2.5.14 + 7
  nuevas de la serie 265: versión 2.5.15 y bundle sin cambio, número
  con 52, número inválido cae al chooser, número con espacios y
  guiones se normaliza, el envío directo sigue igual). Los tests 263C
  (ahora con número: wa.me/525512345678) y 264B (ahora con el campo
  vacío: chooser + toast) se actualizaron al comportamiento nuevo.
  Detector tests sin cambios: 473/0. Smoke-265 VEREDICTO OK (clics
  reales en Electron: con número abre wa.me/525512345678 con la
  invitación y el enlace; sin número abre el chooser con el toast).
  El parche web y el de tests son reproducibles
  (`tests/patch_20265_web.py`, `tests/patch_20265_test.py`).
- APK 2.5.15 (versionCode 69): 15 772 993 B, md5
  `ed43fd8278cb797257b36973720b76ad`, firma permanente verificada
  (apksigner v2, 1 firmante: CN=Gerardo Cruz Hernandez), bundle sin
  cambio dentro (`f9c4918d…`, 506 932 B), `www/index.html` md5
  `db7493b921db8d49d2e60e0bf87319c7`.
  Escritorio 2.5.15 en el CHANGELOG del repo desktop.

## 2.5.14 — 2026-11-19

- **Vista «Responsiva»: texto de invitación, botón Archivar y
  «Ver responsivas anteriores».** Texto exacto «Por favor llena tus
  datos para crear tu responsiva» en tres sitios: (a) subtítulo en la
  vista Responsiva, junto al botón «Enviar formulario en blanco»;
  (b) mensaje de WhatsApp del enlace en blanco, antes del enlace
  (sustituye el «Hola, llena tu responsiva…»); (c) encabezado de la
  página pública `hosting/public/responsiva.html`, antes de los 6
  campos. Cada tarjeta activa de «Responsivas enviadas» (pendiente y
  llenada) trae ahora «📥 Archivar»: pide confirmación con
  «¿Archivar esta responsiva? Podrás verla en Responsivas
  anteriores.» y marca la responsiva como archivada (nueva
  `archivarResponsiva(id, archivado)` en `www/cloud/firebase.js`,
  expuesta en `window.Cloud`: `archivado: true` +
  `archivadoEn: ms` con update/merge; restaurar pone
  `archivado: false` y `archivadoEn: null`). Archivar NO borra nada:
  la tarjeta sale de la lista principal y pasa a la sección
  «Responsivas archivadas», que se muestra con el botón/toggle
  «📂 Ver responsivas anteriores» debajo de la lista principal (el
  toggle vive solo durante la sesión); cada tarjeta archivada muestra
  los mismos datos, el estado y la fecha de archivado, con su botón
  «↩️ Restaurar» (vuelve a la lista principal, sin confirmación). Sin
  archivadas muestra «No hay responsivas archivadas». La suscripción
  ya devuelve los docs y el filtrado es en la app. `firestore.rules`
  NO se toca: la rama update propio/admin no restringe campos, así
  que archivar/restaurar ya están permitidos. El formulario directo
  del técnico y el flujo de enviar en blanco NO se tocan salvo el
  texto nuevo. El bundle de Firebase cambia esta vez: md5 nuevo
  `f9c4918d91bfbf4057433c43c54d708a` (506 932 B), mismo en APK y
  escritorio.
- Tests `test20264.js`: **896 true / 0 false** (876 de 2.5.13 + 20
  nuevas de la serie 264: texto exacto en la vista, en el mensaje de
  WhatsApp en blanco y en `responsiva.html` servida en local por HTTP;
  archivar con confirmación (No no archiva, Sí archiva y avisa), la
  tarjeta sale de la principal y entra en archivadas, el toggle
  muestra/oculta la sección, restaurar la devuelve, sin archivadas el
  mensaje vacío, sin nube archivar avisa y no llama, el formulario
  directo y la suscripción siguen intactos). Detector tests sin
  cambios: 473/0. El parche web y el de tests son reproducibles
  (`tests/patch_20264_web.py`, `tests/patch_test_20264.py`).
- APK 2.5.14 (versionCode 68): 15 772 873 B, md5
  `89bb86e14cf31c2ca61201da4c3ef13d`, firma permanente verificada
  (apksigner v2, 1 firmante: CN=Gerardo Cruz Hernandez), bundle nuevo
  dentro (`f9c4918d…`, 506 932 B), `www/index.html` md5
  `e64acbbba466759205431be5f47c63b9`.
  Escritorio 2.5.14 en el CHANGELOG del repo desktop.

## 2.5.13 — 2026-11-19

- **Vista «Responsiva»: enviar el formulario EN BLANCO por WhatsApp
  (mismo patrón que la firma de Mantenimientos).** Botón nuevo
  «📤 Enviar formulario en blanco» (`#btnRespBlanco`): crea el
  documento en la colección nueva `responsivas` (estado `pendiente`,
  sin datos, `creadoPor` = uid actual, `creadoPorNombre` = nombre del
  técnico) y abre `wa.me/?text=` con el enlace
  `https://checklist-soporte.web.app/responsiva.html?id=<id>` para
  elegir el contacto (el destinatario es el colaborador, no el número
  guardado); toast «Responsiva creada, elige el contacto en
  WhatsApp». Sin nube avisa con toast y no abre nada. Nueva página
  pública `hosting/public/responsiva.html` (mismo estilo que
  `firma.html`, sin login): lee `?id=`, si no existe muestra «No se
  encontró la responsiva», si ya está llenada muestra «Esta
  responsiva ya fue llenada» con los datos, si está pendiente muestra
  el formulario con los 6 campos (todos obligatorios, mismo orden que
  la app) y al enviar guarda `datos` + `estado: 'llenada'` +
  `llenadoEn`, con confirmación y botón Cerrar (mismo patrón que
  `firma.html`). Nueva sección «Responsivas enviadas» (`#respList`,
  suscrita en vivo con `subscribeResponsivas`: admin ve todas,
  usuario normal solo las que creó): cada tarjeta muestra estado
  (Pendiente / Llenada + fecha) y quién la creó; la llenada trae los
  6 datos y los botones «📲 Compartir por WhatsApp» (texto con los 6
  datos), «✉️ Enviar por correo» (mailto «Responsiva: <nombre>») y
  «💾 Guardar en Excel» (.xlsx real con el patrón
  `buildXlsxFromTable`; Capacitor Share si está, si no descarga por
  `<a>`, si no toast honesto); la pendiente trae «🔗 Copiar enlace»
  (portapapeles, o wa.me con el enlace si no hay). La lista se
  actualiza sola cuando el colaborador llena el formulario. El
  formulario directo del técnico (2.5.11/2.5.12, con borrador local)
  sigue intacto.
- `crearResponsiva` y `subscribeResponsivas` en
  `www/cloud/firebase.js` (expuestas en `window.Cloud`); bloque nuevo
  `responsivas` en `firestore.rules` (list propio/admin, get público
  por id, create propio con estado `pendiente`, update propio/admin O
  público restringido a `datos`+`estado`+`llenadoEn` con estado
  `llenada` y los 6 campos no vacíos, delete propio/admin).
  Reglas publicadas en la consola de Firebase y `responsiva.html`
  desplegada en Hosting el 2026-11-19 (HTTP 200): el enlace ya
  funciona en vivo. El bundle de Firebase cambia esta vez: md5 nuevo
  `de3d2dce1924710dc8458d10f47a1c45` (506 783 B), mismo en APK y
  escritorio.
- Tests `test20263.js`: **876 true / 0 false** (861 de 2.5.12 + 15
  nuevas de la serie 263: botón y lista en HTML, funciones en la app,
  firebase.js y reglas; sin nube avisa y no abre nada; crea con el
  nombre del técnico y abre wa.me con el enlace; suscripción con uid
  propio y lista con pendiente y llenada; dispatch: copiar enlace,
  WhatsApp, correo y Excel .xlsx con los 6 datos; la lista se
  actualiza sola al llenarse; el formulario directo sigue intacto).
  `responsiva.html` verificada en local con Firebase simulado (sin
  tocar Firestore real): 8/8 (sin id, pendiente, envío vacío bloquea,
  envío lleno guarda, ya llenada, inexistente, colección correcta).
  El parche web y el de tests son reproducibles
  (`tests/patch_20263_web.py`, `tests/patch_test_20263.py`).
- APK 2.5.13 (versionCode 67): 15 771 981 B, md5
  `b875849f6e965a0f51cad3b17edb47e2`, firma permanente verificada
  (apksigner v2, 1 firmante), bundle nuevo dentro.
  Escritorio 2.5.13 en el CHANGELOG del repo desktop.

## 2.5.12 — 2026-11-19

- **Vista «Responsiva»: el formulario ahora se puede guardar y cerrar.**
  Botón nuevo «💾 Guardar y cerrar» (`#btnRespGuardar`) junto a Enviar
  y Limpiar: guarda los 6 campos tal como están (aunque estén
  incompletos, un borrador puede estar a medias) en localStorage
  (`checklist-soporte-resp-borrador-v1`), muestra el toast «Responsiva
  guardada» y vuelve a Inicio. Al abrir la vista Responsiva, si hay un
  borrador guardado los 6 campos se restauran (también la primera vez
  tras arrancar); sin borrador el formulario abre vacío, como antes. El
  número de WhatsApp NO forma parte del borrador: persiste aparte, en
  su propia clave (`checklist-soporte-resp-wa-v1`). Al enviar (con
  número configurado o sin él, vía `shareText`), tras abrir WhatsApp el
  borrador se borra y los 6 campos se vacían: la próxima abre vacía. Si
  la validación falla o el número es inválido, no se borra nada.
  «Limpiar» vacía los 6 campos y borra también el borrador. El
  borrador vive solo en el teléfono (localStorage); no va a la nube ni
  a Firestore.
- `respGuardarBorrador`, `respCargarBorrador`, `respBorrarBorrador`,
  `respGuardarYCerrar` y `respDespuesDeEnviar` en `www/index.html`;
  `showVista('resp')` restaura el borrador; `respEnviar` y
  `respLimpiar` actualizados; botón `#btnRespGuardar` en `#viewResp`.
- Tests `test20262.js`: **861 true / 0 false** (847 de 2.5.11 + 14
  nuevas de la serie 262: guardar el borrador completo e incompleto y
  volver a Inicio, restaurarlo al reabrir, no tocar el número,
  enviar con y sin número borra el borrador y vacía los campos, enviar
  con validación fallida no borra el borrador, Limpiar borra el
  borrador; la serie 261 se ajustó porque Enviar ya vacía los campos).
  El parche web y el de tests son reproducibles
  (`tests/patch_20262_web.py`, `tests/patch_test_20262.py`).
- Solo código, tests y docs en este cambio: la APK 2.5.12
  (versionCode 66) y el escritorio se construyen aparte; el bundle
  de Firebase sigue con md5 `57fa245be36954586955b6005296f937`, sin
  cambios.

## 2.5.11 — 2026-11-19

- **Vista «Responsiva»: formulario que se envía por WhatsApp al número
  configurado.** Quinto botón «📋 Responsiva» en el selector de Inicio
  (solo desde Inicio, no hay pestaña). El formulario pide Nombre
  Completo, Número de colaborador, Sucursal, Puesto, Jefe Directo y
  Área, todos obligatorios: si falta alguno se marca en rojo
  (`.campo-falta`, se quita al escribir) y el toast nombra los que
  faltan. Debajo, el campo «Número de WhatsApp para enviar el
  formulario» (tel, ejemplo de 10 dígitos) se guarda en localStorage
  (`checklist-soporte-resp-wa-v1`) al escribir y se carga al abrir la
  vista; no se manda a la nube. Al enviar, con los 6 campos y número
  válido (al menos 10 dígitos), abre
  `https://wa.me/<número>?text=...` con el número normalizado por
  `mantWaNumber` (10 dígitos → 52…) y el texto con el título
  «Responsiva — Checklist de Soporte», la fecha de hoy y los 6 campos
  con sus etiquetas. Sin número configurado abre `wa.me/?text=...`
  (vía `shareText`) para elegir el contacto y avisa con toast. El
  botón «Limpiar» vacía los 6 campos, no el número. El envío no guarda
  el formulario en la nube ni en localStorage.
- `respEnviar`, `respTexto`, `respCargarWa`, `respLimpiar` y
  `RESP_CAMPOS` en `www/index.html`; vista `#viewResp`, botón
  `#btnGoResp`, campos `#fResp-nombre`, `#fResp-colaborador`,
  `#fResp-sucursal`, `#fResp-puesto`, `#fResp-jefe`, `#fResp-area`,
  `#fResp-wa`, botones `#btnRespEnviar` y `#btnRespLimpiar`.
- Tests `test20261.js`: **847 true / 0 false** (832 de 2.5.10 + 15
  nuevas de la serie 261: vista y botón, 6 campos en orden, validación
  en rojo sin abrir WhatsApp, wa.me con 52 y los 6 datos y fecha, sin
  número abre wa.me/?text= y avisa, número persistido en
  localStorage, Limpiar vacía los 6 campos); detector 473/0;
  smoke-261 VEREDICTO OK.
- Solo código, tests, smoke y docs en este cambio: la APK 2.5.11
  (versionCode 65) y el escritorio se construyen aparte; el bundle
  de Firebase sigue con md5 `57fa245be36954586955b6005296f937`, sin
  cambios.

## 2.5.10 — 2026-11-17

- **Compartir un equipo detectado: WhatsApp recortado hasta Impresora,
  correo completo.** El botón «📲 Compartir por WhatsApp» manda ahora
  solo hasta la línea «Impresora: ...» (marca, modelo, tipo, serie,
  hostname, hardware, redes, AnyDesk, versiones detectadas, impresora)
  y ya no incluye políticas, usuario sistemas, escritorio revisado, SO
  detectado por, puntos detectados ni fecha/quién detectó. El botón
  «✉️ Compartir por correo» sigue mandando el texto completo, como en
  2.5.9. Si no hay impresora, el texto de WhatsApp termina en la última
  línea presente, sin dejar una línea de Impresora vacía.
- `detShareText(d, corto)` en `www/index.html`: con `corto=true`
  (WhatsApp) vuelve tras la línea de Impresora; sin el parámetro
  (correo, vía `detShareMail`) construye el texto completo de 2.5.9.
  El panel de «Equipos detectados» en pantalla no cambió.
- Tests `test20260.js`: **832 true / 0 false** (823 de 2.5.9 + 9
  nuevas de la serie 260: WhatsApp corto en ambos paneles, correo
  completo en ambos paneles, sin impresora no hay línea Impresora,
  panel sin cambios); detector 473/0; smoke-260 VEREDICTO OK.
- APK 2.5.10: 15 768 085 B, md5 `a8085d122467b985b4222e559039efbd`,
  versionCode 64, firma permanente, se instala sobre la 2.5.9.

## 2.5.9 — 2026-11-17

- **Compartir un equipo detectado por WhatsApp y por correo**: cada
  tarjeta de «Equipos detectados» (en Por preparar y en Mantenimientos)
  tiene dos botones nuevos junto a los de siempre: «📲 Compartir por
  WhatsApp» y «✉️ Compartir por correo». Comparten las características
  detectadas del equipo en texto claro y compacto, sin guardarlo como
  preparación: hostname, marca, modelo, serie, CPU, RAM, disco + tipo,
  sistema operativo + versión, IP + tipo y redes, AnyDesk (id y alias),
  antivirus + versión, agente ESET, Chrome, impresora, políticas
  (cambio de contraseña, longitud mínima, bloqueo, usuario sistemas) y
  fecha de detección + quién lo detectó. Los campos vacíos se omiten
  (no se listan con «-» ni «sin datos»).
- **Mismo patrón que el compartir de preparación**: WhatsApp abre
  `wa.me/?text=` sin número fijo (en escritorio `main.js` lo manda al
  navegador del sistema con `setWindowOpenHandler`); correo abre
  `mailto:` con asunto «Equipo detectado: \<hostname o modelo\>» y el
  mismo texto en el cuerpo. Compartir no marca el equipo como usado ni
  llama a la nube.
- Funciones nuevas en `www/index.html`: `detShareText(d)` (construye
  el texto reutilizando `hardwareLine`, `redesLine`, `anydeskLine`,
  `versionesLine`, `politicasText`, `escritorioLine`, `osFuenteLine`,
  `detLineFor`, `fmtDate`) y `detShareMail(d)`; listeners de `#detList`
  (`data-det-wa` / `data-det-mail`) y de `#mantDetList`
  (`data-mant-det-wa` / `data-mant-det-mail`).
- Bundle de Firebase sin cambios (`57fa245b…`).
- Tests `test20259.js`: 823 true / 0 false; tests del detector 473
  pasaron / 0 fallaron; smoke-259 VEREDICTO OK.

## 2.5.8 — 2026-11-17

- **Actualizaciones de Windows (solo escritorio)**: botón «🔄
  Actualizaciones de Windows» junto a Detectar y Contraseña de
  sistemas en Por preparar. Abre un panel con la última actualización
  instalada (Get-HotFix), la fecha de la última búsqueda, el número de
  actualizaciones pendientes con su lista (primeras 10 + «y N más») y
  los botones «Buscar actualizaciones» e «Instalar actualizaciones».
- **La búsqueda usa la API de Windows Update Agent (COM)** sin el
  módulo PSWindowsUpdate (no viene instalado en Windows):
  `Microsoft.Update.Session` → `CreateUpdateSearcher()` →
  `Search("IsInstalled=0 and Type='Software'")`. La búsqueda NO
  necesita elevación y puede tardar varios minutos; los botones se
  deshabilitan mientras corre una operación.
- **Instalar pide permiso de administrador** (UAC) si la app no corre
  elevada (mismo patrón que 2.5.7: `.ps1` temporal que se borra al
  terminar; la salida del proceso elevado se captura por archivo
  temporal). La instalación vuelve a buscar las pendientes en la
  misma sesión y las instala (`ResultCode 2`); puede tardar mucho.
  **La app NUNCA reinicia sola**: si Windows pide reinicio, solo lo
  avisa en el panel y en el mensaje.
- Tests `test20258.js`: 809 true / 0 false; tests del detector 473
  pasaron / 0 fallaron; smoke-258 VEREDICTO OK.
- APK 2.5.8: 15 766 905 bytes, md5
  `0736f9bf250d6def8c8fe302b1de4882`, versionCode 62, misma firma
  permanente, instala sobre 2.5.7. Escritorio 2.5.8 en Drive
  (AppImage, .deb y portable .exe en ZIP).
- Pendiente de probar con datos reales: búsqueda e instalación reales
  en una PC con actualizaciones pendientes, el aviso de UAC y el aviso
  de reinicio.

## 2.5.7 — 2026-11-17

- **Contraseña del usuario local Windows «sistemas» (solo escritorio)**:
  botón «🔑 Contraseña de sistemas» junto a Detectar en Por preparar.
  Abre un panel con usuario (por defecto «sistemas», editable),
  contraseña actual, nueva y confirmar; «Verificar» solo comprueba la
  actual y «Cambiar contraseña» la verifica y la cambia. La web valida
  que la nueva no esté vacía y que coincida con la confirmación antes
  de tocar Windows.
- **Las contraseñas nunca salen de la PC**: no se guardan en
  localStorage, no van a Firestore, no se registran en logs ni se
  muestran en pantalla. Windows no permite leer la contraseña actual;
  la única forma de «compararla» es validarla con
  `ValidateCredentials`. El cambio usa `Set-LocalUser` y **pide permiso
  de administrador** (UAC) si la app no corre elevada.
- Tests `test20257.js`: 790 true / 0 false; tests del detector 440
  pasaron / 0 fallaron; smoke-257 VEREDICTO OK.
- APK 2.5.7: 15 765 573 bytes, md5
  `1467ee732e93461d95cb5953ccd84312`, versionCode 61, misma firma
  permanente, instala sobre 2.5.6. Escritorio 2.5.7 en Drive
  (AppImage, .deb y portable .exe en ZIP).
- Pendiente de probar con datos reales: cambio real de contraseña en
  una PC, el aviso de UAC, verificación de una contraseña vieja
  correcta y de una incorrecta.

## 2.5.6 — 2026-11-17

- PDF de la orden de mantenimiento en **1 página carta**: la orden
  completa (ROBIT5) y una orden de estrés caben en una página; los
  datos del equipo salieron de Conclusión y van una sola vez en el
  cuadro gris COMENTARIOS de abajo a la izquierda (sin el rótulo
  «Datos detectados», sin duplicados).
- Fecha de conformidad válida: se corrigió el «Invalid Date» (el
  normalizador nuevo acepta Date, milisegundos, ISO y Timestamp de
  Firestore); la conformidad ya **no lleva hora** (título «FECHA,
  NOMBRE Y FIRMA DE CONFORMIDAD», solo `Fecha:`).
- Tests `test20256.js`: 770 true / 0 false; smoke-256 VEREDICTO OK.
- APK 2.5.6: 15 763 763 bytes, md5
  `a56b00198a1fc34d669ef4ec5be82f20`, versionCode 60, misma firma
  permanente, instala sobre 2.5.5. Escritorio 2.5.6 en Drive
  (AppImage, .deb y portable .exe en ZIP).
- Pendiente de probar con datos reales: el PDF carta impreso en una
  página; el PDF de una orden real sin datos duplicados, con fecha de
  conformidad válida y sin hora.

## 2.5.5 — 2026-11-17

- **Selección en Entrega Renta**: checkbox por equipo entregado;
  WhatsApp, Correo y Exportar a Excel actúan sobre los marcados; sin
  selección, sobre todos los entregados (con aviso); contador
  «Seleccionados: 2 de 3» y «Seleccionar todos / Ninguno».
- Entregados de renta con la misma **regla de 15 días** que Por
  preparar (`entregadoAt` se guarda al entregar, reabrir lo limpia;
  sin `entregadoAt` usa `createdAt`); después de 15 días solo el admin
  los ve.
- **Botón «📊 Exportar a Excel» en renta**: antes el botón que generaba
  el Excel se llamaba «📂 Abrir» y no se veía como opción; ahora el
  nombre dice lo que hace, en ambas vistas (Recibir y Entrega).
- **Responsable, Área y firma del usuario ya no son obligatorios**
  para crear la orden: se llenan solos con lo que el usuario manda en
  el formulario de firma (`firma.html`); sin firma la vista dice
  «Pendiente de firma». El PDF sigue exigiendo ambas firmas.
- **Campo obligatorio faltante marcado en rojo** (borde rojo + fondo
  claro) y el aviso nombra los que faltan; la marca se quita sola al
  escribir en el campo.
- **Detector: políticas desde gpedit.msc**: lee `Machine\Registry.pol`
  y `User\Registry.pol` (binario PReg) para inactividad y salvapantallas,
  y `secedit /export` para cuentas (edad máxima, longitud mínima,
  complejidad, intentos y duración de bloqueo; 0 = bloqueo manual);
  si secedit falla (necesita admin), usa `net accounts`. Cada valor
  lleva su fuente («gpedit (Registry.pol)», «directiva (secedit)»,
  «net accounts», «registro»).
- PDF de mantenimiento: tamaño **carta 612×792, 1 página**;
  DESCRIPCIÓN DEL EQUIPO solo con el hostname; el resto de los datos
  (marca, modelo, serie, CPU, RAM, disco, IP, impresora, AnyDesk,
  antivirus, SO, versiones, políticas, usuario sistemas) va al final,
  en Conclusión/Comentarios. La preparación sigue en A4.
- Tests `test20255.js`: 754 true / 0 false; detector 410/0;
  smoke-255 VEREDICTO OK.
- APK 2.5.5: 15 762 991 bytes, md5
  `8414c022f433979e7fa4f2a9c0e504f1`, versionCode 59, misma firma
  permanente, instala sobre 2.5.4. Escritorio 2.5.5 en Drive
  (AppImage, .deb y portable .exe en ZIP).
- Pendiente de probar con datos reales: orden sin responsable/área y
  que la firma los llene; campo en rojo; detector con gpedit.msc en
  una PC real (secedit necesita admin); PDF carta impreso; Excel de
  renta con selección; entregado de más de 15 días oculto al usuario
  normal y visible al admin.

## 2.5.4 — 2026-11-17

- **Botón «🔄 Actualizar»** en la vista de la orden: relee la orden
  de la nube y avisa si el usuario ya firmó o si aún no hay cambios.
- **«Generar PDF» guarda de verdad**: en el teléfono escribe el PDF
  en Documentos (o Caché si no se puede), verifica que el archivo
  quedó y lo abre; el aviso de éxito sale solo después de verificar.
- **PDF como el formato de papel** F0.S1.01 Rev0: empresas con
  casilla, contacto de Lapi solo para Lapi, «ORDEN DE SERVICIO» con
  folio en cuadro rojo, checkboxes de SOFTWARE/HARDWARE, ÁREA/UNIDAD
  y RESPONSABLE, tiempos y fechas, TÍTULO DEL CASO, TIPO DE FALLA,
  IDENTIFICACIÓN DEL EQUIPO, DESCRIPCIÓN DEL EQUIPO, CONDICIONES
  GENERALES, MANTENIMIENTO PREVENTIVO, DESCRIPCIÓN DE CAMBIOS,
  CONCLUSIÓN/COMENTARIOS, cuatro bloques de fecha con FIRMA SISTEMAS
  y FIRMA ÁREA SOLICITANTE, escala de satisfacción 0–10
  (INACEPTABLE / ACEPTABLE / EXCELENTE) y bloque de conformidad con
  firma del usuario; pie «F0.S1.01» y «Rev0.». Una página.
- **El admin bloquea/desbloquea el acceso a Mantenimientos por
  usuario** (`users/{uid}.mantBloqueado`): botón por usuario en la
  pestaña Usuarios (nunca en admins ni en sí mismo); bloquear no
  desactiva al usuario, solo le cierra Mantenimientos; el bloqueo se
  aplica en vivo sin cerrar sesión.
- Tests `test20254.js`: 699 true / 0 false; smoke-254 VEREDICTO OK.
- APK 2.5.4: 15 760 379 bytes, md5
  `3fe536b8555f2db8ff4d2709511a7d25`, versionCode 58, misma firma
  permanente, instala sobre 2.5.3. Escritorio 2.5.4 en Drive
  (AppImage, .deb y portable .exe).
- Pendiente de probar con datos reales: firma real por el enlace de
  WhatsApp + botón Actualizar; PDF guardado en Documentos y su
  apertura; PDF impreso contra el formato de papel; bloqueo con un
  usuario real bloqueado y su llegada en vivo.

## 2.5.3 — 2026-11-16

- En Entregados (y Devuelto) el equipo entregado más reciente aparece
  arriba: orden por `deliveredAt` descendente (empate: `createdAt`
  descendente); en no-admin se mantiene el agrupado propios-primero;
  las demás vistas no cambian.
- Tests `test20253.js` 668/0; smoke-253 VEREDICTO OK.
- APK 2.5.3: 15 755 027 bytes, md5
  `ccbbc1ca7004bd8dd5d9470041cedb00`, versionCode 57, misma firma
  permanente, instala sobre 2.5.2. Escritorio 2.5.3 en Drive (AppImage,
  .deb y ZIP Windows); primer portable `.exe` único de Windows.
- Pendiente de probar con datos reales: el equipo recién entregado
  arriba en Entregados y Devuelto.

## 2.5.2 — 2026-11-16

- Botón «Detectar equipo» en Mantenimientos (solo escritorio) que
  abre solo el panel de equipos detectados; el botón por equipo pasa a
  llamarse «Dar mantenimiento a este equipo» y abre el formulario de
  mantenimiento prellenado.
- Tests `test20252.js` 661/0; smoke-252 VEREDICTO OK.
- APK 2.5.2: 15 754 879 bytes, md5
  `76345ee84f079b247c2c2fd8487de777`, versionCode 56, misma firma
  permanente, instala sobre 2.5.1. Escritorio 2.5.2 en Drive.
- Pendiente de probar con datos reales: el botón Detectar en
  Mantenimientos en una PC real, la autoapertura del panel y el
  formulario prellenado.

## 2.5.1 — 2026-11-16

- 13 cambios en Mantenimientos Preventivos: empresa (Lapi / Ludi /
  Lapi Hemodiálisis; bloque de contacto solo para Lapi); hardware y
  software marcados por defecto; `'/'` por defecto en tiempos de
  reparación/viaje/caída, tipo de falla y fechas de
  planeación/compromiso/periodo de prueba; título del caso por defecto
  «Mantenimiento Preventivo sistemas» con selector de año; descripción
  del equipo por defecto = hostname; texto de cambios por defecto con
  la redacción de mantenimiento preventivo; solo la fecha de liberación
  sigue siendo campo de fecha, con firmas de técnico y usuario en el
  bloque Liberación; el admin puede borrar órdenes de servicio;
  `firma.html` con botón Cerrar tras firmar; el PDF solo se genera con
  ambas firmas y el bloque de conformidad del usuario va al final, a la
  derecha; compartir una copia que no se puede compartir ahora descarga
  el PDF y lo dice, en vez de afirmar que lo compartió.
- Tests del teléfono 640/0; smoke-251 VEREDICTO OK. Hosting `firma.html`
  2.5.1 desplegado y verificado en vivo.
- APK 2.5.1: 15 754 311 bytes, md5
  `bc3d73f401f827cff63ff985f9fa5494`, versionCode 55, misma firma
  permanente, instala sobre 2.5.0. Escritorio 2.5.1 en Drive.
- Pendiente de probar con datos reales: valores por defecto al abrir
  el formulario, secuencia de folios, enlace de WhatsApp + botón
  Cerrar, PDF con conformidad abajo a la derecha y compartir nativo.

## 2.5.0 — 2026-11-16

- **Mantenimientos Preventivos** (nueva sección): al abrir la app se
  elige la sección (selector de Inicio: Por preparar, Recibir renta,
  Entrega Renta, Mantenimientos Preventivos).
- El detector de Windows ahora reporta políticas (días de cambio de
  contraseña, longitud mínima, intentos de bloqueo, segundos de
  bloqueo, desde `net accounts` + `InactivityTimeoutSecs` /
  `ScreenSaveTimeOut`), si existe cuenta/perfil Windows «sistemas», y
  el primer nombre real de impresora.
- El técnico llena el formulario (serie, hostname y modelo obligatorios
  y marcados, técnico automático desde el login, firma del técnico en
  canvas), crea la orden con **folio automático desde 00001** o guarda
  un borrador sin folio; el usuario recibe un enlace de WhatsApp a
  `firma.html` para poner nombre, área, comentarios y satisfacción
  0–10 y firmar; el PDF solo se genera con ambas firmas y se puede
  compartir con el usuario; cada técnico ve solo sus órdenes, el admin
  ve todas.
- Reglas de Firestore para `mantenimientos` + `config/folios`
  publicadas; Hosting `firma.html` desplegado y verificado en vivo en
  https://checklist-soporte.web.app/firma.html?id=…
- APK 2.5.0: 15 751 451 bytes, md5
  `251b6d9e9b6c8c2cc1e2b4ccb2210344`, versionCode 54, misma firma
  permanente, instala sobre 2.4.0. Tests del detector 376/0, del
  teléfono 218/0; smoke de escritorio VEREDICTO OK (folio 00001
  simulado en modo local).
- Pendiente de probar con datos reales: la transacción real del folio
  contra Firestore, la firma en un teléfono real, el enlace de
  WhatsApp, el PDF con ambas firmas, y el detector reportando políticas
  y usuario «sistemas» en una PC real.

## 2.4.0 — 2026-11-15

- **Cero diálogos nativos**: la app ya no usa `alert`/`confirm`/
  `prompt` (71 alert → toast, 11 confirm → modal, 1 prompt → modal);
  los tests fallan en voz alta si alguno se llama. Esto ataca el bug
  del teclado que moría en escritorio tras «Usar este equipo».
- Arreglo latente de borrador: «Usar este equipo» ahora limpia el
  borrador en curso y restaura el texto del botón Guardar.
- Línea de diagnóstico de foco en Acerca de («Foco: sí/no · Elemento
  activo: …») para probar el bug del teclado en una PC real.
- Tests `test20240.js` 199/0; detector 338/0; smoke VEREDICTO OK.
- APK 2.4.0: 15 732 195 bytes, md5
  `91aacd1f695bf1e99fed71d78174bb29`, versionCode 53, misma firma
  permanente, instala sobre 2.3.9.
- Pendiente: la prueba de aceptación en una PC real (login → Detectar
  → «Usar este equipo» → escribir en formulario, búsqueda y chat).

## 2.3.9 — 2026-11-15

- Botón **«💾 Guardar avance»** en las tarjetas propias en
  preparación/listo (también borradores y con pendientes; el admin en
  cualquier tarjeta; nunca en equipos ajenos ni entregados).
- Tests `test20239.js` 190/0; detector 338/0.
- APK 2.3.9: 15 730 679 bytes, md5
  `95e734f4880c23784f67f496ca0b720f`, versionCode 52, misma firma
  permanente, instala sobre 2.3.8.

## 2.3.8 — 2026-11-15

- «Equipo con pendientes» hasta llegar al 100 %, luego «Listo para
  entregar»; el equipo detectado se puede guardar para después como
  borrador («Guardar para después»); Por preparar muestra solo los
  equipos del propio analista; el detector decide Windows 11 por número
  de build, lee los módulos de RAM instalados y detecta ambas
  instancias de ESET.
- Tests `test20238.js` 181/0; detector 338/0.
- APK 2.3.8: 15 730 239 bytes, md5
  `bd65b4049a6747109942b678ef257a52`, versionCode 51, misma firma
  permanente, instala sobre 2.3.7. Escritorio 2.3.8 en Drive.

## 2.3.7 — 2026-11-14

- **Permisos por analista**: un equipo es propio cuando
  `tecnicoUid` coincide con el usuario, o el nombre del técnico
  coincide, o el usuario registró una reasignación en él. Los equipos
  ajenos son de solo lectura para usuarios normales (solo compartir por
  WhatsApp/correo o solicitar asignación); el admin no tiene
  restricciones. Pestañas por analista: Nuevo / Reasignado / Devuelto.
- «Asignar a…» cambia el analista responsable; «Solicitar asignación»
  la pide al admin (Aprobar/Rechazar). Asignación ≠ Reasignación: la
  reasignación cambia al usuario final del equipo.
- APK 2.3.7: md5 `f164524343c45ba00a8b41fb2e4eda78`, versionCode 50,
  misma firma permanente.

## 2.3.6 — 2026-11-14

- Detector: nombre del SO endurecido (varias fuentes), redes con IP
  por adaptador (cableado e inalámbrico, estática/dinámica).
- Por punto sin marcar: **N/A** (se excluye del avance) y **✕ quitar**
  (con Restaurar).
- **Compartir avance** y **No listo** en equipos con avance < 100 %;
  entrega con < 100 % abre un panel (Reabrir para completar /
  Entregar así); Reabrir limpia `deliveredAt` y `readyAt`.
- APK 2.3.6: md5 `66c5c8cba34d1fc6260cc6cb610e0876`, versionCode 49,
  misma firma permanente.

## 2.3.5 — 2026-11-14

- Atajos de escritorio rehechos: carpetas de Escritorio del registro
  (User Shell Folders), glob `OneDrive*`, Escritorio público y Menú
  Inicio; coincidencia por nombre Y por destino; exclusión `/print/i`
  para no marcar Alfaweb por error.
- APK 2.3.5: md5 `6a4904956a21501266edb7a8dff23e52`, versionCode 48, misma firma permanente.

## 2.3.4 — 2026-11-14

- RAM en GiB corregida; resolver de nombre del SO de Windows.
- APK 2.3.4: md5 `1cde373d1877c88bb917ee87fa005f9c`, versionCode 47,
  misma firma permanente.

## 2.3.3 — 2026-11-14

- `machineId` como id del documento en `detectados` (serie real o
  hostname + MAC); cada detección pone `usado=false` de nuevo;
  bloqueo por máquina («Equipo detectado ✓»); versión del Agente ESET
  en `versiones.esetAgent`.
- APK 2.3.3: md5 `f4dee9a256dba511a44d4c84467f7a66`, versionCode 46,
  misma firma permanente.

## 2.3.2 — 2026-11-14

- Detector corregido tras los fallos reportados en 2.3.1: detecta
  Invgate, Adobe Acrobat (en vez de solo Reader), Alfaweb como atajo de
  escritorio y los atajos de navegador hcweb y gabinete; agrega
  versiones de software (versión del SO Windows, versión del antivirus
  Eset Nod, versión de Chrome) y datos de hardware (procesador, RAM,
  disco con tipo HDD/SSD/NVMe, IP del equipo e indicación de estática o
  dinámica, y número de AnyDesk).
- El `.exe` de escritorio ahora pide login cada vez que se abre, sin
  sesión recordada y sin huella en escritorio; en el teléfono siguen
  el recordar sesión y la huella.
- Pendiente de confirmar en una PC real: que detecte todo esto, en
  especial Invgate y el número de AnyDesk.
- APK 2.3.2: md5 `366a718a82c53a7ed4f3ba715a50c657`, versionCode 45.

## 2.3.1 — 2026-11-13

- El detector llena el checklist (`detectChecks()`): los puntos
  detectables se marcan solos y quedan registrados en `autoDetectado`.
  Primera versión con los fallos de detección que corrigió 2.3.2.
- APK 2.3.1: md5 `d1b3d902f02d8528c7ecca7e36e162a0`, versionCode 44.

## 2.3.0 — 2026-11-13

- El programa de escritorio lee las características reales del equipo
  y las manda a la nube; la APK trae el panel «Equipos detectados» y en
  Por preparar el botón «Detectar este equipo» llena el formulario con
  «Usar este equipo». Reglas de Firestore para el detector publicadas.
- Instala como actualización sobre 2.2.7 sin desinstalar ni perder datos.
- Versión portable de Windows 2.3.0 entregada como ZIP en Drive. El
  `.exe` instalador sigue sin funcionar (el «Checklist de Soporte Setup
  2.3.0.exe» de 237 KB no debe ejecutarse); el instalador NSIS sigue
  pendiente sin fecha. Instaladores de Mac y iPhone pendientes porque
  necesitan una Mac.
- APK 2.3.0: md5 `f896a334312604c3d6624ce57d60803d`, versionCode 43.

## 2.2.7 — 2026-11-13

- Campo **Hostname** en la preparación de equipos (se muestra en la
  tarjeta, el PDF, el WhatsApp y el Excel).
- APK 2.2.7: md5 `0b5f17f7b018e3a10ba88b0b3f85074e`, versionCode 42.

## 2.2.6 — 2026-11-13

- Cámara nativa para las fotos (serie y daños) con
  `@capacitor/camera` (origen PROMPT: cámara o galería); la APK **no**
  declara el permiso CAMERA de Android.
- APK 2.2.6: md5 `b30e59141f208aa1ace9eb7105c63a8c`, versionCode 41.

## 2.2.5 — 2026-11-13

- **DeepSeek como respaldo de la IA** (`deepseek-flash`): si Gemini
  falla o no tiene clave, la app intenta con DeepSeek. La clave se
  guarda en Firestore `config/ai`.
- APK 2.2.5: md5 `5568cc9b2358dcbff12ed2a6641dbd20`, versionCode 40.

## 2.2.4 — 2026-11-13

- Cadena de 3 modelos Gemini (`gemini-3.8-flash`,
  `gemini-3.5-flash-lite`, `gemini-flash-latest`) con avance solo en
  404/503/429 y un reintento de red.
- APK 2.2.4: md5 `1f07159139dbe7d9f202679bc21195a2`, versionCode 39.

## 2.2.3 — 2026-11-13

- Modelo `gemini-3.8-flash` + respaldo `gemini-flash-latest`.
- APK 2.2.3: md5 `1297e65743829c810c57c2acf5d95d1b`, versionCode 38.

## 2.2.2 — 2026-11-13

- `apiMessage` + textos de error de la IA y un reintento de red.
- APK 2.2.2: md5 `9f19ef2952f2713e7c7e7971cace0f8d`, versionCode 37.

## 2.2.1 — 2026-11-13

- Arreglo: los botones de IA estaban muertos porque faltaban en la
  cadena de despacho de clics.
- APK 2.2.1: md5 `450fc5a6202512ac9fdb9512d14deefe`, versionCode 36.

## 2.2.0 — 2026-11-13

- Tres funciones de IA con Gemini gratis: «¿Qué falta?» en cada equipo
  en preparación o listo; «Revisar daños con IA» en Recibir renta
  (foto del equipo, la IA describe los daños visibles, se guarda en el
  equipo y se ve en todos los teléfonos); «Resumen con IA» en equipos
  entregados (la IA redacta el mensaje de WhatsApp).
- La clave gratuita de Gemini ya está guardada en la app. Las fotos de
  revisión de daños se mandan a Google: no fotografiar datos sensibles.
- APK 2.2.0: md5 `2a48955dd60e208d3f3194cb0746093c`, versionCode 35.

## 2.1.3 — 2026-11-13

- Arreglo del arranque reportado ese día: tras instalar, la app
  mostraba la interfaz como si ya hubiera entrado y luego pedía
  usuario. Ahora la interfaz empieza oculta y solo aparece cuando la
  sesión está confirmada, y el splash ya no desaparece a los 3 segundos
  fijos sino que espera a que la app decida si muestra el login o la
  interfaz: al abrir se ve solo el splash con el logo y luego va
  directo al login.
- APK 2.1.3: md5 `99f97f55f30ec19c79e8823609dec8e6`, versionCode 34.

## 2.1.2 — 2026-11-13

- El login dice «Ingresa con tu usuario para ver y registrar equipos»,
  el logo del login flota suavemente y la tarjeta anima al entrar; la
  pestaña Usuarios trae botón Editar por usuario para cambiar nombre,
  usuario y correo. El correo que cambia es el de contacto /
  recuperación; el correo de login no cambia porque solo el propio
  usuario puede cambiarlo — si el admin luego cambia la contraseña, la
  cuenta se recrea con el correo nuevo.
- APK 2.1.2: md5 `383265bbdc521983c23baf65f4f7b675`, versionCode 33.

## 2.1.1 — 2026-11-13

- Moderación del chat por el admin: 🗑️ en cada mensaje (grupo y DM).
- APK 2.1.1: md5 `0f1c858877fda184ce28f4d181eb03e3`, versionCode 32.

## 2.1 — 2026-11-13

- Por preparar ya se sincroniza entre teléfonos (colección
  `preparations`), igual que la renta; chat individual (DM) en Equipo.
- APK 2.1: md5 `baec572b135d6377b2afddd3b847b464`, versionCode 31.

## 2.0.20 — 2026-11-13

- Pista de la opción de Office (elegir Office 365 o LibreOffice para
  llegar al 100 %); chat efímero de 24 h (auto-borrado).
- APK 2.0.20: md5 `81d06beb6fe7bf2f523b426e620e2c96`, versionCode 30.

## 2.0.19 — 2026-11-13

- Pestaña **💬 Equipo**: presencia (quién está en línea) + chat de
  grupo entre analistas.
- APK 2.0.19: md5 `7f5abb2b4574b8bba3853c607fba26a7`, versionCode 29.

## 2.0.18 — 2026-11-13

- Arreglo del bug reportado ese día: tras entrar como Gerardo y como
  Alejandro, el campo «Analista responsable» se quedaba en Axel Danyael
  y no cambiaba con el login, así que los equipos nuevos se guardaban
  con el analista equivocado. Ahora el campo cambia con el login y un
  nombre escrito a mano en el campo se respeta.
- APK 2.0.18: md5 `59695948c5d4b42ac61b3d72beb40783`, versionCode 28.

## 2.0.17 — 2026-11-13

- Incluye todo lo de 2.0.16 (compilada y verificada, no liberada como
  APK aparte): «Cuenta de red creada» quitada de los datos del usuario
  en Equipo nuevo y Reasignar Equipo; los botones por tarjeta PDF /
  Compartir, Reasignar y Eliminar son solo de admin, mientras el botón
  grande «Reasignar Equipo» lo ven todos los usuarios y cualquier
  usuario puede guardar una reasignación; «Limpieza física del equipo»
  aparece solo en equipos reasignados, no en los nuevos; los usuarios
  normales siguen marcando Listo y Entregado y exportando a Excel o
  mandando por WhatsApp y correo.
- APK 2.0.17: md5 `0955a223d85779a5c9c89e4c060f340d`, versionCode 27.

## 2.0.16

- Ver 2.0.17 (no se liberó como APK aparte).

## 2.0.15 — 2026-11-13

- Nueva plantilla por defecto para equipos nuevos: «Limpieza física
  del equipo» quitada de Equipo y hardware; «Office instalado y
  activado» ahora ofrece Office 365 o LibreOffice, y la elección se ve
  en el PDF y en el mensaje de WhatsApp; VPN configurada, Sistema Lapi
  Fox y Alfaprinter son opcionales y no cuentan para el avance; puntos
  nuevos: Google Chrome, Adobe Reader, WinRAR, Alfaweb, Accesos
  directos historia clínica y estudios de gabinete, y AnyDesk Gris; la
  plantilla se actualiza sola al abrir la app, conserva los puntos que
  el usuario agregó, y los equipos guardados conservan sus marcas.
- APK 2.0.15: md5 `214ca6f2dcbbf8c428529b12f9e9570c`, versionCode 25.

## 2.0.14 — 2026-11-13

- Vista Todos paginada (5 equipos entregados por página).
- APK 2.0.14: md5 `17bb6feef70fccdf0d8af58846870a17`, versionCode 24.

## 2.0.13 — 2026-11-13

- Botón «Reasignar Equipo» de ancho completo arriba, junto a «Nuevo
  equipo»: abre un panel para preparar equipo que no es nuevo; se elige
  el equipo de una lista (marca, modelo, serie, usuario actual), «Era
  de» se llena solo con el usuario actual, «Se reasigna a» toma el
  nuevo usuario, y al guardar vuelve a En preparación con el usuario
  anterior registrado; «Otro equipo» permite meter a mano un equipo no
  listado, como equipo usado con su historial.
- APK 2.0.13: md5 `3183c52d59904d2863e03a380e561227`, versionCode 23.

## 2.0.12 — 2026-11-13

- Los equipos entregados se ven en Todos/Entregados 15 días con Excel,
  WhatsApp y el nuevo «Enviar por correo», y después solo los ve el
  admin; guardar un equipo nuevo cambia solo a En preparación,
  completando la cadena preparación → Listos → Entregados; cada tarjeta
  trae botón «Reasignar» («Era de» prellenado, «Se reasigna a») que
  devuelve el equipo a En preparación con el historial de usuario
  anterior/nuevo registrado en la tarjeta, el PDF, el WhatsApp y una
  columna nueva del Excel.
- APK 2.0.12: md5 `33e053370109c5215adb011e8b9269ed`, versionCode 22.

## 2.0.11 — 2026-11-13

- Cambio automático de pestaña al marcar Listo/Entregado; Excel y
  WhatsApp solo en Entregados.
- APK 2.0.11: md5 `4de3a0d8dae4822d491e7a7613163ba5`, versionCode 21.

## 2.0.10 — 2026-11-13

- Botón **Listo** (`readyAt`); «Técnico» pasa a llamarse «Analista»
  en toda la app.
- APK 2.0.10: md5 `7de3ff5ac381974725764169e7111797`, versionCode 20.

## 2.0.9 — 2026-11-13

- Incluye todo lo de 2.0.8 (nunca liberada como APK aparte): bloqueo de
  cuenta tras 10 intentos fallidos de login solo para usuarios normales
  (nunca el admin), botón de desbloqueo del admin, y cambio de
  contraseña del admin y por usuario.
- Nuevo en 2.0.9: enlace «Olvidé mi contraseña» que manda un correo de
  restablecimiento en español cuando la cuenta tiene un correo real, y
  login biométrico (huella) ofrecido tras el primer login con
  contraseña, gestionable desde el botón Contraseña de la cuenta.
- Volver a dar de alta a un usuario borrado ya funciona: con la misma
  contraseña recupera la cuenta como estaba, y con otra contraseña crea
  una cuenta nueva con el mismo nombre de usuario; solo un nombre de
  usuario o correo activo da «ya registrado».
- APK 2.0.9: md5 `eef2c2fd0853b7a2f9d5666a53d585f1`, versionCode 19.

## 2.0.8

- Ver 2.0.9 (no se liberó como APK aparte).

## 2.0.7 — 2026-11-13

- El admin puede borrar usuarios; el equipo de renta entregado solo lo
  ve el admin, no los usuarios normales; compartir desde Recibir renta
  y Entrega Renta ofrece WhatsApp o correo y adjunta de verdad el
  Excel (arregla el bug en el que decía que el archivo se guardó pero
  no guardaba nada); el campo «Cuenta de red» se quitó de la
  preparación de equipos, de su Excel y de su PDF.
- El admin no puede borrar su propia cuenta.
- APK 2.0.7: md5 `139a3a0c14e0f779f70b58fd2cc17dcd`, versionCode 17.

## 2.0.6 — 2026-11-13

- Se quitaron los registros de acceso de la pantalla de login; login
  por usuario y contraseña, con correo opcional al crear usuarios;
  checkbox de recordar sesión; Por preparar muestra el nombre del
  técnico que entró, y el Excel de renta agrega una columna Analista
  (llamada Técnico en 2.0.6, renombrada en 2.0.10) con quien recibió el
  equipo en Recibir renta y quien lo entregó en Entrega Renta.
- APK 2.0.6: md5 `5d16ea691f870064360c82ca5a501312`, versionCode 16.

## 2.0.5 — 2026-11-12

- Arreglo del login: `#loginView {display:flex}` ganaba a `[hidden]`;
  con `[hidden]{display:none!important}` el login ya aparece.
  Confirmado por Gerardo: «Ya entre».
- APK 2.0.5: versionCode 15.

## 2.0.0 — 2026-11-12 (aprobada)

- Primera versión en la nube: una app con roles admin/usuario, login,
  equipos de renta sincronizados entre teléfonos por Firestore
  (con offline), el admin crea/desactiva usuarios desde la app, y
  secciones Por preparar, Recibir renta y Entrega Renta con inventario
  y accesorios por tipo (laptop: cargador, mouse, maletín; iPad:
  capacidad, cargador, cable; PC: CPU, capacidad, cable de corriente,
  mouse, teclado, cable de video, tarjeta de video adicional), cada
  sección de renta con su reporte de Excel.
- APK 2.0.0: versionCode 10.
