/* =====================================================================
   12 · PROBADOR
   Vestir la muñeca o tu foto: tocar para poner, arrastrar para acomodar,
   girar para ver la espalda. Lo que armas se guarda solo como borrador.
   ===================================================================== */
{
  const KK = window.KK; const { esc, $, $$ } = KK;
  const VACIO = { id: '', nombre: '', piezas: [] };
  const st = { o: KK.local.leer('borrador', VACIO), sel: -1, cat: 'tops', atras: [], giro: 0, deseos: true };
  if (!Array.isArray(st.o?.piezas)) st.o = KK.copia(VACIO);
  const guardarBorrador = () => KK.local.poner('borrador', st.o);
  const recordar = () => { st.atras.push(JSON.stringify(st.o)); if (st.atras.length > 40) st.atras.shift(); };
  const cambiar = (fn) => { recordar(); fn(); guardarBorrador(); refrescar(); };
  const vivas = () => { st.o.piezas = st.o.piezas.filter((x) => { const p = KK.prenda(x.prenda); return p && !p.vaciado; }); };

  KK.abrirProbador = ({ piezas, outfit, sumar } = {}) => {
    recordar(); st.sel = -1; st.giro = 0;
    if (outfit) st.o = KK.copia(outfit); else if (piezas) st.o = { ...KK.copia(VACIO), piezas: KK.copia(piezas) };
    if (sumar) { const p = KK.prenda(sumar); st.o.piezas = KK.ponerPieza(st.o.piezas, p); st.cat = p.categoria; }
    guardarBorrador(); KK.ir('probador');
  };

  KK.lookActual = () => KK.copia(st.o.piezas);

  const espejo = () => `<div class="cara delante">${KK.base('frente', st.o.piezas)}${KK.piezasHTML(st.o.piezas, 'frente', true)}</div><div class="cara detras">${KK.base('espalda', st.o.piezas)}${KK.piezasHTML(st.o.piezas, 'espalda')}</div>`;
  const perchero = () => {
    const l = KK.prendas().filter((p) => p.categoria === st.cat && (p.estado === 'closet' || (st.deseos && p.estado === 'deseo'))); const en = new Set(st.o.piezas.map((x) => x.prenda));
    return l.length ? l.map((p) => `<button type="button" class="percha" data-accion="poner" data-id="${esc(p.id)}" aria-pressed="${en.has(p.id)}" aria-label="${esc(p.nombre)}"><img alt="" loading="lazy" data-ref="${esc(p.fotos.frente)}">${p.estado === 'deseo' ? '<i class="sello">Por comprar</i>' : ''}</button>`).join('') : `<p>No tienes ${KK.CATEGORIAS[st.cat].n.toLowerCase()} todavía.</p>${KK.boton('Agregar', 'agregar-prenda', { icono: 'mas' })}`;
  };
  const herramientas = () => {
    const x = st.o.piezas[st.sel], p = x && KK.prenda(x.prenda);
    if (!p) return '<p class="pista">Toca una prenda puesta para moverla, cambiarle el tamaño o quitarla.</p>';
    return `<strong>${esc(p.nombre)}</strong><label>Tamaño<input type="range" data-aj="w" min="20" max="400" value="${Math.round(x.w)}"></label><label>Inclinación<input type="range" data-aj="giro" min="-45" max="45" value="${x.giro || 0}"></label><div class="acciones">${KK.boton('Al frente', 'capa', { data: { d: 1 } })}${KK.boton('Atrás', 'capa', { data: { d: -1 } })}${KK.boton('Voltear', 'voltear')}${KK.boton('Restablecer', 'restablecer')}${KK.boton('Recordar ajuste', 'recordar-ajuste')}${KK.boton('Quitar', 'quitar-pieza', { icono: 'papelera' })}</div>`;
  };
  const refrescar = () => { if (KK.vista !== 'probador') return; vivas(); $('#espejo').innerHTML = espejo(); $('#herramientas').innerHTML = herramientas(); $$('.percha').forEach((b) => b.setAttribute('aria-pressed', st.o.piezas.some((x) => x.prenda === b.dataset.id))); marcar(); };
  const marcar = () => { $$('#espejo .delante .pieza').forEach((i) => i.classList.toggle('elegida', +i.dataset.i === st.sel)); const e = $('#espejo'); if (e) { e.style.transform = `rotateY(${st.giro}deg)`; const de = Math.cos(st.giro * Math.PI / 180) < 0; $('.delante', e).style.visibility = de ? 'hidden' : 'visible'; $('.detras', e).style.visibility = de ? 'visible' : 'hidden'; } };

  KK.vistas.probador = {
    titulo: 'Probador',
    pintar() {
      vivas(); const a = KK.ajustes();
      const modelos = [{ id: 'muneca', nombre: 'Muñeca' }, ...a.modelos];
      return `<div class="probador">${KK.ventana({ titulo: st.o.nombre || 'Look sin guardar', icono: 'probador', clase: 'vestidor', cuerpo: `<div class="escenario"><div class="espejo3d"><div class="figura" id="espejo">${espejo()}</div></div></div><label class="giro">${KK.icono('girar', 20)}<input type="range" id="giro" min="0" max="360" value="${st.giro}" aria-label="Girar la figura"></label><div class="acciones centro">${KK.boton('Dar la vuelta', 'vuelta')}${KK.boton('Azar', 'azar', { icono: 'dado' })}${KK.boton('Deshacer', 'deshacer-look')}${KK.boton('Vaciar', 'vaciar-look')}</div><div class="acciones centro">${KK.boton('Guardar', 'guardar-outfit', { icono: 'guardar', clase: 'principal' })}<label class="modelo">Sobre <select data-modelo>${modelos.map((m) => `<option value="${esc(m.id)}" ${a.modelo === m.id ? 'selected' : ''}>${esc(m.nombre)}</option>`).join('')}</select></label>${KK.boton('Simular', 'simular', { icono: 'camara' })}</div>` })}
      <div class="lado">${KK.ventana({ titulo: 'Perchero', icono: 'closet', cuerpo: `<div class="pestanas" role="tablist">${Object.entries(KK.CATEGORIAS).map(([k, c]) => `<button type="button" role="tab" data-accion="cat-prob" data-c="${k}" aria-selected="${st.cat === k}">${c.n}</button>`).join('')}</div><div class="perchero" id="perchero">${perchero()}</div><label class="casilla"><input type="checkbox" id="deseos" ${st.deseos ? 'checked' : ''}> Incluir lo que quiero comprar</label>` })}${KK.ventana({ titulo: 'Ajustar prenda', icono: 'ajustes', cuerpo: `<div id="herramientas">${herramientas()}</div>` })}</div></div>`;
    },
    despues() {
      marcar(); const e = $('#espejo'); let m = null;
      e.addEventListener('pointerdown', (ev) => {
        if (st.giro % 360 !== 0) return; const t = ev.target.closest('.delante .pieza');
        if (!t) { st.sel = -1; $('#herramientas').innerHTML = herramientas(); return marcar(); }
        ev.preventDefault(); st.sel = +t.dataset.i; const x = st.o.piezas[st.sel]; const b = e.getBoundingClientRect(); m = { id: ev.pointerId, px: ev.clientX, py: ev.clientY, x: x.x, y: x.y, k: 400 / b.width, t, antes: JSON.stringify(st.o), movio: false }; try { e.setPointerCapture(ev.pointerId); } catch { /* sin captura también funciona */ } $('#herramientas').innerHTML = herramientas(); marcar();
      });
      e.addEventListener('pointermove', (ev) => { if (!m || ev.pointerId !== m.id) return; const dx = (ev.clientX - m.px) * m.k, dy = (ev.clientY - m.py) * m.k; if (!m.movio && Math.hypot(dx, dy) < 5) return; m.movio = true; const x = st.o.piezas[st.sel]; x.x = KK.limitar(m.x + dx, -x.w * .7, 400 - x.w * .3); x.y = KK.limitar(m.y + dy, -60, 860); m.t.style.cssText = KK.estiloPieza(x); });
      const fin = () => { if (m?.movio) { st.atras.push(m.antes); guardarBorrador(); refrescar(); } m = null; };
      e.addEventListener('pointerup', fin); e.addEventListener('pointercancel', fin);
      e.addEventListener('keydown', (ev) => { const t = ev.target.closest('.pieza'); if (!t) return; const i = +t.dataset.i, v = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[ev.key]; if (v) { ev.preventDefault(); st.sel = i; cambiar(() => { st.o.piezas[i].x += v[0]; st.o.piezas[i].y += v[1]; }); $(`#espejo .delante [data-i="${i}"]`)?.focus(); } if (ev.key === 'Enter') { st.sel = i; refrescar(); } });
    },
  };

  let antesAj = null;
  document.addEventListener('input', (e) => {
    const t = e.target; if (t.id === 'giro') { st.giro = +t.value; marcar(); }
    if (t.dataset.aj && st.o.piezas[st.sel]) { antesAj ||= JSON.stringify(st.o); const x = st.o.piezas[st.sel], k = t.dataset.aj; const im = $(`#espejo .delante [data-i="${st.sel}"]`); if (k === 'w') { const r = im && im.offsetWidth ? im.offsetHeight / im.offsetWidth : 1, n = +t.value; x.x += (x.w - n) / 2; x.y += (x.w - n) * r / 2; x.w = n; } else x[k] = +t.value; if (im) im.style.cssText = KK.estiloPieza(x); }
  });
  document.addEventListener('change', async (e) => {
    const t = e.target; if (t.dataset.aj && antesAj) { st.atras.push(antesAj); antesAj = null; guardarBorrador(); refrescar(); }
    if (t.id === 'deseos') { st.deseos = t.checked; $('#perchero').innerHTML = perchero(); }
    if ('modelo' in t.dataset) await KK.ajustar({ modelo: t.value }).catch(KK.reportar);
  });

  Object.assign(KK.acciones, {
    'cat-prob': (el) => { st.cat = el.dataset.c; $$('.probador [role=tab]').forEach((b) => b.setAttribute('aria-selected', b === el)); $('#perchero').innerHTML = perchero(); },
    poner: (el) => { const p = KK.prenda(el.dataset.id); st.giro = 0; $('#giro').value = 0; cambiar(() => { const i = st.o.piezas.findIndex((x) => x.prenda === p.id); if (i >= 0) { st.o.piezas.splice(i, 1); st.sel = -1; } else { st.o.piezas = KK.ponerPieza(st.o.piezas, p); st.sel = st.o.piezas.length - 1; } }); },
    'quitar-pieza': () => cambiar(() => { st.o.piezas.splice(st.sel, 1); st.sel = -1; }),
    capa: (el) => cambiar(() => { const x = st.o.piezas[st.sel]; const otras = st.o.piezas.filter((q) => q !== x).map((q) => q.z); const s = +el.dataset.d > 0 ? otras.filter((z) => z >= x.z).sort((a, b) => a - b)[0] : otras.filter((z) => z <= x.z).sort((a, b) => b - a)[0]; if (s !== undefined) x.z = Math.max(1, s + +el.dataset.d); }),
    voltear: () => cambiar(() => { const x = st.o.piezas[st.sel]; x.espejo = !x.espejo; }),
    restablecer: () => cambiar(() => { st.o.piezas[st.sel] = KK.pieza(KK.prenda(st.o.piezas[st.sel].prenda)); }),
    'recordar-ajuste': async () => { const x = st.o.piezas[st.sel], p = KK.prenda(x.prenda); await KK.almacen.guardar('prendas', { ...p, caja: { x: x.x, y: x.y, w: x.w, r: KK.cajaDe(p).r } }); KK.aviso('La próxima vez caerá justo ahí'); },
    'deshacer-look': () => { const a = st.atras.pop(); if (!a) return KK.aviso('No hay nada más que deshacer'); st.o = JSON.parse(a); st.sel = -1; guardarBorrador(); KK.repintar(); },
    'vaciar-look': () => { recordar(); st.o = KK.copia(VACIO); st.sel = -1; guardarBorrador(); KK.repintar(); },
    azar: () => { const [l] = KK.recomendar({ semilla: Math.random(), cuantos: 1 }); if (!l) return KK.aviso('Faltan prendas para combinar', 'error'); cambiar(() => { st.o.piezas = l.piezas; st.sel = -1; }); },
    vuelta: async () => {
      if (matchMedia('(prefers-reduced-motion:reduce)').matches) { st.giro = st.giro ? 0 : 180; $('#giro').value = st.giro; return marcar(); }
      KK.sonar('girar'); const t0 = performance.now(), dur = 3200;
      const paso = (t) => { if (KK.vista !== 'probador' || !$('#espejo')) return; const k = Math.min(1, (t - t0) / dur); st.giro = k === 1 ? 0 : 360 * (k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2); $('#giro').value = st.giro; marcar(); if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso);
    },
    'guardar-outfit': () => {
      if (!st.o.piezas.length) return KK.aviso('Ponle al menos una prenda', 'error'); const o = st.o;
      const d = KK.dialogo({ titulo: 'Guardar outfit', icono: 'guardar', ancho: 520, cuerpo: `${KK.campo('on', 'Nombre', o.nombre, 'maxlength="60" placeholder="Domingo de vinilos"')}<p class="sub">Para</p>${KK.fichas('oc', KK.OCASIONES, [o.ocasion].filter(Boolean), true)}<p class="sub">Clima</p>${KK.fichas('cl', KK.CLIMAS, [o.clima].filter(Boolean), true)}<div class="dos">${KK.campo('os', 'Su canción', o.cancion, 'maxlength="100"')}${KK.campo('oa', 'Cómo se siente', o.animo, 'maxlength="60" placeholder="Nostálgico"')}</div><label class="campo"><span>Nota</span><textarea id="ot" rows="3" maxlength="800">${esc(o.nota || '')}</textarea></label>`, pie: `${o.id && KK.almacen.uno('outfits', o.id) ? '<button type="button" class="boton" data-copia>Guardar como nuevo</button>' : ''}<button type="button" class="boton principal" data-ok>Guardar outfit</button>` });
      const guarda = async (nuevo) => { try { const id = nuevo || !o.id ? KK.id('o') : o.id; const previo = nuevo ? {} : KK.almacen.uno('outfits', id) || {}; const r = await KK.almacen.guardar('outfits', { ...previo, id, creado: previo.creado || Date.now(), nombre: $('#on', d).value.trim() || 'Look sin nombre', piezas: o.piezas, ocasion: KK.marcadas(d, 'oc')[0] || '', clima: KK.marcadas(d, 'cl')[0] || '', cancion: $('#os', d).value.trim(), animo: $('#oa', d).value.trim(), nota: $('#ot', d).value.trim(), fotosIA: nuevo ? undefined : previo.fotosIA, borrado: false }); st.o = KK.copia(r); guardarBorrador(); d.close(); KK.repintar(); KK.aviso('Outfit guardado'); } catch (x) { KK.reportar(x); } };
      $('[data-ok]', d).onclick = () => guarda(false); if ($('[data-copia]', d)) $('[data-copia]', d).onclick = () => guarda(true);
    },
  });

  /* ---------- Estudio: foto realista con IA gratuita, sin gastar aquí ---------- */
  KK.lamina = async (piezas) => {
    const I = KK.imagen, c = I.lienzo(1600, 1400), g = I.pincel(c); g.fillStyle = '#fff'; g.fillRect(0, 0, 1600, 1400);
    const fig = await KK.figuraALienzo(piezas, { alto: 1280 }); g.drawImage(fig, 40, 60);
    const l = piezas.map((x) => KK.prenda(x.prenda)).filter(Boolean); const col = l.length > 6 ? 3 : 2, fil = Math.ceil(l.length / col), cw = 920 / col, ch = 1280 / Math.max(fil, 2);
    g.textAlign = 'center'; g.fillStyle = '#222'; g.font = '26px sans-serif';
    for (const [i, p] of l.entries()) { const im = await I.cargar(await KK.almacen.url(p.fotos.frente)); const x = 640 + (i % col) * cw, y = 60 + Math.floor(i / col) * ch, k = Math.min((cw - 30) / im.naturalWidth, (ch - 70) / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; g.drawImage(im, x + (cw - w) / 2, y + (ch - 60 - h) / 2, w, h); g.fillText(`${i + 1}. ${KK.CATEGORIAS[p.categoria].uno}`, x + cw / 2, y + ch - 18); }
    return I.aBlob(c, 'image/png');
  };
  KK.promptLook = (piezas, giro) => { const l = piezas.map((x) => KK.prenda(x.prenda)).filter(Boolean); const conFoto = !!KK.modeloActual(); return `Usa la lámina adjunta como referencia. ${conFoto ? 'A la izquierda está mi foto: conserva mi rostro, cuerpo, tono de piel y cabello tal cual.' : 'A la izquierda hay una muñeca que solo indica cómo se combinan las prendas. Te adjunto además una foto mía: conserva mi rostro, cuerpo, tono de piel y cabello tal cual.'} Vísteme con estas prendas, que están numeradas a la derecha: ${l.map((p, i) => `${i + 1}) ${p.nombre}`).join('; ')}. Respeta color, estampado, largo y forma de cada una, con caída y pliegues naturales. ${giro ? 'Entrega UNA sola imagen horizontal con cuatro vistas de cuerpo entero, de igual tamaño y alineadas en fila: frente, perfil izquierdo, espalda y perfil derecho.' : 'Entrega una foto vertical de cuerpo entero, de frente.'} Fondo liso claro, luz suave, sin texto.`; };
  KK.acciones.estudio = async () => {
    if (!st.o.piezas.length) return KK.aviso('Primero arma un look', 'error');
    const guardado = st.o.id && KK.almacen.uno('outfits', st.o.id); if (!guardado) { KK.aviso('Guarda el outfit primero: así la foto queda unida a él', 'error'); return KK.acciones['guardar-outfit'](); }
    const d = KK.dialogo({ titulo: 'Con Gemini o ChatGPT', icono: 'camara', ancho: 640, cuerpo: `<p>Usas tu propia cuenta gratuita de Gemini o ChatGPT, así que no cuesta nada, dentro de su límite diario. Las fotos que subas allá quedan bajo las reglas de privacidad de ese servicio.</p><ol class="pasos"><li><b>Guarda la lámina.</b> Lleva tu look y cada prenda numerada.<br><button type="button" class="boton" data-lamina>${KK.icono('guardar', 20)}<span>Guardar lámina</span></button></li><li><b>Elige qué quieres y copia las instrucciones.</b>${KK.fichas('modo', { foto: 'Una foto de frente', giro: 'Vuelta de cuatro vistas' }, ['foto'], true)}<textarea readonly rows="6" aria-label="Instrucciones">${esc(KK.promptLook(st.o.piezas, false))}</textarea><button type="button" class="boton" data-copiar>Copiar instrucciones</button></li><li><b>Pégalas junto a la lámina</b> en <a href="https://gemini.google.com/app" target="_blank" rel="noopener noreferrer">Gemini</a> o <a href="https://chatgpt.com" target="_blank" rel="noopener noreferrer">ChatGPT</a>.</li><li><b>Trae el resultado.</b> Queda guardado con este outfit.<br><button type="button" class="boton principal" data-traer>${KK.icono('foto', 20)}<span>Subir resultado</span></button></li></ol>` });
    const giro = () => KK.marcadas(d, 'modo')[0] === 'giro';
    d.addEventListener('change', () => { $('textarea', d).value = KK.promptLook(st.o.piezas, giro()); });
    $('[data-copiar]', d).onclick = () => KK.copiarTexto($('textarea', d).value);
    $('[data-lamina]', d).onclick = async () => { try { await KK.descargar(await KK.lamina(st.o.piezas), 'lamina-outfit.png'); } catch (x) { KK.reportar(x); } };
    $('[data-traer]', d).onclick = async () => { try { const f = await KK.elegirArchivo(); if (!f) return; const c = await KK.imagen.abrir(f, 2000); const partes = giro() ? KK.imagen.partir(c, 4) : [c]; const refs = []; for (const x of partes) refs.push(await KK.almacen.guardarImagen(await KK.imagen.aBlob(x))); const o = KK.almacen.uno('outfits', st.o.id); st.o = KK.copia(await KK.almacen.guardar('outfits', { ...o, fotosIA: refs })); if (!giro()) await KK.guardarSimulacion(st.o.piezas, refs[0]); guardarBorrador(); d.close(); KK.aviso('Foto guardada con el outfit'); KK.verOutfit(st.o.id); } catch (x) { KK.reportar(x); } };
  };

  /* ---------- Ficha de un outfit guardado ---------- */
  KK.verOutfit = (id) => {
    const o = KK.almacen.uno('outfits', id); if (!o) return; const sim = KK.simulacionParecida(o.piezas); const ia = o.fotosIA?.length > 1 ? o.fotosIA : sim ? sim.refs.slice(0, 1) : o.fotosIA || [];
    const d = KK.dialogo({ titulo: o.nombre, icono: 'favoritos', ancho: 640, cuerpo: `<div class="ficha-prenda"><div>${ia.length ? `<div class="vista-ia"><img alt="${esc(o.nombre)}" data-ref="${esc(ia[0])}"></div>${ia.length > 1 ? `<label class="giro">${KK.icono('girar', 20)}<input type="range" min="0" max="${ia.length - 1}" value="0" data-ia aria-label="Dar la vuelta"></label>` : ''}` : `<div class="escenario">${KK.figura(o.piezas)}</div>`}</div><div><dl class="datos">${[['Para', KK.OCASIONES[o.ocasion]], ['Clima', KK.CLIMAS[o.clima]], ['Canción', o.cancion], ['Se siente', o.animo]].filter((x) => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${o.nota ? `<p class="verso">${esc(o.nota)}</p>` : ''}<ul class="lleva">${o.piezas.map((x) => KK.prenda(x.prenda)).filter(Boolean).map((p) => `<li><span><img alt="" data-ref="${esc(p.fotos.frente)}"><span>${esc(p.nombre)}${p.estado === 'deseo' ? ' (por comprar)' : ''}</span></span></li>`).join('')}</ul></div></div>`, pie: `${KK.boton('Tirar', 'tirar-outfit', { icono: 'papelera', data: { id } })}${KK.boton('Subir foto', 'foto-outfit', { icono: 'foto', data: { id } })}${sim ? KK.boton('Ver fotos', 'ver-sim', { icono: 'camara', data: { id: sim.id } }) : ''}${KK.boton('A una lista', 'a-lista', { icono: 'lista', data: { id } })}${KK.boton('Agendar', 'agendar-outfit', { icono: 'agenda', data: { id } })}${KK.boton('Abrir en el probador', 'abrir-outfit', { icono: 'probador', clase: 'principal', data: { id } })}` });
    const r = $('[data-ia]', d); if (r) r.oninput = () => { $('.vista-ia img', d).dataset.ref = ia[+r.value]; };
  };
  const cerrar = () => $$('dialog[open]').forEach((x) => x.close());
  Object.assign(KK.acciones, {
    'ver-outfit': (el) => KK.verOutfit(el.dataset.id),
    'foto-outfit': (el) => { const o = KK.almacen.uno('outfits', el.dataset.id); cerrar(); KK.subirFotoLook(o.piezas); },
    'abrir-outfit': (el) => { cerrar(); KK.abrirProbador({ outfit: KK.almacen.uno('outfits', el.dataset.id) }); },
    'tirar-outfit': async (el) => { const o = KK.almacen.uno('outfits', el.dataset.id); cerrar(); await KK.almacen.tirar('outfits', o); KK.aviso('A la papelera', 'ok', () => KK.almacen.recuperar('outfits', o)); },
    'agendar-outfit': (el) => { cerrar(); const d = KK.dialogo({ titulo: '¿Para qué día?', icono: 'agenda', ancho: 360, cuerpo: KK.campo('dia', 'Fecha', KK.fecha(), 'type="date"'), pie: '<button type="button" class="boton principal" data-ok>Agendar</button>' }); $('[data-ok]', d).onclick = async () => { const f = $('#dia', d).value; if (!f) return; try { await KK.agendar(f, KK.almacen.uno('outfits', el.dataset.id)); d.close(); KK.aviso('Agendado'); } catch (x) { KK.reportar(x); } }; },
  });
}
