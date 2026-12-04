import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Traducciones del sitio. El idioma sale de la URL: /en/... es inglés, el resto español.
 * Los valores de marca, modelo, país y operador se guardan en español (son los identificadores
 * que entiende el servidor); aquí solo se traduce cómo se muestran.
 */

export type Lang = 'es' | 'en';
export const LANGS: Lang[] = ['es', 'en'];

const es = {
  meta: {
    title: 'LiberaYa · Liberar móvil por IMEI',
    description: 'Libera tu móvil por IMEI y úsalo con cualquier operador.',
    numberLocale: 'es-ES',
  },
  ph: {
    price: '[PRECIO]',
    delivery: '[PLAZO]',
    refund: '[CONDICIONES]',
    supportHours: '[HORARIO]',
    company: '[RAZÓN SOCIAL]',
    address: '[DIRECCIÓN / DATOS DE LA EMPRESA]',
    count: '[NÚMERO]',
    rating: '[VALORACIÓN MEDIA]',
    reviewCount: '[Nº]',
    name: '[NOMBRE]',
    country: '[PAÍS]',
    reviewText: '[TEXTO DE LA OPINIÓN]',
    otherMethods: '[OTROS]',
  },
  labels: {
    Otra: 'Otra',
    'Otro modelo': 'Otro modelo',
    'Indica tu modelo': 'Indica tu modelo',
    Otro: 'Otro',
    España: 'España',
    México: 'México',
    'Estados Unidos': 'Estados Unidos',
    'Reino Unido': 'Reino Unido',
  } as Record<string, string>,
  header: {
    topbar: 'Pago seguro · Atención en español · Envío del código por email',
    questions: '¿Dudas?',
    writeUs: 'Escríbenos',
    nav: { unlock: 'Liberar móvil', brands: 'Marcas', how: 'Cómo funciona', reviews: 'Opiniones', help: 'Ayuda' },
    language: 'Cambiar idioma',
    myOrder: 'Mi pedido',
    navLabel: 'Principal',
  },
  lookup: {
    title: 'Consultar mi pedido',
    ok: 'Consultar',
    cancel: 'Cancelar',
    order: 'Nº de pedido',
    orderRequired: 'Introduce tu número de pedido',
    email: 'Email',
    emailInvalid: 'Introduce un email válido',
    pending: 'Consulta de pedidos pendiente de conectar con el sistema de pedidos.',
  },
  footer: {
    tagline: 'Liberación de móviles por IMEI.',
    services: 'Servicios',
    unlock: 'Liberar móvil',
    byBrand: 'Liberar por marca',
    checkImei: 'Comprobar IMEI',
    help: 'Ayuda',
    faq: 'Preguntas frecuentes',
    contact: 'Contacto',
    legal: 'Legal',
    legalNotice: 'Aviso legal',
    privacy: 'Privacidad y cookies',
    terms: 'Condiciones de venta',
  },
  calc: {
    title: 'Calcula el precio de tu liberación',
    brand: '1. Marca',
    model: '2. Modelo',
    country: '3. País del operador',
    carrier: '4. Operador de origen',
    delivery: 'Entrega',
    cta: 'Liberar mi móvil',
    unsure: '¿No sabes tu operador?',
    unsureLink: 'Te ayudamos a averiguarlo',
    askPrice: 'Consultar precio',
  },
  home: {
    badge: 'Liberación por IMEI · Sin abrir el móvil',
    title: 'Libera tu móvil y úsalo con cualquier operador',
    heroAlt: 'Manos insertando una tarjeta SIM en un smartphone',
    lead: 'Elige tu marca, modelo y operador de origen. Te enviamos el código o las instrucciones de liberación por email, paso a paso.',
    validFor: (b: string, c: string) => `Válido para ${b} marcas y ${c} operadores`,
    deliveryTime: 'Plazo de entrega',
    refund: 'Garantía de devolución',
    trustLabel: 'Por qué elegirnos',
    trust: [
      { title: 'Pago seguro', text: 'Tarjeta, PayPal, [OTROS]' },
      { title: 'Garantía de devolución', text: '[CONDICIONES]' },
      { title: 'Por IMEI, a distancia', text: 'No hace falta enviar el móvil' },
      { title: 'Soporte en español', text: 'Email y chat · [HORARIO]' },
    ],
    howTitle: 'Cómo funciona',
    steps: [
      { title: 'Elige tu móvil', text: 'Indica marca, modelo, país y operador al que está bloqueado.' },
      { title: 'Introduce el IMEI y paga', text: 'Marca *#06# en el teléfono para ver tu IMEI. Pago seguro en un solo paso.' },
      { title: 'Recibe el código', text: 'Te llega por email con las instrucciones. Sigue el estado en «Mi pedido».' },
    ],
    brandsTitle: 'Libera por marca',
    unlockBrand: (b: string) => `Liberar ${b}`,
    carriersTitle: 'Operadores más buscados',
    reviewsTitle: 'Lo que dicen nuestros clientes',
    reviewsSummary: (r: string, n: string) => `${r} / 5 · ${n} opiniones verificadas`,
    rating: (n: number) => `Valoración: ${n} de 5`,
    faqTitle: 'Preguntas frecuentes',
    faqs: [
      {
        q: '¿Qué significa liberar un móvil?',
        a: 'Quitar el bloqueo de operador para poder usar el teléfono con una SIM de cualquier compañía.',
      },
      { q: '¿Cómo encuentro mi IMEI?', a: 'Marca *#06# en el teléfono o búscalo en Ajustes › Información del teléfono.' },
      { q: '¿Cuánto tarda?', a: '[PLAZO SEGÚN MARCA Y OPERADOR]' },
      { q: '¿Qué pasa si no funciona?', a: '[POLÍTICA DE DEVOLUCIÓN]' },
      { q: '¿Qué métodos de pago aceptáis?', a: '[MÉTODOS DE PAGO]' },
    ],
    ctaTitle: '¿Listo para liberar tu móvil?',
    ctaText: 'Calcula el precio en menos de un minuto.',
    ctaButton: 'Empezar ahora',
  },
  steps: ['Tu móvil', 'IMEI y pago', 'Confirmación'],
  order: {
    cancelledTitle: 'Has cancelado el pago',
    cancelledText: 'No se ha hecho ningún cargo. Puedes revisar tus datos e intentarlo de nuevo.',
    phoneTitle: 'Datos de tu móvil',
    imei: 'IMEI (15 dígitos)',
    imeiHelp: 'para ver tu IMEI.',
    imeiDial: 'Marca',
    imeiDialSuffix: 'en el teléfono',
    imeiPlaceholder: 'Ej.: 35XXXXXXXXXXXXX',
    imeiRequired: 'Introduce el IMEI de tu móvil',
    imeiInvalid: 'El IMEI no es válido: revisa que tenga 15 dígitos correctos',
    contactTitle: 'Dónde te enviamos el código',
    name: 'Nombre',
    nameRequired: 'Introduce tu nombre',
    email: 'Email',
    emailInvalid: 'Introduce un email válido',
    paymentTitle: 'Pago',
    paymentText:
      'Al continuar irás a la página de pago segura de Stripe, donde podrás pagar con tarjeta y con los demás métodos disponibles. No guardamos los datos de tu tarjeta.',
    accept: 'Acepto las',
    terms: 'condiciones de venta',
    and: 'y la',
    privacy: 'política de privacidad',
    termsRequired: 'Debes aceptar las condiciones para continuar',
    summary: 'Resumen',
    phone: 'Móvil',
    carrier: 'Operador',
    delivery: 'Entrega',
    total: 'Total',
    pay: 'Ir al pago seguro',
    back: 'Volver y cambiar el móvil',
    refund: 'Garantía de devolución',
  },
  confirm: {
    missingId: 'Falta el identificador del pago',
    errorTitle: 'No hemos podido comprobar tu pago',
    paidTitle: '¡Pago recibido!',
    paidText: (ref: string, email: string, delivery: string) =>
      `Pedido ${ref}. Te enviaremos el código y las instrucciones a ${email} en ${delivery}.`,
    yourEmail: 'tu email',
    pendingTitle: 'Estamos esperando la confirmación del pago',
    pendingText: 'Algunos métodos de pago tardan un poco en confirmarse. Te avisaremos por email en cuanto se complete.',
    phone: 'Móvil',
    carrier: 'Operador',
    amount: 'Importe',
    home: 'Volver al inicio',
  },
  errors: {
    network: 'Error de conexión',
  },
  demo: 'Versión de demostración: el precio es de ejemplo y el pago se simula (no se cobra nada).',
};

