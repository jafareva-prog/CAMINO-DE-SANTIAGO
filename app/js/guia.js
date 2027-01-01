'use strict';
/* ---------- guía: lecturas y fichas, por etapas, por provincias y por temas ---------- */
function guiaEtapaDe(n, es) { const p = ruta(variante()).pueblos.find(x => x.n === n); if (!p) return null; if (!p.i) return es[0]; return es.find(e => p.km > e.a.km && p.km <= e.b.km) || null; }
const corto = n => n.replace(/ \(.*/, '');
const enlGuia = g => `<button class="enl" data-act="guia-ve" data-id="${g.id}">${h(g.t)}</button>`;
function guiaPueblo(n) { const L = GUIA.filter(g => g.p === n); return L.length ? `<p><b>Qué mirar:</b> ${L.map(enlGuia).join(', ')}.</p>` : ''; }

/* Provincias: último pueblo de cada una dentro de cada tramo de la ruta. */
const PROV_FIN = { A: [['', 'to']], B: [['Almorox', 'to'], ['San Martín de Valdeiglesias', 'ma'], ['', 'av']], C: [['Cadalso de los Vidrios', 'ma'], ['', 'av']], D: [['Palacios de Goda', 'av'], ['Villafranca de Duero', 'va'], ['', 'za']], P: [['Puente de la Vizana', 'za'], ['', 'le']], F: [['La Laguna de Castilla', 'le'], ['O Coto', 'lu'], ['', 'co']], S: [['Lubián', 'za'], ['A Corna', 'ou'], ['Castro', 'po'], ['', 'co']] };
const PROV = {
  to: ['Toledo', 'Sales de casa por tierra de cereal, olivo y viña, con castillos cada diez o quince kilómetros. Es la frontera que se disputaron el Tajo y la sierra durante siglos, y luego el patio de armas de la nobleza que rodeaba a la corte. Se construye con ladrillo y tapial. Al llegar al Alberche asoma el primer granito.'],
  ma: ['Madrid', 'Un día escaso, por el rincón más serrano y menos conocido de la provincia. Granito, pino piñonero, viñas de garnacha en ladera y pueblos que vivieron del vino, la piedra y el vidrio. Hay pocas fuentes y muchas cuestas suaves.'],
  av: ['Ávila', 'Dos provincias en una. Al sur, la sierra: puertos, pinares, verracos y ganado. En medio, la capital, a 1.130 metros, la más alta de España. Al norte, La Moraña, plana como una mesa, donde la piedra se acaba y empieza el ladrillo. Come judías de El Barco o un chuletón, pero no la víspera de una etapa larga.'],
  va: ['Valladolid', 'Llanura, viña y horizonte. Medina manejó el dinero de Castilla y lo perdió; Nava del Rey vivió del vino blanco y tiene el subsuelo lleno de bodegas. Pasas en plena vendimia. No hay sombra: madruga, y lleva agua entre pueblo y pueblo.'],
  za: ['Zamora', 'La provincia del románico y del Duero. Toro y Zamora son dos de los mejores días de todo el viaje para quien mira edificios. Después giras al norte por la Vía de la Plata, entre rastrojos, palomares y pueblos muy pequeños, hasta las vegas del Esla.'],
  le: ['León', 'Tres paisajes: las vegas de La Bañeza, con agua y alubias; la Maragatería y los montes, con el punto más alto del camino; y El Bierzo, una hoya templada de viñas, castaños y pizarra. En Astorga entras en el Camino Francés y se acaba la soledad.'],
  lu: ['Lugo', 'Galicia empieza a 1.300 metros, muchas veces con niebla. Se baja entre corredoiras, castaños viejos y aldeas de cuatro casas, cada una con su hórreo y su iglesia. Desde Sarria hay mucha gente. El granito vuelve y ya no se va.'],
  co: ['A Coruña', 'Los últimos días. Prados, eucaliptos, queso de Arzúa y pulpo en Melide. Subidas cortas y continuas que cansan más de lo que parecen. Y al final, una ciudad entera de piedra construida alrededor de una tumba.'],
  ou: ['Ourense', 'La Galicia de dentro: montes pelados, aldeas de arrieros, máscaras de carnaval y, en la capital, agua caliente que sale del suelo. Es el tramo más solitario del camino Sanabrés y uno de los más hermosos.'],
  po: ['Pontevedra', 'Solo unas horas de paso por el interior, por tierra de ganado, cocido y pazos, hasta el tajo que hace el río Ulla.']
};
const provDe = p => { const k = p.id[0], T = RUTA[k].towns, i = T.findIndex(t => `${k}${t.km}` === p.id); return PROV_FIN[k].find(([n]) => !n || i <= T.findIndex(t => t.n === n))[1]; };
function provincias() {
  const out = []; for (const p of ruta(variante()).pueblos) { const k = provDe(p); if (out.at(-1)?.k !== k) out.push({ k, n: PROV[k][0], tx: PROV[k][1], a: out.at(-1)?.ps.at(-1) || p, ps: [] }); out.at(-1).ps.push(p); }
  return out;
}

/* Foto de cabecera de cada lectura (sale de las fichas) y hilos en los que entra. */
const LFOTO = { teresa: 'torrijos', lazaro: 'escalona', luna: 'escalona', granito: 'almorox', vidrio: 'cadalso', guisando: 'guisando', muralla: 'muralla', santateresa: 'gotarrendura', farsa: 'muralla', tomas: 'tomas', morana: 'arevalo', isabel: 'arevalo', ferias: 'antolin', mota: 'mota', verdejo: 'nava', batalla: 'castronuno', majestad: 'toro', cerco: 'zamora', zamora: 'zamora', romanico: 'magdalena', plata: 'montamarta', moreruela: 'moreruela', moore: 'caracol', asturica: 'astorga', gaudi: 'gaudi', maragatos: 'castrillo', cruz: 'ferro', temple: 'ponferrada', medulas: 'medulas', perdon: 'villafranca', cebreiro: 'cebreiro', samos: 'samos', portomarin: 'portomarin', donas: 'vilar', ultimas: 'furelos', lavarse: 'gozo', sepulcro: 'catedral', mateo: 'gloria', llegar: 'catedral', sanabria: 'tera' };
const LHILO = { isabel: ['teresa', 'guisando', 'farsa', 'tomas', 'isabel', 'mota', 'batalla'], luna: ['luna', 'vidrio'], cimb: ['majestad', 'zamora'], mudejar: ['morana', 'isabel', 'mota'], ordenes: ['temple', 'portomarin', 'donas'], cister: ['moreruela', 'isabel'], jacobeo: ['plata', 'cruz', 'perdon', 'cebreiro', 'samos', 'lavarse', 'sepulcro', 'llegar', 'guiavieja'] };
const lid = x => x.id.slice(2), enCamino = () => YO && hoy() >= E.cfg.salida;
/* Dos lecturas: la de casa (l-…) y el repaso en el Camino (r-l-…). Al salir, la cuenta empieza de cero sin perder la primera. */
const kL = id => enCamino() ? 'r-' + id : id, leida = x => !!E.vis[kL(x.id)];
/* Pueblo principal de una lectura: el primero de su lista que esté en tu ruta. */
const lugarL = x => { const r = ruta(variante()).pueblos; for (const n of x.p) { const p = r.find(y => y.n === n); if (p) return p; } return null; };
const ordenL = () => LECTURAS.map(x => [x, lugarL(x)]).filter(y => y[1]).sort((a, b) => a[1].i - b[1].i);
function proxLectura() {
  let L = ordenL().filter(([x]) => !leida(x)); const m = YO && etapas().find(e => e.f > hoy());
  if (YO && hoy() >= E.cfg.salida && m) L = L.filter(y => y[1].km > m.a.km).concat(L.filter(y => y[1].km <= m.a.km));
  return L.length ? { id: L[0][0].id, t: L[0][0].t, lugar: corto(L[0][1].n), min: L[0][0].min } : null;
}
/* Etapa que se abre sola: en ruta, la del día siguiente; antes, la de la próxima lectura. */
function etGuia(es) {
  if (UI.get && UI.get <= es.length) return UI.get;
  if (YO && hoy() >= E.cfg.salida) return (es.find(e => e.f > hoy()) || es.at(-1)).i;
  const l = proxLectura(); return l ? guiaEtapaDe(lugarL(LECTURAS.find(x => x.id === l.id)).n, es)?.i || 1 : 1;
}
const deEtapa = e => ruta(variante()).pueblos.filter(p => p.km <= e.b.km && (p.km > e.a.km || (e.i === 1 && !p.i)));

const tarjG = (act, id, foto, et, t, sub, ok) => `<button class="tg ${foto ? '' : 'sf'}" data-act="${act}" data-id="${id}">${foto ? `<img src="img/guia/${foto}.jpg" alt="" loading="lazy" width="96" height="96">` : ''}<span><small>${et}</small><b>${h(t)}</b><span class="dim">${sub}</span></span>${ok ? '<span class="mk s" role="img" aria-label="Hecho">✓</span>' : ''}</button>`;
const tarjL = (x, lugar) => tarjG('leer', x.id, LFOTO[lid(x)], 'Lectura', x.t, `${lugar ? h(corto(lugar)) + ' · ' : ''}${x.min} min`, leida(x));
const tarjF = (g, lugar) => tarjG('guia-ve', g.id, g.f && GUIA_FOTOS[g.f] && g.f, g.dv ? 'Qué mirar, con desvío' : 'Qué mirar', g.t, `${lugar ? h(corto(g.p)) + ' · ' : ''}${h(g.ep)}`, E.vis[g.id]);

/* Un pueblo dentro de la etapa o de la provincia. */
function bloquePueblo(p, km, mia, e) {
  const L = LECTURAS.filter(x => mia(x, p)), tb = LECTURAS.filter(x => x.p.includes(p.n) && !mia(x, p)), G = GUIA.filter(g => g.p === p.n), s = serv(p), lleno = L.length || G.length;
  return `<section class="gp ${lleno ? 'll' : ''}" id="gp-${p.id.replace('.', '_')}"><div class="gp-h"><span class="num">${km}</span><h3><button class="nm" data-act="pueblo" data-id="${p.id}">${h(p.n)}</button></h3>${e && p.id === e.b.id ? '<span class="et oc">Duermes</span>' : ''}</div>
  ${s ? `<p class="dim">${s}</p>` : ''}${p.t ? `<p>${h(p.t)}</p>` : ''}${lleno ? `<div class="tgs">${L.map(x => tarjL(x)).join('')}${G.map(g => tarjF(g)).join('')}</div>` : ''}${tb.length ? `<p class="dim">También sale en ${tb.map(x => `<button class="enl" data-act="leer" data-id="${x.id}">${h(x.t)}</button>`).join(', ')}</p>` : ''}</section>`;
}
const esDe = (x, p) => lugarL(x)?.id === p.id;

function perfilEt(e) {
  const r = ruta(variante()), W = innerWidth < 700 ? 400 : 620, H = 130, T = 24, B = 24, q = r.ele.filter(([k]) => k >= e.a.tk - .1 && k <= e.b.tk + .1), lo = Math.min(...q.map(x => x[1])), hi = Math.max(...q.map(x => x[1])), am = Math.max(150, hi - lo), X = k => 4 + (k - e.a.tk) / (e.b.tk - e.a.tk) * (W - 8), Y = v => T + (1 - (v - lo) / am) * (H - T - B);
  const d = q.map(([k, v], i) => `${i ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  return `<svg class="gr" viewBox="0 0 ${W} ${H}" role="img" aria-label="Perfil de la etapa: de ${nf(e.a.e, 0)} a ${nf(e.b.e, 0)} metros; máximo, ${nf(hi, 0)}; mínimo, ${nf(lo, 0)}"><path d="${d}L${W - 4} ${H - B}L4 ${H - B}Z" fill="#1f4f9e" opacity=".12"/><path d="${d}" fill="none" stroke="#1f4f9e" stroke-width="2"/>${e.pasa.map(p => `<circle cx="${X(p.tk)}" cy="${Y(q.reduce((a, x) => Math.abs(x[0] - p.tk) < Math.abs(a[0] - p.tk) ? x : a)[1])}" r="4.5" fill="#fff" stroke="#1f4f9e" stroke-width="2" data-tip="<b>${h(p.n)}</b><br>km ${nf(p.km - e.a.km)} · ${nf(p.e, 0)} m"/>`).join('')}<text x="4" y="${H - 6}">${h(corto(e.a.n))}, ${nf(e.a.e, 0)} m</text><text x="${W - 4}" y="${H - 6}" text-anchor="end">${h(corto(e.b.n))}, ${nf(e.b.e, 0)} m</text><text x="${W - 4}" y="14" text-anchor="end">Punto más alto: ${nf(hi, 0)} m</text></svg>`;
}
function gEtapas(es) {
  const i = etGuia(es), e = es[i - 1], ps = deEtapa(e), L = LECTURAS.filter(x => ps.some(p => esDe(x, p))), G = GUIA.filter(g => ps.some(p => p.n === g.p)), min = L.reduce((a, x) => a + x.min, 0) + Math.ceil(G.length * .6), man = YO && e.f === mas(hoy(), 1), hy = YO && e.f === hoy();
  return `<div class="pasa" id="gtop"><button class="btn s" data-act="guia-et" data-v="${i - 1}" ${i === 1 ? 'disabled' : ''} aria-label="Etapa anterior">←</button><label><span class="salto">Elegir etapa</span><select data-ch="guia-et">${es.map(x => `<option value="${x.i}" ${x.i === i ? 'selected' : ''}>${x.i}. ${h(corto(x.a.n))} – ${h(corto(x.b.n))}</option>`).join('')}</select></label><button class="btn s" data-act="guia-et" data-v="${i + 1}" ${i === es.length ? 'disabled' : ''} aria-label="Etapa siguiente">→</button></div>
  <div class="rut"><div class="mapa"><div class="fila">${seg('gmap', [['et', 'Esta etapa'], ['todo', 'Todas']], UI.gmap || 'et')}</div><div id="mapaG" aria-label="Mapa de la etapa"></div><p class="dim" style="margin-top:8px">${UI.gmap === 'todo' ? 'Pulsa un número para leer esa etapa.' : 'En azul, los pueblos con algo que leer o que mirar. Púlsalos.'}</p></div>
  <div><section class="pz heroe"><p class="dim">${man ? 'La etapa de mañana' : hy ? 'La etapa de hoy' : `Etapa ${i} de ${es.length}`} · ${fechaEt(e, { weekday: 'long', day: 'numeric', month: 'long' })}</p><h2 class="tit">${h(e.a.n)} – ${h(e.b.n)}</h2><p>${nf(e.km)} km, sube ${nf(e.up, 0)} m y baja ${nf(e.dn, 0)} m. Unas ${hm(Math.round(e.h * 6) * 10)} andando.${e.des ? ` Al día siguiente descansas en ${h(e.b.n)}.` : ''}</p>${perfilEt(e)}${L.length + G.length ? `<div class="fila" style="margin-top:12px"><button class="btn" data-act="leer-et" data-v="${i}">Leer la etapa entera, ${min} min</button><span class="dim">${[L.length ? `${L.length} ${L.length === 1 ? 'lectura' : 'lecturas'}` : '', G.length ? `${G.length} ${G.length === 1 ? 'parada' : 'paradas'}` : ''].filter(Boolean).join(' y ')}</span></div>` : '<p class="dim" style="margin-top:10px">Etapa sin grandes monumentos: hoy se mira el paisaje.</p>'}</section>
  <h2 class="gt">Pueblo a pueblo</h2>${ps.map(p => bloquePueblo(p, `km ${nf(p.km - e.a.km)}`, esDe, e)).join('')}</div></div>`;
}
function gProv(es) {
  const P = provincias(), s = P.find(x => x.k === UI.gprov) || P.find(x => x.ps.some(p => p.id === es[etGuia(es) - 1].b.id)) || P[0], z = s.ps.at(-1), ets = es.filter(e => e.a.km < z.km && e.b.km > s.a.km), con = s.ps.filter(p => GUIA.some(g => g.p === p.n) || LECTURAS.some(x => x.p.includes(p.n))), resto = s.ps.filter(p => !con.includes(p));
  return `<div class="hilos" id="gtop" role="group" aria-label="Provincia">${P.map(x => `<button data-act="gprov" data-v="${x.k}" aria-pressed="${x === s}">${x.n}</button>`).join('')}</div>
  <div class="rut"><div class="mapa"><div id="mapaG" aria-label="Mapa por provincias"></div><p class="dim" style="margin-top:8px">Pulsa otro tramo para cambiar de provincia.</p></div>
  <div><section class="pz heroe"><h2 class="tit">${s.n}</h2><p class="dim">${nf(z.km - s.a.km, 0)} km · ${s.ps.length} pueblos</p><p style="margin-top:8px">${s.tx}</p><div class="fila" style="margin-top:12px">${ets.map(e => `<button class="btn s m" data-act="guia-et" data-v="${e.i}" aria-label="Etapa ${e.i}: ${h(e.a.n)} – ${h(e.b.n)}">Etapa ${e.i}</button>`).join('')}</div></section>
  <h2 class="gt">Localidades</h2>${con.map(p => bloquePueblo(p, `km ${nf(p.km, 0)}`, esDe)).join('')}${resto.length ? `<section class="pz" style="margin-top:18px"><h3>También pasas por</h3><p style="margin-top:8px">${resto.map(p => `<button class="enl" data-act="pueblo" data-id="${p.id}">${h(p.n)}</button>`).join(', ')}.</p></section>` : ''}</div></div>`;
}
function gTemas() {
  const sel = UI.gui, r = ruta(variante()).pueblos, on = n => r.findIndex(p => p.n === n), O = ordenL().map(y => y[0]), fuera = LECTURAS.filter(x => !O.includes(x)), pone = L => `<div class="tgs dos">${L.map(x => tarjL(x, lugarL(x)?.n || x.p[0])).join('')}</div>`;
  const G = GUIA.filter(g => sel !== 'todo' && g.h.includes(sel)).sort((a, b) => on(a.p) - on(b.p)), mia = G.filter(g => on(g.p) >= 0), otra = G.filter(g => on(g.p) < 0), Ls = LECT_TEMAS[sel] ? LECTURAS.filter(x => x.tema === sel) : LECTURAS.filter(x => (LHILO[sel] || []).includes(lid(x))), Lo = [...O, ...fuera].filter(x => Ls.includes(x));
  return `<div class="hilos" id="gtop" role="group" aria-label="Tema">${Object.entries({ ...GUIA_HILOS, vida: 'Paisaje y vida', let: 'Literatura' }).map(([k, n]) => `<button data-act="gui" data-v="${k}" aria-pressed="${k === sel}">${n}</button>`).join('')}</div>
  ${GUIA_HTXT[sel] ? `<p class="entra">${GUIA_HTXT[sel]}</p>` : ''}
  ${sel === 'todo' ? `<h2 class="gt">Para empezar</h2><section class="pz"><div class="ens">${GUIA_ENS.map(([t, x]) => `<div><h3>${t}</h3><p>${x}</p></div>`).join('')}</div></section>${Object.entries(LECT_TEMAS).map(([k, n]) => `<h2 class="gt">${n}</h2>${pone([...O, ...fuera].filter(x => x.tema === k))}`).join('')}`
    : `${Lo.length ? `<h2 class="gt">Para leer</h2>${pone(Lo)}` : ''}${mia.length ? `<h2 class="gt">Qué mirar en tu ruta</h2><div class="tgs dos">${mia.map(g => tarjF(g, 1)).join('')}</div>` : ''}${otra.length ? `<h2 class="gt">Si cambias de ruta</h2><div class="tgs dos">${otra.map(g => tarjF(g, 1)).join('')}</div>` : ''}`}`;
}
V.guia = () => {
  const es = etapas(), O = ordenL().map(y => y[0]), n = O.filter(leida).length, px = proxLectura();
  return cabecera('Guía del Camino', 'Historia, arquitectura, fe y paisaje de cada sitio por el que vas a pasar. Para leer con calma, por las tardes.') + `<div class="ancho sec">
  <section class="pz prox"><div><h2>${px ? px.t : 'Lo has leído todo'}</h2><p class="dim">${px ? `Tu próxima lectura · ${h(px.lugar)} · ${px.min} min` : 'Ahora toca verlo.'}</p></div>${px ? `<button class="btn o" data-act="leer" data-id="${px.id}">Leer ahora</button>` : ''}<div class="av"><div class="pro"><i style="width:${n / O.length * 100}%"></i></div><span class="dim">${n} de ${O.length} lecturas${enCamino() ? ' en el Camino' : ''}</span></div></section>
  ${enCamino() ? `<div class="fila" style="margin-top:14px">${[[-1, 'La etapa de ayer'], [0, 'La de hoy'], [1, 'La de mañana']].map(([k, t]) => [es.find(e => e.f === mas(hoy(), k)), t]).filter(x => x[0]).map(([e, t]) => `<button class="btn s" data-act="guia-et" data-v="${e.i}">${t}</button>`).join('')}</div>` : `<p class="dim" style="margin-top:10px">Una lectura se marca sola al llegar al final. Puedes volver a leerla cuando quieras, y al empezar el Camino la cuenta vuelve a cero para repasar cada etapa la víspera o al llegar.</p>`}
  <div class="cab" style="margin-top:20px">${seg('gv', [['etapas', 'Por etapas'], ['prov', 'Por provincias'], ['temas', 'Por temas']], UI.gv)}${window.caches ? '<button class="btn s m" data-act="guia-baja">Guardar las fotos sin cobertura</button>' : ''}</div>
  ${UI.gv === 'prov' ? gProv(es) : UI.gv === 'temas' ? gTemas() : gEtapas(es)}
  <p class="dim" style="margin-top:28px">Textos propios. Las fechas y los datos principales están contrastados con los artículos que se enlazan en cada uno, y las leyendas se cuentan como leyendas. Los horarios cambian: confirma la víspera, sobre todo en iglesias de pueblo.</p></div>`;
};

/* ---------- mapa de la guía ---------- */
function trozo(a, b) { /* puntos del trazado entre dos pueblos */
  const v = variante(), T = trozo.c?.v === v ? trozo.c.l : (trozo.c = { v, l: VAR[v].flatMap(k => RUTA[k].line) }).l, cerca = (c, d) => { let m = [1e9, 0]; for (let i = d; i < T.length; i++) { const q = (T[i][0] - c[0]) ** 2 + ((T[i][1] - c[1]) * .75) ** 2; if (q < m[0]) m = [q, i]; } return m[1]; }, i = cerca(a.c, 0), j = cerca(b.c, i);
  return T.slice(i, j + 1);
}
function montaMapaG() {
  const el = $('#mapaG'); if (!el) return; const es = etapas(), v = variante(), az = '#1f4f9e';
  mapa = L.map(el, { zoomAnimation: false, preferCanvas: true, scrollWheelZoom: false }); mapa.setView([41.4, -6.2], 7, { animate: false }); ponCapa('mapa');
  const g = L.layerGroup().addTo(mapa), li = (pts, o) => L.polyline(pts, o).addTo(g), va = p => () => { const x = $('#gp-' + p.id.replace('.', '_')); if (x) { x.scrollIntoView({ block: 'start', behavior: 'smooth' }); x.classList.add('luz'); setTimeout(() => x.classList.remove('luz'), 1600); } };
  const pinta1 = (ps, fijos) => ps.forEach(p => { const c = GUIA.some(x => x.p === p.n) || LECTURAS.some(x => x.p.includes(p.n)), f = fijos.includes(p.id); L.circleMarker(p.c, { radius: c ? 8 : 5, color: c ? '#fff' : '#56636a', weight: 2, fillColor: c ? az : '#fff', fillOpacity: 1 }).bindTooltip(h(corto(p.n)), { permanent: f, direction: 'top', offset: [0, -6] }).on('click', c ? va(p) : () => fichaPueblo(p.id)).addTo(g); });
  let foco;
  if (UI.gv === 'prov') {
    const P = provincias(), s = P.find(x => $(`[data-act=gprov][data-v=${x.k}]`)?.getAttribute('aria-pressed') === 'true') || P[0];
    P.filter(x => x !== s).forEach((x, i) => { const T = trozo(x.a, x.ps.at(-1)); li(T, { color: '#fff', weight: 8, opacity: .9 }); li(T, { color: i % 2 ? '#8b979b' : '#56636a', weight: 4 }); li(T, { color: '#000', weight: 24, opacity: .01 }).bindTooltip(x.n, { sticky: true }).on('click', () => ACC_GUIA.gprov({ v: x.k })); });
    const T = trozo(s.a, s.ps.at(-1)); li(T, { color: '#fff', weight: 9 }); foco = li(T, { color: az, weight: 5 }); const con = s.ps.filter(p => GUIA.some(x => x.p === p.n)); pinta1(s.ps, con.length > 7 ? [] : con.map(p => p.id));
  } else {
    VAR[v].forEach(k => li(RUTA[k].line, { color: '#56636a', weight: 3, opacity: .75 })); const e = es[etGuia(es) - 1], T = trozo(e.a, e.b); li(T, { color: '#fff', weight: 9 }); foco = li(T, { color: az, weight: 5 });
    if (UI.gmap === 'todo') { foco = L.polyline(VAR[v].flatMap(k => RUTA[k].line)); es.forEach(x => L.marker(x.b.c, { icon: L.divIcon({ className: 'nmk' + (x === e ? ' sel' : ''), html: x.i, iconSize: [26, 26] }), title: `Etapa ${x.i}: ${x.a.n} – ${x.b.n}` }).on('click', () => { UI.gmap = 'et'; ACC_GUIA['guia-et']({ v: x.i }); }).addTo(g)); }
    else pinta1([e.a, ...e.pasa], [e.a.id, e.b.id]);
  }
  mapa.fitBounds(foco.getBounds(), { padding: [30, 34], maxZoom: 13, animate: false });
}

/* ---------- lectura ---------- */
const foto1 = k => { const f = k && GUIA_FOTOS[k]; return f ? `<figure><img src="img/guia/${k}.jpg" alt="" width="${f.w}" height="${f.h}"${f.pos ? ` style="object-position:${f.pos}"` : ''}><figcaption><a href="${h(f.d)}" target="_blank" rel="noopener">Foto: ${h(f.a)}, ${h(f.l)}</a></figcaption></figure>` : ''; };
const wiki = w => `<a href="https://es.wikipedia.org/wiki/${encodeURIComponent(w.replace(/ /g, '_'))}" target="_blank" rel="noopener">${h(w)}</a>`;
const cuerpoL = x => `${x.tx.map(p => `<p>${p}</p>`).join('')}${x.mas ? `<h3 class="mas">${h(x.mas.t)}</h3>${x.mas.tx.map(p => `<p>${p}</p>`).join('')}` : ''}<p class="avi az"><b>Cuando estés allí</b>${x.mira}</p>`;
function abreLectura(x) {
  const O = ordenL().map(y => y[0]), sg = O[O.indexOf(x) + 1] || null, lg = x.p.filter(n => ruta(variante()).pueblos.some(p => p.n === n));
  dialogo(h(x.t), `<article class="lectura">${foto1(LFOTO[lid(x)])}<p class="dim">${LECT_TEMAS[x.tema]} · ${(lg.length ? lg : x.p).slice(0, 4).map(n => h(corto(n))).join(', ')}${(lg.length || x.p.length) > 4 ? ' y más' : ''} · ${x.min} min</p>${cuerpoL(x)}<p class="dim">Para seguir: ${x.w.map(wiki).join(', ')}.</p>${enCamino() && E.vis[x.id] ? '<p class="dim">Ya la leíste antes de salir.</p>' : ''}<div class="fila"><button class="btn ${leida(x) ? 's' : ''}" data-act="leida" data-id="${x.id}">${leida(x) ? '✓ Leída' : 'Marcar como leída'}</button>${sg ? `<button class="btn s" data-act="leer" data-id="${sg.id}" data-de="${x.id}">Siguiente: ${h(sg.t)}</button>` : ''}</div></article>`);
  vigila([x.id], x.min);
}
/* Se da por leída al llegar al final, si ha pasado al menos una cuarta parte del tiempo previsto. Bajar deprisa no cuenta. */
function vigila(ids, min) {
  const d = $('#dlg'), t0 = Date.now(), nodo = d.querySelector('.lectura'), falta = ids.filter(i => !E.vis[kL(i)]); clearTimeout(vigila.t); if (!falta.length) return d.onscroll = null;
  const mira = () => {
    if (!d.open || !nodo.isConnected) return d.onscroll = null; if (d.scrollTop + d.clientHeight < d.scrollHeight - 160) return;
    const q = min * 15e3 - (Date.now() - t0); clearTimeout(vigila.t); if (q > 0) return vigila.t = setTimeout(mira, q + 50);
    d.onscroll = null; falta.forEach(i => E.vis[kL(i)] = 1); salva(ids.length > 1 ? 'Etapa leída' : 'Lectura terminada: marcada como leída'); const b = nodo.querySelector('[data-act=leida],[data-act=leidas]'); if (b) { b.textContent = '✓ Leída'; b.classList.add('s'); }
  }; d.onscroll = mira;
}
function cuerpoF(g, es) {
  const e = guiaEtapaDe(g.p, es);
  return `<p class="dim">${h(corto(g.p))}${e ? ` · etapa ${e.i}` : ''} · ${[g.ep, g.est, g.au].filter(Boolean).map(h).join(' · ')}</p><p>${g.tx}</p>${g.ojo ? `<p><b>Fíjate en:</b> ${g.ojo}</p>` : ''}${g.fe ? `<p><b>Fe y leyenda:</b> ${g.fe}</p>` : ''}${g.dv ? `<p><b>Desvío:</b> ${g.dv}.</p>` : ''}`;
}
function abreFicha(g) {
  const v = E.vis[g.id], e = guiaEtapaDe(g.p, etapas()), L = LECTURAS.filter(x => x.p.includes(g.p)).slice(0, 4);
  dialogo(h(g.t), `<article class="lectura">${foto1(g.f)}${cuerpoF(g, etapas())}${L.length ? `<p><b>Para leer:</b> ${L.map(x => `<button class="enl" data-act="leer" data-id="${x.id}">${h(x.t)}</button>`).join(', ')}.</p>` : ''}<p class="dim">Más en Wikipedia: ${wiki(g.w)}.</p><div class="fila"><button class="btn ${v ? 's' : ''}" data-act="guia-visto" data-id="${g.id}" aria-pressed="${!!v}">${v ? '✓ Visto' : 'Marcar como visto'}</button>${e && !(actual === 'guia' && UI.gv === 'etapas') ? `<button class="btn s" data-act="guia-et" data-v="${e.i}">Ver la etapa ${e.i}</button>` : ''}</div></article>`);
}
function abreEtapa(i) {
  const es = etapas(), e = es[i - 1], ps = deEtapa(e), ls = [];
  const cu = ps.map(p => { const L = LECTURAS.filter(x => esDe(x, p)), G = GUIA.filter(g => g.p === p.n); ls.push(...L); return L.length + G.length ? `<section><h2 class="lug"><span class="num">km ${nf(p.km - e.a.km)}</span>${h(p.n)}</h2>${L.map(x => `<h3>${h(x.t)}</h3>${foto1(LFOTO[lid(x)])}${cuerpoL(x)}`).join('')}${G.map(g => `<h3>${h(g.t)}</h3>${L.some(x => LFOTO[lid(x)] === g.f) ? '' : foto1(g.f)}${cuerpoF(g, es)}`).join('')}</section>` : ''; }).join('');
  dialogo(`Etapa ${i}: ${h(corto(e.a.n))} – ${h(corto(e.b.n))}`, `<article class="lectura larga">${cu}<div class="fila">${ls.length ? `<button class="btn" data-act="leidas" data-v="${ls.map(x => x.id).join()}">Marcar todo como leído</button>` : ''}<button class="btn s" data-act="cerrar">Cerrar</button></div></article>`); if (ls.length) vigila(ls.map(x => x.id), ls.reduce((a, x) => a + x.min, 0));
}
const alGuia = () => { cierra(); if (location.hash === '#guia') pinta(true); else location.hash = 'guia'; const va = () => { const t = $('#gtop'); if (t && scrollY > t.offsetTop) t.scrollIntoView({ block: 'start' }); }; setTimeout(va, 60); };
window.ACC_GUIA = {
  gui: d => { UI.gui = d.v; pinta(true); }, gv: d => { UI.gv = d.v; pinta(true); }, gprov: d => { UI.gprov = d.v; alGuia(); }, gmap: d => { UI.gmap = d.v; pinta(true); },
  'guia-et': d => { UI.gv = 'etapas'; UI.get = Math.max(1, Math.min(etapas().length, +d.v)); if (actual !== 'guia') UI.gmap = 'et'; alGuia(); },
  leer: d => { if (d.de && !E.vis[kL(d.de)]) { E.vis[kL(d.de)] = 1; salva(); } abreLectura(LECTURAS.find(x => x.id === d.id)); },
  leida: d => { const k = kL(d.id); E.vis[k] ? delete E.vis[k] : E.vis[k] = 1; salva(); const s = $('#dlg').scrollTop; abreLectura(LECTURAS.find(x => x.id === d.id)); $('#dlg').scrollTop = s; },
  'leer-et': d => abreEtapa(+d.v), leidas: d => { d.v.split(',').forEach(i => E.vis[kL(i)] = 1); cierra(); salva('Etapa leída'); },
  'guia-baja': async () => { aviso('Guardando las fotos…'); try { const c = await caches.open('camino-fotos'); await c.addAll(Object.keys(GUIA_FOTOS).map(k => `img/guia/${k}.jpg`)); aviso('Listo: la guía completa funciona sin cobertura'); } catch { aviso('No se han podido guardar todas. Prueba con wifi.'); } },
  'guia-visto': d => { E.vis[d.id] ? delete E.vis[d.id] : E.vis[d.id] = 1; salva(E.vis[d.id] ? 'Apuntado como visto' : 'Quitado'); const s = $('#dlg').scrollTop; abreFicha(GUIA.find(x => x.id === d.id)); $('#dlg').scrollTop = s; },
  'guia-ve': d => abreFicha(GUIA.find(x => x.id === d.id)),
};
