/* =====================================================================
   11 · CLÓSET
   Ver, filtrar, agregar y editar prendas. Incluye el taller de recorte.
   ===================================================================== */
{
  const KK = window.KK; const { esc, $, $$ } = KK;
  const st = { cat: '', texto: '', tipo: [], estilo: [], ocasion: [], clima: [], color: [], tela: [], diseno: [], orden: 'nuevas', estado: 'closet' };

  // Dentro de un filtro basta con que cumpla una de las opciones marcadas
  const pasa = (pedidas, tiene) => !pedidas.length || pedidas.some((x) => tiene?.includes(x));
  const filtradas = () => {
    const u = KK.usos(); const q = st.texto.toLowerCase();
    let l = KK.prendas().filter((p) => (st.estado === 'todas' || p.estado === st.estado) && (!st.cat || p.categoria === st.cat) && pasa(st.estilo, p.estilos) && pasa(st.ocasion, p.ocasiones) && pasa(st.clima, p.climas) && pasa(st.color, p.colores?.map(KK.familia)) && pasa(st.tela, [p.tela]) && pasa(st.tipo, [p.tipo]) && pasa(st.diseno, p.disenos) && (!q || [p.nombre, p.marca, p.notas, KK.CATEGORIAS[p.categoria].n].join(' ').toLowerCase().includes(q)));
    if (st.orden === 'usadas') l.sort((a, b) => (u.n[b.id] || 0) - (u.n[a.id] || 0)); if (st.orden === 'nombre') l.sort((a, b) => a.nombre.localeCompare(b.nombre)); return l;
  };
  const rejilla = () => { const l = filtradas(); return l.length ? l.map((p) => KK.tarjetaPrenda(p)).join('') : KK.vacio('lupa', 'Nada por aquí', 'Cambia los filtros o agrega algo nuevo.', KK.boton('Agregar prenda', 'agregar-prenda', { clase: 'principal', icono: 'mas' })); };
  const filtro = (k, nombre, o, todo) => `<select multiple data-closet="${k}" data-todo="${todo}" aria-label="${nombre}">${Object.entries(o).map(([c, n]) => `<option value="${c}" ${st[k].includes(c) ? 'selected' : ''}>${Array.isArray(n) ? n[0] : n}</option>`).join('')}</select>`;

  KK.vistas.closet = {
    titulo: 'Clóset',
    pintar: () => KK.ventana({ titulo: 'Mi clóset', icono: 'closet', clase: 'llena', cuerpo: `<div class="barra-closet${st.filtros ? ' abierta' : ''}"><div class="acciones">${KK.boton('Agregar prenda', 'agregar-prenda', { clase: 'principal', icono: 'mas' })}${KK.boton('Subir mi look', 'foto-nueva', { icono: 'camara' })}</div><button type="button" class="boton solo-movil" data-accion="filtros" aria-expanded="${!!st.filtros}">Filtros</button><label class="busca">${KK.icono('lupa', 20)}<input id="busca" type="search" placeholder="Buscar" aria-label="Buscar prenda" value="${esc(st.texto)}"></label><select data-closet="estado" aria-label="Estado">${[['closet', 'En mi clóset'], ['lavanderia', 'En lavandería'], ['deseo', 'Por comprar'], ['todas', 'Todas']].map(([k, n]) => `<option value="${k}" ${st.estado === k ? 'selected' : ''}>${n}</option>`).join('')}</select>${st.cat ? filtro('tipo', 'Tipo', KK.TIPOS[st.cat], 'Todo tipo') : ''}${st.cat === 'medias' ? filtro('diseno', 'Diseño', KK.DISENOS, 'Todo diseño') : ''}${filtro('estilo', 'Estilo', KK.ESTILOS, 'Todo estilo')}${filtro('ocasion', 'Ocasión', KK.OCASIONES, 'Toda ocasión')}${filtro('clima', 'Clima', KK.CLIMAS, 'Todo clima')}${filtro('color', 'Color', KK.FAMILIAS, 'Todo color')}${filtro('tela', 'Tela', KK.TELAS, 'Toda tela')}<select data-closet="orden" aria-label="Orden"><option value="nuevas">Recientes</option><option value="usadas" ${st.orden === 'usadas' ? 'selected' : ''}>Más usadas</option><option value="nombre" ${st.orden === 'nombre' ? 'selected' : ''}>Por nombre</option></select></div>
      <div class="pestanas" role="tablist"><button type="button" role="tab" data-accion="cat" data-c="" aria-selected="${!st.cat}">Todo</button>${Object.entries(KK.CATEGORIAS).map(([k, c]) => `<button type="button" role="tab" data-accion="cat" data-c="${k}" aria-selected="${st.cat === k}">${c.n}</button>`).join('')}</div><div class="rejilla" id="rejilla">${rejilla()}</div>` }),
  };
  document.addEventListener('input', (e) => { if (e.target.id === 'busca') { st.texto = e.target.value; $('#rejilla').innerHTML = rejilla(); } });
  document.addEventListener('change', (e) => { const k = e.target.dataset.closet; if (k) { st[k] = e.target.multiple ? KK.elegidas(e.target) : e.target.value; $('#rejilla').innerHTML = rejilla(); } });
  KK.acciones.filtros = (el) => { st.filtros = !st.filtros; el.setAttribute('aria-expanded', st.filtros); el.closest('.barra-closet').classList.toggle('abierta', st.filtros); };
  KK.acciones.cat = (el) => { if (st.cat !== el.dataset.c) { st.tipo = []; st.diseno = []; } st.cat = el.dataset.c; KK.repintar(); };

  /* ---------- Ficha de una prenda ---------- */
  KK.acciones['ver-prenda'] = (el) => {
    const p = KK.prenda(el.dataset.id); if (!p) return; const u = KK.usos(); const caras = Object.keys(KK.CARAS).filter((c) => p.fotos[c]);
    const link = KK.urlSegura(p.enlace);
    const d = KK.dialogo({ titulo: p.nombre, icono: 'closet', ancho: 640, cuerpo: `<div class="ficha-prenda"><div><div class="muestra-grande"><img alt="${esc(p.nombre)}" data-ref="${esc(p.fotos.frente)}"></div>${caras.length > 1 ? `<div class="acciones centro">${caras.map((c) => `<button type="button" class="boton" data-cara="${c}">${KK.CARAS[c]}</button>`).join('')}</div>` : ''}</div>
      <div><p class="colores">${(p.colores || []).map((c) => `<i style="background:${esc(c)}"></i>`).join('')} ${esc(KK.CATEGORIAS[p.categoria].uno)}</p><dl class="datos">${[['Tipo', KK.tipoDe(p)?.[0]], ['Diseño', p.disenos?.map((x) => KK.DISENOS[x]?.[0]).filter(Boolean).join(', ')], ['Contigo', KK.contigo(p)], ['Marca', p.marca], ['Talla', p.talla], ['Precio', p.precio], ['Estilo', p.estilos?.map((e) => KK.ESTILOS[e]).filter(Boolean).join(', ')], ['Para', p.ocasiones?.map((e) => KK.OCASIONES[e]).filter(Boolean).join(', ')], ['Clima', p.climas?.map((e) => KK.CLIMAS[e]).filter(Boolean).join(', ')], ['Usos', u.n[p.id] ? `${u.n[p.id]}, la última el ${KK.desdeFecha(u.ultimo[p.id]).toLocaleDateString('es', { day: 'numeric', month: 'long' })}` : 'Aún sin estrenar en la agenda'], ['Notas', p.notas]].filter((x) => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${link ? `<p><a href="${esc(link)}" target="_blank" rel="noopener noreferrer">Ver en la tienda</a></p>` : ''}</div></div>`,
      pie: `${KK.boton('Tirar', 'tirar-prenda', { icono: 'papelera', data: { id: p.id } })}${p.estado === 'deseo' ? KK.boton('Ya la compré', 'estado-prenda', { data: { id: p.id, e: 'closet' } }) : KK.boton(p.estado === 'lavanderia' ? 'Ya está limpia' : 'A lavandería', 'estado-prenda', { data: { id: p.id, e: p.estado === 'lavanderia' ? 'closet' : 'lavanderia' } })}${KK.boton('Editar', 'editar-prenda', { icono: 'nota', data: { id: p.id } })}${KK.boton('Probármela', 'probar-prenda', { icono: 'probador', clase: 'principal', data: { id: p.id } })}` });
    $$('[data-cara]', d).forEach((b) => { b.onclick = () => { $('.muestra-grande img', d).dataset.ref = p.fotos[b.dataset.cara]; }; });
  };
  const cerrar = () => $$('dialog[open]').forEach((d) => d.close());
  Object.assign(KK.acciones, {
    'tirar-prenda': async (el) => { const p = KK.prenda(el.dataset.id); cerrar(); await KK.almacen.tirar('prendas', p); KK.aviso('A la papelera', 'ok', () => KK.almacen.recuperar('prendas', p)); },
    'estado-prenda': async (el) => { const p = KK.prenda(el.dataset.id); cerrar(); await KK.almacen.guardar('prendas', { ...p, estado: el.dataset.e }); KK.aviso({ closet: 'Ya está en tu clóset', lavanderia: 'En lavandería: no la recomendaré por ahora' }[el.dataset.e]); },
    'probar-prenda': (el) => { cerrar(); KK.abrirProbador({ sumar: el.dataset.id }); },
    'editar-prenda': (el) => { cerrar(); KK.editorPrenda(KK.prenda(el.dataset.id)); },
    'agregar-prenda': (el) => KK.editorPrenda(null, { estado: el.dataset.estado }),
  });

  /* ---------- Agregar o editar ---------- */
  KK.editorPrenda = (p, ini = {}) => {
    const nueva = !p; const r = KK.copia(p || { id: KK.id('p'), nombre: '', categoria: st.cat || 'tops', estado: ini.estado || (st.estado === 'deseo' ? 'deseo' : 'closet'), fotos: {}, colores: [], estilos: [], ocasiones: [], climas: [] });
    const d = KK.dialogo({ titulo: nueva ? 'Agregar prenda' : 'Editar prenda', icono: 'mas', ancho: 780, cuerpo: '<form class="editor" novalidate></form>', pie: `<button type="button" class="boton" data-cerrar>Cancelar</button><button type="button" class="boton principal" data-guardar>${KK.icono('guardar', 20)}<span>Guardar prenda</span></button>` });
    const f = $('.editor', d); d.classList.add('fijo');
    const leer = () => { if (!$('#pn', f)) return; Object.assign(r, { nombre: $('#pn', f).value, marca: $('#pm', f).value.trim(), talla: $('#pt', f).value.trim(), precio: $('#pp', f).value.trim(), enlace: $('#pe', f).value.trim(), notas: $('#po', f).value.trim(), estilos: KK.marcadas(f, 'estilos'), ocasiones: KK.marcadas(f, 'ocasiones'), climas: KK.marcadas(f, 'climas'), tipo: KK.marcadas(f, 'tipo')[0] || '', estado: KK.marcadas(f, 'estado')[0] || 'closet', tela: KK.marcadas(f, 'tela')[0] || '', disenos: r.categoria === 'medias' ? KK.marcadas(f, 'disenos') : undefined, largo: KK.CON_LARGO.includes(r.categoria) ? KK.marcadas(f, 'largo')[0] || '' : '', zona: r.categoria === 'accesorios' ? KK.marcadas(f, 'zona')[0] || r.zona || 'cuello' : undefined }); $$('[data-color]', f).forEach((i) => { r.colores[+i.dataset.color] = i.value; }); };
    const pintar = () => {
      const g = KK.GUIA[r.categoria];
      f.innerHTML = `<fieldset><legend>Qué es</legend>${KK.fichas('categoria', Object.fromEntries(Object.entries(KK.CATEGORIAS).map(([k, c]) => [k, c.uno])), [r.categoria], true)}${r.categoria === 'accesorios' ? `<p class="sub">Dónde va</p>${KK.fichas('zona', KK.ZONAS, [r.zona || 'cuello'], true)}` : ''}<p class="sub">Tipo</p>${KK.fichas('tipo', KK.TIPOS[r.categoria], [r.tipo].filter(Boolean), true)}${r.categoria === 'medias' ? `<p class="sub">Diseño</p>${KK.fichas('disenos', KK.DISENOS, r.disenos || [])}` : ''}</fieldset>
      <fieldset><legend>Fotos</legend><p>${KK.GUIA_GENERAL}</p>${ini.fotoLook ? `<div class="acciones"><button type="button" class="boton" data-delook>${KK.icono('foto', 20)}<span>Recortarla de la foto del look</span></button></div>` : ''}<div class="acciones centro"><button type="button" class="boton" data-toma="frente">${KK.icono('camara', 20)}<span>Subir foto lista</span></button><button type="button" class="boton principal" data-simular>${KK.icono('brillo', 20)}<span>Simular la prenda</span></button></div><p class="pista">Sube la foto si ya está extendida y limpia. Si está puesta, colgada o arrugada, simúlala.</p><div class="tomas">${Object.entries(KK.CARAS).map(([k, n]) => `<div class="toma ${r.fotos[k] ? 'lista' : ''}"><button type="button" class="toma-foto" data-toma="${k}" aria-label="${r.fotos[k] ? 'Cambiar' : 'Agregar'} foto: ${n}">${r.fotos[k] ? `<img alt="" data-ref="${esc(r.fotos[k])}">` : KK.icono('camara', 48)}</button><strong>${n}${k === 'frente' ? '' : ' (opcional)'}</strong><span>${g[k]}</span>${r.fotos[k] && k !== 'frente' ? `<button type="button" class="boton" data-sintoma="${k}">Quitar</button>` : ''}</div>`).join('')}</div>
      <details class="ayuda"><summary>Traer una prenda de internet o de Pinterest</summary><ol><li>Abre la foto en la tienda o en Pinterest.</li><li>En computador: clic derecho sobre ella y "Copiar imagen". En celular: mantén el dedo sobre ella y elige copiar o guardar.</li><li>Vuelve aquí y toca <b>Pegar imagen copiada</b>, o abre la foto guardada desde el recuadro Frente.</li><li>Pega la dirección de la página en el campo Enlace para no perderla.</li></ol><button type="button" class="boton" data-pegar>${KK.icono('enlace', 20)}<span>Pegar imagen copiada</span></button></details>
      <details class="ayuda"><summary>Crear la foto tipo tienda con IA gratuita</summary><ol><li>Copia estas instrucciones.</li><li>Abre <a href="https://gemini.google.com/app" target="_blank" rel="noopener noreferrer">Gemini</a> o <a href="https://chatgpt.com" target="_blank" rel="noopener noreferrer">ChatGPT</a> con tu cuenta, sube la foto de tu prenda y pega las instrucciones.</li><li>Guarda la imagen que te dé y súbela aquí: queda como la foto de tu prenda.</li></ol><textarea readonly rows="4" aria-label="Instrucciones para la IA">${esc(KK.promptPrenda(r))}</textarea><div class="acciones"><button type="button" class="boton" data-copiar>Copiar instrucciones</button><button type="button" class="boton" data-ficha>${KK.icono('foto', 20)}<span>Subir la imagen creada</span></button></div></details></fieldset>
      <fieldset><legend>Detalles</legend><div class="dos">${KK.campo('pn', 'Nombre', r.nombre, 'maxlength="60" placeholder="Blusa de lazos"')}<div class="campo"><span>Colores</span><div class="colores-ed">${r.colores.map((c, i) => `<input type="color" data-color="${i}" value="${esc(c)}" aria-label="Color ${i + 1}">`).join('')}${r.colores.length < 4 ? '<button type="button" class="boton" data-mascolor aria-label="Agregar color">+</button>' : ''}${r.colores.length ? '<button type="button" class="boton" data-menoscolor aria-label="Quitar el último color">−</button>' : ''}</div></div></div>
      ${KK.CON_LARGO.includes(r.categoria) ? `<p class="sub">Largo</p>${KK.fichas('largo', KK.LARGOS, [r.largo].filter(Boolean), true)}` : ''}<p class="sub">Tela</p>${KK.fichas('tela', r.categoria === 'medias' ? Object.fromEntries(KK.TELAS_MEDIAS.map((k) => [k, KK.TELAS[k]])) : KK.TELAS, [r.tela].filter(Boolean), true)}<p class="sub">Estilo</p>${KK.fichas('estilos', KK.ESTILOS, r.estilos)}<p class="sub">Para</p>${KK.fichas('ocasiones', KK.OCASIONES, r.ocasiones)}<p class="sub">Clima</p>${KK.fichas('climas', KK.CLIMAS, r.climas)}<p class="sub">Está</p>${KK.fichas('estado', { closet: 'En mi clóset', deseo: 'Por comprar', lavanderia: 'En lavandería' }, [r.estado], true)}
      <div class="dos">${KK.campo('pm', 'Marca', r.marca, 'maxlength="60"')}${KK.campo('pt', 'Talla', r.talla, 'maxlength="20"')}${KK.campo('pp', 'Precio', r.precio, 'maxlength="30"')}${KK.campo('pe', 'Enlace', r.enlace, 'type="url" placeholder="https://"')}</div>${KK.campo('po', 'Notas', r.notas, 'maxlength="300"')}</fieldset>`;
    };
    const recibir = async (cara, archivo, lienzoListo) => {
      leer(); const c = lienzoListo || (await KK.imagen.abrir(archivo));
      const s = await KK.recortar(c, `Recortar: ${KK.CARAS[cara].toLowerCase()}`); if (!s) return;
      await poner(cara, s); delete r.original;
    };
    const poner = async (cara, s) => {
      r.fotos[cara] = await KK.almacen.guardarImagen(await KK.imagen.aBlob(s));
      if (cara === 'frente') { r.proporcion = s.height / s.width; delete r.caja; r.colores = KK.imagen.colores(s); }
      if ($('#pn', f)) r.nombre = $('#pn', f).value; // no borrar lo escrito mientras se guardaba la foto
      pintar();
    };
    const pegar = async () => {
      try { for (const it of await navigator.clipboard.read()) { const t = it.types.find((x) => x.startsWith('image/')); if (t) return await recibir('frente', await it.getType(t)); } KK.aviso('No hay una imagen copiada. Cópiala y vuelve a intentar.', 'error'); } catch { KK.aviso('El navegador no dejó leer lo copiado. Usa Ctrl+V, o guarda la foto y súbela.', 'error'); }
    };
    f.addEventListener('submit', (e) => e.preventDefault());
    f.addEventListener('change', (e) => { if (e.target.name === 'categoria') { leer(); r.categoria = e.target.value; r.tipo = ''; if (!p?.muestra) delete r.caja; pintar(); } if (e.target.name === 'tipo' && r.categoria === 'medias') delete r.caja; });
    f.addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (!b) return; const q = b.dataset;
      try {
        if (q.toma) { const a = await KK.elegirArchivo(); if (a) await recibir(q.toma, a); }
        if ('simular' in q) {
          leer(); const ref = r.original || r.fotos.frente; let base = null; // se parte de tu foto original, no de una ya simulada
          if (ref) { const i = await KK.imagen.cargar(await KK.almacen.url(ref)); base = KK.imagen.lienzo(i.naturalWidth, i.naturalHeight); const g = KK.imagen.pincel(base); g.fillStyle = '#fff'; g.fillRect(0, 0, base.width, base.height); g.drawImage(i, 0, 0); }
          const x = await KK.simularPrenda(r, base); if (!x) return;
          if (x.original !== base || !r.original) r.original = await KK.almacen.guardarImagen(await KK.imagen.aBlob(x.original, 'image/jpeg', .85));
          await poner('frente', x.recorte);
        }
        if (q.sintoma) { leer(); delete r.fotos[q.sintoma]; pintar(); }
        if ('delook' in q) { const z = await KK.marcarZona(ini.fotoLook); if (z) await recibir('frente', null, z); }
        if ('pegar' in q) await pegar();
        if ('copiar' in q) await KK.copiarTexto(KK.promptPrenda(r));
        if ('ficha' in q) { const a = await KK.elegirArchivo(); if (!a) return; await recibir('frente', a); }
        if ('mascolor' in q) { leer(); r.colores.push('#ff5fae'); pintar(); }
        if ('menoscolor' in q) { leer(); r.colores.pop(); pintar(); }
      } catch (x) { KK.reportar(x); }
    });
    d.addEventListener('paste', (e) => { const a = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/')); if (a) { e.preventDefault(); recibir('frente', a).catch(KK.reportar); } });
    d.addEventListener('dragover', (e) => e.preventDefault());
    d.addEventListener('drop', (e) => { e.preventDefault(); const a = e.dataTransfer.files[0]; const k = e.target.closest('.toma')?.querySelector('[data-toma]')?.dataset.toma || 'frente'; if (a) recibir(k, a).catch(KK.reportar); });
    $('[data-guardar]', d).onclick = async () => { try { leer(); if (r.enlace && !KK.urlSegura(r.enlace)) throw new Error('El enlace debe empezar por https://'); await KK.guardarPrenda(r); d.close(); ini.alGuardar?.(r); KK.aviso('Prenda guardada'); } catch (x) { KK.reportar(x); } };
    pintar();
  };
  KK.promptPrenda = (r) => `Crea una sola imagen con fondo blanco puro, sin sombras ni texto, con ${KK.CATEGORIAS[r.categoria].uno.toLowerCase()} de mi foto en estilo de catálogo de tienda virtual, solo vista de frente. ${r.categoria === 'medias' ? 'El par estirado y paralelo, puntas hacia abajo, sin persona ni maniquí, conservando encaje, tejido y transparencia.' : ['zapatos', 'bolsos', 'accesorios'].includes(r.categoria) ? 'Solo el objeto, limpio y conservando su forma real, sin persona ni maniquí.' : 'Prenda extendida, sin persona, sin maniquí ni gancho, planchada y simétrica.'} Conserva exactamente el color, estampado, costuras, botones y proporciones de mi foto.`;

  /* ---------- Encerrar una prenda dentro de una foto ---------- */
  KK.marcarZona = (orig) => new Promise((ok) => {
    const I = KK.imagen; let res = null, a = null, z = null;
    const v = I.lienzo(orig.width, orig.height); const g = I.pincel(v);
    const d = KK.dialogo({ titulo: 'Encierra la prenda', icono: 'foto', ancho: 560, alCerrar: () => ok(res), cuerpo: '<p>Arrastra un recuadro alrededor de una sola prenda.</p><div class="recorte"></div>', pie: '<button type="button" class="boton" data-cerrar>Cancelar</button><button type="button" class="boton principal" data-ok>Usar este recuadro</button>' });
    d.classList.add('fijo'); $('.recorte', d).append(v);
    const ver = () => { g.drawImage(orig, 0, 0); if (z) { g.lineWidth = Math.max(3, v.width / 160); g.strokeStyle = '#ff4fa3'; g.strokeRect(...z); } };
    const pt = (e) => { const b = v.getBoundingClientRect(); const lim = (n, m) => Math.max(0, Math.min(m, n)); return [lim((e.clientX - b.left) * v.width / b.width, v.width), lim((e.clientY - b.top) * v.height / b.height, v.height)]; };
    v.onpointerdown = (e) => { e.preventDefault(); v.setPointerCapture(e.pointerId); a = pt(e); z = null; ver(); };
    v.onpointermove = (e) => { if (!a) return; const p = pt(e); z = [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.abs(p[0] - a[0]), Math.abs(p[1] - a[1])]; ver(); };
    v.onpointerup = v.onpointercancel = () => { a = null; };
    $('[data-ok]', d).onclick = () => { if (!z || z[2] < 40 || z[3] < 40) return KK.aviso('Dibuja un recuadro más grande', 'error'); const c = I.lienzo(Math.round(z[2]), Math.round(z[3])); I.pincel(c).drawImage(orig, ...z, 0, 0, c.width, c.height); res = c; d.close(); };
    ver();
  });

  /* ---------- Taller de recorte ----------
     Devuelve la prenda sin fondo y ajustada, o null si se cancela.   */
  KK.recortar = (orig, titulo, { liso = false } = {}) => new Promise((ok) => {
    const I = KK.imagen; const ya = I.transparente(orig); let tol = 26, modo = 'borrar', radio = 22, res = null, act = ya ? orig : I.quitarFondo(orig, tol, liso); const pasos = [];
    const v = I.lienzo(orig.width, orig.height);
    const d = KK.dialogo({ titulo, icono: 'brillo', ancho: 720, alCerrar: () => ok(res), cuerpo: `<p>${ya ? 'La imagen ya viene recortada. Retoca si hace falta.' : 'Mueve la tolerancia hasta que solo quede la prenda. Luego borra o recupera con el dedo o el mouse.'}</p><div class="recorte"></div><div class="controles">${ya ? '' : `<label>Tolerancia del fondo<input type="range" id="tol" min="4" max="110" value="${tol}"></label>`}<label>Tamaño del pincel<input type="range" id="rad" min="4" max="90" value="${radio}"></label></div><div class="acciones centro"><button type="button" class="boton" data-m="borrar" aria-pressed="true">Borrar</button><button type="button" class="boton" data-m="recuperar" aria-pressed="false">Recuperar</button><button type="button" class="boton" data-atras>Deshacer</button><button type="button" class="boton" data-original>Dejar con fondo</button></div>`, pie: `<button type="button" class="boton" data-cerrar>Cancelar</button><button type="button" class="boton principal" data-ok>Usar este recorte</button>` });
    d.classList.add('fijo'); $('.recorte', d).append(v); const g = I.pincel(v);
    const ver = () => { g.clearRect(0, 0, v.width, v.height); g.drawImage(act, 0, 0); };
    const copia = () => { const c = I.lienzo(act.width, act.height); I.pincel(c).drawImage(act, 0, 0); return c; };
    const recordar = () => { pasos.push(copia()); if (pasos.length > 12) pasos.shift(); act = copia(); };
    ver(); let pintando = false, ult = null, espera;
    const pt = (e) => { const b = v.getBoundingClientRect(); return [(e.clientX - b.left) * v.width / b.width, (e.clientY - b.top) * v.height / b.height, radio * v.width / Math.max(b.width, 1) * .6]; };
    const trazo = (a, b) => {
      const c = I.pincel(act); const m = I.lienzo(act.width, act.height), h = I.pincel(m); h.lineCap = 'round'; h.lineWidth = b[2] * 2; h.beginPath(); h.moveTo(a[0], a[1]); h.lineTo(b[0] + .01, b[1]); h.stroke();
      if (modo === 'borrar') { c.globalCompositeOperation = 'destination-out'; c.drawImage(m, 0, 0); } else { h.globalCompositeOperation = 'source-in'; h.drawImage(orig, 0, 0); c.globalCompositeOperation = 'source-over'; c.drawImage(m, 0, 0); }
      c.globalCompositeOperation = 'source-over'; ver();
    };
    v.onpointerdown = (e) => { e.preventDefault(); v.setPointerCapture(e.pointerId); recordar(); pintando = true; ult = pt(e); trazo(ult, ult); };
    v.onpointermove = (e) => { if (!pintando) return; const p = pt(e); trazo(ult, p); ult = p; };
    v.onpointerup = v.onpointercancel = () => { pintando = false; };
    $('#rad', d).oninput = (e) => { radio = +e.target.value; };
    if ($('#tol', d)) $('#tol', d).oninput = (e) => { tol = +e.target.value; clearTimeout(espera); espera = setTimeout(() => { act = I.quitarFondo(orig, tol, liso); pasos.length = 0; ver(); }, 90); };
    $$('[data-m]', d).forEach((b) => { b.onclick = () => { modo = b.dataset.m; $$('[data-m]', d).forEach((x) => x.setAttribute('aria-pressed', x === b)); }; });
    $('[data-atras]', d).onclick = () => { if (pasos.length) { act = pasos.pop(); ver(); } };
    $('[data-original]', d).onclick = () => { recordar(); I.pincel(act).drawImage(orig, 0, 0); ver(); };
    $('[data-ok]', d).onclick = () => { const s = I.ajustar(act); if (!s || s.width < 12 || s.height < 12) return KK.aviso('Se borró toda la prenda. Baja la tolerancia.', 'error'); res = s; d.close(); };
  });
}
