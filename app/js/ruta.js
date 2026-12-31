'use strict';
/* ---------- ruta: variantes, etapas, perfil y mapa ---------- */
const LEVN = { n: 'Camino de Levante', c: '#2456b8' };
const TRAMO = { A: LEVN, B: LEVN, D: LEVN, C: { n: 'Camino del Sureste', c: '#a8327d' }, P: { n: 'Vía de la Plata', c: '#1b8f63' }, F: { n: 'Camino Francés', c: '#c27c00' }, S: { n: 'Plata y Sanabrés', c: '#c2452d' } };
/* Dos decisiones: por Cadalso (C) o por San Martín (B), y por Astorga (P+F) o por Sanabria (S). */
const VAR = { frC: ['A', 'C', 'D', 'P', 'F'], fr: ['A', 'B', 'D', 'P', 'F'], saC: ['A', 'C', 'D', 'S'], sa: ['A', 'B', 'D', 'S'] };
const _rutas = {};
function ruta(v) {
  if (_rutas[v]) return _rutas[v];
  const pueblos = [], ele = [], marcas = []; let off = 0, km = 0;
  for (const k of VAR[v]) {
    const g = RUTA[k];
    g.towns.forEach(t => pueblos.push({ ...t, id: `${k}${t.km}`, km: +(km + t.km - g.km0).toFixed(1), tk: off + t.tk, i: pueblos.length }));
    g.ele.forEach((e, i) => ele.push([off + i * .2, e])); marcas.push([k, off, off + g.len]); off += g.len; km += g.km1 - g.km0;
  }
  return _rutas[v] = { v, pueblos, ele, marcas, len: off, km: pueblos.at(-1).km };
}
const HASTA = ['El Herradón de Pinares', 'Ávila', 'Hernansancho', 'Arévalo', 'Medina del Campo', 'Siete Iglesias de Trabancos', 'Toro', 'Zamora', 'Montamarta', 'Granja de Moreruela'];
const HASTA0 = ['San Bartolomé de Pinares', 'Ávila', 'Hernansancho', 'Arévalo', 'San Vicente del Palacio', 'Nava del Rey', 'Castronuño', 'Toro', 'Villaralbo', 'Zamora', 'Montamarta', 'Granja de Moreruela'];
const MEDIO = ['Benavente', 'Puente de la Vizana', 'La Bañeza', 'Astorga', 'Foncebadón', 'Ponferrada', 'Villafranca del Bierzo', 'Las Herrerías de Valcarce', 'O Biduedo'];
const PLANES = {
  equi: { n: 'Mi propuesta, 28 días', np: 'Recomendada', v: 'frC', txt: '28 días: 27 etapas de 25 km de media y un descanso en Zamora, a mitad de camino, después del día más largo (37 km casi llanos desde Toro). Las más cortas son las del principio, que son las de monte.', des: { Zamora: 1 }, p: ['Escalona', 'Cadalso de los Vidrios', 'Cebreros', ...HASTA, ...MEDIO, 'Rente', 'Hospital de la Cruz', 'Melide', 'Salceda', 'Santiago de Compostela'] },
  suave: { n: 'Más suave', v: 'frC', txt: 'La primera propuesta: 30 etapas y algo menos de 23 km de media. Sirve de plan B si llegas justo de forma o si una lesión te frena.', p: ['Escalona', 'Cadalso de los Vidrios', 'Cebreros', ...HASTA0, ...MEDIO, 'Sarria', 'Portomarín', 'Palas de Rei', 'Arzúa', 'O Pedrouzo', 'Santiago de Compostela'] },
  excel: { n: 'Tu Excel', v: 'fr', txt: 'Tu borrador tal cual. Más rápida, con tres etapas de 34 km o más en los diez primeros días.', p: ['Escalona', 'San Martín de Valdeiglesias', 'Cebreros', 'Ávila', 'Gotarrendura', 'Arévalo', 'Medina del Campo', 'Siete Iglesias de Trabancos', 'Toro', 'Zamora', 'Montamarta', 'Granja de Moreruela', 'Benavente', 'Alija del Infantado', 'La Bañeza', 'Astorga', 'Foncebadón', 'Ponferrada', 'Villafranca del Bierzo', 'O Cebreiro', 'Triacastela', 'Sarria', 'Portomarín', 'Palas de Rei', 'Arzúa', 'O Pedrouzo', 'Santiago de Compostela'] },
  sana: { n: 'Por Sanabria', v: 'saC', txt: 'Por Cadalso y, en Granja de Moreruela, a la izquierda: Puebla de Sanabria y Ourense. Mucha menos gente en Año Santo, más monte y más noches de albergue.', p: ['Escalona', 'Cadalso de los Vidrios', 'Cebreros', ...HASTA, 'Tábara', 'Santa Marta de Tera', 'Rionegro del Puente', 'Asturianos', 'Requejo de Sanabria', 'Lubián', 'A Gudiña', 'Campobecerros', 'Laza', 'Vilar de Barrio', 'Xunqueira de Ambía', 'Ourense', 'Cea', 'O Castro (Dozón)', 'Silleda', 'Puente Ulla', 'Santiago de Compostela'] }
};
const planDe = () => PLANES[E.plan.base] || PLANES.equi;
const variante = () => E.plan.base === 'mio' ? E.plan.mio.v : planDe().v;
/* Las fechas del viaje son privadas: fuera de la cuenta del dueño se ven días, no fechas. */
const diaEt = e => dif(E.cfg.salida, e.f) + 1, fechaEt = (e, o) => YO ? o ? fl(e.f, o) : fc(e.f) : `Día ${diaEt(e)}`;
function noches() {
  const r = ruta(variante());
  if (E.plan.base === 'mio') return r.pueblos.filter(p => E.plan.mio.p.includes(p.id));
  return planDe().p.map(n => r.pueblos.find(p => p.n === n)).filter(Boolean);
}
/* Días de descanso en una noche: los que hayas puesto o, si no, los de la propuesta. */
const desDe = p => p ? E.plan.desc[p.id] ?? (E.plan.base === 'mio' ? 0 : planDe().des?.[p.n] || 0) : 0;
const difEt = (km, up) => { const x = km + up / 100; return x < 23 ? ['Suave', 've'] : x < 30 ? ['Media', ''] : x < 37 ? ['Dura', 'oc'] : ['Muy dura', 'te']; };
function subida(r, a, b) { /* desnivel con histéresis de 5 m para no sumar ruido */
  const id = a + '-' + b, C = r.sub ||= new Map(); if (C.has(id)) return C.get(id);
  let up = 0, dn = 0, ref = null;
  for (let i = Math.max(0, Math.floor(a / .2) - 8); i < r.ele.length; i++) { const [k, e] = r.ele[i]; if (k < a) continue; if (k > b) break; if (ref === null) ref = e; if (e - ref > 5) { up += e - ref; ref = e; } else if (ref - e > 5) { dn += ref - e; ref = e; } }
  const z = [Math.round(up / 10) * 10, Math.round(dn / 10) * 10]; C.set(id, z); return z;
}
/* Tramo más largo de la etapa sin bar ni tienda. */
const seco = e => { const l = [e.a, ...e.pasa.filter((p, i) => p.s.some(s => ['Bar', 'Comidas', 'Comestibles'].includes(s)) || i === e.pasa.length - 1)]; return Math.max(0, ...l.slice(1).map((p, i) => p.km - l[i].km)); };
function etapas() {
  const r = ruta(variante()), ns = noches(); let a = r.pueblos[0], f = E.cfg.salida; const out = [];
  ns.forEach((b, i) => {
    const km = +(b.km - a.km).toFixed(1), [up, dn] = subida(r, a.tk, b.tk);
    const des = desDe(b);
    out.push({ i: i + 1, a, b, km, up, dn, h: km / 4.5 + up / 600, f, des, dif: difEt(km, up), pasa: r.pueblos.filter(p => p.i > a.i && p.i <= b.i) });
    a = b; f = mas(f, 1 + des);
  });
  return out;
}
const cama = p => { const k = camaDe(p); return k >= 1.5 ? 'a' : k ? 'h' : 'n'; };
const precio = x => x > 0 ? nf(x, 2) + ' €' : 'donativo o consultar';