export type Dict = typeof es;

const en: Dict = {
  meta: {
    title: 'LiberaYa · Unlock your phone by IMEI',
    description: 'Unlock your phone by IMEI and use it with any carrier.',
    numberLocale: 'en-GB',
  },
  ph: {
    price: '[PRICE]',
    delivery: '[DELIVERY TIME]',
    refund: '[TERMS]',
    supportHours: '[HOURS]',
    company: '[COMPANY NAME]',
    address: '[ADDRESS / COMPANY DETAILS]',
    count: '[NUMBER]',
    rating: '[AVERAGE RATING]',
    reviewCount: '[NO.]',
    name: '[NAME]',
    country: '[COUNTRY]',
    reviewText: '[REVIEW TEXT]',
    otherMethods: '[OTHERS]',
  },
  labels: {
    Otra: 'Other',
    'Otro modelo': 'Other model',
    'Indica tu modelo': 'Enter your model',
    Otro: 'Other',
    España: 'Spain',
    México: 'Mexico',
    'Estados Unidos': 'United States',
    'Reino Unido': 'United Kingdom',
  },
  header: {
    topbar: 'Secure payment · Friendly support · Code sent by email',
    questions: 'Questions?',
    writeUs: 'Contact us',
    nav: { unlock: 'Unlock phone', brands: 'Brands', how: 'How it works', reviews: 'Reviews', help: 'Help' },
    language: 'Change language',
    myOrder: 'My order',
    navLabel: 'Main',
  },
  lookup: {
    title: 'Check my order',
    ok: 'Check',
    cancel: 'Cancel',
    order: 'Order number',
    orderRequired: 'Enter your order number',
    email: 'Email',
    emailInvalid: 'Enter a valid email',
    pending: 'Order lookup is not connected to the order system yet.',
  },
  footer: {
    tagline: 'Phone unlocking by IMEI.',
    services: 'Services',
    unlock: 'Unlock phone',
    byBrand: 'Unlock by brand',
    checkImei: 'Check IMEI',
    help: 'Help',
    faq: 'FAQ',
    contact: 'Contact',
    legal: 'Legal',
    legalNotice: 'Legal notice',
    privacy: 'Privacy and cookies',
    terms: 'Terms of sale',
  },
  calc: {
    title: 'Get your unlock price',
    brand: '1. Brand',
    model: '2. Model',
    country: '3. Carrier country',
    carrier: '4. Original carrier',
    delivery: 'Delivery',
    cta: 'Unlock my phone',
    unsure: "Don't know your carrier?",
    unsureLink: "We'll help you find out",
    askPrice: 'Ask for a price',
  },
  home: {
    badge: 'IMEI unlocking · No need to open your phone',
    title: 'Unlock your phone and use it with any carrier',
    heroAlt: 'Hands inserting a SIM card into a smartphone',
    lead: "Choose your brand, model and original carrier. We'll email you the unlock code or instructions, step by step.",
    validFor: (b: string, c: string) => `Works for ${b} brands and ${c} carriers`,
    deliveryTime: 'Delivery time',
    refund: 'Money-back guarantee',
    trustLabel: 'Why choose us',
    trust: [
      { title: 'Secure payment', text: 'Card, PayPal, [OTHERS]' },
      { title: 'Money-back guarantee', text: '[TERMS]' },
      { title: 'Remote, by IMEI', text: 'No need to send your phone' },
      { title: 'Customer support', text: 'Email and chat · [HOURS]' },
    ],
    howTitle: 'How it works',
    steps: [
      { title: 'Choose your phone', text: "Select the brand, model, country and carrier it's locked to." },
      { title: 'Enter your IMEI and pay', text: 'Dial *#06# on your phone to see its IMEI. Secure one-step payment.' },
      { title: 'Get your code', text: 'It arrives by email with instructions. Track it under "My order".' },
    ],
    brandsTitle: 'Unlock by brand',
    unlockBrand: (b: string) => `Unlock ${b}`,
    carriersTitle: 'Popular carriers',
    reviewsTitle: 'What our customers say',
    reviewsSummary: (r: string, n: string) => `${r} / 5 · ${n} verified reviews`,
    rating: (n: number) => `Rating: ${n} out of 5`,
    faqTitle: 'Frequently asked questions',
    faqs: [
      { q: 'What does unlocking a phone mean?', a: 'Removing the carrier lock so you can use the phone with a SIM from any provider.' },
      { q: 'How do I find my IMEI?', a: 'Dial *#06# on your phone or look in Settings › About phone.' },
      { q: 'How long does it take?', a: '[TIME BY BRAND AND CARRIER]' },
      { q: "What if it doesn't work?", a: '[REFUND POLICY]' },
      { q: 'Which payment methods do you accept?', a: '[PAYMENT METHODS]' },
    ],
    ctaTitle: 'Ready to unlock your phone?',
    ctaText: 'Get your price in under a minute.',
    ctaButton: 'Get started',
  },
  steps: ['Your phone', 'IMEI and payment', 'Confirmation'],
  order: {
    cancelledTitle: 'You cancelled the payment',
    cancelledText: 'You have not been charged. Check your details and try again.',
    phoneTitle: 'Your phone details',
    imei: 'IMEI (15 digits)',
    imeiHelp: 'to see your IMEI.',
    imeiDial: 'Dial',
    imeiDialSuffix: 'on your phone',
    imeiPlaceholder: 'E.g. 35XXXXXXXXXXXXX',
    imeiRequired: "Enter your phone's IMEI",
    imeiInvalid: 'This IMEI is not valid: check that all 15 digits are correct',
    contactTitle: 'Where we send your code',
    name: 'Name',
    nameRequired: 'Enter your name',
    email: 'Email',
    emailInvalid: 'Enter a valid email',
    paymentTitle: 'Payment',
    paymentText:
      "Next you'll go to Stripe's secure payment page, where you can pay by card or with the other available methods. We never store your card details.",
    accept: 'I accept the',
    terms: 'terms of sale',
    and: 'and the',
    privacy: 'privacy policy',
    termsRequired: 'You must accept the terms to continue',
    summary: 'Summary',
    phone: 'Phone',
    carrier: 'Carrier',
    delivery: 'Delivery',
    total: 'Total',
    pay: 'Go to secure payment',
    back: 'Go back and change phone',
    refund: 'Money-back guarantee',
  },
  confirm: {
    missingId: 'The payment reference is missing',
    errorTitle: "We couldn't check your payment",
    paidTitle: 'Payment received!',
    paidText: (ref: string, email: string, delivery: string) =>
      `Order ${ref}. We'll send the code and instructions to ${email} within ${delivery}.`,
    yourEmail: 'your email',
    pendingTitle: 'Waiting for payment confirmation',
    pendingText: "Some payment methods take a little while to confirm. We'll email you as soon as it's done.",
    phone: 'Phone',
    carrier: 'Carrier',
    amount: 'Amount',
    home: 'Back to home',
  },
  errors: {
    network: 'Connection error',
  },
  demo: 'Demo version: the price is an example and payment is simulated (nothing is charged).',
};

