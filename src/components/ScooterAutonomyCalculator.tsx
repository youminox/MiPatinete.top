"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import { CALCULATOR_PRESET_EVENT } from "@/lib/chat-constants";
import { SCOOTER_PRESETS } from "@/lib/scooter-calculator-data";

type BatteryInputMode = "preset" | "wh" | "vah";
type TerrainType = "flat" | "mixed" | "hilly";
type TireCondition = "tubeless-optimal" | "low-pressure" | "solid-honeycomb";
type AmbientTemp = "mild" | "cold";

const TERRAIN_FACTORS: Record<TerrainType, { label: string; factor: number; desc: string }> = {
  flat: { label: "Llano urbano (0–2%)", factor: 1.0, desc: "Carril bici y avenidas llanas" },
  mixed: { label: "Mixto con repechos (3–6%)", factor: 1.18, desc: "Ciudad con puentes y paradas" },
  hilly: { label: "Cuestas duras (8–15%)", factor: 1.42, desc: "Pendientes largas frecuentes" },
};

const TIRE_FACTORS: Record<TireCondition, { label: string; factor: number }> = {
  "tubeless-optimal": { label: "Tubeless / Cámara presión óptima (45–50 PSI)", factor: 1.0 },
  "low-pressure": { label: "Rueda con aire bajo (<30 PSI)", factor: 1.16 },
  "solid-honeycomb": { label: "Rueda maciza / Honeycomb", factor: 1.12 },
};

const TEMP_FACTORS: Record<AmbientTemp, { label: string; usablePct: number }> = {
  mild: { label: "Templado (15–28 °C)", usablePct: 0.94 },
  cold: { label: "Frío invierno (<8 °C)", usablePct: 0.8 },
};

