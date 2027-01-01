/* =====================================================================
   09 · RECOMENDADOR
   Arma outfits con reglas de color, estilo, clima y uso. No usa IA ni
   internet: gratis, instantáneo y siempre explica por qué eligió algo.
   ===================================================================== */
{
  const KK = window.KK;
  const hsl = (hex) => { const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); const h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
  const neutro = ([, s, l]) => s < .2 || l > .93 || l < .16;
  // Puntúa dos colores y da nombre a la relación
  KK.armonia = (a, b) => {
    const x = hsl(a), y = hsl(b); if (neutro(x) || neutro(y)) return [.8, 'un neutro que equilibra'];
    const d = Math.min(Math.abs(x[0] - y[0]), 360 - Math.abs(x[0] - y[0]));
    if (d < 24) return [.95, 'tono sobre tono']; if (d < 55) return [.85, 'colores vecinos']; if (d > 150) return [.9, 'colores opuestos que se encienden']; if (d > 105 && d < 135) return [.7, 'una tríada juguetona']; return [.35, ''];
  };

  const puntuar = (ps, f, usos, dia) => {
    let t = 0; const razones = [];
    const principales = ps.filter((p) => p.colores?.[0]); let n = 0, suma = 0, mejor = [0, ''];
    for (let i = 0; i < principales.length; i++) for (let j = i + 1; j < principales.length; j++) { const r = KK.armonia(principales[i].colores[0], principales[j].colores[0]); suma += r[0]; n++; if (r[1] && r[0] > mejor[0]) mejor = r; }
    t += n ? 3 * suma / n : 1.5; if (mejor[1]) razones.push(mejor[1]);
    const cuenta = {}; ps.forEach((p) => p.estilos?.forEach((e) => { cuenta[e] = (cuenta[e] || 0) + 1; }));
    const [est, veces] = Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0] || []; if (veces > 1) { t += 2 * veces / ps.length; razones.push('todo en clave ' + KK.ESTILOS[est].toLowerCase().replace('y2k', 'Y2K')); }
    if (f.ocasion.length) t += 3 * ps.reduce((s, p) => s + (p.ocasiones?.some((o) => f.ocasion.includes(o)) ? 1 : f.ocasion.some((o) => KK.AFINES[o]?.some((e) => p.estilos?.includes(e))) ? .7 : 0), 0) / ps.length;
    if (f.clima) t += 2.5 * ps.filter((p) => !p.climas?.length || p.climas.includes(f.clima)).length / ps.length;
    if (f.estilo.length) t += 3 * ps.filter((p) => p.estilos?.some((e) => f.estilo.includes(e))).length / ps.length;
    if (f.color && ps.some((p) => KK.familia(p.colores?.[0]) === f.color)) { t += 3; razones.unshift('lleva ' + KK.FAMILIAS[f.color].toLowerCase()); }
    if (f.paleta) { const cara = ps.filter((p) => ['top', 'vestido', 'abrigo'].includes(KK.CATEGORIAS[p.categoria].ranura) && p.colores?.[0]); if (cara.length) { const v = cara.reduce((s, p) => s + KK.favorece(p.colores[0], f.paleta), 0) / cara.length; t += 3 * v; if (v > .7) razones.unshift('favorece tu paleta ' + KK.nombrePaleta(f.paleta).toLowerCase()); }
      // Un salto de claridad entre arriba y abajo parecido al de tu cara
      const L = (r) => { const p = ps.find((q) => KK.CATEGORIAS[q.categoria].ranura === r && q.colores?.[0]); return p && KK.colorimetria.labHex(p.colores[0])[0]; }, x = L('top'), y = L('bajo'); if (x !== undefined && y !== undefined) t += .8 * (1 - Math.min(1, Math.abs(Math.abs(x - y) / 60 - f.paleta.contraste))); }
    const telas = (l) => ps.filter((p) => l.includes(p.tela)).length;
    if (f.humedo || f.clima === 'calido') { t += .6 * telas(['algodon', 'lino']) - .9 * telas(['cuero', 'punto', 'sintetico', 'nylon']); if (f.humedo && telas(['algodon', 'lino'])) razones.unshift('telas frescas para la humedad'); }
    if (f.clima === 'frio') t += .6 * telas(['punto', 'cuero']) - .7 * ps.filter((p) => p.largo === 'corto' && KK.CON_LARGO.includes(p.categoria)).length;
    if (f.clima === 'lluvia') t -= .8 * telas(['seda', 'lino']) + .4 * ps.filter((p) => p.largo === 'largo' && KK.CON_LARGO.includes(p.categoria)).length;
    t += .5 * ps.filter((p) => p.favorito).length;
    ps.forEach((p) => { const u = usos.ultimo[p.id]; if (u) { const d = (dia - KK.desdeFecha(u)) / 864e5; if (d < 4) t -= 1.2; } });
    if (f.clima === 'frio' && ps.some((p) => p.categoria === 'medias' && !KK.mediasCortas(p))) { t += 1; razones.unshift('medias que abrigan las piernas'); }
    const olvidada = ps.find((p) => !usos.n[p.id] && !p.muestra); if (olvidada) { t += .4; razones.push('estrenas ' + olvidada.nombre); }
    return [t, razones];
  };

  KK.recomendar = ({ ocasion = '', clima = KK.ajustes().clima, semilla = KK.fecha(), cuantos = 3, fija, estilo = [], color = '', humedo = false } = {}) => {
    ocasion = [ocasion].flat().filter(Boolean); estilo = [estilo].flat().filter(Boolean);
    const R = KK.azar(semilla + ocasion + clima), dia = new Date(), usos = KK.usos();
    const hay = KK.prendas({ estado: 'closet' }); const por = (r) => hay.filter((p) => KK.CATEGORIAS[p.categoria].ranura === r);
    const G = { top: por('top'), bajo: por('bajo'), vestido: por('vestido'), abrigo: por('abrigo'), zapatos: por('zapatos'), medias: por('medias'), bolso: por('bolso'), acc: por('acc') };
    const una = (l) => l[Math.floor(R() * l.length)]; const intentos = [];
    if (!(G.top.length && G.bajo.length) && !G.vestido.length) return [];
    for (let i = 0; i < 260; i++) {
      let ps = [];
      const conVestido = G.vestido.length && (!(G.top.length && G.bajo.length) || R() < Math.min(.3, G.vestido.length / hay.length * 3));
      ps.push(...(conVestido ? [una(G.vestido)] : [una(G.top), una(G.bajo)]));
      if (G.zapatos.length) ps.push(una(G.zapatos));
      const probAbrigo = { frio: .95, lluvia: .9, templado: .4, calido: 0 }[clima] ?? .3; if (G.abrigo.length && R() < probAbrigo) ps.push(una(G.abrigo));
      if (G.bolso.length && R() < .6) ps.push(una(G.bolso)); if (G.acc.length && R() < .6) ps.push(una(G.acc));
      if (fija) { const p = KK.prenda(fija); let x = []; ps.forEach((q) => { x = KK.ponerPieza(x, q); }); x = KK.ponerPieza(x, p); ps = x.map((q) => KK.prenda(q.prenda)); if (!['top', 'bajo'].every((r) => ps.some((q) => KK.CATEGORIAS[q.categoria].ranura === r)) && !ps.some((q) => q.categoria === 'vestidos')) continue; }
      // Medias: largas solo si se ven las piernas; con pantalón o falda larga, de las cortas. Nunca con sandalias
      const calza = ps.find((p) => p.categoria === 'zapatos'), piernas = ps.some((p) => ['vestidos', 'faldas'].includes(p.categoria) && p.largo !== 'largo'), descalza = ['sandalias', 'chanclas'].includes(calza?.tipo) || (ocasion.length && ocasion.every((o) => o === 'playa'));
      const puesta = ps.find((p) => p.categoria === 'medias'); if (puesta && !piernas && !KK.mediasCortas(puesta)) continue;
      if (!puesta && !descalza) { const sirven = G.medias.filter((p) => KK.mediasCortas(p) || piernas && clima !== 'calido'), prob = piernas ? { frio: .9, lluvia: .6, templado: .5, calido: .2 }[clima] ?? .4 : .35; if (sirven.length && R() < prob) ps.push(una(sirven)); }
      const [t, razones] = puntuar(ps, { ocasion, clima, estilo, color, humedo, paleta: KK.perfilColor() }, usos, dia); intentos.push({ t: t + R() * .9, ps, razones });
    }
    intentos.sort((a, b) => b.t - a.t); const salen = [];
    for (const x of intentos) {
      const centro = (y) => y.ps.filter((p) => ['top', 'bajo', 'vestido'].includes(KK.CATEGORIAS[p.categoria].ranura) && p.id !== fija).map((p) => p.id);
      if (salen.some((s) => centro(s).some((id) => centro(x).includes(id)) && hay.length > 8)) continue;
      salen.push(x); if (salen.length === cuantos) break;
    }
    for (const x of intentos) { if (salen.length >= cuantos) break; if (!salen.some((s) => s.ps.map((p) => p.id).sort().join() === x.ps.map((p) => p.id).sort().join())) salen.push(x); }
    // Un peinado distinto para cada look, entre los permitidos; con calor van primero los recogidos
    const azar = KK.azar('peinado' + semilla + ocasion + clima); let peinados = KK.peinadosDe().filter((x) => x.si).map((x) => [azar(), x.k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    if (clima === 'calido' || humedo) { const suelto = (k) => (/coleta|mono|monobajo|trenza|semi|corto/.test(KK.modeloActual(k)?.peinado ?? k) ? 0 : 1); peinados = peinados.sort((a, b) => suelto(a) - suelto(b)); }
    return salen.map((x, i) => ({ peinado: peinados[i % peinados.length] || '', piezas: x.ps.reduce((l, p) => KK.ponerPieza(l, p), []), porque: (() => { const s = x.razones.slice(0, 2).join(' y '); return s ? s[0].toUpperCase() + s.slice(1) + '.' : 'Una mezcla para probar algo nuevo.'; })() }));
  };
}
