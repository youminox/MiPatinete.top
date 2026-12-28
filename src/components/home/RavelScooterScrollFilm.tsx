"use client";

import { useEffect, useRef } from "react";

/**
 * Exact 361-frame sky hex palette from the Ravel rebuild specification
 * (6 hex digits per frame, frame 0..360) for seamless non-cropped mobile sky continuity.
 */
const SKY_HEX_361 =
  "e4d9d4e4d9d4e5d9d4e5d9d4e5dad4e5dad4e5dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e5d9d4e5d9d4e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d7d2e4d7d1e4d7d1e4d7d1e4d7d1e3d7d1e3d7d1e3d7d1e3d6d1e3d6d0e3d6d0e3d6d0e2d5d0e2d5cfe2d4cfe2d4cfe2d4cee1d3cee1d3cee1d2cee1d2cee1d2cde0d1cde0d1cde0d1cde0d1cde0d1cde0d1cde1d1cde1d1cde1d1cde1d1cde1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d0cde2d0cde1d0cde1d0cde1cfcce0cfcce0cfcbdfcecbdfcecadfcdcadecdc9deccc8deccc8deccc7decbc7dfcbc7dfcbc6e0cbc6e1cbc5e2cbc5e3cbc5e4ccc4e5ccc4e6ccc4e7cdc4e8cdc4e9cdc4eacec4eacec4eacec4ebcec4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebd0c4ecd0c4ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ebd0c4ebcfc4ebcfc4ebcfc4eacec3eacec3eacec3e9cdc2e9cdc2e9cdc1e8ccc1e8ccc1e7cbc0e7cabfe6c9bee3c6bbdcc0b7d2b7b1c5adacb9a3a6ad9aa1a3919d9889998c819580799174718e69698b6064895d62895f658a666b8d7072907b7a938481968d8897968e99a1949aac9b9cb7a29ec2a8a0caaea2cfb1a3d2b3a4d3b4a4d4b5a4d4b4a4d3b4a4d3b4a4d2b3a3d1b3a3cfb2a2ceb0a1ccaf9fcbae9ecaad9dcaac9dc9ac9dc9ac9dc9ad9dcaad9ecaae9fcbafa0cbb0a1ccb1a2ccb2a3cdb2a4cdb3a4cdb3a5cdb4a6cdb4a6cdb4a6cdb4a6cdb4a7ccb4a7ccb3a6cbb3a6cbb3a6cab2a6cab2a6c9b2a6c9b1a5c8b1a5c7b0a5c6b0a5c5afa4c4afa4c3aea4c2aea4c2ada4c1ada5c1aea6c1aea6c1afa7c1afa9c2b0aac3b2abc4b3adc5b5afc7b7b1c9b9b3cbbbb5cdbdb7cfbfb9d1c1bad3c3bcd5c5bed7c6c0d8c8c1dacac3dbcbc4ddcdc5decec7dfcfc8e0d0c9e1d1cae2d2cbe3d2cbe3d3cce4d4cce4d4cde5d4cde5d5cee5d5cee6d5cee6d6cee6d6cfe6d6cfe6d6cfe6d6cfe7d6cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cf";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

const ZOOM_CURVE: [number, number][] = [
  [0, 0.62],
  [8.6, 0.62],
  [10.2, 0.3],
  [11.4, 0.3],
  [13.6, 0.7],
  [15, 0.7],
];

const PAN_CURVE: [number, number][] = [
  [0, 0.6],
  [2, 0.58],
  [4.2, 0.4],
  [5.6, 0.36],
  [7, 0.66],
  [8.6, 0.68],
  [10.2, 0.56],
  [11.4, 0.56],
  [13.6, 0.5],
  [15, 0.5],
];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const r = 1 - k;
  return 1 - r * r * r;
}

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const evalFilmTime = makeMonotoneHermite(TIME_CURVE);
const evalZoom = makeMonotoneHermite(ZOOM_CURVE);
const evalPan = makeMonotoneHermite(PAN_CURVE);

