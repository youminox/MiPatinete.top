#!/usr/bin/env node
/**
 * Builds data/seo-plan.json (compact 1-line-per-object JSON) for MiPatinete.top
 * - 320 unique URLs (170 transactional + 150 informational)
 * - 0% cannibalization, real Amazon ES/US models, Google Trends Spanish topics
 * - Exactly 20 requiresImage=true transactional articles (all in Day-1 indexed)
 * - Day-1 Initial Active Wave: 64 articles (20% = 8 per each of the 8 clusters)
 * - Vault ISR Drip: 256 articles (80%) across 120 days (~64/month = 20%/month) in Round-Robin
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_PATH = path.join(ROOT, "data", "seo-plan.json");
const LAUNCH_DATE = "2026-12-28";

const CLUSTERS = [
  "patinetes-urbanos-diarios",
  "patinetes-potentes-suspension",
  "patinetes-infantiles-juveniles",
  "neumaticos-camaras-antipinchazos",
  "frenos-cargadores-repuestos",
  "cascos-protecciones-visibilidad",
  "candados-antirrobo-seguridad",
  "accesorios-transporte-normativa",
];

// 20 mandatory Day-1 image briefs keyed by exact slug
const IMAGE_BRIEFS = {
  "mejores-patinetes-electricos-calidad-precio":
    "Three sleek commuter electric scooters in matte charcoal, graphite, and silver parked neatly side by side along a sunlit European stone bike lane",
  "mejores-patinetes-electricos-homologados-dgt":
    "Modern certified urban electric scooter parked beside an architectural Spanish boulevard with crisp front LED beam and aluminum deck",
  "mejores-patinetes-electricos-ligeros-ciudad":
    "Lightweight foldable aluminum commuter electric scooter resting beside minimalist metro station glass stairs during morning light",
  "mejores-patinetes-electricos-doble-suspension":
    "Heavy-duty long-range electric scooter showcasing exposed hydraulic front and rear coil suspension over textured European cobblestones",
  "mejores-patinetes-electricos-subir-cuestas":
    "High-torque rear-wheel-drive electric scooter positioned on an inclined paved urban street with crisp mountain-city skyline bokeh",
  "mejores-patinetes-electricos-ninos-adolescentes":
    "Compact colorful youth electric scooter with matte safety helmet parked neatly on a clean sunlit neighborhood park cycle path",
  "mejores-neumaticos-ruedas-antipinchazos-patinete":
    "Clean editorial close-up of 10-inch tubeless grooved scooter tires and honeycomb solid wheel arranged neatly on a bright birch workshop bench",
  "mejores-infladores-compresores-portatiles-patinete":
    "Compact matte-black portable digital electric air compressor connected to a 10-inch scooter tire valve in a sunlit minimalist garage",
  "mejores-cargadores-repuestos-patinete-electrico":
    "Organized flat-lay of scooter power adapter, ventilated stainless brake rotors, ceramic brake pads, and hex tool set on an oak workbench",
  "mejores-cascos-patinete-electrico-homologados":
    "Modern matte-obsidian and slate urban commuter scooter helmets with subtle glowing red rear LED light resting on a travertine bench",
  "mejores-candados-antirrobo-patinete-electrico":
    "Hardened steel U-lock and articulated steel folding lock securing the lower neck frame of a matte electric scooter to a street steel rack",
  "mejores-accesorios-patinete-electrico":
    "Curated urban scooter commuter kit featuring hardshell EVA handlebar bag, aluminum phone mount, compact mirror, and LED front lamp on a clean desk",
  "segway-ninebot-max-g2":
    "Flagship dark-gray long-range electric scooter with dual hydraulic suspension, wide 10-inch self-sealing tubeless tires, and amber handlebar indicators on an urban avenue",
  "xiaomi-electric-scooter-4-pro-2nd-gen":
    "Minimalist matte-black urban commuter electric scooter with subtle crimson brake caliper accent parked along a modern sunlit waterfront promenade",
  "xiaomi-electric-scooter-5-pro":
    "Contemporary dual-suspension commuter electric scooter with wide grip deck and clean angled stem standing in front of warm sandstone architecture",
  "segway-ninebot-f2-pro":
    "Refined mid-range commuter electric scooter with front spring fork suspension, wide ergonomic handlebar, and dark graphite aluminum chassis on smooth asphalt",
  "smartgyro-speedway":
    "Robust dual-suspension urban-sport electric scooter with aggressive tread 10-inch tires, twin shock absorbers, and disc brakes on city paving stones",
  "niu-kqi3-pro":
    "Distinctive halo-headlight commuter electric scooter with wide ergonomic deck, dual mechanical disc brakes, and matte slate frame on a modern plaza",
  "xiaomi-electric-scooter-4-pro-vs-segway-ninebot-f2-pro":
    "Two modern matte commuter electric scooters positioned facing three-quarters side by side on a clean sunlit European cycle track for direct comparison",
  "segway-ninebot-max-g2-vs-xiaomi-electric-scooter-4-ultra":
    "Two flagship dual-suspension long-range electric scooters parked together on textured architectural pavement showcasing hydraulic forks and wide tires",
};

// 16 TOP-RANKING (2 per cluster)
const TOP_RANKINGS = [
  ["patinetes-urbanos-diarios", "mejores-patinetes-electricos-calidad-precio", "mejores patinetes electricos calidad precio", "Mejores Patinetes Eléctricos Calidad Precio en Amazon", ["Xiaomi Electric Scooter 4 Pro (2nd Gen)", "Segway Ninebot F2 Pro E", "NIU KQi2 Pro", "Cecotec Bongo Serie D30", "Navee V50"]],
  ["patinetes-urbanos-diarios", "mejores-patinetes-electricos-homologados-dgt", "mejores patinetes electricos homologados dgt", "Mejores Patinetes Eléctricos Homologados DGT Certificados", ["Xiaomi Electric Scooter 5 Pro", "Segway Ninebot MAX G2 E", "SmartGyro Speedway", "Cecotec Bongo Serie Y65", "NIU KQi3 Pro"]],
  ["patinetes-potentes-suspension", "mejores-patinetes-electricos-doble-suspension", "mejores patinetes electricos doble suspension", "Mejores Patinetes Eléctricos con Doble Suspensión", ["Segway Ninebot MAX G2 E", "Xiaomi Electric Scooter 4 Ultra", "SmartGyro Speedway", "Navee S65", "Cecotec Bongo Serie Y65"]],
  ["patinetes-potentes-suspension", "mejores-patinetes-electricos-subir-cuestas", "mejores patinetes electricos para subir cuestas", "Mejores Patinetes Eléctricos para Subir Cuestas y 100 kg", ["SmartGyro Crossover Dual Max", "Segway Ninebot ZT3 Pro E", "Xiaomi Electric Scooter 5 Max", "KuKirin G2 Max", "Cecotec Bongo GS65 2x2"]],
  ["patinetes-infantiles-juveniles", "mejores-patinetes-electricos-ninos-adolescentes", "mejores patinetes electricos para ninos y adolescentes", "Mejores Patinetes Eléctricos para Niños y Adolescentes", ["Segway Ninebot C2 Pro", "Segway Ninebot Zing E10", "Razor Power Core E90", "SmartGyro Z-One", "Gotrax GKS Pro"]],
  ["patinetes-infantiles-juveniles", "mejores-patinetes-electricos-ligeros-ciudad", "mejores patinetes electricos ligeros ciudad", "Mejores Patinetes Eléctricos Ligeros y Plegables (<16 kg)", ["NIU KQi Air", "Segway Ninebot E2 Plus E", "Xiaomi Electric Scooter 4 Lite (2nd Gen)", "Gotrax GXL V2", "Cecotec Bongo Serie A+"]],
  ["neumaticos-camaras-antipinchazos", "mejores-neumaticos-ruedas-antipinchazos-patinete", "mejores neumaticos antipinchazos patinete electrico", "Mejores Neumáticos y Ruedas Antipinchazos para Patinete", ["CST 8.5x2 V2 Reforzado", "CST Tubeless 10x2.50 con Gel", "Ulip Rueda Maciza Honeycomb 10", "Slime Sellador Antipinchazos", "Bangting Rueda Maciza 8.5"]],
  ["neumaticos-camaras-antipinchazos", "mejores-infladores-compresores-portatiles-patinete", "mejores compresores portatiles patinete electrico", "Mejores Infladores y Compresores Portátiles para Patinete", ["Xiaomi Portable Electric Air Compressor 2", "Bosch EasyPump", "Cycplus A2 Inflador Digital", "AstroAI Mini Compresor Portátil", "Baseus Super Mini Inflator"]],
  ["frenos-cargadores-repuestos", "mejores-cargadores-repuestos-patinete-electrico", "mejores cargadores y repuestos patinete electrico", "Mejores Cargadores 42V/54.6V y Repuestos para Patinete", ["Cargador 42V 2A RCA Xiaomi/Ninebot", "Cargador 54.6V 2A GX16 48V", "Kit Freno Hidráulico XTech HB-100", "Pastillas Cerámicas Nutt/Zoom", "Guardabarros Reforzado Monorim"]],
  ["frenos-cargadores-repuestos", "mejores-frenos-hidraulicos-pastillas-patinete", "mejores frenos y pastillas patinete electrico", "Mejores Frenos Hidráulicos y Pastillas para Patinete", ["Zoom XTech HB-100 Semihidráulico", "Nutt Freno Hidráulico Completo", "Pastillas Semimetálicas Shimano B05S", "Disco Ventilado 120mm/140mm", "Pinza Mecánica Doble Pistón"]],
  ["cascos-protecciones-visibilidad", "mejores-cascos-patinete-electrico-homologados", "mejores cascos patinete electrico homologados", "Mejores Cascos para Patinete Eléctrico Homologados EN 1078", ["Abus Hyban 2.0 LED", "Lumos Ultra Smart LED", "Closca Helmet Loop Plegable", "Xiaomi Commuter Helmet", "LIVALL BH51M Neo"]],
  ["cascos-protecciones-visibilidad", "mejores-luces-guantes-visibilidad-patinete", "mejores luces y guantes patinete electrico", "Mejores Luces LED, Guantes e Intermitentes para Patinete", ["Olight RN 400 Luz Delantera", "Rockbros Luz 1000 Lúmenes USB-C", "Guantes Invierno Rockbros Protecciones", "Chaleco Reflectante LED Remoto", "Luz Trasera Freno Inteligente Enfitnix"]],
  ["candados-antirrobo-seguridad", "mejores-candados-antirrobo-patinete-electrico", "mejores candados antirrobo patinete electrico", "Mejores Candados Antirrobo para Patinete Eléctrico", ["Kryptonite Evolution Mini-7", "Master Lock Street Cuff 8290", "Abus Bordo Granit XPlus 6500", "Rockbros U-Lock Acero Endurecido", "Abus Bordo 6000K"]],
  ["candados-antirrobo-seguridad", "mejores-alarmas-localizadores-gps-patinete", "mejores alarmas y localizadores gps patinete electrico", "Mejores Alarmas 113 dB y Localizadores GPS para Patinete", ["Wsdcam Alarma 113 dB Vibración", "Soporte Oculto AirTag Mástil", "Invoxia Tracker GPS Sin SIM", "Apple AirTag 4-Pack", "Knog Scout Alarma y Localizador"]],
  ["accesorios-transporte-normativa", "mejores-accesorios-patinete-electrico", "mejores accesorios patinete electrico", "Mejores Accesorios Imprescindibles para Patinete Eléctrico", ["Xiaomi Air Compressor 2", "Bolsa EVA Wild Man 3L", "Soporte Móvil Aluminio Grefay", "Candado Master Lock Street Cuff", "Espejo Retrovisor Hafny"]],
  ["accesorios-transporte-normativa", "mejores-bolsas-soportes-movil-patinete", "mejores bolsas y soportes movil patinete electrico", "Mejores Bolsas de Manillar EVA y Soportes de Móvil", ["Wild Man Bolsa Rígida EVA 3L", "Segway Ninebot Bolsa Frontal", "Grefay Soporte Aluminio Antivibración", "Lamicall Soporte Manillar", "Correa Transporte Hombro Rhinowalk"]],
];

// 84 SINGLE-PRODUCT (exact Amazon models)
const SINGLE_PRODUCTS = [
  // Urbanos diarios (22)
  ["patinetes-urbanos-diarios", "xiaomi-electric-scooter-4", "xiaomi electric scooter 4 opiniones", "Xiaomi Electric Scooter 4: Análisis, Autonomía y Opiniones", ["Xiaomi Electric Scooter 4", "Segway Ninebot F2 E", "NIU KQi2 Pro"]],
  ["patinetes-urbanos-diarios", "xiaomi-electric-scooter-4-lite-2nd-gen", "xiaomi electric scooter 4 lite 2nd gen", "Xiaomi Electric Scooter 4 Lite (2nd Gen): Análisis Completo", ["Xiaomi Electric Scooter 4 Lite (2nd Gen)", "Segway Ninebot E2 Plus E", "Cecotec Bongo Serie D20"]],
  ["patinetes-urbanos-diarios", "xiaomi-electric-scooter-4-pro-2nd-gen", "xiaomi electric scooter 4 pro 2nd gen", "Xiaomi Electric Scooter 4 Pro (2nd Gen): Análisis y Pruebas", ["Xiaomi Electric Scooter 4 Pro (2nd Gen)", "Segway Ninebot F2 Pro E", "NIU KQi3 Pro"]],
  ["patinetes-urbanos-diarios", "xiaomi-electric-scooter-4-go", "xiaomi electric scooter 4 go analisis", "Xiaomi Electric Scooter 4 Go: Opiniones y Para Quién Conviene", ["Xiaomi Electric Scooter 4 Go", "Segway Ninebot E2 E", "Gotrax GXL V2"]],
  ["patinetes-urbanos-diarios", "xiaomi-electric-scooter-5", "xiaomi electric scooter 5 analisis", "Xiaomi Electric Scooter 5: Especificaciones, DGT y Opiniones", ["Xiaomi Electric Scooter 5", "Xiaomi Electric Scooter 4 Pro (2nd Gen)", "Segway Ninebot F2 E"]],
  ["patinetes-urbanos-diarios", "xiaomi-electric-scooter-5-pro", "xiaomi electric scooter 5 pro analisis", "Xiaomi Electric Scooter 5 Pro: Análisis Real y Autonomía", ["Xiaomi Electric Scooter 5 Pro", "Segway Ninebot MAX G2 E", "NIU KQi 300P"]],
  ["patinetes-urbanos-diarios", "xiaomi-electric-scooter-3-lite", "xiaomi electric scooter 3 lite opiniones", "Xiaomi Electric Scooter 3 y 3 Lite: Guía de Compra y Repuestos", ["Xiaomi Electric Scooter 3 Lite", "Xiaomi Electric Scooter 4 Lite (2nd Gen)", "Segway Ninebot E2 Plus E"]],
  ["patinetes-urbanos-diarios", "segway-ninebot-f2-e", "segway ninebot f2 e analisis", "Segway Ninebot F2 E: Análisis, Autonomía Real y Pros/Contras", ["Segway Ninebot F2 E", "Xiaomi Electric Scooter 4", "NIU KQi2 Pro"]],
  ["patinetes-urbanos-diarios", "segway-ninebot-f2-plus-e", "segway ninebot f2 plus e analisis", "Segway Ninebot F2 Plus E: Análisis y Diferencias con el F2", ["Segway Ninebot F2 Plus E", "Segway Ninebot F2 Pro E", "Xiaomi Electric Scooter 4 Pro (2nd Gen)"]],
  ["patinetes-urbanos-diarios", "segway-ninebot-f2-pro", "segway ninebot f2 pro e analisis", "Segway Ninebot F2 Pro E: Análisis, Cuestas y Opiniones", ["Segway Ninebot F2 Pro E", "Xiaomi Electric Scooter 4 Pro (2nd Gen)", "NIU KQi3 Pro"]],
  ["patinetes-urbanos-diarios", "segway-ninebot-e2-plus", "segway ninebot e2 plus analisis", "Segway Ninebot E2 y E2 Plus E: Análisis para Ciudad", ["Segway Ninebot E2 Plus E", "Xiaomi Electric Scooter 4 Lite (2nd Gen)", "Cecotec Bongo Serie D20"]],
  ["patinetes-urbanos-diarios", "segway-ninebot-e2-pro", "segway ninebot e2 pro analisis", "Segway Ninebot E2 Pro E: Análisis, Tracción TCS y Opiniones", ["Segway Ninebot E2 Pro E", "Segway Ninebot F2 E", "Xiaomi Electric Scooter 4"]],
  ["patinetes-urbanos-diarios", "segway-ninebot-max-g30e-ii", "segway ninebot max g30e ii g30lp", "Segway Ninebot MAX G30E II y G30LP: ¿Sigue Valiendo la Pena?", ["Segway Ninebot MAX G30E II", "Segway Ninebot MAX G2 E", "NIU KQi3 Max"]],
  ["patinetes-urbanos-diarios", "cecotec-bongo-serie-a-connected", "cecotec bongo serie a connected", "Cecotec Bongo Serie A+ Connected: Análisis Batería Extraíble", ["Cecotec Bongo Serie A+ Connected", "Xiaomi Electric Scooter 4", "Segway Ninebot E2 Plus E"]],
  ["patinetes-urbanos-diarios", "cecotec-bongo-serie-d30", "cecotec bongo serie d30 d20 d40", "Cecotec Bongo Serie D20, D30 y D40 XL: Análisis Completo", ["Cecotec Bongo Serie D30", "Xiaomi Electric Scooter 4 Lite (2nd Gen)", "SmartGyro Ziro 2"]],
  ["patinetes-urbanos-diarios", "cecotec-bongo-serie-m40", "cecotec bongo serie m30 m40", "Cecotec Bongo Serie M30 y M40 Connected: Opiniones y DGT", ["Cecotec Bongo Serie M40 Connected", "Segway Ninebot F2 E", "Navee V40"]],
  ["patinetes-urbanos-diarios", "navee-v40-v40i-pro", "navee v40 v40i pro analisis", "Navee V40 y V40i Pro: Análisis, Plegado y Autonomía Real", ["Navee V40i Pro", "Xiaomi Electric Scooter 4", "Segway Ninebot F2 E"]],
  ["patinetes-urbanos-diarios", "navee-v50", "navee v50 v50i pro analisis", "Navee V50 y V50i Pro: Análisis Técnico y Opiniones", ["Navee V50i Pro", "Xiaomi Electric Scooter 4 Pro (2nd Gen)", "Segway Ninebot F2 Plus E"]],
  ["patinetes-urbanos-diarios", "niu-kqi2-pro", "niu kqi2 pro analisis opiniones", "NIU KQi2 Pro: Análisis Completo, Comodidad y Pros/Contras", ["NIU KQi2 Pro", "Xiaomi Electric Scooter 4", "Segway Ninebot F2 E"]],
  ["patinetes-urbanos-diarios", "niu-kqi3-pro", "niu kqi3 pro analisis opiniones", "NIU KQi3 Pro: Análisis Real, Frenada y Autonomía en Amazon", ["NIU KQi3 Pro", "Segway Ninebot F2 Pro E", "Xiaomi Electric Scooter 4 Pro (2nd Gen)"]],
  ["patinetes-urbanos-diarios", "niu-kqi-100p", "niu kqi 100p analisis", "NIU KQi 100P: Análisis del Urbano con Suspensión Delantera", ["NIU KQi 100P", "Segway Ninebot E2 Pro E", "Xiaomi Electric Scooter 4 Lite (2nd Gen)"]],
  ["patinetes-urbanos-diarios", "pure-advance-flex", "pure advance flex patinete analisis", "Pure Advance y Advance Flex: Análisis de Postura Frontal", ["Pure Advance", "Segway Ninebot F2 Pro E", "NIU KQi3 Pro"]],

  // Potentes y doble suspension (20)
  ["patinetes-potentes-suspension", "segway-ninebot-max-g2", "segway ninebot max g2 analisis", "Segway Ninebot MAX G2 E: Análisis Profundo y Autonomía Real", ["Segway Ninebot MAX G2 E", "Xiaomi Electric Scooter 4 Ultra", "SmartGyro Speedway"]],
  ["patinetes-potentes-suspension", "xiaomi-electric-scooter-4-ultra", "xiaomi electric scooter 4 ultra analisis", "Xiaomi Electric Scooter 4 Ultra: Análisis Doble Suspensión", ["Xiaomi Electric Scooter 4 Ultra", "Segway Ninebot MAX G2 E", "Navee S65"]],
  ["patinetes-potentes-suspension", "xiaomi-electric-scooter-5-max", "xiaomi electric scooter 5 max analisis", "Xiaomi Electric Scooter 5 Max: Análisis, Potencia y Confort", ["Xiaomi Electric Scooter 5 Max", "Segway Ninebot MAX G2 E", "Xiaomi Electric Scooter 5 Pro"]],
  ["patinetes-potentes-suspension", "segway-ninebot-zt3-pro", "segway ninebot zt3 pro analisis", "Segway Ninebot ZT3 Pro E: Análisis del Todoterreno DGT", ["Segway Ninebot ZT3 Pro E", "SmartGyro Crossover Dual Max", "KuKirin G2 Max"]],
  ["patinetes-potentes-suspension", "segway-ninebot-p65e-gt1e", "segway ninebot p65e gt1e", "Segway Ninebot P65E y GT1E: Análisis de Gama Alta", ["Segway Ninebot P65E", "Segway Ninebot MAX G2 E", "Dualtron Popular"]],
  ["patinetes-potentes-suspension", "smartgyro-speedway", "smartgyro speedway pro analisis", "SmartGyro Speedway V3.0 y Pro: Análisis, Suspensión y DGT", ["SmartGyro Speedway", "SmartGyro Rockway", "Segway Ninebot MAX G2 E"]],
  ["patinetes-potentes-suspension", "smartgyro-rockway", "smartgyro rockway pro analisis", "SmartGyro Rockway V3.0 y Pro: Opiniones y Rendimiento Real", ["SmartGyro Rockway", "SmartGyro Speedway", "Cecotec Bongo Serie Y65"]],
  ["patinetes-potentes-suspension", "smartgyro-k2", "smartgyro k2 pro titan analisis", "SmartGyro K2, K2 Pro y Titan: Análisis Urbano con Suspensión", ["SmartGyro K2 Pro", "Segway Ninebot F2 Pro E", "Cecotec Bongo Serie Y65"]],
  ["patinetes-potentes-suspension", "smartgyro-crossover-dual-max", "smartgyro crossover dual max dgt", "SmartGyro Crossover Dual Max Certificado DGT: Análisis 2x2", ["SmartGyro Crossover Dual Max", "Cecotec Bongo GS65 2x2", "Segway Ninebot ZT3 Pro E"]],
  ["patinetes-potentes-suspension", "smartgyro-ziro-2", "smartgyro ziro 2 analisis", "SmartGyro Ziro 2: Análisis Calidad Precio y Doble Suspensión", ["SmartGyro Ziro 2", "Cecotec Bongo Serie M40", "SmartGyro K2"]],
  ["patinetes-potentes-suspension", "smartgyro-raptor", "smartgyro raptor analisis", "SmartGyro Raptor: Análisis de Potencia y Cuestas Pronunciadas", ["SmartGyro Raptor", "SmartGyro Speedway", "KuKirin G2 Pro"]],
  ["patinetes-potentes-suspension", "cecotec-bongo-serie-y65", "cecotec bongo serie y65 analisis", "Cecotec Bongo Serie Y65: Análisis, Autonomía y Homologación", ["Cecotec Bongo Serie Y65", "SmartGyro Speedway", "Segway Ninebot MAX G2 E"]],
  ["patinetes-potentes-suspension", "cecotec-bongo-serie-s-max", "cecotec bongo serie s max infinity", "Cecotec Bongo Serie S+ Max Infinity: Análisis y Opiniones", ["Cecotec Bongo Serie S+ Max Infinity", "Cecotec Bongo Serie Y65", "SmartGyro K2"]],
  ["patinetes-potentes-suspension", "cecotec-bongo-serie-z-city", "cecotec bongo serie z city power", "Cecotec Bongo Serie Z City y Z Power Mountain: Análisis Real", ["Cecotec Bongo Serie Z Power", "SmartGyro Rockway", "Segway Ninebot ZT3 Pro E"]],
  ["patinetes-potentes-suspension", "cecotec-bongo-gs65-2x2", "cecotec bongo gs65 2x2 analisis", "Cecotec Bongo GS65 2x2 Doble Motor: Análisis y Subida Cuestas", ["Cecotec Bongo GS65 2x2", "SmartGyro Crossover Dual Max", "KuKirin G2 Master"]],
  ["patinetes-potentes-suspension", "navee-s65", "navee s65 s65c analisis", "Navee S65 y S65C: Análisis de Suspensión y Gran Autonomía", ["Navee S65", "Segway Ninebot MAX G2 E", "Xiaomi Electric Scooter 4 Ultra"]],
  ["patinetes-potentes-suspension", "navee-n65-st3-pro", "navee n65 gt3 st3 pro", "Navee N65i, GT3 y ST3 Pro: Análisis de la Gama Performance", ["Navee ST3 Pro", "Navee S65", "Xiaomi Electric Scooter 5 Max"]],
  ["patinetes-potentes-suspension", "niu-kqi3-max", "niu kqi3 max analisis", "NIU KQi3 Max: Análisis de Autonomía, Frenos y Cuestas", ["NIU KQi3 Max", "NIU KQi3 Pro", "Segway Ninebot MAX G2 E"]],
  ["patinetes-potentes-suspension", "niu-kqi-300p", "niu kqi 300p 300x analisis", "NIU KQi 300P y 300X: Análisis con Suspensión Hidráulica", ["NIU KQi 300P", "Segway Ninebot F2 Pro E", "Xiaomi Electric Scooter 5 Pro"]],
  ["patinetes-potentes-suspension", "kukirin-g2-pro", "kukirin g2 pro analisis", "KuKirin G2 Pro: Análisis de Potencia, Suspensión y Uso", ["KuKirin G2 Pro", "KuKirin G2 Max", "SmartGyro Speedway"]],

  // Infantiles, juveniles, ligeros y USA/Latam (12)
  ["patinetes-potentes-suspension", "kukirin-g2-max", "kukirin g2 max analisis", "KuKirin G2 Max: Análisis de Batería 960 Wh y Rendimiento", ["KuKirin G2 Max", "KuKirin G2 Master", "Dualtron Popular"]],
  ["patinetes-potentes-suspension", "kukirin-g2-master", "kukirin g2 master analisis", "KuKirin G2 Master Doble Motor: Análisis Técnico Completo", ["KuKirin G2 Master", "KuKirin G4", "SmartGyro Crossover Dual Max"]],
  ["patinetes-potentes-suspension", "kukirin-g4", "kukirin g4 analisis", "KuKirin G4 2000W: Análisis, Estabilidad y Uso Privado", ["KuKirin G4", "KuKirin G2 Master", "Dualtron Popular"]],
  ["patinetes-potentes-suspension", "dualtron-popular-aminia", "dualtron popular aminia analisis", "Dualtron Popular y Aminia: Análisis de Entrada a Minimotors", ["Dualtron Popular", "Segway Ninebot MAX G2 E", "KuKirin G2 Master"]],
  ["patinetes-infantiles-juveniles", "segway-ninebot-c2-pro", "segway ninebot c2 pro analisis", "Segway Ninebot C2 y C2 Pro: Análisis para Niños y Jóvenes", ["Segway Ninebot C2 Pro", "Segway Ninebot Zing E10", "Razor Power Core E90"]],
  ["patinetes-infantiles-juveniles", "segway-ninebot-zing-e8-e10", "segway ninebot zing e8 e10", "Segway Ninebot Zing E8 y E10: Análisis Infantil Seguro", ["Segway Ninebot Zing E10", "Segway Ninebot C2 Pro", "Razor E100"]],
  ["patinetes-infantiles-juveniles", "razor-power-core-e90-e100", "razor power core e90 e100", "Razor Power Core E90 y E100: Opiniones y Edad Recomendada", ["Razor Power Core E90", "Segway Ninebot C2 Pro", "Gotrax GKS Pro"]],
  ["patinetes-infantiles-juveniles", "niu-kqi-air", "niu kqi air fibra carbono", "NIU KQi Air de Fibra de Carbono (11.9 kg): Análisis Real", ["NIU KQi Air", "Segway Ninebot E2 Plus E", "Xiaomi Electric Scooter 4 Lite (2nd Gen)"]],
  ["patinetes-infantiles-juveniles", "hiboy-s2-pro", "hiboy s2 pro analisis opiniones", "Hiboy S2 y S2 Pro: Análisis del Superventas en Amazon USA/Latam", ["Hiboy S2 Pro", "Segway Ninebot MAX G30LP", "Gotrax G4"]],
  ["patinetes-infantiles-juveniles", "hiboy-s2-max", "hiboy s2 max analisis", "Hiboy S2 Max: Análisis de Autonomía 65 km y Ruedas 10\"", ["Hiboy S2 Max", "Segway Ninebot MAX G2 E", "NIU KQi3 Pro"]],
  ["patinetes-infantiles-juveniles", "gotrax-gxl-v2", "gotrax gxl v2 analisis", "Gotrax GXL V2: Análisis del Patinete Económico de Última Milla", ["Gotrax GXL V2", "Hiboy S2", "Segway Ninebot E2 Plus E"]],
  ["patinetes-infantiles-juveniles", "gotrax-g4", "gotrax g4 analisis", "Gotrax G4: Análisis con Ruedas 10\" y Candado Integrado", ["Gotrax G4", "Hiboy S2 Pro", "NIU KQi2 Pro"]],

  // Neumaticos y compresores (8)
  ["neumaticos-camaras-antipinchazos", "xiaomi-portable-electric-air-compressor-2", "xiaomi air compressor 2 analisis", "Xiaomi Portable Electric Air Compressor 2: Análisis y Uso VMP", ["Xiaomi Portable Electric Air Compressor 2", "Bosch EasyPump", "Cycplus A2"]],
  ["neumaticos-camaras-antipinchazos", "bosch-easypump-inflador-patinete", "bosch easypump patinete electrico", "Bosch EasyPump Inflador Portátil: Análisis para Patinetes", ["Bosch EasyPump", "Xiaomi Portable Electric Air Compressor 2", "AstroAI Mini Compresor"]],
  ["neumaticos-camaras-antipinchazos", "neumatico-cst-8-5x2-v2-reforzado", "neumatico cst 8.5x2 v2 xiaomi", "Neumático CST 8.5x2 V2 Reforzado para Xiaomi: Análisis", ["CST 8.5x2 V2 Reforzado", "Cámara CST Reforzada 8.5x2", "Ulip Maciza 8.5"]],
  ["neumaticos-camaras-antipinchazos", "neumatico-tubeless-cst-10x2-50-gel", "neumatico tubeless cst 60 70 6.5 gel", "Neumático Tubeless CST 60/70-6.5 con Gel (Ninebot Max): Análisis", ["CST Tubeless 60/70-6.5 con Gel", "Ulip Tubeless 10x2.50", "Válvula Tubeless PVR50"]],
  ["neumaticos-camaras-antipinchazos", "rueda-maciza-honeycomb-ulip", "rueda maciza honeycomb ulip", "Ruedas Macizas Honeycomb Ulip 8.5 y 10\": Análisis Antipinchazos", ["Ulip Rueda Maciza Honeycomb", "Bangting Rueda Maciza", "CST 8.5x2 V2"]],
  ["neumaticos-camaras-antipinchazos", "liquido-antipinchazos-slime-patinete", "liquido antipinchazos slime patinete", "Líquido Antipinchazos Slime para Patinete: Análisis y Dosis", ["Slime Sellador 237ml", "Slime Tubeless 473ml", "Joe's No Flats"]],
  ["neumaticos-camaras-antipinchazos", "cycplus-a2-inflador-portatil", "cycplus a2 inflador patinete", "Cycplus A2 Inflador Eléctrico Portátil: Análisis para VMP", ["Cycplus A2", "Xiaomi Portable Electric Air Compressor 2", "Bosch EasyPump"]],
  ["neumaticos-camaras-antipinchazos", "kit-conversion-ruedas-10-pulgadas-xiaomi", "kit ruedas 10 pulgadas xiaomi wanda", "Kit Conversión a Ruedas de 10\" Wanda para Xiaomi: Análisis", ["Kit Wanda 10x2 Xiaomi", "CST 10x2 Reforzado", "Soporte Elevador Guardabarros"]],

  // Frenos, cargadores y repuestos (6)
  ["frenos-cargadores-repuestos", "freno-hidraulico-xtech-hb-100-zoom", "freno xtech hb 100 xiaomi ninebot", "Freno Semihidráulico Zoom XTech HB-100 para Patinete: Análisis", ["Zoom XTech HB-100", "Adaptador Monorim XTech", "Disco 120mm Ventilado"]],
  ["frenos-cargadores-repuestos", "cargador-42v-2a-xiaomi-ninebot", "cargador 42v 2a xiaomi ninebot", "Cargador 42V 2A Compatible Xiaomi y Ninebot: Análisis Seguro", ["Cargador 42V 2A RCA 8mm", "Cargador Original Ninebot 42V", "Cable Carga Magnético Xiaomi 4"]],
  ["frenos-cargadores-repuestos", "suspension-delantera-monorim-v4", "suspension monorim v4 xiaomi ninebot", "Suspensión Delantera Monorim V4 para Xiaomi y Ninebot: Análisis", ["Monorim V4 Delantera", "Monorim MR1 Trasera", "Amortiguador EXA Form"]],
  ["frenos-cargadores-repuestos", "cargador-54-6v-patinete-48v", "cargador 54.6v 2a gx16 patinete 48v", "Cargador 54.6V 2A GX16 para SmartGyro, Cecotec y KuKirin", ["Cargador 54.6V 2A GX16 3 Pines", "Cargador Rápido 54.6V 3A", "Adaptador Protección Cortocircuito"]],
  ["frenos-cargadores-repuestos", "kit-rodamientos-skf-6001-patinete", "rodamientos skf 6001 2rsh patinete", "Rodamientos Sellados SKF 6001-2RSH para Patinete: Análisis", ["SKF 6001-2RSH", "SKF 6002-2RSH", "Extractor de Rodamientos"]],
  ["frenos-cargadores-repuestos", "pastillas-freno-ceramicas-nutt-zoom", "pastillas freno ceramicas patinete", "Pastillas de Freno Cerámicas vs Semimetálicas Zoom/Nutt", ["Pastillas Cerámicas Zoom/XTech", "Pastillas Semimetálicas Shimano B05S", "Disco Freno 140mm"]],

  // Cascos y luces (6)
  ["cascos-protecciones-visibilidad", "casco-abus-hyban-2-0-led", "casco abus hyban 2.0 led analisis", "Casco Abus Hyban 2.0 LED: Análisis para Patinete Eléctrico", ["Abus Hyban 2.0 LED", "Abus Pedelec 2.0", "Lumos Ultra"]],
  ["cascos-protecciones-visibilidad", "casco-lumos-ultra-intermitentes", "casco lumos ultra intermitentes", "Casco Lumos Ultra con Intermitentes LED: Análisis Completo", ["Lumos Ultra MIPS", "LIVALL BH51M Neo", "Abus Hyban 2.0 LED"]],
  ["cascos-protecciones-visibilidad", "casco-livall-bh51m-neo", "casco livall bh51m neo analisis", "Casco Inteligente LIVALL BH51M Neo (SOS e Intermitentes)", ["LIVALL BH51M Neo", "Lumos Ultra", "Xiaomi Smart4u"]],
  ["cascos-protecciones-visibilidad", "casco-closca-helmet-loop-plegable", "casco closca loop plegable", "Casco Plegable Closca Helmet Loop: Análisis para Mochila", ["Closca Helmet Loop", "Overade Plixi Fit", "Abus Hyban 2.0 LED"]],
  ["cascos-protecciones-visibilidad", "casco-xiaomi-commuter-smart4u", "casco xiaomi commuter smart4u", "Casco Urbano Xiaomi Commuter y Smart4u LED: Análisis", ["Xiaomi Commuter Helmet", "Smart4u SH50 LED", "Segway Ninebot Helmet"]],
  ["cascos-protecciones-visibilidad", "luz-delantera-olight-rn-400-rockbros", "luz delantera olight rn 400 rockbros", "Luces Delanteras Olight RN 400 y Rockbros 1000 lm: Análisis", ["Olight RN 400", "Rockbros 1000 Lúmenes", "Cateye Ampp 500"]],

  // Candados y alarmas (6)
  ["candados-antirrobo-seguridad", "candado-kryptonite-evolution-mini-7", "candado kryptonite evolution mini 7", "Candado Kryptonite Evolution Mini-7: Análisis Antirrobo VMP", ["Kryptonite Evolution Mini-7", "Kryptonite New York Fahgettaboudit", "Abus Bordo 6000K"]],
  ["candados-antirrobo-seguridad", "candado-master-lock-street-cuff", "candado master lock street cuff patinete", "Candado Esposas Master Lock Street Cuff para Patinete: Análisis", ["Master Lock Street Cuff 8290", "Kryptonite Evolution Mini-7", "Abus Bordo 6500"]],
  ["candados-antirrobo-seguridad", "candado-abus-bordo-granit-6500", "candado abus bordo 6500 6000k", "Candado Plegable Abus Bordo Granit XPlus 6500 y 6000K", ["Abus Bordo Granit XPlus 6500", "Abus Bordo 6000K", "Kryptonite Evolution"]],
  ["candados-antirrobo-seguridad", "candado-u-lock-rockbros-acero", "candado u lock rockbros patinete", "Candado U-Lock Rockbros Acero Endurecido: Análisis Calidad Precio", ["Rockbros U-Lock Acero", "Kryptonite Keeper 785", "Master Lock Street Cuff"]],
  ["candados-antirrobo-seguridad", "alarma-antirrobo-wsdcam-113-db", "alarma antirrobo wsdcam 113 db patinete", "Alarma Antirrobo Wsdcam 113 dB con Sensor de Vibración: Análisis", ["Wsdcam Alarma 113 dB", "Knog Scout", "Soporte AirTag Oculto"]],
  ["candados-antirrobo-seguridad", "localizador-knog-scout-airtag-patinete", "knog scout airtag patinete electrico", "Localizador Knog Scout y Soportes AirTag para Patinete: Análisis", ["Knog Scout", "Apple AirTag + Soporte Oculto", "Invoxia GPS"]],

  // Accesorios transporte (4)
  ["accesorios-transporte-normativa", "bolsa-manillar-eva-wild-man-3l", "bolsa manillar wild man 3l patinete", "Bolsa Manillar Rígida EVA Wild Man 3L Impermeable: Análisis", ["Wild Man Bolsa EVA 3L", "Segway Ninebot Bolsa EVA", "Rockbros Bolsa 3L"]],
  ["accesorios-transporte-normativa", "soporte-movil-aluminio-grefay-lamicall", "soporte movil aluminio grefay lamicall", "Soporte de Móvil Aluminio Grefay y Lamicall para Patinete", ["Grefay Soporte Aluminio", "Lamicall Soporte Manillar", "Quad Lock Out Front"]],
  ["accesorios-transporte-normativa", "espejo-retrovisor-hafny-manillar", "espejo retrovisor hafny patinete electrico", "Espejo Retrovisor Hafny para Manillar de Patinete: Análisis", ["Hafny Espejo Cristal HD", "Zefal Spin 25", "Rockbros Retrovisor"]],
  ["accesorios-transporte-normativa", "gancho-carga-correa-transporte-patinete", "gancho aluminio correa transporte patinete", "Gancho de Carga de Aluminio y Correa de Transporte para Patinete", ["Gancho Aluminio Reforzado Xiaomi/Ninebot", "Correa Transporte Rhinowalk", "Funda Transporte 1680D"]],
];

// 34 PRODUCT-TYPE (specific categories, budgets, technical specs)
const PRODUCT_TYPES = [
  ["patinetes-urbanos-diarios", "patinetes-electricos-menos-de-300-euros", "patinetes electricos baratos menos 300 euros", "Mejores Patinetes Eléctricos por Menos de 300 Euros DGT", ["Xiaomi Electric Scooter 4 Lite (2nd Gen)", "Cecotec Bongo Serie D20", "Segway Ninebot E2 E", "Gotrax GXL V2"]],
  ["patinetes-urbanos-diarios", "patinetes-electricos-menos-de-500-euros", "patinetes electricos menos 500 euros", "Mejores Patinetes Eléctricos por Menos de 500 Euros", ["Xiaomi Electric Scooter 4 Pro (2nd Gen)", "Segway Ninebot F2 E", "NIU KQi2 Pro", "Navee V50", "Cecotec Bongo Serie M40"]],
  ["patinetes-urbanos-diarios", "patinetes-electricos-bateria-extraible", "patinetes electricos bateria extraible", "Mejores Patinetes Eléctricos con Batería Extraíble", ["Cecotec Bongo Serie A+ Connected", "TurboAnt X7 Max", "Cecotec Bongo Serie A Advance"]],
  ["patinetes-urbanos-diarios", "patinetes-electricos-con-intermitentes-integrados", "patinetes electricos con intermitentes", "Mejores Patinetes Eléctricos con Intermitentes Integrados", ["Segway Ninebot F2 Pro E", "Xiaomi Electric Scooter 5 Pro", "Segway Ninebot MAX G2 E", "SmartGyro Speedway"]],
  ["patinetes-urbanos-diarios", "patinetes-electricos-ruedas-10-pulgadas-tubeless", "patinetes electricos ruedas 10 pulgadas tubeless", "Mejores Patinetes con Ruedas de 10\" Tubeless con Gel", ["Segway Ninebot MAX G2 E", "Segway Ninebot F2 Pro E", "Xiaomi Electric Scooter 4 Ultra", "NIU KQi3 Pro"]],
  ["patinetes-urbanos-diarios", "patinetes-electricos-impermeables-lluvia-ipx5-ipx6", "patinetes electricos impermeables lluvia ipx5 ipx6", "Mejores Patinetes Eléctricos Resistentes a la Lluvia (IPX5/IPX6)", ["Pure Advance", "Segway Ninebot MAX G2 E", "Xiaomi Electric Scooter 4 Ultra", "Navee S65"]],
  ["patinetes-potentes-suspension", "patinetes-electricos-gran-autonomia-mas-60-km", "patinetes electricos gran autonomia 60 km", "Mejores Patinetes Eléctricos de Gran Autonomía (+60 km)", ["Segway Ninebot MAX G2 E", "Xiaomi Electric Scooter 4 Ultra", "Navee S65", "Cecotec Bongo Serie Y65", "KuKirin G2 Max"]],
  ["patinetes-potentes-suspension", "patinetes-electricos-doble-motor-homologados", "patinetes electricos doble motor homologados dgt", "Mejores Patinetes Eléctricos de Doble Motor Homologados", ["SmartGyro Crossover Dual Max", "Cecotec Bongo GS65 2x2", "Dualtron Aminia Dual"]],
  ["patinetes-potentes-suspension", "patinetes-electricos-para-personas-mas-100-kg", "patinetes electricos para 120 kg personas pesadas", "Mejores Patinetes Eléctricos para Personas de 100 a 120 kg", ["Segway Ninebot MAX G2 E", "Segway Ninebot ZT3 Pro E", "SmartGyro Crossover Dual Max", "NIU KQi3 Max", "Xiaomi Electric Scooter 5 Max"]],
  ["patinetes-potentes-suspension", "patinetes-electricos-todoterreno-caminos-adoquines", "patinetes electricos todoterreno caminos", "Mejores Patinetes Eléctricos Todoterreno para Caminos y Adoquines", ["Segway Ninebot ZT3 Pro E", "SmartGyro Rockway", "SmartGyro Crossover Dual Max", "KuKirin G2 Max", "Cecotec Bongo Serie Z Power"]],
  ["patinetes-potentes-suspension", "patinetes-electricos-gama-alta-premium", "patinetes electricos gama alta premium", "Mejores Patinetes Eléctricos de Gama Alta y Premium", ["Segway Ninebot MAX G2 E", "Xiaomi Electric Scooter 4 Ultra", "Segway Ninebot ZT3 Pro E", "NIU KQi Air", "Dualtron Popular"]],
  ["patinetes-infantiles-juveniles", "patinetes-electricos-ninos-6-a-10-anos", "patinetes electricos ninos 6 a 10 anos", "Mejores Patinetes Eléctricos para Niños de 6 a 10 Años", ["Segway Ninebot C2", "Segway Ninebot Zing E8", "Razor Power Core E90", "Gotrax GKS"]],
  ["patinetes-infantiles-juveniles", "patinetes-electricos-adolescentes-12-a-16-anos", "patinetes electricos adolescentes 12 16 anos", "Mejores Patinetes Eléctricos para Adolescentes (12–16 Años)", ["Segway Ninebot C2 Pro", "Segway Ninebot E2 Plus E", "Xiaomi Electric Scooter 4 Lite (2nd Gen)", "Gotrax GXL V2"]],
  ["patinetes-infantiles-juveniles", "patinetes-electricos-ultraligeros-metro-tren", "patinetes electricos ultraligeros metro tren", "Mejores Patinetes Ultraligeros para Subir al Metro y Tren", ["NIU KQi Air", "Gotrax GXL V2", "Segway Ninebot E2 Plus E", "Pure Advance Flex"]],
  ["patinetes-infantiles-juveniles", "patinetes-electricos-con-asiento-regulable", "patinetes electricos con asiento", "Patinetes Eléctricos con Asiento: Modelos y Normativa Real", ["Hiboy S2 Pro con Asiento", "KuKirin G2 Max con Asiento", "Segway Asiento Oficial Serie F/G"]],
  ["neumaticos-camaras-antipinchazos", "ruedas-macizas-8-5-pulgadas-xiaomi", "ruedas macizas 8.5 pulgadas xiaomi", "Mejores Ruedas Macizas de 8.5\" para Xiaomi M365, 1S, Pro y 3", ["Ulip Maciza Honeycomb 8.5x2", "Bangting Maciza 8.5", "Amitor Rueda Sólida 8.5"]],
  ["neumaticos-camaras-antipinchazos", "ruedas-macizas-10-pulgadas-patinete", "ruedas macizas 10 pulgadas patinete electrico", "Mejores Ruedas Macizas de 10\" para Patinete Eléctrico", ["Ulip Honeycomb 10x2.50", "Ulip 60/70-6.5 Maciza Ninebot", "Bangting 10x2.125"]],
  ["neumaticos-camaras-antipinchazos", "camaras-aire-reforzadas-patinete-valvula", "camaras aire reforzadas patinete electrico", "Mejores Cámaras de Aire Reforzadas (8.5\" y 10\" Válvula Recta/Curva)", ["CST Cámara Reforzada 8.5x2", "Ulip Cámara Gruesa 2mm 10x2.5", "Amitor Pack 2 Cámaras + Palancas"]],
  ["neumaticos-camaras-antipinchazos", "neumaticos-off-road-tacos-10-pulgadas", "neumaticos tacos off road 10 pulgadas patinete", "Mejores Neumáticos Off-Road de Tacos 10\" para Patinete", ["Ulip Off-Road 10x2.75-6.5", "Tuovt Tacos 10x3.0", "CST Mixto 10x2.50"]],
  ["neumaticos-camaras-antipinchazos", "desmontables-herramientas-cambiar-ruedas-patinete", "herramientas desmontables cambiar ruedas patinete", "Mejores Palancas, Desmontables y Kits para Cambiar Ruedas VMP", ["Palancas Acero Inox 30cm Ulip", "Prolongador Válvula Metálico Antirretorno", "Kit Llaves Allen + Torx Seguridad"]],
  ["frenos-cargadores-repuestos", "cargadores-rapidos-patinete-electrico", "cargador rapido patinete electrico 3a 5a", "Mejores Cargadores Rápidos (3A–5A) para Patinete Eléctrico", ["Cargador Rápido Segway 5A", "Cargador 42V 3A Ventilado", "Cargador 54.6V 3A GX16"]],
  ["frenos-cargadores-repuestos", "discos-de-freno-110mm-120mm-140mm-patinete", "discos freno 110mm 120mm 140mm patinete", "Mejores Discos de Freno (110, 120 y 140 mm) para Patinete", ["Disco Acero 120mm 5 Tornillos", "Disco Flotante 140mm 6 Tornillos", "Rotor 110mm Xiaomi M365"]],
  ["frenos-cargadores-repuestos", "guardabarros-traseros-soportes-reforzados", "guardabarros trasero reforzado patinete xiaomi", "Mejores Guardabarros Traseros y Soportes Antivibración", ["Kit Guardabarros + Soporte Metálico Xiaomi", "Guardabarros Ninebot Max G30", "Luz Trasera LED Repuesto"]],
  ["frenos-cargadores-repuestos", "lubricantes-limpiadores-frenos-patinete", "lubricante ptfe limpiador frenos patinete", "Mejores Lubricantes PTFE, Limpiadores de Freno y Fijatornillos", ["WD-40 Specialist PTFE Seco", "Muc-Off Limpiador Discos Freno", "Loctite 243 Fijador Roscas Azul"]],
  ["cascos-protecciones-visibilidad", "cascos-con-luz-led-intermitentes-patinete", "cascos con luz led e intermitentes patinete", "Mejores Cascos con Luz LED e Intermitentes para Patinete", ["Lumos Ultra", "LIVALL BH51M Neo", "Abus Hyban 2.0 LED", "Smart4u SH50"]],
  ["cascos-protecciones-visibilidad", "cascos-plegables-patinete-electrico", "cascos plegables patinete electrico", "Mejores Cascos Plegables para Guardar en Mochila o Taquilla", ["Closca Helmet Loop", "Overade Plixi Fit", "Closca Classic"]],
  ["cascos-protecciones-visibilidad", "cascos-integrales-patinete-potente", "casco integral patinete electrico potente", "Mejores Cascos Integrales Ligeros para Patinetes Potentes", ["Bell Super 3R MIPS", "Fox Proframe", "O'Neal Backflip"]],
  ["cascos-protecciones-visibilidad", "guantes-invierno-protecciones-patinete", "guantes invierno impermeables patinete electrico", "Mejores Guantes con Protecciones para Patinete (Invierno/Verano)", ["Rockbros Guantes Térmicos Cortaviento", "Alpinestars Copper", "Mechanix M-Pact"]],
  ["candados-antirrobo-seguridad", "candados-en-u-ulock-patinete-electrico", "candados u lock acero endurecido patinete", "Mejores Candados en U (U-Lock) Anticizalla para Patinete", ["Kryptonite Evolution Mini-7", "Kryptonite New York Standard", "Abus Granit XPlus 540", "Rockbros U-Lock"]],
  ["candados-antirrobo-seguridad", "candados-plegables-eslabones-patinete", "candados plegables patinete electrico", "Mejores Candados Plegables de Eslabones para Cuadro de Patinete", ["Abus Bordo Granit XPlus 6500", "Abus Bordo 6000K", "FoldyLock Forever", "Rockbros Plegable Acero"]],
  ["candados-antirrobo-seguridad", "soportes-ocultos-airtag-smarttag-patinete", "soporte oculto airtag patinete electrico", "Mejores Soportes Ocultos para AirTag y SmartTag en Patinete", ["Soporte Timbre Oculto AirTag", "Carcasa Reflector Trasero AirTag", "Soporte Tornillo Seguridad Torx"]],
  ["candados-antirrobo-seguridad", "anclajes-suelo-pared-garaje-patinete", "anclaje suelo pared garaje patinete", "Mejores Anclajes de Suelo y Pared para Guardar el Patinete", ["Kryptonite Stronghold Anchor", "Abus WBA 100 Granit", "Oxford AnchorForce"]],
  ["accesorios-transporte-normativa", "bolsas-transporte-fundas-patinete-plegado", "bolsa funda transporte patinete plegado", "Mejores Bolsas y Fundas de Transporte para Patinete Plegado", ["Funda Transporte 1680D Impermeable", "Bolsa Acolchada Xiaomi/Ninebot", "Correa Bandolera Rhinowalk"]],
  ["accesorios-transporte-normativa", "alfombrillas-lijas-punos-ergonomicos-patinete", "punos ergonomicos lija antideslizante patinete", "Mejores Puños Ergonómicos y Lijas Antideslizantes para Tabla", ["Puños Ergonómicos Ergon GP1", "Rockbros Puños Lock-On", "Lija Antideslizante Silicona/PVC"]],
];

// 14 BRANDS (real Amazon scooter & gear brands)
const BRANDS = [
  ["patinetes-urbanos-diarios", "patinetes-electricos-xiaomi-comparativa-modelos", "mejores patinetes electricos xiaomi", "Mejores Patinetes Eléctricos Xiaomi: Gama Scooter 4 y 5", ["Xiaomi Electric Scooter 5 Pro", "Xiaomi Electric Scooter 5 Max", "Xiaomi Electric Scooter 4 Pro (2nd Gen)", "Xiaomi Electric Scooter 4 Ultra", "Xiaomi Electric Scooter 4 Lite (2nd Gen)"]],
  ["patinetes-urbanos-diarios", "patinetes-electricos-segway-ninebot-modelos", "mejores patinetes electricos segway ninebot", "Mejores Patinetes Segway-Ninebot: Series E2, F2, MAX y ZT3", ["Segway Ninebot MAX G2 E", "Segway Ninebot F2 Pro E", "Segway Ninebot ZT3 Pro E", "Segway Ninebot E2 Plus E", "Segway Ninebot C2 Pro"]],
  ["patinetes-urbanos-diarios", "patinetes-electricos-cecotec-bongo-modelos", "mejores patinetes electricos cecotec bongo", "Mejores Patinetes Cecotec Bongo: Diferencias Series A, D, M, Y y Z", ["Cecotec Bongo Serie Y65", "Cecotec Bongo Serie D30", "Cecotec Bongo Serie A+ Connected", "Cecotec Bongo Serie M40", "Cecotec Bongo GS65 2x2"]],
  ["patinetes-urbanos-diarios", "patinetes-electricos-navee-comparativa", "mejores patinetes electricos navee", "Mejores Patinetes Eléctricos Navee: Series V40, V50, S65 y ST3", ["Navee S65", "Navee V50i Pro", "Navee V40i Pro", "Navee ST3 Pro", "Navee N65i"]],
  ["patinetes-urbanos-diarios", "patinetes-electricos-niu-kqi-comparativa", "mejores patinetes electricos niu kqi", "Mejores Patinetes Eléctricos NIU: KQi 100P, KQi2, KQi3 y Air", ["NIU KQi3 Pro", "NIU KQi3 Max", "NIU KQi 300P", "NIU KQi2 Pro", "NIU KQi Air"]],
  ["patinetes-potentes-suspension", "patinetes-electricos-smartgyro-comparativa", "mejores patinetes electricos smartgyro", "Mejores Patinetes SmartGyro Homologados: Speedway, K2 y Crossover", ["SmartGyro Speedway", "SmartGyro Rockway", "SmartGyro K2 Pro", "SmartGyro Crossover Dual Max", "SmartGyro Ziro 2"]],
  ["patinetes-potentes-suspension", "patinetes-electricos-kukirin-kugoo-modelos", "mejores patinetes electricos kukirin", "Mejores Patinetes KuKirin: G2 Pro, G2 Max, G2 Master y G4", ["KuKirin G2 Pro", "KuKirin G2 Max", "KuKirin G2 Master", "KuKirin G4"]],
  ["patinetes-urbanos-diarios", "patinetes-electricos-pure-electric-modelos", "patinetes electricos pure electric", "Patinetes Eléctricos Pure Electric: Advance, Advance+ y Flex", ["Pure Advance", "Pure Advance+", "Pure Advance Flex"]],
  ["patinetes-infantiles-juveniles", "scooters-electricos-hiboy-comparativa", "scooters electricos hiboy amazon", "Mejores Scooters Eléctricos Hiboy en Amazon: S2, S2 Pro y Max", ["Hiboy S2 Pro", "Hiboy S2 Max", "Hiboy S2", "Hiboy KS4 Pro"]],
  ["patinetes-infantiles-juveniles", "scooters-electricos-gotrax-comparativa", "scooters electricos gotrax amazon", "Mejores Scooters Eléctricos Gotrax en Amazon: GXL V2, G4 y GKS", ["Gotrax G4", "Gotrax GXL V2", "Gotrax Apex Pro", "Gotrax GKS Pro"]],
  ["neumaticos-camaras-antipinchazos", "neumaticos-cst-ulip-patinete-comparativa", "neumaticos cst y ulip patinete electrico", "Neumáticos CST y Ulip para Patinete: Guía de Medidas y Calidad", ["CST 8.5x2 V2", "CST Tubeless 60/70-6.5", "Ulip Maciza Honeycomb", "Ulip Off-Road 10x2.75"]],
  ["cascos-protecciones-visibilidad", "cascos-candados-abus-patinete-electrico", "cascos y candados abus patinete", "Cascos y Candados Abus para Patinete Eléctrico: Guía de Gama", ["Abus Hyban 2.0 LED", "Abus Pedelec 2.0", "Abus Bordo Granit 6500", "Abus Bordo 6000K"]],
  ["candados-antirrobo-seguridad", "candados-kryptonite-patinete-electrico", "candados kryptonite patinete electrico", "Mejores Candados Kryptonite para Patinete: Keeper, Evolution y NY", ["Kryptonite Evolution Mini-7", "Kryptonite New York Fahgettaboudit", "Kryptonite Keeper 785", "Kryptonite Stronghold"]],
  ["accesorios-transporte-normativa", "accesorios-rockbros-patinete-electrico", "accesorios rockbros patinete electrico", "Mejores Accesorios Rockbros para Patinete: Bolsas, Luces y U-Lock", ["Rockbros U-Lock Acero", "Rockbros Luz 1000 lm", "Rockbros Bolsa EVA 3L", "Rockbros Guantes Invierno"]],
];

// 22 VS-COMPARISON (head-to-head duels)
const VS_COMPARISONS = [
  ["patinetes-urbanos-diarios", "xiaomi-electric-scooter-4-pro-vs-segway-ninebot-f2-pro", "xiaomi scooter 4 pro vs segway f2 pro", "Xiaomi Scooter 4 Pro (2nd Gen) vs Segway Ninebot F2 Pro E", ["Xiaomi Electric Scooter 4 Pro (2nd Gen)", "Segway Ninebot F2 Pro E"]],
  ["patinetes-potentes-suspension", "segway-ninebot-max-g2-vs-xiaomi-electric-scooter-4-ultra", "segway max g2 vs xiaomi 4 ultra", "Segway Ninebot MAX G2 E vs Xiaomi Electric Scooter 4 Ultra", ["Segway Ninebot MAX G2 E", "Xiaomi Electric Scooter 4 Ultra"]],
  ["patinetes-urbanos-diarios", "xiaomi-electric-scooter-5-pro-vs-4-pro-2nd-gen", "xiaomi scooter 5 pro vs 4 pro", "Xiaomi Scooter 5 Pro vs Xiaomi Scooter 4 Pro (2nd Gen)", ["Xiaomi Electric Scooter 5 Pro", "Xiaomi Electric Scooter 4 Pro (2nd Gen)"]],
  ["patinetes-urbanos-diarios", "xiaomi-electric-scooter-5-vs-segway-ninebot-f2", "xiaomi scooter 5 vs segway f2", "Xiaomi Electric Scooter 5 vs Segway Ninebot F2 E: Cuál Elegir", ["Xiaomi Electric Scooter 5", "Segway Ninebot F2 E"]],
  ["patinetes-urbanos-diarios", "xiaomi-4-lite-2nd-gen-vs-segway-ninebot-e2-plus", "xiaomi 4 lite vs segway e2 plus", "Xiaomi Scooter 4 Lite (2nd Gen) vs Segway Ninebot E2 Plus E", ["Xiaomi Electric Scooter 4 Lite (2nd Gen)", "Segway Ninebot E2 Plus E"]],
  ["patinetes-potentes-suspension", "segway-ninebot-max-g2-vs-max-g30e-ii", "segway max g2 vs max g30", "Segway Ninebot MAX G2 E vs MAX G30E II: ¿Merece el Salto?", ["Segway Ninebot MAX G2 E", "Segway Ninebot MAX G30E II"]],
  ["patinetes-urbanos-diarios", "segway-ninebot-f2-pro-vs-niu-kqi3-pro", "segway f2 pro vs niu kqi3 pro", "Segway Ninebot F2 Pro E vs NIU KQi3 Pro: Duelo Urbano", ["Segway Ninebot F2 Pro E", "NIU KQi3 Pro"]],
  ["patinetes-urbanos-diarios", "niu-kqi2-pro-vs-xiaomi-electric-scooter-4", "niu kqi2 pro vs xiaomi scooter 4", "NIU KQi2 Pro vs Xiaomi Electric Scooter 4: Comparativa Directa", ["NIU KQi2 Pro", "Xiaomi Electric Scooter 4"]],
  ["patinetes-potentes-suspension", "niu-kqi-300p-vs-segway-ninebot-f2-pro", "niu kqi 300p vs segway f2 pro", "NIU KQi 300P vs Segway Ninebot F2 Pro: Suspensión Cara a Cara", ["NIU KQi 300P", "Segway Ninebot F2 Pro E"]],
  ["patinetes-potentes-suspension", "smartgyro-speedway-vs-smartgyro-rockway", "smartgyro speedway vs rockway", "SmartGyro Speedway vs SmartGyro Rockway: Diferencias Reales", ["SmartGyro Speedway", "SmartGyro Rockway"]],
  ["patinetes-potentes-suspension", "smartgyro-k2-vs-cecotec-bongo-serie-y65", "smartgyro k2 vs cecotec bongo y65", "SmartGyro K2 Pro vs Cecotec Bongo Serie Y65: Comparativa DGT", ["SmartGyro K2 Pro", "Cecotec Bongo Serie Y65"]],
  ["patinetes-potentes-suspension", "smartgyro-crossover-dual-max-vs-cecotec-gs65-2x2", "smartgyro crossover dual max vs cecotec gs65", "SmartGyro Crossover Dual Max vs Cecotec Bongo GS65 2x2", ["SmartGyro Crossover Dual Max", "Cecotec Bongo GS65 2x2"]],
  ["patinetes-potentes-suspension", "navee-s65-vs-segway-ninebot-max-g2", "navee s65 vs segway max g2", "Navee S65 vs Segway Ninebot MAX G2 E: Duelo Gran Autonomía", ["Navee S65", "Segway Ninebot MAX G2 E"]],
  ["patinetes-urbanos-diarios", "navee-v50-vs-xiaomi-electric-scooter-4-pro", "navee v50 vs xiaomi 4 pro", "Navee V50i Pro vs Xiaomi Scooter 4 Pro (2nd Gen): Cuál Comprar", ["Navee V50i Pro", "Xiaomi Electric Scooter 4 Pro (2nd Gen)"]],
  ["patinetes-potentes-suspension", "kukirin-g2-max-vs-kukirin-g2-master", "kukirin g2 max vs g2 master", "KuKirin G2 Max vs KuKirin G2 Master: Mono vs Doble Motor", ["KuKirin G2 Max", "KuKirin G2 Master"]],
  ["patinetes-potentes-suspension", "kukirin-g2-pro-vs-smartgyro-speedway", "kukirin g2 pro vs smartgyro speedway", "KuKirin G2 Pro vs SmartGyro Speedway: Potencia y Legalidad", ["KuKirin G2 Pro", "SmartGyro Speedway"]],
  ["patinetes-infantiles-juveniles", "hiboy-s2-pro-vs-segway-ninebot-max-g30lp", "hiboy s2 pro vs segway g30lp", "Hiboy S2 Pro vs Segway Ninebot G30LP: Duelo Amazon USA/Latam", ["Hiboy S2 Pro", "Segway Ninebot MAX G30LP"]],
  ["patinetes-infantiles-juveniles", "gotrax-gxl-v2-vs-hiboy-s2", "gotrax gxl v2 vs hiboy s2", "Gotrax GXL V2 vs Hiboy S2: Mejor Scooter Económico de Entrada", ["Gotrax GXL V2", "Hiboy S2"]],
  ["patinetes-urbanos-diarios", "xiaomi-vs-segway-ninebot-que-marca-es-mejor", "xiaomi vs segway ninebot patinete", "Xiaomi vs Segway-Ninebot: Qué Marca de Patinete Es Mejor", ["Xiaomi Electric Scooter 5 Pro", "Segway Ninebot MAX G2 E"]],
  ["patinetes-potentes-suspension", "cecotec-bongo-vs-smartgyro-comparativa-marcas", "cecotec bongo vs smartgyro", "Cecotec Bongo vs SmartGyro: Comparativa de Marcas Españolas", ["SmartGyro Speedway", "Cecotec Bongo Serie Y65"]],
  ["neumaticos-camaras-antipinchazos", "xiaomi-air-compressor-2-vs-bosch-easypump", "xiaomi air compressor 2 vs bosch easypump", "Xiaomi Air Compressor 2 vs Bosch EasyPump para Patinetes", ["Xiaomi Portable Electric Air Compressor 2", "Bosch EasyPump"]],
  ["candados-antirrobo-seguridad", "kryptonite-evolution-vs-abus-bordo-patinete", "kryptonite evolution vs abus bordo patinete", "Kryptonite Evolution U-Lock vs Abus Bordo Plegable para VMP", ["Kryptonite Evolution Mini-7", "Abus Bordo Granit XPlus 6500"]],
];

// 150 INFORMATIONAL ARTICLES (Google Trends Spanish queries, 0% overlap, distributed across all 8 clusters)
const INFORMATIONAL = [
  // Cluster 8: accesorios-transporte-normativa & autonomia/consumo (24)
  ["accesorios-transporte-normativa", "como-calcular-autonomia-real-patinete-electrico", "como calcular autonomia real patinete electrico", "Cómo Calcular la Autonomía Real de un Patinete Eléctrico (Wh y km)"],
  ["accesorios-transporte-normativa", "cuanto-cuesta-cargar-patinete-electrico-luz-casa", "cuanto cuesta cargar un patinete electrico en casa", "Cuánto Cuesta Cargar un Patinete Eléctrico en Casa (kWh y Euros)"],
  ["accesorios-transporte-normativa", "como-afecta-peso-usuario-autonomia-patinete", "como afecta el peso a la autonomia del patinete electrico", "Cómo Afecta el Peso del Usuario a la Autonomía y Potencia del Patinete"],
  ["accesorios-transporte-normativa", "como-afecta-frio-invierno-bateria-patinete", "frio invierno bateria patinete electrico autonomia", "Cómo Afecta el Frío del Invierno a la Batería de tu Patinete Eléctrico"],
  ["accesorios-transporte-normativa", "diferencia-wh-ah-voltios-bateria-patinete", "diferencia wh ah voltios bateria patinete electrico", "Qué Significan Wh, Ah y Voltios (36V vs 48V) en la Batería del Patinete"],
  ["accesorios-transporte-normativa", "normativa-dgt-patinetes-electricos-espana", "normativa dgt patinetes electricos espana", "Normativa DGT de Patinetes Eléctricos en España: Reglas y Plazos 2027"],
  ["accesorios-transporte-normativa", "como-saber-si-patinete-esta-homologado-dgt", "como saber si un patinete esta homologado dgt", "Cómo Saber si tu Patinete Eléctrico Está Certificado por la DGT"],
  ["accesorios-transporte-normativa", "fin-prorroga-patinetes-sin-certificado-dgt", "patinetes sin certificado dgt prorroga legal", "Fin de la Prórroga DGT para Patinetes sin Certificado: Qué Hacer"],
  ["accesorios-transporte-normativa", "multas-patinete-electrico-espana-cuantias", "multas patinete electrico espana acera auriculares", "Multas en Patinete Eléctrico en España: Acera, Casco, Móvil y Alcohol"],
  ["accesorios-transporte-normativa", "llevar-patinete-electrico-tren-renfe-metro-bus", "se puede llevar patinete electrico en renfe metro bus", "Se Puede Llevar el Patinete Eléctrico en Renfe, Metro y Autobús"],
  ["accesorios-transporte-normativa", "normativa-patinete-electrico-madrid-barcelona-valencia", "ordenanza patinete electrico madrid barcelona valencia", "Normativa Municipal de Patinetes en Madrid, Barcelona, Valencia y Sevilla"],
  ["accesorios-transporte-normativa", "regulacion-scooters-electricos-mexico-colombia-peru-chile", "normativa scooters electricos latinoamerica cdmx bogota lima", "Regulación de Scooters Eléctricos en México, Colombia, Perú y Chile"],
  ["accesorios-transporte-normativa", "trucar-deslimitar-patinete-electrico-riesgos-multa", "riesgos trucar deslimitar patinete electrico", "Riesgos Legales y Mecánicos de Deslimitar un Patinete Eléctrico"],
  ["accesorios-transporte-normativa", "ahorro-anual-patinete-electrico-vs-coche-transporte", "cuanto se ahorra yendo al trabajo en patinete electrico", "Cuánto Dinero Ahorras al Año Yendo al Trabajo en Patinete Eléctrico"],
  ["accesorios-transporte-normativa", "que-hacer-en-caso-de-accidente-patinete-electrico", "que hacer si tengo accidente en patinete electrico", "Qué Hacer Paso a Paso en Caso de Accidente con un Patinete Eléctrico"],
  ["accesorios-transporte-normativa", "como-inscribir-patinete-registro-vehiculos-dgt", "como registrar patinete electrico en la dgt", "Cómo Inscribir tu Patinete Eléctrico en el Registro Oficial de la DGT"],
  ["accesorios-transporte-normativa", "como-leer-ficha-tecnica-patinete-electrico", "como leer ficha tecnica patinete electrico", "Cómo Leer e Interpretar la Ficha Técnica Real de un Patinete Eléctrico"],
  ["accesorios-transporte-normativa", "que-peso-maximo-soporta-un-patinete-electrico", "peso maximo soporta patinete electrico", "Qué Peso Máximo Soporta un Patinete Eléctrico y Qué Pasa si lo Superas"],
  ["accesorios-transporte-normativa", "como-subir-patinete-escaleras-transporte-publico", "como transportar patinete electrico plegado metro", "Cómo Plegar y Cargar tu Patinete en Escaleras sin Dañar el Mástil"],
  ["accesorios-transporte-normativa", "diferencia-vmp-ciclo-motor-patinete-mas-25-kg", "diferencia vmp patinete mas 25 kg normativa", "Patinetes de Más de 25 kg: Cambios Legales y Seguro Obligatorio"],
  ["accesorios-transporte-normativa", "como-organizar-bolsa-manillar-sin-perder-estabilidad", "cuanto peso poner bolsa manillar patinete", "Cuánto Peso Poner en la Bolsa de Manillar sin Afectar la Dirección"],
  ["accesorios-transporte-normativa", "edad-minima-conducir-patinete-electrico-espana", "edad minima patinete electrico espana ciudades", "Edad Mínima para Circular en Patinete Eléctrico según tu Ciudad"],
  ["accesorios-transporte-normativa", "se-puede-viajar-avion-bateria-patinete-electrico", "llevar patinete electrico en avion limite wh", "Por Qué No Puedes Subir un Patinete Eléctrico al Avión (Límite 100 Wh)"],
  ["accesorios-transporte-normativa", "equipamiento-basico-primer-dia-patinete-electrico", "que necesito primer dia patinete electrico", "Checklist del Primer Día con tu Patinete Eléctrico: Ajustes y Seguridad"],

  // Cluster 1: patinetes-urbanos-diarios (18)
  ["patinetes-urbanos-diarios", "como-elegir-primer-patinete-electrico-urbano", "como elegir primer patinete electrico", "Cómo Elegir tu Primer Patinete Eléctrico Según Ruta, Peso y Presupuesto"],
  ["patinetes-urbanos-diarios", "potencia-nominal-vs-potencia-pico-patinete", "potencia nominal vs potencia pico patinete electrico", "Potencia Nominal vs Potencia Pico en Patinetes: Qué Importa de Verdad"],
  ["patinetes-urbanos-diarios", "traccion-delantera-vs-traccion-trasera-patinete", "traccion delantera vs trasera patinete electrico", "Tracción Delantera vs Trasera en Patinetes Eléctricos: Agarre y Frenada"],
  ["patinetes-urbanos-diarios", "que-es-control-traccion-tcs-patinete-electrico", "que es tcs control traccion patinete electrico", "Qué Es el Control de Tracción TCS en Patinetes y Cómo Evita Derrapes"],
  ["patinetes-urbanos-diarios", "que-es-freno-regenerativo-kers-cuanto-recupera", "que es kers freno regenerativo patinete", "Qué Es el Freno Regenerativo (KERS) y Cuánta Batería Recupera Realmente"],
  ["patinetes-urbanos-diarios", "certificacion-ip54-ipx5-ipx6-lluvia-patinete", "que significa ip54 ipx5 ipx6 patinete lluvia", "IP54, IPX5 e IPX6 en Patinetes Eléctricos: ¿Se Pueden Mojar Bajo Lluvia?"],
  ["patinetes-urbanos-diarios", "como-activar-configurar-app-xiaomi-home-patinete", "como vincular patinete app xiaomi home", "Cómo Activar, Vincular y Configurar tu Patinete en la App Xiaomi Home"],
  ["patinetes-urbanos-diarios", "como-vincular-configurar-app-segway-ninebot", "como activar configurar app segway ninebot", "Cómo Activar y Configurar Correctamente la App Segway-Ninebot"],
  ["patinetes-urbanos-diarios", "como-desvincular-patinete-segunda-mano-bluetooth", "como desvincular patinete xiaomi ninebot segunda mano", "Cómo Desvincular un Patinete de Segunda Mano de Xiaomi o Ninebot"],
  ["patinetes-urbanos-diarios", "que-revisar-comprar-patinete-electrico-segunda-mano", "que revisar comprar patinete segunda mano", "Qué Revisar Antes de Comprar un Patinete Eléctrico de Segunda Mano"],
  ["patinetes-urbanos-diarios", "diferencia-modos-conduccion-peaton-eco-drive-sport", "modos conduccion eco drive sport patinete", "Modos Peatón, Eco, Drive y Sport: Cuál Gasta Menos Batería en Ciudad"],
  ["patinetes-urbanos-diarios", "angulo-avance-mastil-ancho-tabla-estabilidad", "por que vibra manillar patinete estabilidad", "Geometría del Patinete: Por Qué Unos Son Muy Estables y Otros Nerviosos"],
  ["patinetes-urbanos-diarios", "chasis-aluminio-6061-vs-magnesio-vs-carbono", "chasis aluminio magnesio carbono patinete", "Chasis de Aluminio 6061 vs Magnesio vs Fibra de Carbono en VMP"],
  ["patinetes-urbanos-diarios", "como-quitar-pitido-velocidad-crucero-patinete", "como activar desactivar velocidad crucero patinete", "Velocidad de Crucero en Patinetes Eléctricos: Legalidad y Cómo Usarla"],
  ["patinetes-urbanos-diarios", "cuantos-kilometros-dura-patinete-electrico-vida-util", "vida util kilometros patinete electrico", "Cuántos Kilómetros y Años Dura un Patinete Eléctrico Bien Mantenido"],
  ["patinetes-urbanos-diarios", "comparativa-bateria-36v-vs-48v-patinete-urbano", "bateria 36v vs 48v patinete electrico", "Sistemas de 36V vs 48V en Patinetes: Diferencias en Cuestas y Consumo"],
  ["patinetes-urbanos-diarios", "como-afecta-viento-en-contra-consumo-patinete", "como afecta el viento autonomia patinete electrico", "Cómo Afecta el Viento en Contra a la Velocidad y Autonomía del Patinete"],
  ["patinetes-urbanos-diarios", "como-limpiar-patinete-electrico-sin-danar-electronica", "como limpiar patinete electrico correctamente", "Cómo Limpiar un Patinete Eléctrico sin Dañar Batería ni Rodamientos"],

  // Cluster 2: patinetes-potentes-suspension (16)
  ["patinetes-potentes-suspension", "tipos-suspension-patinete-muelles-hidraulica-elastomeros", "tipos suspension patinete electrico hidraulica muelles", "Tipos de Suspensión en Patinetes: Muelles, Elastómeros e Hidráulica"],
  ["patinetes-potentes-suspension", "par-motor-nm-por-que-importa-mas-que-vatios-cuestas", "par motor nm vs vatios cuestas patinete", "Par Motor (Nm) vs Vatios: Qué Necesitas Realmente para Subir Cuestas"],
  ["patinetes-potentes-suspension", "cuanta-pendiente-porcentaje-sube-patinete-electrico", "cuanto desnivel porcentaje sube patinete electrico", "Qué Porcentaje de Pendiente Sube Cada Motor (350W, 500W y Doble Motor)"],
  ["patinetes-potentes-suspension", "como-funciona-doble-motor-patinete-consumo", "ventajas desventajas doble motor patinete electrico", "Doble Motor vs Monomotor Trasero: Tracción, Peso y Consumo Real"],
  ["patinetes-potentes-suspension", "que-es-voltage-sag-bajada-potencia-bateria-baja", "por que pierde fuerza patinete con poca bateria", "Voltage Sag: Por Qué tu Patinete Pierde Fuerza al Bajar del 30%"],
  ["patinetes-potentes-suspension", "como-ajustar-precarga-suspension-patinete-peso", "como regular suspension patinete electrico peso", "Cómo Ajustar la Precarga de la Suspensión Según tu Peso Corporal"],
  ["patinetes-potentes-suspension", "efecto-wobble-vibracion-manillar-alta-velocidad", "como evitar wobble vibracion manillar patinete", "Efecto Wobble en Patinetes Potentes: Causas y Cómo Eliminarlo"],
  ["patinetes-potentes-suspension", "por-que-se-apaga-patinete-subiendo-cuesta-bms", "patinete se apaga subiendo cuesta proteccion bms", "Por Qué el Patinete Se Apaga de Golpe al Subir una Cuesta (Corte BMS)"],
  ["patinetes-potentes-suspension", "diferencia-motor-brushless-hub-vs-motor-engranajes", "motor brushless hub directo patinete", "Cómo Funciona un Motor Brushless de Buje en un Patinete Eléctrico"],
  ["patinetes-potentes-suspension", "sobrecalentamiento-motor-controladora-verano", "sobrecalentamiento motor controladora patinete verano", "Sobrecalentamiento de Motor y Controladora en Verano: Cómo Evitarlo"],
  ["patinetes-potentes-suspension", "altura-libre-suelo-golpes-bajos-bateria", "proteger bajos bateria patinete bordillos", "Cómo Proteger la Tapa Inferior de la Batería Frente a Bordillos y Agua"],
  ["patinetes-potentes-suspension", "mantenimiento-amortiguadores-bujes-suspension-patinete", "mantenimiento engrase suspension patinete electrico", "Mantenimiento y Engrase de Suspensiones y Bujes en Patinetes Eléctricos"],
  ["patinetes-potentes-suspension", "frenada-combinada-eabs-vs-doble-freno-disco", "freno eabs tambor disco hidraulico patinete", "Freno de Tambor vs Disco Mecánico vs Hidráulico + E-ABS en Patinetes"],
  ["patinetes-potentes-suspension", "peso-patinete-vs-confort-equilibrio-urbano", "peso ideal patinete electrico con suspension", "Peso vs Amortiguación: Cómo Elegir sin Arrepentirte al Subir Escaleras"],
  ["patinetes-potentes-suspension", "celdas-bateria-18650-vs-21700-lg-samsung-eve", "celdas 18650 vs 21700 bateria patinete", "Celdas de Litio 18650 vs 21700 (LG, Samsung, EVE) en Patinetes"],
  ["patinetes-potentes-suspension", "autonomia-real-a-25-kmh-vs-15-kmh-pruebas", "cuanta autonomia se pierde a 25 kmh vs 15 kmh", "Cuánta Autonomía Pierdes por Ir a 25 km/h Frente a 18 km/h"],

  // Cluster 3: patinetes-infantiles-juveniles (12)
  ["patinetes-infantiles-juveniles", "guia-seguridad-patinete-electrico-ninos-edad-altura", "guia edad altura patinete electrico ninos", "Guía de Edad, Altura y Velocidad Segura en Patinetes Infantiles"],
  ["patinetes-infantiles-juveniles", "como-regular-altura-manillar-patinete-ergonomia", "altura ideal manillar patinete electrico ergonomia", "Cuál Es la Altura Ideal del Manillar para Conducir sin Dolor de Espalda"],
  ["patinetes-infantiles-juveniles", "arranque-con-impulso-kick-start-vs-cero-seguridad", "arranque kick start vs arranque cero patinete", "Arranque con Impulso (Kick-Start) vs Arranque desde Cero: Por Qué Importa"],
  ["patinetes-infantiles-juveniles", "como-ensenar-adolescente-circular-carril-bici", "normas seguridad adolescentes patinete electrico", "Reglas de Seguridad para Adolescentes Antes de Salir al Carril Bici"],
  ["patinetes-infantiles-juveniles", "baterias-plomo-acido-vs-litio-patinetes-infantiles", "bateria plomo vs litio patinete infantil", "Batería de Plomo-Ácido vs Litio en Patinetes Infantiles: Peso y Carga"],
  ["patinetes-infantiles-juveniles", "intermodalidad-patinete-plegable-metro-cercanias", "como combinar patinete ligero con metro tren", "Guía de Intermodalidad: Combinar Patinete Ligero con Metro y Cercanías"],
  ["patinetes-infantiles-juveniles", "legalidad-asiento-patinete-electrico-espana-dgt", "es legal llevar asiento en patinete electrico dgt", "¿Es Legal Llevar Asiento en un Patinete Eléctrico en España (DGT)?"],
  ["patinetes-infantiles-juveniles", "por-que-no-llevar-dos-personas-patinete-electrico", "riesgos llevar dos personas patinete electrico", "Por Qué Nunca Debes Llevar a Dos Personas en un Patinete Eléctrico"],
  ["patinetes-infantiles-juveniles", "cuidar-bateria-patinete-infantil-periodos-sin-uso", "guardar patinete electrico ninos meses sin usar", "Cómo Guardar un Patinete Infantil Meses sin Que Muera la Batería"],
  ["patinetes-infantiles-juveniles", "protecciones-rodilleras-coderas-casco-menores-patinete", "protecciones obligatorias ninos patinete electrico", "Casco, Rodilleras y Muñequeras para Niños en Patinete Eléctrico"],
  ["patinetes-infantiles-juveniles", "como-limitar-velocidad-patinete-desde-app-padres", "como limitar velocidad patinete electrico app", "Cómo Limitar la Velocidad Máxima de un Patinete desde su App Oficial"],
  ["patinetes-infantiles-juveniles", "diferencia-patinete-electrico-urbano-vs-bicicleta-plegable", "patinete electrico vs bicicleta plegable ciudad", "Patinete Eléctrico Ligero vs Bicicleta Plegable para Ir al Trabajo"],

  // Cluster 4: neumaticos-camaras-antipinchazos (20)
  ["neumaticos-camaras-antipinchazos", "tabla-presion-ruedas-patinete-psi-bar-peso", "presion ruedas patinete electrico psi bar peso", "Tabla Exacta de Presión de Ruedas (PSI y Bar) Según Peso y Pulgadas"],
  ["neumaticos-camaras-antipinchazos", "neumaticos-camara-vs-tubeless-vs-ruedas-macizas", "tubeless vs camara vs rueda maciza patinete", "Ruedas con Cámara vs Tubeless con Gel vs Macizas Honeycomb: Ventajas"],
  ["neumaticos-camaras-antipinchazos", "como-cambiar-rueda-camara-8-5-xiaomi-paso-a-paso", "como cambiar camara rueda 8.5 xiaomi paso a paso", "Cómo Cambiar una Rueda o Cámara de 8.5\" en Xiaomi sin Pellizcarla"],
  ["neumaticos-camaras-antipinchazos", "como-reparar-pinchazo-rueda-tubeless-mechas", "como reparar pinchazo tubeless patinete mechas", "Cómo Reparar un Pinchazo en Neumático Tubeless de Patinete con Mechas"],
  ["neumaticos-camaras-antipinchazos", "como-aplicar-liquido-antipinchazos-dosis-correcta", "cuanto liquido antipinchazos echar patinete", "Cómo y Cuánto Líquido Antipinchazos Echar en Ruedas de 8.5\" y 10\""],
  ["neumaticos-camaras-antipinchazos", "que-significan-medidas-neumaticos-8-5x2-60-70-6-5", "medidas neumaticos patinete 8.5x2 60 70 6.5", "Qué Significan las Medidas 8.5x2, 10x2.50 y 60/70-6.5 en Patinetes"],
  ["neumaticos-camaras-antipinchazos", "como-montar-rueda-maciza-patinete-sin-sufrir", "como poner rueda maciza patinete truco agua caliente", "Cómo Instalar una Rueda Maciza Honeycomb en Casa sin Dañar la Llanta"],
  ["neumaticos-camaras-antipinchazos", "por-que-pincho-tanto-rueda-trasera-patinete", "por que pincho tanto patinete electrico llantazo", "Por Qué Pinchas Tan Seguido la Rueda Trasera y Cómo Acabar con los Llantazos"],
  ["neumaticos-camaras-antipinchazos", "por-que-pierde-aire-rueda-tubeless-talon-valvula", "rueda tubeless patinete pierde aire talon valvula", "Por Qué Pierde Aire una Rueda Tubeless por el Talón o la Válvula"],
  ["neumaticos-camaras-antipinchazos", "como-talonar-neumatico-tubeless-patinete-en-casa", "como talonar rueda tubeless patinete electrico", "Cómo Talonar un Neumático Tubeless de Patinete Eléctrico en Casa"],
  ["neumaticos-camaras-antipinchazos", "pasar-ruedas-8-5-a-10-pulgadas-ventajas-inconvenientes", "cambiar ruedas 8.5 a 10 pulgadas patinete", "Convertir un Patinete de 8.5\" a 10\": Ventajas, Kit Necesario y Legalidad"],
  ["neumaticos-camaras-antipinchazos", "como-quitar-aviso-revision-neumaticos-xiaomi", "quitar aviso presion neumaticos pantalla xiaomi", "Cómo Quitar el Aviso de Revisión de Neumáticos en Patinetes Xiaomi"],
  ["neumaticos-camaras-antipinchazos", "cuando-cambiar-cubiertas-desgaste-patinete", "cuando cambiar neumaticos patinete electrico desgaste", "Cada Cuántos Kilómetros Cambiar las Cubiertas de tu Patinete Eléctrico"],
  ["neumaticos-camaras-antipinchazos", "como-usar-prolongador-valvula-sin-perder-aire", "como inflar rueda delantera xiaomi sin perder aire", "Cómo Inflar la Rueda del Motor sin Perder Presión al Desenroscar"],
  ["neumaticos-camaras-antipinchazos", "cuanta-autonomia-quita-rueda-maciza-vs-aire", "ruedas macizas quitan autonomia velocidad patinete", "Cuánta Autonomía y Velocidad Quitan las Ruedas Macizas Frente a Aire"],
  ["neumaticos-camaras-antipinchazos", "valvula-recta-vs-valvula-curva-90-grados-camara", "valvula recta vs curva camara patinete electrico", "Válvula Recta vs Válvula Acodada 90°: Cuál Lleva Cada Patinete"],
  ["neumaticos-camaras-antipinchazos", "como-cambiar-valvula-tubeless-pvr50-patinete", "como cambiar valvula tubeless rota patinete", "Cómo Cambiar una Válvula Tubeless Rota o con Fuga en tu Patinete"],
  ["neumaticos-camaras-antipinchazos", "agarre-ruedas-lisas-vs-mixtas-vs-tacos-mojado", "neumaticos calle vs mixtos tacos lluvia patinete", "Neumáticos de Asfalto vs Mixtos vs Tacos: Agarre Real en Mojado"],
  ["neumaticos-camaras-antipinchazos", "ruido-vibraciones-ruedas-macizas-tornilleria-bateria", "ruedas macizas rompen soldaduras bateria patinete", "¿Dañan las Ruedas Macizas la Batería y la Electrónica por Vibración?"],
  ["neumaticos-camaras-antipinchazos", "reparar-llanta-doblada-patinete-cuando-sustituir", "llanta doblada patinete electrico pierde aire", "Llanta Golpeada o Doblada en Patinete: Cuándo Reparar y Cuándo Cambiar"],

  // Cluster 5: frenos-cargadores-repuestos (28 — error codes, battery, mechanical maintenance!)
  ["frenos-cargadores-repuestos", "codigos-de-error-xiaomi-patinete-guia-completa", "codigos de error patinete xiaomi pitidos", "Códigos de Error en Patinetes Xiaomi: Lista Completa y Soluciones"],
  ["frenos-cargadores-repuestos", "error-14-error-15-patinete-xiaomi-ninebot-solucion", "error 14 error 15 patinete xiaomi ninebot", "Error 14 y Error 15 en Xiaomi y Ninebot: Reparar Acelerador y Freno"],
  ["frenos-cargadores-repuestos", "error-10-error-21-comunicacion-bms-dashboard", "error 10 error 21 patinete xiaomi ninebot", "Error 10 y Error 21 (Comunicación BMS y Panel): Diagnóstico y Arreglo"],
  ["frenos-cargadores-repuestos", "error-11-12-13-18-motor-sensores-hall-patinete", "error 11 12 13 18 patinete electrico motor", "Errores 11, 12, 13 y 18 en Patinete Eléctrico: Fases y Sensores Hall"],
  ["frenos-cargadores-repuestos", "error-24-39-40-voltaje-temperatura-bateria-mosfet", "error 24 39 40 patinete xiaomi bateria temperatura", "Errores 24, 39 y 40: Voltaje Anómalo y Sobretemperatura de Batería"],
  ["frenos-cargadores-repuestos", "codigos-de-error-segway-ninebot-e10-a-e55", "codigos de error segway ninebot tabla", "Códigos de Error Segway-Ninebot (E10 a E55): Significado y Solución"],
  ["frenos-cargadores-repuestos", "codigos-de-error-cecotec-bongo-e1-a-e9", "codigos de error cecotec bongo e1 e2 e3 e4", "Códigos de Error Cecotec Bongo (E1 a E9): Guía de Diagnóstico"],
  ["frenos-cargadores-repuestos", "codigos-de-error-smartgyro-speedway-rockway-k2", "codigos de error smartgyro e01 e02 e06 e07", "Códigos de Error SmartGyro (E01 a E09): Qué Significan y Cómo Actuar"],
  ["frenos-cargadores-repuestos", "codigos-de-error-niu-kqi-kukirin-soluciones", "codigos de error niu kqi kukirin", "Códigos de Error NIU KQi (02, 03, 11, 31) y KuKirin: Soluciones Reales"],
  ["frenos-cargadores-repuestos", "como-alargar-vida-util-bateria-litio-regla-20-80", "como cuidar bateria patinete electrico regla 20 80", "Cómo Alargar la Vida Útil de la Batería del Patinete (Regla 20%–80%)"],
  ["frenos-cargadores-repuestos", "cuanto-tarda-cargar-patinete-segun-amperios-cargador", "cuanto tarda en cargar patinete electrico formula", "Cuánto Tarda en Cargar un Patinete Eléctrico Según Ah y Amperios"],
  ["frenos-cargadores-repuestos", "por-que-patinete-no-enciende-cargador-luz-verde", "patinete electrico no enciende cargador luz verde", "Mi Patinete No Enciende y el Cargador Marca Luz Verde: 7 Causas Reales"],
  ["frenos-cargadores-repuestos", "como-balancear-calibrar-celdas-bateria-bms", "como balancear celdas bateria patinete bms", "Cómo Balancear las Celdas de la Batería y Calibrar el BMS Correctamente"],
  ["frenos-cargadores-repuestos", "seguridad-cargar-bateria-patinete-casa-incendios", "consejos seguridad cargar patinete electrico casa", "Seguridad al Cargar tu Patinete en Casa: Cómo Prevenir Riesgos Eléctricos"],
  ["frenos-cargadores-repuestos", "como-ajustar-freno-disco-mecanico-roza-no-frena", "como ajustar freno de disco patinete electrico", "Cómo Ajustar un Freno de Disco Mecánico que Roza o No Frena Bien"],
  ["frenos-cargadores-repuestos", "como-ajustar-freno-tambor-delantero-ninebot-niu", "como tensar freno tambor ninebot max f2 niu", "Cómo Tensar y Mantener el Freno de Tambor Delantero (Ninebot y NIU)"],
  ["frenos-cargadores-repuestos", "cuando-cambiar-pastillas-freno-purgar-hidraulicos", "como cambiar pastillas freno patinete electrico", "Cuándo Cambiar las Pastillas de Freno y Cómo Purgar Frenos Hidráulicos"],
  ["frenos-cargadores-repuestos", "como-quitar-holgura-crujidos-mastil-plegado", "como quitar holgura mastil patinete electrico", "Cómo Quitar la Holgura y los Crujidos del Mástil y Cierre de Plegado"],
  ["frenos-cargadores-repuestos", "como-saber-si-rodamientos-rueda-estan-gastados", "como cambiar rodamientos rueda patinete electrico", "Cómo Detectar Rodamientos de Rueda Oxidados y Cambiarlos Paso a Paso"],
  ["frenos-cargadores-repuestos", "que-lubricante-usar-patinete-por-que-no-wd40-discos", "que lubricante usar patinete electrico ptfe", "Qué Lubricante Usar en tu Patinete (PTFE vs Grasa) y Dónde Jamás Echarlo"],
  ["frenos-cargadores-repuestos", "que-hacer-si-patinete-se-ha-mojado-agua-dentro", "que hacer si se moja patinete electrico lluvia", "Qué Hacer Paso a Paso si tu Patinete Eléctrico Se Ha Mojado por Dentro"],
  ["frenos-cargadores-repuestos", "calendario-mantenimiento-preventivo-500-1500-3000-km", "mantenimiento preventivo patinete electrico cada km", "Calendario de Mantenimiento Preventivo del Patinete (500, 1.500 y 3.000 km)"],
  ["frenos-cargadores-repuestos", "como-comprobar-voltaje-bateria-cargador-multimetro", "como medir voltaje bateria cargador patinete multimetro", "Cómo Comprobar Voltaje de Batería y Cargador con Multímetro"],
  ["frenos-cargadores-repuestos", "senales-bateria-degradada-vs-fallo-cargador", "como saber si falla bateria o cargador patinete", "Cómo Saber si Falla la Batería, el Puerto de Carga o el Cargador"],
  ["frenos-cargadores-repuestos", "como-almacenar-patinete-vacaciones-invierno", "como guardar patinete electrico mucho tiempo", "Cómo Almacenar el Patinete en Invierno o Vacaciones sin Dañar Celdas"],
  ["frenos-cargadores-repuestos", "fijatornillos-loctite-azul-contra-vibraciones-vmp", "tornillos flojos patinete electrico fijador roscas", "Revisión de Tornillería Crítica y Uso de Fijador de Roscas Azul 243"],
  ["frenos-cargadores-repuestos", "como-enderezar-disco-freno-doblado-patinete", "como enderezar disco freno doblado patinete", "Cómo Enderezar un Disco de Freno Rozado o Doblado en tu Patinete"],
  ["frenos-cargadores-repuestos", "cada-cuantos-ciclos-se-degrada-bateria-patinete", "cuantos ciclos dura bateria litio patinete", "Cuántos Ciclos de Carga Dura una Batería de Patinete y Cuándo Cambiarla"],

  // Cluster 6: cascos-protecciones-visibilidad (16)
  ["cascos-protecciones-visibilidad", "como-elegir-talla-casco-patinete-medir-cabeza", "como medir cabeza talla casco patinete electrico", "Cómo Medir tu Cabeza y Elegir la Talla Exacta de Casco para Patinete"],
  ["cascos-protecciones-visibilidad", "homologaciones-cascos-en1078-nta8776-cpsc-mips", "certificacion casco en 1078 nta 8776 mips", "Certificaciones EN 1078, NTA 8776, CPSC y Sistema MIPS Explicados"],
  ["cascos-protecciones-visibilidad", "es-obligatorio-casco-patinete-electrico-espana", "es obligatorio casco patinete electrico espana", "¿Es Obligatorio el Casco en Patinete Eléctrico en España? Normativa Actual"],
  ["cascos-protecciones-visibilidad", "cuando-caduca-casco-patinete-cuando-cambiarlo", "cuando caduca un casco bicicleta patinete", "Cuándo Caduca un Casco Urbano y Por Qué Cambiarlo tras Cualquier Golpe"],
  ["cascos-protecciones-visibilidad", "como-colocar-pies-tabla-patinete-postura-frenada", "postura correcta pies patinete electrico frenar", "Postura Correcta de Pies en la Tabla para Frenar sin Salir Despedido"],
  ["cascos-protecciones-visibilidad", "tecnica-frenada-emergencia-seco-y-lluvia-patinete", "como frenar emergencia patinete electrico lluvia", "Técnica de Frenada de Emergencia en Patinete: Seco, Lluvia y Pendiente"],
  ["cascos-protecciones-visibilidad", "como-conducir-patinete-adoquines-railes-pasos-cebra", "conducir patinete lluvia pasos cebra railes", "Cómo Circular con Patinete sobre Adoquines, Raíles y Pasos de Cebra Mojados"],
  ["cascos-protecciones-visibilidad", "luxes-vs-lumenes-luces-patinete-corte-stvzo", "diferencia luxes lumenes luz patinete stvzo", "Luxes vs Lúmenes en Luces de Patinete: Por Qué Importa el Haz StVZO"],
  ["cascos-protecciones-visibilidad", "como-senalar-giros-patinete-sin-soltar-manillar", "como senalizar giros patinete electrico seguridad", "Cómo Señalizar Giros en Patinete Eléctrico sin Perder el Equilibrio"],
  ["cascos-protecciones-visibilidad", "visibilidad-nocturna-elementos-reflectantes-vmp", "como hacerse visible de noche en patinete electrico", "Visibilidad Nocturna en Patinete: Luces, Catadióptricos y Ropa Reflectante"],
  ["cascos-protecciones-visibilidad", "equipamiento-invierno-ir-trabajo-patinete-sin-frio", "ropa guantes invierno patinete electrico", "Cómo Equiparte en Invierno y Lluvia para Ir al Trabajo en Patinete"],
  ["cascos-protecciones-visibilidad", "por-que-nunca-soltar-una-mano-manillar-patinete", "peligro conducir patinete con una mano", "Por Qué Soltar Una Mano del Manillar en un Patinete Causa Caídas Graves"],
  ["cascos-protecciones-visibilidad", "como-subir-bordillos-rebajados-rampas-patinete", "como pasar baches bordillos patinete electrico", "Cómo Superar Baches, Juntas de Dilatación y Bordillos sin Caerte"],
  ["cascos-protecciones-visibilidad", "casco-urbano-vs-casco-integral-segun-velocidad", "casco abierto vs integral patinete electrico", "Casco Urbano Abierto vs Casco Integral: Cuál Elegir Según tu Velocidad"],
  ["cascos-protecciones-visibilidad", "mantenimiento-limpieza-almohadillas-casco-led", "como limpiar casco patinete electrico", "Cómo Limpiar el Interior del Casco y Cuidar su Batería LED Integrada"],
  ["cascos-protecciones-visibilidad", "errores-principiantes-conduccion-urbana-patinete", "errores principiantes conducir patinete electrico", "Los 10 Errores de Principiante Más Peligrosos al Conducir un Patinete"],

  // Cluster 7: candados-antirrobo-seguridad (16)
  ["candados-antirrobo-seguridad", "como-atar-patinete-electrico-correctamente-calle", "como atar patinete electrico en la calle sin robo", "Dónde y Cómo Atar tu Patinete Eléctrico para que No lo Roben en 10 s"],
  ["candados-antirrobo-seguridad", "errores-fatales-candar-patinete-por-el-mastil", "por que no atar patinete por el mastil", "Por Qué Atar el Candado Solo al Mástil Permite Robar el Patinete sin Cortarlo"],
  ["candados-antirrobo-seguridad", "seguro-obligatorio-patinete-electrico-espana-guia", "seguro obligatorio patinete electrico espana requisitos", "Seguro Obligatorio para Patinete Eléctrico en España: Coberturas y Precio"],
  ["candados-antirrobo-seguridad", "que-hacer-si-te-roban-patinete-electrico-pasos", "que hacer si me roban el patinete electrico", "Qué Hacer al Instante si Te Roban el Patinete (Número de Serie y Denuncia)"],
  ["candados-antirrobo-seguridad", "donde-encontrar-numero-serie-vin-patinete-electrico", "donde esta numero de serie patinete xiaomi ninebot", "Dónde Encontrar el Número de Serie y Placa VMP de tu Patinete Eléctrico"],
  ["candados-antirrobo-seguridad", "candado-u-lock-vs-plegable-vs-esposas-vs-cadena", "u lock vs candado plegable vs esposas patinete", "U-Lock vs Candado Plegable vs Esposas: Nivel de Seguridad Real"],
  ["candados-antirrobo-seguridad", "sirve-bloqueo-bluetooth-app-contra-robos", "sirve bloqueo motor app xiaomi ninebot robo", "¿Sirve el Bloqueo Electrónico por App para Evitar el Robo del Patinete?"],
  ["candados-antirrobo-seguridad", "como-esconder-airtag-o-gps-en-patinete-electrico", "donde esconder airtag patinete electrico", "Dónde Esconder un AirTag o Localizador GPS en un Patinete Eléctrico"],
  ["candados-antirrobo-seguridad", "certificaciones-seguridad-candados-sold-secure-art", "que es sold secure gold diamond candados", "Certificaciones Sold Secure Gold/Diamond y ART en Candados Antirrobo"],
  ["candados-antirrobo-seguridad", "seguro-hogar-cubre-robo-patinete-electrico", "cubre el seguro de hogar el patinete electrico", "¿Cubre el Seguro de Hogar la Responsabilidad Civil y Robo del Patinete?"],
  ["candados-antirrobo-seguridad", "combinar-dos-candados-estrategia-antirrobo-urbana", "estrategia doble candado patinete electrico", "Estrategia de Doble Seguridad: Cómo Combinar U-Lock y Alarma 113 dB"],
  ["candados-antirrobo-seguridad", "donde-dejar-patinete-trabajo-gimnasio-universidad", "donde aparcar patinete electrico trabajo universidad", "Dónde Aparcar el Patinete con Seguridad en el Trabajo y la Universidad"],
  ["candados-antirrobo-seguridad", "como-prevenir-robo-en-trastero-garaje-comunitario", "evitar robo patinete garaje trastero", "Cómo Proteger tu Patinete Eléctrico en Garajes Comunitarios y Trasteros"],
  ["candados-antirrobo-seguridad", "diferencia-localizador-bluetooth-airtag-vs-gps-sim", "airtag vs localizador gps sim patinete", "AirTag / SmartTag vs Localizador GPS con SIM para Patinetes Eléctricos"],
  ["candados-antirrobo-seguridad", "como-funciona-apple-find-my-segway-ninebot", "como activar apple find my segway ninebot", "Cómo Activar y Usar Apple Find My Integrado en Patinetes Segway-Ninebot"],
  ["candados-antirrobo-seguridad", "mantenimiento-cerradura-candado-llave-atascada", "como lubricar cerradura candado atascado", "Cómo Lubricar la Cerradura del Candado con Grafito para Que No Se Atasque"],
];

// Verify exact raw counts before assembly
const txTotal =
  TOP_RANKINGS.length +
  SINGLE_PRODUCTS.length +
  PRODUCT_TYPES.length +
  BRANDS.length +
  VS_COMPARISONS.length;
if (txTotal !== 170) throw new Error(`TX count mismatch: ${txTotal} !== 170`);
if (INFORMATIONAL.length !== 150) throw new Error(`INFO count mismatch: ${INFORMATIONAL.length} !== 150`);

function trimAtWord(str, maxLen = 156) {
  if (str.length <= maxLen) return str;
  const cut = str.slice(0, maxLen - 1);
  const idx = cut.lastIndexOf(" ");
  return (idx > 80 ? cut.slice(0, idx) : cut).replace(/[,;:\s]+$/, "") + ".";
}

function makeMetaDesc(type, subtype, title, primaryKeyword, models, cluster) {
  const isScooter =
    cluster === "patinetes-urbanos-diarios" ||
    cluster === "patinetes-potentes-suspension" ||
    cluster === "patinetes-infantiles-juveniles";
  if (type === "transactional") {
    const mList = (models || []).slice(0, 2).join(" y ");
    if (subtype === "single-product") {
      const mid = isScooter
        ? "autonomía real Wh, motor en cuestas, pros, contras y rivales en Amazon España y USA/Latam."
        : "materiales, compatibilidad real, pros, contras y alternativas en Amazon España y USA/Latam.";
      return trimAtWord(`Análisis técnico de ${models[0]}: ${mid}`);
    }
    if (subtype === "vs-comparison") {
      const mid = isScooter
        ? "autonomía real, subida de cuestas, suspensión, peso y cuál comprar en Amazon España y USA/Latam."
        : "rendimiento práctico, durabilidad, precio y cuál elegir en Amazon España y USA/Latam.";
      return trimAtWord(`Comparativa directa ${mList}: ${mid}`);
    }
    return trimAtWord(
      `Ranking de ${primaryKeyword}: comparamos ${mList} y más modelos reales en Amazon España y USA/Latam con tabla técnica.`
    );
  }
  return trimAtWord(
    `Guía técnica en español sobre ${primaryKeyword}: datos verificados, tabla práctica, mantenimiento y consejos reales en MiPatinete.top.`
  );
}

// Assemble flat array of items
const allRaw = [];

for (const [cluster, slug, primaryKeyword, title, models] of TOP_RANKINGS) {
  allRaw.push({
    type: "transactional",
    transactionalSubtype: "top-ranking",
    cluster,
    slug,
    primaryKeyword,
    title,
    amazonBrandsModels: models,
    searchIntentSummary: `Ranking pilar comercial de ${primaryKeyword} con comparativa de modelos reales en Amazon`,
  });
}
for (const [cluster, slug, primaryKeyword, title, models] of SINGLE_PRODUCTS) {
  allRaw.push({
    type: "transactional",
    transactionalSubtype: "single-product",
    cluster,
    slug,
    primaryKeyword,
    title,
    amazonBrandsModels: models,
    searchIntentSummary: `Análisis profundo del modelo exacto ${models[0]} en Amazon con ficha técnica, pruebas y rivales`,
  });
}
for (const [cluster, slug, primaryKeyword, title, models] of PRODUCT_TYPES) {
  allRaw.push({
    type: "transactional",
    transactionalSubtype: "product-type",
    cluster,
    slug,
    primaryKeyword,
    title,
    amazonBrandsModels: models,
    searchIntentSummary: `Comparativa comercial por subcategoría específica: ${primaryKeyword} en Amazon`,
  });
}
for (const [cluster, slug, primaryKeyword, title, models] of BRANDS) {
  allRaw.push({
    type: "transactional",
    transactionalSubtype: "brand",
    cluster,
    slug,
    primaryKeyword,
    title,
    amazonBrandsModels: models,
    searchIntentSummary: `Guía comercial de catálogo y gamas de marca: ${primaryKeyword} en Amazon`,
  });
}
for (const [cluster, slug, primaryKeyword, title, models] of VS_COMPARISONS) {
  allRaw.push({
    type: "transactional",
    transactionalSubtype: "vs-comparison",
    cluster,
    slug,
    primaryKeyword,
    title,
    amazonBrandsModels: models,
    searchIntentSummary: `Comparativa directa cara a cara entre ${models.join(" y ")} en Amazon`,
  });
}
for (const [cluster, slug, primaryKeyword, title] of INFORMATIONAL) {
  allRaw.push({
    type: "informational",
    transactionalSubtype: null,
    cluster,
    slug,
    primaryKeyword,
    title,
    amazonBrandsModels: ["Xiaomi Electric Scooter 4 Pro (2nd Gen)", "Xiaomi Portable Electric Air Compressor 2"],
    searchIntentSummary: `Guía informativa técnica y tendencia en español sobre ${primaryKeyword}`,
  });
}

// Mark requiresImage for the exact 20 selected items
let imgCount = 0;
for (const item of allRaw) {
  if (IMAGE_BRIEFS[item.slug]) {
    item.requiresImage = true;
    item.uniqueVisualBrief = IMAGE_BRIEFS[item.slug];
    imgCount++;
  } else {
    item.requiresImage = false;
    item.uniqueVisualBrief = null;
  }
}
if (imgCount !== 20) throw new Error(`Expected 20 matched IMAGE_BRIEFS, matched ${imgCount}`);

// Select Day-1 Active Wave: EXACTLY 64 articles = 8 per each of the 8 clusters
// Must include ALL 20 requiresImage=true items!
const indexedSlugs = new Set();
for (const item of allRaw) {
  if (item.requiresImage) indexedSlugs.add(item.slug);
}

for (const cluster of CLUSTERS) {
  const clusterItems = allRaw.filter((i) => i.cluster === cluster);
  // First add remaining top-rankings / key TX until we have at least 4 TX in cluster
  const currentInCluster = () => clusterItems.filter((i) => indexedSlugs.has(i.slug));
  const txCandidates = clusterItems.filter((i) => i.type === "transactional" && !indexedSlugs.has(i.slug));
  const infoCandidates = clusterItems.filter((i) => i.type === "informational" && !indexedSlugs.has(i.slug));

  // Ensure each cluster gets up to 4-5 TX (counting its image ones) and fills to 8 with INFO
  const targetTxInCluster = Math.max(
    currentInCluster().filter((i) => i.type === "transactional").length,
    4
  );
  for (const cand of txCandidates) {
    if (currentInCluster().filter((i) => i.type === "transactional").length >= targetTxInCluster) break;
    if (currentInCluster().length >= 8) break;
    indexedSlugs.add(cand.slug);
  }
  for (const cand of infoCandidates) {
    if (currentInCluster().length >= 8) break;
    indexedSlugs.add(cand.slug);
  }
  // Safety fill if any cluster had fewer info items
  for (const cand of txCandidates) {
    if (currentInCluster().length >= 8) break;
    if (!indexedSlugs.has(cand.slug)) indexedSlugs.add(cand.slug);
  }
}

if (indexedSlugs.size !== 64) {
  throw new Error(`Expected exactly 64 Day-1 indexed articles, got ${indexedSlugs.size}`);
}

// Separate indexed vs vault
const indexedItems = allRaw.filter((i) => indexedSlugs.has(i.slug));
const vaultItemsRaw = allRaw.filter((i) => !indexedSlugs.has(i.slug));

// Order vault items in Round-Robin across clusters alternating transactional & informational
const txBuckets = new Map(CLUSTERS.map((c) => [c, []]));
const infoBuckets = new Map(CLUSTERS.map((c) => [c, []]));
for (const item of vaultItemsRaw) {
  if (item.type === "transactional") txBuckets.get(item.cluster).push(item);
  else infoBuckets.get(item.cluster).push(item);
}

const vaultOrdered = [];
let wantTx = true;
while (vaultOrdered.length < vaultItemsRaw.length) {
  let addedInPass = false;
  for (const c of CLUSTERS) {
    const primary = wantTx ? txBuckets.get(c) : infoBuckets.get(c);
    const secondary = wantTx ? infoBuckets.get(c) : txBuckets.get(c);
    if (primary.length > 0) {
      vaultOrdered.push(primary.shift());
      addedInPass = true;
    } else if (secondary.length > 0) {
      vaultOrdered.push(secondary.shift());
      addedInPass = true;
    }
    wantTx = !wantTx;
  }
  if (!addedInPass) break;
}

// Build 120 daily release dates starting 2026-12-29 (256 vault items = 2/day + 16 evenly spaced 3rd slots -> ~64/month)
function addDays(iso, days) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const vaultScheduleDates = [];
const totalDays = 120;
const extraSlots = vaultOrdered.length - totalDays * 2; // 16 extra slots over 120 days (every 7.5 days)
const extraDaySet = new Set();
for (let k = 0; k < extraSlots; k++) {
  extraDaySet.add(Math.floor(((k + 0.5) * totalDays) / extraSlots));
}
for (let day = 0; day < totalDays; day++) {
  const dt = addDays(LAUNCH_DATE, day + 1);
  vaultScheduleDates.push(dt);
  vaultScheduleDates.push(dt);
  if (extraDaySet.has(day)) vaultScheduleDates.push(dt);
}

if (vaultScheduleDates.length !== vaultOrdered.length) {
  throw new Error(`Schedule mismatch: ${vaultScheduleDates.length} vs ${vaultOrdered.length}`);
}

// Assign seoStatus & releaseAt
indexedItems.sort((a, b) => {
  if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
  if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
  return a.cluster.localeCompare(b.cluster);
});

const finalPlan = [];
let idCounter = 1;

for (const item of indexedItems) {
  finalPlan.push({
    id: idCounter++,
    type: item.type,
    transactionalSubtype: item.transactionalSubtype,
    cluster: item.cluster,
    slug: item.slug,
    primaryKeyword: item.primaryKeyword,
    secondaryKeywords: [
      ...(item.amazonBrandsModels || []).slice(0, 3).map((m) => m.toLowerCase()),
      "amazon espana",
      "patinete electrico",
    ],
    searchIntentSummary: item.searchIntentSummary,
    title: item.title,
    metaDescription: makeMetaDesc(
      item.type,
      item.transactionalSubtype,
      item.title,
      item.primaryKeyword,
      item.amazonBrandsModels,
      item.cluster
    ),
    relatedClusterSlugs: [],
    amazonBrandsModels: item.amazonBrandsModels,
    minWords: item.type === "transactional" ? 1100 : 850,
    targetWords: item.type === "transactional" ? "1200-1800" : "900-1300",
    requiresImage: item.requiresImage,
    uniqueVisualBrief: item.uniqueVisualBrief,
    seoStatus: "indexed",
    releaseAt: LAUNCH_DATE,
    status: "pending",
  });
}

for (let i = 0; i < vaultOrdered.length; i++) {
  const item = vaultOrdered[i];
  finalPlan.push({
    id: idCounter++,
    type: item.type,
    transactionalSubtype: item.transactionalSubtype,
    cluster: item.cluster,
    slug: item.slug,
    primaryKeyword: item.primaryKeyword,
    secondaryKeywords: [
      ...(item.amazonBrandsModels || []).slice(0, 3).map((m) => m.toLowerCase()),
      "amazon espana",
      "movilidad urbana",
    ],
    searchIntentSummary: item.searchIntentSummary,
    title: item.title,
    metaDescription: makeMetaDesc(
      item.type,
      item.transactionalSubtype,
      item.title,
      item.primaryKeyword,
      item.amazonBrandsModels,
      item.cluster
    ),
    relatedClusterSlugs: [],
    amazonBrandsModels: item.amazonBrandsModels,
    minWords: item.type === "transactional" ? 1100 : 850,
    targetWords: item.type === "transactional" ? "1200-1800" : "900-1300",
    requiresImage: false,
    uniqueVisualBrief: null,
    seoStatus: "vault",
    releaseAt: vaultScheduleDates[i],
    status: "pending",
  });
}

// Populate safe relatedClusterSlugs (ONLY target.releaseAt <= item.releaseAt)
const day1Pillars = finalPlan.filter((p) => p.seoStatus === "indexed" && p.requiresImage);

for (const item of finalPlan) {
  const sameClusterSafe = finalPlan.filter(
    (cand) =>
      cand.slug !== item.slug &&
      cand.cluster === item.cluster &&
      cand.releaseAt <= item.releaseAt
  );
  // Prefer Day-1 pillars first, then most recent earlier items in same cluster
  sameClusterSafe.sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  const rel = [];
  for (const s of sameClusterSafe) {
    if (rel.length >= 4) break;
    rel.push(s.slug);
  }
  for (const p of day1Pillars) {
    if (rel.length >= 5) break;
    if (p.slug !== item.slug && !rel.includes(p.slug)) rel.push(p.slug);
  }
  item.relatedClusterSlugs = rel;
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
const compact = "[\n" + finalPlan.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n";
fs.writeFileSync(OUT_PATH, compact, "utf8");
console.log(`Built ${OUT_PATH} with ${finalPlan.length} unique SEO entries.`);
