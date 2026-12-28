import type { Metadata } from "next";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías y Comparativas de Patinetes Eléctricos | ${SITE_DOMAIN}`,
  description:
    "Explora todas las comparativas de patinetes eléctricos, neumáticos, cascos, candados, cargadores y guías técnicas activas en MiPatinete.top.",
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default async function GuiasPage({
  searchParams,
}: {
  searchParams: Promise<{ pagina?: string }>;
}) {
  const { pagina } = await searchParams;
  const pageNum = Math.max(1, Number.parseInt(pagina || "1", 10) || 1);
  const published = getPublishedArticleIndex().sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  return (
    <ClusterHubView
      title="Todas las Guías y Comparativas"
      badge="Catálogo Activo MiPatinete.top"
      description="Índice completo de análisis de modelos en Amazon, rankings pilares, comparativas cara a cara y guías técnicas de mantenimiento, autonomía y normativa DGT."
      articles={published}
      currentPage={pageNum}
      basePath="/guias"
    />
  );
}
