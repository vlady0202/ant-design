// Contenido del sitio. Los valores entre corchetes son datos de negocio pendientes de rellenar.

export const BRAND_NAME = 'LiberaYa';

export const PLACEHOLDER = {
  price: '[PRECIO]',
  delivery: '[PLAZO]',
  refund: '[CONDICIONES]',
  supportHours: '[HORARIO]',
  company: '[RAZÓN SOCIAL]',
  address: '[DIRECCIÓN / DATOS DE LA EMPRESA]',
  paymentProvider: '[PROVEEDOR DE PAGOS]',
  brandCount: '[NÚMERO]',
  carrierCount: '[NÚMERO]',
  rating: '[VALORACIÓN MEDIA]',
  reviewCount: '[Nº]',
};

export const MODELS_BY_BRAND: Record<string, string[]> = {
  Apple: ['iPhone 15', 'iPhone 14', 'iPhone 13', 'iPhone 12', 'Otro modelo'],
  Samsung: ['Galaxy S24', 'Galaxy S23', 'Galaxy A54', 'Galaxy A34', 'Otro modelo'],
  Xiaomi: ['Redmi Note 13', 'Xiaomi 14', 'Redmi 13C', 'Otro modelo'],
  Motorola: ['Moto G84', 'Moto G54', 'Edge 40', 'Otro modelo'],
  Otra: ['Indica tu modelo'],
};

export const CARRIERS_BY_COUNTRY: Record<string, string[]> = {
  España: ['Movistar', 'Vodafone', 'Orange', 'Yoigo', 'Otro'],
  México: ['Telcel', 'AT&T México', 'Movistar', 'Otro'],
  'Estados Unidos': ['AT&T', 'T-Mobile', 'Verizon', 'Otro'],
  'Reino Unido': ['EE', 'O2', 'Vodafone UK', 'Three', 'Otro'],
};

export const BRAND_CARDS = ['Apple', 'Samsung', 'Xiaomi', 'Motorola', 'Huawei', 'Google Pixel', 'Oppo', 'Nokia'];

export const POPULAR_CARRIERS = [
  { country: 'España', items: ['Movistar', 'Vodafone', 'Orange', 'Yoigo'] },
  { country: 'México', items: ['Telcel', 'AT&T México', 'Movistar'] },
  { country: 'Estados Unidos', items: ['AT&T', 'T-Mobile', 'Verizon'] },
];

export const REVIEWS = [
  { name: '[NOMBRE]', country: '[PAÍS]', text: '[TEXTO DE LA OPINIÓN]', rating: 5 },
  { name: '[NOMBRE]', country: '[PAÍS]', text: '[TEXTO DE LA OPINIÓN]', rating: 5 },
  { name: '[NOMBRE]', country: '[PAÍS]', text: '[TEXTO DE LA OPINIÓN]', rating: 5 },
];

export const FAQS = [
  {
    q: '¿Qué significa liberar un móvil?',
    a: 'Quitar el bloqueo de operador para poder usar el teléfono con una SIM de cualquier compañía.',
  },
  { q: '¿Cómo encuentro mi IMEI?', a: 'Marca *#06# en el teléfono o búscalo en Ajustes › Información del teléfono.' },
  { q: '¿Cuánto tarda?', a: '[PLAZO SEGÚN MARCA Y OPERADOR]' },
  { q: '¿Qué pasa si no funciona?', a: '[POLÍTICA DE DEVOLUCIÓN]' },
  { q: '¿Qué métodos de pago aceptáis?', a: '[MÉTODOS DE PAGO]' },
];

export const PAYMENT_METHODS = ['Tarjeta', 'PayPal', '[OTRO MÉTODO]'];

export interface PhoneSelection {
  brand: string;
  model: string;
  country: string;
  carrier: string;
}

export const DEFAULT_SELECTION: PhoneSelection = {
  brand: 'Apple',
  model: MODELS_BY_BRAND.Apple[0],
  country: 'España',
  carrier: CARRIERS_BY_COUNTRY['España'][0],
};

/** Valida un IMEI: 15 dígitos y dígito de control (algoritmo de Luhn). */
export function isValidImei(value: string): boolean {
  if (!/^\d{15}$/.test(value)) return false;
  let sum = 0;
  for (let i = 0; i < 15; i += 1) {
    let d = Number(value[i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}
