/* =====================================================================
   09c · COLORIMETRÍA
   Mide piel, pelo y ojos (en una foto o eligiendo a mano), los pasa a
   CIELAB y los resume en tres ejes de -1 a 1:
     t  frío  ↔ cálido      v  profundo ↔ claro      c  suave ↔ intenso
   Con esos ejes sale la estación (12) y el puntaje de cada color.
   La foto se analiza en el dispositivo y no se guarda ni se envía.
   Medidas de piel: ángulo ITA (claridad) y ángulo de tono en CIELAB, con
   el corte de 55° entre rosado y dorado (Thong et al., ICCV 2023).
   ===================================================================== */
{
  const KK = window.KK; const { esc, $, $$ } = KK; const lim = KK.limitar;

  /* ---------- Matemática de color ---------- */
  const lin = (v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
  const gam = (v) => 255 * (v <= .0031308 ? v * 12.92 : 1.055 * Math.max(v, 0) ** (1 / 2.4) - .055);
  const f3 = (t) => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, g3 = (t) => t ** 3 > .008856 ? t ** 3 : (t - 16 / 116) / 7.787;
  const labDe = (rgb) => { const [r, g, b] = rgb.map(lin); const x = f3((.4124 * r + .3576 * g + .1805 * b) / .95047), y = f3(.2126 * r + .7152 * g + .0722 * b), z = f3((.0193 * r + .1192 * g + .9505 * b) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  const rgbDe = ([L, a, b]) => { const y = (L + 16) / 116, X = .95047 * g3(y + a / 500), Y = g3(y), Z = 1.08883 * g3(y - b / 200); return [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z].map(gam); };
  const rgbHex = (h) => { const n = parseInt(String(h).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const aHex = (rgb) => '#' + rgb.map((v) => Math.round(lim(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const labHex = (h) => labDe(rgbHex(h));
  const croma = ([, a, b]) => Math.hypot(a, b), tono = ([, a, b]) => (Math.atan2(b, a) * 180 / Math.PI + 360) % 360;
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  // Color por claridad, intensidad y tono; baja la intensidad hasta que la pantalla pueda mostrarlo
  const lch = (L, C, h) => { for (; C > 0; C -= 2) { const r = rgbDe([L, C * Math.cos(h * Math.PI / 180), C * Math.sin(h * Math.PI / 180)]); if (r.every((v) => v >= -1 && v <= 256)) return aHex(r); } return aHex(rgbDe([L, 0, 0])); };

  /* ---------- Opciones para elegir a mano ---------- */
  const PIELES = [[86, 14], [78, 19], [70, 23], [61, 25], [52, 25], [42, 22], [32, 16]].flatMap(([L, C]) => [['rosada', 45], ['neutra', 55], ['dorada', 65]].map(([n, h]) => [lch(L, C, h), n]));
  const PELOS = { '#1c1a1f': 'Negro', '#3b2a22': 'Castaño oscuro', '#5f4230': 'Castaño', '#8a6544': 'Castaño claro', '#9a4a26': 'Cobrizo', '#a9865a': 'Rubio oscuro', '#d9bd8a': 'Rubio claro', '#a9a9ad': 'Canoso' };
  const OJOS = { '#2b1a14': 'Café muy oscuro', '#5a3722': 'Café', '#96642d': 'Miel', '#7c6a3a': 'Avellana', '#6d8060': 'Verde', '#8a949c': 'Gris', '#6f93b5': 'Azul' };

  const ESTACIONES = {
    primavera_clara: ['Primavera clara', 'primavera', .5, .9, .3], primavera_calida: ['Primavera cálida', 'primavera', 1, .35, .45], primavera_brillante: ['Primavera brillante', 'primavera', .4, .15, 1],
    verano_claro: ['Verano claro', 'verano', -.5, .9, -.3], verano_frio: ['Verano frío', 'verano', -1, .3, -.4], verano_suave: ['Verano suave', 'verano', -.4, .1, -1],
    otono_suave: ['Otoño suave', 'otono', .4, 0, -1], otono_calido: ['Otoño cálido', 'otono', 1, -.3, -.3], otono_profundo: ['Otoño profundo', 'otono', .5, -.9, .05],
    invierno_profundo: ['Invierno profundo', 'invierno', -.5, -.9, .2], invierno_frio: ['Invierno frío', 'invierno', -1, -.3, .5], invierno_brillante: ['Invierno brillante', 'invierno', -.4, -.1, 1],
  };
  const NOMBRE4 = { primavera: 'Primavera', verano: 'Verano', otono: 'Otoño', invierno: 'Invierno' };
  const LEGADO = { primavera: [.7, .5, .5], verano: [-.7, .5, -.5], otono: [.7, -.4, -.4], invierno: [-.7, -.4, .6] };

  /* ---------- De las medidas a los tres ejes ---------- */
  const PREGUNTAS = {
    metal: ['Junto a tu cara, ¿qué metal te ilumina más?', { oro: 'Dorado', plata: 'Plateado', ambos: 'Los dos igual', nose: 'No sé' }],
    blanco: ['¿Qué blanco te queda mejor en una camiseta?', { puro: 'Blanco puro', crema: 'Crema o marfil', igual: 'Los dos igual', nose: 'No sé' }],
    venas: ['Con luz de día, ¿de qué color ves las venas de tu muñeca?', { azul: 'Azules o moradas', verde: 'Verdosas', mezcla: 'Mezcladas', nose: 'No sé' }],
    vivos: ['Cuando usas colores muy vivos, como fucsia o azul eléctrico…', { ilumina: 'Se me ilumina la cara', apaga: 'Se ve el color antes que yo', igual: 'No noto cambio', nose: 'No sé' }],
    negro: ['¿Y con negro cerca de la cara?', { define: 'Me define los rasgos', endurece: 'Me marca ojeras o sombras', igual: 'No noto cambio', nose: 'No sé' }],
  };
  const media = (l) => { const w = l.reduce((s, x) => s + x[1], 0); if (!w) return [0, 0]; const m = l.reduce((s, x) => s + x[0] * x[1], 0) / w, sd = Math.sqrt(l.reduce((s, x) => s + x[1] * (x[0] - m) ** 2, 0) / w); return [lim(m * 1.35, -1, 1), Math.min(1, w / 2.2) * (1 - Math.min(1, sd * .7))]; };
  const uno = (x) => lim(x, -1, 1);
  // d: { piel, pelo, ojos (CIELAB), medio, conBlanco, dispareja, tenido, r: respuestas, telas: {t:[],v:[],c:[]} }
  const medir = (d) => {
    const { piel, pelo, ojos, r = {}, telas = {} } = d; const T = [], V = [], C = []; const pon = (l, v, w) => { if (v !== undefined) l.push([v, w]); };
    const calor = (x) => uno(croma(x) * Math.cos((tono(x) - 65) * Math.PI / 180) / 25 - .25);
    const h = tono(piel), delta = .6 * Math.abs(piel[0] - pelo[0]) + .4 * Math.abs(piel[0] - ojos[0]);
    pon(T, uno((h - 55) / 9), (d.medio === 'foto' ? d.conBlanco ? 1 : .5 : .8) * (d.dispareja ? .6 : 1));
    if (!d.tenido) pon(T, calor(pelo), .4); pon(T, calor(ojos), .4);
    pon(T, { oro: 1, plata: -1, ambos: 0 }[r.metal], .8); pon(T, { crema: .8, puro: -.8, igual: 0 }[r.blanco], .6); pon(T, { verde: 1, azul: -1, mezcla: 0 }[r.venas], .4);
    pon(V, uno((pelo[0] - 38) / 28), .4); pon(V, uno((ojos[0] - 36) / 20), .35); pon(V, uno((piel[0] - 62) / 20), .25); pon(V, { define: -.7, endurece: .7 }[r.negro], .6);
    // En pieles oscuras el contraste con el pelo siempre es bajo: ahí pesa menos para no llamar "suave" a todo el mundo
    pon(C, uno((delta - 46) / 20), piel[0] < 45 ? .35 : .9); if (ojos[0] > 42) pon(C, uno((croma(ojos) - 22) / 14), .3);
    pon(C, { ilumina: 1, apaga: -1, igual: 0 }[r.vivos], .9); pon(C, { define: .5, endurece: -.5, igual: 0 }[r.negro], .4);
    // Ver la tela junto a tu propia cara es la prueba que más pesa
    for (const [l, k, w] of [[T, 't', 1.6], [V, 'v', .9], [C, 'c', 1.2]]) if (telas[k]?.length) pon(l, telas[k].reduce((s, x) => s + x, 0) / telas[k].length, w);
    const [t, ct] = media(T), [v, cv] = media(V), [c, cc] = media(C);
    const lista = Object.entries(ESTACIONES).map(([k, e]) => [k, Math.exp(-(1.1 * (t - e[2]) ** 2 + 1.2 * (v - e[3]) ** 2 + (c - e[4]) ** 2) / .35)]).sort((a, b) => b[1] - a[1]); const suma = lista.reduce((s, x) => s + x[1], 0) || 1;
    return { v: 1, t, l: v, c, contraste: lim((delta - 20) / 40, 0, 1), delta: Math.round(delta), tonoPiel: Math.round(h), ita: Math.round(Math.atan2(piel[0] - 50, piel[2]) * 180 / Math.PI), piel, pelo, ojos, medio: d.medio, conBlanco: !!d.conBlanco, telas: !!Object.keys(telas).length, seguridad: (ct + cv + cc) / 3, estacion: lista[0][0], familia: ESTACIONES[lista[0][0]][1], cerca: lista[1][1] / suma > .6 * lista[0][1] / suma ? lista[1][0] : '', fecha: Date.now() };
  };
  const deEstacion = (k, familia) => { const [t, l, c] = k ? ESTACIONES[k].slice(2) : LEGADO[familia]; return { v: 1, t, l, c, contraste: lim(.5 + c * .3 - l * .2, 0, 1), piel: [62, 11, 17], medio: 'elegida', estacion: k || '', familia: familia || ESTACIONES[k][1] }; };
  KK.perfilColor = () => { const a = KK.ajustes(); if (!a.paleta) return null; if (a.colorimetria?.familia === a.paleta) return a.colorimetria; return LEGADO[a.paleta] ? deEstacion('', a.paleta) : null; };
  KK.nombrePaleta = (P = KK.perfilColor()) => (P ? ESTACIONES[P.estacion]?.[0] || NOMBRE4[P.familia] : '');

  // Qué tan cálido es cada tono del círculo CIELAB, de -1 a 1: el naranja es el extremo cálido y el azul el frío
  const CALOR = [[0, -.35], [20, 0], [40, .5], [65, 1], [90, .7], [115, .35], [140, 0], [180, -.4], [230, -.8], [270, -1], [310, -.7], [340, -.5], [360, -.35]];
  const calidez = (h) => { const i = CALOR.findIndex((x) => x[0] >= h) || 1, [a, x] = CALOR[i - 1], [b, y] = CALOR[i]; return x + (y - x) * (h - a) / (b - a); };

  /* ---------- Qué tanto te va un color, de 0 a 1 ---------- */
  const partes = (hex, P) => {
    const x = labHex(hex), C = croma(x), gris = C < 10;
    const w = C < 5 ? -.25 : calidez(tono(x)) * Math.min(1, C / 22);
    const temp = .5 + .5 * uno(P.t * 1.3) * w;
    // Los neutros se juzgan contra tu piel; los colores, contra tu profundidad
    const luz = gris ? 1 - Math.max(0, Math.abs(x[0] - P.piel[0]) - (25 + 45 * P.contraste)) / 50 : 1 - Math.max(0, Math.abs(x[0] - (52 + 22 * P.l)) - (12 + 14 * P.contraste)) / 45;
    const fuerza = gris ? .75 : 1 - Math.max(0, Math.abs(C - (42 + 24 * P.c)) - 12) / 45; const cerca = dist(x, P.piel);
    return { x, temp, luz: lim(luz, 0, 1), fuerza: lim(fuerza, 0, 1), piel: cerca < 14 ? .2 * (1 - cerca / 14) : 0, C, w };
  };
  KK.favorece = (hex, P = KK.perfilColor()) => { if (!P || !hex) return .5; const q = partes(hex, P); return lim(.48 * q.temp + .25 * q.luz + .27 * q.fuerza - q.piel, 0, 1); };
  const motivo = (hex, P) => {
    const q = partes(hex, P); if (q.piel > .06) return 'se confunde con tu piel';
    const l = [[q.temp - .1, P.t > 0 ? 'es más frío que tú' : 'es más cálido que tú'], [q.luz, q.x[0] < (q.C < 10 ? P.piel[0] : 52 + 22 * P.l) ? 'es muy oscuro para tus rasgos' : 'es muy claro para tus rasgos'], [q.fuerza, q.C > 42 + 24 * P.c ? 'es tan vivo que te opaca' : 'es apagado para tu contraste']]; return l.sort((a, b) => a[0] - b[0])[0][1];
  };
  KK.favorecePrenda = (p, P = KK.perfilColor()) => { const c = p.colores || []; if (!P || !c.length) return null; return c.length > 1 ? .7 * KK.favorece(c[0], P) + .3 * KK.favorece(c[1], P) : KK.favorece(c[0], P); };
  KK.contigo = (p) => {
    if (!['top', 'vestido', 'abrigo'].includes(KK.CATEGORIAS[p.categoria]?.ranura)) return ''; const n = KK.favorecePrenda(p); if (n === null) return '';
    return n >= .72 ? 'Color de los que más te favorecen' : n >= .55 ? 'Color que te va bien' : `Color menos favorecedor: ${motivo(p.colores[0], KK.perfilColor())}`;
  };

  /* ---------- Catálogo con nombre ---------- */
  const CAT = Object.entries({ 'Coral': '#ff7f63', 'Durazno': '#ffb48f', 'Salmón': '#f08d7c', 'Terracota': '#b8573a', 'Óxido': '#94401f', 'Naranja quemado': '#cc5a1e', 'Mandarina': '#f58220', 'Albaricoque': '#f7a96b', 'Mostaza': '#c9982b', 'Girasol': '#f7bf2f', 'Amarillo mantequilla': '#f6e08e', 'Amarillo limón': '#f3ea5d', 'Oliva': '#77773a', 'Verde musgo': '#5a6a35', 'Salvia': '#9fae8d', 'Pistacho': '#b9d08b', 'Verde manzana': '#7dbb42', 'Verde esmeralda': '#00875f', 'Verde bosque': '#1f4d36', 'Verde pino': '#174a45', 'Menta': '#a5dfc8', 'Turquesa': '#1fb5ad', 'Verde azulado': '#1d7377', 'Agua': '#9ad6d8', 'Azul petróleo': '#1c4d60', 'Azul cielo': '#93c5ea', 'Azul empolvado': '#92a9c1', 'Azul rey': '#2348b8', 'Azul eléctrico': '#1f62f0', 'Azul zafiro': '#17408b', 'Índigo': '#3a3a86', 'Lavanda': '#bfb1e4', 'Lila': '#c89bd8', 'Malva': '#a87f9c', 'Violeta': '#6a3fae', 'Berenjena': '#4a254b', 'Ciruela': '#74355c', 'Fucsia': '#d81b7d', 'Magenta': '#b3146b', 'Rosado chicle': '#f783b5', 'Rosado pastel': '#f7c6d5', 'Rosa viejo': '#c08a90', 'Frambuesa': '#b52450', 'Rojo cereza': '#b8142c', 'Rojo tomate': '#dc3b24', 'Rojo vivo': '#e0162b', 'Ladrillo': '#9e3b2c', 'Vino': '#6b1b32' });
  const NEU = Object.entries({ 'Negro': '#141414', 'Carbón': '#3b3d42', 'Gris medio': '#85878c', 'Gris perla': '#cfd1d6', 'Blanco puro': '#ffffff', 'Marfil': '#f7efdc', 'Crema': '#efe0c0', 'Beige': '#d8c09a', 'Camel': '#b98a54', 'Topo': '#8b7d74', 'Chocolate': '#4b2d20', 'Azul marino': '#1a2746' });
  const variado = (l, n, tope, sep = 12) => { const s = [], k = {}; for (const x of l) { const f = KK.familia(x[1]), y = labHex(x[1]); if ((k[f] || 0) >= tope || s.some((z) => dist(labHex(z[1]), y) < sep)) continue; k[f] = (k[f] || 0) + 1; s.push(x); if (s.length === n) break; } return s; };
  const orden = (l, P) => l.map(([n, h]) => [n, h, KK.favorece(h, P)]).sort((a, b) => b[2] - a[2]);
  const consejo = (P) => {
    const col = orden(CAT, P), neu = orden(NEU, P); const cara = (p) => ['top', 'vestido', 'abrigo'].includes(KK.CATEGORIAS[p.categoria]?.ranura) && p.colores?.length;
    const mias = KK.prendas({ estado: 'closet' }).filter((p) => !p.muestra && cara(p)).map((p) => [p, KK.favorecePrenda(p, P)]).sort((a, b) => b[1] - a[1]); const tengo = mias.map(([p]) => labHex(p.colores[0]));
    const lip = lim(P.piel[0] - 20, 28, 56), tl = P.t > .25 ? 42 : P.t < -.25 ? 8 : 25, cl = 38 + 14 * P.c;
    return { mejores: variado(col.filter((x, i) => x[2] >= .66 || i < 8), 12, 3), neutros: neu.slice(0, 5), evitar: variado([...col].reverse(), 6, 2),
      ganan: mias.filter((x) => x[1] >= .62).slice(0, 4), lejos: mias.filter((x) => x[1] < .52).reverse().slice(0, 3), hay: mias.length,
      falta: mias.length ? variado(col.filter((x) => tengo.every((y) => dist(y, labHex(x[1])) > 24)), 3, 1) : [],
      labial: [lch(lip, cl, tl), lch(lip - 10, cl, tl - 6), lch(lip + 8, cl * .7, tl)], rubor: [lch(lim(P.piel[0] - 4, 38, 78), 30 + 8 * P.c, tl + 4)],
      metal: P.t > .25 ? 'Dorado, cobre y bronce' : P.t < -.25 ? 'Plateado, acero y oro blanco' : 'Te sirven dorado y plateado; el oro rosado es un buen punto medio' };
  };
  KK.colorimetria = { medir, consejo, labHex, lch, ESTACIONES };

  /* ---------- Resultado ---------- */
  const grado = (x, a, b) => Math.abs(x) < .2 ? 'en el centro' : `${Math.abs(x) > .6 ? 'muy ' : ''}${x < 0 ? a : b}`;
  const muestras = (l, clase = '') => `<ul class="tonalidades ${clase}">${l.map(([n, h]) => `<li><i style="background:${h}"></i><span>${esc(n)}</span></li>`).join('')}</ul>`;
  const eje = (n, x, a, b) => `<div class="eje"><b>${n}</b><span>${a}</span><i role="img" aria-label="${n}: ${grado(x, a.toLowerCase(), b.toLowerCase())}"><em style="left:${(x + 1) * 50}%"></em></i><span>${b}</span></div>`;
  const claridad = (i) => i > 55 ? 'muy clara' : i > 41 ? 'clara' : i > 28 ? 'intermedia' : i > 10 ? 'trigueña' : i > -30 ? 'morena' : 'oscura'; // categorías ITA de Chardy y Del Bino
  const porque = (P) => {
    if (P.medio === 'elegida') return 'Elegiste esta estación a mano. Haz el análisis para que los colores se ajusten a tu piel, tu pelo y tus ojos.';
    const con = P.contraste > .62 ? 'alto' : P.contraste > .3 ? 'medio' : 'bajo';
    return `Tu piel es ${claridad(P.ita)}, de fondo ${P.tonoPiel > 59 ? 'dorado' : P.tonoPiel < 51 ? 'rosado' : 'neutro'}, y tiene un contraste ${con} con tu pelo y tus ojos. En conjunto eres de temperatura ${Math.abs(P.t) < .2 ? 'neutra' : (Math.abs(P.t) > .6 ? 'muy ' : '') + (P.t > 0 ? 'cálida' : 'fría')}, ${Math.abs(P.l) < .2 ? 'de profundidad media' : P.l > 0 ? 'de rasgos claros' : 'de rasgos profundos'} y te van mejor los colores ${Math.abs(P.c) < .2 ? 'de intensidad media' : P.c > 0 ? 'vivos' : 'suaves'}.`;
  };
  const prendas = (l, P, malo) => `<ul class="lleva">${l.map(([p]) => `<li><span><img alt="" data-ref="${esc(p.fotos.frente)}"><span>${esc(p.nombre)}${malo ? `<br><small>${esc(motivo(p.colores[0], P))}</small>` : ''}</span></span></li>`).join('')}</ul>`;
  const resultado = (P) => {
    const r = consejo(P), seg = P.seguridad > .6 ? 'alta' : P.seguridad > .42 ? 'media' : 'baja'; const elegida = P.medio === 'elegida';
    return `<div class="color-res"><header style="--a:${r.mejores[0][1]};--b:${r.mejores[1][1]};--c:${r.mejores[2][1]}"><h3>${esc(KK.nombrePaleta(P))}</h3></header><p>${porque(P)}${P.cerca ? ` Estás cerca de <b>${ESTACIONES[P.cerca][0]}</b>, así que también puedes tomar colores de ahí.` : ''}</p>
      <div class="ejes">${eje('Temperatura', P.t, 'Fría', 'Cálida')}${eje('Profundidad', P.l, 'Profunda', 'Clara')}${eje('Intensidad', P.c, 'Suave', 'Viva')}</div>
      ${elegida ? '' : `<p class="pista">Seguridad del resultado: <b>${seg}</b>.${seg === 'alta' ? '' : P.medio !== 'foto' ? ' Sube si lo repites con una foto.' : !P.conBlanco ? ' Sube si en la foto sale algo blanco.' : ' Algunas de tus respuestas apuntan a lados distintos; es normal en pieles neutras.'}</p>`}
      <h3>Cerca de la cara</h3>${muestras(r.mejores)}<h3>Tus neutros</h3>${muestras(r.neutros)}
      ${r.hay ? `<h3>En tu clóset</h3>${r.ganan.length ? `<p>Las que más te favorecen:</p>${prendas(r.ganan, P)}` : '<p>Ninguna de tus prendas de arriba tiene todavía tus mejores colores.</p>'}${r.lejos.length ? `<p>Estas úsalas con un collar, una bufanda o una chaqueta de tus colores:</p>${prendas(r.lejos, P, true)}` : ''}${r.falta.length ? `<p>Colores que te faltan arriba:</p>${muestras(r.falta)}` : ''}` : '<p class="pista">Cuando agregues tus blusas, vestidos y chaquetas, aquí verás cuáles te favorecen más.</p>'}
      <h3>Cómo combinarlos</h3><p>${P.contraste > .62 ? 'Junta claro con oscuro en el mismo look: tu cara ya tiene ese contraste. Los estampados marcados te van bien.' : P.contraste > .3 ? 'Deja un salto moderado entre la prenda de arriba y la de abajo. Estampados medianos, sin blanco y negro puros juntos.' : 'Usa tonos vecinos o el mismo color en varias prendas. Prefiere estampados pequeños y de poco contraste.'}</p><p><b>Metales:</b> ${r.metal}.</p>
      ${elegida ? '' : `<p><b>Si usas maquillaje</b>, labial y rubor en estos tonos:</p>${muestras([...r.labial.map((h, i) => [['Labial de diario', 'Labial de noche', 'Labial suave'][i], h]), ['Rubor', r.rubor[0]]])}`}
      <h3>Mejor lejos de la cara</h3><p>En pantalón, falda, medias, bolso o zapatos no te afectan.</p>${muestras(r.evitar, 'chicas')}
      ${elegida ? '' : `<details class="ayuda"><summary>Ver mis medidas</summary><dl class="datos">${[['Piel', aHex(rgbDe(P.piel))], ['Pelo', aHex(rgbDe(P.pelo))], ['Ojos', aHex(rgbDe(P.ojos))]].map(([k, h]) => `<div><dt>${k}</dt><dd><span class="colores"><i style="background:${h}"></i>${h}</span></dd></div>`).join('')}<div><dt>Claridad de piel (ITA)</dt><dd>${P.ita}°, ${claridad(P.ita)}</dd></div><div><dt>Tono de piel (CIELAB)</dt><dd>${P.tonoPiel}°. Menos de 55° tira a rosado; más, a dorado</dd></div><div><dt>Contraste de claridad</dt><dd>${P.delta} de 100</dd></div></dl></details>`}
      <p class="pista">Las estaciones son un sistema de asesoría de imagen, no una ciencia exacta. Úsalo como guía y quédate con lo que te guste.</p></div>`;
  };

  /* ---------- Leer un punto de la foto ---------- */
  const leer = (c, x, y, r) => {
    const x0 = Math.max(0, Math.round(x - r)), y0 = Math.max(0, Math.round(y - r)), w = Math.min(c.width - x0, 2 * r + 1), h = Math.min(c.height - y0, 2 * r + 1);
    const d = KK.imagen.pincel(c).getImageData(x0, y0, Math.max(1, w), Math.max(1, h)).data; return [0, 1, 2].map((k) => { const l = []; for (let i = k; i < d.length; i += 4) l.push(d[i]); l.sort((a, b) => a - b); return l[l.length >> 1]; });
  };
  const ganancia = (b) => { if (!b) return [1, 1, 1]; const l = b.map(lin), m = (l[0] + l[1] + l[2]) / 3, e = Math.sqrt(lim(.88 / m, .7, 1.8)); return l.map((v) => lim(m / v, .5, 2) * e); };
  const corrige = (rgb, g) => rgb.map((v, i) => lim(gam(lin(v) * g[i]), 0, 255));

  const TOQUES = [['blanco', 'Toca algo blanco que salga en la foto: una hoja, la pared o una camiseta.', 'Así descuento el color de la luz.'], ['m1', 'Toca una mejilla.', 'Sin rubor, sombra ni brillo.'], ['m2', 'Toca la otra mejilla.', 'A la misma altura.'], ['pelo', 'Toca tu pelo.', 'Donde no tenga reflejos.'], ['ojos', 'Toca el color de tu ojo.', 'Mantén el dedo y muévelo con la lupa hasta el iris.']];
  // Cada par cambia una sola cosa: temperatura, claridad o intensidad
  const TELAS = [['t', lch(60, 52, 48), lch(60, 52, 4)], ['c', lch(52, 20, 350), lch(52, 66, 350)], ['v', lch(84, 22, 250), lch(30, 22, 250)], ['t', lch(56, 34, 185), lch(56, 34, 115)], ['c', lch(48, 62, 280), lch(48, 18, 280)], ['v', lch(28, 24, 15), lch(84, 22, 15)]];
  const SENTIDO = [1, -1, 1, -1, 1, -1]; // qué lado del eje es la tela de la izquierda

  /* ---------- El recorrido ---------- */
  const analizar = () => {
    const s = { paso: 'inicio', medio: '', foto: null, p: {}, xy: {}, toque: 0, piel: null, pelo: null, ojos: null, tenido: false, r: {}, telas: [], dispareja: false, cara: null, P: null };
    const d = KK.dialogo({ titulo: 'Análisis de color', icono: 'paleta', ancho: 640, cuerpo: '<div class="color-paso"></div>', pie: '<button type="button" class="boton" data-atras>Atrás</button><button type="button" class="boton principal" data-sigue>Seguir</button>' });
    d.classList.add('fijo'); const z = $('.color-paso', d), atras = $('[data-atras]', d), sigue = $('[data-sigue]', d);
    const ruta = () => ['inicio', ...(s.medio === 'foto' ? ['toques'] : ['mano']), 'preguntas', ...(s.medio === 'foto' ? ['telas'] : []), 'fin'];
    const ir = (n) => { const l = ruta(); s.paso = l[lim(l.indexOf(s.paso) + n, 0, l.length - 1)]; if (s.paso === 'telas' && n > 0) s.telas = []; pintar(); };
    const paso = () => { const l = ruta(); return s.paso === 'inicio' ? '' : `<p class="pista">Paso ${l.indexOf(s.paso)} de ${l.length - 1}</p>`; };
    const pintar = () => {
      $('#aviso.error')?.remove();
      z.innerHTML = paso() + pantallas[s.paso](); atras.hidden = s.paso === 'inicio'; sigue.hidden = ['inicio', 'telas'].includes(s.paso); sigue.textContent = s.paso === 'fin' ? 'Guardar mi paleta' : 'Seguir'; armar[s.paso]?.(); $('.cuerpo', d).scrollTop = 0;
    };
    const tomar = async (f) => { s.foto = await KK.imagen.abrir(f, 1100); Object.assign(s, { medio: 'foto', paso: 'toques', p: {}, xy: {}, toque: 0, cara: null }); pintar(); };

    const pantallas = {
      inicio: () => `<p>Mido el color de tu piel, tu pelo y tus ojos, y con eso busco qué colores te favorecen.</p><button type="button" class="opcion-color" data-foto>${KK.icono('camara', 48)}<span><b>Con una foto de mi cara</b>Más preciso. Se analiza en este dispositivo y no se guarda.</span></button><button type="button" class="opcion-color" data-mano>${KK.icono('paleta', 48)}<span><b>Elegir mis tonos a mano</b>Comparando con muestras.</span></button><p class="sub">Para que la foto sirva</p><ul class="consejos"><li>De frente a una ventana, de día, sin luces prendidas ni filtros.</li><li>Sin maquillaje y con el pelo a la vista.</li><li>Con una hoja blanca junto a la cara.</li></ul><details class="ayuda"><summary>Ya sé mi estación</summary><label class="campo"><span>Estación</span><select data-est><option value="">Elige</option>${Object.entries(ESTACIONES).map(([k, e]) => `<option value="${k}">${e[0]}</option>`).join('')}</select></label></details>`,
      toques: () => { const listo = s.toque >= TOQUES.length; const t = TOQUES[s.toque]; return `${listo ? '<p><b>Listo. Revisa que los tonos se parezcan a los tuyos.</b></p>' : `<p><b>${t[1]}</b> ${t[2]}</p>`}<div class="lienzo-color"><canvas></canvas>${Object.entries(s.xy).map(([k, [x, y]]) => `<i style="left:${x * 100}%;top:${y * 100}%" title="${k}"></i>`).join('')}<canvas class="lupa" width="120" height="120" hidden></canvas></div><div class="leidos">${[['m1', 'Mejilla'], ['m2', 'Mejilla'], ['pelo', 'Pelo'], ['ojos', 'Ojos']].filter(([k]) => s.p[k]).map(([k, n]) => `<span><i style="background:${aHex(corrige(s.p[k], ganancia(s.p.blanco)))}"></i>${n}</span>`).join('')}</div><div class="acciones">${t?.[0] === 'blanco' ? '<button type="button" class="boton" data-salta>No sale nada blanco</button>' : ''}${s.toque ? '<button type="button" class="boton" data-repite>Repetir el último punto</button>' : ''}<button type="button" class="boton" data-otra>Otra foto</button></div>${listo ? `<label class="casilla"><input type="checkbox" data-tenido ${s.tenido ? 'checked' : ''}> Tengo el pelo teñido</label>` : ''}`; },
      mano: () => `<p class="sub">Tu piel</p><p class="pista">Compara con tu mejilla, cerca de una ventana. A la izquierda más rosadas, a la derecha más doradas.</p><div class="pieles">${PIELES.map(([h, n]) => `<button type="button" data-pon="piel" data-h="${h}" aria-pressed="${s.piel === h}" aria-label="Piel ${n}" style="background:${h}"></button>`).join('')}</div>${[['pelo', 'Tu pelo', PELOS], ['ojos', 'Tus ojos', OJOS]].map(([k, n, o]) => `<p class="sub">${n}</p><div class="tonos-n">${Object.entries(o).map(([h, t]) => `<button type="button" data-pon="${k}" data-h="${h}" aria-pressed="${s[k] === h}"><i style="background:${h}"></i>${t}</button>`).join('')}</div>`).join('')}<label class="casilla"><input type="checkbox" data-tenido ${s.tenido ? 'checked' : ''}> Tengo el pelo teñido</label>`,
      preguntas: () => Object.entries(PREGUNTAS).map(([k, [q, o]]) => `<p class="sub">${q}</p>${KK.fichas('q_' + k, o, [s.r[k]], true)}`).join(''),
      telas: () => { const [, a, b] = TELAS[s.telas.length]; return `<p><b>¿Con cuál se ve mejor tu cara?</b> No mires qué color te gusta más: fíjate en dónde la piel se ve pareja y las ojeras se notan menos.</p><div class="telas">${[a, b].map((h, i) => `<button type="button" data-t="${i}" style="background:${h}" aria-label="${i ? 'La de la derecha' : 'La de la izquierda'}"><canvas width="220" height="280"></canvas></button>`).join('')}</div><div class="acciones centro"><button type="button" class="boton" data-t="2">Igual con las dos</button></div><p class="pista">Comparación ${s.telas.length + 1} de ${TELAS.length}</p>`; },
      fin: () => resultado(s.P),
    };
    const armar = {
      inicio() {
        $('[data-foto]', z).onclick = async () => { try { const f = await KK.elegirArchivo(); if (f) await tomar(f); } catch (e) { KK.reportar(e); } };
        $('[data-mano]', z).onclick = () => { s.medio = 'mano'; s.cara = null; s.piel = s.pelo = s.ojos = null; s.paso = 'mano'; pintar(); };
        $('[data-est]', z).onchange = (e) => { if (!e.target.value) return; s.P = deEstacion(e.target.value); s.medio = 'elegida'; s.paso = 'fin'; pintar(); };
      },
      toques() {
        const c = $('.lienzo-color canvas', z), lupa = $('.lupa', z); c.width = s.foto.width; c.height = s.foto.height; KK.imagen.pincel(c).drawImage(s.foto, 0, 0);
        const punto = (e) => { const b = c.getBoundingClientRect(); return [lim((e.clientX - b.left) / b.width, 0, 1), lim((e.clientY - b.top) / b.height, 0, 1)]; }; let activo = false;
        const ver = (e) => { const [x, y] = punto(e), g = lupa.getContext('2d'), r = c.width * .035; g.imageSmoothingEnabled = false; g.fillStyle = '#fff'; g.fillRect(0, 0, 120, 120); g.drawImage(s.foto, x * c.width - r, y * c.height - r, 2 * r, 2 * r, 0, 0, 120, 120); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(54, 54, 12, 12); g.strokeStyle = '#1a1550'; g.lineWidth = 2; g.strokeRect(54, 54, 12, 12); lupa.hidden = false; lupa.style.left = lim(x * 100, 18, 82) + '%'; const b = c.getBoundingClientRect(); lupa.style.top = (y * b.height > 150 ? y * b.height - 150 : y * b.height + 40) + 'px'; };
        c.onpointerdown = (e) => { if (s.toque >= TOQUES.length) return; e.preventDefault(); activo = true; try { c.setPointerCapture(e.pointerId); } catch { /* sin captura también sirve */ } ver(e); };
        c.onpointermove = (e) => { if (activo) ver(e); }; c.onpointercancel = () => { activo = false; lupa.hidden = true; };
        c.onpointerup = (e) => {
          if (!activo) return; activo = false; lupa.hidden = true; const k = TOQUES[s.toque][0], [x, y] = punto(e); const rgb = leer(s.foto, x * c.width, y * c.height, Math.max(1, Math.round(c.width * (k === 'ojos' ? .003 : k === 'pelo' ? .008 : .012))));
          if (k === 'blanco') { if (Math.min(...rgb) >= 253) return KK.aviso('Ese punto está quemado por la luz. Toca otra parte del blanco.', 'error'); if (Math.min(...rgb) < 95 || Math.max(...rgb) - Math.min(...rgb) > 80) return KK.aviso('Ese punto no parece blanco. Prueba otro o salta este paso.', 'error'); }
          if (k[0] === 'm') { const l = labDe(corrige(rgb, ganancia(s.p.blanco))), h = tono(l); if (croma(l) < 5 || h > 95 && h < 340) return KK.aviso('Ese punto no parece piel. Toca el centro de la mejilla.', 'error'); if (k === 'm2' && Math.hypot((x - s.xy.m1[0]) * c.width, (y - s.xy.m1[1]) * c.height) < c.width * .05) return KK.aviso('Toca la otra mejilla, no la misma.', 'error'); }
          s.p[k] = rgb; s.xy[k] = [x, y]; s.toque++; pintar();
          if (k === 'm2') { const [a, b] = ['m1', 'm2'].map((q) => labDe(s.p[q])); s.dispareja = Math.abs(a[0] - b[0]) > 14; if (s.dispareja) KK.aviso('Un lado de tu cara tiene más luz que el otro. Si puedes, usa una foto de frente a la ventana.', 'error'); }
        };
        if ($('[data-salta]', z)) $('[data-salta]', z).onclick = () => { s.toque = 1; pintar(); };
        if ($('[data-repite]', z)) $('[data-repite]', z).onclick = () => { s.toque--; const k = TOQUES[s.toque][0]; delete s.p[k]; delete s.xy[k]; pintar(); };
        $('[data-otra]', z).onclick = async () => { try { const f = await KK.elegirArchivo(); if (f) await tomar(f); } catch (e) { KK.reportar(e); } };
      },
      telas() {
        $$('canvas', z).forEach((c) => { const g = c.getContext('2d'); g.beginPath(); g.ellipse(110, 125, 82, 112, 0, 0, 7); g.clip(); g.drawImage(s.cara, 0, 0, 220, 250); });
        $$('[data-t]', z).forEach((b) => { b.onclick = () => { s.telas.push([1, -1, 0][+b.dataset.t]); if (s.telas.length < TELAS.length) pintar(); else { calcular(); s.paso = 'fin'; pintar(); } }; });
      },
    };
    z.addEventListener('click', (e) => { const b = e.target.closest('[data-pon]'); if (!b) return; s[b.dataset.pon] = b.dataset.h; $$(`[data-pon="${b.dataset.pon}"]`, z).forEach((q) => q.setAttribute('aria-pressed', q === b)); });
    z.addEventListener('change', (e) => { if ('tenido' in e.target.dataset) s.tenido = e.target.checked; if (e.target.name?.startsWith('q_')) s.r[e.target.name.slice(2)] = e.target.value; });

    // La cara recortada, ya con la luz corregida, para ponerla sobre las telas
    const recortar = () => {
      const [a, b] = [s.xy.m1, s.xy.m2].map(([x, y]) => [x * s.foto.width, y * s.foto.height]), D = Math.hypot(a[0] - b[0], a[1] - b[1]), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 - D * .22, w = D * 2.2, h = w * 250 / 220;
      const c = KK.imagen.lienzo(330, 375), g = KK.imagen.pincel(c); g.drawImage(s.foto, cx - w / 2, cy - h / 2, w, h, 0, 0, 330, 375); const im = g.getImageData(0, 0, 330, 375), q = im.data, gn = ganancia(s.p.blanco); const tabla = gn.map((k) => Array.from({ length: 256 }, (_, v) => lim(gam(lin(v) * k), 0, 255)));
      for (let i = 0; i < q.length; i += 4) for (let k = 0; k < 3; k++) q[i + k] = tabla[k][q[i + k]]; g.putImageData(im, 0, 0); return c;
    };
    const calcular = () => {
      const foto = s.medio === 'foto', g = ganancia(s.p.blanco), L = (k) => (foto ? labDe(corrige(s.p[k], g)) : labHex(s[k])); const telas = {}; s.telas.forEach((x, i) => { (telas[TELAS[i][0]] ||= []).push(x * SENTIDO[i]); });
      const piel = foto ? (() => { const a = L('m1'), b = L('m2'); return a.map((v, i) => (v + b[i]) / 2); })() : L('piel');
      s.P = medir({ piel, pelo: L('pelo'), ojos: L('ojos'), medio: s.medio, conBlanco: !!s.p.blanco, dispareja: s.dispareja, tenido: s.tenido, r: s.r, telas });
    };
    atras.onclick = () => { if (s.medio === 'elegida') { s.medio = ''; s.paso = 'inicio'; return pintar(); } if (s.paso === 'telas' && s.telas.length) { s.telas.pop(); return pintar(); } ir(-1); if (s.paso === 'telas') { s.telas.pop(); pintar(); } };
    sigue.onclick = async () => {
      if (s.paso === 'toques') { if (s.toque < TOQUES.length) return KK.aviso('Faltan puntos por tocar en la foto', 'error'); s.cara = recortar(); }
      if (s.paso === 'mano' && !(s.piel && s.pelo && s.ojos)) return KK.aviso('Elige tu piel, tu pelo y tus ojos', 'error');
      if (s.paso === 'preguntas') { if (Object.keys(PREGUNTAS).some((k) => !s.r[k])) return KK.aviso('Responde todas. Si dudas, marca "No sé".', 'error'); calcular(); }
      if (s.paso === 'fin') { try { sigue.disabled = true; await KK.ajustar({ paleta: s.P.familia, colorimetria: s.P }); d.close(); KK.aviso('Listo: las recomendaciones ya usan tu paleta'); } catch (e) { sigue.disabled = false; KK.reportar(e); } return; }
      ir(1);
    };
    pintar();
  };

  KK.acciones.colorimetria = () => {
    const P = KK.perfilColor(); if (!P) return analizar();
    const d = KK.dialogo({ titulo: 'Mi colorimetría', icono: 'paleta', ancho: 640, cuerpo: resultado(P), pie: `<button type="button" class="boton" data-sin>No usar</button><button type="button" class="boton principal" data-otra>${P.medio === 'elegida' ? 'Hacer el análisis' : 'Repetir el análisis'}</button>` });
    $('[data-otra]', d).onclick = () => { d.close(); analizar(); };
    $('[data-sin]', d).onclick = async () => { const a = KK.ajustes(); d.close(); await KK.ajustar({ paleta: '', colorimetria: null }); KK.aviso('Ya no uso tu paleta', 'ok', () => KK.ajustar({ paleta: a.paleta, colorimetria: a.colorimetria })); };
  };
}
