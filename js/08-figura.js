/* =====================================================================
   08 · FIGURA
   Pinta un outfit sobre la muñeca o sobre tu foto. Lo usan inicio,
   probador, agenda y favoritos: un solo dibujo, siempre igual.
   Lienzo imaginario de 400 × 900; todo se expresa en porcentaje.
   ===================================================================== */
{
  const KK = window.KK; const { esc } = KK;
  const puesto = (piezas) => { const r = new Set(piezas.map((x) => KK.prenda(x.prenda)).filter(Boolean).map((p) => KK.CATEGORIAS[p.categoria].ranura)); return { top: r.has('top') || r.has('vestido'), bajo: r.has('bajo') || r.has('vestido') }; };
  KK.modeloActual = () => { const a = KK.ajustes(); return a.modelos.find((m) => m.id === a.modelo) || null; };

  KK.base = (cara, piezas, modelo) => {
    const m = modelo === undefined ? KK.modeloActual() : modelo;
    if (!m) return `<img class="base" alt="" src="${KK.muestras.muneca(cara, KK.ajustes().muneca, puesto(piezas))}">`;
    const ref = m.fotos[cara] || m.fotos.frente, j = m.ajuste?.[m.fotos[cara] ? cara : 'frente'] || { x: 0, y: 0, k: 1 };
    return `<img class="base foto" alt="" data-ref="${esc(ref)}" style="transform:translate(${j.x / 4}%,${j.y / 9}%) scale(${j.k})">`;
  };
  KK.estiloPieza = (x) => `left:${x.x / 4}%;top:${x.y / 9}%;width:${x.w / 4}%;z-index:${x.z};transform:rotate(${x.giro || 0}deg)${x.espejo ? ' scaleX(-1)' : ''}`;
  // Por detrás todo se refleja: lo que está a tu derecha pasa a la izquierda
  KK.reverso = (x) => ({ ...x, x: 400 - x.x - x.w, giro: -(x.giro || 0) });

  KK.piezasHTML = (piezas, cara = 'frente', editable = false) => piezas.map((x, i) => {
    const p = KK.prenda(x.prenda); if (!p) return '';
    const tras = cara === 'espalda'; const ref = tras ? p.fotos.espalda : p.fotos.frente;
    if (!ref) { if (p.muestra || ['ojos', 'cuello', 'orejas'].includes(p.zona)) return ''; }
    const y = tras ? KK.reverso(x) : x; const usa = ref || p.fotos.frente; const sinDorso = tras && !ref;
    return `<img class="pieza" draggable="false" alt="${esc(p.nombre)}" data-ref="${esc(usa)}" ${editable ? `data-i="${i}" tabindex="0"` : ''} style="${KK.estiloPieza(sinDorso ? { ...y, espejo: !y.espejo } : y)}">`;
  }).join('');
  KK.figura = (piezas, { cara = 'frente', modelo, clase = '' } = {}) => `<div class="figura ${clase}">${KK.base(cara, piezas, modelo)}${KK.piezasHTML(piezas, cara)}</div>`;

  /* Pinta la figura en un lienzo real (para láminas y descargas) */
  KK.figuraALienzo = async (piezas, { cara = 'frente', alto = 1350 } = {}) => {
    const k = alto / 900, c = KK.imagen.lienzo(400 * k, alto), g = KK.imagen.pincel(c); const m = KK.modeloActual();
    if (!m) g.drawImage(await KK.imagen.cargar(KK.muestras.muneca(cara, KK.ajustes().muneca, puesto(piezas))), 0, 0, c.width, c.height);
    else {
      const usa = m.fotos[cara] ? cara : 'frente', i = await KK.imagen.cargar(await KK.almacen.url(m.fotos[usa])), j = m.ajuste?.[usa] || { x: 0, y: 0, k: 1 };
      const e = Math.min(c.width / i.naturalWidth, c.height / i.naturalHeight) * j.k, w = i.naturalWidth * e, h = i.naturalHeight * e;
      g.drawImage(i, c.width / 2 - w / 2 + j.x * k, c.height / 2 - h / 2 + j.y * k, w, h);
    }
    for (const x0 of [...piezas].sort((a, b) => a.z - b.z)) {
      const p = KK.prenda(x0.prenda); if (!p) continue; const tras = cara === 'espalda'; if (tras && !p.fotos.espalda) continue;
      const x = tras ? KK.reverso(x0) : x0; const i = await KK.imagen.cargar(await KK.almacen.url(tras ? p.fotos.espalda : p.fotos.frente));
      const w = x.w * k, h = w * i.naturalHeight / i.naturalWidth;
      g.save(); g.translate(x.x * k + w / 2, x.y * k + h / 2); g.rotate((x.giro || 0) * Math.PI / 180); if (x.espejo) g.scale(-1, 1); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore();
    }
    return c;
  };

  KK.tarjetaPrenda = (p, { accion = 'ver-prenda', extra = '' } = {}) => `<article class="prenda${p.estado === 'lavanderia' ? ' lavando' : ''}"><button type="button" class="prenda-foto" data-accion="${accion}" data-id="${esc(p.id)}" aria-label="${esc(p.nombre)}"><img loading="lazy" alt="" data-ref="${esc(p.fotos.frente)}"></button><div class="prenda-pie"><span class="prenda-nombre">${esc(p.nombre)}</span><button type="button" class="soloico" data-accion="amar-prenda" data-id="${esc(p.id)}" aria-pressed="${!!p.favorito}" aria-label="Favorita">${KK.icono(p.favorito ? 'favoritos' : 'corazon', 20)}</button></div>${p.estado === 'deseo' ? '<span class="sello">Por comprar</span>' : p.estado === 'lavanderia' ? '<span class="sello">En lavandería</span>' : ''}${extra}</article>`;
  // Si el look ya tiene foto generada o subida, se muestra esa, con sus prendas en miniatura
  const fotoOutfit = (o) => {
    const ref = KK.simulacionParecida?.(o.piezas)?.refs[0] || o.fotosIA?.[0]; if (!ref) return KK.figura(o.piezas);
    return `<img class="con-foto" loading="lazy" alt="" data-ref="${esc(ref)}"><span class="minis">${o.piezas.map((x) => KK.prenda(x.prenda)).filter(Boolean).slice(0, 6).map((p) => `<img alt="" title="${esc(p.nombre)}" data-ref="${esc(p.fotos.frente)}">`).join('')}</span>`;
  };
  KK.tarjetaOutfit = (o, { accion = 'ver-outfit' } = {}) => `<article class="outfit"><button type="button" class="outfit-foto" data-accion="${accion}" data-id="${esc(o.id)}" aria-label="${esc(o.nombre)}">${fotoOutfit(o)}</button><div class="prenda-pie"><span class="prenda-nombre">${esc(o.nombre)}</span><button type="button" class="soloico" data-accion="amar-outfit" data-id="${esc(o.id)}" aria-pressed="${!!o.favorito}" aria-label="Favorito">${KK.icono(o.favorito ? 'favoritos' : 'corazon', 20)}</button></div></article>`;

  KK.acciones['amar-prenda'] = async (el) => { const p = KK.prenda(el.dataset.id); await KK.almacen.guardar('prendas', { ...p, favorito: !p.favorito }); };
  KK.acciones['amar-outfit'] = async (el) => { const o = KK.almacen.uno('outfits', el.dataset.id); await KK.almacen.guardar('outfits', { ...o, favorito: !o.favorito }); };
}
