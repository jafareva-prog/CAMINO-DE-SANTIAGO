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
const CLAVE = 'camino27';

const SEMILLA = {
  v: 1,
  cfg: { salida: '2027-09-20', altura: 170, edad: null, meta: 75, modo: 'casa', trote: false },
  walks: [], peso: [],
  ses: {}, hab: {}, menu: {}, veto: [], libre: {}, compra: {}, eq: {}, eqx: [],
  plan: { base: 'equi', mio: null, desc: {} },
  diario: [], gastos: [], pos: null
};
let E = (() => {
  try { const j = JSON.parse(localStorage.getItem(CLAVE)); if (j && j.v) return { ...structuredClone(SEMILLA), ...j, cfg: { ...SEMILLA.cfg, ...j.cfg } }; } catch (e) { console.warn('Datos no legibles', e); }
  return structuredClone(SEMILLA);
})();
const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(E)); nube.sube(); return true; } catch (e) { aviso('No se ha podido guardar: el navegador no tiene espacio.'); return false; } };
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
function sesiones(w) {
  const s = PLAN.semanas[w - 1]; if (!s) return [];
  const [largo, mar, dt, dv, kg] = s, ini = mas(PLAN.inicio, (w - 1) * 7), des = (PLAN.semanas[w - 2]?.[0] ?? 0) > largo;
  const mamut = w === 8, ens = w === 34, fin = w >= NSEM(), r = [];
  const ser = w <= 2 || des || w >= 31 ? 2 : 3;
  const p = (d, id, o) => { const st = E.ses[`${w}-${id}`] || {}; r.push({ id: `${w}-${id}`, w, f: mas(ini, st.d ?? d), base: d, ...o, st }); };
  p(0, 'A', { t: 'fuerza', x: 'A', n: 'Fuerza A: piernas, pecho y espalda', d: fin || mamut ? 'Muy suave: 2 series, sin llegar a cansarte.' : `${ser} series por ejercicio, unos 40 min. Deja una o dos repeticiones en la recámara.`, ser: fin || mamut ? 2 : ser });
  p(1, 'M', { t: 'andar', n: `Andar ${mar} km`, km: mar, kg: 0, d: E.cfg.trote && w >= 10 && !des ? 'Calienta 10 min y alterna 1 min trotando y 2 andando, 8 veces. El resto, andando.' : 'Ritmo alegre, puedes hablar pero no cantar.' });
  p(2, 'P', { t: 'padel', n: 'Pádel, 1 hora', d: 'Calienta 8 minutos, con pasos laterales suaves. Cuenta como entrenamiento intenso.' });
  if (!mamut && !fin && !ens) p(3, 'B', { t: 'fuerza', x: 'B', n: 'Fuerza B: cadena posterior y bajadas', d: `${ser} series por ejercicio, unos 40 min.`, ser });
  if (ens) p(4, 'E', { t: 'andar', n: 'Ensayo general, día 1: 18 km', km: 18, kg, d: 'Mochila completa. Si el viernes trabajas, muévelo a domingo y lunes.' });
  else p(4, 'V', { t: 'movil', n: 'Descanso y movilidad', d: '15 minutos de pies, gemelos y cadera.' });
  p(5, 'L', { t: mamut ? 'mamut' : 'andar', n: mamut ? 'Marcha del Mamut: 30 km' : `${ens ? 'Ensayo, día 2' : 'Tirada larga'}: ${largo} km`, km: largo, kg, largo: 1, d: mamut ? 'Madrid. Sal más lento de lo que te pida el cuerpo y come algo cada hora.' : kg ? `Con ${kg} kg en la mochila. Agua y algo de comer cada hora.` : 'Sin mochila. Agua y algo de comer a mitad.' });
  if (dt === 'b') p(6, 'D', { t: 'bici', n: `Bici suave, ${dv} min`, min: dv, d: 'Soltar piernas. Marchas cortas.' });
  else if (dt === 'p') p(6, 'D', { t: 'andar', n: `${ens ? 'Ensayo, día 3' : 'Andar'}: ${dv} km`, km: dv, kg, d: ens ? 'El día que de verdad enseña algo. Apunta qué te sobra en la mochila.' : 'Con las piernas cansadas del sábado. Ritmo tranquilo.' });
  else p(6, 'D', { t: 'movil', n: 'Descanso total', d: 'Paseo corto si te apetece.' });
  return r.filter(x => x.f < E.cfg.salida).sort((a, b) => a.f < b.f ? -1 : a.f > b.f ? 1 : a.base - b.base);
}
const kmPlan = w => sesiones(w).reduce((a, s) => a + (s.km || 0), 0);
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
