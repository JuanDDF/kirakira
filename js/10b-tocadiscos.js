/* =====================================================================
   10b · TOCADISCOS
   Reproduce la canción dentro de la app con el reproductor oficial de
   YouTube (completa y gratis) o el de Spotify. Vive fuera de #app para que
   siga sonando al cambiar de sección. YouTube exige que se vea y que mida
   al menos 200 × 200, por eso es una ventanita y no se esconde.
   ===================================================================== */
{
  const KK = window.KK; const { esc, $, $$ } = KK;
  let actual = null; // { id, estado, caja }

  KK.cancionDe = (enlace) => {
    const u = KK.urlSegura(enlace); if (!u) return null; const x = new URL(u), h = x.hostname.replace(/^(www|m|music)\./, ''), p = x.pathname.split('/').filter(Boolean);
    if (h === 'youtu.be' || h === 'youtube.com' || h === 'youtube-nocookie.com') {
      const v = h === 'youtu.be' ? p[0] : x.searchParams.get('v') || (['shorts', 'embed', 'live'].includes(p[0]) ? p[1] : '');
      return /^[\w-]{11}$/.test(v || '') ? { sitio: 'YouTube', v, enlace: u } : null;
    }
    if (h === 'open.spotify.com') { const i = p.findIndex((k) => ['track', 'album', 'playlist', 'episode'].includes(k)); return i >= 0 && /^\w{10,40}$/.test(p[i + 1] || '') ? { sitio: 'Spotify', v: p[i] + '/' + p[i + 1], enlace: u } : null; }
    return null;
  };
  KK.sonando = (id) => (actual?.id === id ? actual.estado : '');
  const marcar = () => $$('[data-accion=tocar-disco]').forEach((b) => { const e = KK.sonando(b.dataset.id); if (b.classList.contains('disco')) b.classList.toggle('gira', e === 'suena'); else $('span', b).textContent = e ? 'Detener' : 'Escuchar aquí'; });
  const estado = (e) => { if (actual) { actual.estado = e; marcar(); } };
  const detener = () => { if (!actual) return; actual.caja.remove(); actual = null; marcar(); };

  // Guion oficial de YouTube: solo se pide cuando pones una canción; sirve para saber si suena o falló
  let guion;
  const apiYouTube = () => (guion ||= new Promise((ok, no) => {
    if (window.YT?.Player) return ok(window.YT);
    window.onYouTubeIframeAPIReady = () => ok(window.YT);
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { guion = null; no(new Error('sin YouTube')); }; document.head.append(s);
  }));

  const poner = (b) => {
    const c = KK.cancionDe(b.enlace); detener(); const yt = c.sitio === 'YouTube';
    const caja = document.createElement('aside'); caja.id = 'tocadiscos'; caja.className = 'ventana'; caja.setAttribute('aria-label', 'Reproductor');
    const src = yt ? `https://www.youtube.com/embed/${c.v}?enablejsapi=1&autoplay=1&playsinline=1&rel=0&origin=${encodeURIComponent(location.origin)}` : `https://open.spotify.com/embed/${c.v}`;
    // La página no envía referencia, pero YouTube la exige (si falta, muestra el error 153)
    caja.innerHTML = `<header class="titulo">${KK.icono('disco', 16)}<h2>${esc(b.titulo || 'Tocadiscos')}</h2><button type="button" class="mini" data-fuera aria-label="Cerrar el reproductor">×</button></header><iframe title="Reproductor de ${c.sitio}" src="${esc(src)}" allow="autoplay; encrypted-media; picture-in-picture; clipboard-write" referrerpolicy="strict-origin-when-cross-origin"></iframe><a href="${esc(c.enlace)}" target="_blank" rel="noopener">Abrir en ${c.sitio}</a>`;
    document.body.append(caja); actual = { id: b.id, estado: yt ? 'carga' : 'suena', caja }; marcar();
    $('[data-fuera]', caja).onclick = detener;
    const mia = actual;
    if (yt) apiYouTube().then((YT) => {
      if (actual !== mia) return;
      mia.yt = new YT.Player($('iframe', caja), { events: {
        onStateChange: (e) => { if (actual === mia) estado(e.data === 1 || e.data === 3 ? 'suena' : 'pausa'); },
        onError: (e) => { if (actual !== mia) return; estado('pausa'); KK.aviso([101, 150].includes(e.data) ? 'El dueño de ese video no deja reproducirlo fuera de YouTube. Prueba con otra versión de la canción.' : e.data === 100 || e.data === 2 ? 'Ese video ya no existe o el enlace está mal.' : 'YouTube no pudo reproducir ese video.', 'error'); },
      } });
    }).catch(() => { /* sin el guion igual suena: solo no gira el disco */ });
    // Se arrastra desde la barra para que no tape nada
    const t = $('.titulo', caja); let m = null;
    t.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; const r = caja.getBoundingClientRect(); m = [e.clientX - r.left, e.clientY - r.top]; t.setPointerCapture(e.pointerId); caja.classList.add('moviendo'); });
    t.addEventListener('pointermove', (e) => { if (!m) return; caja.style.inset = 'auto'; caja.style.left = KK.limitar(e.clientX - m[0], 0, innerWidth - caja.offsetWidth) + 'px'; caja.style.top = KK.limitar(e.clientY - m[1], 0, innerHeight - caja.offsetHeight) + 'px'; });
    for (const n of ['pointerup', 'pointercancel']) t.addEventListener(n, () => { m = null; caja.classList.remove('moviendo'); });
  };
  addEventListener('resize', () => { if (actual) actual.caja.style.cssText = ''; });

  KK.acciones['tocar-disco'] = (el) => {
    const b = KK.ajustes().bloques.find((x) => x.id === el.dataset.id); if (!b) return;
    if (KK.sonando(b.id)) return detener();
    if (KK.cancionDe(b.enlace)) return poner(b);
    el.classList.toggle('gira');
  };
}
