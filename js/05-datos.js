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
    zapatos: { n: 'Zapatos', uno: 'Zapatos', ranura: 'zapatos', z: 15, caja: [144, 780, 112] },
    bolsos: { n: 'Bolsos', uno: 'Bolso', ranura: 'bolso', z: 50, caja: [232, 300, 96] },
    accesorios: { n: 'Accesorios', uno: 'Accesorio', ranura: 'acc', z: 60, caja: [165, 180, 70] },
  };
  KK.ZONAS = { cabeza: ['Cabeza', [136, 36, 128]], ojos: ['Ojos', [152, 108, 96]], orejas: ['Orejas', [140, 120, 120]], cuello: ['Cuello', [166, 178, 68]], cintura: ['Cintura', [154, 338, 92]], manos: ['Manos', [84, 408, 44]] };
  KK.ESTILOS = { y2k: 'Y2K', cute: 'Cute', petite: 'Petite', grunge: 'Grunge', romantico: 'Romántico', elegante: 'Elegante', deportivo: 'Deportivo', basico: 'Básico' };
  KK.OCASIONES = { casual: 'Casual', estudio: 'Estudio o trabajo', salida: 'Salida', formal: 'Formal', deporte: 'Deporte' };
  KK.LARGOS = { corto: 'Corto', medio: 'A media pierna', largo: 'Largo' };
  KK.TELAS = { algodon: 'Algodón', lino: 'Lino', denim: 'Denim', punto: 'Lana o punto', cuero: 'Cuero', seda: 'Seda o satín', sintetico: 'Sintético' };
  KK.CON_LARGO = ['vestidos', 'faldas', 'pantalones', 'jeans', 'chaquetas'];
  KK.CLIMAS = { calido: 'Cálido', templado: 'Templado', frio: 'Frío', lluvia: 'Lluvia' };
  KK.CARAS = { frente: 'Frente' };

  // Guía de fotografía: qué mostrar según la prenda
  const plano = 'Extiéndela sobre una sábana o piso de un solo color que contraste. Foto desde arriba, sin sombra tuya.';
  KK.GUIA = {
    tops: { frente: 'Mangas abiertas hacia los lados, botones cerrados, cuello visible.', espalda: 'Dale la vuelta sin mover las mangas.', lado: 'Acércate al estampado, bordado o textura.' },
    vestidos: { frente: 'Tirantes estirados y falda abierta en su caída natural.', espalda: 'Muestra cierre, escote o lazo.', lado: 'Detalle de la tela o el ruedo.' },
    pantalones: { frente: 'Cierre arriba, piernas separadas un par de dedos.', espalda: 'Que se vean los bolsillos traseros.', lado: 'Costura lateral o bolsillo cargo.' },
    jeans: { frente: 'Botón cerrado y piernas rectas, sin dobleces.', espalda: 'Que se vean los bolsillos traseros.', lado: 'Desgastado, bordado o bota.' },
    faldas: { frente: 'Pretina recta arriba y vuelo abierto.', espalda: 'Muestra cierre o bolsillos.', lado: 'Detalle de tablas o tela.' },
    chaquetas: { frente: 'Mangas a los lados. Abierta si la usas abierta.', espalda: 'Espalda completa, capucha hacia arriba.', lado: 'Parche, cierre o forro.' },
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
    clima: 'templado', paleta: '', muneca: { piel: 'media', pelo: 'negro', peinado: 'bob' }, modelo: 'muneca', modelos: [], ultimoRespaldo: 0,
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
  KK.ajustar = (cambios) => A.guardar('ajustes', { ...KK.ajustes(), ...cambios });

  /* ---------- Prendas ---------- */
  // Las muestras no se copian a tu memoria: solo se guarda lo que edites de ellas
  KK.prendas = ({ estado } = {}) => {
    const mias = A.todos('prendas'); const ids = new Set(A.crudo('prendas').map((p) => p.id));
    const m = KK.ajustes().muestras ? KK.muestras.prendas.filter((p) => !ids.has(p.id)) : [];
    return [...mias.filter((p) => !p.muestra || KK.ajustes().muestras).sort((a, b) => b.creado - a.creado), ...m].filter((p) => !estado || p.estado === estado);
  };
  KK.prenda = (id) => A.uno('prendas', id) || KK.muestras.prendas.find((p) => p.id === id);
  KK.guardarPrenda = (p) => {
    if (!KK.CATEGORIAS[p.categoria]) throw new Error('Elige una categoría.');
    if (!p.fotos?.frente) throw new Error('Falta la foto del frente.');
    return A.guardar('prendas', { colores: [], estilos: [], ocasiones: [], climas: [], estado: 'closet', ...p, nombre: (p.nombre || '').trim() || KK.CATEGORIAS[p.categoria].uno });
  };
  // Caja donde la prenda cae sobre la silueta la primera vez
  KK.cajaDe = (p) => {
    if (p.caja) return p.caja;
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
