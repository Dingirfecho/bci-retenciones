# Demo interactiva · Retenciones impositivas · bci consulting

Constancias de retención (IIBB, Ganancias, IVA) que llegan por mail o a una carpeta compartida, leídas por un LLM y controladas con reglas fijas. Una persona aprueba solo las excepciones y lo aprobado queda contabilizado en SAP.

**Abrir:** `index.html` en el navegador. Para que «Probá la tuya» lea archivos PDF hay que abrirla por URL (GitHub Pages o un servidor local, por ejemplo `npx http-server`).

## Recorrido

| Paso | Qué muestra |
|---|---|
| 00 · Inicio | El problema y el lote de la demo (6 clientes, 18 constancias). |
| 01 · Recepción | Mails con adjuntos y carpeta compartida entrando solos. |
| 02 · Lectura | El LLM extrae cada campo con su confianza. Una foto con poca luz queda marcada (62%). |
| 03 · Controles | 7 reglas por constancia: duplicado, CUIT del agente, retenido, período, confianza, importe recalculado con padrón o régimen, cuenta. |
| 04 · Excepciones | Alícuota mayor a la del padrón (borrador de reclamo) y lectura dudosa (confirmar importe). |
| 05 · Asiento | Crédito fiscal por impuesto y jurisdicción, asiento resumido para aprobar y descarga en CSV/Excel. |
| 06 · Posteo en SAP | Cada retención aprobada se contabiliza en SAP con su número de documento (vista simulada). Es el punto hasta donde llega la solución. |
| 07 · Resultado | Tiempo, crédito fiscal y retenido de más del lote, y horas recuperadas por mes con supuestos editables. |
| + · Probá la tuya | Subir una constancia propia (PDF, foto o texto): se lee, se puede corregir, pasa por los controles y se ve cómo queda en el ERP y en un tablero. |

## Para presentar

- `?auto=1` arranca el recorrido solo (alrededor de 1:45). `?lang=en` lo pone en inglés. `?paso=try` abre directo en un paso.
- Teclas: `P` reproduce o pausa, `←` `→` cambian de paso, `C` oculta o muestra los subtítulos. `?cap=0` arranca sin subtítulos.
- Ventana recomendada: 1440×900 o pantalla completa.

## Probá la tuya: cómo se lee

- **PDF digital o texto pegado:** se lee en el navegador con pdf.js y `assets/lector.js`. El archivo no sale de la computadora.
- **Foto o escaneo** (o el modo «LLM vía orquestador»): se envía al orquestador, donde lo lee un LLM. El orquestador solo acepta pedidos desde los dominios autorizados, archivos de hasta 3 MB y 150 lecturas por día, y no guarda las constancias.
- Constancias ficticias para probar en `muestras/`.

## Archivos

- `assets/logic.js` · reglas de negocio (controles, recálculo, excepciones, resumen, el número).
- `assets/lector.js` · lector local de constancias y controles de una constancia suelta.
- `assets/data.js` · lote ficticio.
- `assets/app.js`, `assets/app.css` · interfaz y recorrido, con la identidad de bci consulting.

## Qué es de ejemplo

Empresas, CUIT, números de constancia y montos son ficticios. Las alícuotas de padrón, el régimen de Ganancias, el porcentaje de IVA y el plan de cuentas son **parámetros de ejemplo**: en cada cliente se cargan los vigentes. En el recorrido, la lectura del LLM está simulada; solo «Probá la tuya» llama al orquestador, y únicamente para fotos o escaneos. No se envían mails ni se contabiliza en un SAP real.
