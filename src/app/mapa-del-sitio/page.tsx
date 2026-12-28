import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio | ${SITE_DOMAIN}`,
  description: `Índice HTML completo de páginas principales, calculadora de autonomía, categorías y guías publicadas actualmente en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function MapaDelSitioPage() {
  const published = getPublishedArticleIndex();

  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-5xl space-y-10">
        <header className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase text-white">
            Índice HTML Rastreado
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Mapa del Sitio de {SITE_DOMAIN}
          </h1>
          <p className="mt-3 text-base text-[#ece0d8]/80">
            Acceso directo a la portada, calculadora de autonomía y consumo eléctrico, páginas
            legales, las 8 categorías temáticas y las {published.length} publicaciones activas.
          </p>
        </header>

        <div className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-7">
          <h2 className="text-xl font-black text-[#100d0c]">Páginas Principales y Legales</h2>
          <ul className="mt-4 grid gap-2.5 text-sm font-bold sm:grid-cols-2 md:grid-cols-3">
            <li><Link href="/" className="text-[#0a2a9c] hover:text-[#c8101a]">Inicio — {SITE_DOMAIN}</Link></li>
            <li><Link href="/calculadora-autonomia/" className="text-[#0a2a9c] hover:text-[#c8101a]">Calculadora de Autonomía y Consumo</Link></li>
            <li><Link href="/guias/" className="text-[#0a2a9c] hover:text-[#c8101a]">Catálogo de Guías</Link></li>
            <li><Link href="/carlos-eden-lingan-borja/" className="text-[#0a2a9c] hover:text-[#c8101a]">Propietario: Carlos Eden Lingan Borja</Link></li>
            <li><Link href="/sobre-nosotros/" className="text-[#0a2a9c] hover:text-[#c8101a]">Sobre Nosotros y Metodología</Link></li>
            <li><Link href="/aviso-afiliados-amazon/" className="text-[#0a2a9c] hover:text-[#c8101a]">Aviso de Afiliados de Amazon</Link></li>
            <li><Link href="/politica-de-privacidad/" className="text-[#0a2a9c] hover:text-[#c8101a]">Política de Privacidad</Link></li>
            <li><Link href="/terminos-y-condiciones/" className="text-[#0a2a9c] hover:text-[#c8101a]">Términos y Condiciones</Link></li>
            <li><Link href="/aviso-legal/" className="text-[#0a2a9c] hover:text-[#c8101a]">Aviso Legal y Contacto</Link></li>
          </ul>
        </div>

        <div className="space-y-6">
          {CLUSTERS.map((cluster) => {
            const items = published.filter((a) => a.cluster === cluster.id);
            return (
              <div
                key={cluster.id}
                className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#100d0c]/10 pb-3">
                  <Link
                    href={`/categoria/${cluster.id}/`}
                    className="text-xl font-black text-[#100d0c] hover:text-[#c8101a]"
                  >
                    {cluster.icon} {cluster.name}
                  </Link>
                  <span className="font-mono text-xs font-bold text-[#100d0c]/60">
                    {items.length} activas
                  </span>
                </div>
                <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                  {items.map((art) => (
                    <li key={art.slug}>
                      <Link
                        href={`/${art.slug}/`}
                        className="font-semibold text-[#100d0c]/85 hover:text-[#c8101a] hover:underline"
                      >
                        {art.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
