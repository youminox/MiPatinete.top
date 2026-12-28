import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Términos y Condiciones de Uso | ${SITE_DOMAIN}`,
  description: `Condiciones generales de uso, propiedad intelectual y limitación de responsabilidad de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <h1 className="text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Términos y Condiciones
          </h1>
          <p className="mt-3 text-sm text-[#ece0d8]/75">
            Titular legal: {LEGAL_OWNER.name} · {LEGAL_OWNER.address}
          </p>
        </header>

        <article className="space-y-5 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 text-base leading-relaxed text-[#100d0c]/85 sm:p-10">
          <h2 className="text-xl font-black text-[#100d0c]">1. Aceptación de condiciones</h2>
          <p>
            El acceso y navegación en <strong>{SITE_DOMAIN}</strong>, propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            (domiciliado en {LEGAL_OWNER.address}, correo{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            ), implica la aceptación de estos términos de uso.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">2. Naturaleza informativa y técnica</h2>
          <p>
            Todas las guías de mantenimiento, tablas de presión PSI, explicaciones de códigos de
            error, comparativas de productos y estimaciones generadas por nuestra Calculadora de
            Autonomía y Consumo Eléctrico tienen carácter estrictamente orientativo. El usuario es
            responsable de respetar las normas de circulación vigentes de la DGT o de su municipio y
            seguir siempre el manual de seguridad del fabricante de su patinete.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">3. Enlaces externos y propiedad intelectual</h2>
          <p>
            Los textos, estructura, código y recursos originales publicados en {SITE_DOMAIN} están
            protegidos por derechos de propiedad intelectual. No somos responsables de cambios de
            precio, disponibilidad o políticas de devolución en plataformas externas como Amazon.
          </p>
        </article>
      </div>
    </section>
  );
}
