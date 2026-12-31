/* =====================================================================
   07b · LISTAS DESPLEGABLES
   Safari pinta los <select> a su manera (en iPhone, transparentes). Aquí cada
   <select> se esconde y se muestra una lista propia con el estilo de la app.
   El <select> sigue ahí guardando el valor: el resto del código no cambia.
   Con  multiple  se pueden marcar varias opciones (data-todo = texto sin marcar).
   ===================================================================== */
{
  const KK = window.KK; const { esc, $$ } = KK;
  KK.elegidas = (s) => [...s.selectedOptions].map((o) => o.value);
  const texto = (s) => { const l = [...s.selectedOptions]; return l.length === 0 ? s.dataset.todo || 'Elegir' : l.length === 1 ? l[0].text : `${l[0].text} y ${l.length - 1} más`; };
  let abierta = null;

  const cerrar = (volver) => {
    if (!abierta) return; const { menu, boton, sel, antes } = abierta; abierta = null;
    menu.remove(); boton.setAttribute('aria-expanded', 'false'); boton.firstChild.textContent = texto(sel);
    if (volver) boton.focus({ preventScroll: true });
    if (antes !== KK.elegidas(sel).join()) for (const e of ['input', 'change']) sel.dispatchEvent(new Event(e, { bubbles: true }));
  };
  const colocar = (menu, boton) => {
    const r = boton.getBoundingClientRect(), alto = innerHeight, abajo = alto - r.bottom - 12, arriba = r.top - 12; const sube = abajo < 220 && arriba > abajo;
    menu.style.maxHeight = Math.min(340, sube ? arriba : abajo) + 'px'; menu.style.minWidth = Math.max(r.width, 170) + 'px';
    menu.style.left = KK.limitar(r.left, 8, Math.max(8, innerWidth - menu.offsetWidth - 8)) + 'px';
    if (sube) menu.style.bottom = alto - r.top + 3 + 'px'; else menu.style.top = r.bottom + 3 + 'px';
  };
  const abrir = (boton, sel) => {
    cerrar(); const varios = sel.multiple; const menu = document.createElement('div'); menu.className = 'menu-lista';
    menu.innerHTML = `<div class="opciones" role="listbox" ${varios ? 'aria-multiselectable="true"' : ''}>${[...sel.options].map((o, i) => `<button type="button" role="option" data-n="${i}" aria-selected="${o.selected}">${varios ? '<i></i>' : ''}<span>${esc(o.text)}</span></button>`).join('')}</div>${varios ? '<div class="menu-pie"><button type="button" class="boton" data-limpiar>Quitar todo</button><button type="button" class="boton principal" data-listo>Listo</button></div>' : ''}`;
    (boton.closest('dialog') || document.body).append(menu); abierta = { menu, boton, sel, antes: KK.elegidas(sel).join() }; boton.setAttribute('aria-expanded', 'true'); colocar(menu, boton);
    const ops = $$('[role=option]', menu); const marcar = () => ops.forEach((b, i) => b.setAttribute('aria-selected', sel.options[i].selected));
    menu.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if ('listo' in b.dataset) return cerrar(true);
      if ('limpiar' in b.dataset) { [...sel.options].forEach((o) => { o.selected = false; }); return marcar(); }
      if (varios) { const o = sel.options[+b.dataset.n]; o.selected = !o.selected; marcar(); } else { sel.selectedIndex = +b.dataset.n; cerrar(true); }
    });
    menu.addEventListener('keydown', (e) => {
      const i = ops.indexOf(document.activeElement), va = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: ops.length - 1 }[e.key];
      if (va !== undefined) { e.preventDefault(); ops[KK.limitar(va, 0, ops.length - 1)].focus(); }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(true); }
    });
    const primera = ops.find((b) => b.getAttribute('aria-selected') === 'true') || ops[0]; primera?.focus({ preventScroll: true }); if (primera) primera.parentNode.scrollTop = primera.offsetTop - 60;
  };

  const vestir = (sel) => {
    if (sel.dataset.vestida) return; sel.dataset.vestida = '1';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lista-boton'; b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-expanded', 'false'); if (sel.getAttribute('aria-label')) b.title = sel.getAttribute('aria-label');
    b.innerHTML = '<span></span><i aria-hidden="true"></i>'; b.firstChild.textContent = texto(sel); sel.before(b);
    b.addEventListener('click', (e) => { e.preventDefault(); if (abierta?.boton === b) cerrar(true); else abrir(b, sel); });
  };
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType !== 1) return; if (n.matches('select')) vestir(n); n.querySelectorAll('select').forEach(vestir); }))).observe(document.documentElement, { childList: true, subtree: true });
  // Tocar fuera, desplazar la página o cambiar el tamaño la cierra
  document.addEventListener('pointerdown', (e) => { if (abierta && !abierta.menu.contains(e.target) && !abierta.boton.contains(e.target)) cerrar(); }, true);
  document.addEventListener('scroll', (e) => { if (abierta && !abierta.menu.contains(e.target)) cerrar(); }, true);
  addEventListener('resize', () => cerrar());
}
