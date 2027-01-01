/* =====================================================================
   12c · PRENDA SIMULADA
   Convierte una foto cualquiera de una prenda en su foto de tienda, ya sin
   fondo (PNG transparente). Usa el mismo servidor y cupo que las simulaciones.
   Flux no entrega transparencia: se le pide un fondo liso de un color que NO
   esté en la prenda y la app lo recorta sola aquí, sin gastar cupo.
   ===================================================================== */
{
  const KK = window.KK; const { esc, $ } = KK; const A = KK.almacen;

  // Cómo debe quedar acomodada cada categoría
  const POSE = {
    tops: ['top', 'laid perfectly flat and symmetrical, sleeves or straps spread evenly to both sides, neckline and hem fully visible'],
    vestidos: ['dress', 'laid perfectly flat and symmetrical, straps or sleeves arranged evenly, skirt opened in its natural shape, full length visible from neckline to hem'],
    pantalones: ['pair of trousers', 'laid perfectly flat, waistband straight at the top, both legs straight and slightly apart, full length visible down to the hems'],
    jeans: ['pair of jeans', 'laid perfectly flat, waistband straight at the top, both legs straight and slightly apart, full length visible down to the hems'],
    faldas: ['skirt or shorts', 'laid perfectly flat and symmetrical, waistband straight at the top, hem fully visible'],
    chaquetas: ['jacket', 'laid perfectly flat and symmetrical, sleeves straight and slightly away from the body, collar neat, hem fully visible'],
    medias: ['pair of socks', 'both pieces side by side, laid flat and straight, cuffs at the top, toes pointing down, full length visible'],
    zapatos: ['pair of shoes', 'both shoes side by side, upright, seen from the front and slightly above, clean'],
    bolsos: ['bag', 'standing upright, front side facing the camera, handle or strap raised neatly above it and fully visible'],
    accesorios: ['accessory', 'arranged neatly, front side facing the camera, fully visible'],
  };
  const TELA = { algodon: 'cotton', lino: 'linen', denim: 'denim', punto: 'knit', cuero: 'leather', seda: 'silk satin', nylon: 'nylon and elastane', sintetico: 'synthetic fabric' };
  const LARGO = { corto: 'short, above the knee', medio: 'midi, between knee and mid-calf', largo: 'full length, down to the ankles' };
  // El fondo se elige lo más distinto posible de los colores de la prenda: así el recorte sale limpio
  const FONDOS = [['pure white', '#ffffff'], ['flat medium gray', '#9a9da3'], ['flat sky blue', '#8fc4ee'], ['flat mint green', '#97d8b4']];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lejos = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
  const fondoPara = (colores) => { const d = FONDOS.map(([, h]) => Math.min(999, ...colores.map((c) => lejos(c, h)))); return d[0] > 110 ? FONDOS[0] : FONDOS[d.indexOf(Math.max(...d))]; };

  /* Los accesorios no se "extienden": cada tipo se acomoda a su manera */
  const POSE_TIPO = {
    sombrero: 'upright, seen from the front, crown and whole brim visible, keeping its shape', gorra: 'upright, seen from the front, visor facing the camera',
    pelo: 'arranged neatly, front side facing the camera, any ribbons or ties falling straight', gafas: 'front view with both lenses facing the camera, upright and level',
    aretes: 'the two earrings side by side, hanging straight, same size', collar: 'laid in its natural U shape, the whole chain and pendant visible',
    panoleta: 'arranged neatly in its natural drape, the whole pattern visible', cinturon: 'fastened in a neat oval, buckle facing the camera',
    pulsera: 'standing so that its face and whole band are visible', anillo: 'standing upright, slightly angled so the front design and band are visible',
    guantes: 'the two gloves side by side, fingers pointing up',
    ...Object.fromEntries(['veladas', 'pantalon'].map((k) => [k, 'one single piece laid flat, waistband at the top, both legs straight and slightly apart, toes pointing down, full length visible'])),
    liguero: 'the garter belt at the top with its straps clipped to both stockings, laid flat and straight, toes pointing down, full length visible',
  };
  // Cómo debe quedar el material: solo la tela se plancha
  const acabado = (r) => {
    if (r.categoria === 'zapatos') return 'The shoes are clean and polished, keeping their real shape, material texture, stitching and laces.';
    if (r.categoria === 'medias') return 'The item is clean and smooth, keeping its real knit, sheerness, lace, pattern and elastic bands.';
    if (r.categoria === 'bolsos') return 'The bag is clean and keeps its real structure, material texture and hardware.';
    if (r.categoria === 'accesorios') return 'The item is clean and keeps its real shape, material, shine and texture.';
    if (r.tela === 'cuero') return 'The item is clean and neat, keeping the natural grain and shine of the leather.';
    if (r.tela === 'punto') return 'The item is neat and lint-free, keeping the knit stitches and soft volume.';
    return 'The item is freshly ironed, smooth and clean, with crisp edges.';
  };

  KK.promptPrendaIA = (r, fondo = FONDOS[0], detalles = '') => {
    const [base, general] = POSE[r.categoria], uno = KK.tipoDe(r)?.[1] || base, que = /s$/.test(uno) && !/(dress|^pair of .*)$/.test(uno) && !uno.startsWith('pair of') ? 'pair of ' + uno : uno; const nombre = (r.nombre || '').trim();
    const pose = (['accesorios', 'medias'].includes(r.categoria) && POSE_TIPO[r.tipo]) || general;
    const vista = r.categoria === 'zapatos' ? 'Camera slightly above, facing the front of the shoes' : 'Front view, straight-on camera';
    const rasgos = [r.disenos?.length && r.disenos.map((x) => KK.DISENOS[x]?.[1]).filter(Boolean).join(', '), r.tela && `made of ${TELA[r.tela]}`, r.largo && KK.CON_LARGO.includes(r.categoria) && LARGO[r.largo], r.fotos.frente && r.colores?.length && `in ${r.colores.slice(0, 3).join(', ')}`].filter(Boolean).join(', ');
    return `Online store catalog photo of a single ${que}${nombre ? ` ("${nombre}")` : ''}${rasgos ? `, ${rasgos}` : ''}, ${pose}. It is exactly the same item shown in image 1: keep its color, print, logos, seams, buttons, trims, proportions, length and cut. Image 2 is a close-up of the same item, only for material and detail.${detalles ? ` Important details: ${detalles}.` : ''} ${acabado(r)} Only the item itself appears, alone, on its own, centered and complete inside the frame with an even margin on all sides. ${vista}, even shadowless studio light. The entire background is one solid ${fondo[0]} color ${fondo[1]}, perfectly uniform from edge to edge.`;
  };

  // Quita el fondo liso y deja el PNG transparente. null = no quedó confiable y conviene retocar a mano
  const recortarSolo = (c) => {
    const I = KK.imagen, s = I.ajustar(I.quitarFondo(c, 26, true));
    return s && s.width >= 12 && s.height >= 12 && !(s.width >= c.width - 2 && s.height >= c.height - 2) ? s : null;
  };

  const LADO = 508; // el modelo pide imágenes de menos de 512 px
  const encajar = (o, x, y, w, h) => { const I = KK.imagen, k = Math.min(LADO / w, LADO / h), c = I.lienzo(w * k, h * k), g = I.pincel(c); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(o, x, y, w, h, 0, 0, c.width, c.height); return c; };
  const preparar = (r, foto, detalles) => {
    const I = KK.imagen; let colores = r.fotos.frente ? r.colores || [] : [];
    if (!colores.length) { const s = I.transparente(foto) ? foto : I.quitarFondo(foto, 26); colores = I.colores(s, 4); }
    const fondo = fondoPara(colores); const w = foto.width, h = foto.height;
    return { prompt: KK.promptPrendaIA(r, fondo, detalles), imagenes: [encajar(foto, 0, 0, w, h), encajar(foto, w * .25, h * .25, w * .5, h * .5)] };
  };

  /* Abre el taller. Devuelve { recorte, original } o null si se cancela */
  KK.simularPrenda = (r, inicial) => new Promise((ok) => {
    const I = KK.imagen; let foto = inicial || null, hecha = null, png = null, sale = null, ocupado = false;
    const conectado = KK.generador.lista(); KK.sincronizar?.();
    const d = KK.dialogo({ titulo: 'Simular la prenda', icono: 'brillo', ancho: 640, alCerrar: () => ok(sale), cuerpo: `<p>Sube cualquier foto donde se vea la prenda: puesta, colgada o arrugada. Flux la devuelve como foto de tienda y la app le quita el fondo: queda lista como PNG.</p><div class="antes-despues"><div><strong>Tu foto</strong><button type="button" class="toma-foto" data-foto aria-label="Elegir la foto de la prenda"></button></div><div><strong>Simulada</strong><div class="toma-foto" data-res></div></div></div>
      ${KK.campo('ia-det', 'Detalles que debe respetar (opcional)', r.notas || '', 'maxlength="200" placeholder="Lazo negro en el cuello, botones dorados"')}<div data-cupo>${conectado ? KK.fichas('cal', KK.generador.CALIDAD, ['rapida'], true) + KK.medidorCupo() : '<p>Para usarlo, conecta primero tu servidor de Cloudflare en <b>Ajustes → Simulador con IA</b>.</p>'}</div>
      <details class="ayuda"><summary>Ver el prompt que se envía</summary><textarea readonly rows="9" aria-label="Prompt"></textarea></details><p class="pista">La foto se envía a tu servidor de Cloudflare. Revisa el resultado: la IA puede cambiar algún detalle.</p>`, pie: '<button type="button" class="boton" data-cerrar>Cancelar</button><button type="button" class="boton" data-retocar hidden>Retocar recorte</button><button type="button" class="boton principal" data-usar hidden>Usar esta prenda</button><button type="button" class="boton principal" data-ir>Simular</button>' });
    d.classList.add('fijo'); const ir = $('[data-ir]', d), usar = $('[data-usar]', d), retocar = $('[data-retocar]', d), res = $('[data-res]', d);
    const verPrompt = () => { $('details textarea', d).value = foto ? preparar(r, foto, $('#ia-det', d).value.trim()).prompt : KK.promptPrendaIA(r, FONDOS[0], $('#ia-det', d).value.trim()); };
    const mostrar = (caja, c) => caja.replaceChildren(Object.assign(new Image(), { src: c.toDataURL('image/png'), alt: '' }));
    const ver = () => { if (foto) mostrar($('[data-foto]', d), foto); else $('[data-foto]', d).innerHTML = KK.icono('camara', 48); if (hecha) mostrar(res, png || hecha); else res.innerHTML = KK.icono('brillo', 48); res.classList.toggle('transparente', !!png); usar.hidden = !png; retocar.hidden = !hecha; ir.textContent = hecha ? 'Otra versión' : 'Simular'; ir.classList.toggle('principal', !hecha); verPrompt(); };
    const recibir = async (f) => { foto = await I.abrir(f); hecha = png = null; ver(); };
    $('[data-foto]', d).onclick = async () => { if (ocupado) return; try { const f = await KK.elegirArchivo(); if (f) await recibir(f); } catch (x) { KK.reportar(x); } };
    d.addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/')); if (f && !ocupado) { e.preventDefault(); recibir(f).catch(KK.reportar); } });
    $('#ia-det', d).addEventListener('change', verPrompt);
    ir.onclick = async () => {
      if (!conectado) { d.close(); return KK.aviso('Conecta tu servidor en Ajustes → Simulador con IA', 'error'); }
      if (!foto) return KK.aviso('Primero elige la foto de la prenda', 'error'); if (ocupado) return;
      ocupado = true; ir.disabled = usar.disabled = retocar.disabled = true; res.classList.remove('transparente'); res.innerHTML = '<div class="cargando"><i></i></div>'; const cal = KK.marcadas(d, 'cal')[0] || 'rapida';
      try { const p = preparar(r, foto, $('#ia-det', d).value.trim()); const f = await KK.generador.pedir(p.prompt, p.imagenes, cal); hecha = f; png = recortarSolo(f); if (!png) KK.aviso('No pude quitar el fondo solo. Toca Retocar recorte.', 'error'); $('.cupo', d).outerHTML = KK.medidorCupo(); if (!d.open) KK.aviso('La simulación terminó, pero cerraste la ventana', 'error'); }
      catch (x) { KK.reportar(x); } finally { ocupado = false; ir.disabled = usar.disabled = retocar.disabled = false; ver(); }
    };
    const listo = (s) => { sale = { recorte: s, original: foto }; d.close(); };
    usar.onclick = () => listo(png);
    retocar.onclick = async () => { try { const s = await KK.recortar(hecha, 'Retocar la prenda simulada', { liso: true }); if (s) listo(s); } catch (x) { KK.reportar(x); } };
    ver();
  });
}
