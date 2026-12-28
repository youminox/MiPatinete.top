export const SITE_DOMAIN = "MiPatinete.top";
export const SITE_NAME = "MiPatinete.top";
export const SITE_URL = "https://mipatinete.top";
export const SITE_TAGLINE =
  "Guía de Patinetes Eléctricos, Calculadora de Autonomía y Comparativas Amazon";
export const LAUNCH_DATE_ISO = "2026-12-28";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const ITEMS_PER_HUB_PAGE = 24;

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialUrl: "https://charlielingan.com",
} as const;

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  badge: string;
  description: string;
  seoIntro: string;
  faqs: { question: string; answer: string }[];
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "patinetes-urbanos-diarios",
    name: "Patinetes Eléctricos Urbanos y Diarios",
    shortName: "Urbanos Diarios",
    icon: "🛴",
    badge: "Commuters Homologados DGT",
    description:
      "Análisis y rankings de patinetes eléctricos ligeros, plegables y homologados DGT para el día a día en ciudad: Xiaomi Scooter 4 y 5, Segway-Ninebot E2 y F2, NIU KQi y Navee.",
    seoIntro:
      "Comparamos el rendimiento real en ciudad de los patinetes urbanos más vendidos en Amazon España y USA/Latam: peso plegado para subir escaleras o metro, certificación VMP DGT, respuesta en carriles bici y relación calidad-precio.",
    faqs: [
      {
        question: "¿Qué potencia nominal necesita un patinete eléctrico urbano diario?",
        answer:
          "Para trayectos llanos o con ligeros repechos, un motor de 300W a 350W nominales (con picos de 600W–700W) ofrece aceleración progresiva y buena eficiencia de batería. Si pesas más de 85 kg o afrontas cuestas frecuentes, conviene subir a 400W–500W nominales con picos de 800W–1000W.",
      },
      {
        question: "¿Cómo compruebo si un patinete urbano está homologado por la DGT en España?",
        answer:
          "Debe incluir una placa de marcaje metálica remachada en el chasis con número de certificado VMP y figurar en el listado oficial de marcas y modelos certificados de la Dirección General de Tráfico (dgt.es), además de llevar certificado de circulación impreso.",
      },
    ],
  },
  {
    id: "patinetes-potentes-suspension",
    name: "Patinetes con Doble Suspensión y Cuestas",
    shortName: "Potentes y Suspensión",
    icon: "⚡",
    badge: "Gran Autonomía y Cuestas",
    description:
      "Patinetes eléctricos con suspensión hidráulica o de muelles, gran batería de 550–1000 Wh, tracción trasera o doble motor para subir pendientes pronunciadas y usuarios de más de 100 kg.",
    seoIntro:
      "Evaluamos modelos pensados para rutas largas, adoquines y desniveles exigentes: Segway Ninebot MAX G2, Xiaomi 4 Ultra y 5 Max, SmartGyro Speedway/Crossover, Cecotec Bongo Y65/GS65, Navee S65 y KuKirin G2.",
    faqs: [
      {
        question: "¿Merece la pena la doble suspensión frente a ruedas de 10 pulgadas sin amortiguación?",
        answer:
          "Sí si recorres más de 8–10 km diarios o pasas por adoquines, tapas de alcantarilla y asfalto roto. La doble suspensión hidráulica o de elastómeros absorbe impactos continuos que ni siquiera unos neumáticos tubeless de 10 pulgadas consiguen filtrar solos.",
      },
      {
        question: "¿Qué autonomía real ofrecen los patinetes de gran batería?",
        answer:
          "Un patinete de 550 Wh como el Segway MAX G2 homologa 70 km en laboratorio, pero a 25 km/h con 80 kg de carga suele rendir entre 42 y 52 km reales. Usa nuestra calculadora para estimar tu autonomía exacta según peso, velocidad y desnivel.",
      },
    ],
  },
  {
    id: "patinetes-infantiles-juveniles",
    name: "Patinetes Infantiles, Juveniles y Ultraligeros",
    shortName: "Infantiles y Ligeros",
    icon: "🎯",
    badge: "Niños, Jóvenes y Última Milla",
    description:
      "Guías de patinetes eléctricos seguros con limitador de velocidad para niños y adolescentes (Segway Ninebot C2, Zing, Razor) y commuters compactos ultraligeros para tren y autobús.",
    seoIntro:
      "Seleccionamos los modelos más seguros y manejables según edad, estatura y peso: aceleración suave, modos limitados a 12–16 km/h para menores en recintos privados o carriles permitidos y pesos por debajo de 14 kg para última milla.",
    faqs: [
      {
        question: "¿A partir de qué edad se puede circular en patinete eléctrico por la vía pública?",
        answer:
          "En España la edad mínima depende de la ordenanza municipal y la normativa estatal VMP (generalmente 15 o 16 años en vía pública). Los modelos infantiles de 12–16 km/h están diseñados para uso recreativo supervisado en zonas privadas o parques cerrados al tráfico.",
      },
      {
        question: "¿Cuánto pesa un patinete eléctrico realmente fácil de subir por escaleras?",
        answer:
          "Por debajo de 15 kg resulta manejable con una mano durante tramos cortos; entre 15 y 18 kg es el equilibrio estándar urbano; por encima de 22 kg (modelos con doble suspensión y gran batería) conviene disponer de ascensor o garaje a pie de calle.",
      },
    ],
  },
  {
    id: "neumaticos-camaras-antipinchazos",
    name: "Neumáticos, Cámaras y Compresores",
    shortName: "Neumáticos y Aire",
    icon: "🛞",
    badge: "Antipinchazos y Presión PSI",
    description:
      "Cubiertas CST reforzadas, neumáticos tubeless de 10 pulgadas con gel autorreparable, ruedas macizas honeycomb Ulip, líquido sellador Slime y compresores portátiles digitales.",
    seoIntro:
      "Los pinchazos y la baja presión son la causa número uno de averías y pérdida de autonomía en VMP. Aquí comparamos las mejores cubiertas, cámaras, selladores y bombas eléctricas digitales junto con tablas exactas de presión PSI/Bar.",
    faqs: [
      {
        question: "¿Qué es mejor: neumático tubeless con gel o rueda maciza honeycomb?",
        answer:
          "El neumático tubeless de 10 pulgadas con gel autorreparable ofrece mucho mejor agarre en mojado, menos vibraciones sobre la electrónica y menor consumo de batería. La rueda maciza honeycomb solo compensa si circulas por zonas con cristales o pinchos constantes y priorizas cero pinchazos.",
      },
      {
        question: "¿Cada cuánto debo revisar la presión de las ruedas del patinete eléctrico?",
        answer:
          "Al menos una vez cada 2 a 3 semanas con un compresor digital portátil como el Xiaomi Air Compressor 2. Al tener cámaras muy pequeñas, perder apenas 0,5 bar reduce el confort y dispara el riesgo de llantazo.",
      },
    ],
  },
  {
    id: "frenos-cargadores-repuestos",
    name: "Frenos, Cargadores, Baterías y Repuestos",
    shortName: "Frenos y Repuestos",
    icon: "🔧",
    badge: "Mantenimiento y Diagnóstico",
    description:
      "Cargadores 42V 2A y 54.6V compatibles, kits de freno hidráulico XTech HB-100, pastillas cerámicas, discos, guardabarros reforzados y guías de códigos de error y reparación.",
    seoIntro:
      "Todo lo necesario para mantener tu patinete eléctrico en estado óptimo durante miles de kilómetros: recambios compatibles verificados en Amazon, ajuste de frenos, eliminación de holgura del mástil y diagnóstico paso a paso de códigos de error.",
    faqs: [
      {
        question: "¿Puedo usar cualquier cargador de 42V en mi patinete Xiaomi o Ninebot?",
        answer:
          "No basta con el voltaje: debes verificar que la batería sea de 36V nominales (carga a 42V), comprobar el tipo exacto de conector (RCA de 8 mm, GX16 de 3 pines o DC redondo) y respetar la polaridad y amperaje seguro recomendado (habitualmente 1.7A–2A).",
      },
      {
        question: "¿Qué pastillas de freno frenan mejor en un patinete eléctrico urbano?",
        answer:
          "Las pastillas semimetálicas o cerámicas ofrecen excelente mordida en frío y menor ruido en lluvia que las sinterizadas puras, además de desgastar menos los discos finos de 110–140 mm habituales en patinetes.",
      },
    ],
  },
  {
    id: "cascos-protecciones-visibilidad",
    name: "Cascos, Protecciones y Visibilidad Nocturna",
    shortName: "Cascos y Luces",
    icon: "🪖",
    badge: "Seguridad Vial Certificada",
    description:
      "Cascos urbanos homologados EN 1078, cascos con luz LED e intermitentes (Abus, Lumos, LIVALL, Closca, Xiaomi), guantes protectores y focos delanteros anti-deslumbramiento.",
    seoIntro:
      "Circular a 25 km/h entre tráfico urbano exige protección craneal certificada y visibilidad 360 grados. Analizamos los cascos más cómodos y seguros en Amazon, luces recargables USB-C y equipamiento para invierno y lluvia.",
    faqs: [
      {
        question: "¿Qué homologación debe llevar un casco para patinete eléctrico?",
        answer:
          "En Europa busca la certificación EN 1078 (o NTA 8776 para mayor cobertura de velocidad) y en América la normativa CPSC / ASTM F1492. Si el casco incorpora sistema MIPS, añade protección adicional frente a impactos rotacionales.",
      },
      {
        question: "¿Son útiles los cascos con intermitentes integrados?",
        answer:
          "Sí, porque están situados a la altura de los ojos de los conductores de coche y permiten señalizar giros mediante mando en el manillar sin soltar nunca las manos del patinete.",
      },
    ],
  },
  {
    id: "candados-antirrobo-seguridad",
    name: "Candados Antirrobo, Alarmas y GPS",
    shortName: "Candados y Antirrobo",
    icon: "🔒",
    badge: "Protección Real en Calle",
    description:
      "Candados en U de acero endurecido (Kryptonite, Rockbros), candados tipo esposas Master Lock Street Cuff, plegables Abus Bordo, alarmas 113 dB y soportes ocultos AirTag.",
    seoIntro:
      "Un patinete eléctrico mal atado se roba en menos de diez segundos deslizándolo por el mástil. Comparamos los candados que realmente resisten cizallas, el punto de anclaje correcto y sistemas complementarios de alarma y rastreo.",
    faqs: [
      {
        question: "¿Cuál es el tipo de candado más seguro para atar un patinete eléctrico?",
        answer:
          "Los candados en U (U-Lock) de acero endurecido de 13–16 mm (como Kryptonite Evolution), los candados plegables de eslabones gruesos (Abus Bordo) y las esposas de acero (Master Lock Street Cuff) son los más recomendables. Evita cables finos de acero trenzado.",
      },
      {
        question: "¿Dónde se debe pasar el candado para que no saquen el patinete?",
        answer:
          "Siempre por el triángulo inferior que une el tubo del mástil con la base (cuello del chasis) o a través de un brazo de suspensión cerrado, nunca únicamente por la parte alta del mástil donde basta desmontar 4 tornillos del manillar.",
      },
    ],
  },
  {
    id: "accesorios-transporte-normativa",
    name: "Accesorios, Normativa DGT y Autonomía",
    shortName: "Accesorios y DGT",
    icon: "📋",
    badge: "Equipamiento y Ley VMP",
    description:
      "Bolsas rígidas EVA de manillar, soportes de móvil antivibración, espejos retrovisores, guías actualizadas sobre normativa DGT 2026–2027, seguro obligatorio y cálculo de autonomía.",
    seoIntro:
      "Reunimos los accesorios prácticos que mejoran cada trayecto diario junto con nuestras guías informativas más buscadas sobre normativa DGT, seguro obligatorio de responsabilidad civil, transporte intermodal y eficiencia energética.",
    faqs: [
      {
        question: "¿Qué pasa en enero de 2027 con los patinetes eléctricos sin certificado DGT en España?",
        answer:
          "A partir del 22 de enero de 2027 finaliza el periodo transitorio en España: únicamente podrán circular por vías públicas los VMP que dispongan de certificado oficial de circulación DGT y placa de marcaje homologada.",
      },
      {
        question: "¿Qué capacidad de bolsa de manillar EVA conviene llevar sin afectar la dirección?",
        answer:
          "Una bolsa rígida impermeable de 2 a 3 litros permite llevar el cargador, un compresor compacto o candado ligero sin añadir peso excesivo a la dirección ni entorpecer el plegado.",
      },
    ],
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
