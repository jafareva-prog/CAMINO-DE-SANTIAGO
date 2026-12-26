'use strict';
/* ---------- sincronización con Firestore ----------
   E (memoria) <-> documento caminos/principal. Cada salida, peso, día… es un campo suelto,
   así dos dispositivos pueden apuntar cosas distintas sin pisarse. La posición GPS no se sube. */
const nube = (() => {
  const LISTAS = { walks: 'id', peso: 'f', diario: 'id', gastos: 'id', eqx: 'id', aus: 'id' };
  const MAPAS = ['cfg', 'ses', 'hab', 'menu', 'libre', 'compra', 'eq', 'plan', 'res', 'vis'];
  const SEP = '\u0001', reID = /^[\w-]{1,60}$/, reF = /^\d{4}-\d{2}-\d{2}$/;
  const js = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v);
  let ref = null, sombra = null, estado = 'local', enviando = '';
  try { sombra = JSON.parse(localStorage.getItem('camino27-nube')); } catch { }

  /* E -> { "sección\u0001clave": texto JSON } */
  function plano(e) {
    const o = {};
    for (const [s, k] of Object.entries(LISTAS)) for (const x of e[s] || []) if (x?.[k]) o[s + SEP + x[k]] = js(x);
    for (const s of MAPAS) for (const [k, v] of Object.entries(e[s] || {})) if (v !== undefined && k) o[s + SEP + k] = js(v);
    for (const k of e.veto || []) o['veto' + SEP + k] = '1';
    return o;
  }
  const deDoc = d => { const o = {}; for (const s of [...Object.keys(LISTAS), ...MAPAS, 'veto']) if (d?.[s] && typeof d[s] === 'object') for (const [k, v] of Object.entries(d[s])) o[s + SEP + k] = js(v); return o; };
  /* Lo que llega de fuera se comprueba: la base está abierta y no nos fiamos. */
  const num = (x, a, b) => Math.min(b, Math.max(a, Number(x) || 0)), txt = (x, n) => String(x ?? '').slice(0, n), fec = x => reF.test(x) && !isNaN(fd(x));
  function deplano(o) {
    const e = structuredClone(SEMILLA);
    for (const [c, j] of Object.entries(o)) {
      const [s, k] = c.split(SEP); let v; try { v = JSON.parse(j); } catch { continue; }
      if (v == null && s !== 'cfg' && s !== 'plan') continue;
      if (LISTAS[s]) {
        if (typeof v !== 'object' || s !== 'eqx' && !fec(v.f) || LISTAS[s] === 'id' && !reID.test(v.id)) continue;
        if (s === 'walks') e.walks.push({ id: v.id, f: v.f, km: num(v.km, 0, 200), min: num(v.min, 0, 6000), des: num(v.des, 0, 9000), kg: num(v.kg, 0, 40), t: ['correr', 'bici'].includes(v.t) ? v.t : 'andar', ...(num(v.rit, 0, 3600) ? { rit: num(v.rit, 0, 3600) } : {}) });
        if (s === 'aus' && fec(v.g) && v.g >= v.f && dif(v.f, v.g) < 120) e.aus.push({ id: v.id, f: v.f, g: v.g, n: txt(v.n, 60), t: v.t === 'suave' ? 'suave' : 'nada' });
        if (s === 'peso' && num(v.kg, 0, 300) > 30) e.peso.push({ f: v.f, kg: num(v.kg, 30, 300), prov: v.prov ? 1 : 0 });
        if (s === 'diario') e.diario.push({ id: v.id, f: v.f, lugar: txt(v.lugar, 80), km: num(v.km, 0, 200), t: txt(v.t, 120), x: txt(v.x, 20000), fotos: (Array.isArray(v.fotos) ? v.fotos : []).filter(i => reID.test(i)).slice(0, 60) });
        if (s === 'gastos') e.gastos.push({ id: v.id, f: v.f, n: txt(v.n, 60), e: num(v.e, 0, 99999) });
        if (s === 'eqx') e.eqx.push({ id: v.id, n: txt(v.n, 90), g: num(v.g, 0, 9000), e: num(v.e, 0, 3000), m: /^\d{4}-(0[1-9]|1[0-2])$/.test(v.m) ? v.m : '2027-08' });
      } else if (s === 'veto') { if (plato(k)) e.veto.push(k); }
      else if (s === 'cfg') { if (k === 'salida' ? fec(v) : k === 'modo' ? ['casa', 'gym'].includes(v) : k === 'trote' ? typeof v === 'boolean' : k === 'edad' ? v === null || v > 10 && v < 100 : ['altura', 'meta'].includes(k) && v > 40 && v < 250) e.cfg[k] = v; }
      else if (s === 'plan') { if (k === 'base' && (PLANES[v] || v === 'mio') || k === 'desc' && v && typeof v === 'object' || k === 'mio' && VAR[v?.v] && Array.isArray(v.p) || k === 'cama' && ['hostal', 'mixto', 'albergue'].includes(v)) e.plan[k] = v; else if (k === 'ideal') e.plan.ideal = num(v, 18, 32); else if (k === 'max') e.plan.max = num(v, 24, 40); else if (k === 'nota') e.plan.nota = txt(v, 4000); else if (k === 'fijos' && Array.isArray(v)) e.plan.fijos = v.filter(x => typeof x === 'string' && x.length < 12).slice(0, 60); }
      else if (s === 'menu' || s === 'libre') { if (typeof v === 'string') e[s][k] = v; }
      else if (s === 'eq' || s === 'vis') e[s][k] = v ? 1 : 0;
      else if (s === 'res') { if (v && typeof v === 'object') e.res[k] = { n: txt(v.n, 80), e: num(v.e, 0, 500), ok: v.ok ? 1 : 0 }; }
      else if (typeof v === 'object' && !Array.isArray(v)) e[s][k] = v;
    }
    if (e.plan.base === 'mio' && !e.plan.mio) e.plan.base = 'equi';
    for (const k in e.plan.desc) e.plan.desc[k] = num(e.plan.desc[k], 0, 9);
    for (const s of ['walks', 'diario', 'gastos']) e[s].sort((a, b) => a.f < b.f ? -1 : a.f > b.f ? 1 : a.id < b.id ? -1 : 1);
    return e;
  }
  const cambios = (a, b) => { const r = {}; for (const k in a) if (a[k] !== b[k]) r[k] = a[k]; for (const k in b) if (!(k in a)) r[k] = null; return r; };
  function pon(e) { if (e === estado) return; estado = e; const b = $('#nube'); if (b) { b.dataset.e = e; b.title = b.ariaLabel = { local: 'Conectando con la nube', ok: 'Guardado en la nube', espera: 'Pendiente de subir: se enviará cuando haya conexión', error: 'No se puede guardar en la nube' }[e]; } }
  async function envia(c) {
    const ks = Object.keys(c); if (!ks.length) return; const firma = js(c); if (firma === enviando) return; enviando = firma; pon('espera');
    const F = firebase.firestore, a = [];
    for (const k of ks) { const [s, id] = k.split(SEP); a.push(new F.FieldPath(s, id), c[k] === null ? F.FieldValue.delete() : JSON.parse(c[k])); }
    try { await ref.update(...a); } catch (e) {
      if (e.code === 'not-found') try { await ref.set({ v: 1 }, { merge: true }); await ref.update(...a); return; } catch (x) { e = x; }
      console.error('Nube:', e.code || e); pon('error'); aviso('No se ha podido guardar en la nube. En este dispositivo sí está guardado.');
    } finally { if (enviando === firma) enviando = ''; }
  }
  const sube = () => { if (ref && sombra) envia(cambios(plano(E), sombra)); };
  function llega(s) {
    if (!s.exists && s.metadata.fromCache) return;
    const R = deDoc(s.data()), mio = plano(E), loc = sombra ? cambios(mio, sombra) : {}, base = plano(SEMILLA), firme = !s.metadata.hasPendingWrites && !s.metadata.fromCache;
    /* Primer contacto de este dispositivo: solo cuenta como mío lo que difiere de una app vacía. */
    if (!sombra) for (const k in mio) if (mio[k] !== base[k]) loc[k] = mio[k];
    const N = { ...R }; for (const k in loc) if (loc[k] === null) delete N[k]; else N[k] = loc[k];
    if (firme || !sombra) { sombra = R; try { localStorage.setItem('camino27-nube', JSON.stringify(R)); } catch { } }
    const antes = js(mio), pos = E.pos; E = deplano(N); E.pos = pos;
    try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch { }
    if (js(plano(E)) !== antes && !$('#dlg').open) pinta(true); else if (js(plano(E)) !== antes) $('#dlg').addEventListener('close', () => pinta(true), { once: true });
    pon(s.metadata.hasPendingWrites ? 'espera' : firme ? 'ok' : navigator.onLine ? estado : 'espera');
    const pend = {}; for (const k in loc) if ((loc[k] ?? undefined) !== R[k]) pend[k] = loc[k]; if (Object.keys(pend).length) envia(pend);
  }
  /* Si el servidor corta la escucha, se reintenta cada 10 segundos. */
  const escucha = () => ref.onSnapshot({ includeMetadataChanges: true }, llega, e => { console.warn('Nube:', e.code); pon('error'); setTimeout(escucha, 10000); });
  async function arranca() {
    if (!window.firebase || !window.NUBE) return pon('error');
    try {
      firebase.initializeApp(NUBE); const db = firebase.firestore(); db.settings({ ignoreUndefinedProperties: true, merge: true });
      await db.enablePersistence({ synchronizeTabs: true }).catch(e => console.warn('Sin copia local de la nube:', e.code));
      ref = db.doc('caminos/principal'); escucha();
    } catch (e) { console.error(e); pon('error'); }
  }
  addEventListener('offline', () => pon('espera'));
  return { arranca, sube, deplano, plano, get estado() { return estado; },
    foto: { pon: (id, u) => ref ? ref.collection('fotos').doc(id).set({ u }) : Promise.reject(), da: async id => { if (!ref) return null; const d = await ref.collection('fotos').doc(id).get(); const u = d.data()?.u; return typeof u === 'string' && u.startsWith('data:image/jpeg;base64,') ? u : null; }, quita: id => ref?.collection('fotos').doc(id).delete() } };
})();
