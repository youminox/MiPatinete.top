"use client";

import { useEffect, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  formatAmazonFetchedAt,
  type AmazonLiveItem,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

interface AmazonProductCardProps {
  product: ArticleProduct;
  index: number;
  region?: AmazonRegion;
  liveItem?: AmazonLiveItem | null;
  alternatives?: AmazonLiveItem[];
  variations?: AmazonLiveVariation[];
}

export default function AmazonProductCard({
  product,
  index,
  region: regionProp,
  liveItem = null,
  alternatives = [],
  variations = [],
}: AmazonProductCardProps) {
  const [detectedRegion, setDetectedRegion] = useState<AmazonRegion>("ES");
  const [selectedVariation, setSelectedVariation] =
    useState<AmazonLiveVariation | null>(null);

  useEffect(() => {
    if (regionProp) return;
    setDetectedRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setDetectedRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, [regionProp]);

  useEffect(() => {
    if (variations.length > 1) {
      setSelectedVariation((prev) => {
        if (prev && variations.some((v) => v.asin === prev.asin)) return prev;
        return variations[0];
      });
    } else {
      setSelectedVariation(null);
    }
  }, [variations]);

  const region = regionProp ?? detectedRegion;
  const isES = region === "ES";

  // Strict Hybrid Mode: live data ONLY when region === "ES"
  const activeUrl =
    isES && selectedVariation?.detail_page_url
      ? selectedVariation.detail_page_url
      : isES && liveItem?.detail_page_url
        ? liveItem.detail_page_url
        : null;

  const activeImage =
    isES && selectedVariation?.image_url
      ? selectedVariation.image_url
      : isES && (liveItem?.image_large_url || liveItem?.image_medium_url)
        ? liveItem?.image_large_url || liveItem?.image_medium_url || null
        : null;

  const activePriceDisplay =
    isES && selectedVariation
      ? selectedVariation.price_display
      : isES && liveItem
        ? liveItem.price_display
        : null;

  const activeListPriceDisplay =
    isES && selectedVariation
      ? selectedVariation.list_price_display
      : isES && liveItem
        ? liveItem.list_price_display
        : null;

  const activeSavingsPct =
    isES && selectedVariation
      ? selectedVariation.savings_percentage
      : isES && liveItem
        ? liveItem.savings_percentage
        : null;

  const activeInStock =
    isES && selectedVariation
      ? selectedVariation.in_stock
      : isES && liveItem
        ? liveItem.in_stock
        : false;

  const activeOutOfStock =
    isES && selectedVariation
      ? selectedVariation.is_out_of_stock
      : isES && liveItem
        ? liveItem.is_out_of_stock
        : false;

  const showLivePrice = isES && Boolean(activePriceDisplay);
  const fetchedLabel =
    showLivePrice && liveItem?.fetched_at
      ? formatAmazonFetchedAt(liveItem.fetched_at)
      : "";

  const inStockAlternatives = isES
    ? alternatives.filter((alt) => alt.in_stock && alt.asin !== liveItem?.asin).slice(0, 3)
    : [];

  return (
    <div
      data-reveal=""
      className="rounded-[1.75rem] border border-[#100d0c]/14 bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-xl sm:p-8"
    >
      <div className="flex flex-col gap-5 border-b border-[#100d0c]/10 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:items-start">
          {/* HD Product Photo in clean white frame when ES live image is available */}
          {activeImage && (
            <a
              href={activeUrl || undefined}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/10 bg-white p-3 shadow-xs sm:h-36 sm:w-36"
            >
              <img
                src={activeImage}
                alt={product.name}
                loading="lazy"
                className="max-h-full max-w-full object-contain transition-transform duration-300 hover:scale-105"
              />
            </a>
          )}

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[#100d0c] px-2.5 font-mono text-xs font-bold text-[#ece0d8]">
                #{index + 1}
              </span>
              {product.badge && (
                <span className="rounded-full bg-[#c8101a]/12 px-3 py-0.5 font-mono text-[11px] font-bold uppercase text-[#c8101a]">
                  {product.badge}
                </span>
              )}
              {showLivePrice && activeInStock && (
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
                  ✓ En stock
                </span>
              )}
              {showLivePrice &&
                typeof activeSavingsPct === "number" &&
                activeSavingsPct > 0 && (
                  <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                    -{activeSavingsPct}%
                  </span>
                )}
            </div>

            <h3 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
              {product.name}
            </h3>
            <p className="text-sm font-bold text-[#7a4a00]">
              Ideal para: {product.bestFor}
            </p>

            {/* Live EUR Pricing Block — STRICTLY ONLY when ES + live + price_display */}
            {showLivePrice && (
              <div className="flex flex-wrap items-baseline gap-2.5 pt-1">
                <span className="font-mono text-2xl font-black text-[#100d0c]">
                  {activePriceDisplay}
                </span>
                {activeListPriceDisplay &&
                  activeListPriceDisplay !== activePriceDisplay && (
                    <span className="font-mono text-sm font-semibold text-[#100d0c]/45 line-through">
                      {activeListPriceDisplay}
                    </span>
                  )}
              </div>
            )}
          </div>
        </div>

        <div className="shrink-0">
          <AmazonButton
            queryES={product.queryES}
            queryUS={product.queryUS}
            asinES={selectedVariation?.asin || liveItem?.asin || product.asinES}
            asinUS={product.asinUS}
            liveUrl={activeUrl}
            regionOverride={region}
            label={
              showLivePrice
                ? `Ver oferta (${activePriceDisplay})`
                : undefined
            }
          />
        </div>
      </div>

      {/* Interactive GetVariations Selector when variations.length > 1 in ES */}
      {isES && variations.length > 1 && (
        <div className="mt-4 rounded-2xl border border-[#100d0c]/10 bg-[#f6eee9]/80 p-3.5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
            Variantes disponibles en Amazon España
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {variations.slice(0, 6).map((v) => {
              const isSelected = selectedVariation?.asin === v.asin;
              return (
                <button
                  key={v.asin}
                  type="button"
                  onClick={() => setSelectedVariation(v)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                    isSelected
                      ? "border-[#c8101a] bg-[#100d0c] text-white"
                      : "border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#c8101a]"
                  }`}
                >
                  <span>{v.label}</span>
                  {v.price_display && (
                    <span className="ml-1.5 font-mono opacity-85">
                      · {v.price_display}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Out-of-stock amber alert + Automatic in-stock alternatives via SearchItems */}
      {activeOutOfStock && (
        <div className="mt-4 rounded-2xl border border-amber-400/60 bg-amber-50 p-4">
          <div className="flex flex-wrap items-center gap-2 text-sm font-black text-amber-900">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-xs text-white">
              !
            </span>
            <span>Temporalmente sin stock en Amazon España</span>
          </div>
          {inStockAlternatives.length > 0 ? (
            <div className="mt-3 space-y-2">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-800">
                Alternativas disponibles ahora mismo en stock:
              </p>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {inStockAlternatives.map((alt) => (
                  <a
                    key={alt.asin}
                    href={alt.detail_page_url || "#"}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-xl border border-amber-300/70 bg-white p-2.5 transition-colors hover:border-[#c8101a]"
                  >
                    {(alt.image_medium_url || alt.image_large_url) && (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1">
                        <img
                          src={alt.image_medium_url || alt.image_large_url || ""}
                          alt={alt.title || "Alternativa en stock"}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs font-bold leading-snug text-[#100d0c]">
                        {alt.title || alt.asin}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5">
                        {alt.price_display && (
                          <span className="font-mono text-xs font-black text-[#c8101a]">
                            {alt.price_display}
                          </span>
                        )}
                        <span className="text-[10px] font-bold text-emerald-700">
                          ✓ En stock
                        </span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-1.5 text-xs text-amber-900/80">
              Puedes comprobar vendedores externos o fechas de reposición directamente en la ficha
              de Amazon España.
            </p>
          )}
        </div>
      )}

      {product.keySpecs && product.keySpecs.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {product.keySpecs.map((spec) => (
            <span
              key={spec}
              className="rounded-xl border border-[#100d0c]/12 bg-[#f6eee9] px-3 py-1.5 font-mono text-xs font-bold text-[#100d0c]"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      <p className="mt-5 text-[16px] leading-relaxed text-[#100d0c]/85">
        {product.analysis}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-900/15 bg-emerald-50/70 p-4">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-900">
            Puntos fuertes
          </p>
          <ul className="mt-2.5 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.pros || []).map((pro) => (
              <li key={pro} className="flex items-start gap-2">
                <span className="font-black text-emerald-700">+</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-rose-900/15 bg-rose-50/60 p-4">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-rose-900">
            Aspectos a mejorar
          </p>
          <ul className="mt-2.5 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.cons || []).map((con) => (
              <li key={con} className="flex items-start gap-2">
                <span className="font-black text-[#c8101a]">−</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/10 pt-4">
        <span className="text-xs font-semibold text-[#100d0c]/60">
          {showLivePrice && fetchedLabel
            ? `Precio y stock de Amazon.es consultados el ${fetchedLabel} (sujetos a cambios).`
            : isES
              ? "Disponibilidad y precio actualizados directamente en Amazon España."
              : "Disponibilidad y precio actualizados directamente en Amazon USA / Latam."}
        </span>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={selectedVariation?.asin || liveItem?.asin || product.asinES}
          asinUS={product.asinUS}
          liveUrl={activeUrl}
          regionOverride={region}
          compact
          label="Consultar disponibilidad"
        />
      </div>
    </div>
  );
}
