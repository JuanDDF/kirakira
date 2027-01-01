/* =====================================================================
   08 · FIGURA
   Pinta un outfit sobre la muñeca o sobre tu foto. Lo usan inicio,
   probador, agenda y favoritos: un solo dibujo, siempre igual.
   Lienzo imaginario de 400 × 900; todo se expresa en porcentaje.
   ===================================================================== */
{
  const KK = window.KK; const { esc, $, $$ } = KK;
  const puesto = (piezas) => { const r = new Set(piezas.map((x) => KK.prenda(x.prenda)).filter(Boolean).map((p) => KK.CATEGORIAS[p.categoria].ranura)); return { top: r.has('top') || r.has('vestido'), bajo: r.has('bajo') || r.has('vestido') }; };
  /* Peinados: cada foto tuya lleva una etiqueta; las fotos de una misma persona comparten "persona".
     El outfit guarda la etiqueta, y al pintarlo se busca la foto (o la muñeca) con ese peinado. */
  KK.PEINADOS = { liso: 'Liso suelto', ondas: 'Ondas', rizos: 'Rizos', afro: 'Afro', largo: 'Largo', bob: 'Bob', corto: 'Corto', coleta: 'Coleta alta', coletabaja: 'Coleta baja', coletas: 'Dos coletas', mono: 'Moño alto', monobajo: 'Moño bajo', semi: 'Semirrecogido', trenza: 'Trenza', trenzas: 'Dos trenzas' };
  KK.nombrePeinado = (p) => (!p || p[0] === '#' ? '' : KK.PEINADOS[p] || p);
  const persona = (m) => m.persona || m.id;
  KK.clavePeinado = (m) => m.peinado || '#' + m.id;
  KK.fotosDe = (m) => KK.ajustes().modelos.filter((x) => persona(x) === persona(m));
  KK.personas = () => { const a = KK.ajustes(), r = new Map(); a.modelos.forEach((m) => { const k = persona(m); if (!r.has(k)) r.set(k, { persona: k, nombre: m.nombre, id: m.id, fotos: [] }); const p = r.get(k); p.fotos.push(m); if (m.id === a.modelo) p.id = m.id; }); return [...r.values()]; };
  KK.modeloActual = (peinado) => { const a = KK.ajustes(), m = a.modelos.find((x) => x.id === a.modelo) || null; return m && peinado ? KK.fotosDe(m).find((x) => x.peinado === peinado || '#' + x.id === peinado) || m : m; };
  KK.munecaCon = (peinado) => { const m = KK.ajustes().muneca; return KK.muestras.PEINADOS.includes(peinado) ? { ...m, peinado } : m; };

  // Solo se cambian los peinados que esa persona puede hacerse. El principal siempre cuenta.
  // Con la muñeca se marcan a mano; con fotos, cada foto ya es un peinado real y se puede desmarcar.
  KK.peinadosDe = () => {
    const a = KK.ajustes(), m = KK.modeloActual();
    if (m) return KK.fotosDe(m).map((x) => ({ k: KK.clavePeinado(x), id: x.id, foto: x, n: KK.nombrePeinado(x.peinado) || 'Sin etiqueta', base: x.id === m.id, si: x.id === m.id || !(a.peinadosFuera || []).includes(x.id) }));
    return KK.muestras.PEINADOS.map((k) => ({ k, id: k, foto: null, n: KK.nombrePeinado(k), base: k === a.muneca.peinado, si: k === a.muneca.peinado || (a.peinadosMuneca || []).includes(k) }));
  };
  KK.peinadoVisto = (p) => { const m = KK.modeloActual(p); return KK.nombrePeinado(m ? m.peinado : KK.munecaCon(p).peinado); };
  KK.fichaPeinado = (x, accion, elegida) => `<button type="button" class="percha peinado" data-accion="${accion}" data-p="${esc(x.k)}" data-id="${esc(x.id)}" aria-pressed="${elegida}"><span class="cabeza">${KK.figura([], { modelo: x.foto, peinado: x.k })}</span><b>${esc(x.n)}</b></button>`;
  KK.acciones['mis-peinados'] = () => {
    const l = KK.peinadosDe(), m = KK.modeloActual();
    const d = KK.dialogo({ titulo: 'Mis peinados', icono: 'brillo', ancho: 520, cuerpo: `<p>Marca solo los que de verdad puedes hacerte con tu pelo. Las recomendaciones y el probador usan únicamente esos.</p><div class="elige peinados">${l.map((x) => KK.fichaPeinado(x, 'marcar-peinado', x.si)).join('')}</div><p class="pista">Tu peinado principal (${esc(l.find((x) => x.base)?.n || '')}) siempre está incluido.</p>`, pie: '<button type="button" class="boton" data-cerrar>Cancelar</button><button type="button" class="boton principal" data-ok>Guardar</button>' });
    $('[data-ok]', d).onclick = async () => {
      try {
        const marcados = new Set($$('[data-accion=marcar-peinado][aria-pressed=true]', d).map((b) => b.dataset.id)), a = KK.ajustes();
        // Las fotos de otras personas conservan lo que ya tenían marcado
        await KK.ajustar(m ? { peinadosFuera: [...(a.peinadosFuera || []).filter((id) => !l.some((x) => x.id === id)), ...l.filter((x) => !marcados.has(x.id)).map((x) => x.id)] } : { peinadosMuneca: [...marcados] });
        d.close(); KK.repintar(); KK.aviso('Peinados guardados');
      } catch (e) { KK.reportar(e); }
    };
  };
  KK.acciones['marcar-peinado'] = (el) => { if (KK.peinadosDe().some((x) => x.id === el.dataset.id && x.base)) return KK.aviso('Ese es tu peinado principal'); el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') !== 'true'); };

  KK.base = (cara, piezas, modelo, peinado) => {
    const m = modelo === undefined ? KK.modeloActual(peinado) : modelo;
    if (!m) return `<img class="base" alt="" src="${KK.muestras.muneca(cara, KK.munecaCon(peinado), puesto(piezas))}">`;
    const ref = m.fotos[cara] || m.fotos.frente, j = m.ajuste?.[m.fotos[cara] ? cara : 'frente'] || { x: 0, y: 0, k: 1 };
    return `<img class="base foto" alt="" data-ref="${esc(ref)}" style="transform:translate(${j.x / 4}%,${j.y / 9}%) scale(${j.k})">`;
  };
  KK.estiloPieza = (x) => `left:${x.x / 4}%;top:${x.y / 9}%;width:${x.w / 4}%;z-index:${x.z};transform:rotate(${x.giro || 0}deg)${x.espejo ? ' scaleX(-1)' : ''};opacity:${KK.transparencia(KK.prenda(x.prenda))}`;
  // Por detrás todo se refleja: lo que está a tu derecha pasa a la izquierda
  KK.reverso = (x) => ({ ...x, x: 400 - x.x - x.w, giro: -(x.giro || 0) });

  KK.piezasHTML = (piezas, cara = 'frente', editable = false) => piezas.map((x, i) => {
    const p = KK.prenda(x.prenda); if (!p) return '';
    const tras = cara === 'espalda'; const ref = tras ? p.fotos.espalda : p.fotos.frente;
    if (!ref) { if (p.muestra || ['ojos', 'cuello', 'orejas'].includes(p.zona)) return ''; }
    const y = tras ? KK.reverso(x) : x; const usa = ref || p.fotos.frente; const sinDorso = tras && !ref;
    return `<img class="pieza" draggable="false" alt="${esc(p.nombre)}" data-ref="${esc(usa)}" ${editable ? `data-i="${i}" tabindex="0"` : ''} style="${KK.estiloPieza(sinDorso ? { ...y, espejo: !y.espejo } : y)}">`;
  }).join('');
  KK.figura = (piezas, { cara = 'frente', modelo, peinado, clase = '' } = {}) => `<div class="figura ${clase}">${KK.base(cara, piezas, modelo, peinado)}${KK.piezasHTML(piezas, cara)}</div>`;

  /* Pinta la figura en un lienzo real (para láminas y descargas) */
  KK.figuraALienzo = async (piezas, { cara = 'frente', alto = 1350, peinado } = {}) => {
    const k = alto / 900, c = KK.imagen.lienzo(400 * k, alto), g = KK.imagen.pincel(c); const m = KK.modeloActual(peinado);
    if (!m) g.drawImage(await KK.imagen.cargar(KK.muestras.muneca(cara, KK.munecaCon(peinado), puesto(piezas))), 0, 0, c.width, c.height);
    else {
      const usa = m.fotos[cara] ? cara : 'frente', i = await KK.imagen.cargar(await KK.almacen.url(m.fotos[usa])), j = m.ajuste?.[usa] || { x: 0, y: 0, k: 1 };
      const e = Math.min(c.width / i.naturalWidth, c.height / i.naturalHeight) * j.k, w = i.naturalWidth * e, h = i.naturalHeight * e;
      g.drawImage(i, c.width / 2 - w / 2 + j.x * k, c.height / 2 - h / 2 + j.y * k, w, h);
    }
    for (const x0 of [...piezas].sort((a, b) => a.z - b.z)) {
      const p = KK.prenda(x0.prenda); if (!p) continue; const tras = cara === 'espalda'; if (tras && !p.fotos.espalda) continue;
      const x = tras ? KK.reverso(x0) : x0; const i = await KK.imagen.cargar(await KK.almacen.url(tras ? p.fotos.espalda : p.fotos.frente));
      const w = x.w * k, h = w * i.naturalHeight / i.naturalWidth;
      g.save(); g.globalAlpha = KK.transparencia(p); g.translate(x.x * k + w / 2, x.y * k + h / 2); g.rotate((x.giro || 0) * Math.PI / 180); if (x.espejo) g.scale(-1, 1); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore();
    }
    return c;
  };

  KK.tarjetaPrenda = (p, { accion = 'ver-prenda', extra = '' } = {}) => `<article class="prenda${p.estado === 'lavanderia' ? ' lavando' : ''}"><button type="button" class="prenda-foto" data-accion="${accion}" data-id="${esc(p.id)}" aria-label="${esc(p.nombre)}"><img loading="lazy" alt="" data-ref="${esc(p.fotos.frente)}"></button><div class="prenda-pie"><span class="prenda-nombre">${esc(p.nombre)}</span><button type="button" class="soloico" data-accion="amar-prenda" data-id="${esc(p.id)}" aria-pressed="${!!p.favorito}" aria-label="Favorita">${KK.icono(p.favorito ? 'favoritos' : 'corazon', 20)}</button></div>${p.estado === 'deseo' ? '<span class="sello">Por comprar</span>' : p.estado === 'lavanderia' ? '<span class="sello">En lavandería</span>' : ''}${extra}</article>`;
  // Si el look ya tiene foto generada o subida, se muestra esa, con sus prendas en miniatura
  // Un día de la agenda apunta a su outfit: si él tiene foto y las prendas no cambiaron, también sirve
  KK.fotoLook = (o) => { const de = o.outfit && KK.almacen.uno('outfits', o.outfit); return KK.simulacionParecida?.(o.piezas, o.peinado)?.refs[0] || o.fotosIA?.[0] || (de && !de.vaciado && KK.mismasPrendas(de.piezas || [], o.piezas) && de.fotosIA?.[0]) || ''; };
  KK.miniLook = (o) => { const ref = KK.fotoLook(o); return ref ? `<img class="mini-look" loading="lazy" alt="" data-ref="${esc(ref)}">` : KK.figura(o.piezas, { peinado: o.peinado }); };
  const fotoOutfit = KK.fotoOutfit = (o) => {
    const ref = KK.fotoLook(o); if (!ref) return KK.figura(o.piezas, { peinado: o.peinado });
    return `<img class="con-foto" loading="lazy" alt="" data-ref="${esc(ref)}"><span class="minis">${o.piezas.map((x) => KK.prenda(x.prenda)).filter(Boolean).slice(0, 6).map((p) => `<img alt="" title="${esc(p.nombre)}" data-ref="${esc(p.fotos.frente)}">`).join('')}</span>`;
  };
  KK.tarjetaOutfit = (o, { accion = 'ver-outfit' } = {}) => `<article class="outfit"><button type="button" class="outfit-foto" data-accion="${accion}" data-id="${esc(o.id)}" aria-label="${esc(o.nombre)}">${fotoOutfit(o)}</button><div class="prenda-pie"><span class="prenda-nombre">${esc(o.nombre)}</span><button type="button" class="soloico" data-accion="amar-outfit" data-id="${esc(o.id)}" aria-pressed="${!!o.favorito}" aria-label="Favorito">${KK.icono(o.favorito ? 'favoritos' : 'corazon', 20)}</button></div></article>`;

  KK.acciones['amar-prenda'] = async (el) => { const p = KK.prenda(el.dataset.id); await KK.almacen.guardar('prendas', { ...p, favorito: !p.favorito }); };
  KK.acciones['amar-outfit'] = async (el) => { const o = KK.almacen.uno('outfits', el.dataset.id); await KK.almacen.guardar('outfits', { ...o, favorito: !o.favorito }); };
}
