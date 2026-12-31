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
  const mejor = Array.from({ length: n }, () => Array(D).fill(null)); const i0 = o.desde || 0, d0 = Math.min(D - 1, o.dia || 0), pref = new Set(o.prefiere || []); mejor[i0][d0] = { c: 0, de: null };
  const vm = {}, ver = p => vm[p.n] ??= Math.min(8, 4 * GUIA.filter(g => g.p === p.n && !g.dv).length);
  const coste = (p, d, e) => {
    const x = e.km + e.up / 100, id = d < 3 ? o.ideal - 2 : o.ideal, b = camaDe(p), alb = o.cama === 'albergue';
    if (!b) return 1e6;
    let c = (x - id - 2) ** 2 / 9 + Math.max(0, e.km - o.max) ** 2 * 6 + (e.km > o.max + .2 ? 20 : 0) + Math.max(0, x - o.max - 5) * 4 + 2;
    if (o.cama === 'hostal') c += b === 2 ? 0 : b === 1.5 ? 7 : 16; else if (alb) c += p.a.length ? 0 : 14; else c += 0;
    return c - ver(p) - (pref.has(p.id) ? 7 : 0); /* y premia dormir donde hay más que ver */
  };
  for (let i = i0; i < n - 1; i++) {
    if (!mejor[i].some(Boolean)) continue;
    for (let j = i + 1; j < n; j++) {
      const km = P[j].km - P[i].km; if (km > o.max + 14) break;
      if (km > 6 || j === n - 1) { const e = { km, up: subida(r, P[i].tk, P[j].tk)[0] }; for (let d = 0; d < D; d++) { const m = mejor[i][d]; if (!m) continue; const c = m.c + coste(P[j], d, e), k = Math.min(D - 1, d + 1); if (!mejor[j][k] || c < mejor[j][k].c) mejor[j][k] = { c, de: [i, d] }; } }
      if (fijos.has(P[j].id)) break;
    }
  }
  let d = mejor[n - 1].reduce((a, x, i) => x && (a < 0 || x.c < mejor[n - 1][a].c) ? i : a, -1), i = n - 1; const ids = [];
  while (i > i0 && d >= 0) { ids.unshift(P[i].id);[i, d] = mejor[i][d].de; }
  return ids;
}

