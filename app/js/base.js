'use strict';
/* ---------- utilidades y datos guardados ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n, d = 1) => Number(n).toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const DIA = 864e5;
const fd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const mas = (s, n) => { const d = fd(s); d.setDate(d.getDate() + n); return iso(d); };
const dif = (a, b) => Math.round((fd(b) - fd(a)) / DIA);
const hoy = () => iso(new Date());
const fl = (s, o = { weekday: 'long', day: 'numeric', month: 'long' }) => fd(s).toLocaleDateString('es-ES', o);
const fc = s => fl(s, { day: 'numeric', month: 'short' });
const lunes = s => { const d = fd(s); return mas(s, -((d.getDay() + 6) % 7)); };
const hm = m => { m = Math.round(m); return m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 + ' min' : ''}` : `${m} min`; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const CLAVE = 'camino27', CLAVE_PUB = 'camino27-publico'; /* lo del dueño y lo que trastea un visitante no se mezclan */
let YO = false; try { YO = localStorage.getItem('camino27-yo') === '1'; } catch { }

const SEMILLA = {
  v: 1,
  cfg: { salida: '2027-09-20', altura: 170, edad: null, meta: 75, modo: 'casa', trote: false, d5: false },
  walks: [], peso: [],
  ses: {}, hab: {}, menu: {}, veto: [], libre: {}, compra: {}, eq: {}, eqx: [],
  plan: { base: 'equi', mio: null, desc: {}, cama: 'hostal', ideal: 27, max: 37, fijos: ['D286.6'], nota: '' },
  aus: [], res: {}, vis: {},
  diario: [], gastos: [], pos: null
};
const carga = () => {
  try { const j = JSON.parse(localStorage.getItem(YO ? CLAVE : CLAVE_PUB)); if (j && j.v) return { ...structuredClone(SEMILLA), ...j, cfg: { ...SEMILLA.cfg, ...j.cfg }, plan: { ...SEMILLA.plan, ...j.plan } }; } catch (e) { console.warn('Datos no legibles', e); }
  return structuredClone(SEMILLA);
};
let E = carga();
const guarda = () => { try { localStorage.setItem(YO ? CLAVE : CLAVE_PUB, JSON.stringify(E)); if (YO) nube.sube(); return true; } catch (e) { aviso('No se ha podido guardar: el navegador no tiene espacio.'); return false; } };
function aviso(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(() => e.classList.remove('on'), 3200); }
function dialogo(t, html) {
  const d = $('#dlg'); d.innerHTML = `<div class="d-c"><h2>${t}</h2><button class="cer" data-act="cerrar" aria-label="Cerrar">×</button></div><div class="d-b">${html}</div>`;
  if (!d.open) d.showModal(); d.scrollTop = 0;
}
const cierra = () => { const d = $('#dlg'); if (d.open) d.close(); };
function descarga(nombre, txt, tipo) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: tipo })); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }

