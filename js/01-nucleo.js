/* =====================================================================
   01 · NÚCLEO
   Piezas pequeñas que usan todos los demás módulos:
   - KK            → la "caja" donde vive toda la app (evita choques de nombres)
   - KK.emitir/oir → los módulos se avisan cosas sin conocerse entre sí
   - KK.acciones   → qué pasa al tocar un botón con  data-accion="nombre"
   ===================================================================== */
window.KK = window.KK || {};
{
  const KK = window.KK;
  KK.VERSION = '1.15.1';
  KK.ESQUEMA = 1; // súbelo solo si cambia la forma de los datos guardados
  KK.EN_CLAUDE = !!(window.claude && typeof window.claude.use === 'function');

  KK.$ = (sel, raiz = document) => raiz.querySelector(sel);
  KK.$$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

  // Todo texto escrito por la persona pasa por aquí antes de entrar al HTML
  KK.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  KK.urlSegura = (u) => { try { const x = new URL(String(u).trim()); return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : ''; } catch { return ''; } };
  KK.id = (pre) => pre + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  KK.copia = (o) => JSON.parse(JSON.stringify(o));
  KK.limitar = (n, a, b) => Math.min(b, Math.max(a, n));

  // Fecha local en formato 2026-12-29 (sin líos de zona horaria)
  KK.fecha = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  KK.desdeFecha = (s) => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };

  // Azar repetible: con la misma semilla salen los mismos resultados
  KK.azar = (semilla) => { let h = 2166136261; for (const c of String(semilla)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // Memoria ligera del navegador (borradores). Puede fallar: nunca debe romper la app
  KK.local = {
    leer(k, def = null) { try { return JSON.parse(localStorage.getItem('kk_' + k)) ?? def; } catch { return def; } },
    poner(k, v) { try { localStorage.setItem('kk_' + k, JSON.stringify(v)); } catch { /* sin espacio o bloqueado */ } },
  };

  // Avisos entre módulos
  const oyentes = {};
  KK.oir = (ev, fn) => { (oyentes[ev] ||= []).push(fn); };
  KK.emitir = (ev, dato) => { (oyentes[ev] || []).forEach((fn) => { try { fn(dato); } catch (e) { KK.reportar(e); } }); };

  // Un solo punto para errores: la app avisa y sigue viva
  KK.reportar = (e) => { console.error(e); KK.aviso?.('Algo falló: ' + (e?.message || e), 'error'); };
  window.addEventListener('unhandledrejection', (e) => { KK.reportar(e.reason); e.preventDefault(); });

  // Botones: <button data-accion="guardar" data-id="...">
  KK.acciones = {};
  document.addEventListener('click', async (ev) => {
    const el = ev.target.closest('[data-accion]');
    if (!el || el.disabled) return;
    const fn = KK.acciones[el.dataset.accion];
    if (!fn) return;
    KK.sonar?.('clic');
    try { await fn(el, ev); } catch (e) { KK.reportar(e); }
  });

  // Sonidos de computador viejo, generados aquí mismo (sin archivos)
  let ctx;
  KK.sonar = (tipo) => {
    if (!KK.ajustes?.().sonidos) return;
    try {
      ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      const notas = { clic: [[1200, 0, .03]], guardar: [[784, 0, .09], [1047, .09, .09], [1568, .18, .16]], error: [[220, 0, .16], [185, .14, .2]], girar: [[600, 0, .06], [900, .06, .06], [1300, .12, .08]] }[tipo] || [];
      for (const [f, t, d] of notas) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = tipo === 'clic' ? 'square' : 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(tipo === 'clic' ? .02 : .07, ctx.currentTime + t);
        g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + t + d);
        o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + d);
      }
    } catch { /* el audio es opcional */ }
  };
}
