'use strict';
/* ---------- navegación y acciones ---------- */
const MENU = [['hoy', 'Hoy', 'M4 11l8-7 8 7v9h-5v-6H9v6H4z'], ['entrenar', 'Entrenar', 'M3 12h3M18 12h3M6 7v10M18 7v10M9 5v14M15 5v14M9 12h6'], ['comer', 'Comer', 'M7 3v7a2 2 0 0 1-4 0V3M5 12v9M17 3c-3 2-3 8 0 10v8M17 3v18'], ['ruta', 'Ruta', 'M6 20c8 0 2-8 8-8 5 0 5-6 0-6H9M9 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'], ['guia', 'Guía', 'M4 21h16M6 21V10M18 21V10M10 21v-7a2 2 0 0 1 4 0v7M3 10h18L12 3z'], ['mochila', 'Mochila', 'M6 21V10a6 6 0 0 1 12 0v11zM9 5V3h6v2M9 14h6v4H9z'], ['camino', 'Diario', 'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9 9h6M9 13h6']];
let actual = '';
function pinta(mantener) {
  document.body.toggleAttribute('data-yo', YO);
  const pide = location.hash.slice(1), k = V[pide] && pide !== 'inicio' ? pide : 'hoy', y = scrollY, cambia = k !== actual; actual = k;
  $('#nav').innerHTML = MENU.filter(m => YO || !PRIV[m[0]]).map(([i, n, d]) => `<a href="#${i}" ${i === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${i === 'hoy' && !YO ? 'Inicio' : n}</a>`).join('');
  vista0 = null; if (mapa) { if (mantener && !cambia && k === 'ruta' && UI.rut !== 'etapas') vista0 = [mapa.getCenter(), mapa.getZoom()]; mapa.stop(); mapa.remove(); mapa = null; }
  $('#vista').innerHTML = (YO ? V[k]() : PRIV[k] ? cerrada(k) : k === 'hoy' ? V.inicio() : V[k]()) + '<footer>Datos de la ruta: Federación Española de Asociaciones de Amigos del Camino (CC BY 4.0), Vieiragrino, Turismo de la Comunidad de Madrid, OpenStreetMap e Instituto Geográfico Nacional. Foto de portada: <a href="https://commons.wikimedia.org/w/index.php?curid=4731007" target="_blank" rel="noopener">MartinD</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.es" target="_blank" rel="noopener">CC BY-SA 3.0</a>, recortada. El plan de entrenamiento y las comidas son orientativos y no sustituyen a un médico ni a un nutricionista.</footer>';
  document.title = `${!YO && k === 'hoy' ? 'Inicio' : MENU.find(m => m[0] === k)[1]} · De Torrijos a Santiago`;
  if (k === 'ruta') montaMapa();
  $$('[data-foto]').forEach(async i => { const u = await fotos.da(i.dataset.foto).catch(() => null); if (u) i.src = u; });
  scrollTo(0, cambia && !mantener ? 0 : y);
}
const salva = msg => { if (guarda() && msg) aviso(msg); pinta(true); };
addEventListener('hashchange', () => { cierra(); sinTip(); pinta(); });
let _w = innerWidth; addEventListener('resize', () => { if ((innerWidth < 700) !== (_w < 700) || (innerWidth <= 820) !== (_w <= 820)) pinta(true); _w = innerWidth; });