function perfil(o = {}) {
  /* o: {w,h,limpio,et,marca,sel} */
  const r = ruta(variante()), W = o.w || 1200, H = o.h || 210, T = o.t ?? 34, B = o.b ?? 26, mx = 1600, X = k => k / r.len * W, Y = e => T + (1 - e / mx) * (H - T - B);
  const paso = Math.max(1, Math.floor(r.ele.length / 700)), pts = r.ele.filter((_, i) => i % paso === 0);
  const linea = pts.map(([k, e], i) => `${i ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(e).toFixed(1)}`).join('');
  const tx = '#56636a', main = '#1f2a30';
  const hitos = (o.hitos || ['Torrijos', 'Ávila', 'Zamora', 'Astorga', 'La Cruz de Ferro', 'O Cebreiro', 'Puebla de Sanabria', 'Ourense', 'Santiago de Compostela']).map(n => r.pueblos.find(p => p.n === n)).filter(Boolean);
  let s = `<svg class="gr perfil" viewBox="0 0 ${W} ${H}" data-perfil="${W},${T},${B},${H}" role="img" aria-label="Perfil de altitud de los ${nf(r.km, 0)} kilómetros entre Torrijos y Santiago">`;
  if (!o.limpio) for (const e of [500, 1000, 1500]) s += `<line class="eje" x1="0" x2="${W}" y1="${Y(e)}" y2="${Y(e)}"/><text x="2" y="${Y(e) - 4}">${nf(e, 0)} m</text>`;
  if (o.sel) s += `<rect x="${X(o.sel.a.tk)}" width="${X(o.sel.b.tk - o.sel.a.tk)}" y="${T - 6}" height="${H - T - B + 6}" fill="#ffc20e" opacity=".3"/>`;
  if (o.limpio) s += `<path d="${linea}L${W} ${H - B}L0 ${H - B}Z" fill="#e9edec"/><path d="${linea}" fill="none" stroke="#8b979b" stroke-width="1.6"/>`;
  else r.marcas.forEach(([k, a, b]) => { const q = pts.filter(p => p[0] >= a - .5 && p[0] <= b + .5); s += `<path d="M${X(q[0][0])} ${H - B}${q.map(p => `L${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('')}L${X(q.at(-1)[0])} ${H - B}Z" fill="${TRAMO[k].c}" opacity=".16"/><path d="${q.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('')}" fill="none" stroke="${TRAMO[k].c}" stroke-width="2"/>`; });
  hitos.forEach((p, i) => { const x = X(p.tk), an = i === 0 ? 'start' : p.i === r.pueblos.length - 1 ? 'end' : 'middle', n = p.n.replace(' de Compostela', '').replace('La Cruz', 'Cruz'), y = p.n === 'La Cruz de Ferro' || p.n === 'O Cebreiro' || p.n === 'Puebla de Sanabria' ? Y(p.e) - 12 : H - 6; s += `<line x1="${x}" x2="${x}" y1="${Y(p.e)}" y2="${H - B}" stroke="${tx}" stroke-width="1" opacity=".5"/><text x="${x}" y="${y}" text-anchor="${an}" style="fill:${tx};font-size:${o.fs || 15}px;font-weight:600">${n}</text>`; });
  if (o.marca != null) { const k = Math.min(o.marca, r.len), e = r.ele[Math.min(r.ele.length - 1, Math.round(k / .2))]?.[1] ?? 500, x = X(k), y = Y(e); const an = pts.filter(q => q[0] <= k).concat([[k, e]]); s += `<path d="${an.map((q, i) => `${i ? 'L' : 'M'}${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`).join('')}" fill="none" stroke="#f2b200" stroke-width="5" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="9" fill="#f2b200" stroke="${main}" stroke-width="2.5"/>`; }
  return s + `<line class="cruz" y1="${T - 8}" y2="${H - B}" stroke="${main}" stroke-width="1" opacity="0"/></svg>`;
}
function perfilHover(svg, ev) {
  const [W] = svg.dataset.perfil.split(',').map(Number), b = svg.getBoundingClientRect(), k = (ev.clientX - b.left) / b.width; const r = ruta(variante());
  if (k < 0 || k > 1) return; const tk = k * r.len, e = r.ele[Math.min(r.ele.length - 1, Math.round(tk / .2))][1], p = r.pueblos.reduce((a, x) => Math.abs(x.tk - tk) < Math.abs(a.tk - tk) ? x : a);
  const c = $('.cruz', svg); c.setAttribute('x1', k * W); c.setAttribute('x2', k * W); c.setAttribute('opacity', '.7');
  tip(ev, `<b>${nf(e, 0)} m</b> · km ${nf(tk / r.len * r.km, 0)}<br>Cerca de ${h(p.n)}`);
}
function tip(ev, html) { const t = $('#tip'); t.innerHTML = html; t.classList.add('on'); const w = t.offsetWidth, x = Math.min(innerWidth - w - 8, Math.max(8, ev.clientX + 14)); t.style.left = x + 'px'; t.style.top = Math.max(8, ev.clientY - t.offsetHeight - 12) + 'px'; }
const sinTip = () => { $('#tip').classList.remove('on'); $$('.cruz').forEach(c => c.setAttribute('opacity', 0)); };

/* mapa */
const IGN = (s, l) => `https://www.ign.es/wmts/${s}?layer=${l}&style=default&tilematrixset=GoogleMapsCompatible&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image/jpeg&TileMatrix={z}&TileCol={x}&TileRow={y}`;
const CAPAS = { mapa: ['Mapa', IGN('ign-base', 'IGNBaseTodo')], topo: ['Topográfico', IGN('mapa-raster', 'MTN')], foto: ['Satélite', IGN('pnoa-ma', 'OI.OrthoimageCoverage')] };
let vista0 = null; /* encuadre que se conserva al retocar la ruta */
let mapa = null, capa = null, grupo = null, capaSel = 'mapa';
/* Si se cambia de página muy deprisa, Leaflet intenta repintar un mapa ya retirado. */
const _redibuja = L.Canvas.prototype._redraw; L.Canvas.include({ _redraw() { if (this._ctx) _redibuja.call(this); } });
function montaMapa() {
  if (mapa) { mapa.remove(); mapa = null; }
  const el = $('#mapa'); if (!el) return;
  mapa = L.map(el, { zoomAnimation: false, preferCanvas: true, scrollWheelZoom: true }); if (vista0) mapa.setView(...vista0, { animate: false }); ponCapa(capaSel); grupo = L.layerGroup().addTo(mapa); pintaMapa(vista0 ? 0 : 1); vista0 = null; UI.enfoca = 0;
}
function ponCapa(c) { capaSel = c; if (capa) capa.remove(); capa = L.tileLayer(CAPAS[c][1], { maxZoom: 18, attribution: '© Instituto Geográfico Nacional · © OpenStreetMap · Vieiragrino · Federación Española del Camino' }).addTo(mapa); $$('[data-act=capa]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === c)); }
function pintaMapa(encaja) {
  if (!mapa) return; grupo.clearLayers(); const v = variante(), r = ruta(v);
  const alt = (ks, txt) => ks.forEach(k => L.polyline(RUTA[k].line, { color: TRAMO[k].c, weight: 2, opacity: .6, dashArray: '5 6' }).bindTooltip('Alternativa: ' + txt, { sticky: true }).addTo(grupo));
  if (v.endsWith('C')) alt(['B'], 'por San Martín de Valdeiglesias'); else alt(['C'], 'por Cadalso de los Vidrios');
  if (v.startsWith('fr')) alt(['S'], 'por Sanabria y Ourense'); else alt(['P', 'F'], 'por Astorga y el Francés');
  const all = []; VAR[v].forEach(k => { L.polyline(RUTA[k].line, { color: '#fff', weight: 8, opacity: .9 }).addTo(grupo); all.push(L.polyline(RUTA[k].line, { color: TRAMO[k].c, weight: 4 }).bindTooltip(TRAMO[k].n, { sticky: true }).addTo(grupo)); });
  const ns = noches();
  r.pueblos.forEach(p => { const n = ns.indexOf(p), c = cama(p); if (n >= 0) return;
    L.circleMarker(p.c, { radius: c === 'n' ? 4 : 6, color: c === 'a' ? '#173f7a' : c === 'h' ? '#c27c00' : '#8b979b', weight: 2, fillColor: c === 'a' ? '#2456b8' : '#fff', fillOpacity: 1 }).bindTooltip(p.n).on('click', () => fichaPueblo(p.id)).addTo(grupo); });
  ns.forEach((p, i) => L.marker(p.c, { icon: L.divIcon({ className: 'nmk', html: i + 1, iconSize: [26, 26] }), title: `Noche ${i + 1}: ${p.n}`, keyboard: true }).on('click', () => fichaPueblo(p.id)).addTo(grupo));
  /* Diseñando: los pueblos a los que se llega hoy, para elegirlos en el propio mapa. */
  let foco = null; if (UI.rut === 'disena') { const es = etapas(), k = pasoAct(es), C = alcance(es, k); if (C.length) { const a = es[k - 1].a; C.forEach(o => L.circleMarker(o.p.c, { radius: o.es0 ? 11 : 8, color: '#1f2a30', weight: o.es0 ? 3 : 1.5, fillColor: '#ffc20e', fillOpacity: camaDe(o.p) ? 1 : .45 }).bindTooltip(`<b>${h(o.p.n)}</b><br>${nf(o.km)} km, +${nf(o.up, 0)} m`, { permanent: o.es0, direction: 'top' }).on('click', () => fichaPueblo(o.p.id, o.v)).addTo(grupo)); L.circleMarker(a.c, { radius: 9, color: '#fff', weight: 3, fillColor: '#c2452d', fillOpacity: 1 }).bindTooltip(`Sales de ${h(a.n)}`, { permanent: true, direction: 'bottom' }).addTo(grupo); foco = L.latLngBounds([a.c, ...C.filter(o => o.es0 || o.km <= E.plan.max).map(o => o.p.c)]); } }
  if (E.pos) L.circleMarker([E.pos.la, E.pos.lo], { radius: 9, color: '#fff', weight: 3, fillColor: '#c2452d', fillOpacity: 1 }).bindTooltip('Última posición').addTo(grupo);
  if (encaja === 1 && foco) return mapa.fitBounds(foco, { padding: [50, 50], maxZoom: 13, animate: false });
  if (encaja) mapa.fitBounds(L.featureGroup(all).getBounds(), { padding: [16, 16], animate: false });
}
function cercaDe(la, lo) {
  const r = ruta(variante()); let best = [1e9]; const cos = Math.cos(la * Math.PI / 180);
  for (const [k, a, b] of r.marcas) RUTA[k].line.forEach(([x, y]) => { const d = Math.hypot((x - la) * 111.2, (y - lo) * 111.2 * cos); if (d < best[0]) best = [d, x, y]; });
  const ps = r.pueblos.map(p => [Math.hypot((p.c[0] - la) * 111.2, (p.c[1] - lo) * 111.2 * cos), p]).sort((a, b) => a[0] - b[0]);
  return { fuera: best[0], pueblo: ps[0][1], dist: ps[0][0] };
}
