"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  formatAmazonFetchedAt,
  type AmazonLiveItem,
} from "@/lib/amazon-creators-client";

interface FlagshipProduct {
  id: string;
  name: string;
  badge: string;
  bestFor: string;
  specs: string[];
  articleSlug: string;
  fallbackImage: string;
  fallbackAlt: string;
  queryES: string;
  queryUS: string;
}

const FLAGSHIP_PRODUCTS: FlagshipProduct[] = [
  {
    id: "segway-max-g2",
    name: "Segway Ninebot MAX G2 E",
    badge: "Top Doble Suspensión",
    bestFor: "20–45 km diarios, adoquines y máxima comodidad sin mantenimiento",
    specs: [
      "551 Wh · 42–50 km reales",
      "450W / 900W pico trasera",
      '10" Tubeless gel + TCS',
      "Homologado DGT",
    ],
    articleSlug: "segway-ninebot-max-g2",
    fallbackImage: "/images/articles/segway-ninebot-max-g2.webp",
    fallbackAlt: "Patinete eléctrico Segway Ninebot MAX G2 E con doble suspensión",
    queryES: "Segway Ninebot MAX G2 E patinete electrico",
    queryUS: "Segway Ninebot MAX G2 electric scooter",
  },
  {
    id: "xiaomi-4-pro-2nd",
    name: "Xiaomi Electric Scooter 4 Pro (2nd Gen)",
    badge: "Mejor Calidad-Precio",
    bestFor: "Trayectos urbanos de 10–25 km con cuestas moderadas a 48V",
    specs: [
      "468 Wh (48V 10Ah)",
      "400W / 1000W pico",
      '10" Tubeless antipinchazos',
      "Homologado DGT",
    ],
    articleSlug: "xiaomi-electric-scooter-4-pro-2nd-gen",
    fallbackImage: "/images/articles/xiaomi-electric-scooter-4-pro-2nd-gen.webp",
    fallbackAlt: "Patinete eléctrico Xiaomi Electric Scooter 4 Pro 2nd Gen",
    queryES: "Xiaomi Electric Scooter 4 Pro 2nd Gen patinete electrico",
    queryUS: "Xiaomi Electric Scooter 4 Pro electric scooter",
  },
  {
    id: "segway-f2-pro",
    name: "Segway Ninebot F2 Pro E",
    badge: "Urbano + Horquilla Delantera",
    bestFor: "Ciudad irregular, lluvia frecuente y localización Apple Find My",
    specs: [
      "460 Wh · 36–42 km reales",
      "450W / 900W pico",
      "Suspensión delantera 35 mm",
      "Homologado DGT + TCS",
    ],
    articleSlug: "segway-ninebot-f2-pro",
    fallbackImage: "/images/articles/segway-ninebot-f2-pro.webp",
    fallbackAlt: "Patinete eléctrico Segway Ninebot F2 Pro E con suspensión delantera",
    queryES: "Segway Ninebot F2 Pro E patinete electrico",
    queryUS: "Segway Ninebot F2 Pro electric scooter",
  },
  {
    id: "xiaomi-compressor-2",
    name: "Xiaomi Portable Electric Air Compressor 2",
    badge: "Accesorio Imprescindible PSI",
    bestFor: "Mantener 45–50 PSI exactos y evitar el 80% de pinchazos en VMP",
    specs: [
      "Hasta 150 PSI digitales",
      "Parada automática exacta",
      "Batería recargable USB-C",
      "Boquilla rápida anti-fugas",
    ],
    articleSlug: "xiaomi-portable-electric-air-compressor-2",
    fallbackImage: "/images/articles/mejores-infladores-compresores-portatiles-patinete.webp",
    fallbackAlt: "Compresor digital portátil Xiaomi Air Compressor 2 para patinete eléctrico",
    queryES: "Xiaomi Portable Electric Air Compressor 2",
    queryUS: "Xiaomi Portable Electric Air Compressor 2",
  },
];

