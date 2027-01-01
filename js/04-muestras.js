/* =====================================================================
   04 · MUÑECA Y CLÓSET DE MUESTRA
   Todo está dibujado con código sobre un lienzo de 400 × 900.
   Tus prendas reales NO dependen de este archivo: puedes ocultar las
   muestras desde Ajustes cuando tengas las tuyas.
   ===================================================================== */
{
  const KK = window.KK;

  // Aclara (+) u oscurece (−) un color
  const tono = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join(''); };
  // Dibuja la mitad izquierda y la refleja: así toda prenda queda simétrica
  const sim = (p0, segs) => {
    const m = (x) => 400 - x; let d = `M${p0[0]} ${p0[1]}`; const pts = [p0];
    for (const s of segs) { d += s.length === 2 ? `L${s}` : `C${s}`; pts.push(s.slice(-2)); }
    const ult = pts[pts.length - 1]; if (ult[0] !== 200) d += `L${m(ult[0])} ${ult[1]}`;
    for (let i = segs.length - 1; i >= 0; i--) { const s = segs[i], a = pts[i]; d += s.length === 2 ? `L${m(a[0])} ${a[1]}` : `C${m(s[2])} ${s[3]} ${m(s[0])} ${s[1]} ${m(a[0])} ${a[1]}`; }
    return d + 'Z';
  };
  const espejo = (g) => g + `<g transform="matrix(-1 0 0 1 400 0)">${g}</g>`;
  const P = (d, c, extra = '') => `<path d="${d}" fill="${c}" stroke="${tono(c, -.5)}" stroke-width="3" stroke-linejoin="round" ${extra}/>`;
  const linea = (d, c, w = 2, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const luz = (d, o = .35) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${o}" stroke-width="7" stroke-linecap="round"/>`;
  const estrella = (x, y, r, c) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${c}" stroke="${tono(c, -.45)}" stroke-width="2" stroke-linejoin="round"/>`; };
  const corazon = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-14 -1 -9 -11 -3 -9C-1 -8 0 -6 0 -5C0 -6 1 -8 3 -9C9 -11 14 -1 0 9Z" fill="${c}" stroke="${tono(c, -.45)}" stroke-width="1.6"/>`;

  /* ---------- Muñeca ---------- */
  const PIEL = { porcelana: '#fff0e6', clara: '#ffe3d3', media: '#f3c3a0', 'trigueña': '#dfa67c', canela: '#c98d65', morena: '#8c5a3e', oscura: '#5e3a28' };
  const PELO = { negro: '#2b2440', chocolate: '#4a2d22', castaño: '#7a4a35', cobrizo: '#b8562e', rojo: '#c22f3f', rubio: '#f2cd7a', plata: '#cfd3e2', rosa: '#ff9ccb', lila: '#b79cf5', azul: '#6fb6f0' };
  const cuerpo = sim([188, 156], [[188, 186], [180, 200, 152, 198, 142, 210], [140, 226, 150, 246, 152, 262], [154, 300, 166, 322, 166, 350], [166, 376, 148, 396, 146, 432], [144, 482, 154, 560, 159, 620], [160, 690, 170, 742, 173, 800], [172, 818, 162, 826, 163, 836], [191, 836], [194, 822, 192, 812, 192, 800], [194, 740, 197, 680, 197, 620], [199, 560, 200, 500, 200, 456]]);
  const brazo = 'M147 206C128 210 127 240 123 270L113 340C109 370 105 394 101 418C95 434 97 452 105 454C113 453 115 440 116 424C121 395 129 366 133 342L147 270Z';
  const pelo = {
    bob: { b: 'M138 116C130 40 270 40 262 116C264 150 262 172 256 186C230 194 170 194 144 186C138 172 136 150 138 116Z', nuca: 'M138 116C130 40 270 40 262 116C264 150 262 172 256 188C230 198 170 198 144 188C138 172 136 150 138 116Z' },
    largo: { b: 'M138 116C130 40 270 40 262 116C268 190 276 250 270 300C246 310 154 310 130 300C124 250 132 190 138 116Z', nuca: 'M138 116C130 40 270 40 262 116C268 190 276 250 270 300C246 312 154 312 130 300C124 250 132 190 138 116Z' },
    corto: { b: 'M142 116C134 44 266 44 258 116C258 134 256 142 252 150L148 150C144 142 142 134 142 116Z', nuca: 'M142 116C134 44 266 44 258 116C258 142 246 164 226 168L174 168C154 164 142 142 142 116Z' },
    coletas: { b: 'M140 116C132 42 268 42 260 116C260 134 256 146 252 152L148 152C144 146 140 134 140 116Z', nuca: 'M140 116C132 42 268 42 260 116C258 144 240 162 200 164C160 162 142 144 140 116Z', lados: espejo('<path d="M146 92C112 76 88 110 96 160C100 196 92 214 104 232C124 222 130 190 128 160C128 130 134 112 150 106Z"/>') },
    ondas: { b: 'M138 116C130 40 270 40 262 116C282 140 258 160 272 184C288 208 262 226 276 250C282 276 262 298 244 292L156 292C138 298 118 276 124 250C138 226 112 208 128 184C142 160 118 140 138 116Z', nuca: 'M138 116C130 40 270 40 262 116C282 140 258 160 272 184C288 208 262 226 276 250C282 276 262 298 244 292L156 292C138 298 118 276 124 250C138 226 112 208 128 184C142 160 118 140 138 116Z' },
    rizos: { b: 'M138 116C130 40 270 40 262 116C264 150 262 172 256 186L144 186C138 172 136 150 138 116Z', nuca: 'M138 116C130 40 270 40 262 116C264 150 262 172 256 188C230 198 170 198 144 188C138 172 136 150 138 116Z', lados: '<circle cx="200" cy="60" r="21"/>' + espejo([[172, 66, 21], [150, 86, 22], [136, 110, 23], [128, 136, 23], [130, 163, 23], [144, 186, 20]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')) },
    coleta: { b: 'M142 116C134 44 266 44 258 116C258 130 254 138 250 144L150 144C146 138 142 130 142 116Z', nuca: 'M142 116C134 44 266 44 258 116C256 144 240 162 200 164C160 162 144 144 142 116Z', lados: '<path d="M196 66C214 22 290 36 288 104C286 150 276 184 292 226C262 222 248 190 252 150C256 112 238 86 196 80Z"/>' },
    mono: { b: 'M142 116C134 44 266 44 258 116C258 130 254 138 250 144L150 144C146 138 142 130 142 116Z', nuca: 'M142 116C134 44 266 44 258 116C256 144 240 162 200 164C160 162 144 144 142 116Z', lados: '<circle cx="200" cy="48" r="27"/><path d="M182 44C190 32 210 32 216 44M188 56C196 62 206 62 212 56" fill="none"/>' },
    trenzas: { b: 'M140 116C132 42 268 42 260 116C260 134 256 146 252 152L148 152C144 146 140 134 140 116Z', nuca: 'M140 116C132 42 268 42 260 116C258 144 240 162 200 164C160 162 142 144 140 116Z', lados: espejo('<path d="M106 222L92 250L116 246Z"/>' + [[138, 130], [128, 150], [119, 170], [111, 190], [105, 210]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="12" transform="rotate(-28 ${x} ${y})"/>`).join('')) },
  };
  const muneca = (cara, a = {}, puesto = {}) => {
    const piel = PIEL[a.piel] || PIEL.media, cp = PELO[a.pelo] || PELO.negro, h = pelo[a.peinado] || pelo.bob, sp = tono(piel, -.42), so = tono(cp, -.4);
    const T = (d, c, s) => `<path d="${d}" fill="${c}" stroke="${s}" stroke-width="3" stroke-linejoin="round"/>`;
    const lados = h.lados ? `<g fill="${cp}" stroke="${so}" stroke-width="3" stroke-linejoin="round">${h.lados}</g>` : '';
    const base = espejo(T(brazo, piel, sp)) + T(cuerpo, piel, sp)
      + (puesto.top ? '' : T('M168 206C166 226 154 236 152 262C154 300 164 322 164 350C162 372 152 390 148 408L252 408C248 390 238 372 236 350C236 322 246 300 248 262C246 236 234 226 232 206C222 236 178 236 168 206Z', '#f4f1ff', '#b9b3dc'))
      + (puesto.bajo ? '' : T('M163 352L237 352C240 376 252 396 254 432C254 460 250 480 248 500L203 500L200 462L197 500L152 500C150 480 146 460 146 432C148 396 160 376 163 352Z', '#f4f1ff', '#b9b3dc'));
    if (cara === 'espalda') return base + T('M150 118C150 60 250 60 250 118C250 150 226 176 200 176C174 176 150 150 150 118Z', piel, sp) + lados + T(h.nuca, cp, so) + luz('M160 92C172 70 200 64 218 66', .3);
    const cara_ = T('M150 118C150 64 250 64 250 118C250 150 224 178 200 178C176 178 150 150 150 118Z', piel, sp)
      + espejo(`<ellipse cx="178" cy="128" rx="8" ry="11" fill="${so}"/><circle cx="175.500" cy="123" r="3.400" fill="#fff"/><circle cx="181" cy="133" r="1.800" fill="#fff"/><path d="M167 119C171 113 182 113 188 118" fill="none" stroke="${tono(cp, -.6)}" stroke-width="3" stroke-linecap="round"/><ellipse cx="165" cy="146" rx="8" ry="4.500" fill="#ff7fae" opacity=".5"/>`)
      + linea('M193 154C197 159 203 159 207 154', '#a83f5c', 3);
    const flequillo = T('M146 122C140 50 260 50 254 122C248 114 244 104 240 94C236 104 230 108 222 110C222 104 220 98 218 94C210 106 196 110 180 110C180 104 182 100 183 96C172 104 158 110 146 122Z', cp, so);
    return T(h.b, cp, so) + lados + base + cara_ + flequillo + luz('M166 84C178 72 196 68 212 70', .4);
  };

  /* ---------- Piezas de costura ---------- */
  const mangaCorta = (c) => P('M150 198C126 200 118 214 114 262C124 270 138 271 148 268L154 236Z', c);
  const mangaLarga = (c, puno) => P('M150 198C122 202 119 236 114 270L103 342C99 368 95 392 92 412C100 420 114 422 122 418C127 392 134 366 139 344L154 274Z', c) + (puno ? P('M93 402C102 410 116 411 124 407L122 420C114 424 100 422 91 414Z', puno) : '');
  const torso = (yh, cuello = 214, anchoH = 154) => sim([200, cuello], [[188, cuello, 180, 206, 177, 193], [148, 200], [147, 226, 150, 248, 150, 266], [152, 300, 158, 326, anchoH, yh], [170, yh + 6, 188, yh + 7, 200, yh + 7]]);
  const ribete = (cuello, c) => linea(`M177 193C180 206 188 ${cuello} 200 ${cuello}C212 ${cuello} 220 206 223 193`, c, 6);
  const piernas = (rod, bajoF, bajoD, largo = 824) => sim([200, 352], [[188, 353, 176, 352, 163, 347], [159, 376, 142, 396, 140, 432], [137, 500, rod, 560, rod, 622], [rod - 2, 700, bajoF + 4, 760, bajoF, largo], [bajoD, largo + 4], [193, 760, 197, 690, 197, 622], [199, 560, 200, 505, 200, 466]]);
  const pretina = (c) => P('M162 344C176 350 224 350 238 344L240 360C224 367 176 367 160 360Z', c);

  /* ---------- Prendas: cada una devuelve frente y espalda ---------- */
  const top = ({ c, manga = 'corta', yh = 396, cuello = 214, rib, dib = '', dibE = '', puno }) => {
    const m = espejo(manga === 'corta' ? mangaCorta(c) : manga === 'larga' ? mangaLarga(c, puno) : '');
    const r = rib || tono(c, -.18);
    return [m + P(torso(yh, cuello), c) + ribete(cuello, r) + dib + luz(`M162 226C164 250 164 270 166 292`), m + P(torso(yh, 201), c) + ribete(201, r) + dibE + luz('M162 226C164 250 164 270 166 292', .25)];
  };
  const pants = ({ c, rod = 150, f = 128, d = 190, largo = 824, dib = '', dibE = '', pr }) => {
    const g = P(piernas(rod, f, d, largo), c) + pretina(pr || c); const lz = luz(`M156 440C156 510 162 570 162 640`, .28);
    return [g + dib + lz, g + dibE + lz];
  };
  const costura = (c) => linea('M200 366L200 462', tono(c, -.35), 2);
  const bolsillos = (c) => espejo(linea('M163 366C166 386 156 398 146 402', tono(c, .5), 2, 'stroke-dasharray="4 4"') + P('M152 392L188 392L186 434L170 442L154 434Z', c));
  const rayas = (c, ys) => ys.map((y) => linea(`M154 ${y}C176 ${y + 6} 224 ${y + 6} 246 ${y}`, c, 8)).join('');
  const zapatos = (g) => espejo(g);

  const jean = '#6fa3dc', jeanOsc = '#33487f';
  const CAJA = { corta: [110, 186, 180, 0], larga: [86, 186, 228, 0] };
  const T = {
    'tee-estrella': [[110, 186, 180, 176], top({ c: '#ffb3d6', yh: 350, dib: estrella(200, 278, 26, '#c8f520') })],
    'tee-rayas': [[86, 186, 228, 242], top({ c: '#ffffff', manga: 'larga', puno: '#2f49c9', rib: '#2f49c9', yh: 392, dib: rayas('#2f49c9', [246, 280, 314, 348]), dibE: rayas('#2f49c9', [246, 280, 314, 348]) })],
    'top-tiras': [[144, 188, 112, 168], (() => { const d = sim([200, 246], [[190, 246, 176, 240, 168, 232], [156, 248, 152, 256, 151, 266], [153, 300, 160, 326, 157, 344], [170, 351, 188, 352, 200, 352]]); const t = espejo(linea('M168 234L172 198', '#6b57b8', 5)); const enc = linea('M168 232C176 240 190 246 200 246C210 246 224 240 232 232', '#fff', 5, 'stroke-dasharray="1 8"'); const f = t + P(d, '#c9b8ff'); return [f + enc + corazon(200, 262, .8, '#ff5fae') + luz('M164 268C166 290 168 310 168 326'), f + enc]; })()],
    'camisa-blanca': [[86, 184, 228, 244], (() => { const [f, b] = top({ c: '#f7f9ff', manga: 'larga', puno: '#dfe6fa', yh: 412, cuello: 232 }); const cu = espejo(P('M200 232L178 190C168 194 164 202 166 212L186 226Z', '#ffffff')); const bot = linea('M200 236L200 416', '#8f9cc8', 2) + [260, 296, 332, 368].map((y) => `<circle cx="207" cy="${y}" r="3.500" fill="#8f9cc8"/>`).join(''); return [f + bot + cu, b + P('M176 192C188 202 212 202 224 192L228 206C212 214 188 214 172 206Z', '#ffffff')]; })()],
    'baby-negra': [[110, 186, 180, 186], top({ c: '#2e2a44', yh: 358, rib: '#ff5fae', dib: corazon(200, 276, 2.4, '#ff5fae') + linea('M172 306C188 312 212 312 228 306', '#c8f520', 3) })],
    'poleron-lima': [[86, 180, 228, 248], (() => { const [f, b] = top({ c: '#d6f56a', manga: 'larga', puno: '#b2d53d', yh: 404 }); const cap = P('M170 190C160 214 184 232 200 234C216 232 240 214 230 190C222 206 178 206 170 190Z', '#c3e44f'); const bol = P('M172 338L228 338L238 382L162 382Z', '#c3e44f'); const cor = linea('M190 232L188 268M210 232L212 268', '#fff', 4); return [f + bol + cap + cor + linea('M154 404C176 411 224 411 246 404', '#9fc02f', 8), b + P('M166 188C158 236 182 262 200 264C218 262 242 236 234 188C218 198 182 198 166 188Z', '#c3e44f')]; })()],
    'jean-acampanado': [[116, 340, 168, 494], pants({ c: jean, rod: 152, f: 122, d: 191, dib: costura(jean) + espejo(linea('M164 366C168 384 158 396 146 400', '#ffe7a8', 2.5, 'stroke-dasharray="5 4"')) + `<circle cx="200" cy="356" r="5" fill="#ffd84a" stroke="#a07a1c" stroke-width="2"/>`, dibE: costura(jean) + bolsillos(jean) })],
    'jean-ancho': [[116, 340, 168, 494], pants({ c: jeanOsc, rod: 136, f: 124, d: 194, dib: costura(jeanOsc) + espejo(linea('M164 366C168 384 156 396 144 400', '#c9d6ff', 2.5, 'stroke-dasharray="5 4"')) + `<circle cx="200" cy="356" r="5" fill="#cfd4e6" stroke="#555b80" stroke-width="2"/>`, dibE: costura(jeanOsc) + bolsillos(jeanOsc) })],
    'cargo-plata': [[116, 340, 168, 494], pants({ c: '#c7cde0', rod: 138, f: 132, d: 192, dib: costura('#c7cde0') + espejo(P('M136 530L170 534L169 590L137 586Z', '#b4bbd3') + linea('M136 546L170 550', '#7e86a8', 2) + linea('M134 770L190 772', '#ff5fae', 4)), dibE: costura('#c7cde0') + espejo(P('M136 530L160 532L160 588L137 586Z', '#b4bbd3')) + bolsillos('#c7cde0') })],
    'pantalon-negro': [[124, 340, 152, 494], pants({ c: '#37324f', rod: 148, f: 146, d: 190, dib: costura('#37324f') + espejo(linea('M168 372L166 810', '#5b547c', 2)), dibE: costura('#37324f') })],
    'falda-tableada': [[108, 338, 184, 156], (() => { const d = sim([200, 352], [[188, 353, 176, 352, 162, 347], [156, 380, 126, 440, 114, 478], [140, 490, 170, 492, 200, 492]]); const t = espejo([[178, 362, 166, 488], [170, 362, 140, 484], [190, 364, 188, 490]].map((a) => linea(`M${a[0]} ${a[1]}L${a[2]} ${a[3]}`, '#8a4568', 2.5)).join('')); const cu = linea('M124 454C150 466 250 466 276 454', '#fff', 4) + linea('M119 466C148 478 252 478 281 466', '#c8f520', 3); const f = P(d, '#ff9cc9') + t + cu + pretina('#ff7ab8'); return [f, f]; })()],
    'falda-denim': [[128, 338, 144, 146], (() => { const d = sim([200, 352], [[188, 353, 176, 352, 162, 347], [156, 376, 140, 396, 137, 432], [134, 474], [160, 482, 180, 482, 200, 482]]); const f = P(d, '#8fb8e8') + pretina('#8fb8e8') + linea('M138 464C166 472 234 472 262 464', '#fff', 2.5, 'stroke-dasharray="5 4"'); return [f + linea('M200 366L200 480', '#4c6f9c', 2) + [380, 410, 440].map((y) => `<circle cx="207" cy="${y}" r="4" fill="#ffd84a" stroke="#a07a1c" stroke-width="1.500"/>`).join(''), f + bolsillos('#8fb8e8')]; })()],
    'vestido-lencero': [[108, 188, 184, 444], (() => { const d = sim([200, 244], [[190, 244, 176, 238, 168, 230], [156, 246, 152, 256, 151, 266], [153, 300, 164, 326, 164, 350], [160, 400, 130, 500, 116, 612], [146, 626, 174, 628, 200, 628]]); const t = espejo(linea('M168 232L172 196', '#3b2f73', 5)); const f = t + P(d, '#8f7cf0') + linea('M119 598C150 614 250 614 281 598', '#ffc1e0', 6, 'stroke-dasharray="2 9"'); return [f + linea('M168 230C176 238 190 244 200 244C210 244 224 238 232 230', '#ffc1e0', 5) + luz('M160 420C152 470 144 520 140 560') + estrella(222, 420, 10, '#ffd84a') + estrella(176, 510, 8, '#ffd84a') + estrella(236, 540, 9, '#ffd84a'), f + luz('M160 420C152 470 144 520 140 560')]; })()],
    'chaqueta-denim': [[84, 182, 232, 244], (() => { const c = '#5c86c9'; const m = espejo(mangaLarga(c, '#4a70ae')); const pan = 'M176 192L146 200C146 226 148 248 148 266C150 300 152 330 146 382L186 390C192 330 188 250 176 192Z'; const cu = 'M178 188C166 192 158 200 158 210L176 226L186 210Z'; const det = linea('M150 252L184 256', '#ffe7a8', 2, 'stroke-dasharray="5 4"') + P('M154 262L178 264L177 286L166 292L155 285Z', '#4a70ae') + linea('M147 368L186 376', '#ffe7a8', 2, 'stroke-dasharray="5 4"'); return [m + espejo(P(pan, c) + det + P(cu, '#7ba2df')), m + P(torso(382, 201, 146), c) + linea('M150 250C176 258 224 258 250 250', '#ffe7a8', 2, 'stroke-dasharray="5 4"') + estrella(200, 306, 30, '#ffb3d6') + P('M170 190C186 202 214 202 230 190L236 206C214 218 186 218 164 206Z', '#7ba2df')]; })()],
    'chaqueta-deportiva': [[84, 182, 232, 244], (() => { const c = '#1f2f8f'; const raya = linea('M130 212C122 240 118 280 108 340L98 404', '#c8f520', 6); const m = espejo(mangaLarga(c, '#c8f520') + raya); const cu = P('M176 186C188 200 212 200 224 186L228 214C212 222 188 222 172 214Z', '#c8f520'); return [m + P(torso(384, 206, 150), c) + linea('M200 214L200 388', '#cfd4e6', 5) + linea('M151 246C176 252 224 252 249 246', '#fff', 6) + cu, m + P(torso(384, 201, 150), c) + linea('M151 246C176 252 224 252 249 246', '#fff', 6) + cu]; })()],
    'cardigan-crema': [[84, 182, 232, 244], (() => { const c = '#fff0c9'; const m = espejo(mangaLarga(c, '#f3d995')); const pan = 'M170 194L146 200C146 226 148 248 148 266C150 300 150 340 142 408L192 414C194 350 194 300 170 194Z'; return [m + espejo(P(pan, c) + linea('M170 194C194 300 194 350 192 414', '#f3d995', 8)) + [318, 350, 382].map((y) => corazon(200, y, .7, '#ff5fae')).join(''), m + P(torso(408, 201, 142), c) + corazon(200, 300, 2.2, '#ffc1e0')]; })()],
    'medias-rodilla': [[152, 624, 96, 220], (() => { const g = P('M158 632C164 700 170 750 172 800C170 820 160 826 161 838L193 838C195 820 193 812 193 800C195 740 197 690 198 632Z', '#ffffff') + linea('M162 650L195 650M163 664L195 664', '#ff5fae', 5); return [espejo(g), espejo(g)]; })()],
    'stockings-encaje': [[142, 524, 116, 320], (() => { const c = '#2e2a44', g = P('M152 548C155 580 157 600 158 620C162 690 170 742 172 800C170 820 160 826 161 838L193 838C195 820 193 812 193 800C195 740 198 680 198 620L199 548Z', c) + P('M149 532C154 526 158 536 163 530C168 526 173 536 178 530C183 526 189 536 199 530L199 556C182 562 166 562 153 558Z', '#4b456c') + linea('M157 546L194 546', '#cfd4e6', 2.5, 'stroke-dasharray="1 6"') + corazon(176, 566, .8, '#ff5fae'); return [espejo(g), espejo(g)]; })()],
    'medias-veladas': [[138, 340, 124, 504], (() => { const g = P(sim([200, 352], [[166, 350], [162, 376, 146, 396, 144, 432], [142, 482, 153, 560, 158, 620], [162, 690, 170, 742, 172, 800], [170, 820, 160, 826, 161, 838], [193, 838], [195, 820, 193, 812, 193, 800], [195, 740, 198, 680, 198, 620], [199, 560, 200, 500, 200, 458]]), '#2e2a44'); return [g, g]; })()],
    'tobilleras-lila': [[154, 758, 92, 86], (() => { const g = P('M170 774L172 800C170 820 160 826 161 838L193 838C195 820 193 812 193 800L195 774Z', '#c9b8ff') + P('M166 764C172 770 176 762 182 768C188 762 192 770 198 764L197 782C188 788 176 788 167 782Z', '#ffffff'); return [espejo(g), espejo(g)]; })()],
    'tenis-plataforma': [[146, 776, 108, 76], (() => { const g = P('M168 784C178 780 188 782 193 788L195 822L152 824C150 806 164 802 168 784Z', '#ffffff') + P('M150 822L196 820L196 842C180 846 162 846 150 842Z', '#b9e2ff') + linea('M164 800L184 804M160 810L182 812', '#ff5fae', 4); return [zapatos(g), zapatos(P('M168 784C176 780 188 780 194 786L194 822L166 822Z', '#ffffff') + P('M162 820L197 820L197 842L162 842Z', '#b9e2ff') + P('M174 790L188 790L188 806L174 806Z', '#ff5fae'))]; })()],
    'botas-negras': [[142, 700, 116, 152], (() => { const g = P('M160 708C172 714 188 714 197 708L196 822L150 826C148 806 164 800 164 780Z', '#2e2a44') + P('M148 824L197 820L197 844L148 846Z', '#171428') + linea('M182 716L184 790', '#cfd4e6', 3) + P('M162 748L196 748L196 758L163 758Z', '#4b456c'); return [zapatos(g), zapatos(g)]; })()],
    'mary-jane': [[144, 790, 112, 58], (() => { const g = P('M152 834C146 812 166 804 172 812C180 820 188 818 194 806C200 816 197 832 196 838L154 842Z', '#d6336c') + linea('M168 806L195 804', '#d6336c', 6) + `<circle cx="181" cy="805" r="3.500" fill="#ffd84a"/>` + luz('M162 826C166 820 172 820 176 822', .5); return [zapatos(g), zapatos(g)]; })()],
    'bolso-baguette': [[228, 196, 100, 176], (() => { const g = linea('M250 204C274 240 300 270 312 312', '#c84b8b', 7) + linea('M250 204C250 250 246 280 244 312', '#c84b8b', 7) + P('M236 312C262 304 294 304 320 312L322 352C322 364 312 366 278 366C244 366 234 364 234 352Z', '#ff7ab8') + P('M236 312C262 304 294 304 320 312L316 334C292 342 264 342 240 334Z', '#ff9cc9') + luz('M248 320C260 316 272 316 284 316', .6) + estrella(278, 338, 9, '#ffd84a'); return [g, g]; })()],
    'mochila-nube': [[260, 398, 92, 116], (() => { const g = linea('M284 424C284 398 322 398 322 424', '#5a86c6', 6) + P('M270 432C264 412 290 408 296 416C304 402 330 406 330 424C350 426 350 452 340 458L340 494C340 508 326 510 304 510C282 510 268 508 268 494L268 462C258 452 260 436 270 432Z', '#bfe4ff') + corazon(304, 470, 1.6, '#ff5fae') + luz('M280 440C290 432 300 430 312 432', .7); return [g, g]; })()],
    'gafas-lima': [[152, 108, 96, 42], (() => { const g = espejo(`<path d="M157 114L196 116C197 138 188 146 176 146C163 146 156 134 157 114Z" fill="#c8f520" fill-opacity=".72" stroke="#5a6b0c" stroke-width="3"/>` + luz('M166 122L174 121', .8)) + linea('M194 119C198 115 202 115 206 119', '#5a6b0c', 4); return [g, '']; })()],
    'collar-perlas': [[168, 178, 64, 52], [Array.from({ length: 11 }, (_, i) => { const t = i / 10; const x = 176 + 48 * t, y = 188 + 26 * Math.sin(Math.PI * t); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.500" fill="#fff" stroke="#a7a2c6" stroke-width="1.500"/>`; }).join('') + corazon(200, 220, .8, '#ff5fae'), linea('M178 188C190 194 210 194 222 188', '#fff', 7)]],
    'boina-roja': [[136, 26, 130, 74], (() => { const g = P('M144 88C126 60 164 38 204 40C248 42 272 66 254 88C230 76 176 76 144 88Z', '#e0355a') + linea('M204 42C204 36 208 34 212 32', '#8a1a33', 5) + luz('M164 66C174 56 188 52 200 52'); return [g, g]; })()],
    'audifonos': [[126, 44, 148, 114], (() => { const g = linea('M142 116C132 34 268 34 258 116', '#cfd4e6', 11) + linea('M142 116C132 34 268 34 258 116', '#fff', 4) + espejo(P('M134 100C150 96 156 104 156 122C156 142 150 150 134 146C126 140 126 106 134 100Z', '#b79cf5') + luz('M138 112L138 126', .6)); return [g, g]; })()],
  };

  const datos = [
    ['tee-estrella', 'Baby tee estrella', 'tops', ['#ffb3d6', '#c8f520'], ['y2k', 'cute'], ['casual', 'salida'], ['calido', 'templado']],
    ['tee-rayas', 'Camiseta marinera', 'tops', ['#ffffff', '#2f49c9'], ['basico', 'cute'], ['casual', 'estudio'], ['templado', 'frio']],
    ['top-tiras', 'Top de tiras lila', 'tops', ['#c9b8ff', '#ff5fae'], ['cute', 'y2k'], ['salida', 'casual'], ['calido']],
    ['camisa-blanca', 'Camisa blanca', 'tops', ['#f7f9ff'], ['basico', 'elegante'], ['formal', 'estudio'], ['templado', 'frio']],
    ['baby-negra', 'Baby tee corazón', 'tops', ['#2e2a44', '#ff5fae'], ['y2k', 'grunge'], ['casual', 'salida'], ['calido', 'templado']],
    ['poleron-lima', 'Buzo lima', 'tops', ['#d6f56a'], ['deportivo', 'y2k'], ['casual', 'deporte'], ['frio', 'lluvia']],
    ['jean-acampanado', 'Jean acampanado', 'jeans', ['#6fa3dc'], ['y2k', 'basico'], ['casual', 'salida', 'estudio'], ['templado', 'frio']],
    ['jean-ancho', 'Jean ancho índigo', 'jeans', ['#33487f'], ['grunge', 'basico'], ['casual', 'estudio'], ['templado', 'frio', 'lluvia']],
    ['cargo-plata', 'Cargo plateado', 'pantalones', ['#c7cde0'], ['y2k', 'deportivo'], ['casual', 'salida'], ['templado', 'lluvia']],
    ['pantalon-negro', 'Pantalón recto negro', 'pantalones', ['#37324f'], ['elegante', 'basico'], ['formal', 'estudio', 'salida'], ['templado', 'frio', 'lluvia']],
    ['falda-tableada', 'Falda tableada rosa', 'faldas', ['#ff9cc9', '#c8f520'], ['cute', 'y2k'], ['casual', 'salida'], ['calido', 'templado']],
    ['falda-denim', 'Mini falda denim', 'faldas', ['#8fb8e8'], ['y2k', 'basico'], ['casual', 'salida'], ['calido', 'templado']],
    ['vestido-lencero', 'Vestido noche estrellada', 'vestidos', ['#8f7cf0', '#ffc1e0'], ['romantico', 'elegante'], ['salida', 'formal'], ['calido', 'templado']],
    ['chaqueta-denim', 'Chaqueta denim estrella', 'chaquetas', ['#5c86c9', '#ffb3d6'], ['y2k', 'basico'], ['casual', 'salida', 'estudio'], ['templado', 'frio']],
    ['chaqueta-deportiva', 'Chaqueta de pista', 'chaquetas', ['#1f2f8f', '#c8f520'], ['deportivo', 'y2k'], ['casual', 'deporte'], ['frio', 'lluvia', 'templado']],
    ['cardigan-crema', 'Cárdigan de corazones', 'chaquetas', ['#fff0c9', '#ff5fae'], ['cute', 'romantico'], ['casual', 'estudio', 'formal'], ['frio', 'templado']],
    ['medias-rodilla', 'Medias colegiales', 'medias', ['#ffffff', '#ff5fae'], ['preppy', 'cute', 'y2k'], ['casual', 'estudio', 'salida'], ['templado', 'frio'], undefined, { tipo: 'rodilla', disenos: ['rayas'], tela: 'algodon' }],
    ['stockings-encaje', 'Stockings de encaje', 'medias', ['#2e2a44', '#4b456c'], ['coquette', 'gotico', 'elegante'], ['salida', 'cita', 'fiesta'], ['templado', 'frio'], undefined, { tipo: 'stockings', disenos: ['encaje', 'opacas'], tela: 'nylon' }],
    ['medias-veladas', 'Medias veladas negras', 'medias', ['#2e2a44'], ['elegante', 'oficina', 'basico'], ['formal', 'estudio', 'boda', 'salida'], ['templado', 'frio', 'lluvia'], undefined, { tipo: 'veladas', disenos: ['lisas'], tela: 'nylon' }],
    ['tobilleras-lila', 'Tobilleras con volante', 'medias', ['#c9b8ff', '#ffffff'], ['cute', 'coquette', 'basico'], ['casual', 'estudio', 'paseo'], ['calido', 'templado', 'frio'], undefined, { tipo: 'tobilleras', disenos: ['lisas'], tela: 'algodon' }],
    ['tenis-plataforma', 'Tenis de plataforma', 'zapatos', ['#ffffff', '#b9e2ff'], ['y2k', 'deportivo', 'basico'], ['casual', 'estudio', 'deporte'], ['calido', 'templado', 'frio']],
    ['botas-negras', 'Botas negras', 'zapatos', ['#2e2a44'], ['grunge', 'elegante'], ['salida', 'formal', 'casual'], ['frio', 'lluvia', 'templado']],
    ['mary-jane', 'Mary Jane rojas', 'zapatos', ['#d6336c'], ['cute', 'romantico'], ['casual', 'formal', 'salida', 'estudio'], ['calido', 'templado']],
    ['bolso-baguette', 'Bolso baguette rosa', 'bolsos', ['#ff7ab8'], ['y2k', 'cute'], ['casual', 'salida'], ['calido', 'templado', 'frio']],
    ['mochila-nube', 'Mochilita nube', 'bolsos', ['#bfe4ff'], ['cute'], ['estudio', 'casual'], ['calido', 'templado', 'frio']],
    ['gafas-lima', 'Gafas lima', 'accesorios', ['#c8f520'], ['y2k'], ['casual', 'salida'], ['calido', 'templado'], 'ojos'],
    ['collar-perlas', 'Collar de perlas', 'accesorios', ['#ffffff', '#ff5fae'], ['romantico', 'elegante', 'cute'], ['formal', 'salida', 'casual'], ['calido', 'templado', 'frio'], 'cuello'],
    ['boina-roja', 'Boina roja', 'accesorios', ['#e0355a'], ['romantico', 'cute'], ['casual', 'salida'], ['frio', 'templado'], 'cabeza'],
    ['audifonos', 'Audífonos lila', 'accesorios', ['#cfd4e6', '#b79cf5'], ['y2k', 'deportivo'], ['casual', 'estudio', 'deporte'], ['calido', 'templado', 'frio'], 'cabeza'],
  ];

  const svg = (caja, dentro) => `<svg xmlns="http://www.w3.org/2000/svg" width="${caja[2] * 2}" height="${caja[3] * 2}" viewBox="${caja.join(' ')}">${dentro}</svg>`;
  const guardados = {};
  const aURL = (s) => 'data:image/svg+xml,' + encodeURIComponent(s);

  KK.muestras = {
    PIEL, PELO, PEINADOS: Object.keys(pelo),
    prendas: datos.map(([k, nombre, categoria, colores, estilos, ocasiones, climas, zona, extra]) => {
      const [x, y, w, h] = T[k][0];
      return { id: 'm_' + k, muestra: true, nombre, categoria, zona, colores, estilos, ocasiones, climas, estado: 'closet', creado: 0, actualizado: 0, caja: { x, y, w, r: h / w }, ...extra,
        fotos: { frente: `muestra:${k}:frente`, ...(T[k][1][1] ? { espalda: `muestra:${k}:espalda` } : {}) } };
    }),
    url(ref) { const [, k, cara] = ref.split(':'); if (!T[k]) return ''; return guardados[ref] ||= aURL(svg(T[k][0], T[k][1][cara === 'espalda' ? 1 : 0])); },
    muneca: (cara, a, puesto) => aURL(svg([0, 0, 400, 900], muneca(cara, a, puesto))),
  };
}
