/* =====================================================================
   09b · CLIMA REAL Y FAMILIAS DE COLOR
   Clima: Open-Meteo (gratis para uso personal, sin clave). Solo se envía la
   ciudad que escribes o tu ubicación redondeada a unos 11 km.
   La colorimetría está en 09c-colorimetria.js.
   ===================================================================== */
{
  const KK = window.KK; const { esc, $ } = KK;
  const lugar = () => KK.local.leer('lugar', null);
  const datos = () => { const d = KK.local.leer('tiempo', null); return d && d.dia === KK.fecha() && Date.now() - d.hora < 6 * 36e5 ? d : null; };
  let pidiendo = false, fallo = 0;

  const clasificar = (d) => {
    const t = Math.round((d.sensacion + d.max) / 2);
    const clave = d.lluvia >= 60 || d.llueve > 0.2 ? 'lluvia' : t < 17 ? 'frio' : t < 24 ? 'templado' : 'calido';
    return { ...d, clave, humedo: d.humedad >= 70 && t >= 22 };
  };
  const pedir = async (url) => { const r = await fetch(url, { signal: AbortSignal.timeout?.(12000) }); if (!r.ok) throw new Error('El servicio del clima no respondió'); return r.json(); };
  const traer = async () => {
    const l = lugar(); if (!l || pidiendo) return; pidiendo = true;
    try {
      const j = await pedir(`https://api.open-meteo.com/v1/forecast?latitude=${l.lat}&longitude=${l.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1`);
      const c = j.current, d = j.daily;
      KK.local.poner('tiempo', { dia: KK.fecha(), hora: Date.now(), temp: c.temperature_2m, sensacion: c.apparent_temperature, humedad: c.relative_humidity_2m, llueve: c.precipitation, max: d.temperature_2m_max[0], min: d.temperature_2m_min[0], lluvia: d.precipitation_probability_max[0] ?? 0 });
      fallo = 0; if (KK.vista === 'inicio') KK.repintar();
    } catch (x) { fallo = Date.now(); KK.aviso('No pude consultar el clima. Usa el filtro de clima.', 'error'); } finally { pidiendo = false; }
  };
  // Devuelve el clima de hoy o null; si está viejo, lo renueva por detrás
  KK.climaHoy = () => {
    if (KK.EN_CLAUDE || !lugar()) return null;
    const d = datos(); if ((!d || Date.now() - d.hora > 36e5) && Date.now() - fallo > 3e5) traer();
    return d ? clasificar(d) : null;
  };
  KK.franjaClima = () => {
    if (KK.EN_CLAUDE) return '<p class="pista">El clima automático funciona en tu copia de GitHub Pages.</p>';
    const l = lugar(), c = KK.climaHoy();
    if (!l) return `<div class="tiempo"><span>Recomiéndame según el clima de tu ciudad.</span>${KK.boton('Conectar clima', 'clima-lugar')}</div>`;
    return `<div class="tiempo">${c ? `<b>${Math.round(c.temp)}°</b><span>${esc(l.nombre)}: humedad ${c.humedad} %, lluvia ${c.lluvia} %, máx. ${Math.round(c.max)}°<br><small>Datos de <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a></small></span>` : '<span>Consultando el clima…</span>'}${KK.boton('Cambiar', 'clima-lugar')}</div>`;
  };
  const fijar = (l) => { KK.local.poner('lugar', l); KK.local.poner('tiempo', null); fallo = 0; document.querySelectorAll('dialog[open]').forEach((d) => d.close()); KK.repintar(); };
  KK.acciones['clima-lugar'] = () => {
    const d = KK.dialogo({ titulo: 'Clima', icono: 'brillo', ancho: 440, cuerpo: `${KK.campo('ci', 'Tu ciudad', '', 'placeholder="Barranquilla" maxlength="60"')}<div class="acciones"><button type="button" class="boton principal" data-buscar>Buscar</button><button type="button" class="boton" data-gps>Usar mi ubicación</button></div><div class="lugares"></div><p class="pista">La ciudad o tu ubicación aproximada se envían a Open-Meteo. Queda solo en este dispositivo.</p>`, pie: lugar() ? '<button type="button" class="boton" data-quitar>Desconectar clima</button>' : '' });
    $('[data-buscar]', d).onclick = async () => {
      const q = $('#ci', d).value.trim(); if (!q) return;
      try {
        const l = (await pedir(`https://geocoding-api.open-meteo.com/v1/search?count=5&language=es&name=${encodeURIComponent(q)}`)).results || [];
        $('.lugares', d).innerHTML = l.length ? l.map((x, i) => `<button type="button" class="boton" data-i="${i}">${esc([x.name, x.admin1, x.country].filter(Boolean).join(', '))}</button>`).join('') : '<p>No encontré esa ciudad.</p>';
        $('.lugares', d).onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) { const x = l[+b.dataset.i]; fijar({ nombre: x.name, lat: +x.latitude.toFixed(2), lon: +x.longitude.toFixed(2) }); } };
      } catch (x) { KK.reportar(new Error('No pude buscar la ciudad. Revisa tu internet.')); }
    };
    $('[data-gps]', d).onclick = () => navigator.geolocation ? navigator.geolocation.getCurrentPosition((p) => fijar({ nombre: 'Tu zona', lat: +p.coords.latitude.toFixed(1), lon: +p.coords.longitude.toFixed(1) }), () => KK.aviso('No me diste permiso de ubicación. Escribe tu ciudad.', 'error')) : KK.aviso('Este navegador no da la ubicación', 'error');
    if ($('[data-quitar]', d)) $('[data-quitar]', d).onclick = () => fijar(null);
  };

  /* ---------- Color ---------- */
  const hsl = (hex) => { const n = parseInt(String(hex).slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); const h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
  KK.FAMILIAS = { negro: 'Negro', blanco: 'Blanco', gris: 'Gris', tierra: 'Beige y café', rojo: 'Rojo', rosa: 'Rosado', naranja: 'Naranja', amarillo: 'Amarillo', verde: 'Verde', azul: 'Azul', morado: 'Morado' };
  KK.familia = (hex) => {
    if (!hex) return ''; const [h, s, l] = hsl(hex);
    if (l < .16) return 'negro'; if (l > .92) return 'blanco';
    if (h >= 15 && h < 50 && (s < .65 || l < .45)) return 'tierra'; if (s < .15) return 'gris';
    if (h < 12 || h >= 345) return l > .68 ? 'rosa' : 'rojo'; if (h >= 300) return 'rosa'; if (h < 42) return 'naranja'; if (h < 70) return 'amarillo'; if (h < 170) return 'verde'; if (h < 255) return 'azul'; return 'morado';
  };
}
