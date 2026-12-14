# App de viajes Huatulco

Una app tipo Uber para Huatulco, Oaxaca: el pasajero pide el viaje con precio cerrado por zona, el chofer lo acepta y lo cobra (en efectivo o con tarjeta) y la central lo sigue todo desde un panel.

## Qué hay aquí

| Carpeta | Qué es |
|---|---|
| `demo/` | Demo clickeable en un solo HTML: app del pasajero, app del chofer y panel, con mapa real (MapLibre + OSRM). Incluye el flujo completo de pedir, aceptar, viajar, cobrar, calificar y recibo, además de viajes programados, recogida por número de vuelo, botón SOS, compartir el viaje en vivo, historial y factura CFDI |
| `demo/rutas.js` | Rutas de respaldo por si OSRM no contesta |
| `demo/middleware.js` | Candado con clave para la versión publicada en Vercel |
| `deck/` | Presentación de 16 láminas en HTML |
| `capturas/` | Pantallas de cada paso y las pruebas automáticas con Playwright (`test-pago.mjs`, `test-taxsi.mjs`, `test-login.sh`) |
| `fotos/` | Fotos aéreas de Huatulco usadas en la presentación |
| `PROPUESTA.md` | Producto, cobro, fases y costos |
| `INVESTIGACION.md` | Mercado, tarifas de taxi y marco legal en Oaxaca, todo con fuente y fecha |

## Cómo verla

Abre `demo/index.html` en Chrome. Para servirla en local:

```bash
npx serve demo
```

Con `?argos=1` en localhost se ve la variante B (equipo OBD + GPS en el coche).

Versión publicada: https://ride-huatulco-demo.vercel.app

Es una simulación en un solo navegador: el pasajero, el chofer y el panel viven en la misma página, y dos celulares todavía no se conectan entre sí. Los cobros con tarjeta son de prueba (4242 4242 4242 4242 aprueba) y las tarifas son de ejemplo.

## Plataforma propuesta para producción

PWA para el pasajero, Expo (React Native) para el chofer, Supabase (Postgres + PostGIS + Realtime), MapLibre con OpenStreetMap y OSRM, y Stripe para el cobro con tarjeta. El detalle está en `PROPUESTA.md`.
