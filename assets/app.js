/* Demo Retenciones · bci consulting — interfaz y recorrido */
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function sleep(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

var Q = new URLSearchParams(location.search);
var S = { lang: Q.get('lang') === 'en' ? 'en' : 'es', step: 0, auto: false, done: {}, res: {}, cur: 'C01' };
var TOK = 0;
function T(es, en) { return S.lang === 'en' ? en : es; }
function ars(n) {
  n = Number(n) || 0; var dec = Math.abs(n % 1) > 0.001 ? 2 : 0;
  return S.lang === 'en' ? 'ARS ' + n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: 2 })
    : '$\u00a0' + n.toLocaleString('es-AR', { minimumFractionDigits: dec, maximumFractionDigits: 2 });
}
function pct(a) { return (a * 100).toLocaleString(S.lang === 'en' ? 'en-US' : 'es-AR', { maximumFractionDigits: 2 }) + '%'; }
function nfmt(n, d) { return Number(n).toLocaleString(S.lang === 'en' ? 'en-US' : 'es-AR', { maximumFractionDigits: d || 0 }); }
function dia(iso) { var p = iso.split('-'); return p[2] + '/' + p[1]; }
async function w(ms, tok) { await sleep(ms); return tok === TOK; }

/* ── íconos de línea ── */
var ICO = {
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/>',
  carpeta: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h7.5A2.5 2.5 0 0 1 21 10v6.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5z"/>',
  doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
  foto: '<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.2"/>'
};
function ico(k) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + ICO[k] + '</svg>'; }

/* ── nombres ── */
var IMP = { IIBB: { es: 'Ingresos Brutos', en: 'Gross income tax (IIBB)' }, GAN: { es: 'Ganancias', en: 'Income tax' }, IVA: { es: 'IVA', en: 'VAT' } };
var ORG = { 'Buenos Aires': 'ARBA', CABA: 'AGIP', 'Córdoba': 'DGR Córdoba', 'Santa Fe': 'API Santa Fe' };
function impNom(c) { return T(IMP[c.impuesto].es, IMP[c.impuesto].en) + (c.jurisdiccion ? ' · ' + c.jurisdiccion : ''); }
function impCorto(c) { return (c.impuesto === 'GAN' ? T('Ganancias', 'Income') : c.impuesto) + (c.jurisdiccion ? ' ' + (ORG[c.jurisdiccion] || c.jurisdiccion) : ''); }
function compById(id) { return COMPROBANTES.filter(function (o) { return o.id === id; })[0]; }
function cById(id) { return CONSTANCIAS.filter(function (c) { return c.id === id; })[0]; }

/* ── cálculo (todo sale de logic.js) ── */
CONSTANCIAS.forEach(function (c) {
  c.leido = c.importe;                                 // lo que leyó el LLM
  if (c.impuesto === 'GAN') c.base = Math.round(c.importe / c.alic * 100) / 100;
});
function calcular() {
  var ctx = { comprobantes: {}, vistos: {}, nuestroCuit: EMPRESA.cuit };
  COMPROBANTES.forEach(function (o) { ctx.comprobantes[o.id] = o; });
  CONSTANCIAS.forEach(function (c) { c.check = controlarConstancia(c, ctx); c.duplicada = c.check.duplicada; });
}
calcular();
var EXC_INI = CONSTANCIAS.map(excepcionDe).filter(Boolean);
/* Nada en excepción se contabiliza hasta que una persona lo aprueba */
function marcarPendientes() {
  EXC_INI.forEach(function (e) { var r = S.res[e.constancia.id]; e.constancia.estado = !r || r === 'pedido' ? 'pendiente' : ''; });
}
marcarPendientes();

function estadoExc(id) {
  return { reclamo: T('Cargada · reclamo aprobado', 'Loaded · claim approved'), aceptar: T('Cargada', 'Loaded'),
    confirmado: T('Cargada · importe confirmado', 'Loaded · amount confirmed'), pedido: T('Constancia pedida', 'Certificate requested') }[S.res[id]] || T('Excepción', 'Exception');
}

/* ── pasos ── */
var STEPS = [
  { k: 'intro', n: '00', es: 'Inicio', en: 'Start', hold: 7000 },
  { k: 'rec', n: '01', es: 'Recepción', en: 'Intake', hold: 2500 },
  { k: 'lec', n: '02', es: 'Lectura', en: 'Reading', hold: 2000 },
  { k: 'ctl', n: '03', es: 'Controles', en: 'Checks', hold: 3500 },
  { k: 'exc', n: '04', es: 'Excepciones', en: 'Exceptions', hold: 2000 },
  { k: 'asi', n: '05', es: 'Asiento', en: 'Journal entry', hold: 6000 },
  { k: 'sap', n: '06', es: 'Posteo en SAP', en: 'SAP posting', hold: 5000 },
  { k: 'res', n: '07', es: 'Resultado', en: 'Result', hold: 10000 },
  { k: 'try', n: '+', es: 'Probá la tuya', en: 'Try your own', hold: 0 }
];
var N_RECORRIDO = STEPS.length - 1;
function cap(es, en, tag) {
  $('#cap-tag').textContent = tag || (STEPS[S.step].n + ' · ' + T(STEPS[S.step].es, STEPS[S.step].en));
  $('#cap-txt').textContent = T(es, en);
}
function pintarNav() {
  $('#steps').innerHTML = STEPS.map(function (s, i) {
    return '<button data-i="' + i + '" class="' + (i === S.step ? 'on ' : '') + (S.done[i] ? 'done' : '') + '"><span class="n">' + s.n + '</span>' + T(s.es, s.en) + '</button>';
  }).join('');
  $$('#steps button').forEach(function (b) { b.onclick = function () { parar(); ir(+b.dataset.i, true); }; });
  var nv = $('#steps'), act = $('#steps .on'); nv.scrollLeft = act.offsetLeft - nv.offsetLeft - 40;
  $('#b-prev span').textContent = T('Anterior', 'Back');
  $('#b-next span').textContent = T('Siguiente', 'Next');
  $('#b-play').firstChild.textContent = S.auto ? '❚❚ ' : '▶ ';
  $('#b-play span').textContent = S.auto ? T('Pausar recorrido', 'Pause walkthrough') : T('Recorrido automático (1:45)', 'Auto walkthrough (1:45)');
  $('#b-prev').disabled = S.step === 0; $('#b-next').disabled = S.step === STEPS.length - 1;
  $('#prog').style.width = (Math.min(S.step, N_RECORRIDO - 1) / (N_RECORRIDO - 1) * 100) + '%';
}
function textosFijos() {
  document.documentElement.lang = S.lang === 'en' ? 'en' : 'es-AR';
  $('#h-sol').textContent = T('Retenciones impositivas', 'Tax withholdings');
  $('#h-kick').textContent = T('Demo funcional · datos ficticios', 'Working demo · fictional data');
  document.title = T('Demo · Retenciones impositivas · bci consulting', 'Demo · Tax withholdings · bci consulting');
  $('#f1').textContent = T('Co-creamos transformaciones', 'We co-create transformations');
  $('#f2').textContent = T('Empresas, CUIT y montos ficticios · no se envían mails reales', 'Fictional companies, tax IDs and amounts · no real emails are sent');
  $$('.lang button').forEach(function (b) { b.classList.toggle('on', b.dataset.l === S.lang); });
}
async function ir(i, animar) {
  var tok = ++TOK; S.step = i; pintarNav();
  var st = $('#stage'); st.innerHTML = ''; window.scrollTo({ top: 0 });
  await RENDER[STEPS[i].k](st, tok, animar);
  if (tok !== TOK) return false;
  S.done[i] = true; pintarNav();
  return true;
}

/* ════ 00 · Inicio ════ */
var RENDER = {};
RENDER.intro = async function (st, tok) {
  cap('Una empresa argentina recibe 18 constancias de retención de sus clientes. Veamos cómo se leen, se controlan y quedan contabilizadas en SAP.',
    'An Argentine company receives 18 tax-withholding certificates from its customers. Watch them get read, checked and posted in SAP.');
  var juris = {}; CONSTANCIAS.forEach(function (c) { if (c.jurisdiccion) juris[c.jurisdiccion] = 1; });
  st.innerHTML = '<div class="hero"><div><div class="kicker">' + T('00 · El problema', '00 · The problem') + '</div>' +
    '<h2>' + T('Cada retención trae una constancia. <span class="acc">Alguien tiene que leerla, controlarla y cargarla.</span>', 'Every withholding comes with a certificate. <span class="acc">Someone has to read it, check it and key it in.</span>') + '</h2>' +
    '<p class="lead">' + T('En Argentina, los clientes grandes retienen Ingresos Brutos, Ganancias e IVA al pagar y mandan una constancia por cada retención: por mail, en PDF, en foto o en una carpeta compartida. Administración las descarga, las lee, controla la alícuota y las carga a mano. Si una alícuota está mal o una constancia se carga dos veces, el crédito fiscal queda mal.',
      'In Argentina, large customers withhold gross-income tax, income tax and VAT when they pay, and send one certificate per withholding: by email, as a PDF, a phone photo or in a shared folder. The finance team downloads, reads, checks the rate and keys in each one by hand. A wrong rate or a certificate loaded twice means a wrong tax credit.') + '</p>' +
    '<div class="sim">' + T('El LLM solo <b>lee</b>. Importes y alícuotas los controlan <b>reglas fijas y auditables</b>, y lo dudoso lo aprueba una persona.', 'The LLM only <b>reads</b>. Amounts and rates are checked by <b>fixed, auditable rules</b>, and a person approves anything uncertain.') + '</div></div>' +
    '<div><div class="cd"><div class="ch k"><span>' + T('Lote de esta demo', 'This demo batch') + '</span><span>' + T('diciembre 2026', 'December 2026') + '</span></div><div class="cb">' +
    '<div class="row"><span class="k">' + T('Empresa', 'Company') + '</span><span class="v">' + EMPRESA.nombre + '</span></div>' +
    '<div class="row"><span class="k">' + T('Clientes que retienen', 'Withholding customers') + '</span><span class="v">' + Object.keys(CLIENTES).length + '</span></div>' +
    '<div class="row"><span class="k">' + T('Constancias recibidas', 'Certificates received') + '</span><span class="v">' + CONSTANCIAS.length + '</span></div>' +
    '<div class="row"><span class="k">' + T('Impuestos', 'Taxes') + '</span><span class="v">IIBB (' + Object.keys(juris).length + ' ' + T('jurisdicciones', 'provinces') + ') · ' + T('Ganancias', 'Income tax') + ' · ' + T('IVA', 'VAT') + '</span></div>' +
    '</div></div>' +
    '<div class="pipe"><span><b>01</b>' + T('Recepción', 'Intake') + '</span><span><b>02</b>' + T('Lectura (LLM)', 'Reading (LLM)') + '</span><span><b>03</b>' + T('Controles', 'Checks') + '</span><span><b>04</b>' + T('Excepciones', 'Exceptions') + '</span><span><b>05</b>' + T('Asiento', 'Journal entry') + '</span><span><b>06</b>' + T('Posteo en SAP', 'SAP posting') + '</span><span><b>07</b>' + T('Resultado', 'Result') + '</span></div>' +
    '<div class="btnrow" style="margin-top:20px"><button class="btn pri" id="go1">' + T('Procesar el lote →', 'Process the batch →') + '</button><button class="btn" id="go2">' + T('Probá con tu constancia', 'Try your own certificate') + '</button></div></div></div>';
  $('#go1').onclick = function () { ir(1, true); };
  $('#go2').onclick = function () { parar(); ir(STEPS.length - 1, true); };
};

