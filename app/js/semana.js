'use strict';
/* ---------- la semana: objetivos de lunes a domingo, sin días asignados ----------
   Las caminatas y la bici cuentan solas al apuntarlas; la fuerza, el pádel y la movilidad se marcan.
   E.ses['semana-X'] guarda lo marcado: A y B fuerza, P pádel, V movilidad (n veces), D bici sin apuntar. */
const semAct = () => Math.min(NSEM(), Math.max(1, semDe(hoy())));
const lectivo = f => PLAN.lectivo.some(([a, b]) => f >= a && f <= b);
const libreDia = f => [0, 6].includes(fd(f).getDay()) || !!PLAN.fiestas[f];
const rit = x => x.rit || (x.km && x.min ? x.min * 60 / x.km : 0), ritTx = s => s ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '';
const andadas = () => E.walks.filter(x => x.t === 'andar').sort((a, b) => a.f < b.f ? -1 : a.f > b.f ? 1 : 0);
/* Tu ritmo reciente, en segundos por km; sin datos, 10:45. */
const ritMio = () => { const l = andadas().filter(rit).slice(-5), k = l.reduce((a, x) => a + x.km, 0); return k ? l.reduce((a, x) => a + rit(x) * x.km, 0) / k : 645; };
const durKm = km => hm(Math.round(km * ritMio() / 300) * 5);
const EST_OK = .95;
/* El pádel es fijo los miércoles lectivos: pasado el día se da por hecho, salvo que diga que no fue. */
const diaPadel = f => fd(f).getDay() === 3 && f >= PLAN.inicio && f < E.cfg.salida && lectivo(f) && !ausencia(f);
const padelSolo = f => { const s = E.ses[`${semDe(f)}-P`] || {}; return f < hoy() && diaPadel(f) && !s.no; };
/* Tu día más largo en las cinco semanas anteriores a una fecha. */
const mayorAntes = a => { const d = {}; E.walks.forEach(x => { if (x.t !== 'bici' && x.f < a && x.f >= mas(a, -35)) d[x.f] = (d[x.f] || 0) + x.km; }); return Math.max(0, ...Object.values(d)); };

