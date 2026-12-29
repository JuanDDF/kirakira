/* =====================================================================
   07 · VENTANAS
   Piezas de interfaz reutilizables: ventana, diálogo, aviso, etiquetas.
   ===================================================================== */
{
  const KK = window.KK; const { esc } = KK;

  // Ventana estática: título con ícono + contenido
  KK.ventana = ({ titulo, icono, cuerpo, clase = '', barra = '', attrs = '' }) => `<section class="ventana ${clase}" ${attrs}><header class="titulo">${icono ? KK.icono(icono, 16) : ''}<h2>${esc(titulo)}</h2><span class="titulo-extra">${barra}</span></header><div class="cuerpo">${cuerpo}</div></section>`;
  KK.boton = (txt, accion, { icono, clase = '', data = {}, tipo = 'button', titulo = '' } = {}) => `<button type="${tipo}" class="boton ${clase}" data-accion="${accion}" ${Object.entries(data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')} ${titulo ? `aria-label="${esc(titulo)}" title="${esc(titulo)}"` : ''}>${icono ? KK.icono(icono, 20) : ''}${txt ? `<span>${esc(txt)}</span>` : ''}</button>`;

  /* Diálogo: abre una ventana encima. Se cierra con ×, Esc o atrás. */
  KK.dialogo = ({ titulo, icono = 'brillo', cuerpo, pie = '', ancho = 560, alCerrar }) => {
    const d = document.createElement('dialog'); d.className = 'dialogo'; d.style.setProperty('--ancho', ancho + 'px');
    d.innerHTML = `<div class="ventana"><header class="titulo">${KK.icono(icono, 16)}<h2>${esc(titulo)}</h2><button type="button" class="mini" data-cerrar aria-label="Cerrar">×</button></header><div class="cuerpo">${cuerpo}</div>${pie ? `<footer class="pie">${pie}</footer>` : ''}</div>`;
    document.body.append(d); d.showModal();
    d.addEventListener('click', (e) => { if (e.target.closest('[data-cerrar]')) d.close(); });
    d.addEventListener('close', () => { d.remove(); alCerrar?.(); });
    return d;
  };
  KK.confirmar = (titulo, texto, si = 'Aceptar') => new Promise((ok) => {
    let r = false; const d = KK.dialogo({ titulo, icono: 'mariposa', ancho: 420, cuerpo: `<p>${esc(texto)}</p>`, pie: `<button type="button" class="boton" data-cerrar>Cancelar</button><button type="button" class="boton principal" data-si>${esc(si)}</button>`, alCerrar: () => ok(r) });
    KK.$('[data-si]', d).onclick = () => { r = true; d.close(); };
  });

  let reloj;
  KK.aviso = (texto, tipo = 'ok', deshacer) => {
    let a = KK.$('#aviso'); if (a) a.remove();
    a = document.createElement('div'); a.id = 'aviso'; a.className = tipo; a.setAttribute('role', tipo === 'error' ? 'alert' : 'status');
    a.innerHTML = `${KK.icono(tipo === 'error' ? 'papelera' : 'brillo', 24)}<span>${esc(texto)}</span>`;
    if (deshacer) { const b = document.createElement('button'); b.className = 'boton'; b.textContent = 'Deshacer'; b.onclick = () => { a.remove(); Promise.resolve(deshacer()).catch(KK.reportar); }; a.append(b); }
    (KK.$$('dialog[open]').pop() || document.body).append(a);
    clearTimeout(reloj); reloj = setTimeout(() => a.remove(), tipo === 'error' ? 8000 : deshacer ? 7000 : 3200);
    KK.sonar?.(tipo === 'error' ? 'error' : 'guardar');
  };

  // Etiquetas para elegir varias opciones
  KK.fichas = (nombre, opciones, elegidas = [], uno = false) => `<div class="fichas" role="group">${Object.entries(opciones).map(([k, v]) => `<label class="ficha"><input type="${uno ? 'radio' : 'checkbox'}" name="${nombre}" value="${esc(k)}" ${elegidas.includes(k) ? 'checked' : ''}><span>${esc(Array.isArray(v) ? v[0] : v.n || v)}</span></label>`).join('')}</div>`;
  KK.marcadas = (raiz, nombre) => KK.$$(`input[name="${nombre}"]:checked`, raiz).map((i) => i.value);
  KK.campo = (id, etiqueta, valor = '', extra = '') => `<label class="campo" for="${id}"><span>${esc(etiqueta)}</span><input id="${id}" value="${esc(valor)}" ${extra}></label>`;
  KK.vacio = (icono, titulo, texto, boton = '') => `<div class="vacio">${KK.icono(icono, 64)}<h3>${esc(titulo)}</h3><p>${esc(texto)}</p>${boton}</div>`;

  KK.elegirArchivo = (acepta = 'image/*', varios = false) => new Promise((ok) => { const i = document.createElement('input'); i.type = 'file'; i.accept = acepta; i.multiple = varios; i.style.display = 'none'; document.body.append(i); i.onchange = () => { ok(varios ? [...i.files] : i.files[0]); i.remove(); }; i.oncancel = () => { ok(varios ? [] : null); i.remove(); }; i.click(); });

  // Guardar un archivo en el dispositivo (funciona en web y dentro de Claude)
  KK.descargar = async (blob, nombre) => {
    if (KK.EN_CLAUDE) { const d = await window.claude.use('downloads'); if (!d) throw new Error('Desde aquí no se pueden guardar archivos.'); try { await d.save({ filename: nombre, data: blob }); } catch (e) { throw new Error(e?.code === 'declined' ? 'No se guardó el archivo.' : e?.message || 'No se pudo guardar el archivo.'); } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };
  KK.copiarTexto = async (t) => { try { await navigator.clipboard.writeText(t); KK.aviso('Texto copiado'); } catch { KK.aviso('Selecciona el texto y cópialo a mano', 'error'); } };
}