function getSkyColor(frameIdx: number): string {
  const idx = clamp(Math.round(frameIdx), 0, 360);
  return `#${SKY_HEX_361.slice(idx * 6, idx * 6 + 6)}`;
}

/**
 * Draws a single 16:9 frame (1600x900 virtual coordinates) of the MiPatinete.top urban
 * electric mobility scroll film matching Ravel's 5-act tactile choreography:
 * 0-3.5s: Cream urban hills & bike lane with crimson electric wheel & LED trail
 * 3.5-6.2s: Deep cobalt wet-asphalt wave (#0a2a9c) with brushless traction ripples ("Cobalto.")
 * 6.2-9.2s: Warm ochre cobblestones & urban dunes (#7a4a00) absorbed by dual suspension ("Suspensión.")
 * 9.2-12.2s: Rapid camera pullback revealing scooter chassis, battery deck & ventilated disc ("Frena.")
 * 12.2-15.0s: Open warm urban skyline reveal with full electric scooter silhouette & continuous crimson route ("Un solo trayecto.")
 */
function renderScooterSceneToVirtual(ctx: CanvasRenderingContext2D, t: number) {
  const W = 1600;
  const H = 900;
  const frameIdx = clamp(Math.round(t * 24), 0, 360);
  const sky = getSkyColor(frameIdx);

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const pCobalt = seg(t, 2.2, 4.9) * (1 - seg(t, 5.8, 7.6));
  const pOchre = seg(t, 5.4, 7.2) * (1 - seg(t, 8.6, 10.6));
  const pPullback = seg(t, 8.2, 11.4);
  const pReveal = seg(t, 11.1, 14.3);

  // 1. Cream urban slopes & bike-lane contours (0..5s)
  const hillsAlpha = 1 - seg(t, 4.6, 7.0) * 0.85;
  if (hillsAlpha > 0.02 && pReveal < 0.95) {
    ctx.save();
    ctx.globalAlpha = hillsAlpha * (1 - pReveal * 0.85);
    const shiftX = -t * 145;

    ctx.fillStyle = "#dfd2c9";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const y = 515 + Math.sin((x - shiftX * 0.35) * 0.0042) * 62 + Math.cos(x * 0.0085) * 24;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f3e8e0";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 625 + Math.sin((x - shiftX * 0.65) * 0.0052 + 1.0) * 74;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Dashed urban bike lane markings
    ctx.strokeStyle = "rgba(16, 13, 12, 0.14)";
    ctx.lineWidth = 5;
    ctx.setLineDash([28, 22]);
    ctx.beginPath();
    for (let x = 0; x <= W; x += 24) {
      const y = 715 + Math.sin((x - shiftX * 0.65) * 0.0052 + 1.0) * 52;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 2. Cobalt Wet-Asphalt Wave & Brushless Traction Beat (#0a2a9c)
  if (pCobalt > 0.01) {
    ctx.save();
    ctx.globalAlpha = pCobalt;
    const waveX = (t - 4.75) * 215;

    ctx.fillStyle = "#1238ba";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 18) {
      const y =
        475 +
        Math.sin((x + waveX * 0.5) * 0.0068) * 90 +
        Math.sin((x - waveX * 0.3) * 0.018) * 24;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#0a2a9c";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) {
      const y =
        580 +
        Math.cos((x + waveX * 0.85) * 0.0062) * 82 +
        Math.sin((x + waveX) * 0.015) * 20;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Tire hydro-groove grip arcs
    ctx.strokeStyle = "rgba(236, 224, 216, 0.28)";
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(380 + i * 210, 690 + (i % 2) * 35, 68, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Ochre Cobblestone & Hydraulic Suspension Beat (#7a4a00)
  if (pOchre > 0.01) {
    ctx.save();
    ctx.globalAlpha = pOchre;
    const duneShift = (t - 7.3) * 180;

    ctx.fillStyle = "#c9963a";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 500 + Math.sin((x + duneShift * 0.45) * 0.0046) * 86;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#7a4a00";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 18) {
      const y = 635 + Math.cos((x + duneShift * 0.72) * 0.0054) * 68;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Suspension coil spring graphic rhythm
    ctx.strokeStyle = "rgba(236, 224, 216, 0.25)";
    ctx.lineWidth = 4;
    for (let k = 0; k < 5; k++) {
      const cx = 240 + k * 280;
      ctx.beginPath();
      ctx.moveTo(cx, 660);
      ctx.lineTo(cx + 26, 688);
      ctx.lineTo(cx - 26, 716);
      ctx.lineTo(cx + 26, 744);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Pull-back Chassis & Disc Brake Reveal (8.2..12.2s)
  if (pPullback > 0.01 && pReveal < 0.92) {
    ctx.save();
    ctx.globalAlpha = pPullback * (1 - pReveal * 0.85);
    const scale = 1.65 - pPullback * 0.55;
    ctx.translate(W * 0.5, H * 0.56);
    ctx.scale(scale, scale);

    // Ventilated brake rotor close-up
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(0, 0, 175, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, 132, 0, Math.PI * 2);
    ctx.stroke();

    for (let a = 0; a < 12; a++) {
      const ang = (a * Math.PI) / 6 + t * 0.9;
      ctx.fillStyle = "#ece0d8";
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * 154, Math.sin(ang) * 154, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Caliper highlight
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.roundRect(115, -62, 74, 118, 22);
    ctx.fill();
    ctx.restore();
  }

  // 5. Final Full Urban Scooter Silhouette Reveal (11.1..15.0s)
  if (pReveal > 0.01) {
    ctx.save();
    ctx.globalAlpha = pReveal;

    // Warm ground plane
    ctx.fillStyle = "#d9c8be";
    ctx.fillRect(0, 675, W, 225);

    // Subtle minimalist urban buildings silhouette
    ctx.fillStyle = "rgba(16, 13, 12, 0.065)";
    const bld = [
      [110, 410, 160, 265],
      [310, 350, 190, 325],
      [540, 440, 140, 235],
      [960, 370, 210, 305],
      [1220, 420, 170, 255],
    ];
    for (const [bx, by, bw, bh] of bld) {
      ctx.fillRect(bx, by, bw, bh);
    }

    // Hero Electric Scooter centered in clean editorial profile
    const sx = W * 0.5;
    const sy = 650;
    ctx.save();
    ctx.translate(sx, sy);

    // Shadow
    ctx.fillStyle = "rgba(16, 13, 12, 0.16)";
    ctx.beginPath();
    ctx.ellipse(0, 46, 290, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rear & Front 10-inch Tubeless Wheels
    for (const wx of [-205, 205]) {
      ctx.fillStyle = "#100d0c";
      ctx.beginPath();
      ctx.arc(wx, 0, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#c8101a";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(wx, 0, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#ece0d8";
      ctx.beginPath();
      ctx.arc(wx, 0, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Battery Deck (horizontal chassis)
    ctx.fillStyle = "#100d0c";
    ctx.beginPath();
    ctx.roundRect(-195, -24, 340, 32, 14);
    ctx.fill();
    // Battery charge accent bar
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(-150, -14, 180, 10);

    // Diagonal neck + Upright Stem
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(132, -8);
    ctx.lineTo(186, -65);
    ctx.lineTo(136, -345);
    ctx.stroke();

    // Front Fork & Suspension Accent
    ctx.strokeStyle = "#7a4a00";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(186, -65);
    ctx.lineTo(205, 0);
    ctx.stroke();

    // Handlebar + Headlight + Rear LED Tail Light
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(92, -345);
    ctx.lineTo(182, -345);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(174, -338, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(-215, -44, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  // Continuous Crimson Electric Route Thread + Rolling Wheel Accent across Acts 1..4
  if (pReveal < 0.96) {
    ctx.save();
    ctx.globalAlpha = 1 - pReveal * 0.9;
    const progress = clamp(t / 11.5, 0, 1);
    const wheelX = 220 + progress * 1140;
    const wheelY = 580 - Math.sin(progress * Math.PI * 2.2) * 115;

    // Trailing crimson route line
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-20, 620);
    for (let i = 1; i <= 40; i++) {
      const f = (i / 40) * progress;
      const px = 220 + f * 1140;
      const py = 580 - Math.sin(f * Math.PI * 2.2) * 115;
      ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Rolling crimson hub wheel
    ctx.save();
    ctx.translate(wheelX, wheelY);
    ctx.rotate(t * 2.6);
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7d070d";
    ctx.lineWidth = 5;
    for (let s = 0; s < 5; s++) {
      const a = (s * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(
        Math.cos(a + 0.35) * 24,
        Math.sin(a + 0.35) * 24,
        Math.cos(a) * 38,
        Math.sin(a) * 38
      );
      ctx.stroke();
    }
    ctx.fillStyle = "#ece0d8";
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }
}

export default function RavelScooterScrollFilm() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const discRef = useRef<HTMLDivElement | null>(null);
  const s0Ref = useRef<HTMLDivElement | null>(null);
  const s1Ref = useRef<HTMLDivElement | null>(null);
  const s2Ref = useRef<HTMLDivElement | null>(null);
  const s3Ref = useRef<HTMLDivElement | null>(null);
  const s4Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const virtualCanvas = document.createElement("canvas");
    virtualCanvas.width = 1600;
    virtualCanvas.height = 900;
    const vCtx = virtualCanvas.getContext("2d");
    if (!vCtx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stageHeight = window.innerHeight || 1;
    let cssW = window.innerWidth || 1;
    let cssH = window.innerHeight || 1;
    let isMobile = false;
    let s = 0;
    let lastDrawnS = -999;
    let lastTime = performance.now();
    let rafId = 0;

    const overlays: { el: HTMLDivElement | null; timings: [number, number, number, number] }[] = [
      { el: s0Ref.current, timings: [-1, -0.5, 0.3, 0.55] },
      { el: s1Ref.current, timings: [1.4, 1.65, 2.05, 2.25] },
      { el: s2Ref.current, timings: [2.85, 3.1, 3.55, 3.75] },
      { el: s3Ref.current, timings: [4.2, 4.32, 4.55, 4.68] },
      { el: s4Ref.current, timings: [5.15, 5.5, 9, 10] },
    ];

    function layout() {
      if (!canvas) return;
      cssW = window.innerWidth;
      cssH = window.innerHeight;
      stageHeight = Math.max(1, cssH);
      isMobile = cssW <= 760 || cssH > cssW;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 2 : 1.5);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      lastDrawnS = -999;
    }

    function drawFrame(t: number) {
      if (!canvas || !ctx || !vCtx) return;
      renderScooterSceneToVirtual(vCtx, t);

      const cw = canvas.width;
      const ch = canvas.height;
      ctx.clearRect(0, 0, cw, ch);

      if (!isMobile) {
        // Desktop cover-fit centered
        const vr = 1600 / 900;
        const cr = cw / ch;
        let dw = cw;
        let dh = ch;
        let dx = 0;
        let dy = 0;
        if (cr > vr) {
          dh = cw / vr;
          dy = (ch - dh) / 2;
        } else {
          dw = ch * vr;
          dx = (cw - dw) / 2;
        }
        ctx.drawImage(virtualCanvas, dx, dy, dw, dh);
      } else {
        // Mobile non-cropped bottom-aligned with SKY_HEX_361 & 13% top gradient blend
        const frameIdx = clamp(Math.round(t * 24), 0, 360);
        const sky = getSkyColor(frameIdx);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, cw, ch);

        const zoom = evalZoom(t);
        const pan = evalPan(t);
        const a = cw / zoom;
        const dh = a * (900 / 1600);
        const dx = clamp(cw / 2 - pan * a, cw - a, 0);
        const dy = ch - dh;
        ctx.drawImage(virtualCanvas, dx, dy, a, dh);

        const gradH = dh * 0.13;
        const grad = ctx.createLinearGradient(0, dy, 0, dy + gradH);
        grad.addColorStop(0, sky);
        grad.addColorStop(1, `${sky}00`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, dy, cw, gradH);
      }
    }

    function updateOverlays(currS: number) {
      for (const item of overlays) {
        const el = item.el;
        if (!el) continue;
        const [inFrom, inTo, outFrom, outTo] = item.timings;
        const visible = currS >= inFrom && currS <= outTo + 0.05;
        el.style.visibility = visible ? "visible" : "hidden";
        if (!visible) continue;

        const lines = el.querySelectorAll<HTMLElement>(".ln > span");
        lines.forEach((span, n) => {
          const gap = (inTo - inFrom) * 0.18 * n;
          const a = easeOutCubic(seg(currS, inFrom + gap, inTo + gap));
          const b = seg(currS, outFrom, outTo);
          const pct = (1 - a - b * b) * 112;
          span.style.transform = `translateY(${pct.toFixed(2)}%)`;
        });

        const btn = el.querySelector<HTMLElement>("[data-fade-btn]");
        if (btn) {
          const a = easeOutCubic(seg(currS, inFrom, inTo));
          const b = seg(currS, outFrom, outTo);
          btn.style.opacity = `${(a * (1 - b)).toFixed(3)}`;
        }
      }
    }

    function updateRail(currS: number) {
      const rail = railRef.current;
      const disc = discRef.current;
      if (!rail || !disc) return;
      const p = clamp(currS / 6, 0, 1);
      const railH = Math.max(1, rail.clientHeight - 22);
      disc.style.transform = `translateY(${(p * railH).toFixed(1)}px) rotate(${(p * 900).toFixed(1)}deg)`;
      rail.style.opacity = currS > 6.3 ? "0" : "1";
    }

    function tick(now: number) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const goal = window.scrollY / stageHeight;
      if (reducedMotion) {
        s = goal;
      } else {
        const diff = goal - s;
        if (Math.abs(diff) < 0.0003) s = goal;
        else s += diff * (1 - Math.exp(-dt / 0.1));
      }

      if (Math.abs(s - lastDrawnS) > 0.0002) {
        lastDrawnS = s;
        window.dispatchEvent(new CustomEvent("mipatinete-film-scroll", { detail: { s } }));
        updateRail(s);
        if (s <= 7.1) {
          const t = reducedMotion
            ? s < 0.9
              ? 0
              : s < 2.5
                ? 5.04
                : s < 4
                  ? 7.62
                  : s < 5
                    ? 11.0
                    : 15.0
            : evalFilmTime(clamp(s, 0, 6));
          drawFrame(t);
          updateOverlays(s);
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    layout();
    s = window.scrollY / stageHeight;
    rafId = requestAnimationFrame(tick);

    window.addEventListener("resize", layout, { passive: true });
    window.addEventListener("load", layout, { passive: true });
    document.fonts?.ready.then(layout).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
    };
  }, []);

  return (
    <>
      {/* Fixed Right-Edge Progress Rail with Rotating Crimson Electric Wheel */}
      <div ref={railRef} className="ravel-rail" aria-hidden="true">
        <div className="ravel-rail-line" />
        <div ref={discRef} className="ravel-rail-disc">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
            <path
              d="M12 12 C14 7, 18 6, 20 10 M12 12 C17 14, 18 18, 14 20 M12 12 C10 17, 6 18, 4 14 M12 12 C7 10, 6 6, 10 4 M12 12 C13 6, 9 4, 6 7"
              fill="none"
              stroke="#7d070d"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <circle cx="12" cy="12" r="2.2" fill="#ece0d8" />
          </svg>
        </div>
      </div>

      {/* Pinned 700svh Scroll-Scrubbed Urban Scooter Film */}
      <div id="top" ref={wrapRef} className="ravel-film-wrap">
        <div className="ravel-stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Una rueda eléctrica roja recorre colinas urbanas, asfalto cobalto y adoquines ocre hasta revelar un patinete eléctrico completo listo para la ciudad"
          />

          {/* s0 */}
          <div ref={s0Ref} id="s0" className="ravel-say">
            <div
              className="ravel-say-s0 absolute"
              style={{ left: "var(--pad)", top: "14%" }}
            >
              <h1
                className="ravel-h"
                style={{ fontSize: "clamp(48px, 7.2vw, 132px)" }}
              >
                <span className="ln">
                  <span>Todo empieza</span>
                </span>
                <span className="ln">
                  <span>con un impulso.</span>
                </span>
              </h1>
              <p className="sub mt-[0.9em] text-[#100d0c]">
                <span className="ln">
                  <span>Movilidad eléctrica real para dominar tu ciudad.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s1 */}
          <div ref={s1Ref} id="s1" className="ravel-say">
            <div
              className="ravel-say-s1 absolute"
              style={{ left: "45%", top: "34%" }}
            >
              <h2 className="big" style={{ color: "var(--cobalt)" }}>
                <span className="ln">
                  <span>Cobalto.</span>
                </span>
              </h2>
              <p className="sub text-[#100d0c]">
                <span className="ln">
                  <span>Tracción firme incluso bajo lluvia.</span>
                </span>
              </p>
              <span className="ln">
                <span>
                  <a href="#urbano-ligero" className="more">
                    Ver patinetes urbanos
                  </a>
                </span>
              </span>
            </div>
          </div>

          {/* s2 */}
          <div ref={s2Ref} id="s2" className="ravel-say">
            <div
              className="ravel-say-s2 absolute"
              style={{ left: "var(--pad)", top: "13%" }}
            >
              <h2 className="big" style={{ color: "var(--ochre)" }}>
                <span className="ln">
                  <span>Suspensión.</span>
                </span>
              </h2>
              <p className="sub text-[#100d0c]">
                <span className="ln">
                  <span>Suave sobre cualquier adoquín.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s3 */}
          <div ref={s3Ref} id="s3" className="ravel-say">
            <div
              className="ravel-say-s3 absolute font-black tracking-[-0.055em] text-white drop-shadow-[0_6px_22px_rgba(16,13,12,0.55)]"
              style={{
                left: "62%",
                top: "60%",
                fontSize: "clamp(34px, 4.6vw, 84px)",
                lineHeight: 0.9,
              }}
            >
              <span className="ln">
                <span>Frena.</span>
              </span>
            </div>
          </div>

          {/* s4 */}
          <div ref={s4Ref} id="s4" className="ravel-say">
            <h2
              className="ravel-say-s4-h2 ravel-h absolute flex items-center justify-between"
              style={{
                left: "var(--pad)",
                right: "calc(var(--pad) + 36px)",
                top: "11%",
                fontSize: "clamp(54px, 11vw, 200px)",
              }}
            >
              <span className="ln">
                <span>Un solo</span>
              </span>
              <span className="ln">
                <span>trayecto.</span>
              </span>
            </h2>

            <p
              className="ravel-say-s4-sub sub absolute text-[#100d0c]"
              style={{ left: "var(--pad)", bottom: "36px", maxWidth: "12em" }}
            >
              <span className="ln">
                <span>Toda tu ciudad, con una sola carga.</span>
              </span>
            </p>

            <div
              data-fade-btn=""
              className="ravel-say-s4-btn absolute"
              style={{ right: "calc(var(--pad) + 36px)", bottom: "32px" }}
            >
              <a href="#calculadora" className="btn">
                Calcular mi autonomía
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
