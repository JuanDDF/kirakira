/* =====================================================================
   13b · CUENTA Y SINCRONIZACIÓN (Supabase, plan gratuito)
   La app sigue guardando en el dispositivo; aquí solo se copian los cambios
   hacia y desde tu cuenta. De cada cosa gana la versión más reciente.
   ===================================================================== */
{
  const KK = window.KK; const { esc, $ } = KK; const A = KK.almacen;
  const cfg = () => window.KK_NUBE || {};
  const activa = () => !KK.EN_CLAUDE && !!(cfg().url && cfg().clave);
  const sesion = () => KK.local.leer('sesion', null);
  let estado = '', ocupado = false, otraVez = false, reloj = null;

  const pedir = async (ruta, { cuerpo, token, ...op } = {}) => {
    let r; try { r = await fetch(cfg().url.replace(/\/+$/, '') + ruta, { ...op, body: cuerpo, headers: { apikey: cfg().clave, ...(token ? { Authorization: 'Bearer ' + token } : {}), ...op.headers } }); }
    catch { throw new Error('Sin conexión con tu cuenta. Se sincronizará después.'); }
    if (!r.ok) { const e = new Error(r.status === 540 ? 'Tu proyecto de Supabase está en pausa. Reactívalo en su panel.' : `La nube respondió con un error (${r.status}).`); e.estado = r.status; throw e; }
    return r;
  };
  const JSONh = { 'Content-Type': 'application/json' };
  const guardarSesion = (j) => KK.local.poner('sesion', { uid: j.user.id, correo: j.user.email, token: j.access_token, renovar: j.refresh_token, vence: Date.now() + (j.expires_in - 60) * 1000 });
  const token = async () => {
    const s = sesion(); if (!s) throw new Error('Inicia sesión.');
    if (Date.now() < s.vence) return s.token;
    try { guardarSesion(await (await pedir('/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: JSONh, cuerpo: JSON.stringify({ refresh_token: s.renovar }) })).json()); }
    catch (e) { if (e.estado === 400 || e.estado === 401) { KK.local.poner('sesion', null); throw new Error('Tu sesión venció. Vuelve a iniciarla en Ajustes.'); } throw e; }
    return sesion().token;
  };
  const refs = (r) => new Set((JSON.stringify(r).match(/img:[\w-]+/g) || []).map((x) => x.slice(4)));

  const unaVuelta = async () => {
    const s = sesion(), t = await token(); const marca = KK.local.leer('nube', null) || { uid: s.uid, desde: '', vistos: {}, fotos: {} };
    const primera = !marca.desde; let cambios = 0;
    const apuntar = () => KK.local.poner('nube', marca);
    /* 1. Bajar lo nuevo */
    let desde = marca.desde ? new Date(Date.parse(marca.desde) - 60000).toISOString() : '1970-01-01T00:00:00Z', ultimo = marca.desde;
    for (let salto = 0; ; salto += 500) {
      const filas = await (await pedir(`/rest/v1/kk_registros?select=coleccion,id,datos,sello&sello=gt.${encodeURIComponent(desde)}&order=sello.asc,id.asc&limit=500&offset=${salto}`, { token: t })).json();
      for (const f of filas) {
        ultimo = f.sello; if (!A.COLECCIONES.includes(f.coleccion)) continue;
        const mio = A.uno(f.coleccion, f.id), r = f.datos, k = f.coleccion + '/' + f.id;
        // En un dispositivo recién conectado, los ajustes de la cuenta mandan sobre los de fábrica
        const gana = !mio || (r.actualizado || 0) > (mio.actualizado || 0) || (primera && f.coleccion === 'ajustes');
        if (!gana) { if ((mio.actualizado || 0) === r.actualizado) marca.vistos[k] = r.actualizado; continue; }
        for (const id of refs(r)) if (!(await A.tieneFoto(id))) {
          try { await A.ponerFoto(id, await (await pedir(`/storage/v1/object/authenticated/kk/${s.uid}/${id}`, { token: t })).blob()); marca.fotos[id] = 1; }
          catch (e) { if (e.estado !== 400 && e.estado !== 404) throw e; }
        }
        await A.recibir(f.coleccion, r); marca.vistos[k] = r.actualizado; cambios++;
      }
      if (filas.length < 500) break;
    }
    /* 2. Subir lo mío (las fotos primero) */
    const pendientes = A.COLECCIONES.flatMap((c) => A.crudo(c).map((r) => [c, r])).filter(([c, r]) => marca.vistos[c + '/' + r.id] !== r.actualizado);
    for (const [c, r] of pendientes) {
      for (const id of refs(r)) if (!marca.fotos[id]) {
        const b = await A.foto(id); if (!b) continue;
        await pedir(`/storage/v1/object/kk/${s.uid}/${id}`, { method: 'POST', token: t, cuerpo: b, headers: { 'Content-Type': b.type || 'image/webp', 'x-upsert': 'true' } }); marca.fotos[id] = 1; apuntar();
      }
      await pedir('/rest/v1/kk_registros?on_conflict=user_id,coleccion,id', { method: 'POST', token: t, headers: { ...JSONh, Prefer: 'resolution=merge-duplicates,return=minimal' }, cuerpo: JSON.stringify({ coleccion: c, id: r.id, datos: r, actualizado: r.actualizado }) });
      marca.vistos[c + '/' + r.id] = r.actualizado; apuntar();
    }
    marca.desde = ultimo || new Date(0).toISOString(); apuntar();
    return cambios;
  };

  const pintarEstado = () => { const e = $('#nube-estado'); if (e) e.textContent = estado; };
  KK.sincronizar = async () => {
    if (!activa() || !sesion() || A.motor !== 'local') return;
    if (ocupado) { otraVez = true; return; }
    ocupado = true; estado = 'Sincronizando…'; pintarEstado();
    try {
      let cambios = 0; do { otraVez = false; cambios += await unaVuelta(); } while (otraVez);
      estado = 'Todo al día.'; if (cambios && !document.querySelector('dialog[open]') && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { KK.aplicarTema(); KK.repintar(); }
    } catch (e) { estado = e.message; console.warn(e); } finally { ocupado = false; pintarEstado(); }
  };
  const pronto = () => { clearTimeout(reloj); reloj = setTimeout(KK.sincronizar, 3000); };

  KK.ventanaCuenta = () => {
    if (!activa()) return '';
    const s = sesion();
    return KK.ventana({ titulo: 'Mi cuenta', icono: 'guardar', cuerpo: s ? `<p>Sesión de <strong>${esc(s.correo)}</strong>. Tus cosas se sincronizan solas.</p><p class="pista" id="nube-estado">${esc(estado)}</p><div class="acciones">${KK.boton('Sincronizar ahora', 'nube-ya', { clase: 'principal' })}${KK.boton('Cerrar sesión', 'nube-salir')}</div>` : `<p>Inicia sesión para ver tus outfits en todos tus dispositivos.</p>${KK.campo('nu-correo', 'Correo', '', 'type="email" autocomplete="username"')}${KK.campo('nu-clave', 'Contraseña', '', 'type="password" autocomplete="current-password"')}<div class="acciones">${KK.boton('Iniciar sesión', 'nube-entrar', { clase: 'principal' })}</div>` });
  };
  Object.assign(KK.acciones, {
    'nube-entrar': async () => {
      const email = $('#nu-correo').value.trim(), password = $('#nu-clave').value; if (!email || !password) return KK.aviso('Escribe tu correo y contraseña', 'error');
      let j; try { j = await (await pedir('/auth/v1/token?grant_type=password', { method: 'POST', headers: JSONh, cuerpo: JSON.stringify({ email, password }) })).json(); }
      catch (e) { return KK.aviso(e.estado === 400 ? 'Correo o contraseña incorrectos' : e.message, 'error'); }
      // Un dispositivo, una cuenta: así no se mezclan los clósets de dos personas
      const antes = KK.local.leer('nube', null); if (antes && antes.uid !== j.user.id) return KK.aviso('Este dispositivo ya tiene las cosas de otra cuenta. Usa otro navegador.', 'error');
      guardarSesion(j); KK.repintar(); await KK.sincronizar(); KK.repintar(); KK.aviso('Sesión iniciada');
    },
    'nube-ya': () => KK.sincronizar(),
    'nube-salir': () => { KK.local.poner('sesion', null); KK.repintar(); KK.aviso('Sesión cerrada. Tus cosas siguen en este dispositivo.'); },
  });
  KK.oir('datos', pronto);
  addEventListener('online', pronto);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pronto(); });
  addEventListener('load', () => setTimeout(KK.sincronizar, 1500));
}
