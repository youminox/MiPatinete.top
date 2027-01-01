"use client";

import { useEffect, useMemo, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import AmazonProductCard from "@/components/AmazonProductCard";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonVariations,
  formatAmazonFetchedAt,
  type AmazonLiveItem,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
}

export default function AmazonLiveComparisonBlock({
  products,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [itemsMap, setItemsMap] = useState<Record<string, AmazonLiveItem>>({});
  const [searchesMap, setSearchesMap] = useState<
    Record<string, AmazonLiveItem[]>
  >({});
  const [variationsByAsin, setVariationsByAsin] = useState<
    Record<string, AmazonLiveVariation[]>
  >({});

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

  const asinsKey = useMemo(
    () =>
      products
        .map((p) => (p.asinES || "").trim().toUpperCase())
        .filter(Boolean)
        .join(","),
    [products]
  );

  const queriesKey = useMemo(
    () =>
      products
        .map((p) => (p.queryES || p.name || "").trim())
        .filter(Boolean)
        .join("||"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || products.length === 0) return;

    let cancelled = false;
    const asins = asinsKey ? asinsKey.split(",") : [];
    const searchQueries = queriesKey ? queriesKey.split("||") : [];
    const primaryAsin = asins[0] || undefined;

    fetchAmazonBundle({
      asins,
      searchQueries,
      variationAsin: primaryAsin,
      country: "ES",
    }).then(async (res) => {
      if (cancelled) return;
      setItemsMap(res.items);
      setSearchesMap(res.searches);

      if (primaryAsin && res.variations.length > 1) {
        setVariationsByAsin((prev) => ({
          ...prev,
          [primaryAsin]: res.variations,
        }));
      } else if (!primaryAsin && res.live) {
        // Resolve variations for the first matched product when live ES results arrive
        const firstQuery = searchQueries[0];
        const firstMatch = firstQuery ? res.searches[firstQuery]?.[0] : undefined;
        if (firstMatch?.asin) {
          const vRes = await fetchAmazonVariations(firstMatch.asin);
          if (!cancelled && vRes.variations.length > 1) {
            setVariationsByAsin((prev) => ({
              ...prev,
              [firstMatch.asin]: vRes.variations,
            }));
          }
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, products.length, asinsKey, queriesKey]);

  const resolvedRows = useMemo(() => {
    return products.map((product) => {
      const asinKey = (product.asinES || "").trim().toUpperCase();
      const queryKey = (product.queryES || product.name || "").trim();
      const searchHits = searchesMap[queryKey] || [];
      const liveItem =
        (asinKey && itemsMap[asinKey]) || searchHits[0] || null;
      const alternatives = searchHits.filter(
        (hit) => hit.in_stock && hit.asin !== liveItem?.asin
      );
      const effectiveAsin = liveItem?.asin || asinKey;
      const variations = effectiveAsin ? variationsByAsin[effectiveAsin] || [] : [];
      return { product, liveItem, alternatives, variations };
    });
  }, [products, itemsMap, searchesMap, variationsByAsin]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return "";
    const firstWithPrice = resolvedRows.find(
      (r) => r.liveItem?.price_display && r.liveItem?.fetched_at
    );
    return firstWithPrice?.liveItem?.fetched_at
      ? formatAmazonFetchedAt(firstWithPrice.liveItem.fetched_at)
      : "";
  }, [region, resolvedRows]);

  const hasAnyLivePrice =
    region === "ES" &&
    resolvedRows.some((r) => Boolean(r.liveItem?.price_display));

  return (
    <div className="space-y-5">
      {/* View Mode Toggle: Tarjetas / Tabla Comparativa */}
      {products.length >= 2 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#100d0c]/12 bg-[#f6eee9] px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#100d0c]/75">
            <span className="inline-block h-2 w-2 rounded-full bg-[#c8101a]" />
            <span>
              {region === "ES"
                ? hasAnyLivePrice
                  ? "Catálogo conectado a Amazon España (EUR)"
                  : "Enlaces verificados a Amazon España"
                : "Enlaces verificados a Amazon USA / Latam"}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Cambiar vista de productos"
            className="inline-flex rounded-full border border-[#100d0c]/15 bg-white p-1 text-xs font-bold"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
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
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                viewMode === "table"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>
        </div>
      )}

      {viewMode === "cards" ? (
        <div className="space-y-6">
          {resolvedRows.map(({ product, liveItem, alternatives, variations }, idx) => (
            <AmazonProductCard
              key={product.name}
              product={product}
              index={idx}
              region={region}
              liveItem={liveItem}
              alternatives={alternatives}
              variations={variations}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[1.5rem] border border-[#100d0c]/14 bg-white shadow-sm">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead className="bg-[#100d0c] text-[#ece0d8]">
              <tr>
                <th className="px-4 py-3.5 font-mono text-xs uppercase">Modelo</th>
                <th className="px-4 py-3.5 font-mono text-xs uppercase">
                  Puntos clave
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
                  Enlace
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#100d0c]/10">
              {resolvedRows.map(({ product, liveItem }, idx) => {
                const isES = region === "ES";
                const img =
                  isES && (liveItem?.image_medium_url || liveItem?.image_large_url)
                    ? liveItem.image_medium_url || liveItem.image_large_url
                    : null;
                const showPrice = isES && Boolean(liveItem?.price_display);

                return (
                  <tr
                    key={product.name}
                    className="transition-colors hover:bg-[#f6eee9]/60"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        {img && (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                            <img
                              src={img}
                              alt={product.name}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[10px] font-bold text-[#c8101a]">
                              #{idx + 1}
                            </span>
                            {product.badge && (
                              <span className="rounded-full bg-[#c8101a]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#c8101a]">
                                {product.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 font-black text-[#100d0c]">
                            {product.name}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <ul className="space-y-1 text-xs text-[#100d0c]/82">
                        {(product.keySpecs || []).slice(0, 3).map((spec) => (
                          <li key={spec} className="font-mono">
                            • {spec}
                          </li>
                        ))}
                      </ul>
                    </td>

                    <td className="px-4 py-4 text-xs font-semibold text-[#7a4a00]">
                      {product.bestFor}
                    </td>

                    {hasAnyLivePrice && (
                      <td className="px-4 py-4">
                        {showPrice ? (
                          <div className="space-y-1">
                            <div className="flex items-baseline gap-1.5">
                              <span className="font-mono text-base font-black text-[#100d0c]">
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
                            <div className="flex flex-wrap items-center gap-1.5">
                              {typeof liveItem?.savings_percentage === "number" &&
                                liveItem.savings_percentage > 0 && (
                                  <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                                    -{liveItem.savings_percentage}%
                                  </span>
                                )}
                              {liveItem?.in_stock && (
                                <span className="text-[11px] font-bold text-emerald-700">
                                  ✓ En stock
                                </span>
                              )}
                              {liveItem?.is_out_of_stock && (
                                <span className="text-[11px] font-bold text-amber-700">
                                  Sin stock
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-[#100d0c]/55">
                            Ver en Amazon.es
                          </span>
                        )}
                      </td>
                    )}

                    <td className="px-4 py-4 text-right">
                      <AmazonButton
                        queryES={product.queryES}
                        queryUS={product.queryUS}
                        asinES={liveItem?.asin || product.asinES}
                        asinUS={product.asinUS}
                        liveUrl={isES ? liveItem?.detail_page_url : null}
                        regionOverride={region}
                        compact
                        label={isES ? "Ver en Amazon.es" : "Ver en Amazon"}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {latestFetchedAt && (
        <p className="text-right font-mono text-[11px] text-[#100d0c]/55">
          Precios y disponibilidad de Amazon España actualizados el {latestFetchedAt}.
          Pueden variar en el momento de la compra.
        </p>
      )}
    </div>
  );
}