function sem(w) {
  const s = PLAN.semanas[w - 1]; if (!s) return null;
  const [largo0, mar, dt, dv, kg] = s, a = iniSem(w), b = mas(a, 6), H = hoy(), pasada = b < H, futura = a > H, mamut = w === PLAN.mamutSem, ens = w === PLAN.ensayo, ult = w >= NSEM();
  const des = !mamut && w > 1 && largo0 < PLAN.semanas[w - 2][0], dias = Array.from({ length: 7 }, (_, i) => mas(a, i)).filter(f => f < E.cfg.salida);
  const nada = dias.filter(f => ausencia(f)?.t === 'nada').length, suave = dias.filter(f => ausencia(f)?.t === 'suave').length, viajes = [...new Set(dias.map(f => ausencia(f)?.n).filter(Boolean))];
  let prev = 0; for (let i = 1; i <= 7; i++) if (ausencia(mas(a, -i))?.t === 'nada') prev++;
  const vuelta = prev >= 5 && !mamut && !ens, finde = [5, 6].every(i => ausencia(mas(a, i))?.t === 'nada'), todoFuera = nada >= dias.length - 1;
  /* Kilómetros: un viaje los rebaja, no los borra. */
  let largo = largo0, tot = largo0 + mar + (dt === 'p' ? dv : 0) + (ens ? 20 : 0); const notas = [];
  if (vuelta) { largo = Math.round(largo * .8); tot = Math.round(tot * .8); notas.push('Vuelves de varios días parado: la salida larga baja un 20 %.'); }
  if (finde && !mamut && largo > 14) { tot -= largo - 14; largo = 14; notas.push('Con el fin de semana fuera, la salida larga se queda en 14 km, entre semana.'); }
  if (nada && !todoFuera) { const t = Math.max(largo, Math.round(tot * (1 - .75 * nada / 7))); if (t < tot) { tot = t; notas.push(`${nada} ${nada === 1 ? 'día fuera' : 'días fuera'}: bajan los kilómetros de la semana.`); } }
  if (suave >= 4 && !mamut) { largo = Math.min(largo, 12); tot = Math.max(largo, Math.round(tot * .65)); notas.push('Semana de viaje: paseos sueltos y movilidad, sin fuerza ni bici.'); }
  /* La semana en curso y las pasadas se ajustan a lo andado: si vienes de poco, la salida larga no da un salto. */
  const antes = mayorAntes(a), tope = Math.max(10, Math.round(antes * 1.3)), ajusta = w >= 3 && !futura && !mamut && !ens && largo > tope;
  if (ajusta) { tot -= largo - tope; notas.push(`En las últimas cinco semanas tu día más largo ha sido de ${nf(antes)} km. Para no lesionarte, la salida larga baja de ${nf(largo)} a ${tope} km. Cuando la hagas, el plan vuelve a subir solo.`); largo = tope; }
  if (mamut && !futura && antes < 20) notas.push(`Tu día más largo reciente es de ${nf(antes)} km. Los 30 son mucho salto: sal muy despacio y ten pensado dónde podrías dejarlo.`);
  const wk = E.walks.filter(x => x.f >= a && x.f <= b), an = wk.filter(x => x.t !== 'bici'), porDia = {}; an.forEach(x => porDia[x.f] = (porDia[x.f] || 0) + x.km);
  const km = an.reduce((t, x) => t + x.km, 0), mejor = Math.max(0, ...Object.values(porDia)), bici = wk.filter(x => x.t === 'bici'), S = k => E.ses[`${w}-${k}`] || {}, ser = w <= 2 || des || mamut || ult || w >= 31 ? 2 : 3;
  const o = [], pon = (k, t, n, v, p, x) => o.push({ k, t, n, v, p: Math.min(1, p), ok: p >= EST_OK, ...x });
  if (!todoFuera) {
    pon('L', 'andar', mamut ? 'Marcha del Mamut' : 'Salida larga', 3, mejor / largo, { meta: largo, h: mejor, u: 'km', d: mamut ? 'Madrid, sábado 20 de febrero.' : `${nf(largo)} km en un día${kg ? `, con ${kg} kg en la mochila` : ', sin mochila'}. Unas ${durKm(largo)}.` });
    pon('K', 'andar', 'Kilómetros de la semana', 2, km / tot, { meta: tot, h: km, u: 'km', d: `Todo lo que andes suma, también la salida larga. ${tot > largo ? `Quitándola, quedan ${nf(tot - largo)} km en salidas cortas.` : ''}` });
    if (ens) { let r = 0, m = 0; for (const f of dias) { r = porDia[f] >= 14 ? r + 1 : 0; m = Math.max(m, r); } pon('E', 'andar', 'Tres días seguidos', 3, m / 3, { meta: 3, h: m, u: 'días', d: '20, 25 y 20 km, con la mochila completa.' }); }
    const F = (x, d) => pon(x, 'fuerza', `Fuerza ${x}`, 2, S(x).ok ? 1 : 0, { meta: 1, h: S(x).ok ? 1 : 0, u: '', d, ser, f: S(x).f });
    if (suave < 4 && nada < 5) F('A', `Piernas, pecho y espalda. ${ser} series, unos ${ser === 2 ? 30 : 40} min.${mamut || ult ? ' Muy suave.' : ''}`);
    if (suave < 4 && nada < 3 && !mamut && !ult && !ens) F('B', `Parte de atrás de las piernas y bajadas. ${ser} series, unos ${ser === 2 ? 30 : 40} min.`);
    if (dt === 'b' && suave < 4 && nada < 3) { const m = bici.reduce((t, x) => t + (x.min || dv), 0) || (S('D').ok ? dv : 0); pon('D', 'bici', 'Bici suave', 1, m / dv, { meta: dv, h: m, u: 'min', d: 'Para soltar piernas. Marchas cortas.' }); }
    const x = mas(a, 2); if (diaPadel(x)) { const si = S('P').ok || padelSolo(x) ? 1 : 0; pon('P', 'padel', 'Pádel', 1, si, { meta: 1, h: si, u: '', d: `Miércoles, 1 hora. Calienta 8 minutos con pasos laterales suaves. ${si ? 'Se da por hecho solo: si no fuiste, dímelo.' : S('P').no ? '' : 'Pasado el miércoles se marca solo.'}`, fijo: x, f: x }); }
  }
  const de = o.reduce((t, x) => t + x.v, 0), p = de ? o.reduce((t, x) => t + x.v * x.p, 0) / de : null;
  o.forEach(x => x.est = x.ok ? 'si' : !pasada ? 'curso' : x.p >= .5 ? 'casi' : 'no');
  return { w, a, b, o, p, km, tot, largo, kg, des, antes, ajusta, mamut, ens, ult, pasada, futura, viajes, notas, fuera: todoFuera, ser, an, bici, porDia, movil: S('V').n || 0, hechos: o.filter(x => x.ok).length };
}
const kmPlan = w => sem(w)?.fuera ? 0 : sem(w)?.tot || 0;
/* Resumen de las semanas ya cerradas */
const cerradas = () => { const out = []; for (let w = 1; w <= NSEM() && mas(iniSem(w), 6) < hoy(); w++) { const s = sem(w); if (!s.fuera) out.push(s); } return out; };
const global = () => { const c = cerradas(); return c.length ? c.reduce((t, s) => t + s.p, 0) / c.length : null; };
const globalF = () => { const f = cerradas().flatMap(s => s.o.filter(x => x.t === 'fuerza')); return f.length ? f.filter(x => x.ok).length / f.length : null; };
function semSeguidas() { let n = 0; const c = cerradas(); for (let i = c.length - 1; i >= 0 && c[i].p >= .7; i--) n++; const y = sem(semAct()); if (semDe(hoy()) >= 1 && y && !y.pasada && y.p >= .7) n++; return n; }

