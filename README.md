# MiPatinete.top

Guía especializada en español sobre patinetes eléctricos y movilidad urbana. Incluye una portada interactiva inspirada en **Ravel Scroll Film** adaptada a la movilidad eléctrica (escenario fijado por scroll a 60fps con curva monótona cúbica de Hermite, riel rotatorio con rueda eléctrica y trazo de ruta continuo carmesí SVG auto-dibujable), una **Calculadora Interactiva de Autonomía Real y Consumo Eléctrico** y **320 guías SEO verificadas** con monetización geolocalizada en Amazon España (`charlielingan-21`) y Amazon USA/Latinoamérica (`charlielingan-20`).

## Arquitectura Técnica y Contenido
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Lenis + Vercel ISR (`revalidate = 86400`, capa `server-only`).
- **Calculadora de Autonomía y Consumo Eléctrico (`/calculadora-autonomia/` y Home `#calculadora`):** 27 presets de modelos reales (Xiaomi 4/5, Segway-Ninebot MAX G2/F2/E2/ZT3, Cecotec Bongo, SmartGyro Speedway/Crossover, NIU KQi, Navee, KuKirin, Hiboy, Gotrax) más modo personalizado (`Wh` o `Voltios × Ah`), peso del usuario, velocidad, distancia, pendientes, presión/tipo de rueda, temperatura y coste eléctrico real en `€` / `USD`.
- **320 Artículos Únicos (0% Canibalización · 8 Clusters):**
  - **170 artículos transaccionales** (`16 top-ranking`, `84 single-product`, `34 product-type`, `14 brand`, `22 vs-comparison`) con mínimo estricto de `1,100` palabras, tablas técnicas reales, pros/contras y tarjetas Amazon (`rel="nofollow sponsored"`).
  - **150 artículos informativos** enfocados en tendencias de búsqueda en español (autonomía/Wh/kWh, normativa DGT 2026–2027, seguro obligatorio VMP, códigos de error Xiaomi/Ninebot/Cecotec/SmartGyro/NIU, presión PSI/Bar, neumáticos, frenos, baterías y seguridad urbana) con mínimo estricto de `850` palabras y `0` imágenes.
- **Imágenes WebP (`< 100 KB`):** exactamente **20 fotografías realistas** (`840×560`, `gpt-image-2.5-flare`, `quality: "low"`, `output_format: "webp"`) asignadas exclusivamente a los 20 artículos transaccionales estrella de la Ola Inicial para la galería visual de la Home.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo `$0 USD`):** **64 artículos activos el Día 1 (20% = 8 por cluster)** + **256 artículos en bóveda (80%)** liberándose automáticamente en goteo diario (~2/día, 20% mensual) durante 120 días en orden Round-Robin.
- **Chat IA en Español (`gpt-4o-mini`):** conectado a Supabase (`mipatinete-chat`) y gestionable desde `charlielingan.com/admin`.
- **Google AdSense & Legal E-E-A-T:** Auto Ads limpio (`ca-pub-1070738569472471`), `public/ads.txt`, políticas legales completas, `/mapa-del-sitio/` y página de propietario `/carlos-eden-lingan-borja/`.

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16 (Turbopack)
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario de goteo de `data/seo-plan.json`
- `node scripts/validate-articles.mjs --require-all` — Validación SEO, extensión mínima, tablas, productos Amazon y 0 clichés en los 320 artículos
- `node scripts/audit-site.mjs` — Auditoría técnica completa (320 artículos, 20 WebP `< 100 KB`, Amazon, AdSense, Footer, `/carlos-eden-lingan-borja/` y `server-only`)
- `node scripts/manage_vault.mjs status` — Estado de artículos activos vs bóveda y calendario mensual
- `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente un lote de bóveda
- `node scripts/generate-image.mjs --all-required` — Pipeline de imágenes con tope estricto de 20

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru · `info@charlielingan.com`).