/* ════ 01 · Recepción ════ */
RENDER.rec = async function (st, tok, animar) {
  cap('Las constancias llegan por mail o a la carpeta compartida, en PDF o en foto. El orquestador las toma solas, a cualquier hora.',
    'Certificates arrive by email or in a shared folder, as PDFs or phone photos. The orchestrator picks them up by itself, 24/7.');
  var mails = [], files = [];
  COMPROBANTES.forEach(function (o) {
    var cs = CONSTANCIAS.filter(function (c) { return c.comp === o.id && c.origen === 'mail'; });
    if (cs.length) mails.push({ o: o, cs: cs });
    CONSTANCIAS.forEach(function (c) { if (c.comp === o.id && c.origen === 'carpeta') files.push(c); });
  });
  function fname(c) { return impCorto(c).replace(/\s+/g, '_') + '_' + c.numero.split(' ').pop() + (c.formato === 'Foto' ? '.jpg' : '.pdf'); }
  st.innerHTML = '<div class="kicker">' + T('01 · Recepción', '01 · Intake') + '</div><h2 class="stitle">' + T('Las constancias entran solas: por mail y por carpeta', 'Certificates come in on their own: by email and shared folder') + '</h2>' +
    '<div class="grid2 par" style="margin-top:14px">' +
    '<div class="cd inb"><div class="ch k"><span>' + ico('mail') + ' ' + EMPRESA.casilla + '</span><span id="n-m">0</span></div><div class="lst" id="l-m"></div></div>' +
    '<div class="cd inb"><div class="ch k"><span>' + ico('carpeta') + ' ' + T('Carpeta compartida', 'Shared folder') + '</span><span id="n-f">0</span></div><div class="note" style="padding:8px 18px 0">' + EMPRESA.carpeta + '</div><div class="lst" id="l-f"></div></div></div>' +
    '<div class="grid3" style="margin-top:14px"><div class="kpi"><div class="l">' + T('Constancias recibidas', 'Certificates received') + '</div><div class="v counter" id="k-c">0</div></div>' +
    '<div class="kpi"><div class="l">' + T('Clientes que retienen', 'Withholding customers') + '</div><div class="v counter" id="k-o">0</div></div>' +
    '<div class="kpi"><div class="l">' + T('Formato', 'Format') + '</div><div class="v" style="font-size:18px;margin-top:10px">PDF · ' + T('foto', 'photo') + ' · ' + T('cuerpo del mail', 'email body') + '</div></div></div>';
  var lm = $('#l-m'), lf = $('#l-f'), vistos = {};
  var eventos = [];
  COMPROBANTES.forEach(function (o) {
    mails.filter(function (m) { return m.o === o; }).forEach(function (m) {
      eventos.push(function () { lm.insertAdjacentHTML('beforeend', '<div class="it"><span class="ic">' + ico('mail') + '</span><div><b>' + CLIENTES[o.cli].mail + '</b><div>' + T('Constancias de retención · pago ', 'Withholding certificates · payment ') + o.numero + '</div><div>' + m.cs.map(function (c) { return '<span class="att">' + ico(c.formato === 'Foto' ? 'foto' : 'doc') + fname(c) + '</span>'; }).join('') + '</div><div class="s">' + dia(o.fecha) + '</div></div></div>'); vistos[o.cli] = 1; return m.cs.length; });
    });
    files.filter(function (c) { return c.comp === o.id; }).forEach(function (c) {
      eventos.push(function () { lf.insertAdjacentHTML('beforeend', '<div class="it"><span class="ic">' + ico('doc') + '</span><div>' + fname(c) + '<div class="s">' + esc(o.cliente) + ' · ' + dia(c.fecha) + '</div></div></div>'); vistos[o.cli] = 1; return 1; });
    });
  });
  var nc = 0;
  for (var i = 0; i < eventos.length; i++) {
    nc += eventos[i]();
    $('#k-c').textContent = nc; $('#k-o').textContent = Object.keys(vistos).length;
    $('#n-m').textContent = lm.children.length; $('#n-f').textContent = lf.children.length;
    [lm, lf].forEach(function (l) { l.scrollTop = l.scrollHeight; });
    var all = $$('.inb .it:not(.in)'); all.forEach(function (e) { requestAnimationFrame(function () { e.classList.add('in'); }); });
    if (animar && !(await w(420, tok))) return;
  }
};

/* ════ 02 · Lectura ════ */
function docHtml(c) {
  var o = compById(c.comp), foto = c.formato === 'Foto';
  var titulo = c.impuesto === 'IIBB' ? T('Constancia de retención · Ingresos Brutos', 'Withholding certificate · Gross income tax') :
    c.impuesto === 'GAN' ? T('Certificado de retención · Impuesto a las Ganancias', 'Withholding certificate · Income tax') : T('Certificado de retención · IVA', 'Withholding certificate · VAT');
  var org = c.impuesto === 'IIBB' ? ORG[c.jurisdiccion] : c.impuesto === 'GAN' ? 'SICORE' : 'SIRE';
  var imp = foto ? '$ 1<span style="filter:blur(1.4px)">6</span>.450,00' : '$ ' + c.importe.toLocaleString('es-AR', { minimumFractionDigits: 2 });
  var f = [
    ['ag', T('Agente de retención', 'Withholding agent'), c.agente], ['cuitA', 'CUIT', c.cuitAgente],
    ['ret', T('Sujeto retenido', 'Withheld party'), EMPRESA.nombre], ['cuitR', 'CUIT', c.cuitRetenido],
    ['nro', T('Nº de constancia', 'Certificate no.'), c.numero], ['fecha', T('Fecha', 'Date'), c.fecha.split('-').reverse().join('/')],
    ['op', T('Comprobante de pago', 'Payment'), o.numero], ['base', T('Base imponible', 'Taxable base'), '$ ' + c.base.toLocaleString('es-AR', { minimumFractionDigits: 2 })],
    ['alic', T('Alícuota', 'Rate'), (c.alic * 100).toLocaleString('es-AR', { minimumFractionDigits: 2 }) + (c.impuesto === 'IVA' ? '% ' + T('del IVA', 'of VAT') : '%')],
    ['imp', T('Importe retenido', 'Amount withheld'), imp]
  ];
  return '<div class="doc' + (foto ? ' foto' : '') + '"><div class="org">' + org + '<br>' + c.formato + '</div><h4>' + titulo + '</h4>' +
    f.map(function (x) { return '<div class="f" data-f="' + x[0] + '"><span>' + x[1] + '</span><b>' + x[2] + '</b></div>'; }).join('') +
    '<div class="sello">' + esc(c.agente.split(' ').slice(0, 2).join(' ')) + '<br>' + T('Tesorería', 'Treasury') + '</div></div>';
}
function lecturaHtml(c) {
  var lo = c.confianza < PARAM.confianzaMin;
  var rows = [[T('Agente', 'Agent'), c.agente], ['CUIT', c.cuitAgente], [T('Impuesto', 'Tax'), impNom(c)], [T('Constancia', 'Certificate'), c.numero],
    [T('Fecha', 'Date'), dia(c.fecha)], [T('Pago', 'Payment'), compById(c.comp).numero], [T('Base', 'Base'), ars(c.base)], [T('Alícuota', 'Rate'), pct(c.alic)]];
  return rows.map(function (r) { return '<div class="row"><span class="k">' + r[0] + '</span><span class="v">' + esc(r[1]) + ' <span class="conf"><i style="width:' + (96 + (r[0].length % 4)) + '%"></i></span></span></div>'; }).join('') +
    '<div class="row"><span class="k">' + T('Importe', 'Amount') + '</span><span class="v"><b>' + ars(c.leido) + '</b> <span class="conf' + (lo ? ' lo' : '') + '"><i style="width:' + Math.round(c.confianza * 100) + '%"></i></span> ' + Math.round(c.confianza * 100) + '%</span></div>' +
    (lo ? '<div class="hall"><div class="h"><span>' + T('Lectura dudosa', 'Uncertain reading') + '</span><span class="chip wr">' + T('a confirmar', 'to confirm') + '</span></div><div class="d">' + T('Foto con poca luz: el «6» puede ser «8». El LLM no adivina: lo marca para que lo confirme una persona.', 'Low-light photo: the "6" may be an "8". The LLM does not guess: it flags it for a person to confirm.') + '</div></div>' : '');
}
RENDER.lec = async function (st, tok, animar) {
  cap('El LLM lee cada constancia y extrae agente, CUIT, impuesto, jurisdicción, número, base, alícuota e importe, con su nivel de confianza.',
    'The LLM reads each certificate and extracts agent, tax ID, tax, province, number, base, rate and amount, each with a confidence score.');
  st.innerHTML = '<div class="kicker">' + T('02 · Lectura', '02 · Reading') + '</div><h2 class="stitle">' + T('El LLM lee cada constancia, en el formato que venga', 'The LLM reads every certificate, whatever the format') + '</h2>' +
    '<div class="grid2" style="margin-top:14px"><div id="doc"></div><div class="cd"><div class="ch ac"><span>' + T('Lo que extrajo el LLM', 'What the LLM extracted') + '</span><span id="l-id"></span></div><div class="cb" id="lect"></div></div></div>' +
    '<div class="chips" id="chips">' + CONSTANCIAS.map(function (c) { return '<span class="chip" data-c="' + c.id + '">' + c.id + ' · ' + impCorto(c) + '</span>'; }).join('') + '</div>';
  function mostrar(c) {
    S.cur = c.id; $('#doc').innerHTML = docHtml(c); $('#lect').innerHTML = lecturaHtml(c); $('#l-id').textContent = c.id + ' · ' + c.formato;
    $$('#chips .chip').forEach(function (x) { x.classList.toggle('cur', x.dataset.c === c.id); });
  }
  function marcar(c) { var ch = $('#chips .chip[data-c="' + c.id + '"]'); ch.classList.add(c.confianza < PARAM.confianzaMin ? 'wr' : 'ok'); }
  $$('#chips .chip').forEach(function (x) { x.onclick = function () { parar(); TOK++; var c = cById(x.dataset.c); mostrar(c); $$('.doc .f').forEach(function (f) { f.classList.add(f.dataset.f === 'imp' && c.confianza < PARAM.confianzaMin ? 'lw' : 'hl'); }); }; });
  if (!animar) { CONSTANCIAS.forEach(marcar); mostrar(cById(S.cur)); return; }
  for (var i = 0; i < CONSTANCIAS.length; i++) {
    var c = CONSTANCIAS[i]; mostrar(c);
    var fs = $$('.doc .f'), lento = i === 0, dud = c.confianza < PARAM.confianzaMin;
    $('#lect').style.opacity = .25;
    for (var j = 0; j < fs.length; j++) {
      fs[j].classList.add(fs[j].dataset.f === 'imp' && dud ? 'lw' : 'hl');
      if (!(await w(lento ? 230 : dud ? 120 : 45, tok))) return;
    }
    $('#lect').style.opacity = 1; marcar(c);
    if (dud) cap('Foto con poca luz: el LLM duda del importe (62%). No adivina: lo deja marcado para que lo confirme una persona.', 'Low-light photo: the LLM is unsure of the amount (62%). It does not guess: it flags it for a person to confirm.');
    if (!(await w(lento ? 2600 : dud ? 4200 : 380, tok))) return;
    if (dud) cap('El LLM lee cada constancia y extrae agente, CUIT, impuesto, jurisdicción, número, base, alícuota e importe, con su nivel de confianza.', 'The LLM reads each certificate and extracts agent, tax ID, tax, province, number, base, rate and amount, each with a confidence score.');
  }
};

