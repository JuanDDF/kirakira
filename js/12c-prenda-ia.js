/* =====================================================================
   12c · PRENDA SIMULADA
   Convierte una foto cualquiera de una prenda en su foto de tienda: extendida,
   planchada y sin fondo. Usa el mismo servidor y cupo que las simulaciones.
   Flux no entrega transparencia: se le pide un fondo liso de un color que NO
   esté en la prenda y la app lo recorta aquí, sin gastar cupo.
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
    zapatos: ['pair of shoes', 'both shoes side by side, upright, seen from the front and slightly above, clean'],
    bolsos: ['bag', 'standing upright, front side facing the camera, handle or strap raised neatly above it and fully visible'],
    accesorios: ['accessory', 'arranged neatly, front side facing the camera, fully visible'],
  };
  const TELA = { algodon: 'cotton', lino: 'linen', denim: 'denim', punto: 'knit', cuero: 'leather', seda: 'silk satin', sintetico: 'synthetic fabric' };
  const LARGO = { corto: 'short, above the knee', medio: 'midi, between knee and mid-calf', largo: 'full length, down to the ankles' };
  // El fondo se elige lo más distinto posible de los colores de la prenda: así el recorte sale limpio
  const FONDOS = [['pure white', '#ffffff'], ['flat medium gray', '#9a9da3'], ['flat sky blue', '#8fc4ee'], ['flat mint green', '#97d8b4']];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lejos = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
  const fondoPara = (colores) => { const d = FONDOS.map(([, h]) => Math.min(999, ...colores.map((c) => lejos(c, h)))); return d[0] > 110 ? FONDOS[0] : FONDOS[d.indexOf(Math.max(...d))]; };

  KK.promptPrendaIA = (r, fondo = FONDOS[0], detalles = '') => {
    const [base, pose] = POSE[r.categoria], que = KK.tipoDe(r)?.[1] || base; const nombre = (r.nombre || '').trim();
    const rasgos = [r.tela && `made of ${TELA[r.tela]}`, r.largo && KK.CON_LARGO.includes(r.categoria) && LARGO[r.largo], r.fotos.frente && r.colores?.length && `in ${r.colores.slice(0, 3).join(', ')}`].filter(Boolean).join(', ');
    return `Online store catalog photo of a single ${que}${nombre ? ` ("${nombre}")` : ''}${rasgos ? `, ${rasgos}` : ''}, ${pose}. It is exactly the same item shown in image 1: keep its color, print, logos, seams, buttons, trims, proportions, length and cut. Image 2 is a close-up of the same item, only for fabric and pattern detail.${detalles ? ` Important details: ${detalles}.` : ''} The item is freshly ironed, smooth and clean, with crisp edges. Only the item itself appears, alone, on its own, centered and complete inside the frame with an even margin on all sides. Front view, straight-on camera, even shadowless studio light. The entire background is one solid ${fondo[0]} color ${fondo[1]}, perfectly uniform from edge to edge.`;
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
    const I = KK.imagen; let foto = inicial || null, hecha = null, sale = null, ocupado = false;
    const conectado = KK.generador.lista();
    const d = KK.dialogo({ titulo: 'Simular la prenda', icono: 'brillo', ancho: 640, alCerrar: () => ok(sale), cuerpo: `<p>Sube cualquier foto donde se vea la prenda: puesta, colgada o arrugada. Flux la devuelve extendida, planchada y lista para recortar.</p><div class="antes-despues"><div><strong>Tu foto</strong><button type="button" class="toma-foto" data-foto aria-label="Elegir la foto de la prenda"></button></div><div><strong>Simulada</strong><div class="toma-foto" data-res></div></div></div>
      ${KK.campo('ia-det', 'Detalles que debe respetar (opcional)', r.notas || '', 'maxlength="200" placeholder="Lazo negro en el cuello, botones dorados"')}<div data-cupo>${conectado ? KK.fichas('cal', KK.generador.CALIDAD, ['rapida'], true) + KK.medidorCupo() : '<p>Para usarlo, conecta primero tu servidor de Cloudflare en <b>Ajustes → Simulador con IA</b>.</p>'}</div>
      <details class="ayuda"><summary>Ver el prompt que se envía</summary><textarea readonly rows="9" aria-label="Prompt"></textarea></details><p class="pista">La foto se envía a tu servidor de Cloudflare. Revisa el resultado: la IA puede cambiar algún detalle.</p>`, pie: '<button type="button" class="boton" data-cerrar>Cancelar</button><button type="button" class="boton" data-usar hidden>Recortar y usar</button><button type="button" class="boton principal" data-ir>Simular</button>' });
    d.classList.add('fijo'); const ir = $('[data-ir]', d), usar = $('[data-usar]', d), res = $('[data-res]', d);
    const verPrompt = () => { $('details textarea', d).value = foto ? preparar(r, foto, $('#ia-det', d).value.trim()).prompt : KK.promptPrendaIA(r, FONDOS[0], $('#ia-det', d).value.trim()); };
    const mostrar = (caja, c) => caja.replaceChildren(Object.assign(new Image(), { src: c.toDataURL('image/png'), alt: '' }));
    const ver = () => { if (foto) mostrar($('[data-foto]', d), foto); else $('[data-foto]', d).innerHTML = KK.icono('camara', 48); if (hecha) mostrar(res, hecha); else res.innerHTML = KK.icono('brillo', 48); usar.hidden = !hecha; ir.textContent = hecha ? 'Otra versión' : 'Simular'; ir.classList.toggle('principal', !hecha); usar.classList.toggle('principal', !!hecha); verPrompt(); };
    const recibir = async (f) => { foto = await I.abrir(f); hecha = null; ver(); };
    $('[data-foto]', d).onclick = async () => { if (ocupado) return; try { const f = await KK.elegirArchivo(); if (f) await recibir(f); } catch (x) { KK.reportar(x); } };
    d.addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/')); if (f && !ocupado) { e.preventDefault(); recibir(f).catch(KK.reportar); } });
    $('#ia-det', d).addEventListener('change', verPrompt);
    ir.onclick = async () => {
      if (!conectado) { d.close(); return KK.aviso('Conecta tu servidor en Ajustes → Simulador con IA', 'error'); }
      if (!foto) return KK.aviso('Primero elige la foto de la prenda', 'error'); if (ocupado) return;
      ocupado = true; ir.disabled = usar.disabled = true; res.innerHTML = '<div class="cargando"><i></i></div>'; const cal = KK.marcadas(d, 'cal')[0] || 'rapida';
      try { const p = preparar(r, foto, $('#ia-det', d).value.trim()); const f = await KK.generador.pedir(p.prompt, p.imagenes, cal); hecha = f; $('.cupo', d).outerHTML = KK.medidorCupo(); if (!d.open) KK.aviso('La simulación terminó, pero cerraste la ventana', 'error'); }
      catch (x) { KK.reportar(x); } finally { ocupado = false; ir.disabled = usar.disabled = false; ver(); }
    };
    usar.onclick = async () => { try { const s = await KK.recortar(hecha, 'Recortar la prenda simulada', { liso: true }); if (s) { sale = { recorte: s, original: foto }; d.close(); } } catch (x) { KK.reportar(x); } };
    ver();
  });
}
