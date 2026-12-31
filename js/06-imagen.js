/* =====================================================================
   06 · IMAGEN
   Todo ocurre dentro del dispositivo: ninguna foto sale de aquí.
   Reduce fotos, quita fondos lisos, detecta colores y arma láminas.
   ===================================================================== */
{
  const KK = window.KK;
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const pincel = (c) => c.getContext('2d', { willReadFrequently: true });

  KK.imagen = {
    lienzo, pincel,
    cargar: (url) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('No se pudo abrir esa imagen. Prueba con JPG o PNG.')); i.src = url; }),

    // Archivo → lienzo de tamaño razonable (así la memoria no se llena)
    async abrir(archivo, max = 1000) {
      if (!archivo || !/^image\//.test(archivo.type || 'image/')) throw new Error('Ese archivo no es una imagen.');
      const u = URL.createObjectURL(archivo);
      try {
        const i = await this.cargar(u); const k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight));
        const c = lienzo(i.naturalWidth * k, i.naturalHeight * k); pincel(c).drawImage(i, 0, 0, c.width, c.height); return c;
      } finally { URL.revokeObjectURL(u); }
    },
    // Safari no sabe crear WebP y entrega un PNG enorme: si la foto no tiene transparencia se usa JPEG
    async aBlob(c, tipo = 'image/webp', q = .88) {
      const hacer = (t) => new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('No se pudo procesar la imagen.'))), t, q));
      const b = await hacer(tipo); return tipo === 'image/webp' && b.type !== tipo && !this.conHuecos(c) ? hacer('image/jpeg') : b;
    },
    conHuecos(c) { const d = pincel(c).getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return true; return false; },
    // La nube acepta JPG, PNG y WebP de hasta 5 MB: lo que no cumpla se convierte y se achica
    async paraNube(b, tope = 4.5e6) {
      if (b.size <= tope && /^image\/(jpeg|png|webp)$/.test(b.type)) return b;
      const u = URL.createObjectURL(b);
      try {
        const i = await this.cargar(u);
        for (let k = Math.min(1, 1800 / Math.max(i.naturalWidth, i.naturalHeight)); k > .1; k *= .75) { const c = lienzo(i.naturalWidth * k, i.naturalHeight * k); pincel(c).drawImage(i, 0, 0, c.width, c.height); const s = await this.aBlob(c); if (s.size <= tope) return s; }
      } finally { URL.revokeObjectURL(u); }
      throw new Error('Foto demasiado pesada.');
    },
    aDataURL: (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(b); }),
    deDataURL(d) { const [cab, cuerpo] = d.split(','); const s = atob(cuerpo); const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: cab.match(/:(.*?);/)?.[1] || 'image/png' }); },

    // ¿La imagen ya viene recortada (con transparencia)?
    transparente(c) { const d = pincel(c).getImageData(0, 0, c.width, c.height).data; let n = 0, t = 0; for (let i = 3; i < d.length; i += 160) { t++; if (d[i] < 40) n++; } return n / t > .04; },

    /* Quitar fondo: parte de los bordes y avanza mientras el color se parezca
       al del fondo. Funciona muy bien con fondos lisos y luz pareja. */
    quitarFondo(orig, tol = 32, liso = false) {
      const w = orig.width, h = orig.height, img = pincel(orig).getImageData(0, 0, w, h), d = img.data;
      const bordes = []; const paso = Math.max(1, Math.floor((w + h) / 300));
      for (let x = 0; x < w; x += paso) bordes.push(x, x + (h - 1) * w);
      for (let y = 0; y < h; y += paso) bordes.push(y * w, w - 1 + y * w);
      const grupos = []; // colores que más se repiten en el borde
      for (const p of bordes) {
        const c = [d[p * 4], d[p * 4 + 1], d[p * 4 + 2]];
        const g = grupos.find((q) => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) < 28);
        if (g) { const n = ++g[3]; for (let i = 0; i < 3; i++) g[i] += (c[i] - g[i]) / n; } else grupos.push([...c, 1]);
      }
      const fondo = grupos.sort((a, b) => b[3] - a[3]).filter((g) => g[3] > bordes.length * .06).slice(0, 5);
      const dist = (i) => { let m = 999; for (const f of fondo) { const v = Math.hypot((d[i] - f[0]) * .9, (d[i + 1] - f[1]) * 1.1, (d[i + 2] - f[2]) * .9); if (v < m) m = v; } return m; };
      const visto = new Uint8Array(w * h), cola = new Int32Array(w * h); let a = 0, b = 0;
      const entra = (p, de) => { if (visto[p]) return; const i = p * 4; const v = dist(i); if (v < tol || (de >= 0 && v < tol * 2 && Math.hypot(d[i] - d[de * 4], d[i + 1] - d[de * 4 + 1], d[i + 2] - d[de * 4 + 2]) < tol * .14)) { visto[p] = 1; cola[b++] = p; } };
      for (let x = 0; x < w; x++) { entra(x, -1); entra(x + (h - 1) * w, -1); }
      for (let y = 0; y < h; y++) { entra(y * w, -1); entra(w - 1 + y * w, -1); }
      while (a < b) { const p = cola[a++], x = p % w; if (x > 0) entra(p - 1, p); if (x < w - 1) entra(p + 1, p); if (p >= w) entra(p - w, p); if (p < w * (h - 1)) entra(p + w, p); }
      // Limpia motas sueltas: solo quedan los trozos grandes (la prenda, un par de zapatos…)
      const grupo = new Int32Array(w * h), areas = [0];
      for (let q = 0; q < w * h; q++) {
        if (visto[q] || grupo[q]) continue; const n = areas.length; let area = 0; a = b = 0; cola[b++] = q; grupo[q] = n;
        while (a < b) { const p = cola[a++], x = p % w; area++; for (const v of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (v >= 0 && v < w * h && !visto[v] && !grupo[v]) { grupo[v] = n; cola[b++] = v; } }
        areas.push(area);
      }
      // Con fondo liso conocido (fotos simuladas) también se vacían los huecos cerrados: el asa de un bolso, entre las piernas…
      if (liso) {
        const vacio = new Uint8Array(w * h);
        for (let q = 0; q < w * h; q++) {
          if (visto[q] || vacio[q] || dist(q * 4) > tol * .6) continue; const zona = [q]; vacio[q] = 1;
          for (let n = 0; n < zona.length; n++) { const p = zona[n], x = p % w; for (const v of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (v >= 0 && v < w * h && !visto[v] && !vacio[v] && dist(v * 4) <= tol * .8) { vacio[v] = 1; zona.push(v); } }
          if (zona.length > w * h * .0012) for (const p of zona) visto[p] = 1;
        }
      }
      const minimo = areas.reduce((m, v) => Math.max(m, v), 0) * .03;
      for (let p = 0; p < w * h; p++) if (!visto[p] && areas[grupo[p]] < minimo) visto[p] = 1;
      for (let p = 0; p < w * h; p++) if (visto[p]) d[p * 4 + 3] = 0;
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const p = y * w + x; if (visto[p]) continue; const v = visto[p - 1] + visto[p + 1] + visto[p - w] + visto[p + w]; if (v) d[p * 4 + 3] = v > 2 ? 0 : v === 2 ? 110 : 170; } // borde suave
      const c = lienzo(w, h); pincel(c).putImageData(img, 0, 0); return c;
    },

    /* Deja el fondo de una simulación en un solo color. Conserva la sombra suave
       bajo los pies. Si no reconoce bien a la persona, devuelve la foto intacta. */
    fondoParejo(orig, hex) {
      const w = orig.width, h = orig.height, m = pincel(this.quitarFondo(orig, 20)).getImageData(0, 0, w, h).data; let n = 0, centro = 0, total = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = m[(y * w + x) * 4 + 3] === 0; if (v) n++; if (x > w * .46 && x < w * .54 && y > h * .2 && y < h * .8) { total++; if (!v) centro++; } }
      if (n < w * h * .25 || n > w * h * .92 || centro < total * .5) return orig;
      const img = pincel(orig).getImageData(0, 0, w, h), d = img.data, meta = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); const luz = (i) => d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11;
      const filas = Array.from({ length: h }, (_, y) => { let s = 0, k = 0; for (let x = 0; x < w * .05; x++) for (const p of [y * w + x, y * w + w - 1 - x]) if (m[p * 4 + 3] === 0) { s += luz(p * 4); k++; } return k ? s / k : 0; });
      const mezcla = new Float32Array(w * h), sombra = new Float32Array(w * h).fill(1);
      for (let p = 0; p < w * h; p++) { const a = m[p * 4 + 3]; if (a === 255) continue; mezcla[p] = 1 - a / 255; const f = filas[Math.floor(p / w)]; if (f && p > w * h * .8) { const q = luz(p * 4) / f; sombra[p] = q > .95 ? 1 : Math.max(.55, q + .05); } }
      for (let p = 0; p < w * h; p++) { const a = mezcla[p]; if (a) for (let i = 0; i < 3; i++) d[p * 4 + i] = d[p * 4 + i] * (1 - a) + meta[i] * sombra[p] * a; }
      const c = lienzo(w, h); pincel(c).putImageData(img, 0, 0); return c;
    },

    // Quita el espacio vacío alrededor
    ajustar(c) {
      const { width: w, height: h } = c, d = pincel(c).getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) return null;
      const s = lienzo(x1 - x0 + 1, y1 - y0 + 1); pincel(s).drawImage(c, -x0, -y0); return s;
    },

    // Los colores principales de la prenda, en orden
    colores(c, cuantos = 3) {
      const t = lienzo(60, 60 * c.height / c.width); pincel(t).drawImage(c, 0, 0, t.width, t.height);
      const d = pincel(t).getImageData(0, 0, t.width, t.height).data, g = [];
      for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const q = g.find((k) => Math.hypot(k.r - d[i], k.g - d[i + 1], k.b - d[i + 2]) < 46); if (q) { q.n++; q.r += (d[i] - q.r) / q.n; q.g += (d[i + 1] - q.g) / q.n; q.b += (d[i + 2] - q.b) / q.n; } else g.push({ r: d[i], g: d[i + 1], b: d[i + 2], n: 1 }); }
      const tot = g.reduce((s, k) => s + k.n, 0);
      return g.sort((a, b) => b.n - a.n).filter((k, i) => i === 0 || k.n > tot * .07).slice(0, cuantos).map((k) => '#' + [k.r, k.g, k.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''));
    },

    // Corta una hoja en N partes iguales (para fichas y vueltas hechas con IA)
    partir(c, n) { return Array.from({ length: n }, (_, i) => { const s = lienzo(c.width / n, c.height); pincel(s).drawImage(c, -i * c.width / n, 0); return s; }); },
  };
}
