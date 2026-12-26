'use strict';
/* ---------- diseñar la ruta: propuestas y retoques ---------- */
const NOHOTEL = /acogida|alguacil|oficina|albergue|polideportivo|residencia/i;
const hostales = p => (p.x || []).filter(x => !NOHOTEL.test(x[0]));
const conHab = p => hostales(p).some(x => /pensi[oó]n|hostal|hotel/i.test(x[0]) || !/casas? rural|chalet|apart/i.test(x[0]));
/* 2: hostal, hotel o pensión · 1.5: casa rural o apartamento · 1: albergue o acogida · 0: nada */
const camaDe = p => conHab(p) ? 2 : hostales(p).length ? 1.5 : p.a.length || p.x?.length ? 1 : 0;
const CAMA = { 2: 'Hostal u hotel', 1.5: 'Casa rural', 1: 'Solo albergue', 0: 'Sin cama conocida' };
/* Reparte la ruta en etapas. Busca la suma más baja de "molestias": alejarse de los km deseados,
   pasarse del máximo y dormir donde no quieres. Los tres primeros días van algo más cortos. */
function propone(v, o) {
  const r = ruta(v), P = r.pueblos, n = P.length, fijos = new Set(o.fijos || []), D = 4;
  const mejor = Array.from({ length: n }, () => Array(D).fill(null)); mejor[0][0] = { c: 0, de: null };
  const vm = {}, ver = p => vm[p.n] ??= Math.min(8, 4 * GUIA.filter(g => g.p === p.n && !g.dv).length);
  const coste = (p, d, e) => {
    const x = e.km + e.up / 100, id = d < 3 ? o.ideal - 2 : o.ideal, b = camaDe(p), alb = o.cama === 'albergue';
    if (!b) return 1e6;
    let c = (x - id - 2) ** 2 / 9 + Math.max(0, e.km - o.max) ** 2 * 6 + (e.km > o.max + .2 ? 20 : 0) + Math.max(0, x - o.max - 5) * 4 + 2;
    if (o.cama === 'hostal') c += b === 2 ? 0 : b === 1.5 ? 7 : 16; else if (alb) c += p.a.length ? 0 : 14; else c += 0;
    return c - ver(p); /* y premia dormir donde hay más que ver */
  };
  for (let i = 0; i < n - 1; i++) {
    if (!mejor[i].some(Boolean)) continue;
    for (let j = i + 1; j < n; j++) {
      const km = P[j].km - P[i].km; if (km > o.max + 14) break;
      if (km > 6 || j === n - 1) { const e = { km, up: subida(r, P[i].tk, P[j].tk)[0] }; for (let d = 0; d < D; d++) { const m = mejor[i][d]; if (!m) continue; const c = m.c + coste(P[j], d, e), k = Math.min(D - 1, d + 1); if (!mejor[j][k] || c < mejor[j][k].c) mejor[j][k] = { c, de: [i, d] }; } }
      if (fijos.has(P[j].id)) break;
    }
  }
  let d = mejor[n - 1].reduce((a, x, i) => x && (a < 0 || x.c < mejor[n - 1][a].c) ? i : a, -1), i = n - 1; const ids = [];
  while (i > 0) { ids.unshift(P[i].id);[i, d] = mejor[i][d].de; }
  return ids;
}

