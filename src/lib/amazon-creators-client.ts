"use client";

import { AMAZON_TAG_ES, type AmazonRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonLiveVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: AmazonRegion;
  partnerTag?: string;
}

export interface AmazonBundleResult {
  live: boolean;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
  reason?: string;
}

const CACHE_TTL_MS = 15 * 60 * 1000;
const ASIN_RE = /^[A-Z0-9]{10}$/;

const memoryCache = new Map<string, { data: unknown; expiresAt: number }>();
const inflightMap = new Map<string, Promise<unknown>>();

export function cleanAmazonSearchKeyword(raw: string): string {
  return raw
    .replace(/\bamazon(\.es|\.com)?\b/gi, " ")
    .replace(/\bespa[nñ]a\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

function getCached<T>(key: string): T | null {
  const hit = memoryCache.get(key);
  if (!hit) return null;
  if (hit.expiresAt < Date.now()) {
    memoryCache.delete(key);
    return null;
  }
  return hit.data as T;
}

function setCached<T>(key: string, data: T): void {
  memoryCache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

async function fetchJsonDedup<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const cached = getCached<T>(key);
  if (cached) return cached;

  const inflight = inflightMap.get(key);
  if (inflight) return inflight as Promise<T>;

  const promise = fetcher()
    .then((res) => {
      setCached(key, res);
      return res;
    })
    .finally(() => {
      inflightMap.delete(key);
    });

  inflightMap.set(key, promise);
  return promise;
}

async function postAmazonEndpoint(
  payload: Record<string, unknown>,
  timeoutMs = 8000
): Promise<Record<string, unknown> | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchAmazonBundle(
  req: AmazonBundleRequest
): Promise<AmazonBundleResult> {
  const country: AmazonRegion = req.country === "US" ? "US" : "ES";
  const empty: AmazonBundleResult = {
    live: false,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };

  // Strict Hybrid Mode: Creators API live enrichment operates exclusively in ES
  if (country !== "ES") {
    return empty;
  }

  const partnerTag = req.partnerTag || AMAZON_TAG_ES;
  const uniqueAsins = Array.from(
    new Set(
      (req.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );

  // Map original query -> cleaned keyword for higher SearchItems accuracy
  const rawQueries = Array.from(
    new Set((req.searchQueries || []).map((q) => String(q || "").trim()).filter(Boolean))
  );
  const cleanedToOriginals = new Map<string, string[]>();
  for (const orig of rawQueries) {
    const cleaned = cleanAmazonSearchKeyword(orig) || orig;
    const list = cleanedToOriginals.get(cleaned) || [];
    list.push(orig);
    cleanedToOriginals.set(cleaned, list);
  }
  const uniqueCleanedQueries = Array.from(cleanedToOriginals.keys());

  const variationAsin =
    req.variationAsin && ASIN_RE.test(req.variationAsin.trim().toUpperCase())
      ? req.variationAsin.trim().toUpperCase()
      : "";

  if (
    uniqueAsins.length === 0 &&
    uniqueCleanedQueries.length === 0 &&
    !variationAsin
  ) {
    return empty;
  }

  const asinChunks = uniqueAsins.length > 0 ? chunkArray(uniqueAsins, 10) : [[]];
  const queryChunks =
    uniqueCleanedQueries.length > 0 ? chunkArray(uniqueCleanedQueries, 6) : [[]];
  const totalCalls = Math.max(asinChunks.length, queryChunks.length);

  const mergedItems: Record<string, AmazonLiveItem> = {};
  const mergedSearches: Record<string, AmazonLiveItem[]> = {};
  let mergedVariations: AmazonLiveVariation[] = [];
  let mergedDimensions: string[] = [];
  let anyLive = false;
  let lastReason: string | undefined;

  const jobs: Promise<void>[] = [];
  for (let i = 0; i < totalCalls; i++) {
    const chunkAsins = asinChunks[i] || [];
    const chunkQueries = queryChunks[i] || [];
    const chunkVarAsin = i === 0 ? variationAsin : "";

    const cacheKey = JSON.stringify({
      t: "bundle",
      c: country,
      tag: partnerTag,
      a: chunkAsins,
      q: chunkQueries,
      v: chunkVarAsin,
    });

    jobs.push(
      fetchJsonDedup(cacheKey, async () => {
        const data = await postAmazonEndpoint({
          action: "bundle",
          country,
          partner_tag: partnerTag,
          asins: chunkAsins,
          search_queries: chunkQueries,
          variation_asin: chunkVarAsin || undefined,
        });
        return data;
      }).then((data) => {
        if (!data || data.ok !== true) return;
        if (data.live === true) anyLive = true;
        if (typeof data.reason === "string" && !lastReason) {
          lastReason = data.reason;
        }
        const itemsObj = (data.items || {}) as Record<string, AmazonLiveItem>;
        for (const [k, v] of Object.entries(itemsObj)) {
          mergedItems[k.toUpperCase()] = v;
        }
        const searchesObj = (data.searches || {}) as Record<
          string,
          AmazonLiveItem[]
        >;
        for (const [cleanedKey, arr] of Object.entries(searchesObj)) {
          const list = Array.isArray(arr) ? arr : [];
          mergedSearches[cleanedKey] = list;
          const originals = cleanedToOriginals.get(cleanedKey) || [];
          for (const orig of originals) {
            mergedSearches[orig] = list;
          }
        }
        if (Array.isArray(data.variations) && data.variations.length > 0) {
          mergedVariations = data.variations as AmazonLiveVariation[];
        }
        if (Array.isArray(data.dimensions) && data.dimensions.length > 0) {
          mergedDimensions = data.dimensions as string[];
        }
      })
    );
  }

  await Promise.all(jobs);

  return {
    live: anyLive,
    items: mergedItems,
    searches: mergedSearches,
    dimensions: mergedDimensions,
    variations: mergedVariations,
    reason: anyLive ? undefined : lastReason,
  };
}

export async function fetchAmazonSearch(
  keywords: string,
  limit = 3,
  partnerTag = AMAZON_TAG_ES
): Promise<AmazonLiveItem[]> {
  const cleaned = cleanAmazonSearchKeyword(keywords);
  if (!cleaned) return [];
  const cacheKey = JSON.stringify({ t: "search", q: cleaned, limit, tag: partnerTag });
  return fetchJsonDedup(cacheKey, async () => {
    const data = await postAmazonEndpoint({
      action: "search",
      country: "ES",
      partner_tag: partnerTag,
      keywords: cleaned,
      limit,
    });
    if (!data || data.ok !== true || !Array.isArray(data.results)) return [];
    return data.results as AmazonLiveItem[];
  });
}

export async function fetchAmazonVariations(
  asin: string,
  partnerTag = AMAZON_TAG_ES
): Promise<{ dimensions: string[]; variations: AmazonLiveVariation[] }> {
  const cleanAsin = String(asin || "").trim().toUpperCase();
  if (!ASIN_RE.test(cleanAsin)) return { dimensions: [], variations: [] };
  const cacheKey = JSON.stringify({ t: "variations", asin: cleanAsin, tag: partnerTag });
  return fetchJsonDedup(cacheKey, async () => {
    const data = await postAmazonEndpoint({
      action: "variations",
      country: "ES",
      partner_tag: partnerTag,
      asin: cleanAsin,
    });
    if (!data || data.ok !== true) return { dimensions: [], variations: [] };
    return {
      dimensions: Array.isArray(data.dimensions) ? (data.dimensions as string[]) : [],
      variations: Array.isArray(data.variations)
        ? (data.variations as AmazonLiveVariation[])
        : [],
    };
  });
}

export function formatAmazonFetchedAt(iso?: string | null): string {
  if (!iso) return "";
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return "";
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(dt);
  } catch {
    return "";
  }
}
