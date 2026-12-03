import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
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

/** Precio de una combinación marca/modelo/país/operador. */
app.get('/api/price', (req: Request, res: Response) => {
  const selection = {
    brand: String(req.query.brand ?? ''),
    model: String(req.query.model ?? ''),
    country: String(req.query.country ?? ''),
    carrier: String(req.query.carrier ?? ''),
  };
  if (!isKnownSelection(selection)) {
    res.status(400).json({ error: 'Selección no válida' });
    return;
  }
  const amount = getPriceCents(selection);
  if (amount === null) {
    res.status(404).json({ error: 'Sin precio configurado para esta selección' });
    return;
  }
  res.json({ amount, currency: CURRENCY });
});

/** Crea la sesión de Stripe Checkout y devuelve la URL de pago. */
app.post('/api/checkout', async (req: Request, res: Response) => {
  const { selection: rawSelection, imei, name, email } = (req.body ?? {}) as {
    selection?: Record<string, unknown>;
    imei?: unknown;
    name?: unknown;
    email?: unknown;
  };

  if (!rawSelection || !isKnownSelection(rawSelection)) {
    res.status(400).json({ error: 'Selección de móvil no válida' });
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
    res.status(400).json({ error: 'IMEI no válido' });
    return;
  }
  if (typeof name !== 'string' || !name.trim() || name.length > 100) {
    res.status(400).json({ error: 'Nombre no válido' });
    return;
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    res.status(400).json({ error: 'Email no válido' });
    return;
  }
  const amount = getPriceCents(selection);
  if (amount === null) {
    res.status(409).json({ error: 'Esta combinación todavía no tiene precio' });
    return;
  }

  const query = new URLSearchParams({ ...selection });
  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: email,
      locale: 'es',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: CURRENCY,
            unit_amount: amount,
            product_data: {
              name: `Liberación ${selection.brand} ${selection.model}`,
              description: `Operador: ${selection.carrier} (${selection.country}) · IMEI ${imei}`,
            },
          },
        },
      ],
      // Datos del pedido: llegan también al webhook.
      metadata: { ...selection, imei, name: name.trim() },
      payment_intent_data: {
        description: `${BRAND_NAME}: liberación ${selection.brand} ${selection.model}`,
        metadata: { ...selection, imei },
      },
      success_url: `${PUBLIC_URL}/pedido/confirmado?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${PUBLIC_URL}/pedido?${query.toString()}&cancelado=1`,
    });
    res.json({ url: session.url });
  } catch (err) {
    console.error('Error al crear la sesión de Stripe:', (err as Error).message);
    res.status(502).json({ error: 'No se pudo iniciar el pago. Inténtalo de nuevo.' });
  }
});

/** Estado de un pago, para la página de confirmación. */
app.get('/api/checkout/:sessionId', async (req: Request, res: Response) => {
  const id = String(req.params.sessionId);
  if (!/^cs_[A-Za-z0-9_]+$/.test(id)) {
    res.status(400).json({ error: 'Identificador no válido' });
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
    res.status(404).json({ error: 'Pago no encontrado' });
  }
});

/* En producción el mismo servidor sirve la web compilada (dist/). */
if (process.env.NODE_ENV === 'production') {
  const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
  app.use(express.static(dist));
  app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(PORT, () => {
  console.log(`API de ${BRAND_NAME} en http://localhost:${PORT}`);
});
