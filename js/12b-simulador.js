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
  const CALIDAD = { rapida: 'Rápida (gasta poco)', detallada: 'Detallada (gasta unas 12 veces más)' };
  const ERRORES = {
    clave: 'La clave no coincide con la de tu servidor.', 'sin-clave': 'Al servidor le falta el secreto CLAVE (mínimo 12 caracteres).', 'sin-ai': 'Al servidor le falta el binding de Workers AI con el nombre AI.',
    cupo: 'Se acabó el cupo gratuito de hoy. Vuelve a las 7 p. m. de Colombia, cuando se renueva.', filtro: 'El filtro del modelo rechazó la imagen. Prueba con otra foto o con otras prendas.', tamano: 'Las fotos pesan demasiado.', vacio: 'El modelo no devolvió una imagen. Inténtalo otra vez.',
  };
  const TIPO = { tops: 'top', pantalones: 'trousers', jeans: 'jeans', faldas: 'skirt or shorts', vestidos: 'dress', chaquetas: 'jacket worn open over the top', medias: 'socks', zapatos: 'shoes', bolsos: 'bag', accesorios: 'accessory' };

  const LARGO = { corto: 'short length, above the knee', medio: 'midi length, between knee and mid-calf', largo: 'full length, down to the ankles' };
  const TELA = { algodon: 'cotton', lino: 'linen', denim: 'denim', punto: 'knit wool', cuero: 'leather', seda: 'silk satin', nylon: 'nylon and elastane', sintetico: 'synthetic fabric' };

  /* ---------- Medidor de cupo (estimado, cuenta lo generado en este dispositivo) ---------- */
  // Tarifa oficial de Cloudflare en neuronas: [por imagen creada (se cobra mínimo 1 megapíxel), por megapíxel de cada foto enviada]
  // https://developers.cloudflare.com/workers-ai/platform/pricing/  (revisada en diciembre de 2026)
  const CUPO = 10000, TARIFA = { rapida: [104.2, 21.48], detallada: [1363.64, 181.82] };
  const costo = (cal, mp = .8) => TARIFA[cal][0] + TARIFA[cal][1] * mp; // un look típico envía unos 0,8 megapíxeles
  const megas = (l) => l.reduce((s, c) => s + c.width * c.height, 0) / 1048576;
  /* Cada dispositivo anota SOLO su gasto en un registro propio que viaja con tu cuenta, y el total es la suma:
     así dos equipos nunca se pisan el número. El día es el de Cloudflare (UTC). */
  const hoy = () => new Date().toISOString().slice(0, 10);
  const esteEquipo = () => { let id = KK.local.leer('equipo', null); if (!id) { id = KK.id('cupo'); KK.local.poner('equipo', id); } return id; };
  const anotados = () => A.todos('ajustes').filter((r) => r.id.startsWith('cupo_') && r.dia === hoy());
  const gastado = () => KK.limitar(anotados().reduce((s, r) => s + (r.n || 0), 0), 0, CUPO);
  const anotar = (n) => A.guardar('ajustes', { id: esteEquipo(), dia: hoy(), n }).catch((e) => console.warn('No se anotó el cupo', e)); // nunca debe tumbar una simulación
  const mio = () => anotados().find((r) => r.id === esteEquipo())?.n || 0;
  const gastar = (n) => anotar(mio() + n);
  const fijarTotal = (n) => anotar(mio() + n - gastado());
  // Lo que se había contado antes de sincronizar el cupo
  KK.migrarCupo = () => { const c = KK.local.leer('cupo', null); if (!c) return; KK.local.poner('cupo', null); if (c.dia === hoy() && c.n > 0) gastar(c.n); };
  const refrescarCupo = () => $$('.cupo').forEach((e) => { e.outerHTML = KK.medidorCupo(); });
  KK.oir('datos-remotos', refrescarCupo);
  KK.medidorCupo = () => { const q = CUPO - gastado(); return `<div class="cupo"><span>Cupo de hoy: ${Math.round(q / CUPO * 100)} % libre (${Math.round(gastado()).toLocaleString('es')} de 10.000 neuronas)</span><meter min="0" max="${CUPO}" value="${q}"></meter><small>Te alcanza para unas ${Math.floor(q / costo('rapida'))} rápidas o ${Math.floor(q / costo('detallada'))} detalladas. ${KK.hayCuenta?.() ? 'Suma lo de todos tus dispositivos con esta cuenta.' : 'Cuenta solo este dispositivo: inicia sesión para sumarlos todos.'} Se renueva a las 7 p. m.</small></div>`; };

  /* ---------- Huella y memoria ---------- */
  const resumen = (s) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of s) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  const grupo = (piezas) => resumen([...new Set(piezas.map((x) => x.prenda))].sort().join('|'));
  const quien = (pein) => KK.modeloActual(pein)?.id || 'muneca' + JSON.stringify(KK.munecaCon(pein));
  const huella = (piezas, pein) => 's_' + grupo(piezas) + '_' + resumen(quien(pein));
  const viva = (s) => s && !s.borrado && s.refs?.length ? s : null;

  // La foto exacta (mismas prendas y mismo modelo)
  KK.simulacionDe = (piezas, pein) => viva(A.uno('simulaciones', huella(piezas, pein)));
  // Para fichas de outfits: la más reciente con esas prendas, sin importar quién modela.
  // Si el outfit pide un peinado, no sirve una simulación con otro; una foto tuya de verdad sí
  const sirve = (s, pein) => !pein || s.peinado === pein || Object.values(s.origenes || {}).includes('puesto');
  KK.simulacionParecida = (piezas, pein) => { const g = grupo(piezas); return KK.simulacionDe(piezas, pein) || A.todos('simulaciones').filter((s) => s.grupo === g && viva(s) && sirve(s, pein)).sort((a, b) => b.actualizado - a.actualizado)[0] || null; };
  KK.guardarSimulacion = async (piezas, ref, id, origen = 'ia', pein = '', detalles) => {
    id ||= huella(piezas, pein);
    const antes = viva(A.uno('simulaciones', id)); const nombres = piezas.map((x) => KK.prenda(x.prenda)?.nombre).filter(Boolean);
    return A.guardar('simulaciones', { id, grupo: grupo(piezas), creado: antes?.creado || Date.now(), nombre: antes?.nombre || nombres.slice(0, 2).join(' + ') || 'Look', piezas: KK.copia(piezas), peinado: pein || antes?.peinado || '', detalles: detalles ?? antes?.detalles ?? '', refs: [ref, ...(antes?.refs || [])], origenes: { ...(antes?.origenes || {}), [ref]: origen }, borrado: false });
  };

  /* ---------- Foto propia: puesta de verdad o hecha en otra página. No gasta cupo ---------- */
  const ORIGEN = { puesto: 'Me lo puse', otra: 'Hecha en otra página' };
  KK.subirFotoLook = (piezas0 = [], id = '', pein = '') => {
    let piezas = KK.copia(piezas0).filter((x) => KK.prenda(x.prenda)), foto = null;
    const d = KK.dialogo({ titulo: 'Subir mi look', icono: 'camara', ancho: 620, cuerpo: `<button type="button" class="toma-foto ancha" data-foto aria-label="Elegir la foto del look">${KK.icono('camara', 48)}</button><p class="sub">¿Qué foto es?</p>${KK.fichas('or', ORIGEN, ['puesto'], true)}<div data-dia>${KK.campo('lk-dia', '¿Qué día te lo pusiste?', KK.fecha(), `type="date" max="${KK.fecha()}"`)}</div><p class="sub">¿Qué prendas lleva?</p><p class="pista">Toca las que ya tienes en tu clóset. Si falta una, agrégala como prenda individual.</p><div class="elige"></div><div class="acciones"><button type="button" class="boton" data-nueva>${KK.icono('mas', 20)}<span>Prenda nueva</span></button></div>`, pie: `<button type="button" class="boton" data-cerrar>Cancelar</button><button type="button" class="boton principal" data-listo>${KK.icono('guardar', 20)}<span>Guardar look</span></button>` });
    d.classList.add('fijo');
    const pintar = () => {
      const en = new Set(piezas.map((x) => x.prenda));
      const l = KK.prendas().sort((a, b) => en.has(b.id) - en.has(a.id));
      $('.elige', d).innerHTML = l.map((p) => `<button type="button" class="percha" data-p="${esc(p.id)}" aria-pressed="${en.has(p.id)}" aria-label="${esc(p.nombre)}" title="${esc(p.nombre)}"><img alt="" loading="lazy" data-ref="${esc(p.fotos.frente)}"></button>`).join('');
    };
    $('.elige', d).onclick = (e) => { const b = e.target.closest('[data-p]'); if (!b) return; const p = KK.prenda(b.dataset.p); piezas = piezas.some((x) => x.prenda === p.id) ? piezas.filter((x) => x.prenda !== p.id) : KK.ponerPieza(piezas, p); pintar(); };
    $$('input[name="or"]', d).forEach((i) => { i.onchange = () => { $('[data-dia]', d).hidden = i.value !== 'puesto'; }; });
    $('[data-foto]', d).onclick = async (e) => {
      const caja = e.currentTarget;
      try { const f = await KK.elegirArchivo(); if (!f) return; foto = await KK.imagen.abrir(f, 1600); caja.replaceChildren(Object.assign(new Image(), { src: foto.toDataURL('image/jpeg', .85), alt: 'Foto del look' })); } catch (x) { KK.reportar(x); }
    };
    $('[data-nueva]', d).onclick = () => KK.editorPrenda(null, { estado: 'closet', fotoLook: foto, alGuardar: (r) => { piezas = KK.ponerPieza(piezas, KK.prenda(r.id) || r); pintar(); } });
    $('[data-listo]', d).onclick = async (e) => {
      const boton = e.currentTarget;
      if (!foto) return KK.aviso('Falta la foto del look', 'error');
      if (!piezas.length) return KK.aviso('Marca o agrega al menos una prenda', 'error');
      boton.disabled = true;
      try {
        const origen = KK.marcadas(d, 'or')[0] || 'puesto', dia = $('#lk-dia', d).value || KK.fecha();
        const igual = id && huella(piezas) === huella(piezas0); const destino = igual ? id : huella(piezas, pein);
        const ref = await A.guardarImagen(await KK.imagen.aBlob(foto, 'image/webp', .9));
        await KK.guardarSimulacion(piezas, ref, destino, origen, pein);
        if (origen === 'puesto') { // cuenta como usado en la agenda; si ese día ya tenía un uso, se suman las prendas
          const antes = A.uno('agenda', dia); const ya = antes && !antes.borrado && antes.usado ? antes.piezas : [];
          await A.guardar('agenda', { id: dia, piezas: [...ya, ...piezas.filter((x) => !ya.some((y) => y.prenda === x.prenda))], usado: true, borrado: false });
        }
        $$('dialog[open]').forEach((x) => x.close()); KK.verSimulacion(destino); KK.aviso(origen === 'puesto' ? 'Look guardado y anotado en tu agenda' : 'Look guardado');
      } catch (x) { boton.disabled = false; KK.reportar(x); }
    };
    pintar();
  };
  const etiqueta = (s, ref) => ({ ...ORIGEN, ia: 'Simulada con IA' })[s.origenes?.[ref]] || 'Simulada con IA';
  // Para "Simular": la foto exacta; si no hay, una tuya puesta de verdad con las mismas prendas
  const guardada = (piezas, pein) => { const s = KK.simulacionParecida(piezas, pein); return s && (s.id === huella(piezas, pein) || s.refs.some((r) => s.origenes?.[r] === 'puesto')) ? s : null; };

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
  const preparar = async (piezas, pein, detalles = '') => {
    const real = !!KK.modeloActual();
    // La muñeca va ya vestida para que el modelo copie el corte y el largo; tu foto va sola para no tapar tu cuerpo con recortes
    const cuerpo = await KK.figuraALienzo(real ? [] : piezas, { alto: 1800, peinado: pein }); const salen = [];
    { const [c, g] = cuadro(300, TOPE), w = TOPE * 4 / 9; g.drawImage(cuerpo, (300 - w) / 2, 0, w, TOPE); salen.push(c); }
    // Con tu foto, una imagen extra va solo a la cara para que se parezca más a ti
    if (real) { const [c, g] = cuadro(457, TOPE); g.drawImage(cuerpo, 220, 30, 360, 400, 0, 0, 457, TOPE); salen.push(c); }
    const l = piezas.map((x) => KK.prenda(x.prenda)).filter(Boolean); const huecos = Math.min(4 - salen.length, l.length);
    for (let h = 0; h < huecos; h++) {
      const g0 = l.filter((_, i) => i % huecos === h), col = Math.ceil(Math.sqrt(g0.length)), fil = Math.ceil(g0.length / col), [c, g] = cuadro(TOPE, TOPE), cw = TOPE / col, ch = TOPE / fil;
      for (const [i, p] of g0.entries()) { const im = await KK.imagen.cargar(await A.url(p.fotos.frente)); const k = Math.min((cw - 16) / im.naturalWidth, (ch - 16) / im.naturalHeight), w = im.naturalWidth * k, a = im.naturalHeight * k; g.drawImage(im, (i % col) * cw + (cw - w) / 2, Math.floor(i / col) * ch + (ch - a) / 2, w, a); }
      salen.push(c);
    }
    const ropa = l.map((p) => `${KK.tipoDe(p) ? KK.tipoDe(p)[1] + (p.categoria === 'chaquetas' ? ' worn open over the top' : '') : TIPO[p.categoria] || 'garment'} "${p.nombre}"${p.categoria === 'medias' ? `${p.disenos?.length ? `, ${p.disenos.map((x) => KK.DISENOS[x]?.[1]).filter(Boolean).join(', ')}` : ''}, worn on both legs, going into the shoes and under any skirt or trousers${KK.transparencia(p) < 1 ? ', see-through so the skin shows softly' : ''}` : ''}${p.colores?.length ? ` (colors ${p.colores.slice(0, 3).join(', ')})` : ''}${p.tela ? `, made of ${TELA[p.tela]}` : ''}${p.largo && KK.CON_LARGO.includes(p.categoria) ? `, ${LARGO[p.largo]}` : ''}`).join('; ');
    const prompt = `${real ? 'Photorealistic full-body fashion photo of the same person shown in the first image. The second image is a close-up of their face: keep the same face, hairstyle, skin tone and body shape.' : 'Polished full-body fashion illustration of the same adult character wearing the same outfit as in the first image. Keep the face, hairstyle and skin tone, and keep the silhouette, cut and length of every garment as drawn there.'} They are fully dressed, wearing exactly the garments shown in the remaining reference images: ${ropa}. ${real ? 'Replace the clothes from the first image. ' : ''}Match each garment's color, print, length, width and shape, with natural fabric folds and fit. Wide or full-length trousers stay wide and full-length, falling over the shoes. ${detalles ? `Important styling details requested by the user, follow them carefully: ${detalles.replace(/[.\s]+$/, '')}. Apart from those details, do not tuck, cuff, shorten or restyle anything.` : 'Do not tuck, cuff, shorten or restyle anything.'} One person only, standing, front view, head to shoes visible, soft even studio light, no text. The whole background, wall and floor alike, is one solid flat color ${KK.fondoSim()}, seamless and uniform from edge to edge, with only a faint contact shadow under the shoes.`;
    return { prompt, imagenes: salen };
  };
  // Un solo camino hacia el servidor para looks y prendas: pide, descuenta del cupo y devuelve la imagen
  const generar = async (prompt, imagenes, cal) => {
    const f = new FormData(); f.append('prompt', prompt);
    for (const [i, c] of imagenes.entries()) f.append('input_image_' + i, await KK.imagen.aBlob(c, 'image/jpeg', .92), i + '.jpg');
    try { const r = await llamar({ method: 'POST', body: f, headers: { 'X-Calidad': cal } }); gastar(costo(cal, megas(imagenes))); return await aLienzo(r.image); }
    catch (x) { if (x.message === ERRORES.cupo) gastar(CUPO); throw x; }
  };
  KK.generador = { lista, pedir: generar, CALIDAD };
  const aLienzo = async (b64) => { const t = Uint8Array.from(atob(b64), (x) => x.charCodeAt(0)); return KK.imagen.abrir(new Blob([t], { type: t[0] === 0x89 ? 'image/png' : 'image/jpeg' }), 1600); };

  /* ---------- Pantallas ---------- */
  let ocupado = false;
  KK.nuevaSimulacion = (piezas0, pein = '') => {
    const piezas = KK.copia(piezas0), id = huella(piezas, pein);
    if (!lista()) {
      const d = KK.dialogo({ titulo: 'Foto de este look', icono: 'camara', ancho: 520, cuerpo: `<p>${KK.EN_CLAUDE ? 'Sube una foto tuya o genérala en Gemini o ChatGPT.' : 'Sube una foto, genérala en Gemini o ChatGPT, o conecta tu generador gratuito.'}</p>`, pie: `<button type="button" class="boton principal" data-subir>Subir mi foto</button><button type="button" class="boton" data-mano>Con Gemini o ChatGPT</button>${KK.EN_CLAUDE ? '' : '<button type="button" class="boton" data-con>Conectar generador</button>'}` });
      $('[data-subir]', d).onclick = () => { d.close(); KK.subirFotoLook(piezas, id, pein); };
      $('[data-mano]', d).onclick = () => { d.close(); KK.acciones.estudio(); };
      if (!KK.EN_CLAUDE) $('[data-con]', d).onclick = () => { d.close(); KK.ir('ajustes'); setTimeout(() => $('#sim-url')?.focus(), 80); }; return;
    }
    KK.sincronizar?.(); // trae el gasto de tus otros dispositivos
    const real = !!KK.modeloActual(pein);
    const antes = KK.simulacionDe(piezas, pein)?.detalles || ''; // al pedir otra versión, se parte de lo que ya escribiste
    const d = KK.dialogo({ titulo: 'Simular este look', icono: 'camara', ancho: 480, cuerpo: `<div data-zona>${KK.fichas('cal', CALIDAD, [KK.local.leer('calidad', 'rapida')], true)}${KK.medidorCupo()}<label class="campo"><span>Detalles que debe respetar (opcional)</span><textarea id="sim-det" rows="3" maxlength="300" placeholder="Camisa metida por dentro, chaqueta abierta, medias visibles sobre las botas">${esc(antes)}</textarea></label><details class="ayuda"><summary>Ver el prompt que se envía</summary><textarea readonly rows="9" aria-label="Prompt" data-prompt></textarea></details><p>${real ? 'Se envían tu foto y las prendas a tu servidor de Cloudflare.' : 'Vas a simular sobre la muñeca. Para verte tú, agrega tu foto en Ajustes y elígela en "Sobre".'}</p><p class="pista">Queda guardada: la próxima vez que armes este look aparece al instante y sin gastar cupo.</p></div>`, pie: '<button type="button" class="boton" data-subir>Subir mi foto</button><button type="button" class="boton" data-mano>Con Gemini o ChatGPT</button><button type="button" class="boton principal" data-ok>Simular</button>' });
    $('[data-subir]', d).onclick = () => { d.close(); KK.subirFotoLook(piezas, id, pein); };
    $('[data-mano]', d).onclick = () => { d.close(); KK.acciones.estudio(); };
    const detalles = () => $('#sim-det', d).value.trim();
    const verPrompt = async () => { try { if ($('details', d).open) $('[data-prompt]', d).value = (await preparar(piezas, pein, detalles())).prompt; } catch (x) { KK.reportar(x); } };
    $('details', d).addEventListener('toggle', verPrompt); $('#sim-det', d).addEventListener('change', verPrompt);
    $('[data-ok]', d).onclick = async (e) => {
      if (ocupado) return KK.aviso('Ya hay una simulación en camino'); ocupado = true;
      const cal = KK.marcadas(d, 'cal')[0] || 'rapida'; KK.local.poner('calidad', cal); e.currentTarget.disabled = true; $('[data-mano]', d).disabled = true;
      // El formulario solo se esconde: si algo falla, lo que escribiste sigue ahí
      const zona = $('[data-zona]', d), det = detalles(); zona.hidden = true; zona.insertAdjacentHTML('afterend', '<div class="revelando" role="status"><i></i><p>Revelando tu foto. Puedes cerrar esta ventana: te aviso cuando esté.</p></div>');
      try {
        const p = await preparar(piezas, pein, det); const foto = KK.imagen.fondoParejo(await generar(p.prompt, p.imagenes, cal), KK.fondoSim());
        await KK.guardarSimulacion(piezas, await A.guardarImagen(await KK.imagen.aBlob(foto, 'image/webp', .9)), id, 'ia', pein, det);
        const abierta = d.open; if (abierta) { d.close(); KK.verSimulacion(id); } else KK.aviso('Tu simulación está en Favoritos');
      } catch (x) { KK.reportar(x); if (d.open) { $('.revelando', d)?.remove(); zona.hidden = false; $('[data-ok]', d).disabled = false; $('[data-mano]', d).disabled = false; } } finally { ocupado = false; }
    };
  };

  KK.verSimulacion = (id) => {
    const s = viva(A.uno('simulaciones', id)); if (!s) return; let i = 0;
    const d = KK.dialogo({ titulo: s.nombre, icono: 'camara', ancho: 640, cuerpo: `<div class="ficha-prenda"><div><div class="vista-ia"><img alt="${esc(s.nombre)}" data-ref="${esc(s.refs[0])}"></div>${s.refs.length > 1 ? `<div class="versiones">${s.refs.map((r, n) => `<button type="button" data-n="${n}" aria-pressed="${!n}" aria-label="Versión ${s.refs.length - n}"><img alt="" data-ref="${esc(r)}"></button>`).join('')}</div>` : ''}<p class="pista" data-origen>${etiqueta(s, s.refs[0])}</p>${s.detalles ? `<p class="pista">Detalles pedidos: ${esc(s.detalles)}</p>` : ''}</div><div>${KK.campo('sn', 'Nombre', s.nombre, 'maxlength="60"')}<ul class="lleva">${s.piezas.map((x) => KK.prenda(x.prenda)).filter(Boolean).map((p) => `<li><span><img alt="" data-ref="${esc(p.fotos.frente)}"><span>${esc(p.nombre)}${p.estado === 'deseo' ? ' (por comprar)' : ''}</span></span></li>`).join('')}</ul><p class="pista">Es una aproximación: el ajuste real de la prenda puede cambiar.</p></div></div>`, pie: `<button type="button" class="boton" data-tirar>${KK.icono('papelera', 20)}<span>Tirar</span></button><button type="button" class="boton" data-bajar>${KK.icono('guardar', 20)}<span>Descargar</span></button><button type="button" class="boton" data-subir>Subir foto</button><button type="button" class="boton" data-fondo>Emparejar fondo</button><button type="button" class="boton" data-otra>Otra versión</button><button type="button" class="boton principal" data-probar>${KK.icono('probador', 20)}<span>Abrir en el probador</span></button>` });
    const seguro = (f) => async (e) => { try { await f(e); } catch (x) { KK.reportar(x); } };
    $$('[data-n]', d).forEach((b) => { b.onclick = () => { i = +b.dataset.n; $('.vista-ia img', d).dataset.ref = s.refs[i]; $('[data-origen]', d).textContent = etiqueta(s, s.refs[i]); $$('[data-n]', d).forEach((q) => q.setAttribute('aria-pressed', q === b)); }; });
    $('#sn', d).onchange = seguro((e) => A.guardar('simulaciones', { ...A.uno('simulaciones', id), nombre: e.target.value.trim() || s.nombre }));
    $('[data-bajar]', d).onclick = seguro(async () => { const im = await KK.imagen.cargar(await A.url(s.refs[i])); const c = KK.imagen.lienzo(im.naturalWidth, im.naturalHeight); KK.imagen.pincel(c).drawImage(im, 0, 0); await KK.descargar(await KK.imagen.aBlob(c, 'image/png'), 'simulacion.png'); });
    $('[data-tirar]', d).onclick = seguro(async () => { d.close(); const x = A.uno('simulaciones', id); await A.tirar('simulaciones', x); KK.aviso('A la papelera', 'ok', () => A.recuperar('simulaciones', x)); });
    // Para fotos ya guardadas: no gasta cupo y la versión anterior se conserva
    $('[data-fondo]', d).onclick = seguro(async () => {
      const im = await KK.imagen.cargar(await A.url(s.refs[i])), c = KK.imagen.lienzo(im.naturalWidth, im.naturalHeight); KK.imagen.pincel(c).drawImage(im, 0, 0);
      const p = KK.imagen.fondoParejo(c, KK.fondoSim()); if (p === c) return KK.aviso('En esta foto no pude separar bien el fondo. Prueba con Otra versión.', 'error');
      await KK.guardarSimulacion(s.piezas, await A.guardarImagen(await KK.imagen.aBlob(p, 'image/webp', .9)), id, s.origenes?.[s.refs[i]] || 'ia'); d.close(); KK.verSimulacion(id); KK.aviso('Fondo parejo. La versión anterior sigue guardada');
    });
    $('[data-subir]', d).onclick = () => { d.close(); KK.subirFotoLook(s.piezas, id, s.peinado); };
    $('[data-otra]', d).onclick = () => { d.close(); KK.abrirProbador({ piezas: s.piezas, peinado: s.peinado }); KK.nuevaSimulacion(s.piezas, s.peinado); };
    $('[data-probar]', d).onclick = () => { d.close(); KK.abrirProbador({ piezas: s.piezas, peinado: s.peinado }); };
  };

  KK.ventanaGenerador = () => {
    const c = conexion();
    return KK.ventana({ titulo: 'Simulador con IA', icono: 'camara', cuerpo: KK.EN_CLAUDE ? '<p>Dentro de Claude no se puede conectar un generador. Funciona en tu copia publicada en GitHub Pages; aquí puedes traer las fotos hechas en Gemini o ChatGPT.</p>' : `${KK.medidorCupo()}<div class="acciones">${KK.boton('Corregir con el dato de Cloudflare', 'cupo-real')}</div><p class="sub">Fondo de las simulaciones</p><div class="tonos">${Object.entries(KK.FONDOS_SIM).map(([k, [n, h]]) => `<button type="button" data-accion="fondo-sim" data-k="${k}" aria-pressed="${KK.fondoSim() === h}" aria-label="${n}" title="${n}" style="background:${h}"></button>`).join('')}</div><p>Conecta tu servidor gratuito de Cloudflare. Los pasos están en LEEME.md.</p>${KK.campo('sim-url', 'Dirección del servidor', c.url, 'type="url" placeholder="https://kirakira.tu-usuario.workers.dev" autocomplete="off"')}${KK.campo('sim-clave', 'Clave', c.clave, 'type="password" autocomplete="off"')}<div class="acciones">${KK.boton('Crear clave', 'sim-crear')}${KK.boton('Copiar clave', 'sim-copiar')}${KK.boton('Guardar y probar', 'sim-probar', { clase: 'principal' })}</div><p class="pista">Ambas quedan solo en este dispositivo y no van en el respaldo.</p>` });
  };
  const apuntar = () => KK.local.poner('generador', { url: $('#sim-url').value.trim(), clave: $('#sim-clave').value.trim() });
  Object.assign(KK.acciones, {
    simular: () => { const p = KK.lookActual(); if (!p.length) return KK.aviso('Primero arma un look', 'error'); const h = KK.peinadoActual(), s = guardada(p, h); return s ? KK.verSimulacion(s.id) : KK.nuevaSimulacion(p, h); },
    'fondo-sim': (el) => KK.ajustar({ fondoSim: el.dataset.k }),
    'cupo-real': () => {
      const d = KK.dialogo({ titulo: 'Corregir el cupo', icono: 'lista', ancho: 460, cuerpo: `<ol class="pasos"><li>Entra a <a href="https://dash.cloudflare.com/?to=/:account/ai/workers-ai" target="_blank" rel="noopener noreferrer">Cloudflare, sección Workers AI</a>.</li><li>Busca las neuronas usadas hoy. El día empieza a las 7 p. m. de Colombia.</li><li>Escribe aquí ese número.</li></ol>${KK.campo('nr', 'Neuronas usadas hoy', Math.round(gastado()), 'type="number" min="0" inputmode="numeric"')}`, pie: '<button type="button" class="boton principal" data-ok>Guardar</button>' });
      $('[data-ok]', d).onclick = () => { const n = parseFloat($('#nr', d).value); if (!(n >= 0)) return KK.aviso('Escribe un número', 'error'); fijarTotal(n); d.close(); KK.repintar(); KK.aviso('Cupo corregido'); };
    },
    'foto-nueva': () => KK.subirFotoLook([]),
    'ver-sim': (el) => { $$('dialog[open]').forEach((x) => x.close()); KK.verSimulacion(el.dataset.id); },
    'sim-crear': () => { const t = new Uint8Array(18); crypto.getRandomValues(t); $('#sim-clave').value = [...t].map((x) => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join(''); apuntar(); return KK.copiarTexto($('#sim-clave').value); },
    'sim-copiar': () => $('#sim-clave').value ? KK.copiarTexto($('#sim-clave').value) : KK.aviso('Primero crea una clave', 'error'),
    'sim-probar': async () => { const u = $('#sim-url').value.trim(); if (!/^https:\/\//.test(KK.urlSegura(u)) && !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(u)) return KK.aviso('La dirección debe empezar por https://', 'error'); if ($('#sim-clave').value.trim().length < 12) return KK.aviso('La clave necesita al menos 12 caracteres', 'error'); apuntar(); await llamar(); KK.aviso('Conectado. Ya puedes simular desde el probador'); },
  });
}
