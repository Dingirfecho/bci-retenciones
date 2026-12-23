/* Datos ficticios del lote de demo. Empresas, CUIT y números inventados. */
var EMPRESA = { nombre: 'Distribuidora Pampa Sur S.A.', cuit: '30-71845203-8', casilla: 'cobranzas@pampasur.com.ar', carpeta: 'Drive › Cobranzas › Constancias › 2026-12' };

var CLIENTES = {
  ALG: { nombre: 'Frigorífico Los Algarrobos S.A.', cuit: '30-70966318-2', mail: 'pagos@losalgarrobos.com.ar' },
  NSO: { nombre: 'Supermercados Nuevo Sol S.A.', cuit: '30-71592274-2', mail: 'proveedores@nuevosol.com.ar' },
  RLI: { nombre: 'Constructora Río Lindo S.R.L.', cuit: '30-71238857-5', mail: 'tesoreria@riolindo.com.ar' },
  AND: { nombre: 'Laboratorio Andesfarma S.A.', cuit: '30-70411936-0', mail: 'cuentasapagar@andesfarma.com.ar' },
  AGL: { nombre: 'Agroinsumos del Litoral S.A.', cuit: '30-71760049-1', mail: 'pagos@agrolitoral.com.ar' },
  MCU: { nombre: 'Metalúrgica Cumbre S.A.', cuit: '30-71103385-4', mail: 'administracion@mcumbre.com.ar' }
};

/* Comprobantes que originan cada retención (el importe sobre el que retuvo el cliente) */
function _comp(id, cli, nro, fecha, neto, tipo) {
  return { id: id, cli: cli, cliente: CLIENTES[cli].nombre, cuit: CLIENTES[cli].cuit, numero: nro, fecha: fecha,
    neto: neto, iva: Math.round(neto * 0.21 * 100) / 100, tipo: tipo };
}
var COMPROBANTES = [
  _comp('OP1', 'ALG', '0001-00048213', '2026-12-02', 3500000, 'bienes'),
  _comp('OP2', 'NSO', '7781-00002291', '2026-12-03', 2800000, 'bienes'),
  _comp('OP3', 'RLI', '0002-00000915', '2026-12-04', 1500000, 'servicios'),
  _comp('OP4', 'AND', '0010-00000331', '2026-12-04', 4200000, 'bienes'),
  _comp('OP5', 'AGL', '0005-00017702', '2026-12-05', 2150000, 'bienes'),
  _comp('OP6', 'MCU', '0001-00003318', '2026-12-09', 940000, 'bienes'),
  _comp('OP7', 'ALG', '0001-00048390', '2026-12-10', 1900000, 'bienes'),
  _comp('OP8', 'AND', '0010-00000347', '2026-12-11', 2600000, 'bienes')
];

/* Constancias tal como llegan. "leido" es lo que devuelve el LLM (con confianza). */
function _c(id, comp, imp, jur, nro, fecha, importe, alic, origen, formato, extra) {
  var o = COMPROBANTES.filter(function (x) { return x.id === comp; })[0];
  var c = { id: id, comp: comp, impuesto: imp, jurisdiccion: jur || '', numero: nro, fecha: fecha, importe: importe, alic: alic,
    base: imp === 'IVA' ? o.iva : (imp === 'GAN' ? null : o.neto), agente: o.cliente, cuitAgente: o.cuit, cuitRetenido: EMPRESA.cuit,
    origen: origen, formato: formato, confianza: 0.97 };
  for (var k in extra || {}) c[k] = extra[k];
  return c;
}
var MAIL = 'mail', DRIVE = 'carpeta';
var CONSTANCIAS = [
  _c('C01', 'OP1', 'IIBB', 'Buenos Aires', 'ARBA 000418772', '2026-12-02', 61250, 0.0175, MAIL, 'PDF'),
  _c('C02', 'OP1', 'GAN', '', 'SICORE 2026-00045123', '2026-12-02', 65520, 0.02, MAIL, 'PDF'),
  _c('C03', 'OP2', 'IIBB', 'CABA', 'AGIP 0091-00027765', '2026-12-03', 84000, 0.03, DRIVE, 'PDF'),
  _c('C04', 'OP2', 'GAN', '', 'SICORE 2026-00112908', '2026-12-03', 51520, 0.02, DRIVE, 'PDF'),
  _c('C05', 'OP3', 'GAN', '', 'SICORE 2026-00007731', '2026-12-04', 28656.6, 0.02, MAIL, 'PDF'),
  _c('C06', 'OP4', 'IIBB', 'Buenos Aires', 'ARBA 000552014', '2026-12-04', 73500, 0.0175, MAIL, 'PDF'),
  _c('C07', 'OP4', 'IVA', '', 'SIRE 2026-00330187', '2026-12-04', 441000, 0.5, MAIL, 'PDF'),
  _c('C08', 'OP4', 'GAN', '', 'SICORE 2026-00330188', '2026-12-04', 79520, 0.02, MAIL, 'PDF'),
  _c('C09', 'OP4', 'IIBB', 'Buenos Aires', 'ARBA 000552014', '2026-12-04', 73500, 0.0175, DRIVE, 'PDF'),
  _c('C10', 'OP5', 'IIBB', 'Santa Fe', 'API 2026-0188410', '2026-12-05', 43000, 0.02, DRIVE, 'PDF'),
  _c('C11', 'OP5', 'GAN', '', 'SICORE 2026-00078821', '2026-12-05', 38520, 0.02, DRIVE, 'PDF'),
  _c('C12', 'OP6', 'IIBB', 'Buenos Aires', 'ARBA 000560931', '2026-12-09', 18450, 0.0175, MAIL, 'Foto',
    { confianza: 0.62, real: 16450, nota: 'Foto con poca luz: el «6» se lee como «8»' }),
  _c('C13', 'OP6', 'GAN', '', 'SICORE 2026-00009914', '2026-12-09', 14320, 0.02, MAIL, 'PDF'),
  _c('C14', 'OP7', 'IIBB', 'Buenos Aires', 'ARBA 000571206', '2026-12-10', 33250, 0.0175, MAIL, 'PDF'),
  _c('C15', 'OP7', 'GAN', '', 'SICORE 2026-00046007', '2026-12-10', 33520, 0.02, MAIL, 'PDF'),
  _c('C16', 'OP8', 'IIBB', 'Buenos Aires', 'ARBA 000580442', '2026-12-11', 45500, 0.0175, DRIVE, 'PDF'),
  _c('C17', 'OP8', 'IVA', '', 'SIRE 2026-00341552', '2026-12-11', 273000, 0.5, DRIVE, 'PDF'),
  _c('C18', 'OP8', 'GAN', '', 'SICORE 2026-00341553', '2026-12-11', 47520, 0.02, DRIVE, 'PDF')
];
