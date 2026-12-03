import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import compression from 'compression';
import Stripe from 'stripe';
import { BRAND_NAME, isValidImei } from '../src/data';
import { CURRENCY, getPriceCents, isKnownSelection } from './prices';

const PORT = Number(process.env.PORT ?? 3001);
// URL pública del sitio, usada para volver desde Stripe (en desarrollo, la de Vite).
const PUBLIC_URL = (process.env.PUBLIC_URL ?? 'http://localhost:5173').replace(/\/$/, '');

const secretKey = process.env.STRIPE_SECRET_KEY;
if (!secretKey) {
  console.error('Falta STRIPE_SECRET_KEY. Copia .env.example a .env y añade tu clave de Stripe.');
  process.exit(1);
}
const stripe = new Stripe(secretKey);

const app = express();
app.disable('x-powered-by');
// Comprime (gzip/brotli) las respuestas de texto: HTML, JS, CSS, SVG y JSON.
app.use(compression());
// Cabeceras de seguridad básicas.
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});

/* ------------------------------------------------------------------ */
/* Webhook de Stripe: necesita el cuerpo SIN procesar para verificar  */
/* la firma, así que va antes de express.json().                       */
/* ------------------------------------------------------------------ */
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), (req: Request, res: Response) => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    res.status(500).send('STRIPE_WEBHOOK_SECRET no configurado');
    return;
  }
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'] ?? '', webhookSecret);
  } catch (err) {
    console.warn('Webhook con firma no válida:', (err as Error).message);
    res.status(400).send('Firma no válida');
    return;
  }

  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded': {
      const session = event.data.object;
      if (session.payment_status === 'paid') {
        // TODO: aquí se tramita el pedido: guardarlo en tu base de datos y
        // pedir el código de liberación a tu proveedor. Stripe puede reenviar
        // el mismo evento: usa session.id para no procesarlo dos veces.
        console.log(`Pedido pagado ${session.id}`, session.metadata);
      }
      break;
    }
    case 'checkout.session.async_payment_failed':
      console.log(`Pago fallido ${event.data.object.id}`);
      break;
    default:
      break;
  }
  res.json({ received: true });
});

app.use(express.json({ limit: '10kb' }));

/* ------------------------------------------------------------------ */
/* Idioma: la web envía Accept-Language: es | en.                      */
/* ------------------------------------------------------------------ */
type Lang = 'es' | 'en';
const langOf = (req: Request): Lang => (req.get('accept-language')?.toLowerCase().startsWith('en') ? 'en' : 'es');

const MSG = {
  es: {
    badSelection: 'Selección no válida',
    noPrice: 'Esta combinación todavía no tiene precio',
    badPhone: 'Selección de móvil no válida',
    badImei: 'IMEI no válido',
    badName: 'Nombre no válido',
    badEmail: 'Email no válido',
    stripeDown: 'No se pudo iniciar el pago. Inténtalo de nuevo.',
    badId: 'Identificador no válido',
    notFound: 'Pago no encontrado',
    product: (brand: string, model: string) => `Liberación ${brand} ${model}`,
    productDesc: (carrier: string, country: string, imei: string) => `Operador: ${carrier} (${country}) · IMEI ${imei}`,
  },
  en: {
    badSelection: 'Invalid selection',
    noPrice: 'This combination has no price yet',
    badPhone: 'Invalid phone selection',
    badImei: 'Invalid IMEI',
    badName: 'Invalid name',
    badEmail: 'Invalid email',
    stripeDown: 'We could not start the payment. Please try again.',
    badId: 'Invalid reference',
    notFound: 'Payment not found',
    product: (brand: string, model: string) => `${brand} ${model} unlock`,
    productDesc: (carrier: string, country: string, imei: string) => `Carrier: ${carrier} (${country}) · IMEI ${imei}`,
  },
} satisfies Record<Lang, unknown>;

// Nombres que se muestran en inglés en la página de Stripe (los valores se guardan en español).
const EN_LABELS: Record<string, string> = {
  Otra: 'Other',
  'Otro modelo': 'Other model',
  'Indica tu modelo': 'Model to be confirmed',
  Otro: 'Other',
  España: 'Spain',
  México: 'Mexico',
  'Estados Unidos': 'United States',
  'Reino Unido': 'United Kingdom',
};
const show = (value: string, lang: Lang) => (lang === 'en' ? (EN_LABELS[value] ?? value) : value);

/** Precio de una combinación marca/modelo/país/operador. */
app.get('/api/price', (req: Request, res: Response) => {
  const m = MSG[langOf(req)];
  const selection = {
    brand: String(req.query.brand ?? ''),
    model: String(req.query.model ?? ''),
    country: String(req.query.country ?? ''),
    carrier: String(req.query.carrier ?? ''),
  };
  if (!isKnownSelection(selection)) {
    res.status(400).json({ error: m.badSelection });
    return;
  }
  const amount = getPriceCents(selection);
  if (amount === null) {
    res.status(404).json({ error: m.noPrice });
    return;
  }
  res.json({ amount, currency: CURRENCY });
});

