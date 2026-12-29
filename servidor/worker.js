/* =====================================================================
   SERVIDOR DEL SIMULADOR (Cloudflare Workers, plan gratuito)
   Recibe tu foto y las prendas, pide la imagen al modelo y la devuelve.
   No guarda nada: la foto terminada vive en tu app.

   Necesita dos cosas en Settings:
   - Binding de Workers AI con el nombre  AI
   - Secret con el nombre  CLAVE  (la misma clave que pones en la app)
   ===================================================================== */
const MODELOS = {
  rapida: '@cf/black-forest-labs/flux-2-klein-4b',
  detallada: '@cf/black-forest-labs/flux-2-klein-9b',
};
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Authorization, X-Calidad',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};
const responder = (datos, status = 200) => Response.json(datos, { status, headers: CORS });

export default {
  async fetch(pedido, env) {
    if (pedido.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (!env.CLAVE || env.CLAVE.length < 12) return responder({ error: 'sin-clave' }, 500);
    if (pedido.headers.get('Authorization') !== 'Bearer ' + env.CLAVE) return responder({ error: 'clave' }, 401);
    if (!env.AI) return responder({ error: 'sin-ai' }, 500);
    if (pedido.method === 'GET') return responder({ ok: true });
    if (pedido.method !== 'POST') return responder({ error: 'metodo' }, 405);
    if (Number(pedido.headers.get('Content-Length') || 0) > 4_000_000) return responder({ error: 'tamano' }, 413);

    try {
      const entra = await pedido.formData();
      const sale = new FormData();
      sale.append('prompt', String(entra.get('prompt') || '').slice(0, 3000));
      sale.append('width', '704');
      sale.append('height', '1024');
      for (let i = 0; i < 4; i++) {
        const foto = entra.get('input_image_' + i);
        if (foto && typeof foto !== 'string') sale.append('input_image_' + i, foto, i + '.jpg');
      }
      const paquete = new Response(sale);
      const modelo = MODELOS[pedido.headers.get('X-Calidad')] || MODELOS.rapida;
      const r = await env.AI.run(modelo, { multipart: { body: paquete.body, contentType: paquete.headers.get('content-type') } });
      if (!r?.image) return responder({ error: 'vacio' }, 502);
      return responder({ image: r.image });
    } catch (e) {
      const m = String(e?.message || e);
      if (/neuron|allocation|4006|quota/i.test(m)) return responder({ error: 'cupo' }, 429);
      if (/3030|flagged|nsfw|safety/i.test(m)) return responder({ error: 'filtro' }, 422);
      return responder({ error: 'modelo', detalle: m.slice(0, 300) }, 502);
    }
  },
};