/* Qué cabe hoy, según el día y lo que falta. */
function cabeHoy(f = hoy()) {
  const w = semDe(f), s = sem(w); if (!s || s.fuera || f >= E.cfg.salida) return [];
  const F = k => s.o.find(x => x.k === k && !x.ok), lib = libreDia(f), out = [], L = F('L'), K = F('K'), yaF = s.o.some(x => x.t === 'fuerza' && x.f === f), yaA = s.porDia[f] > 5, quedan = dif(f, s.b), P = F('P'), falta = K ? Math.max(0, K.meta - K.h - (L ? L.meta : 0)) : 0;
  if (P && P.fijo === f) out.push({ k: 'P', t: 'Pádel', d: 'Es miércoles. Con esto el día ya está cumplido.' });
  if (L && !yaA && (s.mamut ? f === PLAN.mamut : lib)) out.push({ k: 'L', t: `Salida larga, ${nf(L.meta)} km`, d: `Unas ${durKm(L.meta)}${s.kg ? `, con ${s.kg} kg` : ''}. ${quedan === 0 ? 'Es el último día de la semana.' : 'Hoy tienes tiempo.'}` });
  const fz = F('A') || F('B'); if (fz && !yaF && !(s.mamut && f > mas(s.a, 2))) out.push({ k: fz.k, t: fz.n, d: `Unos ${s.ser === 2 ? 30 : 40} minutos en casa.${F('A') && F('B') ? ' Deja un día entre las dos.' : ''}` });
  if (falta >= 2 && !yaA) { const k = Math.min(Math.ceil(falta), lib ? 14 : Math.max(5, Math.floor(2.25 * 3600 / ritMio()))); out.push({ k: 'K', t: `Andar ${nf(Math.max(4, k))} km`, d: `Unas ${durKm(Math.max(4, k))}. ${falta <= k ? 'Con eso cierras los kilómetros de entre semana.' : `Te quedarían ${nf(falta - k)} más.`}` }); }
  if (F('D') && (lib || !out.length)) out.push({ k: 'D', t: `Bici suave, ${F('D').meta} min`, d: 'Piernas sueltas, sin cuestas.' });
  if (!out.length) out.push({ k: 'V', t: 'Movilidad, 15 minutos', d: s.o.every(x => x.ok) ? 'La semana está completa. Esto es de propina.' : 'Pies, gemelos y cadera. Hoy, descanso.' });
  return out.slice(0, 3);
}

