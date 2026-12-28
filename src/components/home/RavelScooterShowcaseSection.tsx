"use client";

import { useEffect, useRef } from "react";
import { scrollToCalculator } from "@/lib/chat-constants";

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export default function RavelScooterShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const visual1Ref = useRef<HTMLDivElement | null>(null);
  const visual2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!section || !path || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;
    let secTop = 0;
    let secHeight = 1;
    let rafId = 0;

    function buildThread() {
      if (!section || !path || !svg || !visual1Ref.current || !visual2Ref.current) return;
      const rect = section.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      secTop = rect.top + window.scrollY;
      secHeight = Math.max(1, H);

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const strokeW = Math.max(5, W * 0.0065);
      path.setAttribute("stroke-width", strokeW.toFixed(2));

      const isMobile = W <= 760;
      const startX = isMobile ? W - 9 : W - 26;

      const r1 = visual1Ref.current.getBoundingClientRect();
      const r2 = visual2Ref.current.getBoundingClientRect();
      const p1 = { x: r1.left - rect.left + r1.width / 2, y: r1.top - rect.top + r1.height / 2 };
      const p2 = { x: r2.left - rect.left + r2.width / 2, y: r2.top - rect.top + r2.height / 2 };

      const pts: { x: number; y: number }[] = isMobile
        ? [
            { x: startX, y: 0 },
            p1,
            { x: startX, y: p1.y + (p2.y - p1.y) * 0.45 },
            p2,
            { x: startX, y: H },
          ]
        : [
            { x: startX, y: 0 },
            p1,
            p2,
            { x: W * 0.5, y: H },
          ];

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const m = (b.y - a.y) * 0.55;
        d += ` C ${a.x.toFixed(1)} ${(a.y + m).toFixed(1)}, ${b.x.toFixed(1)} ${(b.y - m).toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }

      path.setAttribute("d", d);
      totalLen = path.getTotalLength();
      path.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
      } else {
        updateDash();
      }
    }

    function updateDash() {
      if (!path || totalLen <= 0) return;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const prog = clamp((window.scrollY + window.innerHeight * 0.72 - secTop) / secHeight, 0, 1);
      path.style.strokeDashoffset = `${(totalLen * (1 - prog)).toFixed(1)}`;
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateDash);
    }

    buildThread();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildThread, { passive: true });
    window.addEventListener("load", buildThread, { passive: true });
    document.fonts?.ready.then(buildThread).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildThread);
      window.removeEventListener("load", buildThread);
    };
  }, []);

  return (
    <section id="patinetes" ref={sectionRef}>
      {/* Self-drawing Continuous Crimson Route Thread */}
      <svg id="yarn" ref={svgRef} aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="patinetes-inner">
        <h2
          className="ravel-h"
          style={{ fontSize: "clamp(46px, 8.6vw, 160px)" }}
        >
          Dos estilos.
          <br />
          Una misma ruta.
        </h2>

        {/* Row 1: El Urbano Ligero */}
        <article id="urbano-ligero" className="row">
          <div ref={visual1Ref} className="row-visual">
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración técnica de patinete eléctrico urbano ligero plegable de 15 kg homologado DGT con batería integrada y freno de disco"
            >
              <rect x="44" y="88" width="512" height="424" rx="34" fill="#f7efe8" stroke="#100d0c" strokeWidth="5" />
              <line x1="88" y1="430" x2="512" y2="430" stroke="#100d0c" strokeWidth="3" strokeDasharray="12 10" strokeOpacity="0.25" />

              {/* Compact Urban Commuter Scooter */}
              <g transform="translate(300 390)">
                <circle cx="-138" cy="0" r="44" fill="#100d0c" />
                <circle cx="-138" cy="0" r="24" fill="none" stroke="#c8101a" strokeWidth="5" />
                <circle cx="-138" cy="0" r="9" fill="#ece0d8" />

                <circle cx="142" cy="0" r="44" fill="#100d0c" />
                <circle cx="142" cy="0" r="24" fill="none" stroke="#0a2a9c" strokeWidth="5" />
                <circle cx="142" cy="0" r="9" fill="#ece0d8" />

                {/* Slim Aluminum Deck */}
                <rect x="-132" y="-16" width="232" height="22" rx="11" fill="#100d0c" />
                <rect x="-98" y="-10" width="128" height="8" rx="4" fill="#0a2a9c" />

                {/* Folding Hinge & Stem */}
                <path d="M95 -4 L132 -46 L94 -248" fill="none" stroke="#100d0c" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="122" cy="-54" r="10" fill="#c8101a" />
                <line x1="132" y1="-46" x2="142" y2="0" stroke="#100d0c" strokeWidth="11" strokeLinecap="round" />
                {/* Handlebar & Display */}
                <line x1="60" y1="-248" x2="130" y2="-248" stroke="#100d0c" strokeWidth="14" strokeLinecap="round" />
                <circle cx="122" cy="-244" r="7" fill="#ffffff" stroke="#100d0c" strokeWidth="2" />
                {/* Rear Fender & Brake Light */}
                <path d="M-178 -14 A44 44 0 0 1 -102 -30" fill="none" stroke="#100d0c" strokeWidth="9" strokeLinecap="round" />
                <circle cx="-170" cy="-28" r="7" fill="#c8101a" />
              </g>
            </svg>
          </div>

          <div className="row-copy">
            <h3>El Urbano Ligero.</h3>
            <p>
              Chasis de aluminio de 15 a 18 kg homologados DGT, plegado en tres segundos y ruedas de
              10 pulgadas para subir al metro, entrar a la oficina y moverte sin tráfico: Xiaomi 4 y
              5, Segway F2 y NIU KQi2.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToCalculator({ modelId: "xiaomi-4-pro-2nd" })}
                className="btn"
              >
                Simular autonomía
              </button>
              <a href="/categoria/patinetes-urbanos-diarios/" className="more">
                Explorar urbanos DGT
              </a>
            </div>
          </div>
        </article>

        {/* Row 2: El Gran Autonomía (Alternating order on desktop) */}
        <article id="doble-suspension" className="row">
          <div className="row-alt-visual row-visual md:order-2" ref={visual2Ref}>
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración técnica de patinete eléctrico de gran autonomía con doble suspensión hidráulica, ruedas tubeless y batería de alta capacidad"
            >
              <rect x="44" y="88" width="512" height="424" rx="34" fill="#100d0c" stroke="#100d0c" strokeWidth="5" />
              <path d="M72 440 Q180 412 290 436 T528 424" fill="none" stroke="#7a4a00" strokeWidth="4" strokeOpacity="0.6" />

              {/* Dual-Suspension Long-Range Scooter */}
              <g transform="translate(300 390)">
                <circle cx="-146" cy="0" r="50" fill="#231f1d" stroke="#ece0d8" strokeWidth="4" />
                <circle cx="-146" cy="0" r="28" fill="none" stroke="#c8101a" strokeWidth="6" />
                <circle cx="-146" cy="0" r="10" fill="#ece0d8" />

                <circle cx="148" cy="0" r="50" fill="#231f1d" stroke="#ece0d8" strokeWidth="4" />
                <circle cx="148" cy="0" r="28" fill="none" stroke="#c8101a" strokeWidth="6" />
                <circle cx="148" cy="0" r="10" fill="#ece0d8" />

                {/* High-Capacity Battery Deck */}
                <rect x="-136" y="-28" width="244" height="34" rx="14" fill="#ece0d8" />
                <rect x="-106" y="-18" width="184" height="14" rx="6" fill="#c8101a" />

                {/* Rear & Front Hydraulic Suspension Coils */}
                <line x1="-146" y1="0" x2="-112" y2="-48" stroke="#7a4a00" strokeWidth="11" strokeLinecap="round" />
                <line x1="148" y1="0" x2="128" y2="-62" stroke="#7a4a00" strokeWidth="12" strokeLinecap="round" />

                {/* Heavy-duty Stem */}
                <path d="M100 -12 L134 -64 L96 -258" fill="none" stroke="#ece0d8" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
                {/* Wide Handlebar + Turn Signals */}
                <line x1="56" y1="-258" x2="138" y2="-258" stroke="#ece0d8" strokeWidth="15" strokeLinecap="round" />
                <circle cx="54" cy="-258" r="8" fill="#f59e0b" />
                <circle cx="140" cy="-258" r="8" fill="#f59e0b" />
              </g>
            </svg>
          </div>

          <div
            className="row-alt-copy row-copy md:order-1"
            style={{ paddingLeft: "clamp(0px, 5vw, 90px)" }}
          >
            <h3>El Gran Autonomía.</h3>
            <p>
              Doble suspensión hidráulica, baterías de 550 a 840 Wh, tracción trasera y neumáticos
              tubeless con gel para devorar cuestas y adoquines sin fatiga: Segway MAX G2, Xiaomi 4
              Ultra, SmartGyro Speedway y Cecotec Y65.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToCalculator({ modelId: "segway-max-g2" })}
                className="btn"
              >
                Calcular con 551 Wh
              </button>
              <a href="/categoria/patinetes-potentes-suspension/" className="more">
                Ver doble suspensión
              </a>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