/* fotos: van aparte (IndexedDB) porque no caben en localStorage */
const fotos = {
  db: null,
  abre() { return this.db ||= new Promise((ok, no) => { const r = indexedDB.open('camino27', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); },
  async op(m, f) { const d = await this.abre(); return new Promise((ok, no) => { const t = d.transaction('f', m), r = f(t.objectStore('f')); t.oncomplete = () => ok(r.result); t.onerror = () => no(t.error); }); },
local: { pon: (id, u) => fotos.op('readwrite', s => s.put(u, id)), da: id => fotos.op('readonly', s => s.get(id)), quita: id => fotos.op('readwrite', s => s.delete(id)) },
  /* La foto queda en el dispositivo y se sube en segundo plano. */
  async pon(id, u) { if (!u) throw Error('Foto demasiado grande'); await this.local.pon(id, u); nube.foto.pon(id, u).catch(e => { console.error('Foto:', e); aviso('Una foto no se ha podido subir. Sigue en este dispositivo.'); }); },
  async da(id) { const u = await this.local.da(id).catch(() => null); if (u) return u; const v = await nube.foto.da(id); if (v) this.local.pon(id, v).catch(() => { }); return v; },
  async quita(id) { await this.local.quita(id).catch(() => { }); nube.foto.quita(id)?.catch(() => { }); },
  async lee(file) {
    const b = await createImageBitmap(file), k = Math.min(1, 1280 / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return [.8, .65, .5, .35].map(q => c.toDataURL('image/jpeg', q)).find(u => u.length < 940000);
  }
};

/* ---------- entrenamiento ---------- */
const NSEM = () => Math.min(PLAN.semanas.length, Math.max(1, Math.ceil(dif(PLAN.inicio, E.cfg.salida) / 7)));
const semDe = f => Math.floor(dif(PLAN.inicio, f) / 7) + 1;
const faseDe = w => PLAN.fases.find(x => w >= x.de && w <= x.a) || PLAN.fases.at(-1);
const ausencia = f => E.aus.find(a => f >= a.f && f <= a.g);
/* La semana según el plan, con los cambios de cada uno y adaptada a los viajes.
   Lo que un viaje se lleva por delante sale con .aus y no cuenta para el cumplimiento. */
function sesiones(w) {
  const s = PLAN.semanas[w - 1]; if (!s) return [];
  const [largo0, mar, dt, dv, kg] = s, ini = mas(PLAN.inicio, (w - 1) * 7), des = (PLAN.semanas[w - 2]?.[0] ?? 0) > largo0;
  const mamut = w === PLAN.mamutSem, ens = w === PLAN.ensayo, fin = w >= NSEM(), r = [], margen = !PLAN.sinMargen.includes(w) && !fin;
  /* Si la semana anterior se perdió casi entera, no se vuelve de golpe. */
  let perd = 0; for (let i = 1; i <= 7; i++) if (ausencia(mas(ini, -i))?.t === 'nada') perd++;
  const vuelta = perd >= 5 && !mamut && !ens, largo = vuelta ? Math.round(largo0 * .8) : largo0;
  const ser = w <= 2 || des || w >= 31 ? 2 : 3;
  const p = (d, id, o) => { const st = E.ses[`${w}-${id}`] || {}; r.push({ id: `${w}-${id}`, w, f: mas(ini, st.d ?? d), base: d, ...o, st }); };
  p(0, 'A', { t: 'fuerza', x: 'A', n: 'Fuerza A: piernas, pecho y espalda', d: fin || mamut ? 'Muy suave: 2 series, sin llegar a cansarte.' : `${ser} series por ejercicio, unos 40 min. Deja una o dos repeticiones en la recámara.`, ser: fin || mamut ? 2 : ser });
  p(1, 'M', { t: 'andar', n: `Andar ${mar} km`, km: mar, kg: 0, mg: margen ? mar + 3 : 0, d: E.cfg.trote && w >= 10 && !des ? 'Calienta 10 min y alterna 1 min trotando y 2 andando, 8 veces. El resto, andando.' : 'Ritmo alegre, puedes hablar pero no cantar.' });
  p(2, 'P', { t: 'padel', n: 'Pádel, 1 hora', d: 'Calienta 8 minutos, con pasos laterales suaves. Cuenta como entrenamiento intenso.' });
  if (!mamut && !fin && !ens) p(3, 'B', { t: 'fuerza', x: 'B', n: 'Fuerza B: cadena posterior y bajadas', d: `${ser} series por ejercicio, unos 40 min.`, ser });
  if (ens) p(4, 'E', { t: 'andar', n: 'Ensayo general, día 1: 20 km', km: 20, kg, d: 'Mochila completa. Si el viernes trabajas, muévelo a domingo y lunes.' });
  else p(4, 'V', { t: 'movil', n: 'Descanso y movilidad', d: '15 minutos de pies, gemelos y cadera.' });
  p(5, 'L', { t: mamut ? 'mamut' : 'andar', n: mamut ? 'Marcha del Mamut: 30 km' : `${ens ? 'Ensayo, día 2' : 'Tirada larga'}: ${largo} km`, km: largo, kg, largo: 1, mg: margen && !vuelta ? largo + 2 : 0, d: mamut ? 'Madrid. Sal más lento de lo que te pida el cuerpo y come algo cada hora.' : (vuelta ? 'Más corta de lo previsto, porque vuelves de unos días parado. ' : '') + (kg ? `Con ${kg} kg en la mochila. Agua y algo de comer cada hora.` : 'Sin mochila. Agua y algo de comer a mitad.') });
  if (dt === 'b') p(6, 'D', { t: 'bici', n: `Bici suave, ${dv} min`, min: dv, d: 'Soltar piernas. Marchas cortas.' });
  else if (dt === 'p') p(6, 'D', { t: 'andar', n: `${ens ? 'Ensayo, día 3' : 'Andar'}: ${dv} km`, km: dv, kg, d: ens ? 'El día que de verdad enseña algo. Apunta qué te sobra en la mochila.' : 'Con las piernas cansadas del sábado. Ritmo tranquilo.' });
  else p(6, 'D', { t: 'movil', n: 'Descanso total', d: 'Paseo corto si te apetece.' });
  for (const s of r) { const a = ausencia(s.f); if (a && !s.st.ok) adapta(s, a, r, ini); }
  for (const s of r) if (s.st.c && !s.aus && !s.st.ok) corta(s);
  return r.filter(x => x.f < E.cfg.salida).sort((a, b) => a.f < b.f ? -1 : a.f > b.f ? 1 : a.base - b.base);
}
function adapta(s, a, r, ini) {
  const fuera = () => { s.aus = a.n || 'Viaje'; s.mg = 0; };
  if (s.t === 'mamut') return;
  if (a.t === 'suave') {
    if (s.t === 'andar') { const k = Math.min(s.km, 12); Object.assign(s, { km: k, kg: 0, mg: 0, n: `Paseo de ${k} km`, viaje: a.n, d: 'Temprano y sin mochila. En la playa, por la arena dura y con zapatillas: descalzo se carga mucho el gemelo.' }); }
    else if (s.t === 'fuerza') Object.assign(s, { t: 'movil', x: null, n: 'Movilidad y plancha', viaje: a.n, d: '10 minutos en la habitación, sin material.' });
    else if (s.t !== 'movil') fuera();
    return;
  }
  /* Sin entrenar: la tirada larga intenta salvarse en un día libre de la misma semana. */
  if (s.largo && s.st.d == null) for (const d of [6, 4]) {
    const f = mas(ini, d); if (ausencia(f) || f >= E.cfg.salida) continue;
    const o = r.find(x => x.base === d && x.st.d == null); if (o?.st.ok || o?.km && !s.km) continue;
    if (o) { o.aus = a.n || 'Viaje'; o.mg = 0; }
    if (d === 4 && s.km > 14) { s.km = 14; s.n = 'Tirada antes del viaje: 14 km'; }
    s.f = f; s.mg = 0; s.viaje = a.n; s.d = (d === 6 ? 'Pasa al domingo por el viaje. ' : 'Pasa al viernes por el viaje. ') + s.d; return;
  }
  fuera();
}
function corta(s) {
  if (s.km) { s.km = Math.max(3, Math.round(s.km / 2)); s.n = `${s.largo ? 'Tirada' : 'Andar'}, versión corta: ${s.km} km`; }
  else if (s.t === 'fuerza') { s.ser = 2; s.breve = 1; s.n = `Fuerza ${s.x}, versión de 15 minutos`; s.d = 'Los tres primeros ejercicios, 2 series y fuera.'; }
  s.mg = 0;
}
const kmPlan = w => sesiones(w).reduce((a, s) => a + (s.aus ? 0 : s.km || 0), 0);
const kmReal = w => { const a = mas(PLAN.inicio, (w - 1) * 7), b = mas(a, 6); return E.walks.filter(x => x.t === 'andar' && x.f >= a && x.f <= b).reduce((s, x) => s + x.km, 0); };
const kmTot = () => E.walks.filter(x => x.t === 'andar').reduce((s, x) => s + x.km, 0);
const pesoAhora = () => [...E.peso].sort((a, b) => a.f < b.f ? 1 : -1)[0] || { f: hoy(), kg: 85, prov: 1, vacio: 1 };

/* ---------- comida ---------- */
COMIDA.media = COMIDA.snack;
const SLOTS = { desayuno: 'Desayuno', media: 'Media mañana', comida: 'Comida', snack: 'Merienda o postre', cena: 'Cena' };
const DEF = { media: ['s3', 's2', 's3', 's5', 's2', 's3', 's5'], desayuno: ['d7', 'd8', 'd7', 'd9', 'd7', 'd4', 'd3'], comida: ['c2', 'c1', 'c11', 'c3', 'c8', 'c7', 'c12'], cena: ['n3', 'n2', 'n6', 'n5', 'n4', 'n1', 'n8'], snack: ['s2', 's1', 's5', 's3', 's4', 's6', 's1'] };
const plato = id => Object.values({ d: COMIDA.desayuno, c: COMIDA.comida, n: COMIDA.cena, s: COMIDA.snack }).flat().find(p => p[0] === id);
function eleg(f, slot) {
  const g = E.menu[f + slot]; if (g && plato(g)) return plato(g);
  const l = COMIDA[slot].filter(p => !E.veto.includes(p[0])), i = (fd(f).getDay() + 6) % 7, p = plato(DEF[slot][i]);
  return l.includes(p) ? p : l[i % l.length] || p;
}
function kcalObj() {
  const kg = pesoAhora().kg, e = E.cfg.edad, base = x => 10 * kg + 6.25 * E.cfg.altura - 5 * x + 5, f = x => Math.max(1700, Math.round((base(x) * 1.5 - 500) / 50) * 50);
  return e ? [f(e), f(e)] : [f(55), f(30)];
}
const racha = () => { let n = 0, d = hoy(); const ok = f => ['dulce', 'picar', 'basura'].every(k => E.hab[f]?.[k]) || (E.libre[lunes(f)] === f); if (!ok(d)) d = mas(d, -1); while (ok(d)) { n++; d = mas(d, -1); } return n; };