const campo = (l, n, t, v, x = '') => `<label class="c">${l}<input name="${n}" type="${t}" value="${h(v ?? '')}" ${x}></label>`;
const formSalida = (o = {}) => dialogo(o.eid ? 'Corregir salida' : o.sid ? 'Apuntar entrenamiento' : 'Apuntar una salida', `<form class="form" data-form="andar" data-sid="${o.sid || ''}" data-eid="${o.eid || ''}"><label class="c">Qué hiciste<select name="t">${[['andar', 'Andar'], ['correr', 'Correr'], ['bici', 'Bici']].map(([k, n]) => `<option value="${k}" ${o.t === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>${campo('Fecha', 'f', 'date', o.f || hoy(), 'required')}${campo('Kilómetros', 'km', 'number', o.km, 'step="0.01" min="0.1" max="150" required inputmode="decimal"')}${campo('Ritmo (min/km)', 'rit', 'text', o.rit ? ritTx(o.rit) : '', 'placeholder="10:45" pattern="[0-9]{1,2}([:.,][0-5]?[0-9])?" maxlength="5" autocomplete="off"')}${campo('Horas', 'hh', 'number', o.min ? Math.floor(o.min / 60) : '', 'min="0" max="30" inputmode="numeric"')}${campo('Minutos', 'mm', 'number', o.min ? Math.round(o.min % 60) : '', 'min="0" max="59" inputmode="numeric"')}${campo('Desnivel (m)', 'des', 'number', o.des || '', 'min="0" max="5000" inputmode="numeric"')}${campo('Mochila (kg)', 'kg', 'number', o.kg || '', 'step="0.5" min="0" max="25" inputmode="decimal"')}<div class="todo fila"><button class="btn">Guardar</button>${o.eid ? `<button type="button" class="btn s x" data-act="borra-sal" data-id="${o.eid}">Borrar</button>` : ''}</div></form><p class="dim">Copia de Strava los kilómetros, el ritmo y el tiempo. Con dos de los tres basta: el que falte lo calculo yo.</p>`);
const formPeso = () => dialogo('Apuntar peso', `<form class="form" data-form="peso">${campo('Fecha', 'f', 'date', hoy(), 'required')}${campo('Peso (kg)', 'kg', 'number', '', 'step="0.1" min="40" max="200" required inputmode="decimal"')}<div class="todo"><button class="btn">Guardar</button></div></form><p class="dim">Si ya había un peso ese día, se sustituye. El provisional de 90 kg desaparece al confirmar.</p>`);
const formDiario = async id => {
  const x = E.diario.find(d => d.id === id) || {}, et = etapas().find(s => s.f <= hoy() && mas(s.f, 1 + s.des) > hoy());
  dialogo(id ? 'Editar entrada' : 'Nueva entrada', `<form class="form" data-form="diario" data-id="${id || ''}">${campo('Fecha', 'f', 'date', x.f || hoy(), 'required')}${campo('Lugar', 'lugar', 'text', x.lugar ?? et?.b.n ?? '', 'maxlength="80"')}${campo('Km del día', 'km', 'number', x.km ?? et?.km ?? '', 'step="0.1" min="0" max="100" inputmode="decimal"')}<div class="todo">${campo('Título', 't', 'text', x.t, 'maxlength="120"')}</div><label class="c todo">Cómo ha ido<textarea name="x" rows="7">${h(x.x)}</textarea></label><label class="c todo">Fotos<input type="file" name="fotos" accept="image/*" multiple></label>${x.fotos?.length ? `<p class="todo dim">Tiene ${x.fotos.length} ${x.fotos.length === 1 ? 'foto' : 'fotos'}. Las nuevas se añaden.</p>` : ''}<div class="todo fila"><button class="btn">Guardar</button>${id ? `<button type="button" class="btn s x" data-act="diario-borra" data-id="${id}">Borrar entrada</button>` : ''}</div></form>`);
};
function ajustes() {
  const c = E.cfg;
  dialogo('Ajustes', `<form class="form" data-form="cfg">${campo('Día de salida', 'salida', 'date', c.salida, 'required min="2027-03-01" max="2027-12-31"')}${campo('Edad', 'edad', 'number', c.edad, 'min="16" max="95" inputmode="numeric"')}${campo('Altura (cm)', 'altura', 'number', c.altura, 'min="130" max="220" required inputmode="numeric"')}${campo('Peso meta (kg)', 'meta', 'number', c.meta, 'step="0.5" min="55" max="120" required inputmode="decimal"')}<div class="todo"><button class="btn">Guardar</button></div></form>
  <hr style="border:0;border-top:1px solid var(--linea);width:100%"><h3>Copia de seguridad</h3><p>Todo se guarda solo, en la nube y en este dispositivo. El punto de color de arriba lo indica: verde, guardado; amarillo, pendiente de conexión; rojo, algo falla. Aun así, descarga una copia de vez en cuando.</p><p>Tu posición GPS no se sube: se queda en el móvil.</p><div class="fila"><button class="btn s" data-act="exporta">Descargar copia</button><label class="btn s">Recuperar copia<input type="file" accept="application/json,.json" data-ch="importa" hidden></label></div><hr style="border:0;border-top:1px solid var(--linea);width:100%"><h3>Tu cuenta</h3><p>Has entrado${nube.correo ? ` como <b>${h(nube.correo)}</b>` : ''}. Solo esta cuenta ve el entrenamiento, la comida, el diario y las fechas.</p><div class="fila"><button class="btn s x" data-act="salir">Cerrar sesión en este dispositivo</button></div>`);
}

const ACC = {
  ...ACC_RUTA, ...ACC_PRO, ...ACC_GUIA,
  etapa: d => { UI.et = UI.et === +d.v ? null : +d.v; pinta(true); },
  cerrar: cierra, ajustes, entrar: () => nube.entrar(), salir: () => nube.salir(),
  sem: d => { UI.sem = +d.v; pinta(true); },
  'ver-ses': d => rutina(d.id),
  hecho: d => { const s = sesiones(+d.id.split('-')[0]).find(x => x.id === d.id); if (s?.km) return formSalida({ sid: d.id, km: s.km, kg: s.kg, f: s.f > hoy() ? hoy() : s.f }); E.ses[d.id] = { ...E.ses[d.id], ok: 1, no: 0 }; cierra(); salva('Hecho. Uno menos.'); },
  des: d => { const s = E.ses[d.id] || {}; if (s.w) { E.walks = E.walks.filter(x => x.id !== s.w); } delete s.ok; delete s.w; E.ses[d.id] = s; salva('Desmarcado'); },
  mueve: d => { E.ses[d.id] = { ...E.ses[d.id], d: +d.v }; cierra(); salva('Movida'); },
  salta: d => { const s = E.ses[d.id] || {}; E.ses[d.id] = { ...s, no: s.no ? 0 : 1 }; cierra(); salva(s.no ? 'Recuperada' : 'Sin problema. No la recuperes doblando al día siguiente.'); },
  modo: d => { E.cfg.modo = d.v; salva(); },
  andar: () => formSalida(), peso: formPeso, todas: () => { UI.todas = !UI.todas; pinta(true); },
  'borra-sal': d => { if (!confirm('¿Borrar esta salida?')) return; E.walks = E.walks.filter(x => x.id !== d.id); for (const s of Object.values(E.ses)) if (s.w === d.id) { delete s.ok; delete s.w; } salva('Borrada'); },
  'borra-peso': d => { if (E.peso.length < 2) return aviso('Tiene que quedar al menos un peso.'); if (!confirm('¿Borrar este peso?')) return; E.peso = E.peso.filter(x => x.f !== d.f); salva('Borrado'); },
  ics: () => {
    const z = s => s.replace(/([,;\\])/g, '\\$1'), out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mi Camino//ES', 'X-WR-CALNAME:Entrenamiento Camino'], st = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
    for (let w = 1; w <= NSEM(); w++) sesiones(w).filter(s => !s.st.no && !s.aus && s.t !== 'movil').forEach(s => out.push('BEGIN:VEVENT', `UID:${s.id}@camino27`, `DTSTAMP:${st}`, `DTSTART;VALUE=DATE:${s.f.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${mas(s.f, 1).replace(/-/g, '')}`, `SUMMARY:${z(s.n)}`, `DESCRIPTION:${z(s.d)}`, 'END:VEVENT'));
    descarga('entrenamiento-camino.ics', out.concat('END:VCALENDAR').join('\r\n'), 'text/calendar'); aviso('Abre el archivo en el móvil para añadirlo al calendario.');
  },
  com: d => { UI.com = d.v; pinta(true); }, dia: d => { UI.dia = d.v; pinta(true); },
  otro: d => { const l = COMIDA[d.k].filter(p => !E.veto.includes(p[0])), a = eleg(d.f, d.k), i = l.findIndex(p => p[0] === a[0]); E.menu[d.f + d.k] = l[(i + 1) % l.length][0]; salva(); },
  veto: d => { const sl = Object.keys(SLOTS).find(k => COMIDA[k].some(p => p[0] === d.id)); if (COMIDA[sl].filter(p => !E.veto.includes(p[0])).length < 3) return aviso('Quedarían muy pocas opciones. Dime qué te gusta y añadimos platos.'); E.veto.push(d.id); for (const k in E.menu) if (E.menu[k] === d.id) delete E.menu[k]; salva('Fuera del menú.'); },
  'veto-0': () => { E.veto = []; salva('Platos recuperados'); },
  libre: d => { const l = lunes(d.v); if (E.libre[l] === d.v) delete E.libre[l]; else E.libre[l] = d.v; salva(); },
  'copia-compra': async () => { const t = $$('.itc').map(x => '- ' + x.textContent.trim()).join('\n'); try { await navigator.clipboard.writeText(t); aviso('Lista copiada'); } catch { dialogo('Lista de la compra', `<textarea rows="16" style="width:100%">${h(t)}</textarea>`); } },
  plan: d => { historial.push(JSON.stringify(E.plan)); E.plan.base = d.v; UI.et = null; salva(); },
  salida: d => { E.cfg.salida = d.v; UI.sem = null; salva('Todo el calendario se ha movido.'); },
  rut: d => { UI.rut = d.v; pinta(true); }, capa: d => ponCapa(d.v), encaja: () => pintaMapa(true),
  pueblo: d => fichaPueblo(d.id),
  noche: d => { const v = variante(), ids = noches().map(p => p.id), t = ids.includes(d.id) ? ids.filter(x => x !== d.id) : [...ids, d.id]; if (d.id === ruta(v).pueblos[0].id) return aviso('Torrijos es la salida.'); hazMia(t, v); cierra(); salva('Guardado en “Mi versión”'); },
  descanso: d => { E.plan.desc[d.id] = +d.n; salva(); },
  centra: d => { const p = ruta(variante()).pueblos.find(x => x.id === d.id); cierra(); if (actual !== 'ruta') { location.hash = 'ruta'; setTimeout(() => mapa?.setView(p.c, 14), 250); return; } mapa.setView(p.c, 14); $('#mapa').scrollIntoView({ block: 'center' }); },
  gpx: () => { const v = variante(), r = ruta(v), n = noches(); descarga(`torrijos-santiago-${v}.gpx`, `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Mi Camino" xmlns="http://www.topografix.com/GPX/1/1">\n${r.pueblos.map(p => `<wpt lat="${p.c[0]}" lon="${p.c[1]}"><name>${h(p.n)}${n.includes(p) ? ' (noche)' : ''}</name></wpt>`).join('\n')}\n${VAR[v].map(k => `<trk><name>${TRAMO[k].n}</name><trkseg>${RUTA[k].line.map(c => `<trkpt lat="${c[0]}" lon="${c[1]}"/>`).join('')}</trkseg></trk>`).join('\n')}\n</gpx>`, 'application/gpx+xml'); },
  'eq-nuevo': () => dialogo('Añadir a la lista', `<form class="form" data-form="eq"><div class="todo">${campo('Qué es', 'n', 'text', '', 'required maxlength="90"')}</div>${campo('Peso (g)', 'g', 'number', 0, 'min="0" max="9000"')}${campo('Precio (€)', 'e', 'number', 0, 'min="0" max="3000"')}${campo('Mes', 'm', 'month', hoy().slice(0, 7), 'required pattern="[0-9]{4}-[0-9]{2}"')}<div class="todo"><button class="btn">Añadir</button></div></form>`),
  'eq-borra': d => { E.eqx = E.eqx.filter(x => x.id !== d.id); salva('Borrado'); }, eqf: d => { UI.eqf = d.v; pinta(true); },
  gps: () => { const o = $('#donde'); if (!navigator.geolocation) { o.textContent = 'Este navegador no permite localizarte.'; return; } o.textContent = 'Buscando señal…'; navigator.geolocation.getCurrentPosition(p => { E.pos = { la: p.coords.latitude, lo: p.coords.longitude, t: Date.now() }; guarda(); o.innerHTML = posTxt(); }, e => { o.textContent = e.code === 1 ? 'No has dado permiso para usar la ubicación. Actívalo en el navegador y prueba otra vez.' : 'No hay señal GPS. Sal a cielo abierto y prueba otra vez.'; }, { enableHighAccuracy: true, timeout: 20000 }); },
  diario: d => formDiario(d.id),
  'diario-borra': async d => { if (!confirm('¿Borrar esta entrada y sus fotos?')) return; const x = E.diario.find(y => y.id === d.id); for (const i of x?.fotos || []) await fotos.quita(i).catch(() => { }); E.diario = E.diario.filter(y => y.id !== d.id); cierra(); salva('Borrada'); },
  comparte: async d => { const x = E.diario.find(y => y.id === d.id), t = `${x.t || fl(x.f)}${x.lugar ? ' (' + x.lugar + ')' : ''}\n\n${x.x}`; try { if (navigator.share) await navigator.share({ title: x.t, text: t }); else { await navigator.clipboard.writeText(t); aviso('Texto copiado'); } } catch (e) { if (e.name !== 'AbortError') aviso('No se ha podido compartir.'); } },
  gasto: () => dialogo('Añadir gasto', `<form class="form" data-form="gasto">${campo('En qué', 'n', 'text', '', 'required maxlength="60"')}${campo('Euros', 'e', 'number', '', 'step="0.01" min="0.01" required inputmode="decimal"')}${campo('Fecha', 'f', 'date', hoy(), 'required')}<div class="todo"><button class="btn">Guardar</button></div></form>`),
  'gasto-borra': d => { E.gastos = E.gastos.filter(x => x.id !== d.id); salva(); },
  familia: async () => {
    if (!E.diario.length) return aviso('Escribe antes alguna entrada en el diario.');
    const ds = [...E.diario].sort((a, b) => a.f < b.f ? -1 : 1), km = ds.reduce((a, x) => a + (x.km || 0), 0), r = ruta(variante()); let c = '';
    for (const x of ds) { const fs = (await Promise.all((x.fotos || []).map(i => fotos.da(i).catch(() => null)))).filter(Boolean); c += `<article><small>${fl(x.f)}${x.lugar ? ' · ' + h(x.lugar) : ''}${x.km ? ' · ' + nf(x.km) + ' km' : ''}</small><h2>${h(x.t || 'Un día más')}</h2><p>${h(x.x)}</p>${fs.map(u => `<img src="${u}" alt="">`).join('')}</article>`; }
    descarga('mi-camino.html', `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>De Torrijos a Santiago</title><style>body{margin:0;font:18px/1.65 'Segoe UI',system-ui,sans-serif;color:#1f2a30;background:#fff}header{border-bottom:1px solid #d9dddb;padding:44px 20px 20px}main,header>div{max-width:760px;margin:auto}main{padding:24px 20px 60px}h1{font:400 40px/1.15 Marcellus,Optima,Palatino,'Palatino Linotype',serif;margin:0}h2{font:400 27px/1.25 Marcellus,Optima,Palatino,'Palatino Linotype',serif;margin:2px 0 6px}article{border-top:1px solid #d9dddb;padding-top:24px;margin:0 0 34px}article:first-child{border:0;padding-top:0}article p{white-space:pre-wrap;margin:0 0 12px}img{width:100%;border-radius:6px;margin-bottom:10px;display:block}small{color:#56636a}svg{width:100%;height:auto}</style><header><div><h1>De Torrijos a Santiago</h1><p>${nf(km)} km en el diario, de los ${nf(r.km, 0)} que hay hasta Santiago.</p>${perfil({ limpio: 1, h: 230 })}</div></header><main>${c}</main></html>`, 'text/html'); aviso('Página creada. Envíala como archivo.');
  },
  exporta: async () => { const f = {}; for (const x of E.diario) for (const i of x.fotos || []) f[i] = await fotos.da(i).catch(() => null); descarga(`mi-camino-${hoy()}.json`, JSON.stringify({ app: 'camino27', datos: E, fotos: f }), 'application/json'); aviso('Copia descargada'); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && ACC[b.dataset.act]) { if (b.tagName !== 'A') e.preventDefault(); sinTip(); ACC[b.dataset.act](b.dataset); } else if (e.target === $('#dlg')) cierra(); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-act]')) { e.preventDefault(); ACC[e.target.dataset.act](e.target.dataset); } });
document.addEventListener('pointermove', e => { const s = e.target.closest?.('[data-perfil]'), t = e.target.closest?.('[data-tip]'); if (s) perfilHover(s, e); else if (t) tip(e, t.dataset.tip); else sinTip(); });
document.addEventListener('toggle', e => { const d = e.target; if (!d.matches?.('details[data-et]')) return; if (d.open) { UI.et = +d.dataset.et; $$('details[data-et]').forEach(x => { if (x !== d) x.open = false; }); const x = etapas()[UI.et - 1]; if (mapa && x && innerWidth > 1020) mapa.fitBounds(L.latLngBounds([x.a.c, ...x.pasa.map(p => p.c)]), { padding: [40, 40], animate: false }); } }, true);
document.addEventListener('change', async e => {
  const i = e.target, k = i.dataset.ch; if (!k) return;
  if (k === 'hab') { (E.hab[i.dataset.f] ||= {})[i.dataset.k] = i.checked ? 1 : 0; salva(); }
  if (k === 'compra') { (E.compra[i.dataset.f] ||= {})[i.dataset.k] = i.checked ? 1 : 0; guarda(); }
  if (k === 'eq') { E.eq[i.dataset.k] = i.checked ? 1 : 0; salva(); }
  if (k === 'plan') { E.plan[i.dataset.k] = +i.value; if (E.plan.max < E.plan.ideal + 2) E.plan.max = E.plan.ideal + 2; salva(); }
  if (k === 'nota') { E.plan.nota = i.value; guarda(); aviso('Nota guardada'); }
  if (k === 'd5') { E.cfg.d5 = i.checked; salva(i.checked ? 'Rutina ajustada a los discos nuevos.' : ''); }
  if (k === 'trote') { E.cfg.trote = i.checked; salva(); }
  if (k === 'importa' && i.files[0]) {
    try {
      const j = JSON.parse(await i.files[0].text()); if (j.app !== 'camino27' || !Array.isArray(j.datos?.walks) || !Array.isArray(j.datos?.peso) || !j.datos.peso.length) throw 0;
      if (!confirm('Esto sustituye lo que hay ahora, aquí y en la nube. ¿Seguimos?')) return;
      for (const [a, u] of Object.entries(j.fotos || {})) if (typeof u === 'string' && u.startsWith('data:image/')) await fotos.pon(a, u);
      E = nube.deplano(nube.plano({ ...structuredClone(SEMILLA), ...j.datos, cfg: { ...SEMILLA.cfg, ...j.datos.cfg } })); cierra(); salva('Copia recuperada');
    } catch { aviso('Ese archivo no es una copia de esta app.'); }
  }
});
document.addEventListener('input', e => { const i = e.target; if (i.matches('.ran')) i.closest('label').querySelector('span').textContent = i.value + ' km'; const f = i.closest('form[data-form=andar]'); if (f) { const q = x => +String(f.elements[x].value).replace(',', '.') || 0, m = q('hh') * 60 + q('mm'); f.elements.rit.placeholder = q('km') && m ? ritTx(m * 60 / q('km')) : '10:45'; } });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f)), n = x => +String(x).replace(',', '.') || 0, k = f.dataset.form;
  if (k === 'andar') {
    const [a, b = 0] = String(d.rit || '').split(/[:.,]/), rs = d.rit ? +a * 60 + +String(b).padEnd(d.rit.includes(':') ? 1 : 2, '0') : 0; let km = n(d.km), min = n(d.hh) * 60 + n(d.mm); if (!min && rs) min = Math.round(km * rs / 60);
    const x = { id: f.dataset.eid || uid(), f: d.f, km, min, des: n(d.des), kg: n(d.kg), t: d.t, ...(rs ? { rit: rs } : {}) }, antes = Math.max(0, ...E.walks.filter(y => y.t === 'andar' && y.id !== x.id).map(y => y.km)); E.walks = E.walks.filter(y => y.id !== x.id); E.walks.push(x);
    /* Si se apunta suelta pero ese día tocaba andar, cuenta como la sesión del día. */
    const sid = f.dataset.sid || (!f.dataset.eid && d.t === 'andar' && sesiones(semDe(d.f)).find(s => s.f === d.f && s.km && !s.aus && !s.st.ok)?.id); if (sid) E.ses[sid] = { ...E.ses[sid], ok: 1, no: 0, w: x.id };
    cierra(); salva(f.dataset.eid ? 'Corregido' : d.t === 'andar' && km > antes && antes ? `${nf(km, 2)} km: tu salida más larga hasta ahora.` : `Apuntado: ${nf(km, 2)} km más cerca.`);
  }
  if (k === 'aus') { if (d.g < d.f) return aviso('El último día no puede ser anterior al primero.'); if (dif(d.f, d.g) > 60) return aviso('Como mucho, 60 días seguidos.'); const id = f.dataset.id || uid(); E.aus = E.aus.filter(x => x.id !== id); E.aus.push({ id, f: d.f, g: d.g, n: d.n.trim(), t: d.t }); cierra(); UI.ent = 'viajes'; if (actual !== 'entrenar') location.hash = 'entrenar'; salva('Plan adaptado'); }
  if (k === 'reserva') { E.res[f.dataset.id] = { n: d.n.trim(), e: n(d.e), ok: +d.ok }; cierra(); salva('Guardado'); }
  if (k === 'peso') { E.peso = E.peso.filter(x => x.f !== d.f && !x.prov); E.peso.push({ f: d.f, kg: n(d.kg) }); cierra(); salva('Peso guardado'); }
  if (k === 'cfg') { Object.assign(E.cfg, { salida: d.salida, edad: n(d.edad) || null, altura: n(d.altura), meta: n(d.meta) }); UI.sem = null; cierra(); salva('Ajustes guardados'); }
  if (k === 'eq') { if (!/^\d{4}-\d{2}$/.test(d.m)) return aviso('Escribe el mes así: 2027-05'); E.eqx.push({ id: uid(), n: d.n, g: n(d.g), e: n(d.e), m: d.m }); cierra(); salva('Añadido'); }
  if (k === 'gasto') { E.gastos.push({ id: uid(), n: d.n, e: n(d.e), f: d.f }); cierra(); salva('Gasto guardado'); }
  if (k === 'diario') {
    const b = f.querySelector('.btn'); b.disabled = true; let x = E.diario.find(y => y.id === f.dataset.id); if (!x) E.diario.push(x = { id: uid(), fotos: [] });
    Object.assign(x, { f: d.f, fotos: x.fotos || [], lugar: d.lugar, km: n(d.km), t: d.t, x: d.x }); let mal = 0;
    for (const a of f.elements.fotos.files) try { const i = uid(); await fotos.pon(i, await fotos.lee(a)); x.fotos.push(i); } catch { mal++; }
    cierra(); salva(mal ? `Guardado, pero ${mal} ${mal === 1 ? 'foto no se ha podido leer' : 'fotos no se han podido leer'}.` : 'Guardado en el diario');
  }
});
pinta();
nube.arranca();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