/* --- cambios sobre "Mi versión" --- */
const pueblo = id => ruta(variante()).pueblos.find(p => p.id === id);
const historial = [];
function hazMia(ids, v = variante()) {
  historial.push(js0(E.plan)); if (historial.length > 30) historial.shift();
  const P = ruta(v).pueblos, orden = new Map(P.map(p => [p.id, p.i])); ids = [...new Set(ids)].filter(i => orden.has(i)).sort((a, b) => orden.get(a) - orden.get(b));
  if (ids.at(-1) !== P.at(-1).id) ids.push(P.at(-1).id);
  E.plan.mio = { v, p: ids }; E.plan.base = 'mio';
}
const js0 = x => JSON.stringify(x);
const vecino = (id, dir) => { /* el siguiente pueblo con cama, sin saltarse la noche de al lado */
  const P = ruta(variante()).pueblos, ns = noches().map(p => p.i), i = P.findIndex(p => p.id === id); const min = E.plan.cama === 'hostal' ? 1.5 : 1;
  for (const m of [min, 1]) for (let j = i + dir; j > 0 && j < P.length - 1 && !ns.includes(j); j += dir) if (camaDe(P[j]) >= m) return P[j];
  return null;
};
function medio(e) { /* dónde partir una etapa: cerca de la mitad y con buena cama */
  const c = e.pasa.slice(0, -1).filter(p => camaDe(p) > 0); if (!c.length) return null; const m = (e.a.km + e.b.km) / 2, w = p => Math.abs(p.km - m) + (E.plan.cama === 'hostal' ? (2 - camaDe(p)) * 5 : 0);
  return c.reduce((a, p) => w(p) < w(a) ? p : a);
}
const quien = v => ({ c: v.endsWith('C') ? 'C' : 'B', f: v.slice(0, 2) }), junta = (c, f) => f + (c === 'C' ? 'C' : '');
Object.assign(window, { ACC_RUTA: {
  propon: () => { const v = variante(), P = ruta(v).pueblos, fijos = E.plan.fijos.filter(i => P.some(p => p.id === i)); hazMia(propone(v, { ideal: E.plan.ideal, max: E.plan.max, cama: E.plan.cama, fijos }), v); UI.et = null; const n = etapas(), c = n.filter(e => camaDe(e.b) < 1.5).length; salva(`${n.length} etapas${c ? `, ${c} solo con albergue` : ', todas con hostal o casa'}`); },
  cama: d => { E.plan.cama = d.v; salva(); },
  var1: d => cambiaVar(junta(d.v, quien(variante()).f)), var2: d => cambiaVar(junta(quien(variante()).c, d.v)),
  fin: d => { const q = vecino(d.id, +d.v); if (!q) return; const ns = noches().map(p => p.id).map(i => i === d.id ? q.id : i); if (E.plan.desc[d.id]) { E.plan.desc[q.id] = E.plan.desc[d.id]; delete E.plan.desc[d.id]; } E.plan.fijos = E.plan.fijos.filter(i => i !== d.id); hazMia(ns); salva(`Ahora duermes en ${q.n}`); },
  unir: d => { const p = pueblo(d.id); E.plan.fijos = E.plan.fijos.filter(i => i !== d.id); hazMia(noches().map(x => x.id).filter(i => i !== d.id)); salva(`Ya no paras en ${p.n}`); },
  partir: d => { const e = etapas().find(x => x.b.id === d.id), q = e && medio(e); if (!q) return aviso('No hay ninguna cama conocida en medio.'); hazMia([...noches().map(p => p.id), q.id]); salva(`Etapa partida en ${q.n}`); },
  fija: d => { const f = E.plan.fijos; E.plan.fijos = f.includes(d.id) ? f.filter(i => i !== d.id) : [...f, d.id]; salva(f.includes(d.id) ? 'Noche liberada' : 'Noche fija: la propuesta la respetará'); },
  atras: () => { const p = historial.pop(); if (!p) return; E.plan = JSON.parse(p); salva('Deshecho'); },
  reserva: d => { const p = pueblo(d.id), r = E.res[d.id] || {}, hs = hostales(p); dialogo(`Noche en ${h(p.n)}`, `<form class="form" data-form="reserva" data-id="${d.id}"><div class="todo"><label class="c">Dónde<input name="n" list="lh" value="${h(r.n || '')}" required maxlength="80"><datalist id="lh">${[...hs.map(x => x[0]), ...p.a.map(x => x[0])].map(x => `<option value="${h(x)}">`).join('')}</datalist></label></div>${campo('Precio (€)', 'e', 'number', r.e ?? '', 'step="0.5" min="0" max="500" inputmode="decimal"')}<label class="c">Estado<select name="ok"><option value="0">Me gusta, sin reservar</option><option value="1" ${r.ok ? 'selected' : ''}>Reservado</option></select></label><div class="todo fila"><button class="btn">Guardar</button>${r.n ? `<button type="button" class="btn s x" data-act="reserva-borra" data-id="${d.id}">Quitar</button>` : ''}</div></form>`); },
  'reserva-borra': d => { delete E.res[d.id]; cierra(); salva('Quitado'); }
} });
function cambiaVar(v) {
  if (v === variante()) return; const P = ruta(v).pueblos, fijos = E.plan.fijos.filter(i => P.some(p => p.id === i));
  /* El tramo nuevo se reparte de cero; lo demás se queda como estaba. */
  const viejas = noches().map(p => p.id).filter(i => P.some(p => p.id === i)), nuevo = VAR[v].filter(k => !VAR[variante()].includes(k)), prop = propone(v, { ideal: E.plan.ideal, max: E.plan.max, cama: E.plan.cama, fijos });
  hazMia([...viejas, ...prop.filter(i => nuevo.includes(i[0]))], v); UI.et = null; salva('Ruta cambiada. Revisa las etapas del tramo nuevo.');
}

