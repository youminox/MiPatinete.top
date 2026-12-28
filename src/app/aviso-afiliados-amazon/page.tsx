import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon | ${SITE_DOMAIN}`,
  description: `Información oficial sobre la participación de ${SITE_DOMAIN} en el Programa de Afiliados de Amazon España y Amazon Estados Unidos.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <h1 className="text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Aviso de Afiliados de Amazon
          </h1>
          <p className="mt-3 text-sm text-[#ece0d8]/75">
            Titular: {LEGAL_OWNER.name} · {LEGAL_OWNER.address} · {LEGAL_OWNER.email}
          </p>
        </header>

        <article className="space-y-5 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 text-base leading-relaxed text-[#100d0c]/85 sm:p-10">
          <p>
            <strong>{SITE_DOMAIN}</strong>, propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            (domiciliado en {LEGAL_OWNER.address}), participa en el Programa de Afiliados de Amazon
            EU (<code>amazon.es</code>) y en el Programa de Asociados de Amazon Services LLC (
            <code>amazon.com</code>), programas de publicidad para afiliados diseñados para ofrecer
            a sitios web un modo de obtener comisiones por publicidad publicitando e incluyendo
            enlaces a Amazon.
          </p>
          <p>
            <strong>En calidad de Afiliado de Amazon, obtenemos ingresos por las compras adscritas que cumplen los requisitos aplicables.</strong>
          </p>
          <p>
            Todos los enlaces comerciales hacia Amazon en {SITE_DOMAIN} incluyen el atributo técnico{" "}
            <code>rel=&quot;nofollow sponsored&quot;</code>, se abren en una nueva pestaña y nunca
            incrementan el precio final que paga el comprador. Los precios, la disponibilidad de
            stock y los tiempos de envío dependen exclusivamente de Amazon en el momento de la
            compra.
          </p>
          <p>
            Amazon y el logotipo de Amazon son marcas comerciales de Amazon.com, Inc. o de sus
            filiales. Para cualquier consulta puedes escribir a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </article>
      </div>
    </section>
  );
}