/* ---------- piezas ---------- */
const rueda = (p, t, s, g = 132) => { const r = 54, c = 2 * Math.PI * r; return `<div class="rueda" style="width:${g}px"><svg viewBox="0 0 124 124" role="img" aria-label="${t} ${s}"><circle cx="62" cy="62" r="${r}" fill="none" stroke="#e8eef7" stroke-width="11"/>${p > .004 ? `<circle cx="62" cy="62" r="${r}" fill="none" stroke="${p >= .995 ? '#1b8f63' : '#1f4f9e'}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${c * Math.min(1, p)} ${c}" transform="rotate(-90 62 62)"/>` : ''}</svg><div><b>${t}</b><span>${s}</span></div></div>`; };
const ESTN = { si: ['✓ Conseguido', 've'], casi: ['A medias', 'oc'], no: ['✗ No conseguido', 'te'], curso: ['En marcha', 'gr'] };
const ICO = { andar: 'M13 4a1.8 1.8 0 1 0 0-.1M9 21l3-6-2-4 1-4 4 3 3 1M10 7L7 10v3M12 15l3 2 1 4', fuerza: 'M3 12h3M18 12h3M6 7v10M18 7v10M9 5v14M15 5v14M9 12h6', padel: 'M9 3a6 6 0 0 0-3 11l2 1 5-5 1-2a6 6 0 0 0-5-5zM10 13l8 8M18 5v.1', bici: 'M6 17a3 3 0 1 0 0-.1M18 17a3 3 0 1 0 0-.1M6 17l4-7h5l3 7M10 10l4 7M9 7h3M14 7h2l-1 3' };
const ico = t => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[t] || ICO.andar}"/></svg>`;
function reto(x, s) {
  const ed = !s.futura, cuenta = x.u && x.h > 0, tx = x.k === 'P' ? x.ok ? 'No fui' : 'Sí fui' : x.ok ? 'Desmarcar' : s.pasada ? 'Sí la hice' : 'Hecho';
  /* Los kilómetros entran solos desde las salidas: esas fichas no llevan botón. */
  const bt = !ed || x.t === 'andar' ? '' : x.k === 'D' ? x.ok ? '' : `<button class="btn s m" data-act="bici" data-w="${s.w}">Apuntar bici</button>` : `<button class="btn ${x.ok || s.pasada ? 's ' : ''}m" data-act="reto" data-w="${s.w}" data-k="${x.k}">${tx}</button>`;
  return `<article class="reto ${x.est}"><div class="fila rt">${ico(x.t)}<h3>${x.n}</h3><span class="et ${s.futura ? 'gr' : ESTN[x.est][1]}">${s.futura ? 'Por venir' : x.est === 'curso' && !x.h ? 'Pendiente' : ESTN[x.est][0]}</span></div>
  ${x.u ? `<div class="gran"><b>${cuenta ? nf(x.h) : x.meta}</b><span>${cuenta ? `de ${nf(x.meta)} ${x.u}` : x.u}</span></div><div class="pro"><i style="width:${x.p * 100}%"></i></div>` : ''}
  <p>${x.d}${x.est === 'curso' && cuenta && !x.ok && x.u === 'km' && !s.futura ? ` <b>${x.k === 'L' ? `Tu mejor día: ${nf(x.h)} km.` : `Faltan ${nf(x.meta - x.h)} km.`}</b>` : ''}${x.t === 'fuerza' && x.f && x.ok ? ` <b>Hecha el ${fl(x.f, { weekday: 'long' })}.</b>` : ''}</p>
  ${bt || x.t === 'fuerza' ? `<div class="fila">${bt}${x.t === 'fuerza' ? `<button class="btn s m" data-act="rutina" data-w="${s.w}" data-k="${x.k}">Ver rutina</button>` : ''}</div>` : ''}</article>`;
}
/* Tira de lunes a domingo con lo que se hizo cada día. */
function tira(s) {
  const H = hoy(); return `<div class="tira">${Array.from({ length: 7 }, (_, i) => mas(s.a, i)).map(f => {
    const an = s.porDia[f], fz = s.o.filter(x => x.t === 'fuerza' && x.ok && x.f === f), bi = s.bici.filter(x => x.f === f), pa = s.o.find(x => x.k === 'P' && x.fijo === f), au = ausencia(f);
    return `<div class="${f === H ? 'hoy' : ''} ${an || fz.length || bi.length || pa?.ok ? 'ok' : ''}"><span>${fl(f, { weekday: 'short' })}</span><b>${fd(f).getDate()}</b><small>${[an ? `${nf(an)} km` : '', ...fz.map(x => x.n), bi.length ? 'Bici' : '', pa ? pa.ok ? 'Pádel ✓' : 'Pádel' : '', au ? h(au.n) : '', !an && PLAN.fiestas[f] || ''].filter(Boolean).join('<br>') || (libreDia(f) ? 'Libre' : '&nbsp;')}</small></div>`;
  }).join('')}</div>`;
}
const nomEq = id => id.startsWith('m:') ? { 'm:d5': 'Cuatro discos de 5 kg', 'm:esterilla': 'Esterilla' }[id] : EQUIPO.find(x => x[0] === id)?.[2];
const tengo = id => id === 'm:d5' ? !!E.cfg.d5 : !!E.eq[id.replace('m:', 'm_')];
const eurEq = id => ({ 'm:d5': 45, 'm:esterilla': 10 })[id] ?? EQUIPO.find(x => x[0] === id)?.[4];
const semCompra = id => +Object.keys(PLAN.compras).find(w => PLAN.compras[w].some(c => c[0] === id)) || 0;
const comprasHasta = w => Object.entries(PLAN.compras).filter(([k]) => +k <= w).flatMap(([k, l]) => l.map(c => ({ w: +k, id: c[0], d: c[1] }))).filter(c => !tengo(c.id));
const filaCompra = (c, w) => `<li><label class="chk"><input type="checkbox" data-ch="compra-eq" data-k="${c.id}" ${tengo(c.id) ? 'checked' : ''}><span><b>${h(nomEq(c.id))}</b>${eurEq(c.id) ? ` <span class="dim">unos ${eurEq(c.id)}&nbsp;€</span>` : ''}${c.w && c.w < w ? ` <span class="et oc">De la semana ${c.w}</span>` : ''}<br><span class="dim">${c.d}</span></span></label></li>`;

