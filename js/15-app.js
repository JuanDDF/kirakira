/* =====================================================================
   15 · APP
   Enciende todo: abre la memoria, pinta la vista y mantiene la barra.
   ===================================================================== */
{
  const KK = window.KK; const { $, $$ } = KK;
  const MENU = [['inicio', 'Inicio'], ['closet', 'Clóset'], ['probador', 'Probador'], ['agenda', 'Agenda'], ['favoritos', 'Favoritos'], ['ajustes', 'Ajustes']];
  KK.vista = 'inicio';

  KK.repintar = () => {
    const m = $('#app'), v = KK.vistas[KK.vista]; const foco = document.activeElement?.id; const arriba = $$('.pestanas,.perchero', m).map((x) => x.scrollLeft);
    try { m.innerHTML = v.pintar(); v.despues?.(); } catch (e) { KK.reportar(e); m.innerHTML = KK.ventana({ titulo: 'Algo falló', icono: 'papelera', cuerpo: '<p>Esta pantalla no se pudo abrir. Tus datos siguen guardados.</p>' + KK.boton('Volver al inicio', 'ir', { data: { v: 'inicio' } }) }); }
    $$('.pestanas,.perchero', m).forEach((x, i) => { x.scrollLeft = arriba[i] || 0; });
    if (foco) document.getElementById(foco)?.focus({ preventScroll: true });
  };
  KK.ir = (v) => { if (!KK.vistas[v]) v = 'inicio'; const nueva = KK.vista !== v; KK.vista = v; if (location.hash.slice(1) !== v) { try { history.replaceState(null, '', '#' + v); } catch { /* sin barra de direcciones */ } }; $$('#barra [data-v]').forEach((b) => (b.dataset.v === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'))); KK.repintar(); if (nueva) scrollTo(0, 0); };
  KK.acciones.ir = (el) => KK.ir(el.dataset.v);
  addEventListener('hashchange', () => KK.ir(location.hash.slice(1)));

  // Si algo cambia en la memoria se repinta, salvo que estés escribiendo o en un diálogo
  let pend = false; const escribiendo = () => /TEXTAREA|INPUT/.test(document.activeElement?.tagName || '') && !/checkbox|radio|color|range/.test(document.activeElement.type) && KK.$('#app').contains(document.activeElement);
  let abajo = false; addEventListener('pointerdown', () => { abajo = true; }, true); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => setTimeout(() => { abajo = false; }, 30), true);
  // Safari a veces no avisa que soltaste (al abrir un menú del sistema): sin esto la pantalla dejaba de actualizarse
  for (const n of ['click', 'change', 'keydown', 'blur', 'contextmenu']) addEventListener(n, () => setTimeout(() => { abajo = false; }, 30), true);
  // Campo con texto aún sin confirmar: mientras exista no se repinta, para no borrar lo que escribes
  let sucio = null; addEventListener('input', (e) => { sucio = e.target; }, true); addEventListener('change', () => { sucio = null; }, true);
  const aMedias = () => sucio?.isConnected && document.activeElement === sucio && $('#app').contains(sucio);
  // Nunca se repinta con el dedo o el mouse presionado: se perdería el toque
  // Lo que llega de otro dispositivo espera además a que cierres la ventana abierta
  let ajeno = false; const programar = (remoto) => { if (pend) { if (!remoto) ajeno = false; return; } pend = true; ajeno = remoto === true; const intento = () => { if (abajo || aMedias() || (ajeno && (escribiendo() || $('dialog[open],.menu-lista')))) return setTimeout(intento, 60); pend = false; KK.repintar(); }; setTimeout(intento, 0); };
  KK.oir('datos', (c) => { if (c === 'ajustes') KK.aplicarTema(); programar(); });
  KK.oir('datos-remotos', (c) => { if (c === 'ajustes') KK.aplicarTema(); programar(true); });

  const reloj = () => { const e = $('#reloj'); if (e) e.textContent = new Date().toLocaleTimeString('es', { hour: 'numeric', minute: '2-digit' }); };

  (async () => {
    $('#barra').innerHTML = MENU.map(([k, n]) => `<button type="button" data-accion="ir" data-v="${k}">${KK.icono(k, 32)}<span>${n}</span></button>`).join('') + '<time id="reloj"></time>';
    reloj(); setInterval(reloj, 15000);
    try { await KK.almacen.iniciar(); } catch (e) { console.error(e); $('#app').innerHTML = KK.ventana({ titulo: 'No pude abrir la memoria', icono: 'papelera', cuerpo: `<p>${KK.esc(e.message || '')}</p><p>Si estás en modo incógnito, abre la app en una ventana normal. Si no, cierra otras pestañas de la app y recarga.</p>` }); return; }
    KK.migrarCupo?.(); KK.aplicarTema(); KK.ir(location.hash.slice(1) || 'inicio'); document.documentElement.classList.add('lista');
    if (KK.modoTemporal) KK.aviso('No pude conectar con tu espacio de Claude. Lo que hagas ahora quedará solo en este navegador. Recarga para reintentar.', 'error');
    if (!KK.EN_CLAUDE && location.protocol === 'https:' && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Sin modo sin conexión:', e));
  })();
}
