"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import { formatAmazonFetchedAt } from "@/lib/amazon-creators-client";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatRecommendedProduct {
  id?: string;
  asin?: string | null;
  title: string;
  badge?: string | null;
  reason?: string | null;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean;
  live?: boolean;
  region?: AmazonRegion;
  fetched_at?: string | null;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor técnico de MiPatinete.top. Dime tu peso, distancia diaria, si subes cuestas o qué patinete/accesorio buscas y te recomiendo modelos reales en Amazon, presión PSI exacta, códigos de error o autonomía real.";

const INITIAL_SUGGESTIONS = [
  "¿Qué patinete eléctrico homologado DGT recomiendas para subir cuestas con 90 kg?",
  "¿Segway Ninebot MAX G2 o Xiaomi Electric Scooter 4 Ultra?",
  "¿Qué presión PSI llevan las ruedas de 8.5 y 10 pulgadas para evitar pinchazos?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("mipatinete-visitor");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);

    try {
      let vid = localStorage.getItem("mipatinete_visitor_id");
      if (!vid) {
        vid = `mpt-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("mipatinete_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
      window.removeEventListener(REGION_EVENT, onRegion);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function trackProductClick(prod: ChatRecommendedProduct) {
    try {
      const payload = JSON.stringify({
        action: "track_click",
        session_id: sessionId,
        visitor_id: visitorId,
        article_slug: prod.asin || prod.id || "chat-product",
        article_title: prod.title,
        category: "chat_recommended_product",
        target_url: prod.url,
        page_url: window.location.href,
      });
      if (typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        if (navigator.sendBeacon(CHAT_ENDPOINT, blob)) return;
      }
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    } catch {
      // never block navigation
    }
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const activeRegion = detectUserAmazonRegion();
      setRegion(activeRegion);

      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: activeRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        const recProducts: ChatRecommendedProduct[] = Array.isArray(
          data.recommended_products
        )
          ? data.recommended_products
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recProducts,
          },
        ]);
        if (
          Array.isArray(data.suggested_options) &&
          data.suggested_options.length > 0
        ) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este instante. Prueba de nuevo en unos segundos o usa nuestra Calculadora de Autonomía en MiPatinete.top/calculadora-autonomia/.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto, calcula la autonomía real y consumo de tu patinete en MiPatinete.top/calculadora-autonomia/.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-14 items-center gap-2.5 rounded-full bg-[#100d0c] px-5 text-sm font-black text-[#ece0d8] shadow-2xl ring-2 ring-[#c8101a] transition-transform duration-300 hover:scale-105 hover:bg-[#c8101a] hover:text-white"
          aria-label="Abrir asesor de patinetes eléctricos en línea"
        >
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#c8101a]" />
          <span>Asesor MiPatinete IA</span>
        </button>
      ) : (
        <div className="flex h-[560px] w-[min(94vw,410px)] flex-col overflow-hidden rounded-[1.75rem] border border-[#100d0c]/20 bg-[#ece0d8] shadow-2xl">
          <div className="flex items-center justify-between bg-[#100d0c] px-5 py-4 text-[#ece0d8]">
            <div>
              <p className="text-sm font-black tracking-tight text-white">
                Asesor Técnico · MiPatinete.top
              </p>
              <p className="text-[11px] text-[#ece0d8]/70">
                Patinetes DGT, autonomía, presión PSI ·{" "}
                {region === "ES" ? "Amazon ES" : "Amazon US/Latam"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white hover:bg-[#c8101a]"
              aria-label="Cerrar chat"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => {
              const products = m.recommended_products || [];
              const liveTimestamp =
                region === "ES"
                  ? products.find((p) => p.live && p.price_display && p.fetched_at)
                      ?.fetched_at
                  : null;

              return (
                <div key={idx} className="space-y-2">
                  <div
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-2.5 leading-relaxed whitespace-pre-wrap ${
                        m.role === "user"
                          ? "bg-[#c8101a] text-white"
                          : "border border-[#100d0c]/10 bg-white text-[#100d0c]"
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>

                  {m.role === "assistant" && products.length > 0 && (
                    <div className="space-y-2 pl-1">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#100d0c]/60">
                        Productos recomendados en Amazon{" "}
                        {region === "ES" ? "España" : "USA / Latam"}
                      </p>
                      <div className="space-y-2">
                        {products.map((prod, pIdx) => {
                          const canShowLivePrice =
                            region === "ES" &&
                            prod.live === true &&
                            Boolean(prod.price_display);

                          return (
                            <div
                              key={`${prod.asin || prod.id || prod.title}-${pIdx}`}
                              className="flex items-start gap-2.5 rounded-2xl border border-[#100d0c]/12 bg-white p-2.5 shadow-xs"
                            >
                              {prod.image_url && (
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                                  <img
                                    src={prod.image_url}
                                    alt={prod.title}
                                    loading="lazy"
                                    className="max-h-full max-w-full object-contain"
                                  />
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1">
                                  {prod.badge && (
                                    <span className="rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#c8101a]">
                                      {prod.badge}
                                    </span>
                                  )}
                                  {canShowLivePrice &&
                                    typeof prod.savings_percentage === "number" &&
                                    prod.savings_percentage > 0 && (
                                      <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                                        -{prod.savings_percentage}%
                                      </span>
                                    )}
                                  {canShowLivePrice && prod.in_stock && (
                                    <span className="font-mono text-[9px] font-bold text-emerald-700">
                                      ✓ En stock
                                    </span>
                                  )}
                                  {region === "ES" && prod.is_out_of_stock && (
                                    <span className="font-mono text-[9px] font-bold text-amber-700">
                                      Sin stock
                                    </span>
                                  )}
                                </div>

                                <p className="mt-1 line-clamp-2 text-xs font-black leading-snug text-[#100d0c]">
                                  {prod.title}
                                </p>

                                {prod.reason && (
                                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#100d0c]/68">
                                    {prod.reason}
                                  </p>
                                )}

                                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                                  {canShowLivePrice ? (
                                    <div className="flex items-baseline gap-1.5">
                                      <span className="font-mono text-sm font-black text-[#100d0c]">
                                        {prod.price_display}
                                      </span>
                                      {prod.list_price_display &&
                                        prod.list_price_display !==
                                          prod.price_display && (
                                          <span className="font-mono text-[10px] text-[#100d0c]/45 line-through">
                                            {prod.list_price_display}
                                          </span>
                                        )}
                                    </div>
                                  ) : (
                                    <span className="text-[10px] font-semibold text-[#100d0c]/55">
                                      {region === "ES"
                                        ? "Amazon España"
                                        : "Amazon USA / Latam"}
                                    </span>
                                  )}

                                  <a
                                    href={prod.url}
                                    target="_blank"
                                    rel="nofollow sponsored noopener noreferrer"
                                    onClick={() => trackProductClick(prod)}
                                    className="inline-flex items-center gap-1 rounded-full bg-[#c8101a] px-3 py-1 text-[11px] font-black text-white transition-colors hover:bg-[#a90c15]"
                                  >
                                    <span>Ver en Amazon</span>
                                    <span aria-hidden="true">↗</span>
                                  </a>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {liveTimestamp && (
                        <p className="font-mono text-[9px] text-[#100d0c]/50">
                          Precio Amazon.es consultado el{" "}
                          {formatAmazonFetchedAt(liveTimestamp)} (puede variar).
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#100d0c]/10 bg-white px-4 py-2 text-xs font-bold text-[#100d0c]/60">
                  Consultando fichas técnicas y modelos...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#100d0c]/10 bg-[#f6eee9] px-3 py-2">
              {suggestions.slice(0, 2).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="rounded-full border border-[#100d0c]/15 bg-white px-3 py-1 text-left text-[11px] font-bold text-[#100d0c] transition-colors hover:border-[#c8101a] hover:text-[#c8101a]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#100d0c]/12 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregunta sobre modelos, autonomía o averías..."
              className="flex-1 rounded-full border border-[#100d0c]/20 bg-[#f8f3f0] px-4 py-2.5 text-sm font-semibold text-[#100d0c] placeholder:text-[#100d0c]/45 focus:border-[#c8101a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#c8101a] px-4 text-xs font-black text-white transition-colors hover:bg-[#a90c15] disabled:opacity-45"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