function vSemana(w) {
  const s = sem(w), g = PLAN.guia[w - 1], act = semAct(), N = NSEM(), cp = (PLAN.compras[w] || []).map(c => ({ w, id: c[0], d: c[1] })), at = w === act || w === act + 1 ? comprasHasta(w - 1) : [], pasa = w < act && cp.some(c => !tengo(c.id)), cu = e => s.o.filter(x => x.est === e).length, quedan = dif(hoy(), s.b);
  const reparto = s.fuera ? [] : [s.o.some(x => x.t === 'fuerza') && `<b>${s.o.filter(x => x.t === 'fuerza').length === 2 ? 'Dos ratos' : 'Un rato'} de ${s.ser === 2 ? 30 : 40} minutos</b> para la fuerza${s.o.filter(x => x.t === 'fuerza').length === 2 ? ', con un día en medio' : ''}.`, s.tot - s.largo >= 3 && `<b>${nf(s.tot - s.largo)} km entre semana</b>, en una o dos salidas. ${nf(Math.min(s.tot - s.largo, 11))} km son unas ${durKm(Math.min(s.tot - s.largo, 11))}.`, w === act && !s.des && !s.mamut && !s.ajusta && s.antes >= s.largo * 1.1 && `<b>Ya has hecho ${nf(s.antes)} km</b> hace poco. Si las piernas están bien, puedes alargar la larga hasta ${nf(s.largo + 2)}.`, `<b>${nf(s.largo)} km un día libre</b>, ${s.mamut ? 'el sábado' : 'el que mejor te venga'}. Reserva ${durKm(s.largo)} más las paradas.`, s.o.some(x => x.k === 'P') && '<b>El miércoles, pádel</b>. Ese día no hace falta nada más.', !s.o.some(x => x.k === 'P') && !s.fuera && !s.ult && '<b>No hay pádel</b> esta semana: el miércoles queda libre.'].filter(Boolean);
  return `<div class="cab nav-s"><div><p class="dim">Semana ${w} de ${N} · del ${fl(s.a, { weekday: 'long', day: 'numeric', month: 'long' })} al ${fl(s.b, { weekday: 'long', day: 'numeric', month: 'long' })}</p><h2 class="tit">${g[0]}</h2></div><div class="fila"><button class="btn s m" data-act="sem" data-v="${w - 1}" ${w < 2 ? 'disabled' : ''} aria-label="Semana anterior">← Anterior</button>${w !== act ? `<button class="btn m" data-act="sem" data-v="${act}">Esta semana</button>` : ''}<button class="btn s m" data-act="sem" data-v="${w + 1}" ${w >= N ? 'disabled' : ''} aria-label="Semana siguiente">Siguiente →</button></div></div>
  <section class="pz heroe"><div class="he1">${s.p == null ? '' : rueda(s.p, Math.round(s.p * 100) + ' %', s.futura ? 'por empezar' : 'de la semana')}<div><h3>Qué buscas</h3><p class="lead">${g[1]}</p>${s.p == null ? '' : `<p class="dim">${s.futura ? `Empieza el ${fl(s.a)}.` : `${s.pasada ? `Semana cerrada: ${cu('si')} de ${s.o.length} objetivos conseguidos${cu('casi') ? `, ${cu('casi')} a medias` : ''}${cu('no') ? ` y ${cu('no')} sin conseguir` : ''}.` : `${s.hechos} de ${s.o.length} objetivos hechos. ${quedan ? `Te ${quedan === 1 ? 'queda' : 'quedan'} ${quedan} ${quedan === 1 ? 'día' : 'días'} más, además de hoy.` : 'Hoy se cierra la semana.'}`}`}</p>`}${s.futura || s.fuera ? '' : `<div class="fila apunta"><button class="btn o" data-act="andar" data-w="${w}">Apuntar salida</button></div>`}</div></div>${tira(s)}</section>
  ${s.notas.length || s.fuera ? `<div class="avi az"><b>${h(s.viajes.join(', ') || (s.ajusta ? 'Ajustado a lo que has hecho' : s.mamut ? 'Antes de la marcha' : 'Vuelta suave'))}</b>${s.fuera ? 'Semana fuera. No hay objetivos y no cuenta para nada.' : s.notas.join(' ')}</div>` : ''}
  ${s.fuera ? '' : `<div class="cab" style="margin:26px 0 12px"><div><h2>Retos de la semana</h2><p>${s.pasada ? 'Semana cerrada. Si hiciste algo y no lo apuntaste, aún puedes corregirlo.' : s.futura ? 'Hazlos el día que puedas, de lunes a domingo.' : 'Hazlos el día que puedas. El domingo se cierra la semana y lo que falte queda como no conseguido.'}</p></div></div><div class="retos">${s.o.map(x => reto(x, s)).join('')}<article class="reto extra"><div class="fila rt">${ico('fuerza')}<h3>Movilidad</h3><span class="et gr">Extra</span></div><div class="gran"><b>${s.movil}</b><span>de 2 ratos</span></div><p>15 minutos de pies, gemelos y cadera. No puntúa, pero se nota.</p><div class="fila">${s.futura ? '' : `<button class="btn s m" data-act="movil" data-w="${w}">${s.movil >= 2 ? 'Volver a cero' : 'Sumar una'}</button>`}<button class="btn s m" data-act="rutina" data-w="${w}" data-k="V">Ver rutina</button></div></article></div>`}
  <div class="g3 lect"><section class="pz"><h2>Por qué</h2><p>${g[2]}</p></section><section class="pz"><h2>Cómo repartirla</h2>${reparto.length ? `<ul class="li">${reparto.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}<p class="${reparto.length ? 'avi az' : ''}" style="margin-top:10px">${g[3]}</p></section><section class="pz"><h2>Compra y estrena</h2>${cp.length || at.length ? `<ul class="li">${[...at, ...cp].map(c => filaCompra(c, w)).join('')}</ul>${pasa ? '<p class="dim">Lo que no marcaste ha pasado a la semana actual.</p>' : '<p class="dim">Lo que no marques pasa solo a la semana siguiente.</p>'}` : '<p>Esta semana no hay nada que comprar.</p>'}<p style="margin-top:12px"><a href="#mochila">Ver toda la mochila</a></p></section></div>`;
}