export default function AmazonHomeShowcase() {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [searchesMap, setSearchesMap] = useState<Record<string, AmazonLiveItem[]>>(
    {}
  );

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  useEffect(() => {
    if (region !== "ES") return;
    let cancelled = false;
    fetchAmazonBundle({
      searchQueries: FLAGSHIP_PRODUCTS.map((p) => p.queryES),
      country: "ES",
    }).then((res) => {
      if (cancelled) return;
      setSearchesMap(res.searches);
    });
    return () => {
      cancelled = true;
    };
  }, [region]);

  const rows = useMemo(() => {
    return FLAGSHIP_PRODUCTS.map((item) => {
      const hits = searchesMap[item.queryES] || [];
      const liveItem = region === "ES" ? hits[0] || null : null;
      const alternatives =
        region === "ES"
          ? hits.filter((h) => h.in_stock && h.asin !== liveItem?.asin).slice(0, 2)
          : [];
      return { item, liveItem, alternatives };
    });
  }, [region, searchesMap]);

  const hasAnyLivePrice =
    region === "ES" && rows.some((r) => Boolean(r.liveItem?.price_display));

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return "";
    const hit = rows.find((r) => r.liveItem?.price_display && r.liveItem?.fetched_at);
    return hit?.liveItem?.fetched_at
      ? formatAmazonFetchedAt(hit.liveItem.fetched_at)
      : "";
  }, [region, rows]);

  return (
    <section
      id="vitrina-amazon"
      className="relative z-10 scroll-mt-24 border-t border-[#100d0c]/12 bg-white py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Selección Estrella en Amazon ·{" "}
              {region === "ES" ? "España (EUR)" : "USA / Latam"}
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Modelos clave verificados.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Los tres patinetes eléctricos homologados DGT que dominan nuestras pruebas
              técnicas junto al compresor digital imprescindible para mantener la presión
              PSI correcta y evitar pinchazos.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Modo de visualización de la vitrina Amazon"
            className="inline-flex rounded-full border border-[#100d0c]/15 bg-[#f6eee9] p-1 text-xs font-bold"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={`rounded-full px-4 py-1.5 transition-colors ${
                viewMode === "cards"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`rounded-full px-4 py-1.5 transition-colors ${
                viewMode === "table"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>
        </div>

        {viewMode === "cards" ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {rows.map(({ item, liveItem, alternatives }) => {
              const isES = region === "ES";
              const livePhoto =
                isES && (liveItem?.image_large_url || liveItem?.image_medium_url)
                  ? liveItem.image_large_url || liveItem.image_medium_url
                  : null;
              const showLivePrice = isES && Boolean(liveItem?.price_display);

              return (
                <article
                  key={item.id}
                  data-reveal=""
                  className="flex flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-[#f6eee9] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/55 hover:bg-white hover:shadow-xl"
                >
                  {/* Clean white frame for live Amazon HD photo; editorial WebP fallback when offline/US */}
                  <div
                    className={`relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden border-b border-[#100d0c]/10 ${
                      livePhoto ? "bg-white p-4" : "bg-[#e0d4ce]"
                    }`}
                  >
                    <img
                      src={livePhoto || item.fallbackImage}
                      alt={item.fallbackAlt}
                      loading="lazy"
                      className={
                        livePhoto
                          ? "max-h-full max-w-full object-contain transition-transform duration-300 hover:scale-105"
                          : "h-full w-full object-cover"
                      }
                    />
                    {showLivePrice &&
                      typeof liveItem?.savings_percentage === "number" &&
                      liveItem.savings_percentage > 0 && (
                        <span className="absolute right-3 top-3 rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white shadow-sm">
                          -{liveItem.savings_percentage}%
                        </span>
                      )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                          {item.badge}
                        </span>
                        {showLivePrice && liveItem?.in_stock && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                            ✓ En stock
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2.5 text-lg font-black leading-snug text-[#100d0c]">
                        {item.name}
                      </h3>
                      <p className="mt-1 text-xs font-semibold leading-relaxed text-[#100d0c]/72">
                        {item.bestFor}
                      </p>

                      {showLivePrice && (
                        <div className="mt-3 flex flex-wrap items-baseline gap-2">
                          <span className="font-mono text-xl font-black text-[#100d0c]">
                            {liveItem?.price_display}
                          </span>
                          {liveItem?.list_price_display &&
                            liveItem.list_price_display !==
                              liveItem.price_display && (
                              <span className="font-mono text-xs text-[#100d0c]/45 line-through">
                                {liveItem.list_price_display}
                              </span>
                            )}
                        </div>
                      )}

                      {isES && liveItem?.is_out_of_stock && (
                        <div className="mt-3 rounded-xl border border-amber-400/60 bg-amber-50 p-2.5 text-[11px] text-amber-900">
                          <p className="font-bold">Temporalmente sin stock</p>
                          {alternatives.length > 0 && (
                            <div className="mt-1.5 space-y-1">
                              {alternatives.map((alt) => (
                                <a
                                  key={alt.asin}
                                  href={alt.detail_page_url || "#"}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  className="block truncate font-semibold text-[#c8101a] underline"
                                >
                                  Alternativa: {alt.title || alt.asin}
                                  {alt.price_display ? ` (${alt.price_display})` : ""}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      <ul className="mt-3 space-y-1 text-xs text-[#100d0c]/80">
                        {item.specs.slice(0, 3).map((spec) => (
                          <li key={spec} className="font-mono">
                            • {spec}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 space-y-2.5 pt-3 border-t border-[#100d0c]/10">
                      <AmazonButton
                        queryES={item.queryES}
                        queryUS={item.queryUS}
                        asinES={liveItem?.asin}
                        liveUrl={isES ? liveItem?.detail_page_url : null}
                        regionOverride={region}
                        compact
                        className="w-full"
                        label={
                          showLivePrice
                            ? `Ver en Amazon.es (${liveItem?.price_display})`
                            : isES
                              ? "Ver en Amazon España"
                              : "Ver en Amazon USA"
                        }
                      />
                      <Link
                        href={`/${item.articleSlug}/`}
                        className="block text-center text-xs font-black text-[#0a2a9c] hover:text-[#c8101a]"
                      >
                        Leer análisis técnico →
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-10 overflow-x-auto rounded-[1.5rem] border border-[#100d0c]/14 bg-white shadow-sm">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead className="bg-[#100d0c] text-[#ece0d8]">
                <tr>
                  <th className="px-4 py-3.5 font-mono text-xs uppercase">
                    Modelo
                  </th>
                  <th className="px-4 py-3.5 font-mono text-xs uppercase">
                    Especificaciones
                  </th>
                  <th className="px-4 py-3.5 font-mono text-xs uppercase">
                    Ideal para
                  </th>
                  {hasAnyLivePrice && (
                    <th className="px-4 py-3.5 font-mono text-xs uppercase">
                      Amazon.es
                    </th>
                  )}
                  <th className="px-4 py-3.5 text-right font-mono text-xs uppercase">
                    Acción
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#100d0c]/10">
                {rows.map(({ item, liveItem }) => {
                  const isES = region === "ES";
                  const livePhoto =
                    isES && (liveItem?.image_medium_url || liveItem?.image_large_url)
                      ? liveItem.image_medium_url || liveItem.image_large_url
                      : null;
                  const showPrice = isES && Boolean(liveItem?.price_display);

                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-[#f6eee9]/60"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#100d0c]/10 bg-white p-1">
                            <img
                              src={livePhoto || item.fallbackImage}
                              alt={item.fallbackAlt}
                              loading="lazy"
                              className={
                                livePhoto
                                  ? "max-h-full max-w-full object-contain"
                                  : "h-full w-full rounded-lg object-cover"
                              }
                            />
                          </div>
                          <div>
                            <span className="rounded-full bg-[#c8101a]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#c8101a]">
                              {item.badge}
                            </span>
                            <p className="mt-0.5 font-black text-[#100d0c]">
                              {item.name}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <ul className="space-y-1 font-mono text-xs text-[#100d0c]/82">
                          {item.specs.slice(0, 3).map((s) => (
                            <li key={s}>• {s}</li>
                          ))}
                        </ul>
                      </td>
                      <td className="px-4 py-4 text-xs font-semibold text-[#100d0c]/75">
                        {item.bestFor}
                      </td>
                      {hasAnyLivePrice && (
                        <td className="px-4 py-4">
                          {showPrice ? (
                            <div className="space-y-1">
                              <span className="font-mono text-base font-black text-[#100d0c]">
                                {liveItem?.price_display}
                              </span>
                              {liveItem?.list_price_display &&
                                liveItem.list_price_display !==
                                  liveItem.price_display && (
                                  <span className="ml-1.5 font-mono text-xs text-[#100d0c]/45 line-through">
                                    {liveItem.list_price_display}
                                  </span>
                                )}
                              {liveItem?.in_stock && (
                                <p className="text-[11px] font-bold text-emerald-700">
                                  ✓ En stock
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-[#100d0c]/55">
                              Ver en Amazon.es
                            </span>
                          )}
                        </td>
                      )}
                      <td className="px-4 py-4 text-right">
                        <div className="flex flex-col items-end gap-1.5">
                          <AmazonButton
                            queryES={item.queryES}
                            queryUS={item.queryUS}
                            asinES={liveItem?.asin}
                            liveUrl={isES ? liveItem?.detail_page_url : null}
                            regionOverride={region}
                            compact
                            label={isES ? "Ver en Amazon.es" : "Ver en Amazon"}
                          />
                          <Link
                            href={`/${item.articleSlug}/`}
                            className="text-[11px] font-black text-[#0a2a9c] hover:text-[#c8101a]"
                          >
                            Análisis →
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {latestFetchedAt && (
          <p className="mt-4 text-right font-mono text-[11px] text-[#100d0c]/55">
            Precios y disponibilidad de Amazon España consultados el {latestFetchedAt}.
            Sujetos a variación en Amazon.es.
          </p>
        )}
      </div>
    </section>
  );
}
