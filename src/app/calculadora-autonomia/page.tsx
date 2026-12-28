import type { Metadata } from "next";
import Link from "next/link";
import ScooterAutonomyCalculator from "@/components/ScooterAutonomyCalculator";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Calculadora de Autonomía y Consumo Eléctrico de Patinetes | ${SITE_DOMAIN}`,
  description:
    "Calcula los kilómetros reales de autonomía y el gasto mensual en electricidad de tu patinete eléctrico según Wh de batería, peso del usuario, velocidad, cuestas y presión de neumáticos.",
  alternates: { canonical: `${SITE_URL}/calculadora-autonomia/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/calculadora-autonomia/`,
    title: "Calculadora Real de Autonomía y Consumo Eléctrico para Patinetes Eléctricos",
    description:
      "Simula autonomía real vs oficial y coste en €/USD para Xiaomi, Segway-Ninebot, Cecotec, SmartGyro, Navee y NIU.",
  },
};

export default function CalculatorPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);

  return (
    <>
      <ScooterAutonomyCalculator publishedSlugs={publishedSlugs} standalone />

      <section className="border-t border-[#100d0c]/12 bg-white py-16">
        <div className="wrap max-w-4xl space-y-6">
          <h2 className="text-3xl font-black tracking-tight text-[#100d0c]">
            Cómo calculamos el consumo real en Wh/km y el gasto eléctrico
          </h2>
          <p className="text-base leading-relaxed text-[#100d0c]/82">
            La fórmula parte de la capacidad energética útil de la batería en vatios-hora (
            <code>Wh = Voltios × Amperios-hora</code>) ajustada por temperatura ambiente, ya que las
            celdas de ion-litio 18650 y 21700 pierden entre un 15% y un 22% de capacidad temporal
            por debajo de los 8 °C.
          </p>
          <p className="text-base leading-relaxed text-[#100d0c]/82">
            Sobre esa energía disponible aplicamos el consumo específico en <code>Wh/km</code> según
            la masa total en movimiento (usuario + patinete), la resistencia aerodinámica a tu
            velocidad media, el perfil de pendientes y el rozamiento de rodadura según lleves
            neumáticos tubeless bien inflados (45–50 PSI), ruedas bajas de presión o cubiertas
            macizas honeycomb. Para el gasto de la factura eléctrica incluimos un rendimiento medio
            del 87% entre el cargador de pared y el BMS.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link href="/categoria/patinetes-potentes-suspension/" className="more">
              Ver patinetes de gran autonomía (+550 Wh)
            </Link>
            <Link href="/categoria/neumaticos-camaras-antipinchazos/" className="more">
              Guías de presión PSI y neumáticos
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
