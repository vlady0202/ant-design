import { CARRIERS_BY_COUNTRY, MODELS_BY_BRAND, type PhoneSelection } from '../src/data';

/**
 * Precios en CÉNTIMOS. El precio se decide SIEMPRE aquí, en el servidor:
 * nunca se acepta un importe enviado por el navegador.
 *
 * Orden de prioridad: modelo > marca > DEFAULT_PRICE_CENTS (variable de entorno).
 * TODO: rellena estas tablas con tus precios reales.
 */
const PRICE_BY_MODEL: Record<string, number> = {
  // 'Apple|iPhone 15': 2900,
};

const PRICE_BY_BRAND: Record<string, number> = {
  // Apple: 2500,
  // Samsung: 1900,
};

export const CURRENCY = (process.env.STRIPE_CURRENCY ?? 'eur').toLowerCase();

/** Comprueba que la combinación marca/modelo/país/operador existe en el catálogo. */
export function isKnownSelection(s: Partial<PhoneSelection>): s is PhoneSelection {
  return (
    typeof s.brand === 'string' &&
    typeof s.model === 'string' &&
    typeof s.country === 'string' &&
    typeof s.carrier === 'string' &&
    (MODELS_BY_BRAND[s.brand]?.includes(s.model) ?? false) &&
    (CARRIERS_BY_COUNTRY[s.country]?.includes(s.carrier) ?? false)
  );
}

/** Devuelve el precio en céntimos, o null si no hay precio configurado. */
export function getPriceCents(s: PhoneSelection): number | null {
  const byModel = PRICE_BY_MODEL[`${s.brand}|${s.model}`];
  if (byModel) return byModel;
  const byBrand = PRICE_BY_BRAND[s.brand];
  if (byBrand) return byBrand;
  const fallback = Number(process.env.DEFAULT_PRICE_CENTS);
  return Number.isInteger(fallback) && fallback > 0 ? fallback : null;
}
