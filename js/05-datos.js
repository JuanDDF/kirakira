/* =====================================================================
   05 · DATOS  (las reglas del clóset)
   Aquí se define QUÉ es una prenda, un outfit, un tema… y nada de pantalla.
   Para agregar una categoría, estilo u ocasión basta con sumar una línea.
   ===================================================================== */
{
  const KK = window.KK; const A = KK.almacen;

  // ranura = qué reemplaza a qué · z = orden de capas · caja = dónde cae sobre la silueta (x, y, ancho)
  KK.CATEGORIAS = {
    tops: { n: 'Blusas y tops', uno: 'Blusa o top', ranura: 'top', z: 30, caja: [110, 186, 180] },
    vestidos: { n: 'Vestidos', uno: 'Vestido', ranura: 'vestido', z: 30, caja: [112, 188, 176] },
    pantalones: { n: 'Pants', uno: 'Pants', ranura: 'bajo', z: 20, caja: [118, 340, 164] },
    jeans: { n: 'Jeans', uno: 'Jean', ranura: 'bajo', z: 20, caja: [118, 340, 164] },
    faldas: { n: 'Faldas y shorts', uno: 'Falda o short', ranura: 'bajo', z: 21, caja: [118, 338, 164] },
    chaquetas: { n: 'Chaquetas', uno: 'Chaqueta', ranura: 'abrigo', z: 40, caja: [86, 182, 228] },
    medias: { n: 'Medias', uno: 'Medias', ranura: 'medias', z: 12, caja: [145, 630, 110] },
    zapatos: { n: 'Zapatos', uno: 'Zapatos', ranura: 'zapatos', z: 15, caja: [144, 780, 112] },
    bolsos: { n: 'Bolsos', uno: 'Bolso', ranura: 'bolso', z: 50, caja: [232, 300, 96] },
    accesorios: { n: 'Accesorios', uno: 'Accesorio', ranura: 'acc', z: 60, caja: [165, 180, 70] },
  };
  KK.ZONAS = { cabeza: ['Cabeza', [136, 36, 128]], ojos: ['Ojos', [152, 108, 96]], orejas: ['Orejas', [140, 120, 120]], cuello: ['Cuello', [166, 178, 68]], cintura: ['Cintura', [154, 338, 92]], manos: ['Manos', [84, 408, 44]] };
  KK.ESTILOS = {
    y2k: 'Y2K', cute: 'Cute', coquette: 'Coquette', petite: 'Petite', romantico: 'Romántico', elegante: 'Elegante', minimalista: 'Minimalista', basico: 'Básico', oficina: 'De oficina', preppy: 'Preppy',
    streetwear: 'Urbano', deportivo: 'Deportivo', veraniego: 'Veraniego', playero: 'Playero', boho: 'Boho', vintage: 'Vintage', grunge: 'Grunge', gotico: 'Gótico', rockero: 'Rockero', sexy: 'Atrevido', comodo: 'Cómodo',
  };
  KK.OCASIONES = {
    casual: 'Casual', estudio: 'Estudio o trabajo', salida: 'Salida', cita: 'Cita', fiesta: 'Fiesta', concierto: 'Concierto o festival', playa: 'Playa o piscina', viaje: 'Viaje', paseo: 'Paseo o aire libre',
    formal: 'Formal', boda: 'Boda o ceremonia', deporte: 'Deporte', casa: 'Estar en casa',
  };
  // Estilos que ayudan en una ocasión aunque la prenda no la tenga marcada
  KK.AFINES = { playa: ['playero', 'veraniego'], fiesta: ['sexy', 'elegante'], boda: ['elegante', 'romantico'], formal: ['elegante', 'oficina'], estudio: ['oficina', 'preppy', 'minimalista'], deporte: ['deportivo'], casa: ['comodo'], concierto: ['rockero', 'grunge', 'streetwear'], cita: ['romantico', 'coquette'], paseo: ['veraniego', 'comodo'], viaje: ['comodo', 'basico'], salida: ['streetwear', 'y2k'], casual: ['basico', 'comodo'] };
  KK.LARGOS = { corto: 'Corto', medio: 'A media pierna', largo: 'Largo' };
  // Qué clase de prenda es, según la categoría: [nombre, descripción para el simulador]
  KK.TIPOS = {
    tops: { camiseta: ['Camiseta', 't-shirt'], babytee: ['Baby tee', 'fitted baby tee'], croptop: ['Crop top', 'crop top'], tiras: ['De tiras', 'camisole with thin straps'], strapless: ['Strapless', 'strapless top'], corset: ['Corsé', 'corset top'], camisa: ['Camisa', 'button-up shirt'], blusa: ['Blusa', 'blouse'], polo: ['Polo', 'polo shirt'], body: ['Body', 'bodysuit'], sueter: ['Suéter', 'sweater'], buzo: ['Buzo o hoodie', 'hoodie sweatshirt'], bikini: ['Top de bikini', 'bikini top'] },
    vestidos: { mini: ['Minivestido', 'mini dress'], veraniego: ['Veraniego', 'light summer dress'], playero: ['De playa', 'beach cover-up dress'], lencero: ['Lencero', 'slip dress'], coctel: ['De cóctel', 'cocktail dress'], gala: ['De gala', 'evening gown'], camisero: ['Camisero', 'shirt dress'], punto: ['De punto', 'knit dress'], enterizo: ['Enterizo', 'jumpsuit'], banador: ['Vestido de baño entero', 'one-piece swimsuit'] },
    pantalones: { recto: ['Recto', 'straight trousers'], ancho: ['Ancho o palazzo', 'wide-leg trousers'], cargo: ['Cargo', 'cargo pants'], sastre: ['De vestir', 'tailored trousers'], leggings: ['Leggings', 'leggings'], sudadera: ['Sudadera', 'sweatpants'], lino: ['Playero suelto', 'loose beach trousers'], pijama: ['Pijama', 'pajama pants'] },
    jeans: { skinny: ['Skinny', 'skinny jeans'], recto: ['Recto', 'straight jeans'], mom: ['Mom', 'mom jeans'], ancho: ['Ancho o baggy', 'baggy jeans'], acampanado: ['Acampanado', 'flared jeans'], tirobajo: ['Tiro bajo', 'low-rise jeans'], roto: ['Rasgado', 'ripped jeans'], overol: ['Overol', 'denim overalls'] },
    faldas: { mini: ['Minifalda', 'mini skirt'], tableada: ['Tableada', 'pleated skirt'], lapiz: ['Lápiz', 'pencil skirt'], vuelo: ['De vuelo', 'flowy skirt'], falshort: ['Falda short', 'skort'], short: ['Short', 'shorts'], bermuda: ['Bermuda', 'bermuda shorts'], pareo: ['Pareo', 'beach sarong'], bikini: ['Panty de bikini', 'bikini bottom'] },
    chaquetas: { cuero: ['De cuero o biker', 'leather biker jacket'], denim: ['Denim', 'denim jacket'], blazer: ['Blazer', 'blazer'], bomber: ['Bomber', 'bomber jacket'], cardigan: ['Cárdigan', 'cardigan'], hoodie: ['Hoodie con cierre', 'zip-up hoodie'], deportiva: ['Deportiva', 'track jacket'], rompevientos: ['Rompevientos', 'windbreaker'], puffer: ['Acolchada', 'puffer jacket'], gabardina: ['Gabardina', 'trench coat'], abrigo: ['Abrigo', 'coat'], chaleco: ['Chaleco', 'vest'], kimono: ['Kimono o camisa abierta', 'open kimono'] },
    medias: { invisibles: ['Invisibles', 'no-show socks'], tobilleras: ['Tobilleras', 'ankle socks'], cana: ['Media caña', 'crew socks'], rodilla: ['A la rodilla', 'knee-high socks'], muslo: ['Al muslo', 'over-the-knee thigh-high socks'], stockings: ['Stockings', 'thigh-high stockings with stay-up bands'], liguero: ['Con liguero', 'thigh-high stockings with a garter belt'], veladas: ['Veladas', 'pair of sheer pantyhose'], pantalon: ['Media pantalón', 'pair of opaque tights'], calentadores: ['Calentadores', 'leg warmers'] },
    zapatos: { tenis: ['Tenis', 'sneakers'], botas: ['Botas', 'boots'], botines: ['Botines', 'ankle boots'], tacones: ['Tacones', 'high heels'], sandalias: ['Sandalias', 'sandals'], chanclas: ['Chanclas', 'flip-flops'], baletas: ['Baletas', 'ballet flats'], mocasines: ['Mocasines', 'loafers'], plataforma: ['Plataforma', 'platform shoes'] },
    bolsos: { hombro: ['De hombro', 'shoulder bag'], cruzado: ['Cruzado', 'crossbody bag'], mano: ['De mano', 'handbag'], tote: ['Tote', 'tote bag'], mochila: ['Mochila', 'backpack'], clutch: ['Clutch', 'clutch'], playero: ['De playa', 'straw beach bag'], rinonera: ['Riñonera', 'belt bag'] },
    accesorios: { sombrero: ['Sombrero', 'hat'], gorra: ['Gorra', 'cap'], pelo: ['Para el pelo', 'hair accessory'], gafas: ['Gafas', 'glasses'], aretes: ['Aretes', 'earrings'], collar: ['Collar', 'necklace'], panoleta: ['Pañoleta o bufanda', 'scarf'], cinturon: ['Cinturón', 'belt'], pulsera: ['Pulsera o reloj', 'bracelet'], anillo: ['Anillo', 'ring'], guantes: ['Guantes', 'gloves'] },
  };
  /* Medias: el tipo dice hasta dónde suben (altura en la silueta) y el diseño es una etiqueta aparte */
  KK.DISENOS = { lisas: ['Lisas', 'plain'], opacas: ['Opacas', 'opaque'], encaje: ['Con encaje', 'lace'], malla: ['De malla', 'fishnet'], canaladas: ['Canaladas', 'ribbed'], tejidas: ['Tejidas gruesas', 'chunky knit'], rayas: ['De rayas', 'striped'], puntos: ['De puntos', 'polka dot'], estampadas: ['Estampadas', 'printed'], lazos: ['Con lazos', 'with ribbon bows'], brillo: ['Con brillo', 'glossy'], deportivas: ['Deportivas', 'athletic'] };
  const SUBE = { invisibles: 800, tobilleras: 770, cana: 715, rodilla: 630, muslo: 530, stockings: 530, liguero: 345, veladas: 345, pantalon: 345, calentadores: 640 };
  KK.mediasCortas = (p) => (SUBE[p.tipo] || 630) >= 700;
  KK.TELAS_MEDIAS = ['algodon', 'nylon', 'punto', 'seda', 'sintetico'];
  // Las veladas y las de malla dejan ver la piel
  KK.transparencia = (p) => (p?.categoria === 'medias' && (p.tipo === 'veladas' || p.disenos?.includes('malla')) ? .62 : 1);
  KK.tipoDe = (p) => KK.TIPOS[p?.categoria]?.[p?.tipo] || null;
  // Un outfit puede servir para varias ocasiones, climas y estilos. Los guardados antes traían uno solo
  KK.varios = (o, lista, uno) => (Array.isArray(o?.[lista]) ? o[lista] : [o?.[uno]].filter(Boolean));
  KK.nombres = (mapa, claves) => claves.map((k) => mapa[k]).filter(Boolean).join(', ');
  KK.TELAS = { algodon: 'Algodón', lino: 'Lino', denim: 'Denim', punto: 'Lana o punto', cuero: 'Cuero', seda: 'Seda o satín', nylon: 'Nylon o lycra', sintetico: 'Sintético' };
  KK.CON_LARGO = ['vestidos', 'faldas', 'pantalones', 'jeans'];
  KK.CLIMAS = { calido: 'Cálido', templado: 'Templado', frio: 'Frío', lluvia: 'Lluvia' };
  KK.CARAS = { frente: 'Frente' };
  // Fondo único de las simulaciones: tonos medios, que no se confunden con ropa blanca ni negra
  KK.FONDOS_SIM = { perla: ['Gris perla', '#cdd0da'], celeste: ['Celeste', '#b9d9f2'], lila: ['Lila', '#cbbfec'], rosa: ['Rosa', '#f2c1d5'], menta: ['Menta', '#b9e0cf'] };
  KK.fondoSim = () => (KK.FONDOS_SIM[KK.ajustes().fondoSim] || KK.FONDOS_SIM.perla)[1];

  // Guía de fotografía: qué mostrar según la prenda
  const plano = 'Extiéndela sobre una sábana o piso de un solo color que contraste. Foto desde arriba, sin sombra tuya.';
  KK.GUIA = {
    tops: { frente: 'Mangas abiertas hacia los lados, botones cerrados, cuello visible.', espalda: 'Dale la vuelta sin mover las mangas.', lado: 'Acércate al estampado, bordado o textura.' },
    vestidos: { frente: 'Tirantes estirados y falda abierta en su caída natural.', espalda: 'Muestra cierre, escote o lazo.', lado: 'Detalle de la tela o el ruedo.' },
    pantalones: { frente: 'Cierre arriba, piernas separadas un par de dedos.', espalda: 'Que se vean los bolsillos traseros.', lado: 'Costura lateral o bolsillo cargo.' },
    jeans: { frente: 'Botón cerrado y piernas rectas, sin dobleces.', espalda: 'Que se vean los bolsillos traseros.', lado: 'Desgastado, bordado o bota.' },
    faldas: { frente: 'Pretina recta arriba y vuelo abierto.', espalda: 'Muestra cierre o bolsillos.', lado: 'Detalle de tablas o tela.' },
    chaquetas: { frente: 'Mangas a los lados. Abierta si la usas abierta.', espalda: 'Espalda completa, capucha hacia arriba.', lado: 'Parche, cierre o forro.' },
    medias: { frente: 'El par estirado, una al lado de la otra, puntas hacia abajo. Si son veladas, sobre un fondo que contraste.', espalda: 'Costura trasera, si tiene.', lado: 'Detalle del encaje o del tejido.' },
    zapatos: { frente: 'El par junto, puntas hacia ti, cámara a la altura del piso.', espalda: 'El par visto desde los talones.', lado: 'Un zapato de perfil.' },
    bolsos: { frente: 'De pie, con la correa hacia arriba.', espalda: 'La cara de atrás.', lado: 'Interior o herraje.' },
    accesorios: { frente: 'Solo la pieza, bien iluminada y centrada.', espalda: 'Solo si cambia por detrás.', lado: 'Detalle o cierre.' },
  };
  KK.GUIA_GENERAL = plano;

  /* ---------- Temas ---------- */
  KK.TEMAS = {
    cielo: { n: 'Cielo 2002', d: 'Azul líquido, cromo y burbujas', c: { fondo: '#9fdcff', fondo2: '#2f7bf0', barra: '#1230b8', barra2: '#58b4ff', cara: '#dfe4f3', papel: '#ffffff', tinta: '#1a1550', acento: '#ff4fa3', acido: '#c8f520', suave: '#e2f3ff' }, p: 'burbujas' },
    botica: { n: 'Botica imperial', d: 'Hierbas, cajones y jade', c: { fondo: '#8fd0b4', fondo2: '#1f6f62', barra: '#5a2352', barra2: '#b0578d', cara: '#e6eadf', papel: '#fffdf6', tinta: '#35173a', acento: '#b8327a', acido: '#f3c94b', suave: '#e4f2e8' }, p: 'hojas' },
    alerta: { n: 'Alerta sincronía', d: 'Cabina de mecha y neón', c: { fondo: '#6f4bc4', fondo2: '#2a1663', barra: '#2b1a5e', barra2: '#7a52d6', cara: '#d9d4ea', papel: '#fbfaff', tinta: '#1f1147', acento: '#e8501c', acido: '#a6f33c', suave: '#ebe5fb' }, p: 'hexagonos' },
    purpurina: { n: 'Gira de purpurina', d: 'Lentejuelas, lavanda y dorado', c: { fondo: '#e9c6f7', fondo2: '#b07de8', barra: '#8d3fb8', barra2: '#f08cc9', cara: '#f1e6f6', papel: '#fffafe', tinta: '#4a1a5e', acento: '#d63a8a', acido: '#ffdc5e', suave: '#fbe9fb' }, p: 'estrellas' },
    rabia: { n: 'Diario lila', d: 'Pop punk, corazones y tachones', c: { fondo: '#b9a2f2', fondo2: '#5a35a8', barra: '#231942', barra2: '#8d5cf0', cara: '#e4def4', papel: '#ffffff', tinta: '#231942', acento: '#dd2c4e', acido: '#f7a8d8', suave: '#efe8ff' }, p: 'corazones' },
    clinica: { n: 'Turno cute', d: 'Menta de quirófano y rosa', c: { fondo: '#b5f0e2', fondo2: '#4fbfb0', barra: '#0f7f7a', barra2: '#6fd9c6', cara: '#e3f2ef', papel: '#ffffff', tinta: '#0d3d45', acento: '#e84a84', acido: '#ffc7dc', suave: '#e6faf5' }, p: 'cruces' },
    vinilo: { n: 'Lado B', d: 'Surcos de vinilo a medianoche', c: { fondo: '#8c2f5b', fondo2: '#2d1030', barra: '#3a1238', barra2: '#d2477c', cara: '#ecdfe6', papel: '#fffaf7', tinta: '#34102e', acento: '#d32f68', acido: '#ffb84d', suave: '#fbe8ee' }, p: 'surcos' },
  };

  /* ---------- Ajustes ---------- */
  const BASE = {
    id: 'general', nombreApp: 'KiraKira 2002', nombre: '', saludo: 'Hola de nuevo', tema: 'cielo', colores: {}, fondo: '', portada: '', sonidos: false, muestras: true,
    clima: 'templado', paleta: '', colorimetria: null, muneca: { piel: 'media', pelo: 'negro', peinado: 'bob' }, modelo: 'muneca', modelos: [], modelosFuera: {}, peinadosMuneca: [], peinadosFuera: [], ultimoRespaldo: 0,
    bloques: [
      { id: 'b1', tipo: 'vinilo', ancho: 1, titulo: '', artista: '', enlace: '', foto: '' },
      { id: 'b2', tipo: 'semana', ancho: 1 },
      { id: 'b3', tipo: 'nota', ancho: 1, titulo: 'Verso del día', texto: '' },
      { id: 'b4', tipo: 'pendientes', ancho: 1, titulo: 'Por hacer', items: [{ t: 'Fotografiar mis cinco prendas favoritas', ok: false }, { t: 'Guardar mi primer outfit', ok: false }, { t: 'Hacer un respaldo', ok: false }] },
      { id: 'b5', tipo: 'olvidadas', ancho: 2 },
      { id: 'b6', tipo: 'foto', ancho: 1, titulo: 'Mi cuadro', foto: '' },
      { id: 'b7', tipo: 'numeros', ancho: 1 },
    ],
  };
  KK.ajustes = () => ({ ...BASE, ...(A.uno('ajustes', 'general') || {}) });
  // Cada ajuste recuerda cuándo cambió: así dos dispositivos no se pisan el tema con la nota
  KK.ajustar = (cambios) => { const a = KK.ajustes(), t = Date.now(); return A.guardar('ajustes', { ...a, ...cambios, tiempos: { ...a.tiempos, ...Object.fromEntries(Object.keys(cambios).map((k) => [k, t])) } }); };
  KK.combinarAjustes = (mio, suyo) => {
    const [base, otro] = (suyo.actualizado || 0) >= (mio.actualizado || 0) ? [suyo, mio] : [mio, suyo]; const r = { ...base, tiempos: { ...base.tiempos } };
    for (const [k, t] of Object.entries(otro.tiempos || {})) if (t > (base.tiempos?.[k] || 0)) { r[k] = otro[k]; r.tiempos[k] = t; }
    // Las fotos se suman una por una: agregar un peinado en el celular no borra el que agregaste en el computador
    const fuera = { ...(mio.modelosFuera || {}) }; for (const [k, t] of Object.entries(suyo.modelosFuera || {})) fuera[k] = Math.max(t, fuera[k] || 0);
    const marca = (l) => l.map((m) => m.id + ':' + (m.t || 0)).sort().join(), gana = r.modelos || [], todos = new Map();
    for (const m of [...gana, ...(mio.modelos || []), ...(suyo.modelos || [])]) if (!(fuera[m.id] > (m.t || 0)) && (!todos.has(m.id) || (m.t || 0) > (todos.get(m.id).t || 0))) todos.set(m.id, m);
    const junto = [...todos.values()]; if (marca(junto) !== marca(gana)) { r.modelos = junto; r.tiempos.modelos = Math.max(mio.tiempos?.modelos || 0, suyo.tiempos?.modelos || 0) + 1; }
    if (Object.keys(fuera).length) r.modelosFuera = fuera;
    return r;
  };

  /* ---------- Prendas ---------- */
  // Las muestras no se copian a tu memoria: solo se guarda lo que edites de ellas
  KK.prendas = ({ estado } = {}) => {
    const mias = A.todos('prendas'); const ids = new Set(A.crudo('prendas').map((p) => p.id));
    const m = KK.ajustes().muestras ? KK.muestras.prendas.filter((p) => !ids.has(p.id)) : [];
    return [...mias.filter((p) => !p.muestra || KK.ajustes().muestras).sort((a, b) => b.creado - a.creado), ...m].filter((p) => !estado || p.estado === estado);
  };
  // Una prenda vaciada de la papelera ya no tiene datos: se trata como si no existiera, para que sus outfits se sigan viendo
  KK.prenda = (id) => { const p = A.uno('prendas', id); return p && !p.vaciado ? p : KK.muestras.prendas.find((m) => m.id === id); };
  KK.mismasPrendas = (a, b) => { const k = (l) => [...new Set(l.map((x) => x.prenda))].sort().join(); return k(a) === k(b); };
  KK.guardarPrenda = (p) => {
    if (!KK.CATEGORIAS[p.categoria]) throw new Error('Elige una categoría.');
    if (!p.fotos?.frente) throw new Error('Falta la foto del frente.');
    return A.guardar('prendas', { colores: [], estilos: [], ocasiones: [], climas: [], estado: 'closet', ...p, nombre: (p.nombre || '').trim() || KK.CATEGORIAS[p.categoria].uno });
  };
  // Caja donde la prenda cae sobre la silueta la primera vez
  KK.cajaDe = (p) => {
    if (p.caja) return p.caja;
    if (p.categoria === 'medias') { // se apoyan en los pies y suben hasta donde diga su tipo
      const r = p.proporcion || 1.8, sube = SUBE[p.tipo] || 630, w = Math.min((838 - sube) / r, sube < 400 ? 150 : 116); return { x: 200 - w / 2, y: sube < 400 ? sube : 838 - w * r, w, r };
    }
    const [x, y, w] = (p.categoria === 'accesorios' && KK.ZONAS[p.zona]?.[1]) || KK.CATEGORIAS[p.categoria].caja;
    return { x, y, w, r: p.proporcion || 1.2 };
  };
  KK.pieza = (p) => { const c = KK.cajaDe(p); return { prenda: p.id, x: c.x, y: c.y, w: c.w, giro: 0, espejo: false, z: KK.CATEGORIAS[p.categoria].z }; };

  // Poner una prenda: reemplaza lo que ocupe su ranura (los accesorios se suman por zona)
  KK.ponerPieza = (piezas, p) => {
    const r = KK.CATEGORIAS[p.categoria].ranura;
    const queda = piezas.filter((x) => {
      const q = KK.prenda(x.prenda); if (!q) return false; const rq = KK.CATEGORIAS[q.categoria].ranura;
      if (r === 'acc') return !(rq === 'acc' && (q.zona || '') === (p.zona || '') && p.zona);
      if (r === 'vestido') return !['vestido', 'top', 'bajo'].includes(rq);
      if (r === 'top' || r === 'bajo') return rq !== r && rq !== 'vestido';
      return rq !== r;
    });
    return [...queda, KK.pieza(p)];
  };

  KK.outfits = () => A.todos('outfits').sort((a, b) => b.creado - a.creado);
  KK.usos = () => { const n = {}, ultimo = {}; A.todos('agenda').forEach((d) => { if (!d.usado) return; (d.piezas || []).forEach((x) => { n[x.prenda] = (n[x.prenda] || 0) + 1; if (!ultimo[x.prenda] || d.id > ultimo[x.prenda]) ultimo[x.prenda] = d.id; }); }); return { n, ultimo }; };
}
