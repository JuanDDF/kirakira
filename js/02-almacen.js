/* =====================================================================
   02 · ALMACÉN  (la memoria de la app)
   Es el ÚNICO módulo que sabe dónde se guardan las cosas. Hay dos "motores":
   - local : IndexedDB, la base de datos que ya trae todo navegador.
   - nube  : la base privada del enlace de Claude (sincroniza celular y PC).
   El resto de la app solo conoce:  todos · uno · guardar · tirar · imagen…
   Un registro = { id, creado, actualizado, borrado?, ...campos }
   ===================================================================== */
{
  const KK = window.KK;
  const COLECCIONES = ['prendas', 'outfits', 'inspiracion', 'listas', 'agenda', 'ajustes', 'simulaciones'];
  const cache = Object.fromEntries(COLECCIONES.map((c) => [c, new Map()]));
  let motor = null;

  /* ---------- Motor 1: este dispositivo (IndexedDB) ---------- */
  function motorLocal() {
    let bd = null, abriendo = null; const urls = new Map();
    const conectar = () => (abriendo ||= new Promise((ok, no) => {
      const r = indexedDB.open('kirakira', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('registros'); r.result.createObjectStore('imagenes'); };
      r.onsuccess = () => { bd = r.result; bd.onversionchange = () => { bd?.close(); bd = null; }; bd.onclose = () => { bd = null; }; ok(); };
      r.onerror = () => no(r.error);
      r.onblocked = () => no(new Error('Cierra las otras pestañas de la app y vuelve a abrirla.'));
    }).finally(() => { abriendo = null; }));
    /* Todo pasa por aquí. Dos cuidados:
       - escribir termina cuando la base CONFIRMA la transacción, no cuando la acepta (con el disco lleno la deshace después);
       - el iPhone corta la conexión al dormir la app: se vuelve a abrir y se intenta otra vez. */
    const usar = async (tienda, modo, fn, intento = 0) => {
      try {
        if (!bd) await conectar();
        return await new Promise((ok, no) => {
          const t = bd.transaction(tienda, modo, modo === 'readwrite' ? { durability: 'strict' } : undefined); const r = fn(t.objectStore(tienda));
          t.oncomplete = () => ok(r?.result); t.onabort = t.onerror = () => no(t.error || r?.error || new Error('La memoria del navegador falló.'));
        });
      } catch (e) {
        if (intento < 2 && ['InvalidStateError', 'UnknownError', 'AbortError', 'TransactionInactiveError'].includes(e?.name)) { try { bd?.close(); } catch { /* ya estaba cerrada */ } bd = null; await new Promise((ok) => setTimeout(ok, 80)); return usar(tienda, modo, fn, intento + 1); }
        throw e;
      }
    };
    const leerTodo = async () => {
      let claves = []; const valores = await usar('registros', 'readonly', (t) => { const k = t.getAllKeys(); k.onsuccess = () => { claves = k.result; }; return t.getAll(); });
      return claves.map((k, i) => [k.slice(0, k.indexOf('/')), valores[i]]);
    };
    return {
      nombre: 'local',
      async abrir() {
        for (const [c, r] of await leerTodo()) if (cache[c] && r?.id) cache[c].set(r.id, r);
        navigator.storage?.persist?.().catch(() => {}); // pide al navegador no borrar los datos
      },
      leerTodo,
      poner: (col, reg) => usar('registros', 'readwrite', (t) => t.put(reg, col + '/' + reg.id)),
      // Datos internos (marca de sincronización, copias automáticas): junto a tus cosas, para que se conserven o se borren a la vez
      leerInterno: (k) => usar('registros', 'readonly', (t) => t.get(k)),
      ponerInterno: (k, v) => usar('registros', 'readwrite', (t) => (v === null ? t.delete(k) : t.put(v, k))),
      // Se guardan los bytes y el tipo, no el Blob: Safari en iPhone a veces no logra guardar Blobs
      async ponerImagen(blob, id = KK.id('img')) { const dato = { bytes: await blob.arrayBuffer(), tipo: blob.type }; await usar('imagenes', 'readwrite', (t) => t.put(dato, id)); return id; },
      async leerImagen(id) { const d = await usar('imagenes', 'readonly', (t) => t.get(id)); return d && !(d instanceof Blob) ? new Blob([d.bytes], { type: d.tipo }) : d; }, // las fotos antiguas siguen como Blob
      tieneImagen: async (id) => (await usar('imagenes', 'readonly', (t) => t.count(id))) > 0,
      async url(id) {
        if (!urls.has(id)) { const b = await this.leerImagen(id); if (!b) return ''; urls.set(id, URL.createObjectURL(b)); }
        return urls.get(id);
      },
      quitarImagen: (id) => usar('imagenes', 'readwrite', (t) => t.delete(id)),
    };
  }

  /* ---------- Motor 2: base privada del enlace de Claude ---------- */
  function motorNube(db, assets, base) {
    let muerto = false; const filas = new Map(); // una escritura a la vez por documento
    const col = (c) => db.collection(`${base}/lists/${c}`);
    return {
      nombre: 'nube',
      abrir: () => Promise.all(COLECCIONES.map((c) => new Promise((ok, no) => {
        let listo = false;
        const reloj = setTimeout(() => { if (!listo) { muerto = true; no(new Error('La conexión tardó demasiado.')); } }, 20000);
        col(c).onSnapshot((snap) => {
          if (muerto) return; let cambio = false;
          snap.docs.forEach((d) => {
            const r = d.data(); const mio = cache[c].get(r.id);
            if (!mio || (r.actualizado || 0) > (mio.actualizado || 0)) { cache[c].set(r.id, KK.copia(r)); cambio = true; }
          });
          if (!listo && !snap.metadata?.fromCache) { listo = true; clearTimeout(reloj); ok(); }
          else if (listo && cambio) KK.emitir('datos-remotos', c);
        }, (e) => { clearTimeout(reloj); if (!listo) no(e); else KK.reportar(e); });
      }))),
      poner(c, reg) {
        const k = c + '/' + reg.id;
        const tarea = (filas.get(k) || Promise.resolve()).catch(() => {}).then(() => col(c).doc(reg.id).set(KK.copia(reg)));
        filas.set(k, tarea); return tarea;
      },
      async ponerImagen(blob) { if (!assets) throw new Error('Aquí no se pueden subir fotos.'); return (await assets.upload(blob)).id; },
      async leerImagen(id) {
        try { const r = await fetch('/_blob/' + id); if (r.ok) return await r.blob(); } catch { /* se intenta por la otra vía */ }
        try { const i = await KK.imagen.cargar('/_blob/' + id); const c = KK.imagen.lienzo(i.naturalWidth, i.naturalHeight); KK.imagen.pincel(c).drawImage(i, 0, 0); return await KK.imagen.aBlob(c); } catch { return null; }
      },
      url: async (id) => '/_blob/' + id,
      quitarImagen: (id) => assets?.delete(id),
    };
  }

  // Un registro incompleto no debe tumbar una pantalla entera: se lee con lo mínimo que la app espera
  const sano = (c, r) => {
    const lista = (x) => (Array.isArray(x) ? x : []);
    if (r.vaciado) return r;
    if (c === 'outfits' || c === 'agenda' || c === 'simulaciones') { const p = lista(r.piezas).filter((x) => x?.prenda); if (p.length !== r.piezas?.length) r = { ...r, piezas: p }; }
    if (c === 'listas' && !Array.isArray(r.items)) r = { ...r, items: [] };
    if (c === 'prendas' && (!r.fotos || !KK.CATEGORIAS[r.categoria])) r = { ...r, fotos: r.fotos || {}, categoria: KK.CATEGORIAS[r.categoria] ? r.categoria : 'accesorios' };
    return r;
  };

  /* Varias pestañas abiertas: cada una avisa lo que guarda. Sin esto, una pestaña vieja podía pisar lo nuevo */
  const canal = 'BroadcastChannel' in window ? new BroadcastChannel('kirakira') : null;
  const adoptar = (c, r) => { const mio = cache[c]?.get(r?.id); if (!cache[c] || !r?.id || (mio && (mio.actualizado || 0) >= (r.actualizado || 0))) return false; cache[c].set(r.id, r); return true; };
  if (canal) canal.onmessage = (e) => { if (motor?.nombre === 'local' && adoptar(e.data.c, e.data.reg)) KK.emitir('datos-remotos', e.data.c); };

  const conLimite = (p, ms) => Promise.race([p, new Promise((ok) => setTimeout(() => ok(null), ms))]);

  const copiaDelDia = async () => {
    const hoy = KK.fecha(), vivos = (c) => [...cache[c].values()].filter((r) => !r.borrado); if (!vivos('prendas').length && !vivos('outfits').length) return; // nunca se copia un clóset vacío encima de uno bueno
    if (!(await motor.leerInterno('copia/' + hoy))) await motor.ponerInterno('copia/' + hoy, { id: hoy, datos: Object.fromEntries(COLECCIONES.map((c) => [c, vivos(c)])) });
    for (const v of (await KK.almacen.copias()).slice(7)) await motor.ponerInterno('copia/' + v.id, null);
  };

  KK.almacen = {
    COLECCIONES,
    get motor() { return motor?.nombre; },

    async iniciar() {
      if (KK.EN_CLAUDE) {
        try {
          const [db, assets, user] = await Promise.all(['db', 'assets', 'user'].map((n) => conLimite(window.claude.use(n), 25000)));
          const yo = user && (await user.id());
          if (db && yo) { const m = motorNube(db, assets, 'data/users/' + yo); await m.abrir(); motor = m; return; }
        } catch (e) { console.warn('Nube no disponible:', e); }
        KK.modoTemporal = true; // se avisa en pantalla: nada de fallar en silencio
      }
      motor = motorLocal(); await motor.abrir(); copiaDelDia().catch((e) => console.warn('Sin copia automática', e));
    },

    todos: (c) => [...cache[c].values()].filter((r) => !r.borrado).map((r) => sano(c, r)),
    papelera: (c) => [...cache[c].values()].filter((r) => r.borrado && !r.vaciado),
    crudo: (c) => [...cache[c].values()],
    uno: (c, id) => { const r = cache[c].get(id); return r && sano(c, r); },

    async guardar(c, reg, { conservarFecha = false } = {}) {
      const ahora = Date.now(); const antes = cache[c].get(reg.id);
      const nuevo = KK.copia({ creado: ahora, ...reg, actualizado: conservarFecha ? reg.actualizado || ahora : Math.max(ahora, (antes?.actualizado || 0) + 1) });
      cache[c].set(nuevo.id, nuevo);
      try { await motor.poner(c, nuevo); } catch (e) {
        if (cache[c].get(nuevo.id) === nuevo) { if (antes) cache[c].set(nuevo.id, antes); else cache[c].delete(nuevo.id); }
        throw new Error('No se pudo guardar. ' + (e?.name === 'QuotaExceededError' ? 'No queda espacio: vacía la papelera.' : e?.message || ''));
      }
      canal?.postMessage({ c, reg: nuevo }); KK.emitir('datos', c); return nuevo;
    },

    // Tirar no destruye: va a la papelera y se puede recuperar
    tirar: (c, reg) => KK.almacen.guardar(c, { ...reg, borrado: true }),
    recuperar: (c, reg) => KK.almacen.guardar(c, { ...reg, borrado: false }),

    // Las imágenes se guardan aparte y se citan como "img:xxxx"
    async guardarImagen(blob) { return 'img:' + (await motor.ponerImagen(blob)); },
    async url(ref) {
      if (!ref) return '';
      if (ref.startsWith('muestra:')) return KK.muestras.url(ref);
      if (ref.startsWith('img:')) return motor.url(ref.slice(4));
      return '';
    },

    // Para sincronizar: fotos por su nombre y registros tal como vienen de la cuenta
    foto: (id) => motor.leerImagen(id),
    tieneFoto: (id) => motor.tieneImagen(id),
    ponerFoto: (id, blob) => motor.ponerImagen(blob, id),
    // La memoria se actualiza ANTES de escribir: si guardas algo mientras tanto, lo tuyo no queda tapado por lo que llegó
    async recibir(c, reg) {
      const antes = cache[c].get(reg.id); cache[c].set(reg.id, reg);
      try { await motor.poner(c, reg); } catch (e) { if (cache[c].get(reg.id) === reg) { if (antes) cache[c].set(reg.id, antes); else cache[c].delete(reg.id); } throw e; }
      canal?.postMessage({ c, reg });
    },
    interno: (k) => motor.leerInterno(k),
    ponerInterno: (k, v) => motor.ponerInterno(k, v),
    // Al volver a la app se relee el disco: una pestaña dormida no recibe los avisos de las otras
    async releer() { if (motor?.nombre !== 'local') return; const c = new Set(); for (const [k, r] of await motor.leerTodo()) if (adoptar(k, r)) c.add(k); c.forEach((k) => KK.emitir('datos-remotos', k)); },

    /* ---------- Copias automáticas: una por día, las últimas 7, sin fotos ---------- */
    async copias() { const l = await motor.leerTodo(); return l.filter(([k]) => k === 'copia').map(([, r]) => r).sort((a, b) => b.id.localeCompare(a.id)); },
    // Devuelve lo que falte. Nunca reemplaza: un outfit que cambió de prendas vuelve como copia aparte
    async recuperarCopia(id) {
      const x = await motor.leerInterno('copia/' + id); if (!x) throw new Error('Esa copia ya no está.'); let n = 0;
      for (const c of COLECCIONES) if (c !== 'ajustes') for (const r of x.datos[c] || []) {
        const hoy = cache[c].get(r.id);
        if (!hoy || hoy.borrado) { await KK.almacen.guardar(c, { ...r, borrado: false }); n++; }
        else if (c === 'outfits' && !KK.mismasPrendas(sano(c, hoy).piezas, sano(c, r).piezas) && !KK.almacen.todos('outfits').some((o) => KK.mismasPrendas(o.piezas, sano(c, r).piezas))) { await KK.almacen.guardar(c, { ...r, id: KK.id('o'), nombre: `${r.nombre} (${id})` }); n++; }
      }
      return n;
    },

    async vaciarPapelera() {
      // Una prenda que todavía usa un outfit, una simulación o la agenda no se destruye: el look quedaría incompleto
      const puestas = new Set(['outfits', 'simulaciones', 'agenda'].flatMap((c) => KK.almacen.todos(c)).flatMap((r) => r.piezas.map((x) => x.prenda))); let quedan = 0;
      const enUso = new Set(COLECCIONES.flatMap((c) => KK.almacen.todos(c)).flatMap((r) => JSON.stringify(r).match(/img:[\w-]+/g) || []));
      for (const c of COLECCIONES) for (const r of KK.almacen.papelera(c)) {
        if (c === 'prendas' && puestas.has(r.id)) { quedan++; (JSON.stringify(r).match(/img:[\w-]+/g) || []).forEach((x) => enUso.add(x)); continue; }
        for (const ref of new Set(JSON.stringify(r).match(/img:[\w-]+/g) || [])) if (!enUso.has(ref)) await Promise.resolve(motor.quitarImagen(ref.slice(4))).catch(() => {});
        await KK.almacen.guardar(c, { id: r.id, creado: r.creado, borrado: true, vaciado: true });
      }
      return quedan;
    },

    /* ---------- Respaldo: un archivo con todo, incluidas las fotos ---------- */
    async exportar() {
      const datos = Object.fromEntries(COLECCIONES.map((c) => [c, KK.almacen.crudo(c)]));
      const imagenes = {};
      for (const ref of new Set(JSON.stringify(datos).match(/img:[\w-]+/g) || [])) {
        const b = await motor.leerImagen(ref.slice(4));
        if (b) imagenes[ref] = await KK.imagen.aDataURL(b);
      }
      return new Blob([JSON.stringify({ app: 'kirakira', esquema: KK.ESQUEMA, fecha: new Date().toISOString(), datos, imagenes })], { type: 'application/json' });
    },

    // Importar COMBINA: de cada cosa gana la versión más reciente. No borra lo demás
    async importar(archivo) {
      let r; try { r = JSON.parse(await archivo.text()); } catch { throw new Error('Ese archivo no es un respaldo de la app.'); }
      if (r?.app !== 'kirakira' || !r.datos) throw new Error('Ese archivo no es un respaldo de la app.');
      if (r.esquema > KK.ESQUEMA) throw new Error('El respaldo es de una versión más nueva. Actualiza la app primero.');
      const mapa = {}; let n = 0;
      for (const c of COLECCIONES) for (const reg of r.datos[c] || []) {
        if (!reg || typeof reg.id !== 'string') continue;
        const mio = cache[c].get(reg.id);
        if (mio && (mio.actualizado || 0) >= (reg.actualizado || 0)) continue;
        let txt = JSON.stringify(reg);
        for (const ref of new Set(txt.match(/img:[\w-]+/g) || [])) {
          if (!mapa[ref] && r.imagenes?.[ref]) { const id = ref.slice(4); mapa[ref] = motor.tieneImagen && (await motor.tieneImagen(id)) ? ref : 'img:' + (await motor.ponerImagen(KK.imagen.deDataURL(r.imagenes[ref]), id)); }
          if (mapa[ref]) txt = txt.replaceAll('"' + ref + '"', '"' + mapa[ref] + '"');
        }
        await KK.almacen.guardar(c, JSON.parse(txt), { conservarFecha: true }); n++;
      }
      return n;
    },

    async espacio() { try { const e = await navigator.storage.estimate(); return motor.nombre === 'local' ? e.usage : null; } catch { return null; } },
  };

  /* Cualquier <img data-ref="..."> se llena sola cuando aparece en pantalla */
  const llenar = async (img) => {
    const ref = img.dataset.ref; if (!ref || img.dataset.hecho === ref) return; img.dataset.hecho = ref;
    try { const u = await KK.almacen.url(ref); if (img.dataset.ref === ref) { if (u) img.src = u; else img.classList.add('rota'); } } catch { img.classList.add('rota'); }
  };
  new MutationObserver((ms) => ms.forEach((m) => {
    if (m.type === 'attributes') llenar(m.target);
    m.addedNodes.forEach((n) => { if (n.nodeType !== 1) return; if (n.matches('img[data-ref]')) llenar(n); n.querySelectorAll('img[data-ref]').forEach(llenar); });
  })).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-ref'] });
}
