const urlsPorDefecto = [
  'https://sitecdesarrollo.172.10.219.15.sslip.io/webhook/inventario/prendas',
  'https://sitecdesarrollo-n8n.9hwbyc.easypanel.host/webhook/inventario/prendas',
];

export default async function handler(req, res) {
  const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:5173',
    'https://empleados-urbapark.vercel.app',
    'https://beneficios-urbapark.vercel.app',
    ...[process.env.VERCEL_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]
      .filter(Boolean).map(host => `https://${host}`),
  ];

  let origin;
  try {
    origin = new URL(req.headers.origin || req.headers.referer).origin;
  } catch {
    return res.status(403).json({ message: 'Acceso denegado: Origen no autorizado.' });
  }
  if (!allowedOrigins.includes(origin)) {
    return res.status(403).json({ message: 'Acceso denegado: Origen no autorizado.' });
  }

  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, OPTIONS');
    return res.status(405).json({ message: 'Método no permitido.' });
  }

  const apiKey = process.env.N8N_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ message: 'La conexión con n8n no está configurada.' });
  }

  let urls = urlsPorDefecto;
  const webhookConfigurado = process.env.N8N_PRENDAS_URL?.trim();
  if (webhookConfigurado) {
    try {
      const webhook = new URL(webhookConfigurado);
      if (webhook.protocol !== 'https:' || webhook.username || webhook.password) {
        throw new Error('Se requiere HTTPS sin credenciales en la URL.');
      }
      urls = [...new Set([webhook.href, ...urlsPorDefecto])];
    } catch {
      return res.status(503).json({ message: 'La URL del webhook de prendas no es válida.' });
    }
  }

  for (const url of urls) {
    const host = new URL(url).hostname;
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'x-api-key': apiKey },
        redirect: 'error',
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) {
        console.warn('[prendas] n8n respondió con error', { host, status: response.status });
        continue;
      }
      const data = await response.json();
      const prendas = Array.isArray(data) ? data : data?.prendas ?? data?.data;
      if (Array.isArray(prendas)) return res.status(200).json(prendas);
      console.warn('[prendas] n8n respondió sin una lista de prendas', { host });
    } catch (error) {
      console.warn('[prendas] No se pudo leer el webhook de n8n', {
        host,
        codigo: error.cause?.code || error.name,
      });
    }
  }

  return res.status(502).json({ message: 'No se pudo consultar la lista de prendas de n8n.' });
}
