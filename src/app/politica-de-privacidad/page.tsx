import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Política de Privacidad | ${SITE_DOMAIN}`,
  description: `Política de privacidad, cookies, Google AdSense, chat de asesoría y tratamiento de datos personales en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PrivacidadPage() {
  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <h1 className="text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Política de Privacidad
          </h1>
          <p className="mt-3 text-sm text-[#ece0d8]/75">
            Última actualización: 28 de diciembre de 2026 · {SITE_DOMAIN}
          </p>
        </header>

        <article className="space-y-5 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 text-base leading-relaxed text-[#100d0c]/85 sm:p-10">
          <h2 className="text-xl font-black text-[#100d0c]">1. Responsable del tratamiento</h2>
          <p>
            Esta web (<strong>{SITE_DOMAIN}</strong>) pertenece a{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>
            , domiciliado en <strong>{LEGAL_OWNER.address}</strong>, con correo electrónico de
            contacto{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">2. Datos recopilados y finalidad</h2>
          <p>
            Navegar por {SITE_DOMAIN} y usar nuestra Calculadora de Autonomía no requiere registro ni
            entrega de datos personales. La preferencia de tienda Amazon (España o USA/Latam) se
            almacena únicamente de forma local en el navegador del usuario (<code>localStorage</code>
            ). Si utilizas voluntariamente nuestro chat de asesoría en línea o nos escribes por
            correo electrónico, almacenamos únicamente los mensajes de la consulta para brindarte
            soporte técnico y mejorar el contenido editorial.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">
            3. Publicidad de Google AdSense y Cookies de terceros
          </h2>
          <p>
            {SITE_DOMAIN} utiliza Google AdSense para mostrar anuncios relevantes. Proveedores
            externos, incluido Google, utilizan cookies para publicar anuncios basados en visitas
            anteriores del usuario a este u otros sitios web. Puedes gestionar o desactivar la
            publicidad personalizada desde la configuración de anuncios de Google o en las opciones
            de privacidad de tu navegador.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">4. Derechos del usuario</h2>
          <p>
            Puedes solicitar acceso, rectificación o eliminación de cualquier consulta enviada por
            correo electrónico o chat escribiendo en cualquier momento a{" "}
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
