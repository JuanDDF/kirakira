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
    let bd;
    const pedir = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
    const tienda = (n, modo = 'readonly') => bd.transaction(n, modo).objectStore(n);
    const urls = new Map();
    return {
      nombre: 'local',
      async abrir() {
        bd = await new Promise((ok, no) => {
          const r = indexedDB.open('kirakira', 1);
          r.onupgradeneeded = () => { r.result.createObjectStore('registros'); r.result.createObjectStore('imagenes'); };
          r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
          r.onblocked = () => no(new Error('Cierra las otras pestañas de la app y vuelve a abrirla.'));
        });
        bd.onversionchange = () => bd.close();
        const t = tienda('registros');
        const [claves, valores] = await Promise.all([pedir(t.getAllKeys()), pedir(t.getAll())]);
        claves.forEach((k, i) => { const c = k.slice(0, k.indexOf('/')); cache[c]?.set(valores[i].id, valores[i]); });
        navigator.storage?.persist?.().catch(() => {}); // pide al navegador no borrar los datos
      },
      poner: (col, reg) => pedir(tienda('registros', 'readwrite').put(reg, col + '/' + reg.id)),
      // Se guardan los bytes y el tipo, no el Blob: Safari en iPhone a veces no logra guardar Blobs
      async ponerImagen(blob, id = KK.id('img')) { const dato = { bytes: await blob.arrayBuffer(), tipo: blob.type }; await pedir(tienda('imagenes', 'readwrite').put(dato, id)); return id; },
      async leerImagen(id) { const d = await pedir(tienda('imagenes').get(id)); return d && !(d instanceof Blob) ? new Blob([d.bytes], { type: d.tipo }) : d; }, // las fotos antiguas siguen como Blob
      async url(id) {
        if (!urls.has(id)) { const b = await this.leerImagen(id); if (!b) return ''; urls.set(id, URL.createObjectURL(b)); }
        return urls.get(id);
      },
      quitarImagen: (id) => pedir(tienda('imagenes', 'readwrite').delete(id)),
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

  const conLimite = (p, ms) => Promise.race([p, new Promise((ok) => setTimeout(() => ok(null), ms))]);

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
      motor = motorLocal(); await motor.abrir();
    },

    todos: (c) => [...cache[c].values()].filter((r) => !r.borrado),
    papelera: (c) => [...cache[c].values()].filter((r) => r.borrado && !r.vaciado),
    crudo: (c) => [...cache[c].values()],
    uno: (c, id) => cache[c].get(id),

    async guardar(c, reg, { conservarFecha = false } = {}) {
      const ahora = Date.now(); const antes = cache[c].get(reg.id);
      const nuevo = KK.copia({ creado: ahora, ...reg, actualizado: conservarFecha ? reg.actualizado || ahora : Math.max(ahora, (antes?.actualizado || 0) + 1) });
      cache[c].set(nuevo.id, nuevo);
      try { await motor.poner(c, nuevo); } catch (e) {
        if (antes) cache[c].set(nuevo.id, antes); else cache[c].delete(nuevo.id);
        throw new Error('No se pudo guardar. ' + (e?.name === 'QuotaExceededError' ? 'No queda espacio: vacía la papelera.' : e?.message || ''));
      }
      KK.emitir('datos', c); return nuevo;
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
    async tieneFoto(id) { return !!(await motor.leerImagen(id)); },
    ponerFoto: (id, blob) => motor.ponerImagen(blob, id),
    async recibir(c, reg) { await motor.poner(c, reg); cache[c].set(reg.id, reg); },

    async vaciarPapelera() {
      const enUso = new Set(COLECCIONES.flatMap((c) => KK.almacen.todos(c)).flatMap((r) => JSON.stringify(r).match(/img:[\w-]+/g) || []));
      for (const c of COLECCIONES) for (const r of KK.almacen.papelera(c)) {
        for (const ref of new Set(JSON.stringify(r).match(/img:[\w-]+/g) || [])) if (!enUso.has(ref)) await Promise.resolve(motor.quitarImagen(ref.slice(4))).catch(() => {});
        await KK.almacen.guardar(c, { id: r.id, creado: r.creado, borrado: true, vaciado: true });
      }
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
          if (!mapa[ref] && r.imagenes?.[ref]) mapa[ref] = await KK.almacen.guardarImagen(KK.imagen.deDataURL(r.imagenes[ref]));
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