function grafEtapas(es) {
  const W = innerWidth < 700 ? 460 : 1160, H = 190, M = 34, n = es.length, bw = (W - M) / n, mx = Math.max(40, ...es.map(e => e.km)), Y = v => 150 - v / mx * 130;
  let s = `<svg class="gr" viewBox="0 0 ${W} ${H}" role="group" aria-label="Kilómetros de cada etapa">`;
  for (const v of [10, 20, 30, 40]) if (v <= mx) s += `<line class="eje" x1="${M}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${M - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  es.forEach((e, i) => { const x = M + i * bw + 1, g = bw - 2, y = Y(e.km), f = e.km > E.plan.max; s += `<g data-act="etapa" data-v="${e.i}" tabindex="0" role="button" style="cursor:pointer" aria-label="Etapa ${e.i}, ${nf(e.km)} kilómetros" data-tip="<b>${e.i}. ${h(e.a.n)} – ${h(e.b.n)}</b><br>${nf(e.km)} km · +${nf(e.up, 0)} m<br>${CAMA[camaDe(e.b)]}"><rect x="${x - 1}" y="0" width="${bw}" height="172" fill="${UI.et === e.i ? '#fff4cf' : 'transparent'}"/><path d="M${x} 150V${y + 3}q0-3 3-3h${g - 6}q3 0 3 3V150z" fill="${f ? '#c27c00' : '#1f4f9e'}"/>${W > 700 || i % 3 === 0 ? `<text x="${x + g / 2}" y="167" text-anchor="middle">${e.i}</text>` : ''}</g>`; });
  const yi = Y(E.plan.ideal); s += `<line x1="${M}" x2="${W}" y1="${yi}" y2="${yi}" stroke="#1f2a30" stroke-width="1.5" stroke-dasharray="5 5" pointer-events="none"/>`;
  return `<div class="ley"><span><i style="background:#1f4f9e"></i>Km de cada etapa</span><span><i style="background:#c27c00"></i>Pasa de tu máximo (${E.plan.max} km)</span><span><i style="background:repeating-linear-gradient(90deg,#1f2a30 0 4px,#fff 4px 6px)"></i>Lo que buscas (${E.plan.ideal} km)</span></div>${s}</svg>`;
}
function disenaHtml(es) {
  const q = quien(variante()), pl = E.plan, fj = pl.fijos.map(pueblo).filter(Boolean);
  const desl = (k, l, a, b) => `<label class="c">${l}: <span class="num">${pl[k]} km</span><input type="range" class="ran" min="${a}" max="${b}" value="${pl[k]}" data-ch="plan" data-k="${k}"></label>`;
  return `<section class="pz dis"><h3>Dime cómo la quieres</h3><div class="form" style="margin:12px 0">${desl('ideal', 'Km de un día normal', 18, 32)}${desl('max', 'Máximo en un día', 24, 40)}</div>
  <div class="ops"><span>Dormir en</span>${seg('cama', [['hostal', 'Hostal u hotel'], ['mixto', 'Me da igual'], ['albergue', 'Albergue']], pl.cama)}<span>Entre Escalona y Cebreros</span>${seg('var1', [['C', 'Por Cadalso'], ['B', 'Por San Martín']], q.c)}<span>Entrar en Galicia</span>${seg('var2', [['fr', 'O Cebreiro'], ['sa', 'Sanabria']], q.f)}</div>
  ${fj.length ? `<p style="margin-top:12px">Noches fijas: ${fj.map(p => `<button class="btn s m" data-act="fija" data-id="${p.id}" aria-label="Liberar ${h(p.n)}">${h(p.n)} ×</button>`).join(' ')}</p>` : '<p class="dim" style="margin-top:12px">Fija con el candado las noches que no quieras mover, y el resto se reparte alrededor.</p>'}
  <div class="fila" style="margin-top:12px"><button class="btn o" data-act="propon">Proponerme una ruta</button>${historial.length ? '<button class="btn s" data-act="atras">Deshacer</button>' : ''}</div></section>
  <div class="edi">${es.map(e => { const fin = e.b.i === ruta(variante()).pueblos.length - 1, a = !fin && vecino(e.b.id, -1), b = !fin && vecino(e.b.id, 1), k = camaDe(e.b), f = pl.fijos.includes(e.b.id); return `<article class="ede ${UI.et === e.i ? 'sel' : ''}"><div class="fila" style="justify-content:space-between;flex-wrap:nowrap;align-items:start"><div><b>${e.i}. ${h(e.b.n)}</b><br><span class="dim num">${fechaEt(e, { weekday: 'short', day: 'numeric', month: 'short' })} · ${nf(e.km)} km · +${nf(e.up, 0)} m</span></div><div class="fila" style="justify-content:flex-end"><span class="et ${k >= 1.5 ? 've' : k ? 'oc' : 'te'}">${CAMA[k]}</span>${e.des ? `<span class="et gr">+${e.des} de descanso</span>` : ''}</div></div>
   ${fin ? '' : `<div class="fila mini">${a ? `<button data-act="fin" data-id="${e.b.id}" data-v="-1">← Parar en ${h(a.n)} (−${nf(e.b.km - a.km)})</button>` : ''}${b ? `<button data-act="fin" data-id="${e.b.id}" data-v="1">Seguir a ${h(b.n)} (+${nf(b.km - e.b.km)}) →</button>` : ''}${e.km > 18 && medio(e) ? `<button data-act="partir" data-id="${e.b.id}">Partir en dos</button>` : ''}<button data-act="unir" data-id="${e.b.id}">No parar aquí</button><button data-act="descanso" data-id="${e.b.id}" data-n="${e.des ? 0 : 1}">${e.des ? 'Quitar descanso' : 'Día de descanso'}</button><button data-act="fija" data-id="${e.b.id}" aria-pressed="${f}">${f ? 'Fija' : 'Fijar noche'}</button></div>`}</article>`; }).join('')}</div>
  ${!YO ? '<p class="dim" style="margin-top:14px">Tus cambios se guardan solo en este dispositivo.</p>' : `<section class="pz" style="margin-top:14px"><h3>Ideas y dudas</h3><p class="dim">Apunta aquí lo que se te ocurra: un pueblo, un desvío, una fecha. Luego dile a Claude que mire tus notas de la ruta y la seguimos afinando.</p><textarea class="nota" rows="4" maxlength="4000" data-ch="nota" aria-label="Ideas y dudas de la ruta">${h(pl.nota)}</textarea></section>`}`;
}
const EST = { 2: 45, 1.5: 50, 1: 12, 0: 0 };
const telf = t => t ? `<a href="tel:${h(t)}">${h(t.replace(/^(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3'))}</a>` : '<span class="dim">teléfono por buscar</span>';
function dormirHtml(es) {
  const fin = es.at(-1), g = es.reduce((a, e) => a + (E.res[e.b.id]?.e || (EST[camaDe(e.b)])) * (1 + e.des), 0), hs = es.filter(e => camaDe(e.b) >= 1.5).length, rs = es.filter(e => E.res[e.b.id]?.ok).length;
  return `<section class="pz"><div class="datos"><div class="dato"><b>${hs} de ${es.length}</b><span>noches con hostal o casa</span></div>${YO ? `<div class="dato"><b>${rs}</b><span>reservadas</span></div>` : ''}<div class="dato"><b>${nf(Math.round(g / 10) * 10, 0)} €</b><span>en dormir, a ojo</span></div></div><p class="dim" style="margin-top:12px">Mientras no pongas el precio real, cuento 45 € por hostal, 50 € por casa rural y 12 € por albergue. Es una estimación mía, no una tarifa: en Año Santo puede subir, sobre todo desde Sarria.</p></section>
  <section class="avi az" style="margin:12px 0"><b>Cuándo reservar</b><p>De Sarria a Santiago, en primavera: es Año Santo y las habitaciones individuales vuelan. Las ciudades (Ávila, Zamora, Astorga, Ponferrada), un par de meses antes. En los pueblos del Levante y la Plata, una o dos semanas antes, pero llama también en agosto para confirmar que siguen abiertos. Si es casa rural, pregunta si alquilan a una sola persona.</p></section>
  ${es.map(e => { const p = e.b, r = E.res[p.id], l = hostales(p).slice(0, 4); return `<article class="ede"><div class="fila" style="justify-content:space-between;flex-wrap:nowrap;align-items:start"><div><b>${e.i}. ${h(p.n)}</b> <span class="dim">${fechaEt(e)}</span></div>${r ? `<span class="et ${r.ok ? 've' : 'oc'}">${r.ok ? 'Reservado' : 'Elegido'}</span>` : `<span class="et ${camaDe(p) >= 1.5 ? 'gr' : 'oc'}">${CAMA[camaDe(p)]}</span>`}</div>${r ? `<p><b>${h(r.n)}</b>${r.e ? `, ${nf(r.e, 2)} €` : ''}</p>` : l.length ? `<ul class="cam">${l.map(x => `<li><span>${x[2] ? `<a href="${h(x[2])}" target="_blank" rel="noopener">${h(x[0])}</a>` : h(x[0])}</span><span class="num">${telf(x[1])}</span></li>`).join('')}</ul>` : p.a.length ? `<ul class="cam">${p.a.slice(0, 2).map(a => `<li><span>${h(a[0])}</span><span class="num">${telf(a[4])}</span></li>`).join('')}</ul>` : ''}<div class="fila mini">${YO ? `<button data-act="reserva" data-id="${p.id}">${r ? 'Cambiar' : 'Elegir o reservar'}</button>` : ''}<button data-act="pueblo" data-id="${p.id}">Ver todo</button><a href="https://www.google.com/maps/search/${encodeURIComponent('hostal hotel ' + p.n)}/@${p.c[0]},${p.c[1]},14z" target="_blank" rel="noopener">Buscar en Google Maps</a></div></article>`; }).join('')}
  <p class="dim">Los hostales salen de OpenStreetMap y de Vieiragrino. No he podido comprobar uno a uno si siguen abiertos.</p>`;
}
