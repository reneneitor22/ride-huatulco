# App de viajes tipo Uber para Huatulco — propuesta (borrador para Axel)

Preparado por René, 29-oct-2026. Dos variantes: **A** sólo con celulares, **B** con ARGOS (equipo OBD+GPS en el coche). Cifras con fuente en `INVESTIGACION.md`. Demo clickeable en `demo/index.html` (abrir en Chrome; `?argos=1` prende la variante B).

## 1. El mercado, en números
- Aeropuerto HUX: 801,803 pax en 2025; ene–sep 2026 +0.3%, internacional +11.6% (ASUR).
- 5,253 cuartos en 158 hoteles; 922,960 turistas en 2025; ocupación 72.5% en ene–mar 2026 (Sectur Oaxaca).
- Taxi de mostrador aeropuerto → hotel: $630. El mismo tramo en taxi de carretera: ~$300. Crucecita↔Santa Cruz: $45. Sin taxímetro, tarifas en pizarrón, se pide por WhatsApp o en el sitio.
- **No hay ninguna app para pedir taxi en Huatulco.** Uber/DiDi/inDrive no operan en la costa.

## 2. El problema de fondo no es técnico: es legal y gremial
- Semovi Oaxaca declara que Uber, DiDi e inDrive **no tienen autorización** en el estado. Operativos 27-oct-2026: 9 unidades aseguradas, multas de hasta 350 UMA (~$41 mil) a particulares y hasta 500 UMA (~$58 mil) a las apps.
- **Nueva Ley de Movilidad aprobada el 27-oct-2026**: las plataformas deberán registrarse ante Semovi con permiso anual y responsabilidad solidaria; hasta 6 años de cárcel por organizar transporte sin permiso. Requisitos y costos todavía no publicados (falta el decreto).
- Lo que sí ha funcionado en Oaxaca: **Uber Taxi en la capital (2021) y DiDi Taxi en Puerto Escondido (2021), ambos sólo con taxistas concesionados** y aval de Semovi. DiDi en Puerto Escondido hoy está muerto por conflicto con el sindicato.

**Recomendación:** plataforma abierta en la app, pero el **primer bloque de choferes son taxistas con concesión** (sitios de Crucecita/Santa Cruz/Tangolunda). Es el único modelo con antecedente legal en Oaxaca y neutraliza al rival más peligroso: el sitio de taxis. Los choferes particulares entran cuando Semovi abra el registro de la ley nueva.

## 3. Producto
| Pieza | Qué hace | Cómo se hace |
|---|---|---|
| App pasajero | Elige origen/destino por zona, ve **precio cerrado**, paga efectivo o tarjeta, sigue al chofer, califica | **PWA** (web instalable): link por WhatsApp y QR en hoteles/aeropuerto, sin pasar por tiendas |
| App chofer | En línea/fuera, recibe solicitud con lo que gana, navega, cierra el viaje, ve su liquidación | **Expo (React Native)**: iOS+Android con un código; necesita GPS en segundo plano, que una PWA en iPhone no da |
| Panel | Viajes, choferes, comisión, mapa en vivo, cobros, altas y bajas de choferes | Web |
| Tarifas | Matriz zona→zona (como el pizarrón del sitio, pero transparente) | Tabla editable en el panel. Se parte del tabulador real |
| Cobro | Efectivo al chofer o tarjeta en la app. Comisión de la plataforma (ej. 15%) sobre ambos; la del efectivo se descuenta del saldo del chofer | **Stripe** para tarjeta. Al chofer se le liquida semanal por SPEI a mano; Stripe Connect cuando haya volumen |
| Backend | Usuarios, viajes, ubicación en vivo, notificaciones | **Supabase** (Postgres + PostGIS + Realtime + Auth por teléfono) |
| Mapas | Mapa y rutas | **MapLibre + OpenStreetMap** y **OSRM** (gratis). Google Maps sólo si hace falta |
| Seguridad y servicio (30-oct, tomado de lo bueno de TaxSi) | **Programar viaje** con fecha/hora; **recogida en aeropuerto por número de vuelo**; **botón SOS** a la central con ubicación en vivo + llamada 911; **compartir viaje en vivo** (liga que ve chofer, placas y coche moviéndose); **historial + factura CFDI**; **soporte 24/7 por WhatsApp** | Todo ya está en la demo y funciona de verdad (la liga compartida sigue el coche desde otro tab). En producción: vuelo vía AeroDataBox (ya lo usamos en MaxiTravel), CFDI con PAC tipo Facturama (~$1/factura), SOS = alerta al panel + notificación al encargado de guardia |

