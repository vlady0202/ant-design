# LiberaYa – web de liberación de móviles

Sitio en React + TypeScript + Ant Design (Vite), con pagos por **Stripe Checkout** a través de un
pequeño servidor Express. «LiberaYa» es un nombre provisional.

## Idiomas
- Español en `/` e inglés en `/en` (mismas páginas: `/en/pedido`, `/en/pedido/confirmado`).
- El selector de idioma de la cabecera cambia de versión sin salir de la página.
- Todos los textos están en `src/i18n.tsx`; para añadir un idioma, crea otro diccionario con la misma forma.
- El servidor responde los errores, la página de Stripe y las URLs de vuelta en el idioma del cliente.

## Páginas
- `/` Portada: calculadora de precio (marca → modelo → país → operador) con el precio real del servidor,
  franja de confianza, cómo funciona, marcas, operadores, opiniones, preguntas frecuentes y pie.
- `/pedido` IMEI (15 dígitos + dígito de control), nombre, email y aceptación de condiciones → página de pago de Stripe.
- `/pedido/confirmado` Comprueba el pago con Stripe y muestra la confirmación.

## Imágenes
- Foto principal de la portada (`src/assets/hero-photo-*.avif|webp`, generada con IA): AVIF/WebP en 560 y 840 px, entre 8 y 20 KB. Solo se descarga en pantallas grandes.
- Ilustraciones propias en SVG (`src/assets/`) para los tres pasos; `hero.svg` es la base de la imagen para redes (`public/og-image.png`).
- `public/favicon.svg`, `public/apple-touch-icon.png` y `public/og-image.png` (imagen al compartir en redes, 1200×630).
- Para añadir fotos, guárdalas en WebP o AVIF con `width`/`height` en la etiqueta `<img>` y `loading="lazy"` si están por debajo de la primera pantalla.

## Optimización
- Fuentes servidas desde la propia web (`@fontsource`), sin peticiones a Google Fonts.
- Las páginas de pedido y confirmación se cargan solo al visitarlas; React va en un archivo aparte para aprovechar la caché.
- El servidor comprime las respuestas (gzip/brotli), guarda `/assets` en caché un año y no guarda el HTML.
- SEO: `<html lang>`, título, descripción, canonical, hreflang ES/EN y Open Graph por idioma; `/robots.txt` y `/sitemap.xml` usan `PUBLIC_URL`.
- Accesibilidad: contraste suficiente en los textos grises y etiquetas enlazadas a los campos.

## Cómo funciona el pago
1. El navegador envía la selección, el IMEI, el nombre y el email a `POST /api/checkout`.
2. El servidor valida todo, **calcula el precio él mismo** (`server/prices.ts`) y crea una sesión de Stripe Checkout.
3. El cliente paga en la página de Stripe y vuelve a `/pedido/confirmado?session_id=…`
   (o a `/pedido?…&cancelado=1` si cancela).
4. Stripe avisa al servidor en `POST /api/stripe/webhook` (firma verificada). **Ahí es donde se tramita el pedido.**

## Puesta en marcha
```bash
npm install
cp .env.example .env        # y rellena STRIPE_SECRET_KEY, DEFAULT_PRICE_CENTS…
npm run dev                 # web en http://localhost:5173 + API en http://localhost:3001
```

Webhook en local, con la [CLI de Stripe](https://docs.stripe.com/stripe-cli):
```bash
stripe listen --forward-to localhost:3001/api/stripe/webhook
# copia el whsec_… que muestra a STRIPE_WEBHOOK_SECRET en .env y reinicia npm run dev
```

Tarjeta de prueba: `4242 4242 4242 4242`, cualquier fecha futura y cualquier CVC.

## Demo sin servidor
`npm run build:demo` genera `dist-demo/`: la misma web con rutas relativas, navegación en memoria,
precio de ejemplo y pago simulado (sin Stripe), con un aviso visible. Sirve para enseñarla en un
alojamiento estático. No usar para vender.

## Producción
```bash
npm run build
npm start                   # el servidor sirve la web (dist/) y la API en el mismo puerto
```
- Pon `PUBLIC_URL` con tu dominio y usa la clave `sk_live_…`.
- En el Dashboard de Stripe › Webhooks, crea un endpoint `https://TU-DOMINIO/api/stripe/webhook` con los eventos
  `checkout.session.completed`, `checkout.session.async_payment_succeeded` y `checkout.session.async_payment_failed`,
  y copia su secreto a `STRIPE_WEBHOOK_SECRET`.
- Los métodos de pago (tarjeta, PayPal, Bizum…) se activan en el Dashboard de Stripe › Métodos de pago; Checkout muestra los activos.

## Pendiente
- Precios reales en `server/prices.ts` (por modelo o marca; `DEFAULT_PRICE_CENTS` es el precio por defecto).
- Tramitar el pedido en el webhook (`server/index.ts`, `TODO`): guardarlo y pedir el código al proveedor.
- Consulta de «Mi pedido» (`src/components/Layout.tsx`, `TODO`).
- Textos entre corchetes (en los dos idiomas) en `src/i18n.tsx`.
