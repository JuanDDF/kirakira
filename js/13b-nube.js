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
  let estado = '', fallo = false, enCurso = null, otraVez = false, reloj = null;

  /* Con límite de tiempo hasta terminar de leer la respuesta: si el iPhone duerme la app
     a media petición, sin esto la sincronización se quedaba esperando para siempre. */
  const pedir = async (ruta, { cuerpo, token, ms = 30000, leer = 'text', ...op } = {}) => {
    const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), ms); let r;
    try {
      r = await fetch(cfg().url.replace(/\/+$/, '') + ruta, { ...op, signal: corte.signal, cache: 'no-store', body: cuerpo, headers: { apikey: cfg().clave, ...(token ? { Authorization: 'Bearer ' + token } : {}), ...op.headers } });
      if (r.ok) return await r[leer]();
    } catch { throw new Error('Sin conexión con tu cuenta. Se sincronizará después.'); } finally { clearTimeout(reloj); }
    throw Object.assign(new Error(r.status === 540 ? 'Tu proyecto de Supabase está en pausa. Reactívalo en su panel.' : `La nube respondió con un error (${r.status}).`), { estado: r.status });
  };
  const JSONh = { 'Content-Type': 'application/json' };
  const guardarSesion = (j) => KK.local.poner('sesion', { uid: j.user.id, correo: j.user.email, token: j.access_token, renovar: j.refresh_token, vence: Date.now() + (j.expires_in - 60) * 1000 });
  const token = async (forzar = false) => {
    const s = sesion(); if (!s) throw new Error('Inicia sesión.');
    if (!forzar && Date.now() < s.vence) return s.token;
    try { guardarSesion(await pedir('/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: JSONh, leer: 'json', cuerpo: JSON.stringify({ refresh_token: s.renovar }) })); }
    catch (e) {
      if (sesion() && sesion().renovar !== s.renovar) return sesion().token; // otra pestaña la renovó primero
      if (e.estado === 400 || e.estado === 401) { KK.local.poner('sesion', null); KK.aviso('Tu sesión venció. Inicia sesión otra vez en Ajustes para seguir guardando en tu cuenta.', 'error'); throw new Error('Tu sesión venció.'); } throw e;
    }
    return sesion().token;
  };
  const refs = (r) => new Set((JSON.stringify(r).match(/img:[\w-]+/g) || []).map((x) => x.slice(4)));

  // Un registro dañado no detiene a los demás: se salta y se reintenta en la próxima vuelta
  const propio = (e) => [400, 404, 409, 413, 415, 422].includes(e.estado) || /^Foto|^No se pudo (abrir|procesar)/.test(e.message);
  const REVISION = 3; // al subirlo, cada dispositivo vuelve a comparar todo una vez

  /* La marca dice qué está ya sincronizado. Vive en la misma base que tus cosas: antes estaba
     aparte y, si el navegador borraba solo la base, la app creía tener todo y no lo volvía a bajar. */
  const leerMarca = async (uid) => {
    const m = await A.interno('meta/nube'); if (m?.uid === uid) return m;
    const vieja = KK.local.leer('nube', null), hay = A.crudo('prendas').length + A.crudo('outfits').length > 0;
    return vieja?.uid === uid && hay ? { ...vieja, id: 'nube' } : { id: 'nube', uid, desde: '', vistos: {}, fotos: {}, nueva: true };
  };

  /* Cambiaste algo aquí sin conexión y también en otro dispositivo: no se pierde ninguno de los dos.
     Devuelve lo que debe quedar, y guarda aparte la otra versión si de verdad es distinta. */
  const esencia = (c, r) => JSON.stringify(c === 'outfits' ? [r.nombre, r.nota || '', [...new Set((r.piezas || []).map((x) => x.prenda))].sort()] : c === 'listas' ? [r.nombre, [...(r.items || [])].sort()] : [r.nota || '', r.enlace || '', r.foto || '']);
  const resolver = async (c, mio, suyo) => {
    const [gana, pierde] = (suyo.actualizado || 0) >= (mio.actualizado || 0) ? [suyo, mio] : [mio, suyo]; const nuevo = (r) => ({ ...r, actualizado: Math.max(mio.actualizado || 0, suyo.actualizado || 0) + 1 });
    if (gana.borrado && !pierde.borrado) return nuevo(pierde); // entre borrar y conservar, se conserva
    if (gana.borrado || pierde.borrado) return gana;
    if (c === 'simulaciones') { const l = [...new Set([...(gana.refs || []), ...(pierde.refs || [])])]; return l.length === gana.refs?.length ? gana : nuevo({ ...gana, refs: l, origenes: { ...pierde.origenes, ...gana.origenes } }); }
    if (['outfits', 'listas', 'inspiracion'].includes(c) && esencia(c, gana) !== esencia(c, pierde)) await A.guardar(c, { ...pierde, id: KK.id(c[0]), ...(pierde.nombre ? { nombre: pierde.nombre + ' (otra versión)' } : {}) });
    return gana;
  };

  const unaVuelta = async (completa) => {
    await A.releer(); // lo que otra pestaña haya guardado
    const s = sesion(), t = await token(); const marca = await leerMarca(s.uid); let cambios = 0, fallas = 0, frenado = null;
    const primera = !!marca.nueva; delete marca.nueva; const antes = { ...marca.vistos }; marca.faltan ||= {};
    // Hay conflicto si cambió aquí Y también allá desde la última vez. En un dispositivo recién conectado no se puede saber: gana lo más reciente
    const conflicto = (c, k, mio, suyo) => (primera ? c === 'simulaciones' : antes[k] !== mio.actualizado && antes[k] !== suyo.actualizado);
    const apuntar = () => A.ponerInterno('meta/nube', marca);
    completa ||= marca.revision !== REVISION;
    if (completa) {
      Object.assign(marca, { desde: '', vistos: {}, revision: REVISION, faltan: {}, reintento: 0 });
      // Se pregunta qué fotos hay de verdad en la cuenta: las que falten se vuelven a subir
      try { const hay = {}; for (let n = 0; ; n += 1000) { const l = await pedir('/storage/v1/object/list/kk', { method: 'POST', token: t, headers: JSONh, leer: 'json', cuerpo: JSON.stringify({ prefix: s.uid, limit: 1000, offset: n, sortBy: { column: 'name', order: 'asc' } }) }); for (const x of l) hay[x.name] = 1; if (l.length < 1000) break; } marca.fotos = hay; }
      catch (e) { if (!propio(e)) throw e; }
    }
    const bajarFoto = async (id) => {
      try { await A.ponerFoto(id, await pedir(`/storage/v1/object/authenticated/kk/${s.uid}/${id}`, { token: t, ms: 90000, leer: 'blob' })); marca.fotos[id] = 1; delete marca.faltan[id]; return true; }
      catch (e) { if (!propio(e)) throw e; marca.faltan[id] = 1; return false; }
    };
    /* 1. Bajar lo nuevo. Se avanza por el sello del último registro, no por posición: si algo cambia a mitad de camino no se salta nada */
    let sello = marca.desde ? new Date(Date.parse(marca.desde) - 60000).toISOString() : '1970-01-01T00:00:00Z', ultimo = marca.desde; const leidos = new Set();
    const recibirUno = async (f) => {
      const r = f.datos, c = f.coleccion, k = c + '/' + f.id; if (!r?.id) return;
      if (c !== 'ajustes' && r.actualizado === A.uno(c, f.id)?.actualizado && !completa) { marca.vistos[k] = r.actualizado; return; }
      for (const id of refs(r)) if (!(await A.tieneFoto(id)) && await bajarFoto(id)) cambios++;
      const mio = A.crudo(c).find((x) => x.id === f.id); // se mira después de bajar las fotos: pudo cambiar mientras tanto
      if (mio && mio.actualizado === r.actualizado) { marca.vistos[k] = r.actualizado; return; }
      let queda = r;
      if (mio && c === 'ajustes') { if (!primera) { queda = KK.combinarAjustes(mio, r); if (JSON.stringify(queda.tiempos) !== JSON.stringify(r.tiempos || {}) || queda.actualizado !== r.actualizado) queda.actualizado = Math.max(mio.actualizado || 0, r.actualizado || 0) + 1; } }
      else if (mio && conflicto(c, k, mio, r)) queda = await resolver(c, mio, r);
      else if (mio && (mio.actualizado || 0) > (r.actualizado || 0)) return; // lo mío es más nuevo: se sube en el paso 2
      if (queda !== mio) { if (A.crudo(c).find((x) => x.id === f.id) !== mio) { otraVez = true; throw Object.assign(new Error('Foto: cambió mientras se bajaba'), { repetir: true }); } await A.recibir(c, queda); cambios++; }
      marca.vistos[k] = r.actualizado; // si quedó una mezcla, su fecha es otra y se subirá
    };
    for (;;) {
      const filas = (await pedir(`/rest/v1/kk_registros?select=coleccion,id,datos,sello&sello=gte.${encodeURIComponent(sello)}&order=sello.asc,coleccion.asc,id.asc&limit=500`, { token: t, leer: 'json' })); const nuevas = filas.filter((f) => !leidos.has(f.coleccion + '/' + f.id + f.sello));
      for (const f of nuevas) {
        leidos.add(f.coleccion + '/' + f.id + f.sello); sello = f.sello; if (!A.COLECCIONES.includes(f.coleccion)) { if (!frenado) ultimo = f.sello; continue; }
        // Si uno no se puede guardar (sin espacio), la marca no avanza: se reintenta y lo tuyo se sube igual
        try { await recibirUno(f); if (!frenado) ultimo = f.sello; } catch (e) { if (e.estado && !propio(e) || /^Sin conexión/.test(e.message)) throw e; frenado ||= f.sello; if (!e.repetir) { fallas++; console.warn('No bajó', f.coleccion, f.id, e); } }
      }
      if (filas.length < 500 || !nuevas.length) break;
    }
    marca.desde = ultimo || new Date(0).toISOString(); await apuntar();
    if (Object.keys(marca.faltan).length && Date.now() - (marca.reintento || 0) > 6e5) { marca.reintento = Date.now(); for (const id of Object.keys(marca.faltan)) if (await A.tieneFoto(id)) delete marca.faltan[id]; else if (await bajarFoto(id)) cambios++; }
    /* 2. Subir lo mío (las fotos primero) */
    const cola = A.COLECCIONES.flatMap((c) => A.crudo(c).map((r) => [c, r])).filter(([c, r]) => marca.vistos[c + '/' + r.id] !== r.actualizado);
    for (const [n, [c, r]] of cola.entries()) {
      estado = `Subiendo ${n + 1} de ${cola.length}…`; pintarEstado();
      try {
        for (const id of refs(r)) if (!marca.fotos[id]) {
          const original = await A.foto(id); if (!original) continue; const b = await KK.imagen.paraNube(original);
          await pedir(`/storage/v1/object/kk/${s.uid}/${id}`, { method: 'POST', token: t, ms: 90000, cuerpo: b, headers: { 'Content-Type': b.type, 'x-upsert': 'true' } }); marca.fotos[id] = 1; await apuntar();
        }
        await pedir('/rest/v1/kk_registros?on_conflict=user_id,coleccion,id', { method: 'POST', token: t, headers: { ...JSONh, Prefer: 'resolution=merge-duplicates,return=minimal' }, cuerpo: JSON.stringify({ coleccion: c, id: r.id, datos: r, actualizado: r.actualizado }) });
        marca.vistos[c + '/' + r.id] = r.actualizado; await apuntar();
      } catch (e) { if (!propio(e)) throw e; fallas++; console.warn('No subió', c, r.id, e); }
    }
    await apuntar(); vistos = marca.vistos;
    return { cambios, fallas };
  };

  /* ---------- Estado a la vista ---------- */
  let vistos = null; // null = aún no se sabe
  const sinSubir = () => (vistos ? A.COLECCIONES.filter((c) => c !== 'ajustes').reduce((n, c) => n + A.crudo(c).filter((r) => vistos[c + '/' + r.id] !== r.actualizado).length, 0) : 0);
  KK.franjaNube = () => {
    if (!activa() || A.motor !== 'local') return '';
    if (!sesion()) return KK.outfits().length ? `<div class="franja mal"><span>Tus outfits están solo en este dispositivo.</span>${KK.boton('Iniciar sesión', 'ir', { data: { v: 'ajustes' } })}</div>` : '';
    const n = sinSubir(); return `<div class="franja${fallo ? ' mal' : ''}" data-franja><span>${!vistos && !fallo ? 'Revisando tu cuenta…' : n || fallo ? `${n ? `${n} ${n === 1 ? 'cosa' : 'cosas'} por subir a tu cuenta.` : ''} ${fallo ? esc(estado) : ''}` : 'Todo está guardado en tu cuenta.'}</span></div>`;
  };
  const cuantos = () => { const n = (c, uno, varios) => { const k = A.todos(c).length; return `${k} ${k === 1 ? uno : varios}`; }; return `${n('prendas', 'prenda', 'prendas')}, ${n('outfits', 'outfit', 'outfits')} y ${n('simulaciones', 'simulación', 'simulaciones')}`; };
  const pintarEstado = () => { const e = $('#nube-estado'); if (e) e.textContent = estado; const f = $('[data-franja]'); if (f) f.outerHTML = KK.franjaNube(); };

  // Una sola pestaña sincroniza a la vez
  const turno = (fn) => (navigator.locks ? navigator.locks.request('kirakira-nube', AbortSignal.timeout ? { signal: AbortSignal.timeout(20000) } : {}, fn).catch((e) => { if (!/Abort|Timeout/.test(e?.name)) throw e; estado = 'Otra pestaña está sincronizando.'; pintarEstado(); }) : fn());
  const correr = async (completa) => {
    estado = 'Sincronizando…'; pintarEstado(); let cambios = 0;
    try {
      let v, vueltas = 0; do { otraVez = false; try { v = await unaVuelta(completa); } catch (e) { if (e.estado !== 401) throw e; await token(true); v = await unaVuelta(completa); } completa = false; cambios += v.cambios; } while (otraVez && ++vueltas < 5);
      const hora = new Date().toLocaleTimeString('es', { hour: 'numeric', minute: '2-digit' }); fallo = v.fallas > 0;
      estado = fallo ? `${v.fallas} ${v.fallas === 1 ? 'cosa no se pudo sincronizar' : 'cosas no se pudieron sincronizar'}. Se reintentará solo.` : `Todo al día (${hora}): ${cuantos()}.`;
    } catch (e) { fallo = true; estado = e.message; console.warn(e); } finally { pintarEstado(); if (cambios) KK.emitir('datos-remotos', 'ajustes'); }
  };
  KK.sincronizar = async (completa = false) => {
    if (!activa() || !sesion() || A.motor !== 'local') return;
    if (enCurso) { otraVez = true; await enCurso; if (completa !== true) return; }
    enCurso = turno(() => correr(completa === true)).finally(() => { enCurso = null; }); return enCurso;
  };
  const pronto = () => { clearTimeout(reloj); reloj = setTimeout(() => { reloj = null; KK.sincronizar(); }, 1500); };
  KK.hayCuenta = () => activa() && !!sesion();

  KK.ventanaCuenta = () => {
    if (!activa()) return '';
    const s = sesion();
    return KK.ventana({ titulo: 'Mi cuenta', icono: 'guardar', cuerpo: s ? `<p>Sesión de <strong>${esc(s.correo)}</strong>. Tus cosas se sincronizan solas. Para comparar dos dispositivos, toca Sincronizar ahora en ambos: los números deben coincidir.</p><p class="pista" id="nube-estado">${esc(estado)}</p><div class="acciones">${KK.boton('Sincronizar ahora', 'nube-ya', { clase: 'principal' })}${KK.boton('Cerrar sesión', 'nube-salir')}</div>` : `<p>Inicia sesión para ver tus outfits en todos tus dispositivos.</p>${KK.campo('nu-correo', 'Correo', '', 'type="email" autocomplete="username"')}${KK.campo('nu-clave', 'Contraseña', '', 'type="password" autocomplete="current-password"')}<div class="acciones">${KK.boton('Iniciar sesión', 'nube-entrar', { clase: 'principal' })}</div>` });
  };
  Object.assign(KK.acciones, {
    'nube-entrar': async () => {
      const email = $('#nu-correo').value.trim(), password = $('#nu-clave').value; if (!email || !password) return KK.aviso('Escribe tu correo y contraseña', 'error');
      let j; try { j = await pedir('/auth/v1/token?grant_type=password', { method: 'POST', headers: JSONh, leer: 'json', cuerpo: JSON.stringify({ email, password }) }); }
      catch (e) { return KK.aviso(e.estado === 400 ? 'Correo o contraseña incorrectos' : e.message, 'error'); }
      // Un dispositivo, una cuenta: así no se mezclan los clósets de dos personas
      const antes = (await A.interno('meta/nube')) || KK.local.leer('nube', null); if (antes && antes.uid !== j.user.id) return KK.aviso('Este dispositivo ya tiene las cosas de otra cuenta. Usa otro navegador.', 'error');
      guardarSesion(j); KK.repintar(); await KK.sincronizar(); KK.repintar(); KK.aviso(fallo ? estado : 'Sesión iniciada', fallo ? 'error' : 'ok');
    },
    'nube-ya': async () => { await KK.sincronizar(true); KK.aviso(estado, fallo ? 'error' : 'ok'); },
    'nube-salir': async () => {
      const n = sinSubir(); if (n && !(await KK.confirmar('Cerrar sesión', `Hay ${n} ${n === 1 ? 'cosa' : 'cosas'} sin subir a tu cuenta. Seguirán en este dispositivo, pero no en los demás.`, 'Cerrar sesión'))) return;
      KK.local.poner('sesion', null); KK.repintar(); KK.aviso('Sesión cerrada. Tus cosas siguen en este dispositivo.'); },
  });
  KK.oir('datos', pronto);
  addEventListener('online', pronto);
  // Al volver se relee el disco; al salir se sube de inmediato lo que estaba esperando
  document.addEventListener('visibilitychange', () => { if (!document.hidden) A.releer().catch(() => {}).then(pronto); else if (reloj) { clearTimeout(reloj); reloj = null; KK.sincronizar(); } });
  addEventListener('focus', pronto); addEventListener('pageshow', (e) => { if (e.persisted) pronto(); });
  setInterval(() => { if (!document.hidden && navigator.onLine !== false) KK.sincronizar(); }, 45000); // con la app abierta en los dos, los cambios llegan solos
  addEventListener('load', () => setTimeout(KK.sincronizar, 1500));
}