const DICTS: Record<Lang, Dict> = { es, en };

export const langFromPath = (pathname: string): Lang => (/^\/en(\/|$)/.test(pathname) ? 'en' : 'es');

/** Quita el prefijo de idioma: /en/pedido → /pedido */
export const stripLang = (pathname: string) => pathname.replace(/^\/en(?=\/|$)/, '') || '/';

/** Añade el prefijo del idioma a una ruta interna: ('/pedido', 'en') → '/en/pedido' */
export const withLang = (to: string, lang: Lang) => {
  if (lang === 'es') return to;
  if (to === '/' || to === '') return '/en';
  if (to.startsWith('/#') || to.startsWith('/?')) return `/en${to.slice(1)}`;
  return `/en${to}`;
};

/** Idioma actual, sus textos y un ayudante para construir enlaces en ese idioma. */
export function useI18n() {
  const { pathname } = useLocation();
  const lang = langFromPath(pathname);
  const t = DICTS[lang];
  return {
    lang,
    t,
    to: (path: string) => withLang(path, lang),
    label: (value: string) => t.labels[value] ?? value,
  };
}

/** Pone (o crea) una etiqueta <meta>/<link> del <head>. */
function setHead(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

/**
 * Mantiene el <head> en el idioma actual: <html lang>, título, descripción,
 * canonical, enlaces hreflang entre versiones y etiquetas Open Graph.
 */
export function useDocumentLang() {
  const { lang, t } = useI18n();
  const { pathname } = useLocation();
  useEffect(() => {
    const origin = window.location.origin;
    const base = stripLang(pathname);
    const url = (l: Lang) => origin + withLang(base, l);
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    setHead('meta[name="description"]', () => Object.assign(document.createElement('meta'), { name: 'description' }), 'content', t.meta.description);
    setHead('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), 'href', url(lang));
    for (const l of LANGS) {
      setHead(`link[rel="alternate"][hreflang="${l}"]`, () => {
        const el = document.createElement('link');
        el.rel = 'alternate';
        el.hreflang = l;
        return el;
      }, 'href', url(l));
    }
    setHead('link[rel="alternate"][hreflang="x-default"]', () => {
      const el = document.createElement('link');
      el.rel = 'alternate';
      el.hreflang = 'x-default';
      return el;
    }, 'href', url('es'));
    const og = (property: string, content: string) =>
      setHead(`meta[property="${property}"]`, () => {
        const el = document.createElement('meta');
        el.setAttribute('property', property);
        return el;
      }, 'content', content);
    og('og:title', t.meta.title);
    og('og:description', t.meta.description);
    og('og:url', url(lang));
    og('og:locale', lang === 'en' ? 'en_GB' : 'es_ES');
    og('og:image', `${origin}/og-image.png`);
  }, [lang, t, pathname]);
}
