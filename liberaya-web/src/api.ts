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

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? 'Error de conexión');
  return body as T;
}

export const formatPrice = (p: Price) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: p.currency.toUpperCase() }).format(p.amount / 100);

export const fetchPrice = (s: PhoneSelection) => request<Price>(`/api/price?${new URLSearchParams({ ...s })}`);

export const createCheckout = (data: { selection: PhoneSelection; imei: string; name: string; email: string }) =>
  request<{ url: string }>('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

export const fetchCheckoutStatus = (sessionId: string) =>
  request<CheckoutStatus>(`/api/checkout/${encodeURIComponent(sessionId)}`);

/** Precio de la selección actual, recargado cada vez que cambia. */
export function usePrice(s: PhoneSelection) {
  const [state, setState] = useState<{ price: Price | null; loading: boolean; error: string | null }>({
    price: null,
    loading: true,
    error: null,
  });
  const key = `${s.brand}|${s.model}|${s.country}|${s.carrier}`;
  useEffect(() => {
    let alive = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    fetchPrice(s)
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
