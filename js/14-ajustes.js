/* =====================================================================
   14 · AJUSTES
   Estilo, muñeca, tus fotos de modelo, respaldo y papelera.
   ===================================================================== */
{
  const KK = window.KK; const { esc, $, $$ } = KK; const A = KK.almacen;
  const COL = { fondo: 'Fondo claro', fondo2: 'Fondo profundo', barra: 'Barra', barra2: 'Brillo de barra', cara: 'Ventanas', acento: 'Acento', acido: 'Ácido' };

  KK.aplicarTema = () => {
    const a = KK.ajustes(), t = KK.TEMAS[a.tema] || KK.TEMAS.cielo; const c = { ...t.c, ...(a.colores?.[a.tema] || {}) }; const r = document.documentElement;
    for (const [k, v] of Object.entries(c)) r.style.setProperty('--' + k, v);
    r.dataset.patron = t.p; document.title = a.nombreApp;
    const f = $('#papel'); if (a.fondo) A.url(a.fondo).then((u) => { f.style.backgroundImage = `url("${u}")`; f.classList.add('propio'); }).catch(() => {}); else { f.style.backgroundImage = ''; f.classList.remove('propio'); }
  };
  const tonos = (k, n, ops, v) => `<p class="sub">${n}: ${v}</p><div class="tonos">${Object.entries(ops).map(([o, c]) => `<button type="button" data-accion="avatar" data-k="${k}" data-v="${o}" aria-pressed="${v === o}" aria-label="${n}: ${o}" title="${may(o)}" style="background:${c}"></button>`).join('')}</div>`; const may = (s) => s[0].toUpperCase() + s.slice(1);

  KK.vistas.ajustes = {
    titulo: 'Ajustes',
    pintar() {
      const a = KK.ajustes(), t = KK.TEMAS[a.tema], c = { ...t.c, ...(a.colores?.[a.tema] || {}) }; const tirados = ['prendas', 'outfits', 'inspiracion', 'listas', 'simulaciones'].flatMap((x) => A.papelera(x).map((r) => [x, r]));
      const nube = A.motor === 'nube'; const dias = a.ultimoRespaldo ? Math.floor((Date.now() - a.ultimoRespaldo) / 864e5) : null;
      return `<div class="ajustes">${KK.ventana({ titulo: 'Tema', icono: 'paleta', cuerpo: `<div class="temas">${Object.entries(KK.TEMAS).map(([k, x]) => `<button type="button" data-accion="tema" data-t="${k}" aria-pressed="${a.tema === k}"><i style="background:linear-gradient(135deg,${x.c.fondo} 0 34%,${x.c.barra} 34% 58%,${x.c.acento} 58% 80%,${x.c.acido} 80%)"></i><strong>${x.n}</strong><span>${x.d}</span></button>`).join('')}</div><p class="sub">Tus colores para ${esc(t.n)}</p><div class="muestrario">${Object.entries(COL).map(([k, n]) => `<label><input type="color" data-col="${k}" value="${c[k]}">${n}</label>`).join('')}</div><div class="acciones">${KK.boton('Volver a los originales', 'colores-orig')}${KK.boton('Poner mi fondo', 'fondo', { icono: 'foto' })}${a.fondo ? KK.boton('Quitar mi fondo', 'quitar-fondo') : ''}</div>` })}
      ${KK.ventana({ titulo: 'Saludo y nombre', icono: 'nota', cuerpo: `${KK.campo('aj-nombreApp', 'Nombre de la app', a.nombreApp, 'data-txt="nombreApp" maxlength="28"')}${KK.campo('aj-saludo', 'Saludo', a.saludo, 'data-txt="saludo" maxlength="40"')}${KK.campo('aj-nombre', 'Cómo te llamo', a.nombre, 'data-txt="nombre" maxlength="30"')}<label class="casilla"><input type="checkbox" data-si="sonidos" ${a.sonidos ? 'checked' : ''}> Sonidos de computador viejo</label><label class="casilla"><input type="checkbox" data-si="muestras" ${a.muestras ? 'checked' : ''}> Mostrar la ropa de muestra</label>` })}
      ${KK.ventana({ titulo: 'Quién modela', icono: 'probador', cuerpo: `<div class="modela"><div class="escenario chico">${KK.figura([], { modelo: null })}</div><div>${tonos('piel', 'Piel', KK.muestras.PIEL, a.muneca.piel)}${tonos('pelo', 'Color de pelo', KK.muestras.PELO, a.muneca.pelo)}<p class="sub">Peinado</p><div class="acciones">${KK.muestras.PEINADOS.map((k) => `<button type="button" class="boton" data-accion="avatar" data-k="peinado" data-v="${k}" aria-pressed="${a.muneca.peinado === k}">${KK.nombrePeinado(k)}</button>`).join('')}</div></div></div><p class="sub">Los looks se ven sobre</p><div class="acciones">${[{ id: 'muneca', nombre: 'La muñeca' }, ...KK.personas()].map((m) => `<button type="button" class="boton" data-accion="modelar" data-id="${esc(m.id)}" aria-pressed="${(KK.modeloActual()?.id || 'muneca') === m.id}">${esc(m.nombre)}</button>`).join('')}</div><p class="sub">Mis fotos y peinados</p><p>De cuerpo entero, de pie, brazos un poco separados, ropa ajustada y fondo liso. Sube una por cada peinado y cámbialo al armar un outfit.</p>${KK.personas().map((p) => `<div class="peinados-de"><b>${esc(p.nombre)}</b><div class="acciones">${p.fotos.map((m) => KK.boton(KK.nombrePeinado(m.peinado) || 'Sin etiqueta', 'editar-modelo', { icono: 'foto', data: { id: m.id } })).join('')}${KK.boton('Agregar peinado', 'editar-modelo', { icono: 'mas', data: { persona: p.persona } })}</div></div>`).join('')}<div class="acciones">${KK.boton(a.modelos.length ? 'Agregar otra persona' : 'Agregar foto mía', 'editar-modelo', { icono: 'mas', clase: 'principal' })}</div>` })}
      ${KK.ventanaGenerador()}
      ${KK.ventanaCuenta?.() || ''}
      ${KK.ventana({ titulo: 'Guardado y respaldo', icono: 'guardar', cuerpo: `<p>${nube ? 'Todo se guarda solo en tu espacio privado de Claude y aparece igual en tu celular y tu computador.' : KK.hayCuenta?.() ? 'Todo se guarda en este dispositivo y en tu cuenta. El respaldo es una copia extra, por si acaso.' : 'Todo se guarda solo en este dispositivo. Para verlo en otro, inicia sesión en los dos o pasa un respaldo.'}</p><p>${dias === null ? 'Aún no has hecho un respaldo.' : dias === 0 ? 'Último respaldo: hoy.' : `Último respaldo: hace ${dias} ${dias === 1 ? 'día' : 'días'}.`}<span id="espacio"></span></p><div class="acciones">${KK.boton('Guardar respaldo', 'respaldar', { icono: 'guardar', clase: 'principal' })}${KK.boton('Abrir respaldo', 'restaurar')}${nube ? '' : KK.boton('Copias automáticas', 'copias')}</div><p class="pista">Al abrir un respaldo se combina con lo que ya tienes: de cada cosa queda la versión más reciente.</p>` })}
      ${KK.ventana({ titulo: 'Papelera', icono: 'papelera', cuerpo: tirados.length ? `<ul class="tirados">${tirados.map(([k, r]) => `<li><span>${esc(r.nombre || r.nota || 'Sin nombre')}</span>${KK.boton('Recuperar', 'recuperar', { data: { c: k, id: r.id } })}</li>`).join('')}</ul><div class="acciones">${KK.boton('Vaciar papelera', 'vaciar-papelera')}</div>` : '<p>Vacía. Lo que tires se puede recuperar desde aquí.</p>' })}</div><p class="version">${esc(a.nombreApp)}, versión ${KK.VERSION}</p>`;
    },
    async despues() { const e = await A.espacio(); if (e && $('#espacio')) $('#espacio').textContent = ` Usas ${(e / 1048576).toFixed(1)} MB.`; },
  };
  document.addEventListener('change', (e) => {
    const t = e.target, q = t.dataset, a = KK.ajustes(); let p;
    if (q.txt) p = KK.ajustar({ [q.txt]: t.value.trim() || (q.txt === 'nombre' ? '' : { nombreApp: 'KiraKira 2002', saludo: 'Hola de nuevo' }[q.txt]) });
    if (q.si) p = KK.ajustar({ [q.si]: t.checked });
    if (q.col) p = KK.ajustar({ colores: { ...a.colores, [a.tema]: { ...(a.colores?.[a.tema] || {}), [q.col]: t.value } } });
    p?.catch(KK.reportar);
  });
  document.addEventListener('input', (e) => { if (e.target.dataset.col) document.documentElement.style.setProperty('--' + e.target.dataset.col, e.target.value); });
  Object.assign(KK.acciones, {
    tema: (el) => KK.ajustar({ tema: el.dataset.t }),
    // Si los looks se veían sobre una foto, el cambio no se notaba: ahora se pasa a la muñeca
    avatar: async (el) => { const a = KK.ajustes(), foto = KK.modeloActual(); await KK.ajustar({ muneca: { ...a.muneca, [el.dataset.k]: el.dataset.v }, ...(foto ? { modelo: 'muneca' } : {}) }); if (foto) KK.aviso('Ahora los looks se ven sobre la muñeca', 'ok', () => KK.ajustar({ modelo: foto.id })); },
    modelar: (el) => KK.ajustar({ modelo: el.dataset.id }),
    'colores-orig': () => { const a = KK.ajustes(); return KK.ajustar({ colores: { ...a.colores, [a.tema]: {} } }); },
    fondo: async () => { const f = await KK.elegirArchivo(); if (!f) return; const c = await KK.imagen.abrir(f, 1920); await KK.ajustar({ fondo: await A.guardarImagen(await KK.imagen.aBlob(c, 'image/webp', .82)) }); },
    'quitar-fondo': () => KK.ajustar({ fondo: '' }),
    respaldar: async () => { const b = await A.exportar(); await KK.descargar(b, `respaldo-closet-${KK.fecha()}.json`); await KK.ajustar({ ultimoRespaldo: Date.now() }); KK.aviso('Respaldo guardado'); },
    restaurar: async () => { const f = await KK.elegirArchivo('.json,application/json'); if (!f) return; const n = await A.importar(f); KK.aplicarTema(); KK.repintar(); KK.aviso(n ? `Listo: ${n} ${n === 1 ? 'cosa actualizada' : 'cosas actualizadas'}` : 'Ya tenías todo al día'); },
    recuperar: async (el) => { await A.recuperar(el.dataset.c, A.uno(el.dataset.c, el.dataset.id)); KK.aviso('Recuperado'); },
    'vaciar-papelera': async () => { if (await KK.confirmar('Vaciar papelera', 'Se borrarán para siempre, con sus fotos, en todos tus dispositivos.', 'Vaciar')) {
      if (KK.hayCuenta?.()) await KK.sincronizar(); // por si en otro dispositivo ya recuperaste algo
      const q = await A.vaciarPapelera(); KK.repintar(); KK.aviso(q ? `Listo. ${q === 1 ? 'Se conservó 1 prenda' : `Se conservaron ${q} prendas`} que usan tus looks.` : 'Papelera vacía');
    } },
    copias: async () => {
      const l = await A.copias(); const n = (x, c, uno, varios) => `${x.datos[c]?.length || 0} ${x.datos[c]?.length === 1 ? uno : varios}`;
      const d = KK.dialogo({ titulo: 'Copias automáticas', icono: 'guardar', ancho: 480, cuerpo: `<p>La app guarda una copia de tus datos cada día que la abres. Recuperar trae lo que falte, sin reemplazar lo que tienes.</p>${l.length ? `<ul class="tirados">${l.map((x) => `<li><span>${KK.desdeFecha(x.id).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}<br><small>${n(x, 'outfits', 'outfit', 'outfits')}, ${n(x, 'prendas', 'prenda', 'prendas')}</small></span><button type="button" class="boton" data-copia="${esc(x.id)}">Recuperar</button></li>`).join('')}</ul>` : '<p>Todavía no hay copias. La primera se hace cuando abras la app con alguna prenda u outfit tuyo.</p>'}<p class="pista">Están en este dispositivo y no incluyen las fotos. Para una copia completa usa Guardar respaldo.</p>` });
      d.addEventListener('click', async (e) => { const b = e.target.closest('[data-copia]'); if (!b) return; try { const k = await A.recuperarCopia(b.dataset.copia); d.close(); KK.aviso(k ? `Recuperé ${k} ${k === 1 ? 'cosa' : 'cosas'}` : 'No faltaba nada de esa copia'); } catch (x) { KK.reportar(x); } });
    },
    /* Alinear tu foto con la silueta: así cada prenda cae en su sitio */
    'editar-modelo': (el) => {
      const a = KK.ajustes(); const viejo = a.modelos.find((m) => m.id === el.dataset.id); const de = !viejo && el.dataset.persona && KK.personas().find((p) => p.persona === el.dataset.persona); const m = KK.copia(viejo || { id: KK.id('yo'), nombre: de?.nombre || (a.modelos.length ? '' : 'Yo'), fotos: {}, ajuste: {}, ...(de ? { persona: de.persona } : {}) }); const cara = 'frente';
      const d = KK.dialogo({ titulo: viejo ? 'Foto y peinado' : de ? 'Agregar peinado' : 'Agregar foto', icono: 'probador', ancho: 680, cuerpo: `<div class="alinear"><div class="escenario"><div class="figura" id="ali"></div></div><div>${KK.campo('mn', 'Quién es', m.nombre, 'maxlength="30"')}<label class="campo"><span>Peinado</span><select data-pein><option value="">Elige</option>${Object.entries(KK.PEINADOS).map(([k, n]) => `<option value="${k}" ${m.peinado === k ? 'selected' : ''}>${n}</option>`).join('')}<option value="otro" ${m.peinado && !KK.PEINADOS[m.peinado] ? 'selected' : ''}>Otro</option></select></label><div data-otro ${m.peinado && !KK.PEINADOS[m.peinado] ? '' : 'hidden'}>${KK.campo('mp', 'Cómo se llama', KK.PEINADOS[m.peinado] ? '' : m.peinado, 'maxlength="30" placeholder="Trenza espiga"')}</div><button type="button" class="boton principal" data-foto>${KK.icono('camara', 20)}<span>Elegir foto</span></button><p>Mueve tu foto hasta que hombros, cintura y pies coincidan con la silueta.</p><label>Tamaño<input type="range" data-k="k" min="0.5" max="2.500" step="0.010"></label><label>Horizontal<input type="range" data-k="x" min="-200" max="200"></label><label>Vertical<input type="range" data-k="y" min="-400" max="400"></label></div></div>`, pie: `${viejo ? '<button type="button" class="boton" data-quitar>Quitar esta foto</button>' : ''}<button type="button" class="boton principal" data-ok>Guardar foto</button>` });
      d.classList.add('fijo'); $('[data-pein]', d).onchange = (e) => { $('[data-otro]', d).hidden = e.target.value !== 'otro'; };
      const aj = () => (m.ajuste[cara] ||= { x: 0, y: 0, k: 1 });
      const ver = () => { $('#ali', d).innerHTML = (m.fotos[cara] ? KK.base(cara, [], { ...m, fotos: { [cara]: m.fotos[cara], frente: m.fotos[cara] } }) : '') + `<img class="base guia ${m.fotos[cara] ? '' : 'sola'}" alt="" src="${KK.muestras.muneca(cara, a.muneca)}">`; $$('[data-k]', d).forEach((i) => { i.value = aj()[i.dataset.k]; }); }; ver();
      d.addEventListener('input', (e) => { const k = e.target.dataset.k; if (k) { aj()[k] = +e.target.value; const b = $('#ali .foto', d), j = aj(); if (b) b.style.transform = `translate(${j.x / 4}%,${j.y / 9}%) scale(${j.k})`; } });
      $('[data-foto]', d).onclick = async () => { try { const f = await KK.elegirArchivo(); if (!f) return; const c = await KK.imagen.abrir(f, 1400); const s = await KK.recortar(c, 'Recortar mi foto'); if (!s) return; m.fotos[cara] = await A.guardarImagen(await KK.imagen.aBlob(s)); m.ajuste[cara] = KK.copia(de?.fotos.find((y) => y.id === de.id)?.ajuste?.[cara] || { x: 0, y: 0, k: .9 }); ver(); } catch (e) { KK.reportar(e); } };
      $('[data-ok]', d).onclick = async () => { try { if (!m.fotos.frente) throw new Error('Falta la foto de frente.'); m.nombre = $('#mn', d).value.trim() || 'Yo'; const v = $('[data-pein]', d).value; m.peinado = (v === 'otro' ? $('#mp', d).value.trim().replace(/^#+/, '') : v) || ''; if (!m.peinado) return KK.aviso('Falta decir qué peinado llevas en la foto', 'error');
        const x = KK.ajustes(), l = x.modelos, quien = m.persona || m.id, suyas = l.filter((y) => (y.persona || y.id) === quien); if (suyas.some((y) => y.id !== m.id && KK.nombrePeinado(y.peinado).toLowerCase() === KK.nombrePeinado(m.peinado).toLowerCase())) return KK.aviso('Ya tienes una foto con ese peinado. Ponle otro nombre.', 'error');
        m.t = Date.now(); const lista = (viejo ? l.map((y) => (y.id === m.id ? m : y)) : [...l, m]).map((y) => ((y.persona || y.id) === quien && y.nombre !== m.nombre ? { ...y, nombre: m.nombre, t: m.t } : y));
        // Si ya se veía a esta persona, su foto principal no cambia al sumar un peinado
        await KK.ajustar({ modelos: lista, modelo: suyas.some((y) => y.id === x.modelo) ? x.modelo : m.id }); d.close(); if (el.dataset.desde === 'probador') KK.ponerPeinado(KK.clavePeinado(m)); KK.aviso(suyas.length ? 'Peinado guardado' : 'Ahora los looks se ven sobre tu foto'); } catch (e) { KK.reportar(e); } };
      if (viejo) $('[data-quitar]', d).onclick = async () => { const x = KK.ajustes(), otra = KK.fotosDe(m).find((y) => y.id !== m.id); d.close(); await KK.ajustar({ modelos: x.modelos.filter((y) => y.id !== m.id), modelosFuera: { ...x.modelosFuera, [m.id]: Date.now() }, ...(x.modelo === m.id ? { modelo: otra?.id || 'muneca' } : {}) }); KK.aviso('Foto quitada'); };
    },
  });
}
