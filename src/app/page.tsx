import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelScooterScrollFilm from "@/components/home/RavelScooterScrollFilm";
import RavelScooterShowcaseSection from "@/components/home/RavelScooterShowcaseSection";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";
import ScooterAutonomyCalculator from "@/components/ScooterAutonomyCalculator";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Patinetes Eléctricos, Calculadora de Autonomía y Comparativas`,
  description:
    "Guía especializada en español sobre patinetes eléctricos y movilidad urbana. Calcula tu autonomía real y consumo eléctrico, consulta normativa DGT y compara Xiaomi, Segway-Ninebot, Cecotec, SmartGyro, Navee, NIU y accesorios en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Patinetes Eléctricos, Autonomía Real y Comparativas Amazon`,
    description:
      "Calcula la autonomía real y el coste eléctrico de tu patinete y descubre comparativas verificadas en Amazon España y USA/Latam.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Por qué la autonomía real de un patinete eléctrico es menor que la que anuncia el fabricante?",
    a: "Los fabricantes miden la autonomía en laboratorio con un usuario de 70–75 kg, en terreno totalmente llano, sin viento, con neumáticos recién inflados y a 15 km/h en modo Eco. Al circular a 25 km/h con paradas, repechos o mayor peso, el consumo sube de ~9 Wh/km a 13–18 Wh/km.",
  },
  {
    q: "¿Es obligatorio que el patinete eléctrico esté homologado por la DGT en España?",
    a: "Sí. Todos los VMP vendidos nuevos deben incluir certificado oficial de circulación DGT y placa de marcaje remachada. Además, a partir del 22 de enero de 2027 dejarán de poder circular legalmente por la vía pública los patinetes antiguos sin certificado.",
  },
  {
    q: "¿Cuánto cuesta en electricidad cargar un patinete eléctrico en casa?",
    a: "Una batería estándar de 468 a 551 Wh consume alrededor de 0,54 a 0,63 kWh reales del enchufe (contando pérdidas del cargador). Con una tarifa media de 0,18 €/kWh, una carga completa cuesta unos 0,10 € y recorrer 100 km apenas ronda 0,25 €.",
  },
  {
    q: "¿Qué accesorios son realmente imprescindibles el primer día con un patinete eléctrico?",
    a: "Un casco urbano homologado (EN 1078 / CPSC), un candado en U o de esposas de acero endurecido para atarlo por el triángulo inferior del chasis, y un compresor digital portátil (como el Xiaomi Air Compressor 2) para mantener las ruedas a 45–50 PSI y evitar el 80% de los pinchazos.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel-Style Pinned Scroll-Scrubbed Electric Scooter Film (700svh) + Fixed Wheel Rail */}
      <RavelScooterScrollFilm />

      {/* 2. Ravel-Style 2-Row Showcase + Self-Drawing Continuous Crimson Route Thread */}
      <RavelScooterShowcaseSection />

      {/* 3. Interactive Scooter Autonomy & Electricity Consumption Calculator */}
      <ScooterAutonomyCalculator publishedSlugs={publishedSlugs} />

      {/* 3b. Live Amazon Creators API Showcase (Strict Hybrid ES/US) */}
      <AmazonHomeShowcase />

      {/* 4. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="relative z-10 scroll-mt-24 bg-[#ece0d8] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Rankings y Modelos Estrella · Selección Visual
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Comparativas con foto real.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Los 20 análisis comerciales clave de nuestra guía: rankings pilares y pruebas
                  técnicas de los modelos más vendidos de Xiaomi, Segway-Ninebot, SmartGyro, NIU,
                  Cecotec, neumáticos, cascos, candados y compresores en Amazon.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Ver catálogo completo ({published.length} activas)
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  data-reveal=""
                  className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/55 hover:shadow-xl"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span className="inline-flex rounded-full bg-[#c8101a]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                        {item.transactionalSubtype
                          ? SUBTYPE_LABELS[item.transactionalSubtype]
                          : "Comparativa"}
                      </span>
                      <h3 className="mt-2.5 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-4 text-xs font-black text-[#0a2a9c] group-hover:text-[#c8101a]">
                      Leer análisis →
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. 8 Thematic Mobility Silos / Categories */}
      <section
        id="categorias"
        className="relative z-10 scroll-mt-24 border-t border-[#100d0c]/12 bg-white py-16 sm:py-24"
      >
        <div className="wrap">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Arquitectura de Silos · 8 Categorías Especializadas
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Explora la movilidad eléctrica.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Cada categoría agrupa sus rankings pilares, reseñas de modelos concretos en Amazon,
              guías por marca, comparativas cara a cara y tutoriales técnicos de mantenimiento,
              códigos de error y normativa VMP.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((cluster) => (
              <Link
                key={cluster.id}
                href={`/categoria/${cluster.id}/`}
                data-reveal=""
                className="group flex flex-col justify-between rounded-[1.5rem] border border-[#100d0c]/12 bg-[#f6eee9] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a] hover:bg-white hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{cluster.icon}</span>
                    <span className="rounded-full bg-[#100d0c] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#ece0d8]">
                      {countByCluster.get(cluster.id) || 0} guías
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                    {cluster.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#100d0c]/75">
                    {cluster.description}
                  </p>
                </div>
                <p className="mt-5 text-xs font-black text-[#c8101a]">Entrar al hub →</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Trending Informational Guides */}
      {featuredInfos.length > 0 && (
        <section className="relative z-10 border-t border-[#100d0c]/12 bg-[#ece0d8] py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Tendencias y Mantenimiento VMP
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Guías técnicas sin rodeos.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Normativa DGT y seguro obligatorio, códigos de error Xiaomi/Ninebot, tablas de
                  presión PSI por peso, cuidado de celdas de litio y mecánica práctica paso a paso.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Ver todas las guías
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  data-reveal=""
                  className="group flex flex-col justify-between rounded-[1.5rem] border border-[#100d0c]/12 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#0a2a9c] hover:shadow-lg"
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase text-[#0a2a9c]">
                      {info.readTime}
                    </span>
                    <h3 className="mt-2 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#0a2a9c]">
                      {info.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#100d0c]/75">
                      {info.metaDescription}
                    </p>
                  </div>
                  <p className="mt-4 text-xs font-black text-[#100d0c] group-hover:text-[#0a2a9c]">
                    Leer guía técnica →
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. E-E-A-T Methodology + FAQs */}
      <section className="relative z-10 border-t border-[#100d0c]/12 bg-white py-16 sm:py-24">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <span className="inline-flex rounded-full bg-[#7a4a00] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Metodología Editorial E-E-A-T
            </span>
            <h2 className="ravel-h text-4xl sm:text-5xl">
              Cómo evaluamos cada patinete.
            </h2>
            <p className="text-base leading-relaxed text-[#100d0c]/82">
              En <strong>{SITE_DOMAIN}</strong> contrastamos capacidad real en vatios-hora (Wh),
              par motor en pendiente, homologación VMP en el registro oficial de la DGT, tipo de
              neumático y facilidad de conseguir repuestos en Amazon España y USA/Latinoamérica.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/sobre-nosotros/" className="btn text-base">
                Nuestra metodología
              </Link>
              <Link href="/carlos-eden-lingan-borja/" className="more">
                Sobre el propietario
              </Link>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
              Preguntas Frecuentes sobre Patinetes Eléctricos
            </h3>
            {HOME_FAQS.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-[#100d0c]/12 bg-[#f6eee9] p-5 open:border-[#c8101a]/50 open:bg-white"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-black text-[#100d0c]">
                  <span>{item.q}</span>
                  <span className="text-xl text-[#c8101a] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 border-t border-[#100d0c]/10 pt-3 text-sm leading-relaxed text-[#100d0c]/82">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