/* --- cambios sobre "Tu ruta" --- */
const pueblo = id => ruta(variante()).pueblos.find(p => p.id === id);
const historial = [], js0 = x => JSON.stringify(x);
const recuerda = () => { historial.push(js0(E.plan)); if (historial.length > 40) historial.shift(); };
/* Los pueblos comunes a dos variantes pueden tener otro identificador: se buscan por nombre. */
const mapea = (ids, v0, v) => { const A = ruta(v0).pueblos, B = ruta(v).pueblos; return ids.map(i => B.some(p => p.id === i) ? i : B.find(p => p.n === A.find(q => q.id === i)?.n)?.id); };
function hazMia(ids, v = variante()) {
  const v0 = variante(), des = {}; noches().forEach(p => { if (desDe(p)) { const j = mapea([p.id], v0, v)[0]; if (j) des[j] = desDe(p); } });
  recuerda(); const P = ruta(v).pueblos, orden = new Map(P.map(p => [p.id, p.i])); ids = [...new Set(ids)].filter(i => orden.has(i)).sort((a, b) => orden.get(a) - orden.get(b));
  if (ids.at(-1) !== P.at(-1).id) ids.push(P.at(-1).id);
  E.plan.fijos = mapea(E.plan.fijos, v0, v).filter(i => ids.includes(i));
  if (E.plan.base !== 'mio' && E.plan.mio) E.plan.prev = E.plan.mio;
  E.plan.mio = { v, p: ids }; E.plan.base = 'mio'; E.plan.desc = des;
}
const opsDe = () => ({ ideal: E.plan.ideal, max: E.plan.max, cama: E.plan.cama });
const quien = v => ({ c: v.endsWith('C') ? 'C' : 'B', f: v.slice(0, 2) });
const VIA = { C: 'Por Cadalso', B: 'Por San Martín', P: 'Hacia Astorga', S: 'Hacia Sanabria' };
/* El paso en el que está el diseño: la primera noche sin confirmar, o la que se haya abierto. */
const pasoAct = es => { const i = es.findIndex(e => !E.plan.fijos.includes(e.b.id)) + 1; return UI.paso && UI.paso <= es.length ? UI.paso : i || es.length + 1; };
const ALCANCE = 43;
/* Todos los pueblos a los que se puede llegar desde el inicio de la etapa k, también por las otras variantes. */
function alcance(es, k) {
  const e = es[k - 1]; if (!e) return []; const v0 = variante(), R0 = ruta(v0), prev = es.slice(0, k - 1).map(x => x.b.id), nom = new Set(R0.pueblos.map(p => p.n)), out = [];
  for (const v of [v0, ...Object.keys(VAR).filter(x => x !== v0)]) {
    const pre = mapea(prev, v0, v); if (pre.some(i => !i)) continue; const P = ruta(v).pueblos, a = pre.length ? P.find(p => p.id === pre.at(-1)) : P[0];
    for (const p of P.slice(a.i + 1)) { const km = +(p.km - a.km).toFixed(1); if (km > ALCANCE) break; if (v !== v0 && (nom.has(p.n) || out.some(o => o.p.id === p.id))) continue; out.push({ v, p, a, km, pre }); }
  }
  const act = es.slice(k - 1).map(x => x.b.id);
  return out.map(o => {
    const [up, dn] = subida(ruta(o.v), o.a.tk, o.p.tk), es0 = o.p.id === e.b.id, resto = es0 ? act.slice(1) : restoDe(o.v, o.p, k, act.slice(1), v0), r = ruta(o.v).pueblos, todas = [...o.pre, o.p.id, ...resto], des = todas.reduce((t, i) => t + (desDe(r.find(p => p.id === i), 1) || 0), 0);
    return { ...o, up, dn, h: o.km / 4.5 + up / 600, dif: difEt(o.km, up), es0, todas, n: todas.length, dias: todas.length + des, llega: mas(E.cfg.salida, todas.length + des - 1) };
  });
}
/* Reparte lo que queda desde un pueblo, respetando las noches confirmadas de más adelante. */
function restoDe(v, p, k, sig, v0) {
  const P = ruta(v).pueblos, s = mapea(sig, v0, v).filter(i => i && P.find(q => q.id === i).i > p.i), fj = mapea(E.plan.fijos, v0, v).filter(i => s.includes(i));
  return p.i === P.length - 1 ? [] : propone(v, { ...opsDe(), fijos: fj, desde: p.i, dia: k, prefiere: s });
}
Object.assign(window, { ACC_RUTA: {
  paso: d => { UI.paso = +d.v; UI.et = null; UI.rut = 'disena'; UI.enfoca = 1; cierra(); pinta(true); const x = $('#paso'); if (x && (x.getBoundingClientRect().top < 60 || innerWidth < 1021)) x.scrollIntoView({ block: 'start' }); },
  elige: d => {
    const es = etapas(), k = pasoAct(es), o = alcance(es, k).find(x => x.p.id === d.id); if (!o) return; const v0 = variante(), igual = o.es0;
    if (igual) { recuerda(); if (E.plan.base !== 'mio') { historial.pop(); hazMia(noches().map(p => p.id)); } } else hazMia(o.todas, o.v);
    E.plan.fijos = [...new Set([...E.plan.fijos, o.p.id])]; UI.paso = null; UI.enfoca = 1; const n = etapas(); cierra(); salva(igual ? `${o.p.n}, confirmado` : `Duermes en ${o.p.n}. Ahora son ${n.length} etapas.`);
    const x = $('#paso'); if (x && x.getBoundingClientRect().top < 60) x.scrollIntoView({ block: 'start' });
  },
  'acepta-todo': () => { hazMia(noches().map(p => p.id)); E.plan.fijos = noches().map(p => p.id); UI.paso = null; UI.enfoca = 1; salva('Todas las noches confirmadas'); },
  'de-cero': () => { recuerda(); E.plan.fijos = []; UI.paso = 1; UI.enfoca = 1; salva('Empezamos desde Torrijos. Las noches siguen propuestas, sin confirmar.'); },
  propon: () => { const v = variante(), fj = E.plan.fijos.filter(pueblo); hazMia(propone(v, { ...opsDe(), fijos: fj }), v); UI.et = UI.paso = null; UI.enfoca = 1; const n = etapas(), c = n.filter(e => camaDe(e.b) < 1.5).length; salva(`${n.length} etapas${c ? `, ${c} solo con albergue` : ', todas con hostal o casa'}`); },
  cama: d => { E.plan.cama = d.v; salva(); },
  atras: () => { const p = historial.pop(); if (!p) return; E.plan = JSON.parse(p); UI.paso = null; UI.enfoca = 1; salva('Deshecho'); },
  reserva: d => { const p = pueblo(d.id), r = E.res[d.id] || {}, hs = hostales(p); dialogo(`Noche en ${h(p.n)}`, `<form class="form" data-form="reserva" data-id="${d.id}"><div class="todo"><label class="c">Dónde<input name="n" list="lh" value="${h(r.n || '')}" required maxlength="80"><datalist id="lh">${[...hs.map(x => x[0]), ...p.a.map(x => x[0])].map(x => `<option value="${h(x)}">`).join('')}</datalist></label></div>${campo('Precio (€)', 'e', 'number', r.e ?? '', 'step="0.5" min="0" max="500" inputmode="decimal"')}<label class="c">Estado<select name="ok"><option value="0">Me gusta, sin reservar</option><option value="1" ${r.ok ? 'selected' : ''}>Reservado</option></select></label><div class="todo fila"><button class="btn">Guardar</button>${r.n ? `<button type="button" class="btn s x" data-act="reserva-borra" data-id="${d.id}">Quitar</button>` : ''}</div></form>`); },
  'reserva-borra': d => { delete E.res[d.id]; cierra(); salva('Quitado'); }
} });

