'use strict';
/* ---------- guía histórica, arquitectónica y religiosa ---------- */
const LEGN = [['A', 'Tierras de Toledo'], ['C', 'Gredos por Cadalso'], ['B', 'Gredos por San Martín'], ['D', 'De Ávila a Zamora'], ['P', 'La Vía de la Plata'], ['F', 'El Camino Francés'], ['S', 'El Camino Sanabrés']];
/* Cada ficha sabe en qué tramo está y en qué etapa de tu plan cae. */
const guiaLeg = g => { for (const [k] of LEGN) if (RUTA[k].towns.some(t => t.n === g.p)) { if (k === 'P' && !VAR[variante()].includes('P') && RUTA.S.towns.some(t => t.n === g.p)) return 'S'; return k; } };
function guiaEtapaDe(n, es) { const p = ruta(variante()).pueblos.find(x => x.n === n); if (!p) return null; if (!p.i) return es[0]; return es.find(e => p.km > e.a.km && p.km <= e.b.km) || null; }
const enlGuia = g => `<button class="enl" data-act="guia-ve" data-id="${g.id}">${h(g.t)}</button>`;
function guiaPueblo(n) { const L = GUIA.filter(g => g.p === n); return L.length ? `<p><b>Qué mirar:</b> ${L.map(enlGuia).join(', ')}.</p>` : ''; }
function guiaEtapa(e) {
  const r = ruta(variante()), ns = new Set(r.pueblos.filter(p => p.km <= e.b.km && (p.km > e.a.km || (e.i === 1 && !p.i))).map(p => p.n)), L = GUIA.filter(g => ns.has(g.p));
  return L.length ? `<p><b>Qué mirar:</b> ${L.map(g => `${enlGuia(g)} <span class="dim">(${h(g.p.replace(/ \(.*/, ''))}${g.dv ? ', con desvío' : ''})</span>`).join(', ')}.</p>` : '';
}
function fichaGuia(g, es) {
  const f = g.f && GUIA_FOTOS[g.f], e = guiaEtapaDe(g.p, es), v = E.vis[g.id];
  return `<article class="gu ${f ? '' : 'sf'}" id="g-${g.id}">${f ? `<figure><img src="img/guia/${g.f}.jpg" alt="${h(g.t)}, ${h(g.p)}" loading="lazy" width="${f.w}" height="${f.h}"${f.pos ? ` style="object-position:${f.pos}"` : ''}><figcaption><a href="${h(f.d)}" target="_blank" rel="noopener">Foto: ${h(f.a)}, ${h(f.l)}</a></figcaption></figure>` : ''}<div class="cu">
  <div class="dim">${h(g.p.replace(/ \(.*/, ''))}${e ? ` · etapa ${e.i}${YO ? `, ${fc(e.f)}` : ''}` : ''}</div><h3>${h(g.t)}</h3><div class="fic">${[g.ep, g.est, g.au].filter(Boolean).map(h).join(' · ')}</div>
  <p>${g.tx}</p>${g.ojo || g.fe || g.dv ? `<dl>${g.ojo ? `<div><dt>Fíjate en</dt><dd>${g.ojo}</dd></div>` : ''}${g.fe ? `<div><dt>Fe y leyenda</dt><dd>${g.fe}</dd></div>` : ''}${g.dv ? `<div><dt>Desvío</dt><dd>${g.dv}.</dd></div>` : ''}</dl>` : ''}
  <div class="fila"><button class="btn ${v ? 'o' : 's'}" data-act="guia-visto" data-id="${g.id}" aria-pressed="${!!v}">${v ? '✓ Visto' : 'Marcar como visto'}</button><a class="btn s" href="https://es.wikipedia.org/wiki/${encodeURIComponent(g.w.replace(/ /g, '_'))}" target="_blank" rel="noopener">Leer más</a></div></div></article>`;
}
V.guia = () => {
  const es = etapas(), legs = VAR[variante()], sel = UI.gui, pasa = g => sel === 'todo' || g.h.includes(sel), en = new Set(ruta(variante()).pueblos.map(p => p.n));
  const mia = GUIA.filter(g => en.has(g.p)), otra = GUIA.filter(g => !en.has(g.p)), vistos = mia.filter(g => E.vis[g.id]).length;
  const T = [...LEGN.filter(([k]) => legs.includes(k)), ['otra', 'Otras rutas']], hoyE = es.find(e => e.f >= hoy()), tr = T.some(([k]) => k === UI.guiT) ? UI.guiT : YO && hoy() > E.cfg.salida && hoyE ? hoyE.b.id[0] : 'A', ve = k => sel !== 'todo' || k === tr;
  const orden = g => ruta(variante()).pueblos.find(p => p.n === g.p)?.km ?? 0;
  const bloque = (t, L) => L.length ? `<h2 class="gt">${t}</h2>${L.map(g => fichaGuia(g, es)).join('')}` : '';
  return cabecera('Guía del Camino', 'Historia, arquitectura y fe, en el orden en que te lo vas a encontrar. Cambia sola si cambias la ruta.') + `<div class="ancho sec">
  <div class="hilos" role="group" aria-label="Filtrar la guía">${Object.entries(GUIA_HILOS).map(([k, n]) => `<button data-act="gui" data-v="${k}" aria-pressed="${k === sel}">${n}</button>`).join('')}</div>
  ${GUIA_HTXT[sel] ? `<p class="entra">${GUIA_HTXT[sel]}</p>` : ''}
  <p class="dim">${mia.length} paradas en tu ruta, ${vistos} ${vistos === 1 ? 'vista' : 'vistas'}. Los horarios cambian: confirma la víspera, sobre todo en iglesias de pueblo.</p>
  ${window.caches ? '<p><button class="btn s m" data-act="guia-baja">Guardar las fotos para verlas sin cobertura</button></p>' : ''}
  ${sel === 'todo' ? `<div class="seg tramos" role="group" aria-label="Tramo">${T.map(([k, t]) => `<button data-act="gui-t" data-v="${k}" aria-pressed="${k === tr}">${t}</button>`).join('')}</div>` : ''}
  ${sel === 'todo' && tr === 'A' ? `<section class="pz"><h2>Antes de salir</h2><div class="ens" style="margin-top:16px">${GUIA_ENS.map(([t, x]) => `<div><h3>${t}</h3><p>${x}</p></div>`).join('')}</div></section>` : ''}
  ${LEGN.filter(([k]) => legs.includes(k) && ve(k)).map(([k, t]) => bloque(t, mia.filter(g => guiaLeg(g) === k && pasa(g)).sort((a, b) => orden(a) - orden(b)))).join('')}
  ${ve('otra') ? bloque('Si cambias de ruta', otra.filter(pasa)) : ''}
  <p class="dim" style="margin-top:28px">Textos propios, contrastados con los artículos de Wikipedia que se enlazan en cada ficha. Las fotos son de sus autores, con la licencia indicada en cada una.</p></div>`;
};
window.ACC_GUIA = {
  gui: d => { UI.gui = d.v; pinta(true); }, 'gui-t': d => { UI.guiT = d.v; pinta(true); },
  'guia-baja': async () => { aviso('Guardando las fotos…'); try { const c = await caches.open('camino-fotos'); await c.addAll(Object.keys(GUIA_FOTOS).map(k => `img/guia/${k}.jpg`)); aviso('Listo: la guía completa funciona sin cobertura'); } catch { aviso('No se han podido guardar todas. Prueba con wifi.'); } },
  'guia-visto': d => { E.vis[d.id] ? delete E.vis[d.id] : E.vis[d.id] = 1; salva(E.vis[d.id] ? 'Apuntado como visto' : 'Quitado'); },
  'guia-ve': d => { const g = GUIA.find(x => x.id === d.id), k = guiaLeg(g); UI.gui = 'todo'; UI.guiT = VAR[variante()].includes(k) ? k : 'otra'; cierra(); if (location.hash === '#guia') pinta(true); else location.hash = 'guia'; const t0 = Date.now(), va = () => { const x = document.getElementById('g-' + d.id); if (x) x.scrollIntoView({ block: 'start' }); if (Date.now() - t0 < 900) setTimeout(va, 150); }; setTimeout(va, 60); },
};
