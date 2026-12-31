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
  cfg: { salida: '2027-09-20', altura: 170, edad: null, meta: 75, modo: 'casa', trote: false, d5: false, fmeta: '2027-06-15', dpeso: 5 },
  walks: [], peso: [],
  ses: {}, hab: {}, menu: {}, veto: [], libre: {}, compra: {}, eq: {}, eqx: [],
  plan: { base: 'equi', mio: null, desc: {}, cama: 'hostal', ideal: 27, max: 37, fijos: [], nota: '', ver: 1 },
  aus: [], res: {}, vis: {},
  diario: [], gastos: [], pos: null
};
/* Diciembre de 2026: la base pasa a ser la propuesta de 28 días. Lo que hubiera diseñado antes se guarda como versión anterior. */
const migra = e => { const p = e.plan; if (p.ver !== 2) { if (p.mio) p.prev = p.mio; Object.assign(p, { mio: null, base: 'equi', fijos: [], desc: {}, ver: 2 }); } return e; };
const carga = () => {
  try { const j = JSON.parse(localStorage.getItem(YO ? CLAVE : CLAVE_PUB)); if (j && j.v) return migra({ ...structuredClone(SEMILLA), ...j, cfg: { ...SEMILLA.cfg, ...j.cfg }, plan: { ...SEMILLA.plan, ...j.plan } }); } catch (e) { console.warn('Datos no legibles', e); }
  return migra(structuredClone(SEMILLA));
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
const iniSem = w => mas(PLAN.inicio, (w - 1) * 7); /* siempre lunes */
const kmReal = w => { const a = iniSem(w), b = mas(a, 6); return E.walks.filter(x => x.t !== 'bici' && x.f >= a && x.f <= b).reduce((s, x) => s + x.km, 0); };
const kmTot = () => E.walks.filter(x => x.t !== 'bici').reduce((s, x) => s + x.km, 0);
const pesoAhora = () => [...E.peso].sort((a, b) => a.f < b.f ? 1 : -1)[0] || { f: hoy(), kg: 85, prov: 1, vacio: 1 };
