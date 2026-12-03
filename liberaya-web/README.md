# LiberaYa – web de liberación de móviles

Sitio en React + TypeScript + Ant Design (Vite). «LiberaYa» es un nombre provisional.

## Páginas
- `/` Portada: cabecera, calculadora de precio (marca → modelo → país → operador), franja de confianza,
  cómo funciona, marcas, operadores, opiniones, preguntas frecuentes, llamada final y pie.
- `/pedido` Pedido y pago: IMEI (validación de 15 dígitos + Luhn), datos de contacto, método de pago,
  resumen del pedido y confirmación.

## Uso
```bash
npm install
npm run dev      # desarrollo en http://localhost:5173
npm run build    # compilación en dist/
```

## Pendiente
- Rellenar los textos entre corchetes (`[PRECIO]`, `[PLAZO]`, …) en `src/data.ts`.
- Conectar pagos y pedidos reales (ver los `TODO` en `src/pages/Order.tsx` y `src/components/Layout.tsx`).
- Precios reales por marca/modelo/operador y traducción al inglés.