Costos fijos del MVP: Supabase $0–25 USD/mes · Vercel $0 · Apple Developer $99 USD/año · Google Play $25 USD único · Stripe 3.6% + $3 MXN por cargo · SMS de alta ~$1 MXN. Un servidor OSRM propio, si se quiere independencia del público: ~$10 USD/mes.

## 4. Fases y tiempos (honestos)
1. **Semanas 1–2 · Papel y gente.** Hablar con 2 sitios de taxi y con Semovi (registro de la ley nueva). Sin esto no hay plataforma. Conseguir el tabulador real.
2. **Semanas 3–8 · MVP.** App pasajero (PWA) + app chofer (Expo, TestFlight/APK interno) + panel + Stripe en modo prueba. 10 choferes piloto, una zona (Crucecita–Santa Cruz–Chahué–Tangolunda).
3. **Semanas 9–12 · Piloto real.** Stripe en vivo, QR en 5 hoteles y en el aeropuerto, soporte por WhatsApp. Medir: viajes/día, % tarjeta, cancelaciones, tiempo de llegada.
4. **Después · Fase 2.** Tiendas (App Store/Play), Stripe Connect, más zonas (Conejos, Copalita, playas oeste), **ARGOS** para choferes verificados.

## 5. Variante B · ARGOS (equipo OBD+GPS en el coche)
Qué agrega sobre la A:
- **Seguridad del pasajero:** ubicación del coche aunque el chofer cierre la app o se quede sin batería.
- **Antifraude de comisiones:** km del odómetro del coche vs km registrados en la app → se ven los viajes cobrados fuera de la plataforma.
- **Estado del coche:** batería, temperatura, códigos de falla → sello «coche verificado» y menos varados con pasajero arriba.
- Costo: equipo Teltonika FMC003 ~$2,089 + SIM M2M ~$60/mes por coche. Propuesta: la plataforma lo pone en comodato a los choferes con mejor calificación, o lo cobra a $399/mes como distintivo «verificado».
- Cuándo: **no el día 1** (mata la adopción de choferes que ponen su propio coche). Con 20–30 choferes activos ya hay a quién ponérselo. ARGOS es proyecto propio de René; el piloto en las Toyotas de MaxiTravel va primero.

## 6. Lo que no sabemos y hay que preguntarle a Axel
1. ¿A quién le vendió y qué prometió exactamente (alcance, fecha, precio)?
2. ¿Nombre y marca? ¿Ya hay sociedad o se opera como persona física?
3. ¿Cuántos choferes iniciales y de dónde salen: sitio de taxis o particulares?
4. ¿Quién paga el desarrollo y la operación (soporte, liquidaciones, Semovi)?
5. ¿Hay fecha de arranque? Temporada alta empieza en noviembre.

## 7. Qué hay listo hoy
- `demo/index.html`: demo clickeable con mapa real de Huatulco, flujo completo pasajero → chofer → cobro (efectivo y tarjeta de prueba con validación real) → calificación, panel en vivo, y variante ARGOS con `?argos=1`.
- `capturas/`: pantallas de cada paso para el deck.
- `INVESTIGACION.md`: todas las cifras con fuente y fecha.
