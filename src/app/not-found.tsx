import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center py-28">
      <div className="wrap max-w-xl text-center">
        <p className="font-mono text-sm font-bold uppercase tracking-widest text-[#c8101a]">
          Error 404
        </p>
        <h1 className="ravel-h mt-3 text-5xl sm:text-7xl">Ruta no encontrada.</h1>
        <p className="mt-4 text-base text-[#100d0c]/80">
          La guía o modelo que buscas no existe o ha cambiado de dirección. Puedes volver a la
          portada o calcular tu autonomía real al instante.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href="/" className="btn text-base">
            Volver al inicio
          </Link>
          <Link href="/calculadora-autonomia/" className="more">
            Abrir calculadora
          </Link>
        </div>
      </div>
    </section>
  );
}
