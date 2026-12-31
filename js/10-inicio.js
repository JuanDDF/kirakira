/* =====================================================================
   10 · INICIO
   "Hola de nuevo", tres looks recomendados y bloques editables al estilo
   de una página personal: agregar, mover, ensanchar, plegar o quitar.
   ===================================================================== */
{
  const KK = window.KK; const { esc } = KK;
  KK.vistas = KK.vistas || {};
  const st = { ocasion: [], estilo: [], color: '', clima: '', vuelta: 0, cual: 0, editando: false, looks: [] };

  const TIPOS = {
    vinilo: { n: 'Vinilo del momento', i: 'disco' }, nota: { n: 'Nota o poema', i: 'nota' }, pendientes: { n: 'Lista', i: 'lista' }, foto: { n: 'Cuadro', i: 'foto' },
    semana: { n: 'Mi semana', i: 'agenda' }, olvidadas: { n: 'Prendas olvidadas', i: 'luna' }, numeros: { n: 'Mi clóset en números', i: 'corazonpill' },
  };

  const pinta = {
    vinilo: (b) => `<div class="vinilo"><button type="button" class="disco${KK.sonando(b.id) === 'suena' ? ' gira' : ''}" data-accion="tocar-disco" data-id="${b.id}" aria-label="${KK.cancionDe(b.enlace) ? 'Poner o quitar la canción' : 'Girar el disco'}"><span class="etiqueta">${b.foto ? `<img alt="" data-ref="${esc(b.foto)}">` : KK.icono('trebol', 40)}</span></button><div><strong>${esc(b.titulo || 'Sin canción todavía')}</strong><p>${esc(b.artista || 'Pon la canción que combina con hoy.')}</p>${KK.cancionDe(b.enlace) ? KK.boton(KK.sonando(b.id) ? 'Detener' : 'Escuchar aquí', 'tocar-disco', { clase: 'principal', data: { id: b.id } }) : KK.urlSegura(b.enlace) ? `<a class="boton" href="${esc(KK.urlSegura(b.enlace))}" target="_blank" rel="noopener noreferrer">Abrir enlace</a>` : ''}${KK.boton(b.titulo ? 'Cambiar' : 'Elegir canción', 'editar-bloque', { data: { id: b.id } })}</div></div>`,
    nota: (b) => `<textarea class="hoja" data-nota="${b.id}" aria-label="${esc(b.titulo || 'Nota')}" placeholder="Escribe aquí un verso, una idea o algo que extrañas.">${esc(b.texto || '')}</textarea>`,
    pendientes: (b) => `<ul class="pendientes">${(b.items || []).map((x, i) => `<li><label><input type="checkbox" data-pend="${b.id}" data-i="${i}" ${x.ok ? 'checked' : ''}><span>${esc(x.t)}</span></label><button type="button" class="mini" data-accion="quitar-pend" data-id="${b.id}" data-i="${i}" aria-label="Quitar">×</button></li>`).join('')}</ul><form class="linea" data-form="pend" data-id="${b.id}"><input aria-label="Nuevo punto" placeholder="Agregar a la lista" maxlength="120"><button class="boton">Agregar</button></form>`,
    foto: (b) => (b.foto ? `<button type="button" class="cuadro" data-accion="editar-bloque" data-id="${b.id}"><img alt="${esc(b.titulo || '')}" data-ref="${esc(b.foto)}"></button>` : KK.vacio('foto', 'Un cuadro para ti', 'Tu arte, un póster o una foto que te dé nostalgia.', KK.boton('Elegir imagen', 'editar-bloque', { data: { id: b.id } }))),
    semana: () => { const n = ['do', 'lu', 'ma', 'mi', 'ju', 'vi', 'sá']; return `<div class="semana">${Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); const f = KK.fecha(d), r = KK.almacen.uno('agenda', f); return `<button type="button" data-accion="ver-dia" data-fecha="${f}" class="${i ? '' : 'hoy'}" aria-label="${d.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}"><b>${n[d.getDay()]} ${d.getDate()}</b>${r && !r.borrado ? KK.figura(r.piezas, { peinado: r.peinado }) : '<i>+</i>'}</button>`; }).join('')}</div>`; },
    olvidadas: () => { const u = KK.usos(); const l = KK.prendas({ estado: 'closet' }).sort((a, b) => (u.ultimo[a.id] || '').localeCompare(u.ultimo[b.id] || '') || (u.n[a.id] || 0) - (u.n[b.id] || 0)).slice(0, 5); return l.length ? `<p>Toca una y te armo un look alrededor de ella.</p><div class="tira">${l.map((p) => `<button type="button" class="chapa" data-accion="look-con" data-id="${esc(p.id)}"><img alt="" data-ref="${esc(p.fotos.frente)}"><span>${esc(p.nombre)}</span></button>`).join('')}</div>` : '<p>Agrega prendas y aquí verás las que llevan más tiempo esperando.</p>'; },
    numeros: () => { const p = KK.prendas({ estado: 'closet' }), u = KK.usos(); const top = Object.entries(u.n).sort((a, b) => b[1] - a[1])[0]; return `<dl class="numeros"><div><dt>Prendas</dt><dd>${p.length}</dd></div><div><dt>Outfits</dt><dd>${KK.outfits().length}</dd></div><div><dt>Por comprar</dt><dd>${KK.prendas({ estado: 'deseo' }).length}</dd></div></dl><p>${top ? `La más usada es <strong>${esc(KK.prenda(top[0])?.nombre || 'una prenda quitada')}</strong>, ${top[1]} ${top[1] === 1 ? 'vez' : 'veces'}.` : 'Marca en la agenda lo que usas y verás tu prenda más fiel.'}</p>`; },
  };

  const bloqueHTML = (b, i, tot) => {
    const t = TIPOS[b.tipo]; if (!t) return '';
    const ed = st.editando ? `<button type="button" class="mini" data-accion="mover-bloque" data-id="${b.id}" data-d="-1" ${i ? '' : 'disabled'} aria-label="Mover antes">◀</button><button type="button" class="mini" data-accion="mover-bloque" data-id="${b.id}" data-d="1" ${i < tot - 1 ? '' : 'disabled'} aria-label="Mover después">▶</button><button type="button" class="mini" data-accion="ancho-bloque" data-id="${b.id}" aria-label="Cambiar ancho">↔</button><button type="button" class="mini" data-accion="editar-bloque" data-id="${b.id}" aria-label="Editar">✎</button><button type="button" class="mini" data-accion="quitar-bloque" data-id="${b.id}" aria-label="Quitar">×</button>` : `<button type="button" class="mini" data-accion="plegar-bloque" data-id="${b.id}" aria-expanded="${!b.plegado}" aria-label="${b.plegado ? 'Desplegar' : 'Plegar'}">${b.plegado ? '▢' : '_'}</button>`;
    return KK.ventana({ titulo: b.titulo && !['vinilo'].includes(b.tipo) ? b.titulo : t.n, icono: t.i, barra: ed, clase: `bloque ancho${b.ancho || 1}${b.plegado ? ' plegado' : ''}`, cuerpo: pinta[b.tipo](b) });
  };

  // La fecha es una hoja de calendario que abre el día en la agenda, con un globo que dice si ya hay look
  const hojaHoy = () => {
    const d = new Date(), f = KK.fecha(d), r = KK.almacen.uno('agenda', f), hay = r && !r.borrado; const t = (o) => d.toLocaleDateString('es', o);
    const globo = !hay ? ['Hoy no tienes look', 'Toca para elegir uno'] : r.usado ? ['Look de hoy anotado', r.nombre || 'Toca para verlo'] : ['Hoy te toca', r.nombre || 'El look que agendaste'];
    return `<button type="button" class="hoy-hoja" data-accion="ver-dia" data-fecha="${f}" aria-label="${t({ weekday: 'long', day: 'numeric', month: 'long' })}. ${esc(globo.join('. '))}"><span class="hoja-cal"><i>${t({ month: 'long' })}</i><b>${d.getDate()}</b><em>${t({ weekday: 'long' })}</em></span><span class="globo"><b>${globo[0]}</b>${esc(globo[1])}</span></button>`;
  };
  let diaVisto = KK.fecha(); document.addEventListener('visibilitychange', () => { if (!document.hidden && KK.fecha() !== diaVisto) { diaVisto = KK.fecha(); if (KK.vista === 'inicio') KK.repintar(); } });
  const climaUsado = () => st.clima || KK.climaHoy()?.clave || KK.ajustes().clima;
  const calcular = () => { st.looks = KK.recomendar({ ocasion: st.ocasion, estilo: st.estilo, color: st.color, clima: climaUsado(), humedo: !st.clima && !!KK.climaHoy()?.humedo, semilla: KK.fecha() + st.vuelta }); st.cual = Math.min(st.cual, Math.max(0, st.looks.length - 1)); };

  KK.vistas.inicio = {
    titulo: 'Inicio',
    pintar() {
      calcular(); const a = KK.ajustes(), l = st.looks[st.cual];
      const saludo = `<div class="saludo"><h1>${esc(a.saludo)}${a.nombre ? `,<br>${esc(a.nombre)}` : ''}</h1>${hojaHoy()}</div>`;
      const cromo = '<svg class="cromo" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="cr" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".28" stop-color="var(--fondo)"/><stop offset=".46" stop-color="var(--barra)"/><stop offset=".54" stop-color="#fff"/><stop offset=".74" stop-color="var(--barra2)"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><path d="M100 4C106 62 138 94 196 100C138 106 106 138 100 196C94 138 62 106 4 100C62 94 94 62 100 4Z" fill="url(#cr)" stroke="#fff" stroke-width="4"/><path d="M96 40C94 70 82 86 58 94" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="152" cy="40" r="13" fill="url(#cr)" stroke="#fff" stroke-width="3"/><circle cx="172" cy="66" r="6" fill="url(#cr)" stroke="#fff" stroke-width="2"/></svg>';
      const atajos = `<div class="atajos">${[['agregar-prenda', 'mas', 'Agregar prenda', {}], ['foto-nueva', 'camara', 'Subir mi look', {}], ['ir', 'probador', 'Armar un look', { v: 'probador' }], ['ir-seccion', 'bolsa', 'Futuras compras', { s: 'deseos' }], ['ir-seccion', 'mariposa', 'Inspiración', { s: 'inspiracion' }]].map(([ac, ic, n, dt]) => `<button type="button" data-accion="${ac}" ${Object.entries(dt).map(([k, v]) => `data-${k}="${v}"`).join(' ')}>${KK.icono(ic, 64)}<span>${n}</span></button>`).join('')}</div>`;
      const looks = l ? `<div class="look"><div class="escenario">${KK.figura(l.piezas, { clase: 'grande', peinado: l.peinado })}</div><div class="look-datos"><p class="porque">${esc(l.porque)}</p><ul class="lleva">${l.piezas.map((x) => KK.prenda(x.prenda)).map((p) => `<li><button type="button" data-accion="ver-prenda" data-id="${esc(p.id)}"><img alt="" data-ref="${esc(p.fotos.frente)}"><span>${esc(p.nombre)}</span></button></li>`).join('')}</ul><div class="peinado-look"><span>Peinado: <b>${esc(KK.peinadoVisto(l.peinado) || 'sin etiqueta')}</b></span>${KK.boton('Elegir peinados', 'mis-peinados')}</div><div class="acciones">${KK.boton('Me lo pongo hoy', 'usar-look', { clase: 'principal', icono: 'favoritos' })}${KK.boton('Ajustarlo', 'probar-look', { icono: 'probador' })}${KK.boton('Guardar', 'guardar-look', { icono: 'guardar' })}</div></div></div><div class="opciones-look">${st.looks.map((x, i) => `<button type="button" data-accion="elegir-look" data-i="${i}" aria-pressed="${i === st.cual}" aria-label="Look ${i + 1}">${KK.figura(x.piezas, { peinado: x.peinado })}</button>`).join('')}${KK.boton('Otros tres', 'otros-looks', { icono: 'dado' })}</div>` : KK.vacio('closet', 'Falta ropa para armar un look', 'Con una blusa y un pantalón, falda o jean ya puedo recomendarte algo.', KK.boton('Agregar prenda', 'agregar-prenda', { clase: 'principal', icono: 'mas' }));
      const sel = (c, t, o, v, todo) => { const varios = Array.isArray(v); return `<label>${t}<select data-cambio="${c}" ${varios ? `multiple data-todo="${todo}"` : ''}>${todo && !varios ? `<option value="">${todo}</option>` : ''}${Object.entries(o).map(([k, n]) => `<option value="${k}" ${(varios ? v.includes(k) : v === k) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`; };
      const filtros = `${KK.franjaClima()}<div class="filtros">${sel('ocasion', 'Para', KK.OCASIONES, st.ocasion, 'Lo que sea')}${sel('clima', 'Clima', KK.CLIMAS, climaUsado())}${sel('estilo', 'Estilo', KK.ESTILOS, st.estilo, 'Todos')}${sel('color', 'Color', KK.FAMILIAS, st.color, 'Cualquiera')}</div><div class="acciones">${KK.boton(KK.perfilColor() ? 'Mi paleta: ' + KK.nombrePaleta() : 'Descubrir mi colorimetría', 'colorimetria', { icono: 'paleta' })}</div>`;
      return `<div class="inicio"><div class="portada" >${a.portada ? `<img alt="" data-ref="${esc(a.portada)}">` : ''}${a.portada ? '' : cromo}${saludo}${atajos}</div>${KK.ventana({ titulo: 'Qué me pongo hoy', icono: 'brillo', clase: 'hoy-look', cuerpo: filtros + looks })}
      <div class="bloques${st.editando ? ' editando' : ''}">${a.bloques.map((b, i) => bloqueHTML(b, i, a.bloques.length)).join('')}</div>
      <div class="acciones centro">${st.editando ? Object.entries(TIPOS).map(([k, t]) => KK.boton(t.n, 'nuevo-bloque', { icono: t.i, data: { tipo: k } })).join('') + KK.boton(a.portada ? 'Cambiar portada' : 'Poner portada', 'poner-portada', { icono: 'foto' }) + (a.portada ? KK.boton('Quitar portada', 'quitar-portada') : '') + KK.boton('Listo', 'editar-inicio', { clase: 'principal' }) : KK.boton('Personalizar esta página', 'editar-inicio', { icono: 'paleta' })}</div></div>`;
    },
  };

  const cambiarBloque = (id, fn) => KK.ajustar({ bloques: KK.ajustes().bloques.map((b) => (b.id === id ? { ...b, ...fn(b) } : b)) });
  Object.assign(KK.acciones, {
    'elegir-look': (el) => { st.cual = +el.dataset.i; KK.repintar(); },
    'otros-looks': () => { st.vuelta++; st.cual = 0; KK.repintar(); },
    'probar-look': () => KK.abrirProbador({ piezas: st.looks[st.cual].piezas, peinado: st.looks[st.cual].peinado }),
    'guardar-look': async () => { const l = st.looks[st.cual]; await KK.almacen.guardar('outfits', { id: KK.id('o'), nombre: 'Look del ' + new Date().toLocaleDateString('es', { day: 'numeric', month: 'short' }), piezas: l.piezas, peinado: l.peinado, ocasiones: [...st.ocasion], ocasion: st.ocasion[0] || '', climas: [climaUsado()], clima: climaUsado(), estilos: [...st.estilo] }); KK.aviso('Outfit guardado'); },
    'usar-look': async () => { const f = KK.fecha(); const antes = KK.almacen.uno('agenda', f); await KK.almacen.guardar('agenda', { id: f, piezas: st.looks[st.cual].piezas, peinado: st.looks[st.cual].peinado, usado: true, borrado: false }); KK.aviso('Anotado en tu agenda de hoy', 'ok', () => (antes ? KK.almacen.guardar('agenda', antes) : KK.almacen.tirar('agenda', KK.almacen.uno('agenda', f)))); },
    'look-con': (el) => { const [l] = KK.recomendar({ fija: el.dataset.id, semilla: Math.random(), cuantos: 1 }); if (l) KK.abrirProbador({ piezas: l.piezas, peinado: l.peinado }); else KK.aviso('Faltan prendas para completar ese look', 'error'); },
    'editar-inicio': () => { st.editando = !st.editando; KK.repintar(); },
    'nuevo-bloque': (el) => KK.ajustar({ bloques: [...KK.ajustes().bloques, { id: KK.id('b'), tipo: el.dataset.tipo, ancho: 1 }] }),
    'mover-bloque': (el) => { const l = [...KK.ajustes().bloques], i = l.findIndex((b) => b.id === el.dataset.id), j = i + +el.dataset.d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; return KK.ajustar({ bloques: l }); },
    'ancho-bloque': (el) => cambiarBloque(el.dataset.id, (b) => ({ ancho: b.ancho === 2 ? 1 : 2 })),
    'plegar-bloque': (el) => cambiarBloque(el.dataset.id, (b) => ({ plegado: !b.plegado })),
    'quitar-bloque': async (el) => { const antes = KK.ajustes().bloques; await KK.ajustar({ bloques: antes.filter((b) => b.id !== el.dataset.id) }); KK.aviso('Bloque quitado', 'ok', () => KK.ajustar({ bloques: antes })); },
    'quitar-pend': (el) => cambiarBloque(el.dataset.id, (b) => ({ items: b.items.filter((_, i) => i !== +el.dataset.i) })),
    'poner-portada': async () => { const f = await KK.elegirArchivo(); if (!f) return; const c = await KK.imagen.abrir(f, 1600); await KK.ajustar({ portada: await KK.almacen.guardarImagen(await KK.imagen.aBlob(c, 'image/webp', .82)) }); },
    'quitar-portada': () => KK.ajustar({ portada: '' }),
    'editar-bloque': (el) => {
      const b = KK.ajustes().bloques.find((x) => x.id === el.dataset.id); const v = b.tipo === 'vinilo'; const img = v || b.tipo === 'foto'; let foto = b.foto || '';
      const d = KK.dialogo({ titulo: TIPOS[b.tipo].n, icono: TIPOS[b.tipo].i, ancho: 460, cuerpo: `${KK.campo('bt', v ? 'Canción' : 'Título', b.titulo, 'maxlength="80"')}${v ? KK.campo('ba', 'Artista', b.artista, 'maxlength="80"') + KK.campo('be', 'Enlace de YouTube o Spotify', b.enlace, 'type="url" placeholder="https://www.youtube.com/watch?v="') + '<p class="pista">En YouTube o Spotify toca Compartir, copia el enlace de la canción y pégalo aquí. Con YouTube suena completa y gratis.</p>' : ''}${img ? `<div class="acciones"><button type="button" class="boton" data-foto>${KK.icono('foto', 20)}<span>${foto ? 'Cambiar imagen' : 'Elegir imagen'}</span></button></div>` : ''}`, pie: `<button type="button" class="boton" data-cerrar>Cancelar</button><button type="button" class="boton principal" data-ok>Guardar</button>` });
      KK.$('[data-foto]', d)?.addEventListener('click', async () => { try { const f = await KK.elegirArchivo(); if (!f) return; const c = await KK.imagen.abrir(f, 1100); foto = await KK.almacen.guardarImagen(await KK.imagen.aBlob(c)); KK.$('[data-foto] span', d).textContent = 'Imagen lista'; } catch (e) { KK.reportar(e); } });
      KK.$('[data-ok]', d).onclick = async () => { const en = KK.$('#be', d)?.value.trim(); if (en && !KK.urlSegura(en)) return KK.aviso('El enlace debe empezar por https://', 'error'); await cambiarBloque(b.id, () => ({ titulo: KK.$('#bt', d).value.trim(), artista: KK.$('#ba', d)?.value.trim() || '', enlace: en || '', foto })); d.close(); };
    },
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.cambio === 'clima') { st.clima = t.value; st.cual = 0; KK.ajustar({ clima: t.value }).catch(KK.reportar); KK.repintar(); }
    if (['ocasion', 'estilo', 'color'].includes(t.dataset.cambio)) { st[t.dataset.cambio] = t.multiple ? KK.elegidas(t) : t.value; st.cual = 0; KK.repintar(); }
    if (t.dataset.pend) cambiarBloque(t.dataset.pend, (b) => ({ items: b.items.map((x, i) => (i === +t.dataset.i ? { ...x, ok: t.checked } : x)) })).catch(KK.reportar);
    if (t.dataset.nota) cambiarBloque(t.dataset.nota, () => ({ texto: t.value })).catch(KK.reportar);
  });
  document.addEventListener('submit', (e) => { const f = e.target; e.preventDefault(); if (f.dataset.form === 'pend') { const i = KK.$('input', f), t = i.value.trim(); if (t) cambiarBloque(f.dataset.id, (b) => ({ items: [...(b.items || []), { t, ok: false }] })).catch(KK.reportar); } });
}
