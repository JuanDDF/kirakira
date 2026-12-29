/* =====================================================================
   12b · SIMULADOR
   Foto realista del look, generada UNA vez y guardada para siempre.
   - La "huella" de un look = sus prendas + quién modela. Si ya existe una
     foto con esa huella, se muestra: no se vuelve a pedir ni se gasta cupo.
   - El generador es tu propio servidor gratuito (servidor/worker.js).
     Su dirección y su clave viven solo en este dispositivo.
   ===================================================================== */
{
  const KK = window.KK; const { esc, $, $$ } = KK; const A = KK.almacen;
  const CALIDAD = { rapida: 'Rápida (más de 50 al día)', detallada: 'Detallada (unas 4 al día)' };
  const ERRORES = {
    clave: 'La clave no coincide con la de tu servidor.', 'sin-clave': 'Al servidor le falta el secreto CLAVE (mínimo 12 caracteres).', 'sin-ai': 'Al servidor le falta el binding de Workers AI con el nombre AI.',
    cupo: 'Se acabó el cupo gratuito de hoy. Vuelve a las 7 p. m. de Colombia, cuando se renueva.', filtro: 'El filtro del modelo rechazó la imagen. Prueba con otra foto o con otras prendas.', tamano: 'Las fotos pesan demasiado.', vacio: 'El modelo no devolvió una imagen. Inténtalo otra vez.',
  };
  const TIPO = { tops: 'top', pantalones: 'trousers', jeans: 'jeans', faldas: 'skirt or shorts', vestidos: 'dress', chaquetas: 'jacket worn open over the top', zapatos: 'shoes', bolsos: 'bag', accesorios: 'accessory' };

  /* ---------- Huella y memoria ---------- */
  const resumen = (s) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of s) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  const grupo = (piezas) => resumen([...new Set(piezas.map((x) => x.prenda))].sort().join('|'));
  const quien = () => KK.modeloActual()?.id || 'muneca' + JSON.stringify(KK.ajustes().muneca);
  const huella = (piezas) => 's_' + grupo(piezas) + '_' + resumen(quien());
  const viva = (s) => s && !s.borrado && s.refs?.length ? s : null;

  // La foto exacta (mismas prendas y mismo modelo)
  KK.simulacionDe = (piezas) => viva(A.uno('simulaciones', huella(piezas)));
  // Para fichas de outfits: la más reciente con esas prendas, sin importar quién modela
  KK.simulacionParecida = (piezas) => { const g = grupo(piezas); return KK.simulacionDe(piezas) || A.todos('simulaciones').filter((s) => s.grupo === g && viva(s)).sort((a, b) => b.actualizado - a.actualizado)[0] || null; };
  KK.guardarSimulacion = async (piezas, ref, id = huella(piezas)) => {
    const antes = viva(A.uno('simulaciones', id)); const nombres = piezas.map((x) => KK.prenda(x.prenda)?.nombre).filter(Boolean);
    return A.guardar('simulaciones', { id, grupo: grupo(piezas), creado: antes?.creado || Date.now(), nombre: antes?.nombre || nombres.slice(0, 2).join(' + ') || 'Look', piezas: KK.copia(piezas), refs: [ref, ...(antes?.refs || [])], borrado: false });
  };

  /* ---------- Conexión ---------- */
  const conexion = () => KK.local.leer('generador', null) || { url: '', clave: '' };
  const lista = () => { const c = conexion(); return !KK.EN_CLAUDE && !!(c.url && c.clave); };
  const llamar = async (opciones = {}) => {
    const c = conexion(); const corte = new AbortController(); const reloj = setTimeout(() => corte.abort(), 150000);
    try {
      let r; try { r = await fetch(c.url, { ...opciones, signal: corte.signal, headers: { Authorization: 'Bearer ' + c.clave, ...opciones.headers } }); }
      catch { throw new Error(corte.signal.aborted ? 'El generador tardó demasiado. Inténtalo otra vez.' : 'No pude llegar a tu servidor. Revisa la dirección y tu internet.'); }
      const j = await r.json().catch(() => null);
      if (!r.ok || !j) throw new Error(ERRORES[j?.error] || 'El generador falló' + (j?.detalle ? ': ' + j.detalle : ` (código ${r.status}).`));
      return j;
    } finally { clearTimeout(reloj); }
  };

  /* ---------- Preparar las 4 imágenes que acepta el modelo (menos de 512 px) ---------- */
  const TOPE = 508;
  const cuadro = (w, h) => { const c = KK.imagen.lienzo(w, h), g = KK.imagen.pincel(c); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); return [c, g]; };
  const preparar = async (piezas) => {
    const real = !!KK.modeloActual(); const cuerpo = await KK.figuraALienzo([], { alto: 1800 }); const salen = [];
    { const [c, g] = cuadro(300, TOPE), w = TOPE * 4 / 9; g.drawImage(cuerpo, (300 - w) / 2, 0, w, TOPE); salen.push(c); }
    // Con tu foto, una imagen extra va solo a la cara para que se parezca más a ti
    if (real) { const [c, g] = cuadro(457, TOPE); g.drawImage(cuerpo, 220, 30, 360, 400, 0, 0, 457, TOPE); salen.push(c); }
    const l = piezas.map((x) => KK.prenda(x.prenda)).filter(Boolean); const huecos = Math.min(4 - salen.length, l.length);
    for (let h = 0; h < huecos; h++) {
      const g0 = l.filter((_, i) => i % huecos === h), col = Math.ceil(Math.sqrt(g0.length)), fil = Math.ceil(g0.length / col), [c, g] = cuadro(TOPE, TOPE), cw = TOPE / col, ch = TOPE / fil;
      for (const [i, p] of g0.entries()) { const im = await KK.imagen.cargar(await A.url(p.fotos.frente)); const k = Math.min((cw - 16) / im.naturalWidth, (ch - 16) / im.naturalHeight), w = im.naturalWidth * k, a = im.naturalHeight * k; g.drawImage(im, (i % col) * cw + (cw - w) / 2, Math.floor(i / col) * ch + (ch - a) / 2, w, a); }
      salen.push(c);
    }
    const ropa = l.map((p) => `${TIPO[p.categoria] || 'garment'} "${p.nombre}"${p.colores?.length ? ` (colors ${p.colores.slice(0, 3).join(', ')})` : ''}`).join('; ');
    const prompt = `${real ? 'Photorealistic full-body fashion photo of the same person shown in the first image. The second image is a close-up of their face: keep the same face, hairstyle, skin tone and body shape.' : 'Polished full-body fashion illustration of the same adult character shown in the first image, keeping the face, hairstyle and skin tone.'} They are fully dressed, wearing exactly the garments shown in the remaining reference images: ${ropa}. Replace the clothes from the first image. Match each garment's color, print, length and shape, with natural fabric folds and fit. One person only, standing, front view, head to shoes visible, plain light background, soft studio light, no text.`;
    const f = new FormData(); f.append('prompt', prompt);
    for (const [i, c] of salen.entries()) f.append('input_image_' + i, await KK.imagen.aBlob(c, 'image/jpeg', .92), i + '.jpg');
    return f;
  };
  const aImagen = async (b64) => { const t = Uint8Array.from(atob(b64), (x) => x.charCodeAt(0)); const c = await KK.imagen.abrir(new Blob([t], { type: t[0] === 0x89 ? 'image/png' : 'image/jpeg' }), 1600); return KK.imagen.aBlob(c, 'image/webp', .9); };

  /* ---------- Pantallas ---------- */
  let ocupado = false;
  KK.nuevaSimulacion = (piezas0) => {
    const piezas = KK.copia(piezas0), id = huella(piezas);
    if (!lista()) {
      if (KK.EN_CLAUDE) return KK.acciones.estudio();
      const d = KK.dialogo({ titulo: 'Simular este look', icono: 'camara', ancho: 480, cuerpo: '<p>Conecta tu generador gratuito una sola vez y la foto saldrá aquí mismo. También puedes hacerla en Gemini o ChatGPT y traerla.</p>', pie: '<button type="button" class="boton" data-mano>Con Gemini o ChatGPT</button><button type="button" class="boton principal" data-con>Conectar generador</button>' });
      $('[data-mano]', d).onclick = () => { d.close(); KK.acciones.estudio(); }; $('[data-con]', d).onclick = () => { d.close(); KK.ir('ajustes'); setTimeout(() => $('#sim-url')?.focus(), 80); }; return;
    }
    const real = !!KK.modeloActual();
    const d = KK.dialogo({ titulo: 'Simular este look', icono: 'camara', ancho: 480, cuerpo: `<div data-zona>${KK.fichas('cal', CALIDAD, [KK.local.leer('calidad', 'rapida')], true)}<p>${real ? 'Se envían tu foto y las prendas a tu servidor de Cloudflare.' : 'Vas a simular sobre la muñeca. Para verte tú, agrega tu foto en Ajustes y elígela en "Sobre".'}</p><p class="pista">Queda guardada: la próxima vez que armes este look aparece al instante y sin gastar cupo.</p></div>`, pie: '<button type="button" class="boton" data-mano>Con Gemini o ChatGPT</button><button type="button" class="boton principal" data-ok>Simular</button>' });
    $('[data-mano]', d).onclick = () => { d.close(); KK.acciones.estudio(); };
    $('[data-ok]', d).onclick = async (e) => {
      if (ocupado) return KK.aviso('Ya hay una simulación en camino'); ocupado = true;
      const cal = KK.marcadas(d, 'cal')[0] || 'rapida'; KK.local.poner('calidad', cal); e.currentTarget.disabled = true; $('[data-mano]', d).disabled = true;
      const zona = $('[data-zona]', d), previo = zona.innerHTML; zona.innerHTML = '<div class="revelando" role="status"><i></i><p>Revelando tu foto. Puedes cerrar esta ventana: te aviso cuando esté.</p></div>';
      try {
        const r = await llamar({ method: 'POST', body: await preparar(piezas), headers: { 'X-Calidad': cal } });
        await KK.guardarSimulacion(piezas, await A.guardarImagen(await aImagen(r.image)), id);
        const abierta = d.open; if (abierta) { d.close(); KK.verSimulacion(id); } else KK.aviso('Tu simulación está en Favoritos');
      } catch (x) { KK.reportar(x); if (d.open) { zona.innerHTML = previo; $('[data-ok]', d).disabled = false; $('[data-mano]', d).disabled = false; } } finally { ocupado = false; }
    };
  };

  KK.verSimulacion = (id) => {
    const s = viva(A.uno('simulaciones', id)); if (!s) return; let i = 0;
    const d = KK.dialogo({ titulo: s.nombre, icono: 'camara', ancho: 640, cuerpo: `<div class="ficha-prenda"><div><div class="vista-ia"><img alt="${esc(s.nombre)}" data-ref="${esc(s.refs[0])}"></div>${s.refs.length > 1 ? `<div class="versiones">${s.refs.map((r, n) => `<button type="button" data-n="${n}" aria-pressed="${!n}" aria-label="Versión ${s.refs.length - n}"><img alt="" data-ref="${esc(r)}"></button>`).join('')}</div>` : ''}</div><div>${KK.campo('sn', 'Nombre', s.nombre, 'maxlength="60"')}<ul class="lleva">${s.piezas.map((x) => KK.prenda(x.prenda)).filter(Boolean).map((p) => `<li><span><img alt="" data-ref="${esc(p.fotos.frente)}"><span>${esc(p.nombre)}${p.estado === 'deseo' ? ' (por comprar)' : ''}</span></span></li>`).join('')}</ul><p class="pista">Es una aproximación: el ajuste real de la prenda puede cambiar.</p></div></div>`, pie: `<button type="button" class="boton" data-tirar>${KK.icono('papelera', 20)}<span>Tirar</span></button><button type="button" class="boton" data-bajar>${KK.icono('guardar', 20)}<span>Descargar</span></button><button type="button" class="boton" data-otra>Otra versión</button><button type="button" class="boton principal" data-probar>${KK.icono('probador', 20)}<span>Abrir en el probador</span></button>` });
    const seguro = (f) => async (e) => { try { await f(e); } catch (x) { KK.reportar(x); } };
    $$('[data-n]', d).forEach((b) => { b.onclick = () => { i = +b.dataset.n; $('.vista-ia img', d).dataset.ref = s.refs[i]; $$('[data-n]', d).forEach((q) => q.setAttribute('aria-pressed', q === b)); }; });
    $('#sn', d).onchange = seguro((e) => A.guardar('simulaciones', { ...A.uno('simulaciones', id), nombre: e.target.value.trim() || s.nombre }));
    $('[data-bajar]', d).onclick = seguro(async () => { const im = await KK.imagen.cargar(await A.url(s.refs[i])); const c = KK.imagen.lienzo(im.naturalWidth, im.naturalHeight); KK.imagen.pincel(c).drawImage(im, 0, 0); await KK.descargar(await KK.imagen.aBlob(c, 'image/png'), 'simulacion.png'); });
    $('[data-tirar]', d).onclick = seguro(async () => { d.close(); const x = A.uno('simulaciones', id); await A.tirar('simulaciones', x); KK.aviso('A la papelera', 'ok', () => A.recuperar('simulaciones', x)); });
    $('[data-otra]', d).onclick = () => { d.close(); KK.abrirProbador({ piezas: s.piezas }); KK.nuevaSimulacion(s.piezas); };
    $('[data-probar]', d).onclick = () => { d.close(); KK.abrirProbador({ piezas: s.piezas }); };
  };

  KK.ventanaGenerador = () => {
    const c = conexion();
    return KK.ventana({ titulo: 'Simulador con IA', icono: 'camara', cuerpo: KK.EN_CLAUDE ? '<p>Dentro de Claude no se puede conectar un generador. Funciona en tu copia publicada en GitHub Pages; aquí puedes traer las fotos hechas en Gemini o ChatGPT.</p>' : `<p>Conecta tu servidor gratuito de Cloudflare. Los pasos están en LEEME.md.</p>${KK.campo('sim-url', 'Dirección del servidor', c.url, 'type="url" placeholder="https://kirakira.tu-usuario.workers.dev" autocomplete="off"')}${KK.campo('sim-clave', 'Clave', c.clave, 'type="password" autocomplete="off"')}<div class="acciones">${KK.boton('Crear clave', 'sim-crear')}${KK.boton('Copiar clave', 'sim-copiar')}${KK.boton('Guardar y probar', 'sim-probar', { clase: 'principal' })}</div><p class="pista">Ambas quedan solo en este dispositivo y no van en el respaldo.</p>` });
  };
  const apuntar = () => KK.local.poner('generador', { url: $('#sim-url').value.trim(), clave: $('#sim-clave').value.trim() });
  Object.assign(KK.acciones, {
    simular: () => { const p = KK.lookActual(); if (!p.length) return KK.aviso('Primero arma un look', 'error'); const s = KK.simulacionDe(p); return s ? KK.verSimulacion(s.id) : KK.nuevaSimulacion(p); },
    'ver-sim': (el) => KK.verSimulacion(el.dataset.id),
    'sim-crear': () => { const t = new Uint8Array(18); crypto.getRandomValues(t); $('#sim-clave').value = [...t].map((x) => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join(''); apuntar(); return KK.copiarTexto($('#sim-clave').value); },
    'sim-copiar': () => $('#sim-clave').value ? KK.copiarTexto($('#sim-clave').value) : KK.aviso('Primero crea una clave', 'error'),
    'sim-probar': async () => { const u = $('#sim-url').value.trim(); if (!/^https:\/\//.test(KK.urlSegura(u)) && !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(u)) return KK.aviso('La dirección debe empezar por https://', 'error'); if ($('#sim-clave').value.trim().length < 12) return KK.aviso('La clave necesita al menos 12 caracteres', 'error'); apuntar(); await llamar(); KK.aviso('Conectado. Ya puedes simular desde el probador'); },
  });
}