function grafEtapas(es) {
  const W = innerWidth < 700 ? 460 : 1160, H = 190, M = 34, n = es.length, bw = (W - M) / n, mx = Math.max(40, ...es.map(e => e.km)), Y = v => 150 - v / mx * 130;
  let s = `<svg class="gr" viewBox="0 0 ${W} ${H}" role="group" aria-label="Kilómetros de cada etapa">`;
  for (const v of [10, 20, 30, 40]) if (v <= mx) s += `<line class="eje" x1="${M}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${M - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  es.forEach((e, i) => { const x = M + i * bw + 1, g = bw - 2, y = Y(e.km), f = e.km > E.plan.max; s += `<g data-act="etapa" data-v="${e.i}" tabindex="0" role="button" style="cursor:pointer" aria-label="Etapa ${e.i}, ${nf(e.km)} kilómetros" data-tip="<b>${e.i}. ${h(e.a.n)} – ${h(e.b.n)}</b><br>${nf(e.km)} km · +${nf(e.up, 0)} m<br>${CAMA[camaDe(e.b)]}"><rect x="${x - 1}" y="0" width="${bw}" height="172" fill="${UI.et === e.i ? '#fff4cf' : 'transparent'}"/><path d="M${x} 150V${y + 3}q0-3 3-3h${g - 6}q3 0 3 3V150z" fill="${f ? '#c27c00' : '#1f4f9e'}"/>${W > 700 || i % 3 === 0 ? `<text x="${x + g / 2}" y="167" text-anchor="middle">${e.i}</text>` : ''}</g>`; });
  const yi = Y(E.plan.ideal); s += `<line x1="${M}" x2="${W}" y1="${yi}" y2="${yi}" stroke="#1f2a30" stroke-width="1.5" stroke-dasharray="5 5" pointer-events="none"/>`;
  return `<div class="ley"><span><i style="background:#1f4f9e"></i>Km de cada etapa</span><span><i style="background:#c27c00"></i>Pasa de tu máximo (${E.plan.max} km)</span><span><i style="background:repeating-linear-gradient(90deg,#1f2a30 0 4px,#fff 4px 6px)"></i>Lo que buscas (${E.plan.ideal} km)</span></div>${s}</svg>`;
}
const chCama = k => `<span class="et ${k >= 1.5 ? 've' : k ? 'oc' : 'te'}">${CAMA[k]}</span>`;
function filaOp(o, ram, conf) {
  const c = camaDe(o.p), ve = GUIA.filter(g => g.p === o.p.n && !g.dv), sv = serv(o.p), fin = o.p.n === 'Santiago de Compostela';
  return `<article class="op ${o.es0 ? 'sel' : ''}"><div class="kmo num"><b>${nf(o.km)}</b><span>km</span></div><div><div class="fila"><button class="nm" data-act="pueblo" data-id="${o.p.id}" data-v="${o.v}">${h(o.p.n)}</button>${o.es0 ? `<span class="et oc">${conf ? 'Elegido' : 'Mi propuesta'}</span>` : ''}${ram && VIA[o.p.id[0]] ? `<span class="et">${VIA[o.p.id[0]]}</span>` : ''}</div>
  <p class="num"><span class="et ${o.dif[1]}">${o.dif[0]}</span> +${nf(o.up, 0)} m · ${hm(Math.round(o.h * 6) * 10)}${fin ? '' : ` · ${chCama(c)}`}</p>${sv || ve.length ? `<p class="dim">${[sv ? sv.replace(/^./, x => x.toUpperCase()) : '', ve.length ? `Para ver: ${ve.map(g => h(g.t)).join(', ')}` : ''].filter(Boolean).join('. ')}.</p>` : ''}<p class="dim num">Con esto, ${o.n} etapas y ${YO ? `llegas el ${fl(o.llega, { day: 'numeric', month: 'long' })}` : `${o.dias} días`}.</p></div>
  <button class="btn ${o.es0 ? 'o' : 's'} m" data-act="elige" data-id="${o.p.id}" aria-label="Dormir en ${h(o.p.n)}">${o.es0 ? conf ? 'Seguir' : 'Confirmar' : c || fin ? 'Elegir' : 'Elegir sin cama'}</button></article>`;
}
/* Lo que conviene mirar antes de dar la ruta por buena. */
function repaso(es) {
  const A = [], dias = es.length + es.reduce((t, e) => t + e.des, 0);
  if (dias > 29) A.push(['Son ' + dias + ' días', 'Te pasas de los 28 o 29 que quieres. Alarga alguna etapa corta del final.', null]);
  es.forEach(e => {
    if (!camaDe(e.b) && e.b.n !== 'Santiago de Compostela') A.push([`Etapa ${e.i}: ${e.b.n}`, 'No hay ninguna cama conocida.', e.i]);
    if (e.km > E.plan.max + .2) A.push([`Etapa ${e.i}: ${nf(e.km)} km`, `Pasa de tu máximo de ${E.plan.max}.`, e.i]);
  });
  /* Rachas de tres o más días duros sin descanso en medio. */
  let ini = 0; const dura = e => e.km + e.up / 100 >= 30;
  es.forEach((e, i) => { if (!dura(e)) { ini = i + 1; return; } if ((!es[i + 1] || !dura(es[i + 1]) || e.des)) { if (i - ini >= 2) A.push([`Etapas ${ini + 1} a ${i + 1}`, `${['', '', '', 'Tres', 'Cuatro', 'Cinco', 'Seis'][i - ini + 1] || i - ini + 1} días duros seguidos.`, i]); ini = i + 1; } });
  const S = es.filter(e => seco(e) > 14); if (S.length) A.push(['Agua y comida desde la salida', `${S.length === 1 ? 'En la etapa' : 'En las etapas'} ${S.map(e => e.i).join(', ').replace(/, (\d+)$/, ' y $1')} hay más de 14 km sin bar ni tienda.`, null]);
  return A;
}
function disenaHtml(es) {
  const k = pasoAct(es), pl = E.plan, nf_ = es.filter(e => pl.fijos.includes(e.b.id)).length, hecho = k > es.length, e = es[k - 1], conf = e && pl.fijos.includes(e.b.id), A = repaso(es);
  const desl = (q, l, a, b) => `<label class="c">${l}: <span class="num">${pl[q]} km</span><input type="range" class="ran" min="${a}" max="${b}" value="${pl[q]}" data-ch="plan" data-k="${q}"></label>`;
  const tira = `<ol class="pasos">${es.map(x => { const f = pl.fijos.includes(x.b.id); return `<li><button data-act="paso" data-v="${x.i}" class="${f ? 'ok' : ''}" ${x.i === k ? 'aria-current="step"' : ''} data-tip="<b>${x.i}. ${h(x.b.n)}</b><br>${nf(x.km)} km${f ? ', confirmada' : ', propuesta'}" aria-label="Etapa ${x.i}, ${h(x.b.n)}, ${f ? 'confirmada' : 'propuesta'}">${f && x.i !== k ? '✓' : x.i}</button></li>`; }).join('')}</ol>`;
  let cuerpo = '';
  if (hecho) cuerpo = `<h2>Tu ruta está completa</h2><p class="lead">${es.length} etapas confirmadas, de Torrijos a Santiago.</p><p>Pulsa cualquier número para cambiar esa noche. Lo siguiente es elegir dónde dormir.</p><button class="btn" data-act="rut" data-v="dormir">Elegir alojamiento</button>`;
  else {
    const C = alcance(es, k), ram = new Set(C.map(o => o.p.id[0]).filter(x => VIA[x])).size > 1 && C.some(o => o.v !== variante()), cor = C.filter(o => !o.es0 && o.km < 17), lar = C.filter(o => !o.es0 && o.km > pl.max + .2), med = C.filter(o => !cor.includes(o) && !lar.includes(o)).sort((a, b) => b.es0 - a.es0 || a.km - b.km);
    cuerpo = `<p class="dim">Etapa ${k} de ${es.length} · ${fechaEt(e, { weekday: 'long', day: 'numeric', month: 'long' })}</p><h2>Sales de ${h(e.a.n)}. ¿Dónde duermes?</h2>${ram ? `<p class="avi az" style="margin-top:12px"><b>En esta etapa el camino se divide</b>${C.some(o => o.p.id[0] === 'C') ? 'Por Cadalso (Camino del Sureste) o por San Martín de Valdeiglesias (Levante). Los dos vuelven a juntarse en Cebreros.' : 'Por Astorga y el Camino Francés, o por Sanabria y Ourense. Se juntan en Santiago.'} Elige un pueblo y sigues por ahí.</p>` : ''}
    <div class="ops2">${med.map(o => filaOp(o, ram, conf)).join('')}</div>
    ${[['Quedarte antes', cor], ['Llegar más lejos', lar]].map(([t, l]) => l.length ? `<details class="tabla"><summary>${t}: ${l.length} ${l.length === 1 ? 'pueblo' : 'pueblos'}</summary><div class="ops2">${l.map(o => filaOp(o, ram, conf)).join('')}</div></details>` : '').join('')}
    ${e.b.n === 'Santiago de Compostela' ? '' : `<label class="chk" style="margin-top:16px"><input type="checkbox" data-ch="descanso" data-k="${e.b.id}" ${e.des ? 'checked' : ''}><span>Quedarme un día de descanso en ${h(e.b.n)}</span></label>`}`;
  }
  return `<section class="pz dis" id="paso"><div class="cab" style="margin-bottom:10px"><h3>${nf_} de ${es.length} noches confirmadas</h3><div class="fila">${historial.length ? '<button class="btn s m" data-act="atras">Deshacer</button>' : ''}${nf_ ? '<button class="btn s m" data-act="de-cero">Desde el principio</button>' : ''}</div></div>${tira}</section>
  <section class="pz" style="margin-top:14px">${cuerpo}</section>
  <section class="pz" style="margin-top:14px"><h3>Repaso de la ruta entera</h3>${A.length ? `<ul class="li" style="margin-top:10px">${A.map(([t, d, i]) => `<li class="fila" style="justify-content:space-between;flex-wrap:nowrap"><span><b>${h(t)}</b><br><span class="dim">${d}</span></span>${i ? `<button class="btn s m" data-act="paso" data-v="${i}">Cambiar</button>` : ''}</li>`).join('')}</ul>` : '<p style="margin-top:8px">Todo encaja: hay cama cada noche y ninguna etapa pasa de tu máximo.</p>'}${hecho ? '' : `<button class="btn s m" style="margin-top:12px" data-act="acepta-todo">Dar por buenas las que faltan</button>`}</section>
  <details class="pz plegado" style="margin-top:14px"><summary>Mis preferencias</summary><p class="dim" style="margin-top:8px">Las uso para proponerte lo que aún no has confirmado.</p><div class="form" style="margin:12px 0">${desl('ideal', 'Km de un día normal', 18, 32)}${desl('max', 'Máximo en un día', 24, 40)}</div><div class="fila">${seg('cama', [['hostal', 'Hostal u hotel'], ['mixto', 'Me da igual'], ['albergue', 'Albergue']], pl.cama)}<button class="btn s" data-act="propon">Rehacer lo que falta</button></div></details>
  ${!YO ? '<p class="dim" style="margin-top:14px">Tus cambios se guardan solo en este dispositivo.</p>' : `<details class="pz plegado" style="margin-top:14px" ${pl.nota ? 'open' : ''}><summary>Ideas y dudas</summary><textarea class="nota" rows="4" maxlength="4000" data-ch="nota" aria-label="Ideas y dudas de la ruta" placeholder="Un pueblo, un desvío, una fecha…">${h(pl.nota)}</textarea></details>`}`;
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