export default function ScooterAutonomyCalculator({
  publishedSlugs = [],
  standalone = false,
}: {
  publishedSlugs?: string[];
  standalone?: boolean;
}) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [mode, setMode] = useState<BatteryInputMode>("preset");
  const [presetId, setPresetId] = useState<string>("segway-max-g2");
  const [customWh, setCustomWh] = useState<number>(468);
  const [voltage, setVoltage] = useState<number>(36);
  const [ah, setAh] = useState<number>(12.8);

  const [riderWeightKg, setRiderWeightKg] = useState<number>(78);
  const [speedKmh, setSpeedKmh] = useState<number>(25);
  const [tripDistanceKm, setTripDistanceKm] = useState<number>(16);
  const [daysPerMonth, setDaysPerMonth] = useState<number>(22);
  const [terrain, setTerrain] = useState<TerrainType>("mixed");
  const [tire, setTire] = useState<TireCondition>("tubeless-optimal");
  const [temp, setTemp] = useState<AmbientTemp>("mild");
  const [kwhPrice, setKwhPrice] = useState<number>(0.18);

  useEffect(() => {
    const detected = detectUserAmazonRegion();
    setRegion(detected);
    setKwhPrice(detected === "ES" ? 0.18 : 0.16);

    const onRegion = (e: Event) => {
      const r = (e as CustomEvent<AmazonRegion>).detail;
      if (r === "ES" || r === "US") {
        setRegion(r);
        setKwhPrice(r === "ES" ? 0.18 : 0.16);
      }
    };
    const onPreset = (e: Event) => {
      const detail = (e as CustomEvent<{ modelId?: string }>).detail;
      if (detail?.modelId) {
        setMode("preset");
        setPresetId(detail.modelId);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    window.addEventListener(CALCULATOR_PRESET_EVENT, onPreset);
    return () => {
      window.removeEventListener(REGION_EVENT, onRegion);
      window.removeEventListener(CALCULATOR_PRESET_EVENT, onPreset);
    };
  }, []);

  const selectedPreset = useMemo(
    () => SCOOTER_PRESETS.find((p) => p.id === presetId) || SCOOTER_PRESETS[0],
    [presetId]
  );

  const activeWh = useMemo(() => {
    if (mode === "preset") return selectedPreset.batteryWh;
    if (mode === "wh") return Math.max(120, Math.min(3600, customWh));
    return Math.max(120, Math.min(3600, Math.round(voltage * ah)));
  }, [mode, selectedPreset, customWh, voltage, ah]);

  const scooterWeight = mode === "preset" ? selectedPreset.weightKg : 19;

  const calc = useMemo(() => {
    // Realistic urban VMP physics model calibrated against real-world 25 km/h tests:
    // Base ~10.8 Wh/km at 20 km/h for 75 kg rider + 19 kg scooter on flat road
    const totalMassKg = riderWeightKg + scooterWeight;
    const massFactor = Math.pow(totalMassKg / 94, 0.72);
    // Aerodynamic + rolling demand scales superlinearly above 20 km/h
    const speedFactor =
      speedKmh <= 15
        ? 0.78
        : speedKmh <= 20
          ? 0.96
          : speedKmh <= 25
            ? 1.18
            : 1.18 + ((speedKmh - 25) / 10) * 0.42;

    const terrainFactor = TERRAIN_FACTORS[terrain].factor;
    const tireFactor = TIRE_FACTORS[tire].factor;
    const whPerKm = 10.6 * massFactor * speedFactor * terrainFactor * tireFactor;

    const usableWh = activeWh * TEMP_FACTORS[temp].usablePct;
    const realRangeKm = Math.max(4, usableWh / whPerKm);
    const safeRangeKm = realRangeKm * 0.8; // keeping 20% lithium longevity reserve

    const batteryUsedPct = (tripDistanceKm / realRangeKm) * 100;
    const remainingPct = Math.max(0, 100 - batteryUsedPct);

    // Wall electricity consumed (accounts for ~87% charger + BMS conversion efficiency)
    const wallKwhFullCharge = activeWh / 1000 / 0.87;
    const wallKwhPerTrip = (tripDistanceKm * whPerKm) / 1000 / 0.87;
    const costPerFullCharge = wallKwhFullCharge * kwhPrice;
    const costPerTrip = wallKwhPerTrip * kwhPrice;
    const costPer100Km = ((100 * whPerKm) / 1000 / 0.87) * kwhPrice;
    const monthlyKwh = wallKwhPerTrip * daysPerMonth;
    const monthlyCost = costPerTrip * daysPerMonth;
    const yearlyCost = monthlyCost * 12;

    return {
      whPerKm,
      realRangeKm,
      safeRangeKm,
      batteryUsedPct,
      remainingPct,
      wallKwhFullCharge,
      wallKwhPerTrip,
      costPerFullCharge,
      costPerTrip,
      costPer100Km,
      monthlyKwh,
      monthlyCost,
      yearlyCost,
    };
  }, [
    activeWh,
    riderWeightKg,
    scooterWeight,
    speedKmh,
    tripDistanceKm,
    daysPerMonth,
    terrain,
    tire,
    temp,
    kwhPrice,
  ]);

  const currencySymbol = region === "ES" ? "€" : "$";
  const publishedSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

  // Recommend matching real scooter from presets for current weight + trip distance
  const recommendedScooter = useMemo(() => {
    if (riderWeightKg >= 95 || terrain === "hilly" || tripDistanceKm >= 30) {
      return SCOOTER_PRESETS.find((p) => p.id === "segway-max-g2") || SCOOTER_PRESETS[0];
    }
    if (tripDistanceKm >= 18) {
      return SCOOTER_PRESETS.find((p) => p.id === "xiaomi-4-pro-2nd") || SCOOTER_PRESETS[1];
    }
    return SCOOTER_PRESETS.find((p) => p.id === "segway-f2-pro") || SCOOTER_PRESETS[7];
  }, [riderWeightKg, terrain, tripDistanceKm]);

  const statusTone =
    calc.batteryUsedPct > 100
      ? {
          bg: "bg-rose-50 border-rose-300 text-rose-950",
          badge: "Requiere carga intermedia",
          msg: `Tu trayecto de ${tripDistanceKm} km supera la autonomía real estimada (${calc.realRangeKm.toFixed(1)} km). Necesitarás un segundo cargador en destino o un patinete con mayor batería (Wh).`,
        }
      : calc.batteryUsedPct > 80
        ? {
            bg: "bg-amber-50 border-amber-300 text-amber-950",
            badge: "Llegarás por debajo del 20% (aviso litio)",
            msg: `Completas la ruta, pero consumirás el ${calc.batteryUsedPct.toFixed(0)}% de la carga. Descargar por debajo del 20% a diario reduce la vida útil de las celdas y provoca caída de potencia en cuestas.`,
          }
        : {
            bg: "bg-emerald-50 border-emerald-300 text-emerald-950",
            badge: "Autonomía holgada y saludable",
            msg: `Te sobrará aprox. un ${calc.remainingPct.toFixed(0)}% de batería al terminar tus ${tripDistanceKm} km, manteniendo las celdas de litio en su franja óptima de durabilidad.`,
          };

  return (
    <section
      id="calculadora"
      className={`relative z-10 scroll-mt-24 bg-[#f6eee9] ${
        standalone ? "pb-20 pt-28 sm:pt-32" : "border-t border-[#100d0c]/12 py-16 sm:py-24"
      }`}
    >
      <div className="wrap">
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Herramienta Técnica Gratuita · Física Real VMP
          </span>
          {standalone ? (
            <h1 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Calculadora de autonomía y consumo eléctrico.
            </h1>
          ) : (
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Calcula tu autonomía real y gasto en luz.
            </h2>
          )}
          <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
            La autonomía oficial de los fabricantes se mide con 75 kg en llano a 15 km/h. Ajusta la
            capacidad de tu batería (Wh o V×Ah), tu peso, velocidad, cuestas y distancia para ver
            los kilómetros reales y cuánto pagas al mes en electricidad.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Controls Panel */}
          <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/14 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            {/* Battery Mode Switcher */}
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                1. Capacidad de la Batería
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-2xl bg-[#f6eee9] p-1.5 text-xs font-black">
                {(
                  [
                    ["preset", "Elegir modelo"],
                    ["wh", "Vatios-hora (Wh)"],
                    ["vah", "Voltios × Ah"],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setMode(k)}
                    className={`rounded-xl px-3 py-2.5 transition-colors ${
                      mode === k
                        ? "bg-[#100d0c] text-white"
                        : "text-[#100d0c]/75 hover:text-[#100d0c]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {mode === "preset" && (
                <div className="mt-4 space-y-2">
                  <label
                    htmlFor="scooter-preset"
                    className="block text-sm font-bold text-[#100d0c]"
                  >
                    Selecciona un patinete real (27 modelos populares en Amazon)
                  </label>
                  <select
                    id="scooter-preset"
                    value={presetId}
                    onChange={(e) => setPresetId(e.target.value)}
                    className="w-full rounded-xl border border-[#100d0c]/20 bg-[#faf6f3] px-4 py-3 text-sm font-bold text-[#100d0c] focus:border-[#c8101a] focus:outline-none"
                  >
                    {SCOOTER_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.brand} {p.model} — {p.batteryWh} Wh ({p.voltage}V {p.ah}Ah ·{" "}
                        {p.claimedRangeKm} km of.)
                      </option>
                    ))}
                  </select>
                  <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px] text-[#100d0c]/70">
                    <span className="rounded-lg bg-[#f6eee9] px-2.5 py-1">
                      Batería: {selectedPreset.batteryWh} Wh
                    </span>
                    <span className="rounded-lg bg-[#f6eee9] px-2.5 py-1">
                      Motor: {selectedPreset.nominalW}W / pico {selectedPreset.peakW}W
                    </span>
                    <span className="rounded-lg bg-[#f6eee9] px-2.5 py-1">
                      Peso patinete: {selectedPreset.weightKg} kg
                    </span>
                    <span className="rounded-lg bg-[#f6eee9] px-2.5 py-1">
                      {selectedPreset.dgtCertified ? "Certificado DGT" : "Uso internacional / privado"}
                    </span>
                  </div>
                </div>
              )}

              {mode === "wh" && (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm font-bold">
                    <label htmlFor="custom-wh">Capacidad total de batería</label>
                    <span className="font-mono text-base font-black text-[#c8101a]">
                      {customWh} Wh
                    </span>
                  </div>
                  <input
                    id="custom-wh"
                    type="range"
                    min={150}
                    max={1500}
                    step={10}
                    value={customWh}
                    onChange={(e) => setCustomWh(Number(e.target.value))}
                    className="mt-2 w-full accent-[#c8101a]"
                  />
                  <div className="flex justify-between font-mono text-[11px] text-[#100d0c]/55">
                    <span>150 Wh (Compacto)</span>
                    <span>550 Wh (Gran autonomía)</span>
                    <span>1500 Wh (Doble motor)</span>
                  </div>
                </div>
              )}

              {mode === "vah" && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="calc-volt" className="block text-xs font-bold text-[#100d0c]/75">
                      Voltaje nominal (V)
                    </label>
                    <select
                      id="calc-volt"
                      value={voltage}
                      onChange={(e) => setVoltage(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-xl border border-[#100d0c]/20 bg-[#faf6f3] px-3.5 py-2.5 text-sm font-bold"
                    >
                      <option value={24}>24 V (Infantil / ligero)</option>
                      <option value={36}>36 V (Estándar Xiaomi / Ninebot)</option>
                      <option value={48}>48 V (Media-alta / SmartGyro / NIU)</option>
                      <option value={52}>52 V (Alto rendimiento)</option>
                      <option value={60}>60 V (Doble motor potente)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="calc-ah" className="block text-xs font-bold text-[#100d0c]/75">
                      Amperios-hora (Ah) · Total: {Math.round(voltage * ah)} Wh
                    </label>
                    <input
                      id="calc-ah"
                      type="number"
                      min={4}
                      max={40}
                      step={0.5}
                      value={ah}
                      onChange={(e) => setAh(Math.max(4, Number(e.target.value) || 4))}
                      className="mt-1.5 w-full rounded-xl border border-[#100d0c]/20 bg-[#faf6f3] px-3.5 py-2.5 text-sm font-bold"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Sliders: Weight, Speed, Distance */}
            <div className="space-y-5 border-t border-[#100d0c]/10 pt-5">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                2. Peso del Usuario, Velocidad y Ruta
              </p>

              <div>
                <div className="flex items-center justify-between text-sm font-bold">
                  <label htmlFor="calc-weight">Peso del usuario + mochila</label>
                  <span className="font-mono text-base font-black text-[#100d0c]">
                    {riderWeightKg} kg
                  </span>
                </div>
                <input
                  id="calc-weight"
                  type="range"
                  min={40}
                  max={135}
                  step={1}
                  value={riderWeightKg}
                  onChange={(e) => setRiderWeightKg(Number(e.target.value))}
                  className="mt-2 w-full accent-[#c8101a]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-sm font-bold">
                  <label htmlFor="calc-speed">Velocidad media de crucero</label>
                  <span className="font-mono text-base font-black text-[#100d0c]">
                    {speedKmh} km/h{" "}
                    <span className="text-xs font-semibold text-[#100d0c]/60">
                      ({speedKmh <= 15 ? "Eco" : speedKmh <= 20 ? "Drive" : speedKmh <= 25 ? "Sport DGT" : "Circuito privado"})
                    </span>
                  </span>
                </div>
                <input
                  id="calc-speed"
                  type="range"
                  min={12}
                  max={40}
                  step={1}
                  value={speedKmh}
                  onChange={(e) => setSpeedKmh(Number(e.target.value))}
                  className="mt-2 w-full accent-[#c8101a]"
                />
                {speedKmh > 25 && (
                  <p className="mt-1 text-xs font-bold text-[#c8101a]">
                    Aviso legal: en vías públicas de España el límite máximo VMP es 25 km/h.
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between text-sm font-bold">
                    <label htmlFor="calc-dist">Distancia total del trayecto</label>
                    <span className="font-mono font-black text-[#c8101a]">{tripDistanceKm} km</span>
                  </div>
                  <input
                    id="calc-dist"
                    type="range"
                    min={2}
                    max={70}
                    step={1}
                    value={tripDistanceKm}
                    onChange={(e) => setTripDistanceKm(Number(e.target.value))}
                    className="mt-2 w-full accent-[#c8101a]"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm font-bold">
                    <label htmlFor="calc-days">Días de uso al mes</label>
                    <span className="font-mono font-black text-[#100d0c]">{daysPerMonth} días</span>
                  </div>
                  <input
                    id="calc-days"
                    type="range"
                    min={4}
                    max={30}
                    step={1}
                    value={daysPerMonth}
                    onChange={(e) => setDaysPerMonth(Number(e.target.value))}
                    className="mt-2 w-full accent-[#c8101a]"
                  />
                </div>
              </div>
            </div>

            {/* Real-World Conditions */}
            <div className="space-y-4 border-t border-[#100d0c]/10 pt-5">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                3. Terreno, Neumáticos y Tarifa Eléctrica
              </p>

              <div className="grid gap-3 sm:grid-cols-3">
                {(Object.keys(TERRAIN_FACTORS) as TerrainType[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTerrain(key)}
                    className={`rounded-2xl border p-3 text-left transition-all ${
                      terrain === key
                        ? "border-[#c8101a] bg-[#c8101a]/8"
                        : "border-[#100d0c]/15 bg-[#faf6f3] hover:border-[#100d0c]/40"
                    }`}
                  >
                    <p className="text-xs font-black text-[#100d0c]">{TERRAIN_FACTORS[key].label}</p>
                    <p className="mt-1 text-[11px] text-[#100d0c]/65">{TERRAIN_FACTORS[key].desc}</p>
                  </button>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="calc-tire" className="block text-xs font-bold text-[#100d0c]/75">
                    Tipo / presión de rueda
                  </label>
                  <select
                    id="calc-tire"
                    value={tire}
                    onChange={(e) => setTire(e.target.value as TireCondition)}
                    className="mt-1.5 w-full rounded-xl border border-[#100d0c]/20 bg-[#faf6f3] px-3 py-2.5 text-xs font-bold"
                  >
                    {(Object.keys(TIRE_FACTORS) as TireCondition[]).map((tk) => (
                      <option key={tk} value={tk}>
                        {TIRE_FACTORS[tk].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="calc-temp" className="block text-xs font-bold text-[#100d0c]/75">
                    Temperatura ambiente
                  </label>
                  <select
                    id="calc-temp"
                    value={temp}
                    onChange={(e) => setTemp(e.target.value as AmbientTemp)}
                    className="mt-1.5 w-full rounded-xl border border-[#100d0c]/20 bg-[#faf6f3] px-3 py-2.5 text-xs font-bold"
                  >
                    {(Object.keys(TEMP_FACTORS) as AmbientTemp[]).map((tk) => (
                      <option key={tk} value={tk}>
                        {TEMP_FACTORS[tk].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="calc-kwh" className="block text-xs font-bold text-[#100d0c]/75">
                    Tarifa luz ({currencySymbol}/kWh)
                  </label>
                  <input
                    id="calc-kwh"
                    type="number"
                    min={0.04}
                    max={0.8}
                    step={0.01}
                    value={kwhPrice}
                    onChange={(e) => setKwhPrice(Math.max(0.01, Number(e.target.value) || 0.15))}
                    className="mt-1.5 w-full rounded-xl border border-[#100d0c]/20 bg-[#faf6f3] px-3 py-2.5 text-xs font-bold"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Live Results Panel */}
          <div className="flex flex-col justify-between space-y-6 rounded-[2rem] border border-[#100d0c]/14 bg-[#100d0c] p-6 text-[#ece0d8] shadow-xl sm:p-8 lg:col-span-5">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  Resultado en Tiempo Real
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-bold text-white">
                  {activeWh} Wh · {calc.whPerKm.toFixed(1)} Wh/km
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white/8 p-4">
                  <p className="font-mono text-[11px] uppercase text-[#ece0d8]/70">
                    Autonomía real total
                  </p>
                  <p className="mt-1 text-4xl font-black tracking-tight text-white">
                    {calc.realRangeKm.toFixed(1)} <span className="text-lg">km</span>
                  </p>
                  <p className="mt-1 text-[11px] text-[#ece0d8]/65">
                    Óptima (sin bajar del 20%): {calc.safeRangeKm.toFixed(1)} km
                  </p>
                </div>

                <div className="rounded-2xl bg-white/8 p-4">
                  <p className="font-mono text-[11px] uppercase text-[#ece0d8]/70">
                    Consumo en tu ruta
                  </p>
                  <p className="mt-1 text-4xl font-black tracking-tight text-[#ff8e94]">
                    {Math.min(199, calc.batteryUsedPct).toFixed(0)}
                    <span className="text-lg">%</span>
                  </p>
                  <p className="mt-1 text-[11px] text-[#ece0d8]/65">
                    Para {tripDistanceKm} km ({calc.wallKwhPerTrip.toFixed(2)} kWh)
                  </p>
                </div>
              </div>

              {/* Status Alert */}
              <div className={`rounded-2xl border p-4 text-xs leading-relaxed ${statusTone.bg}`}>
                <p className="font-black uppercase tracking-wide">{statusTone.badge}</p>
                <p className="mt-1">{statusTone.msg}</p>
              </div>

              {/* Electricity Cost Breakdown */}
              <div className="rounded-2xl border border-white/12 bg-white/5 p-5">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#ece0d8]/75">
                  Coste Eléctrico Real (incl. eficiencia cargador)
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-[#ece0d8]/65">1 carga completa (0–100%)</p>
                    <p className="font-mono text-lg font-black text-white">
                      {currencySymbol}
                      {calc.costPerFullCharge.toFixed(3)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#ece0d8]/65">Cada 100 km recorridos</p>
                    <p className="font-mono text-lg font-black text-white">
                      {currencySymbol}
                      {calc.costPer100Km.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#ece0d8]/65">
                      Gasto mensual ({daysPerMonth} días)
                    </p>
                    <p className="font-mono text-lg font-black text-emerald-300">
                      {currencySymbol}
                      {calc.monthlyCost.toFixed(2)} / mes
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#ece0d8]/65">Gasto anual estimado</p>
                    <p className="font-mono text-lg font-black text-emerald-300">
                      {currencySymbol}
                      {calc.yearlyCost.toFixed(2)} / año
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contextual Amazon Recommendation based on User Input */}
            <div className="space-y-3 rounded-2xl border border-[#c8101a]/45 bg-[#1b1513] p-5">
              <p className="font-mono text-[11px] font-bold uppercase text-[#ff8e94]">
                Recomendación para {riderWeightKg} kg y {tripDistanceKm} km/día
              </p>
              <p className="text-base font-black text-white">
                {recommendedScooter.brand} {recommendedScooter.model} ({recommendedScooter.batteryWh}{" "}
                Wh)
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <AmazonButton
                  queryES={recommendedScooter.queryES}
                  queryUS={recommendedScooter.queryUS}
                  compact
                  label="Ver en Amazon"
                />
                {publishedSet.has(recommendedScooter.slug) && (
                  <Link
                    href={`/${recommendedScooter.slug}/`}
                    className="text-xs font-bold text-[#ece0d8] underline hover:text-white"
                  >
                    Leer análisis completo →
                  </Link>
                )}
              </div>
              {tire === "low-pressure" && (
                <div className="border-t border-white/10 pt-3">
                  <p className="text-xs text-[#ece0d8]/80">
                    Tip autonomía: subir la presión a 45–50 PSI recupera hasta un 14% de rango.
                  </p>
                  <div className="mt-2">
                    <AmazonButton
                      queryES="Xiaomi Portable Electric Air Compressor 2"
                      queryUS="Xiaomi Portable Electric Air Compressor 2"
                      compact
                      label="Ver compresor Xiaomi 2"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
