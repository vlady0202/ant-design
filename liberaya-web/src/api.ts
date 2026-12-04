import { useEffect, useState } from 'react';
import { CARRIERS_BY_COUNTRY, DEFAULT_SELECTION, MODELS_BY_BRAND, type PhoneSelection } from './data';

export interface Price {
  amount: number; // céntimos
  currency: string;
}

export interface CheckoutStatus {
  status: 'open' | 'complete' | 'expired' | null;
  paymentStatus: 'paid' | 'unpaid' | 'no_payment_required';
  amount: number | null;
  currency: string | null;
  email: string | null;
  orderRef: string;
  brand?: string;
  model?: string;
  carrier?: string;
  country?: string;
}

type Lang = 'es' | 'en';

/** Versión de demostración (sin servidor): precio de ejemplo y pago simulado. */
export const IS_DEMO = import.meta.env.VITE_DEMO === '1';
const DEMO_PRICE: Price = { amount: 2500, currency: 'eur' };
let demoOrder: { selection: PhoneSelection; email: string } | null = null;

/** Llama a la API. El servidor responde los errores en el idioma indicado. */
async function request<T>(url: string, lang: Lang, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { ...init?.headers, 'Accept-Language': lang } }).catch(() => null);
  const body = res ? await res.json().catch(() => ({})) : {};
  if (!res?.ok) throw new Error(body.error ?? (lang === 'en' ? 'Connection error' : 'Error de conexión'));
  return body as T;
}

export const formatPrice = (p: Price, locale = 'es-ES') =>
  new Intl.NumberFormat(locale, { style: 'currency', currency: p.currency.toUpperCase() }).format(p.amount / 100);

export const fetchPrice = (s: PhoneSelection, lang: Lang) =>
  IS_DEMO
    ? Promise.resolve(DEMO_PRICE)
    : request<Price>(`/api/price?${new URLSearchParams({ ...s })}`, lang);

export const createCheckout = (data: {
  selection: PhoneSelection;
  imei: string;
  name: string;
  email: string;
  lang: Lang;
}) => {
  if (IS_DEMO) {
    demoOrder = { selection: data.selection, email: data.email };
    return Promise.resolve({ url: 'demo' });
  }
  return request<{ url: string }>('/api/checkout', data.lang, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
};

export const fetchCheckoutStatus = (sessionId: string, lang: Lang) =>
  IS_DEMO
    ? Promise.resolve<CheckoutStatus>({
        status: 'complete',
        paymentStatus: 'paid',
        amount: DEMO_PRICE.amount,
        currency: DEMO_PRICE.currency,
        email: demoOrder?.email ?? null,
        orderRef: 'DEMO',
        ...(demoOrder?.selection ?? DEFAULT_SELECTION),
      })
    : request<CheckoutStatus>(`/api/checkout/${encodeURIComponent(sessionId)}`, lang);

/** Precio de la selección actual, recargado cada vez que cambia. */
export function usePrice(s: PhoneSelection, lang: Lang) {
  const [state, setState] = useState<{ price: Price | null; loading: boolean; error: string | null }>({
    price: null,
    loading: true,
    error: null,
  });
  const key = `${s.brand}|${s.model}|${s.country}|${s.carrier}|${lang}`;
  useEffect(() => {
    let alive = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    fetchPrice(s, lang)
      .then((price) => alive && setState({ price, loading: false, error: null }))
      .catch((e: Error) => alive && setState({ price: null, loading: false, error: e.message }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state;
}

/** Lee la selección de la URL (?brand=…&model=…), con valores por defecto si falta o no es válida. */
export function selectionFromParams(params: URLSearchParams): PhoneSelection {
  const brand = params.get('brand') ?? '';
  const country = params.get('country') ?? '';
  if (!MODELS_BY_BRAND[brand] || !CARRIERS_BY_COUNTRY[country]) return DEFAULT_SELECTION;
  const model = params.get('model') ?? '';
  const carrier = params.get('carrier') ?? '';
  return {
    brand,
    model: MODELS_BY_BRAND[brand].includes(model) ? model : MODELS_BY_BRAND[brand][0],
    country,
    carrier: CARRIERS_BY_COUNTRY[country].includes(carrier) ? carrier : CARRIERS_BY_COUNTRY[country][0],
  };
}
