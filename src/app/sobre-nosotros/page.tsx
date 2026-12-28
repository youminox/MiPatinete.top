import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial | ${SITE_DOMAIN}`,
  description: `Descubre cómo investigamos, calculamos autonomías reales y evaluamos patinetes eléctricos, neumáticos, cascos y candados en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase text-white">
            Metodología Editorial E-E-A-T
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Sobre Nosotros y Cómo Evaluamos los Patinetes en {SITE_DOMAIN}
          </h1>
          <p className="mt-3 text-base text-[#ece0d8]/82">
            Publicación independiente especializada en movilidad eléctrica urbana, propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-white underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}).
          </p>
        </header>

        <article className="space-y-5 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-10">
          <h2 className="text-2xl font-black text-[#100d0c]">
            1. Cómo investigamos y comparamos cada patinete y accesorio
          </h2>
          <p className="text-base leading-relaxed text-[#100d0c]/85">
            En lugar de repetir las cifras comerciales optimistas de los folletos, analizamos cada
            patinete eléctrico a partir de su ingeniería verificable: capacidad energética real en
            vatios-hora (<code>Wh = V × Ah</code>), relación entre potencia nominal y pico del motor
            brushless, tipo de neumático (tubeless con gel, cámara reforzada o maciza honeycomb),
            arquitectura de frenada y presencia real en el listado oficial de certificados VMP de la
            DGT.
          </p>

          <h2 className="pt-2 text-2xl font-black text-[#100d0c]">
            2. Cobertura real para España y Latinoamérica
          </h2>
          <p className="text-base leading-relaxed text-[#100d0c]/85">
            Nuestras comparativas integran modelos disponibles en Amazon España (priorizando
            homologación DGT de marcas como Xiaomi, Segway-Ninebot, Cecotec Bongo, SmartGyro, Navee
            y NIU) junto con modelos de altísima demanda en Amazon USA y Latinoamérica (como Hiboy,
            Gotrax, NIU y Segway).
          </p>

          <h2 className="pt-2 text-2xl font-black text-[#100d0c]">
            3. Independencia editorial y financiación
          </h2>
          <p className="text-base leading-relaxed text-[#100d0c]/85">
            {SITE_DOMAIN} se financia mediante publicidad (Google AdSense) y comisiones del Programa
            de Afiliados de Amazon. Ningún fabricante paga por alterar nuestros rankings, ocultar
            desventajas o modificar los cálculos de autonomía de nuestra herramienta.
          </p>

          <div className="rounded-2xl bg-[#f6eee9] p-5 text-sm text-[#100d0c]/85">
            <strong>Contacto editorial:</strong> {LEGAL_OWNER.name} · {LEGAL_OWNER.address} ·{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
