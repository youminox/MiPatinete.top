import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateStaticParams() {
  return CLUSTERS.map((c) => ({ cluster: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster } = await params;
  const meta = getClusterById(cluster);
  if (!meta) return { title: "Categoría no encontrada", robots: { index: false, follow: false } };

  const canonical = `${SITE_URL}/categoria/${meta.id}/`;
  return {
    title: meta.name,
    description: meta.description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "es_ES",
      url: canonical,
      title: meta.name,
      description: meta.description,
    },
  };
}

export default async function ClusterPage({
  params,
  searchParams,
}: {
  params: Promise<{ cluster: string }>;
  searchParams: Promise<{ pagina?: string }>;
}) {
  const { cluster } = await params;
  const { pagina } = await searchParams;
  const meta = getClusterById(cluster);
  if (!meta) notFound();

  const articles = getPublishedArticlesByCluster(meta.id);
  const pageNum = Math.max(1, Number.parseInt(pagina || "1", 10) || 1);

  return (
    <>
      <ClusterHubView
        title={meta.name}
        badge={meta.badge}
        description={meta.seoIntro}
        articles={articles}
        currentPage={pageNum}
        basePath={`/categoria/${meta.id}`}
      />

      {meta.faqs && meta.faqs.length > 0 && (
        <section className="border-t border-[#100d0c]/12 bg-white py-14">
          <div className="wrap max-w-4xl space-y-4">
            <h2 className="text-2xl font-black tracking-tight text-[#100d0c]">
              Preguntas clave sobre {meta.shortName}
            </h2>
            {meta.faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-[#100d0c]/12 bg-[#f6eee9] p-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-black text-[#100d0c]">
                  <span>{faq.question}</span>
                  <span className="text-[#c8101a] group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#100d0c]/82">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