/* ════ 03 · Controles ════ */
RENDER.ctl = async function (st, tok, animar) {
  cap('Reglas fijas, no el LLM: dígito verificador del CUIT, duplicados, período y el importe recalculado con la alícuota del padrón o del régimen.',
    'Fixed rules, not the LLM: tax-ID check digit, duplicates, period, and the amount recomputed with the official registry rate or regime.');
  var cols = [['dup', T('Única', 'Unique')], ['cuitA', T('CUIT agente', 'Agent ID')], ['cuitR', T('Retenido', 'Withheld')], ['per', T('Período', 'Period')], ['conf', T('Lectura', 'Reading')], ['alic', T('Importe vs. regla', 'Amount vs rule')], ['cta', T('Cuenta', 'Account')]];
  st.innerHTML = '<div class="kicker">' + T('03 · Controles', '03 · Checks') + '</div><h2 class="stitle">' + T('Cada constancia pasa 7 controles con reglas auditables', 'Every certificate goes through 7 auditable rule checks') + '</h2>' +
    '<p class="sdesc">' + T('Alícuotas de padrón: ARBA 1,75% · AGIP 1,50% · Santa Fe 2,00%. Ganancias: 2% sobre el excedente del mínimo. IVA: 50% del IVA facturado. <span class="muted">(Parámetros de ejemplo: se cargan los vigentes de cada cliente.)</span>',
      'Registry rates: Buenos Aires 1.75% · CABA 1.50% · Santa Fe 2.00%. Income tax: 2% over the exempt minimum. VAT: 50% of invoiced VAT. <span class="muted">(Sample parameters: each client loads its current ones.)</span>') + '</p>' +
    '<div class="tw" style="margin-top:12px"><table class="tight"><thead><tr><th>' + T('Constancia', 'Certificate') + '</th><th>' + T('Cliente', 'Customer') + '</th><th style="text-align:right">' + T('Importe', 'Amount') + '</th>' +
    cols.map(function (c) { return '<th style="text-align:center">' + c[1] + '</th>'; }).join('') + '<th>' + T('Resultado', 'Result') + '</th></tr></thead><tbody>' +
    CONSTANCIAS.map(function (c) {
      var ch = {}; c.check.controles.forEach(function (x) { ch[x.k] = x; });
      var res = c.duplicada ? '<span class="chip">' + T('Duplicada', 'Duplicate') + '</span>' :
        c.check.controles.some(function (x) { return !x.ok; }) ? '<span class="chip wr">' + T('A revisar', 'To review') + '</span>' : '<span class="chip ok">OK</span>';
      return '<tr class="' + (animar ? 'hid ' : '') + (c.duplicada ? 'dupr' : '') + '" data-c="' + c.id + '"><td><b>' + c.id + '</b> · ' + impCorto(c) + '</td><td>' + esc(c.agente) + '</td><td style="text-align:right">' + ars(c.leido) + '</td>' +
        cols.map(function (k) { var x = ch[k[0]]; if (!x) return '<td></td>'; var cl = x.ok ? 'ok' : x.lv ? 'lv' : 'no'; return '<td class="ck ' + cl + '" title="' + esc(x.txt) + '">' + (x.ok ? '✓' : x.lv ? '!' : '✗') + '</td>'; }).join('') +
        '<td>' + res + '</td></tr>';
    }).join('') + '</tbody></table></div><div id="ctl-sum" style="margin-top:12px"></div>';
  var trs = $$('tbody tr');
  for (var i = 0; animar && i < trs.length; i++) {
    trs[i].classList.remove('hid'); trs[i].classList.add('flash'); trs[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    var c = cById(trs[i].dataset.c);
    if (c.duplicada) cap('La misma constancia llegó por mail y por la carpeta: se carga una sola vez. Cero cargas duplicadas.', 'The same certificate arrived by email and in the folder: it is loaded only once. Zero duplicate entries.');
    else if (c.id === 'C03') cap('Supermercados Nuevo Sol retuvo IIBB CABA al 3%, pero según el padrón nos corresponde 1,5%: queda marcada.', 'Supermercados Nuevo Sol withheld CABA gross-income tax at 3%, but the registry rate is 1.5%: flagged.');
    else if (c.id === 'C12') cap('La lectura dudosa del importe no pasa el control: no coincide con la regla y queda para confirmar.', 'The uncertain amount fails the check: it does not match the rule and is held for confirmation.');
    var dur = (c.duplicada || c.id === 'C03' || c.id === 'C12') ? 2600 : 330;
    if (!(await w(dur, tok))) return;
  }
  var ok = CONSTANCIAS.filter(function (c) { return !c.duplicada && c.check.controles.every(function (x) { return x.ok; }); }).length;
  var dup = CONSTANCIAS.filter(function (c) { return c.duplicada; }).length;
  $('#ctl-sum').innerHTML = '<div class="btnrow"><span class="chip ok">' + ok + ' OK</span><span class="chip">' + dup + ' ' + T('duplicada descartada', 'duplicate discarded') + '</span><span class="chip wr">' + (CONSTANCIAS.length - ok - dup) + ' ' + T('a revisar', 'to review') + '</span></div>';
};

/* ════ 04 · Excepciones ════ */
function mailAlicuota(e) {
  var c = e.constancia, o = compById(c.comp);
  return T('Para: ' + CLIENTES[o.cli].mail + '\nAsunto: Retención IIBB CABA · constancia ' + c.numero + '\n\nHola, equipo de ' + o.cliente + ':\n\nEn la constancia ' + c.numero + ' del ' + dia(c.fecha) + ' nos retuvieron IIBB CABA al ' + pct(c.alic) + ' (' + ars(c.importe) + '). Según el padrón de AGIP vigente, nuestra alícuota es ' + pct(PARAM.padronIIBB.CABA) + ' (' + ars(c.check.esperado.importe) + ').\n\n¿Nos confirman la actualización del padrón y la devolución de ' + ars(e.monto) + ', o su compensación en el próximo pago?\n\nGracias,\nAdministración · ' + EMPRESA.nombre,
    'To: ' + CLIENTES[o.cli].mail + '\nSubject: CABA gross-income withholding · certificate ' + c.numero + '\n\nHello ' + o.cliente + ' team,\n\nOn certificate ' + c.numero + ' of ' + dia(c.fecha) + ' you withheld CABA gross-income tax at ' + pct(c.alic) + ' (' + ars(c.importe) + '). Per the current AGIP registry our rate is ' + pct(PARAM.padronIIBB.CABA) + ' (' + ars(c.check.esperado.importe) + ').\n\nCould you update the registry and refund ' + ars(e.monto) + ', or offset it on your next payment?\n\nThanks,\nFinance · ' + EMPRESA.nombre);
}
function excCard(e, i) {
  var c = e.constancia, r = S.res[c.id], tit, izq, der, btns;
  if (e.tipo === 'alicuota') {
    tit = T('Alícuota mayor a la del padrón', 'Rate above the official registry');
    izq = '<p>' + T(c.agente + ' retuvo IIBB CABA al <b>' + pct(c.alic) + '</b>. Según el padrón de AGIP nos corresponde <b>' + pct(PARAM.padronIIBB.CABA) + '</b>.', c.agente + ' withheld CABA gross-income tax at <b>' + pct(c.alic) + '</b>. The AGIP registry rate for us is <b>' + pct(PARAM.padronIIBB.CABA) + '</b>.') + '</p>' +
      '<div class="row"><span class="k">' + T('Retenido', 'Withheld') + '</span><span class="v">' + ars(c.importe) + '</span></div><div class="row"><span class="k">' + T('Correspondía', 'Should be') + '</span><span class="v">' + ars(c.check.esperado.importe) + '</span></div><div class="row"><span class="k">' + T('En exceso', 'Excess') + '</span><span class="v acc"><b>' + ars(e.monto) + '</b></span></div>';
    der = '<div class="kicker">' + T('Borrador del LLM · no se envía sin aprobación', 'LLM draft · nothing is sent without approval') + '</div><div class="mail">' + esc(mailAlicuota(e)) + '</div>';
    btns = [['reclamo', T('Aprobar reclamo', 'Approve claim'), 1], ['aceptar', T('Aceptar como está', 'Accept as is')]];
  } else {
    tit = T('Lectura dudosa del importe', 'Uncertain amount reading');
    izq = '<p>' + T('El LLM leyó <b>' + ars(c.leido) + '</b> con 62% de confianza. La base de <b>' + ars(c.base) + '</b> por la alícuota de padrón (1,75%) da <b>' + ars(e.sugerido) + '</b>.', 'The LLM read <b>' + ars(c.leido) + '</b> with 62% confidence. The <b>' + ars(c.base) + '</b> base times the registry rate (1.75%) gives <b>' + ars(e.sugerido) + '</b>.') + '</p>' +
      '<div class="row"><span class="k">' + T('Sugerido', 'Suggested') + '</span><span class="v acc"><b>' + ars(e.sugerido) + '</b></span></div>';
    der = '<div class="kicker">' + T('Recorte de la foto', 'Photo crop') + '</div><div class="crop">$ 1<span style="filter:blur(1.6px)">6</span>.450,00<small>' + c.numero + ' · ' + esc(c.agente) + '</small></div>';
    btns = [['confirmado', T('Confirmar ', 'Confirm ') + ars(e.sugerido), 1], ['pedido', T('Pedir constancia nueva', 'Request new certificate')]];
  }
  return '<div class="cd exc' + (r ? ' res' : '') + '" data-c="' + c.id + '"><div class="ch ' + (r ? '' : 'ac') + '"><span>' + T('Excepción ', 'Exception ') + (i + 1) + ' · ' + tit + '</span><span>' + c.id + ' · ' + esc(c.agente) + '</span></div>' +
    '<div class="cb"><div>' + izq + '</div><div>' + der +
    '<div class="opt">' + (r ? '<span class="chip ok">✓ ' + T('Resuelta', 'Resolved') + ' · ' + estadoExc(c.id) + '</span>' : btns.map(function (b) { return '<button class="btn ' + (b[2] ? 'pri' : '') + '" data-r="' + b[0] + '">' + b[1] + '</button>'; }).join('')) + '</div></div></div></div>';
}
function resolver(id, r) {
  S.res[id] = r;
  if (r === 'confirmado') { var c = cById(id); c.importe = c.real; c.confianza = 1; calcular(); }
  marcarPendientes();
}
RENDER.exc = async function (st, tok, animar) {
  var n = EXC_INI.length;
  cap('Solo ' + n + ' de ' + CONSTANCIAS.length + ' constancias necesitan a una persona. Cada una llega explicada y con la propuesta lista: aprobar lleva segundos.',
    'Only ' + n + ' of ' + CONSTANCIAS.length + ' certificates need a person. Each arrives explained, with a proposal ready: approving takes seconds.');
  function pintar() {
    st.innerHTML = '<div class="kicker">' + T('04 · Excepciones', '04 · Exceptions') + '</div><h2 class="stitle">' + T('Una persona decide solo lo dudoso', 'A person decides only what is uncertain') + '</h2>' +
      '<p class="sdesc" style="margin-bottom:12px">' + T('Nada se manda ni se contabiliza sin aprobación. El LLM redacta, la persona decide.', 'Nothing is sent or booked without approval. The LLM drafts, the person decides.') + '</p>' +
      EXC_INI.map(excCard).join('');
    $$('.exc .btn').forEach(function (b) { b.onclick = function () { parar(); resolver(b.closest('.exc').dataset.c, b.dataset.r); pintar(); }; });
  }
  pintar();
  if (!animar) return;
  var hechas = 0;
  for (var i = 0; i < n; i++) {
    var e = EXC_INI[i], id = e.constancia.id, sel = '.exc[data-c="' + id + '"]';
    if (S.res[id]) continue;
    $(sel).scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (!(await w(e.tipo === 'lectura' ? 3800 : 5200, tok))) return;
    if (S.res[id]) continue;                            // la resolvió quien está mirando
    var b = $(sel + ' .btn.pri'); b.classList.add('hot');
    if (!(await w(1100, tok))) return;
    resolver(id, b.dataset.r); pintar(); hechas++;
    $(sel).scrollIntoView({ block: 'center' });
    if (!(await w(1100, tok))) return;
  }
  if (hechas) cap(n + ' de ' + n + ' excepciones resueltas en menos de un minuto.', n + ' of ' + n + ' exceptions resolved in under a minute.');
};

/* ════ 05 · Asiento ════ */
function minutosLote() {
  return { manual: CONSTANCIAS.length * 6, sol: 10 + EXC_INI.length * 2 };
}
function csv() {
  var h = ['constancia', 'origen', 'formato', 'cliente', 'cuit_agente', 'pago', 'impuesto', 'jurisdiccion', 'numero', 'fecha', 'base', 'alicuota', 'importe', 'cuenta', 'estado'];
  var rows = CONSTANCIAS.map(function (c) {
    var ok = c.check.controles.every(function (x) { return x.ok; });
    return [c.id, c.origen, c.formato, c.agente, c.cuitAgente, compById(c.comp).numero, c.impuesto, c.jurisdiccion, c.numero, c.fecha, c.base, c.alic, c.importe, PARAM.cuentas[c.impuesto],
      c.duplicada ? 'duplicada descartada' : c.estado === 'pendiente' ? 'pendiente' : S.res[c.id] ? 'cargada (' + S.res[c.id] + ')' : ok ? 'cargada' : 'a revisar'];
  });
  var s = [h].concat(rows).map(function (r) { return r.map(function (v) { v = String(v == null ? '' : v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(';'); }).join('\n');
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + s], { type: 'text/csv' })); a.download = 'retenciones_2026-12.csv'; a.click();
}
RENDER.asi = async function (st, tok, animar) {
  cap('El lote queda cerrado: crédito fiscal por impuesto y jurisdicción, y el asiento armado para que lo apruebe una persona.',
    'The batch is closed: tax credit by tax and province, and the journal entry ready for a person to approve.');
  marcarPendientes();
  var R = resumenLote(CONSTANCIAS);
  var dup = CONSTANCIAS.filter(function (c) { return c.duplicada; }).length;
  var pend = CONSTANCIAS.filter(function (c) { return !c.duplicada && c.estado === 'pendiente'; }).length;
  var cargadas = CONSTANCIAS.length - dup - pend;
  var exceso = EXC_INI.filter(function (e) { return e.tipo === 'alicuota'; }).reduce(function (s, e) { return s + e.monto; }, 0);
  st.innerHTML = '<div class="kicker">' + T('05 · Asiento', '05 · Journal entry') + '</div><h2 class="stitle">' + T('El lote cerrado, con el asiento listo para aprobar', 'The batch closed, with the journal entry ready to approve') + '</h2>' +
    '<div class="kpis" style="margin-top:14px">' +
    '<div class="kpi"><div class="l">' + T('Constancias listas', 'Certificates ready') + '</div><div class="v">' + cargadas + ' / ' + (CONSTANCIAS.length - dup) + '</div><div class="s">' + (pend ? pend + ' ' + T('esperando a una persona', 'waiting for a person') : T('sin pendientes', 'none pending')) + '</div></div>' +
    '<div class="kpi"><div class="l">' + T('Crédito fiscal del lote', 'Batch tax credit') + '</div><div class="v acc">' + ars(R.total) + '</div><div class="s">' + T('por impuesto y jurisdicción', 'by tax and province') + '</div></div>' +
    '<div class="kpi"><div class="l">' + T('Retenido de más detectado', 'Excess withholding found') + '</div><div class="v">' + ars(exceso) + '</div><div class="s">' + T('con el reclamo redactado', 'with the claim drafted') + '</div></div>' +
    '<div class="kpi"><div class="l">' + T('Duplicadas descartadas', 'Duplicates discarded') + '</div><div class="v">' + dup + '</div><div class="s">' + T('llegó por mail y por carpeta', 'came by email and folder') + '</div></div></div>' +
    '<div class="grid2"><div class="cd"><div class="ch k"><span>' + T('Crédito fiscal por impuesto', 'Tax credit by tax') + '</span><span>' + T('base para la DDJJ', 'basis for the return') + '</span></div><div class="tw flat"><table><thead><tr><th>' + T('Impuesto', 'Tax') + '</th><th style="text-align:right">' + T('Constancias', 'Certificates') + '</th><th style="text-align:right">' + T('Importe', 'Amount') + '</th></tr></thead><tbody>' +
    R.lineas.map(function (l) { return '<tr><td>' + impNom(l) + '</td><td style="text-align:right">' + l.n + '</td><td style="text-align:right">' + ars(l.importe) + '</td></tr>'; }).join('') +
    '<tr class="tot"><td>Total</td><td style="text-align:right">' + cargadas + '</td><td style="text-align:right">' + ars(R.total) + '</td></tr></tbody></table></div></div>' +
    '<div class="cd"><div class="ch k"><span>' + T('Asiento resumido de retenciones', 'Withholdings journal entry') + '</span><span>' + T('para aprobar', 'for approval') + '</span></div><div class="tw flat"><table><thead><tr><th>' + T('Cuenta', 'Account') + '</th><th style="text-align:right">' + T('Debe', 'Debit') + '</th><th style="text-align:right">' + T('Haber', 'Credit') + '</th></tr></thead><tbody>' +
    ['GAN', 'IIBB', 'IVA'].map(function (k) { var s = R.lineas.filter(function (l) { return l.impuesto === k; }).reduce(function (a, l) { return a + l.importe; }, 0); return '<tr><td>' + PARAM.cuentas[k] + '</td><td style="text-align:right">' + ars(s) + '</td><td></td></tr>'; }).join('') +
    '<tr><td>1.1.3.01 ' + T('Deudores por ventas', 'Accounts receivable') + '</td><td></td><td style="text-align:right">' + ars(R.total) + '</td></tr>' +
    '<tr class="tot"><td>' + T('Totales', 'Totals') + '</td><td style="text-align:right">' + ars(R.total) + '</td><td style="text-align:right">' + ars(R.total) + '</td></tr></tbody></table></div></div></div>' +
    '<div class="btnrow" style="margin-top:18px"><button class="btn pri" id="b-csv">' + T('Descargar planilla (CSV / Excel)', 'Download sheet (CSV / Excel)') + '</button>' +
    '<span class="note">' + T('Los reclamos quedan como borradores aprobados: la demo no envía mails.', 'Claims stay as approved drafts: the demo sends no email.') + '</span></div>';
  $('#b-csv').onclick = csv;
  if (animar) { $$('.kpi', st).forEach(function (k, i) { k.style.opacity = 0; setTimeout(function () { k.style.transition = 'opacity .4s'; k.style.opacity = 1; }, 250 * i); }); await w(1200, tok); }
};

/* ════ 06 · Posteo en SAP (vista simulada) ════ */
function cuentaSAP(c) { return { IIBB: '1140301', GAN: '1140101', IVA: '1140201' }[c.impuesto] || '1140900'; }
/* Documento contable de una constancia. e = { t: estado del título, ok, pie } */
function docSAP(c, e) {
  var hoy = new Date().toISOString().slice(0, 10).split('-').reverse().join('.');
  var fdoc = (c.fecha || '').split('-').reverse().join('.');
  var desc = (c.impuesto === 'GAN' ? 'Ret. Ganancias' : c.impuesto === 'IVA' ? 'Ret. IVA' : 'Ret. IIBB ' + (c.jurisdiccion || '')) + ' ' + (c.numero || '');
  var cli = 'C' + String(c.cuitAgente || '').replace(/\D/g, '').slice(2, 10);
  var nfm = function (n) { return Number(n || 0).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  return '<div class="erp"><div class="erp-t"><span>' + T('Contabilizar documento: vista de resumen', 'Post document: overview') + '</span><span>' + esc(e.t) + '</span></div>' +
      '<div class="erp-h">' +
      [[T('Sociedad', 'Company code'), '1000'], [T('Clase de documento', 'Document type'), 'DZ'], [T('Fecha documento', 'Document date'), fdoc], [T('Fecha contable', 'Posting date'), hoy], [T('Referencia', 'Reference'), c.numero || ''], [T('Texto cabecera', 'Header text'), desc.slice(0, 25)], [T('Moneda', 'Currency'), 'ARS']].map(function (f) { return '<div><label>' + f[0] + '</label><span>' + esc(f[1]) + '</span></div>'; }).join('') +
      '</div><table class="erp-g"><thead><tr><th>Pos</th><th>CT</th><th>' + T('Cuenta', 'Account') + '</th><th>' + T('Denominación', 'Description') + '</th><th style="text-align:right">' + T('Importe', 'Amount') + '</th><th>' + T('Asignación', 'Assignment') + '</th></tr></thead><tbody>' +
      '<tr><td>001</td><td>40</td><td>' + cuentaSAP(c) + '</td><td>' + esc((PARAM.cuentas[c.impuesto] || '').replace(/^[\d.]+ /, '') + (c.jurisdiccion ? ' ' + c.jurisdiccion : '')) + '</td><td style="text-align:right">' + nfm(c.importe) + '</td><td>' + esc(c.numero || '') + '</td></tr>' +
      '<tr><td>002</td><td>15</td><td>' + cli + '</td><td>' + esc(c.agente || '') + '</td><td style="text-align:right">' + nfm(c.importe) + '-</td><td>' + esc(c.numero || '') + '</td></tr>' +
      '</tbody></table><div class="erp-f"><span>' + T('Debe', 'Debit') + ' ' + nfm(c.importe) + ' · ' + T('Haber', 'Credit') + ' ' + nfm(c.importe) + ' · ' + T('Saldo', 'Balance') + ' 0,00</span><span class="' + (e.ok ? 'okc' : 'wrc') + '">● ' + esc(e.pie) + '</span></div></div>';
}
function notaSAP() {
  return '<p class="note" style="margin-top:8px">' + T('Vista simulada. En el cliente se carga por BAPI, IDoc o archivo de carga masiva, con la sociedad, cuentas y clase de documento que use. CT 40 = debe a cuenta de mayor, CT 15 = haber al cliente (compensa la partida abierta).', 'Simulated view. At the client it loads via BAPI, IDoc or a bulk upload file, with its own company code, accounts and document type. PK 40 = G/L debit, PK 15 = customer credit (clears the open item).') + '</p>';
}
var SAP_DOC0 = 1400000231;                             // primer número de documento (ficticio)
RENDER.sap = async function (st, tok, animar) {
  cap('Con el lote aprobado, cada retención se contabiliza en SAP: debe a la cuenta del impuesto, haber al cliente.',
    'Once the batch is approved, each withholding is posted in SAP: debit to the tax account, credit to the customer.');
  marcarPendientes();
  var docs = CONSTANCIAS.filter(function (c) { return !c.duplicada && c.estado !== 'pendiente'; });
  var ret = CONSTANCIAS.filter(function (c) { return !c.duplicada && c.estado === 'pendiente'; });
  var nro = function (i) { return String(SAP_DOC0 + i); };
  st.innerHTML = '<div class="kicker">' + T('06 · Posteo en SAP', '06 · SAP posting') + '</div><h2 class="stitle">' + T('Lo aprobado queda contabilizado en SAP', 'What was approved gets posted in SAP') + '</h2>' +
    '<div class="grid2 sapg" style="margin-top:14px"><div class="cd"><div class="ch k"><span>' + T('Lote aprobado', 'Approved batch') + '</span><span id="s-n"></span></div><div class="prog sapp"><i id="s-p"></i></div><div class="tw flat sapl"><table class="tight"><thead><tr><th>' + T('Constancia', 'Certificate') + '</th><th style="text-align:right">' + T('Importe', 'Amount') + '</th><th>' + T('Documento SAP', 'SAP document') + '</th></tr></thead><tbody>' +
    docs.map(function (c, i) { return '<tr data-i="' + i + '"><td><b>' + c.id + '</b> · ' + impCorto(c) + '</td><td style="text-align:right">' + ars(c.importe) + '</td><td class="sd"></td></tr>'; }).join('') +
    ret.map(function (c) { return '<tr><td><b>' + c.id + '</b> · ' + impCorto(c) + '</td><td style="text-align:right">' + ars(c.importe) + '</td><td><span class="chip wr">' + T('Espera aprobación', 'Awaiting approval') + '</span></td></tr>'; }).join('') +
    '</tbody></table></div></div>' +
    '<div><div id="s-doc"></div>' + notaSAP() + '<div id="s-fin"></div></div></div>';
  var trs = $$('.sapl tr[data-i]'), total = 0;
  function ver(i, listo) {
    var c = docs[i];
    $('#s-doc').innerHTML = docSAP(c, listo ? { t: T('Documento ', 'Document ') + nro(i), ok: true, pie: T('Documento ' + nro(i) + ' contabilizado en sociedad 1000', 'Document ' + nro(i) + ' posted in company code 1000') } : { t: T('Contabilizando…', 'Posting…'), ok: true, pie: T('Verificando cuentas y período', 'Checking accounts and period') });
    trs.forEach(function (t, j) { t.classList.toggle('cur', j === i); });
  }
  function postear(i) {
    total = Math.round((total + docs[i].importe) * 100) / 100;
    trs[i].querySelector('.sd').innerHTML = '<span class="chip ok">✓ ' + nro(i) + '</span>';
    $('#s-n').textContent = (i + 1) + ' / ' + docs.length; $('#s-p').style.width = ((i + 1) / docs.length * 100) + '%';
  }
  $('#s-n').textContent = '0 / ' + docs.length;
  for (var i = 0; i < docs.length; i++) {
    if (animar) {
      ver(i, false);
      var l = $('.sapl'); l.scrollTop = Math.max(0, trs[i].offsetTop - l.clientHeight / 2);
      if (!(await w(i ? 130 : 1800, tok))) return;
    }
    postear(i);
    if (animar) { ver(i, true); if (!(await w(i ? 300 : 1800, tok))) return; }
  }
  if (docs.length) ver(animar ? docs.length - 1 : 0, true);
  trs.forEach(function (t) { t.onclick = function () { parar(); ver(+t.dataset.i, true); }; });
  $('#s-fin').innerHTML = '<div class="sim"><b>' + docs.length + ' ' + T('documentos contabilizados por ', 'documents posted for ') + ars(total) + '.</b> ' +
    T('Hasta acá llega la solución: del mail al documento en SAP, con la constancia de respaldo en cada asiento.', 'This is where the solution ends: from the email to the SAP document, with the certificate behind every entry.') + (ret.length ? ' ' + ret.length + ' ' + T('esperan que una persona las apruebe.', 'await a person\'s approval.') : '') + '</div>';
  if (animar) cap('Hasta acá llega la solución: del mail al documento contabilizado en SAP. ' + docs.length + ' documentos, sin cargar nada a mano.',
    'This is where the solution ends: from the email to the document posted in SAP. ' + docs.length + ' documents, nothing keyed in by hand.');
};

/* ════ 07 · Resultado ════ */
var NUM = { constancias: 400, minManual: 6, lotes: 4, minRevisionLote: 10, pctExcep: 0.12, minExcep: 5, costoHora: 15 };
RENDER.res = async function (st, tok, animar) {
  marcarPendientes();
  var m = minutosLote(), R = resumenLote(CONSTANCIAS);
  var exceso = EXC_INI.filter(function (e) { return e.tipo === 'alicuota'; }).reduce(function (s, e) { return s + e.monto; }, 0);
  var nDocs = R.lineas.reduce(function (s, l) { return s + l.n; }, 0);
  function sl(k, es, en, min, max, step, fmt) {
    return '<div class="sl"><label>' + T(es, en) + '<input type="range" data-k="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + NUM[k] + '"></label><output data-o="' + k + '">' + (fmt ? fmt(NUM[k]) : NUM[k]) + '</output></div>';
  }
  st.innerHTML = '<div class="kicker">' + T('07 · Resultado', '07 · Result') + '</div><h2 class="stitle">' + T('Qué gana la empresa: horas, crédito fiscal y control', 'What the company gains: hours, tax credit and control') + '</h2>' +
    '<div class="kpis" style="margin-top:14px"><div class="kpi"><div class="l">' + T('Tiempo de la persona en este lote', 'Human time in this batch') + '</div><div class="v acc">≈ ' + m.sol + ' min</div><div class="s">' + T('a mano: ≈ ', 'by hand: ≈ ') + nfmt(m.manual / 60, 1) + ' h</div></div>' +
    '<div class="kpi"><div class="l">' + T('Documentos en SAP', 'Documents in SAP') + '</div><div class="v">' + nDocs + '</div><div class="s">' + T('0 cargas a mano · 0 duplicadas', '0 keyed by hand · 0 duplicates') + '</div></div>' +
    '<div class="kpi"><div class="l">' + T('Crédito fiscal registrado', 'Tax credit booked') + '</div><div class="v">' + ars(R.total) + '</div><div class="s">' + T('con su constancia de respaldo', 'backed by its certificates') + '</div></div>' +
    '<div class="kpi"><div class="l">' + T('Retenido de más, a reclamar', 'Excess withheld, to claim') + '</div><div class="v">' + ars(exceso) + '</div><div class="s">' + T('detectado por el control de padrón', 'found by the registry check') + '</div></div></div>' +
    '<div class="num"><div class="cd"><div class="ch ac"><span>' + T('Por mes', 'Per month') + '</span><span>' + T('mové los valores', 'move the sliders') + '</span></div><div class="cb">' +
    '<div class="giant" id="n-h">0</div><div class="kicker" style="margin-top:6px">' + T('horas recuperadas por mes', 'hours recovered per month') + '</div>' +
    '<div class="vs"><div><div class="note">' + T('A mano', 'By hand') + ' · <b id="n-man"></b></div><div class="bar"><i id="n-bm" style="width:100%"></i></div></div><div><div class="note">' + T('Con la solución', 'With the solution') + ' · <b id="n-sol"></b></div><div class="bar a"><i id="n-ba"></i></div></div></div>' +
    '<div class="row"><span class="k">' + T('Ahorro de tiempo', 'Time saved') + '</span><span class="v" id="n-p"></span></div>' +
    '<div class="row"><span class="k">' + T('Valor por año', 'Value per year') + '</span><span class="v" id="n-usd"></span></div>' +
    '</div></div>' +
    '<div class="cd"><div class="ch k"><span>' + T('Supuestos', 'Assumptions') + '</span><span>' + T('editables', 'editable') + '</span></div><div class="cb">' +
    sl('constancias', 'Constancias por mes', 'Certificates per month', 50, 2000, 50) +
    sl('minManual', 'Minutos a mano por constancia', 'Manual minutes per certificate', 2, 15, 1) +
    sl('pctExcep', '% de excepciones', '% exceptions', 0.02, 0.4, 0.01, function (v) { return Math.round(v * 100) + '%'; }) +
    sl('costoHora', 'Costo por hora del analista (USD)', 'Analyst cost per hour (USD)', 5, 60, 1) +
    '<p class="note" style="margin-top:8px">' + T('Con la solución: 10 min de revisión por lote semanal + 5 min por excepción. En este lote: ' + nfmt(m.manual / 60, 1) + ' h a mano contra ≈ ' + m.sol + ' min.', 'With the solution: 10 min review per weekly batch + 5 min per exception. In this batch: ' + nfmt(m.manual / 60, 1) + ' h by hand vs ≈ ' + m.sol + ' min.') + '</p></div></div></div>' +
    '<div class="sim" style="margin-top:16px">' + T('Se instala sobre el mail, la carpeta y la planilla o el ERP que ya usa la empresa. Las reglas (padrones, regímenes, plan de cuentas) son de cada cliente y quedan a la vista.', 'It installs on top of the email, folder and spreadsheet or ERP the company already uses. Rules (registries, regimes, chart of accounts) belong to each client and stay visible.') + '</div>';
  function upd(anim) {
    var r = elNumero(NUM);
    $$('output[data-o]').forEach(function (o) { var k = o.dataset.o; o.textContent = k === 'pctExcep' ? Math.round(NUM[k] * 100) + '%' : NUM[k]; });
    $('#n-man').textContent = nfmt(r.manualH, 1) + ' h'; $('#n-sol').textContent = nfmt(r.solH, 1) + ' h';
    $('#n-ba').style.width = Math.max(2, r.solH / r.manualH * 100) + '%';
    $('#n-p').textContent = Math.round(r.pct * 100) + '%';
    $('#n-usd').textContent = 'USD ' + nfmt(Math.round(r.ahorroAnualUSD / 100) * 100);
    if (!anim) $('#n-h').textContent = nfmt(r.ahorroH, 0);
    cap('Resultado: con ' + NUM.constancias + ' constancias por mes son ~' + nfmt(r.manualH, 0) + ' horas a mano. Con la solución, ~' + nfmt(r.solH, 0) + ' de revisión. ' + nfmt(r.ahorroH, 0) + ' horas recuperadas cada mes.',
      'Result: ' + NUM.constancias + ' certificates a month take ~' + nfmt(r.manualH, 0) + ' hours by hand. With the solution, ~' + nfmt(r.solH, 0) + ' hours of review. ' + nfmt(r.ahorroH, 0) + ' hours recovered every month.');
    return r;
  }
  $$('input[type=range]', st).forEach(function (i) { i.oninput = function () { NUM[i.dataset.k] = +i.value; upd(); }; });
  var r = upd(animar);
  if (animar) { for (var k = 0; k <= 20; k++) { $('#n-h').textContent = nfmt(r.ahorroH * k / 20, 0); if (!(await w(45, tok))) return; } }
};


/* log animado */
function Log(el) { this.el = el; el.innerHTML = ''; this.t0 = Date.now(); }
Log.prototype.add = function (who, txt, cls) {
  var s = ((Date.now() - this.t0) / 1000).toFixed(1);
  this.el.insertAdjacentHTML('beforeend', '<div><span class="t">' + s + 's</span> <span class="' + (cls || '') + '">[' + esc(who) + ']</span> ' + esc(txt) + '</div>');
  this.el.scrollTop = this.el.scrollHeight;
};

/* ════ + · Probá con tu constancia ════ */
var LECTOR_URL = 'https://fedeandino.app.n8n.cloud/webhook/aiq-retenciones-lector';
var TRY = { campos: null, conf: null, motor: null, padron: null };
var EJEMPLO = 'AGENCIA DE RECAUDACIÓN DE LA PROVINCIA DE BUENOS AIRES\nCONSTANCIA DE RETENCIÓN - INGRESOS BRUTOS\nComprobante Nro: 0002-00611905\nFecha de retención: 12/12/2026\nAgente de Retención: Comercializadora del Oeste S.A.\nCUIT: 30-71238857-5\nSujeto Retenido: Distribuidora Pampa Sur S.A.\nCUIT: 30-71845203-8\nBase Imponible: $ 2.240.000,00\nAlícuota: 3,00 %\nImporte Retenido: $ 67.200,00';
var PDFJS = null;
async function pdfjs() {
  if (PDFJS) return PDFJS;
  var base = new URL('assets/vendor/pdfjs/', location.href).href;
  PDFJS = await import(base + 'pdf.min.mjs');
  PDFJS.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.mjs';
  return PDFJS;
}
async function textoDePDF(file, canvas) {
  var lib = await pdfjs();
  var doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  var out = [];
  for (var p = 1; p <= Math.min(doc.numPages, 3); p++) {
    var pg = await doc.getPage(p);
    if (p === 1 && canvas) { var vp = pg.getViewport({ scale: 1.3 }); canvas.width = vp.width; canvas.height = vp.height; await pg.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise; }
    var tc = await pg.getTextContent(), filas = {};
    tc.items.forEach(function (it) { if (!it.str) return; var y = Math.round(it.transform[5] / 3) * 3; (filas[y] = filas[y] || []).push({ x: it.transform[4], s: it.str }); });
    Object.keys(filas).map(Number).sort(function (a, b) { return b - a; }).forEach(function (y) {
      out.push(filas[y].sort(function (a, b) { return a.x - b.x; }).map(function (i) { return i.s; }).join(' '));
    });
  }
  return out.join('\n');
}
function b64(file) { return new Promise(function (ok, ko) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1]); }; r.onerror = ko; r.readAsDataURL(file); }); }
async function leerConLLM(file, texto) {
  var body = file ? { nombre: file.name, mime: file.type, b64: await b64(file) } : { texto: texto };
  var ac = new AbortController(), to = setTimeout(function () { ac.abort(); }, 60000);
  try {
    var r = await fetch(LECTOR_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ac.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    var j = await r.json(); if (j && j.error) throw new Error(j.error); if (!j || !j.campos) throw new Error(T('respuesta sin campos', 'no fields in response'));
    return j;
  } finally { clearTimeout(to); }
}
var CAMPOS_TRY = [
  ['agente', 'Agente de retención', 'Withholding agent', 'text'], ['cuitAgente', 'CUIT del agente', 'Agent tax ID', 'text'],
  ['retenido', 'Sujeto retenido', 'Withheld party', 'text'], ['cuitRetenido', 'CUIT del retenido', 'Withheld tax ID', 'text'],
  ['impuesto', 'Impuesto', 'Tax', 'imp'], ['jurisdiccion', 'Jurisdicción (IIBB)', 'Province (IIBB)', 'jur'],
  ['numero', 'Nº de constancia', 'Certificate no.', 'text'], ['fecha', 'Fecha', 'Date', 'date'],
  ['base', 'Base imponible', 'Taxable base', 'num'], ['alic', 'Alícuota %', 'Rate %', 'pct'], ['importe', 'Importe retenido', 'Amount withheld', 'num']
];
function confChip(v) {
  if (v >= 0.9) return '<span class="chip ok">' + T('leído', 'read') + '</span>';
  if (v >= 0.65) return '<span class="chip bl">' + T('leído, revisar', 'read, check') + '</span>';
  if (v > 0) return '<span class="chip wr">' + T('calculado', 'inferred') + '</span>';
  return '<span class="chip bad">' + T('falta', 'missing') + '</span>';
}
RENDER.try = async function (st) {
  cap('Probá con una constancia propia: se lee en el navegador o con el LLM, y pasa por los mismos controles que el lote.',
    'Try your own certificate: it is read in the browser or by the LLM, and goes through the same checks as the batch.', '+ · ' + T('Probá la tuya', 'Try your own'));
  st.innerHTML = '<div class="kicker">' + T('+ · Probá con tu constancia', '+ · Try your own certificate') + '</div><h2 class="stitle">' + T('Subí una constancia y mirá cómo la procesa', 'Upload a certificate and see how it is processed') + '</h2>' +
    '<p class="sdesc">' + T('PDF digital o texto: se lee <b>en tu navegador</b> y no sale de tu computadora. Foto o escaneo: se manda al orquestador, donde la lee un LLM. Lo que se lea, lo podés corregir: los controles se recalculan solos.', 'Digital PDF or text: read <b>in your browser</b>, it never leaves your computer. Photo or scan: sent to the orchestrator, where an LLM reads it. You can fix anything that was read: checks recompute automatically.') + '</p>' +
    '<div class="grid2" style="margin-top:14px"><div class="cd"><div class="ch k"><span>' + T('Tu constancia', 'Your certificate') + '</span><span id="t-motor"></span></div><div class="cb">' +
    '<label class="drop" id="t-drop"><input type="file" id="t-file" accept="application/pdf,image/png,image/jpeg,image/webp" hidden><b>' + T('Arrastrá o elegí un archivo', 'Drop or choose a file') + '</b><span class="note">PDF · JPG · PNG</span></label>' +
    '<div class="motor"><span class="kicker">' + T('Lectura', 'Reading') + '</span>' +
    '<label><input type="radio" name="t-m" value="auto" checked> ' + T('Automática (navegador; LLM si hace falta)', 'Automatic (browser; LLM if needed)') + '</label>' +
    '<label><input type="radio" name="t-m" value="local"> ' + T('Solo navegador', 'Browser only') + '</label>' +
    '<label><input type="radio" name="t-m" value="llm"> ' + T('LLM vía orquestador', 'LLM via orchestrator') + '</label></div>' +
    '<label class="lbl" for="t-txt">' + T('…o pegá el texto de la constancia', '…or paste the certificate text') + '</label><textarea id="t-txt" style="min-height:120px"></textarea>' +
    '<div class="btnrow" style="margin-top:8px"><button class="btn pri" id="t-leer">' + T('Leer texto →', 'Read text →') + '</button><button class="btn sm" id="t-ej">' + T('Cargar un ejemplo', 'Load a sample') + '</button><a class="btn sm" href="muestras/" target="_blank" rel="noopener">' + T('PDFs de prueba ↗', 'Sample PDFs ↗') + '</a></div>' +
    '<div id="t-prev" style="margin-top:12px"></div></div></div>' +
    '<div class="cd"><div class="ch ac"><span>' + T('Lo que se leyó', 'What was read') + '</span><span id="t-st"></span></div><div class="cb"><div class="log" id="t-log" style="min-height:60px"><span class="t">' + T('Subí un archivo, pegá un texto o cargá el ejemplo.', 'Upload a file, paste text or load the sample.') + '</span></div><div id="t-form"></div></div></div></div>' +
    '<div class="grid2" style="margin-top:16px" id="t-out"></div><div id="t-sys"></div>';
  var L = null;
  function log(who, txt, cls) { if (!L) L = new Log($('#t-log')); L.add(who, txt, cls); }
  function radios() { return $('input[name="t-m"]:checked').value; }
  async function procesar(file, texto) {
    L = new Log($('#t-log')); $('#t-form').innerHTML = ''; $('#t-out').innerHTML = ''; $('#t-sys').innerHTML = '';
    var m = radios(), prev = $('#t-prev'), res = null, t0 = Date.now();
    try {
      if (file) {
        log('ORQ', T('Recibido: ', 'Received: ') + file.name + ' (' + Math.round(file.size / 1024) + ' KB)');
        if (/pdf/.test(file.type) && m !== 'llm') {
          prev.innerHTML = '<canvas id="t-cv" style="width:100%;"></canvas>';
          log(T('NAVEGADOR', 'BROWSER'), T('Leyendo el texto del PDF en tu navegador…', 'Reading the PDF text in your browser…'));
          var tx = await textoDePDF(file, $('#t-cv'));
          var r = leerConstanciaTexto(tx);
          if (!r.vacio) { res = r; TRY.motor = 'local'; log(T('NAVEGADOR', 'BROWSER'), T('Texto encontrado: ', 'Text found: ') + tx.split('\n').length + T(' líneas', ' lines'), 'o'); }
          else log(T('NAVEGADOR', 'BROWSER'), T('El PDF no tiene texto (es un escaneo).', 'The PDF has no text (it is a scan).'), 'w');
        } else if (/image/.test(file.type)) {
          prev.innerHTML = '<img src="' + URL.createObjectURL(file) + '" style="width:100%;">';
          if (m === 'local') log(T('NAVEGADOR', 'BROWSER'), T('Las fotos las lee el LLM: elegí «Automática» o «LLM vía orquestador».', 'Photos are read by the LLM: choose "Automatic" or "LLM via orchestrator".'), 'w');
        }
        if (!res && m !== 'local') {
          log('LLM', T('Enviando al orquestador: el LLM lee la constancia…', 'Sending to the orchestrator: the LLM reads the certificate…'));
          res = await leerConLLM(file); TRY.motor = 'llm';
          log('LLM', T('Lectura terminada', 'Reading done'), 'o');
        }
      } else {
        prev.innerHTML = '';
        if (m === 'llm') { log('LLM', T('Enviando el texto al orquestador…', 'Sending the text to the orchestrator…')); res = await leerConLLM(null, texto); TRY.motor = 'llm'; }
        else { log(T('NAVEGADOR', 'BROWSER'), T('Leyendo el texto en tu navegador…', 'Reading the text in your browser…')); res = leerConstanciaTexto(texto); TRY.motor = 'local'; }
      }
    } catch (e) {
      log('ORQ', T('No se pudo leer con el orquestador (', 'Could not read with the orchestrator (') + e.message + ')', 'a');
    }
    if (!res) { log('ORQ', T('Sin lectura: completá los campos a mano o probá con otro archivo.', 'No reading: fill in the fields by hand or try another file.'), 'w'); res = leerConstanciaTexto(''); TRY.motor = 'manual'; }
    TRY.campos = res.campos; TRY.conf = res.confianza || {}; TRY.padron = null;
    sanearLectura(TRY.campos, TRY.conf).forEach(function (n) { log(T('REGLA', 'RULE'), T('Control de coherencia: ', 'Consistency check: ') + n, 'w'); });
    $('#t-st').textContent = TRY.motor === 'llm' ? T('LLM vía orquestador', 'LLM via orchestrator') : TRY.motor === 'local' ? T('navegador', 'browser') : T('manual', 'manual');
    var nf = CAMPOS_TRY.filter(function (f) { return (TRY.conf[f[0]] || 0) >= 0.65; }).length;
    if (TRY.motor !== 'manual') log('ORQ', nf + ' ' + T('de', 'of') + ' ' + CAMPOS_TRY.length + ' ' + T('campos leídos en ', 'fields read in ') + ((Date.now() - t0) / 1000).toFixed(1) + ' s', 'o');
    formTry(); evaluarTry();
  }
  $('#t-file').onchange = function (e) { var f = e.target.files[0]; if (f) procesar(f); e.target.value = ''; };
  var dz = $('#t-drop');
  dz.ondragover = function (e) { e.preventDefault(); dz.classList.add('on'); };
  dz.ondragleave = function () { dz.classList.remove('on'); };
  dz.ondrop = function (e) { e.preventDefault(); dz.classList.remove('on'); var f = e.dataTransfer.files[0]; if (f) procesar(f); };
  $('#t-leer').onclick = function () { var t = $('#t-txt').value; if (t.trim()) procesar(null, t); };
  $('#t-ej').onclick = function () { $('#t-txt').value = EJEMPLO; procesar(null, EJEMPLO); };
  if (TRY.campos) { $('#t-st').textContent = TRY.motor || ''; formTry(); evaluarTry(); }
};
function formTry() {
  var c = TRY.campos;
  $('#t-form').innerHTML = '<div class="tform">' + CAMPOS_TRY.map(function (f) {
    var k = f[0], v = c[k], inp;
    if (f[3] === 'imp') inp = '<select data-k="impuesto">' + ['', 'IIBB', 'GAN', 'IVA'].map(function (o) { return '<option value="' + o + '"' + (o === v ? ' selected' : '') + '>' + (o ? T(IMP[o].es, IMP[o].en) : '—') + '</option>'; }).join('') + '</select>';
    else if (f[3] === 'jur') inp = '<select data-k="jurisdiccion">' + [''].concat(JURIS.map(function (j) { return j[0]; })).map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select>';
    else if (f[3] === 'pct') inp = '<input type="text" data-k="alic" value="' + (v === '' ? '' : String(Math.round(v * 1e6) / 1e4).replace('.', ',')) + '">';
    else if (f[3] === 'num') inp = '<input type="text" data-k="' + k + '" value="' + (v === '' ? '' : Number(v).toLocaleString('es-AR', { minimumFractionDigits: 2 })) + '">';
    else if (f[3] === 'date') inp = '<input type="date" data-k="fecha" value="' + esc(v) + '">';
    else inp = '<input type="text" data-k="' + k + '" value="' + esc(v) + '">';
    return '<div class="tf' + (f[3] === 'jur' && c.impuesto !== 'IIBB' ? ' hide' : '') + '"><label>' + T(f[1], f[2]) + ' ' + confChip(k === 'jurisdiccion' && c.impuesto !== 'IIBB' ? 1 : (TRY.conf[k] || 0)) + '</label>' + inp + '</div>';
  }).join('') + '</div>';
  $$('#t-form [data-k]').forEach(function (el) {
    el.oninput = el.onchange = function () {
      var k = el.dataset.k, v = el.value;
      if (k === 'base' || k === 'importe') v = lectorNum(v) || '';
      else if (k === 'alic') v = v === '' ? '' : (lectorNum(v) || 0) / 100;
      else if (/^cuit/.test(k)) { var d = v.replace(/\D/g, ''); if (d.length === 11) v = d.slice(0, 2) + '-' + d.slice(2, 10) + '-' + d[10]; }
      TRY.campos[k] = v; TRY.conf[k] = 1;
      if (k === 'impuesto' || k === 'jurisdiccion') { TRY.padron = null; formTry(); }
      evaluarTry();
    };
  });
}
function evaluarTry() {
  var c = TRY.campos; if (!c) return;
  c.base = Number(c.base) || 0; c.importe = Number(c.importe) || 0; c.alic = Number(c.alic) || 0;
  var REF = alicReferencia(c);
  if (TRY.padron == null && REF) { TRY.padron = REF.alic; TRY.padronOrigen = REF.origen; }
  var ctl = controlarSuelta(c, CONSTANCIAS.filter(function (x) { return !x.duplicada; }), REF ? TRY.padron : null, TRY.padronOrigen);
  var dudosos = CAMPOS_TRY.filter(function (f) { return !(f[0] === 'jurisdiccion' && c.impuesto !== 'IIBB') && (TRY.conf[f[0]] || 0) < PARAM.confianzaMin; });
  ctl.splice(4, 0, { k: 'conf', ok: !dudosos.length, lv: true, txt: dudosos.length ? T('Campos a confirmar por una persona: ', 'Fields for a person to confirm: ') + dudosos.map(function (f) { return T(f[1], f[2]); }).join(', ') : T('Todos los campos leídos con confianza', 'All fields read with confidence') });
  var malos = ctl.filter(function (x) { return !x.ok; });
  var alic = ctl.filter(function (x) { return x.k === 'alic'; })[0];
  var draft = alic && !alic.ok && alic.dif > PARAM.tolerancia ? T('Para: ' + (c.agente || 'el agente') + '\nAsunto: Retención ' + (c.jurisdiccion ? 'IIBB ' + c.jurisdiccion : '') + ' · constancia ' + c.numero + '\n\nHola:\n\nEn la constancia ' + c.numero + ' nos retuvieron al ' + pct(c.alic) + ' (' + ars(c.importe) + '). Según el padrón vigente nuestra alícuota es ' + pct(TRY.padron) + ' (' + ars(alic.esperado) + ').\n\n¿Nos confirman la devolución de ' + ars(alic.dif) + ' o su compensación en el próximo pago?\n\nGracias,\nAdministración',
    'To: ' + (c.agente || 'the agent') + '\nSubject: Withholding · certificate ' + c.numero + '\n\nHello,\n\nOn certificate ' + c.numero + ' you withheld at ' + pct(c.alic) + ' (' + ars(c.importe) + '). Per the current registry our rate is ' + pct(TRY.padron) + ' (' + ars(alic.esperado) + ').\n\nCould you refund ' + ars(alic.dif) + ' or offset it on your next payment?\n\nThanks,\nFinance') : '';
  $('#t-out').innerHTML = '<div class="cd"><div class="ch k"><span>' + T('Controles (mismas reglas que el lote)', 'Checks (same rules as the batch)') + '</span><span>' + (ctl.length - malos.length) + '/' + ctl.length + '</span></div><div class="cb">' +
    (REF ? '<div class="sl"><label>' + (c.impuesto === 'GAN' ? T('Alícuota del régimen de Ganancias', 'Income-tax regime rate') : T('Alícuota de referencia ', 'Reference rate ') + (c.jurisdiccion || '')) + ' % <span class="muted">(' + esc(TRY.padronOrigen || '') + T(', editable', ', editable') + ')</span></label><input type="text" id="t-pad" value="' + (TRY.padron === '' ? '' : String(Math.round(TRY.padron * 1e6) / 1e4).replace('.', ',')) + '" style="width:70px"></div>' : '') +
    ctl.map(function (x) { var cl = x.ok ? 'ok' : x.lv ? 'lv' : 'no'; return '<div class="ctl ' + cl + '"><span class="i">' + (x.ok ? '✓' : x.lv ? '!' : '✗') + '</span><span>' + esc(x.txt) + '</span></div>'; }).join('') + '</div></div>' +
    '<div class="cd"><div class="ch ' + (malos.length ? 'ac' : 'k') + '"><span>' + T('Resultado', 'Result') + '</span><span>' + (malos.length ? T('va a excepciones', 'goes to exceptions') : T('lista para cargar', 'ready to load')) + '</span></div><div class="cb">' +
    '<div class="row"><span class="k">' + T('Impuesto', 'Tax') + '</span><span class="v">' + (IMP[c.impuesto] ? impNom(c) : '—') + '</span></div>' +
    '<div class="row"><span class="k">' + T('Base × alícuota', 'Base × rate') + '</span><span class="v">' + ars(c.base) + ' × ' + pct(c.alic) + '</span></div>' +
    (alic && alic.esperado != null ? '<div class="row"><span class="k">' + T('Correspondía', 'Should be') + '</span><span class="v">' + ars(alic.esperado) + '</span></div><div class="row"><span class="k">' + T('Diferencia', 'Difference') + '</span><span class="v ' + (alic.ok ? '' : 'acc') + '"><b>' + ars(alic.dif) + '</b></span></div>' : '') +
    '<div class="row"><span class="k">' + T('Cuenta', 'Account') + '</span><span class="v">' + (PARAM.cuentas[c.impuesto] || '—') + '</span></div>' +
    '<div class="row"><span class="k">' + T('Crédito fiscal', 'Tax credit') + '</span><span class="v">' + ars(c.importe) + '</span></div>' +
    (draft ? '<div class="kicker" style="margin-top:10px">' + T('Borrador de reclamo · no se envía sin aprobación', 'Claim draft · nothing is sent without approval') + '</div><div class="mail">' + esc(draft) + '</div>' : '') +
    '</div></div>';
  var pad = $('#t-pad'); if (pad) pad.onchange = function () { TRY.padron = pad.value === '' ? '' : (lectorNum(pad.value) || 0) / 100; TRY.padronOrigen = T('cargada a mano', 'entered by hand'); evaluarTry(); };
  sistemasTry(c, !malos.length);
}


/* ── Cómo queda en tus sistemas (vista simulada) ── */
TRY.vista = 'sap';
TRY.hist = [];
try { TRY.hist = JSON.parse(sessionStorage.getItem('bci_ret_hist') || '[]'); } catch (e) {}
function sistemasTry(c, ok) {
  var el = $('#t-sys'); if (!el) return;
  var est = ok ? T('Lista para cargar', 'Ready to load') : T('En excepción', 'Exception');
  var tabs = [['sap', T('ERP · asiento (estilo SAP)', 'ERP · journal entry (SAP-style)')], ['dash', T('Tablero de retenciones', 'Withholdings dashboard')]];
  var html = '<div class="sub">' + T('Cómo queda en tus sistemas', 'How it lands in your systems') + '</div>' +
    '<div class="stabs" id="t-vt">' + tabs.map(function (t) { return '<button class="stab' + (TRY.vista === t[0] ? ' on' : '') + '" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
  if (TRY.vista === 'sap') {
    html += docSAP(c, { t: ok ? T('Listo para contabilizar', 'Ready to post') : T('Retenido: espera aprobación', 'Held: awaiting approval'), ok: ok, pie: ok ? T('Se contabiliza al aprobar el lote', 'Posts when the batch is approved') : T('No se contabiliza: está en excepciones', 'Not posted: it is in exceptions') }) + notaSAP();
  } else {
    var R = resumenLote(CONSTANCIAS), por = {};
    R.lineas.forEach(function (l) { var k = l.impuesto === 'IIBB' ? 'IIBB ' + l.jurisdiccion : l.impuesto === 'GAN' ? T('Ganancias', 'Income tax') : T('IVA', 'VAT'); por[k] = (por[k] || 0) + l.importe; });
    var todas = TRY.hist.filter(function (h) { return h.numero !== c.numero; }).concat([{ impuesto: c.impuesto, jurisdiccion: c.jurisdiccion, importe: c.importe, estado: est, nuevo: 1 }]);
    var extra = {};
    todas.forEach(function (h) { var k = h.impuesto === 'IIBB' ? 'IIBB ' + (h.jurisdiccion || '?') : h.impuesto === 'GAN' ? T('Ganancias', 'Income tax') : T('IVA', 'VAT'); extra[k] = (extra[k] || 0) + (Number(h.importe) || 0); });
    var keys = Object.keys(Object.assign({}, por, extra)).sort(function (a, b) { return ((por[b] || 0) + (extra[b] || 0)) - ((por[a] || 0) + (extra[a] || 0)); });
    var max = Math.max.apply(null, keys.map(function (k) { return (por[k] || 0) + (extra[k] || 0); })) || 1;
    var totExtra = todas.reduce(function (s, h) { return s + (Number(h.importe) || 0); }, 0);
    var excAb = EXC_INI.filter(function (e) { return e.constancia.estado === 'pendiente'; }).length + todas.filter(function (h) { return /excep/i.test(h.estado); }).length;
    html += '<div class="kpis"><div class="kpi"><div class="l">' + T('Crédito fiscal del mes', 'Tax credit this month') + '</div><div class="v acc">' + ars(R.total + totExtra) + '</div><div class="s">' + T('lote + tus pruebas', 'batch + your tests') + '</div></div>' +
      '<div class="kpi"><div class="l">' + T('Constancias', 'Certificates') + '</div><div class="v">' + (CONSTANCIAS.filter(function (x) { return !x.duplicada; }).length + todas.length) + '</div><div class="s">' + todas.length + ' ' + T('cargadas por vos', 'uploaded by you') + '</div></div>' +
      '<div class="kpi"><div class="l">' + T('Excepciones abiertas', 'Open exceptions') + '</div><div class="v">' + excAb + '</div><div class="s">' + T('esperan a una persona', 'waiting for a person') + '</div></div>' +
      '<div class="kpi"><div class="l">' + T('Última constancia', 'Latest certificate') + '</div><div class="v" style="font-size:18px">' + esc(est) + '</div><div class="s">' + esc((c.agente || '').slice(0, 34)) + '</div></div></div>' +
      '<div class="cd"><div class="ch k"><span>' + T('Crédito fiscal por impuesto y jurisdicción', 'Tax credit by tax and province') + '</span><span><span class="chip ac" style="background:none">■</span> ' + T('tus pruebas', 'your tests') + '</span></div><div class="cb bars">' +
      keys.map(function (k) { var a = por[k] || 0, b = extra[k] || 0; return '<div class="b"><span>' + esc(k) + '</span><span class="x" style="display:flex"><i class="ba" style="width:' + (a / max * 100) + '%"></i><i class="bb" style="width:' + (b / max * 100) + '%"></i></span><span class="r">' + ars(a + b) + '</span></div>'; }).join('') + '</div></div>';
  }
  html += '<div class="btnrow" style="margin-top:10px"><button class="btn sm" id="t-add">' + T('＋ Guardar esta constancia en el tablero de la sesión', '＋ Save this certificate to the session dashboard') + '</button>' + (TRY.hist.length ? '<button class="btn sm" id="t-clr">' + T('Vaciar mis pruebas', 'Clear my tests') + ' (' + TRY.hist.length + ')</button>' : '') + '</div>';
  el.innerHTML = html;
  $$('#t-vt .stab').forEach(function (b) { b.onclick = function () { TRY.vista = b.dataset.v; sistemasTry(c, ok); }; });
  $('#t-add').onclick = function () {
    TRY.hist = TRY.hist.filter(function (h) { return !(h.numero === c.numero && h.cuitAgente === c.cuitAgente); });
    TRY.hist.push({ agente: c.agente, cuitAgente: c.cuitAgente, numero: c.numero, impuesto: c.impuesto, jurisdiccion: c.jurisdiccion, fecha: c.fecha, importe: c.importe, estado: est });
    try { sessionStorage.setItem('bci_ret_hist', JSON.stringify(TRY.hist)); } catch (e) {}
    TRY.vista = 'dash'; sistemasTry(c, ok);
  };
  var clr = $('#t-clr'); if (clr) clr.onclick = function () { TRY.hist = []; try { sessionStorage.removeItem('bci_ret_hist'); } catch (e) {} sistemasTry(c, ok); };
}

/* ── recorrido automático ── */
async function play() {
  if (S.auto) { parar(); return; }
  S.auto = true; document.body.classList.add('auto'); pintarNav();
  // arranca limpio
  S.res = {}; var c = cById('C12'); c.importe = c.leido; c.confianza = 0.62; calcular(); marcarPendientes();
  var i = S.step >= N_RECORRIDO - 1 ? 0 : S.step;
  for (; i < N_RECORRIDO && S.auto; i++) {
    var ok = await ir(i, true);
    if (!ok || !S.auto) return;
    var tok = TOK; if (!(await w(STEPS[i].hold, tok)) || !S.auto) return;
  }
  parar();
}
function parar() { S.auto = false; document.body.classList.remove('auto'); pintarNav(); }

/* ── arranque ── */
$('#b-prev').onclick = function () { parar(); if (S.step > 0) ir(S.step - 1, true); };
$('#b-next').onclick = function () { parar(); if (S.step < STEPS.length - 1) ir(S.step + 1, true); };
$('#b-play').onclick = play;
$$('.lang button').forEach(function (b) { b.onclick = function () { S.lang = b.dataset.l; textosFijos(); ir(S.step, false); }; });
document.addEventListener('keydown', function (e) {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (e.key === 'ArrowRight') $('#b-next').click();
  else if (e.key === 'ArrowLeft') $('#b-prev').click();
  else if (e.key === 'p' || e.key === 'P') play();
  else if (e.key === 'c' || e.key === 'C') $('#cap').classList.toggle('off');
});
if (Q.get('cap') === '0') $('#cap').classList.add('off');
textosFijos();
// ?paso=try (o el número del paso) abre la demo directo en ese paso
var PASO0 = (function () {
  var p = Q.get('paso'); if (!p) return 0;
  var i = STEPS.findIndex(function (s) { return s.k === p; });
  if (i < 0) i = parseInt(p, 10);
  return (i >= 0 && i < STEPS.length) ? i : 0;
})();
ir(PASO0, true);
if (Q.get('auto') === '1') setTimeout(play, 1200);