/** Crea la sesión de Stripe Checkout y devuelve la URL de pago. */
app.post('/api/checkout', async (req: Request, res: Response) => {
  const { selection: rawSelection, imei, name, email, lang: rawLang } = (req.body ?? {}) as {
    selection?: Record<string, unknown>;
    imei?: unknown;
    name?: unknown;
    email?: unknown;
    lang?: unknown;
  };
  const lang: Lang = rawLang === 'en' ? 'en' : 'es';
  const m = MSG[lang];

  if (!rawSelection || !isKnownSelection(rawSelection)) {
    res.status(400).json({ error: m.badPhone });
    return;
  }
  // Solo los cuatro campos conocidos, nada más de lo que envíe el navegador.
  const selection = {
    brand: rawSelection.brand,
    model: rawSelection.model,
    country: rawSelection.country,
    carrier: rawSelection.carrier,
  };
  if (typeof imei !== 'string' || !isValidImei(imei)) {
    res.status(400).json({ error: m.badImei });
    return;
  }
  if (typeof name !== 'string' || !name.trim() || name.length > 100) {
    res.status(400).json({ error: m.badName });
    return;
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    res.status(400).json({ error: m.badEmail });
    return;
  }
  const amount = getPriceCents(selection);
  if (amount === null) {
    res.status(409).json({ error: m.noPrice });
    return;
  }

  const query = new URLSearchParams({ ...selection });
  const base = lang === 'en' ? `${PUBLIC_URL}/en` : PUBLIC_URL;
  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: email,
      locale: lang,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: CURRENCY,
            unit_amount: amount,
            product_data: {
              name: m.product(show(selection.brand, lang), show(selection.model, lang)),
              description: m.productDesc(show(selection.carrier, lang), show(selection.country, lang), imei),
            },
          },
        },
      ],
      // Datos del pedido: llegan también al webhook.
      metadata: { ...selection, imei, name: name.trim(), lang },
      payment_intent_data: {
        description: `${BRAND_NAME}: liberación ${selection.brand} ${selection.model}`,
        metadata: { ...selection, imei },
      },
      success_url: `${base}/pedido/confirmado?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/pedido?${query.toString()}&cancelado=1`,
    });
    res.json({ url: session.url });
  } catch (err) {
    console.error('Error al crear la sesión de Stripe:', (err as Error).message);
    res.status(502).json({ error: m.stripeDown });
  }
});

/** Estado de un pago, para la página de confirmación. */
app.get('/api/checkout/:sessionId', async (req: Request, res: Response) => {
  const m = MSG[langOf(req)];
  const id = String(req.params.sessionId);
  if (!/^cs_[A-Za-z0-9_]+$/.test(id)) {
    res.status(400).json({ error: m.badId });
    return;
  }
  try {
    const s = await stripe.checkout.sessions.retrieve(id);
    res.json({
      status: s.status,
      paymentStatus: s.payment_status,
      amount: s.amount_total,
      currency: s.currency,
      email: s.customer_details?.email ?? s.customer_email,
      orderRef: s.id.slice(-10).toUpperCase(),
      brand: s.metadata?.brand,
      model: s.metadata?.model,
      carrier: s.metadata?.carrier,
      country: s.metadata?.country,
    });
  } catch {
    res.status(404).json({ error: m.notFound });
  }
});

/* SEO: robots.txt y sitemap.xml con la URL pública real. */
const SITE_PAGES = ['/', '/en'];
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /pedido\nDisallow: /en/pedido\n\nSitemap: ${PUBLIC_URL}/sitemap.xml\n`);
});
app.get('/sitemap.xml', (_req, res) => {
  const alt = `<xhtml:link rel="alternate" hreflang="es" href="${PUBLIC_URL}/"/><xhtml:link rel="alternate" hreflang="en" href="${PUBLIC_URL}/en"/>`;
  const urls = SITE_PAGES.map((p) => `<url><loc>${PUBLIC_URL}${p}</loc>${alt}</url>`).join('');
  res
    .type('application/xml')
    .send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`);
});

/* En producción el mismo servidor sirve la web compilada (dist/). */
if (process.env.NODE_ENV === 'production') {
  const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
  // Los archivos de /assets llevan un hash en el nombre: se pueden guardar en caché un año.
  app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y', index: false }));
  app.use(express.static(dist, { maxAge: '1h', index: false }));
  // El HTML no se guarda en caché, para que cada versión nueva se vea al momento.
  app.get(/^(?!\/api\/).*/, (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(dist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`API de ${BRAND_NAME} en http://localhost:${PORT}`);
});
