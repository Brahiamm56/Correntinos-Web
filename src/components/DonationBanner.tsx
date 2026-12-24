import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, Leaf, ShieldCheck } from "reicon-react";
import AnimatedSection from "@/components/AnimatedSection";
import type { ProgramaDonacion } from "@/types/database";

const ways = ["Educación ambiental", "Trabajo territorial", "Incidencia climática"];

interface DonationBannerProps {
  programas?: ProgramaDonacion[];
  whatsapp?: string;
}

export default function DonationBanner({ programas = [], whatsapp }: DonationBannerProps) {
  const featuredProgramas = programas.slice(0, 3);
  const whatsappHref = whatsapp
    ? `https://wa.me/${whatsapp.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
        "Hola, quiero consultar cómo colaborar con la fundación."
      )}`
    : "/donaciones";

  return (
    <section
      id="donar"
      className="relative isolate overflow-hidden warm-section border-y border-[var(--dorado)]/25"
    >
      <div className="absolute inset-0 -z-10">
        <Image
          src="/donaciones/dona-fondo.jpg"
          alt="Voluntariado y acción climática en Corrientes"
          fill
          sizes="100vw"
          quality={80}
          className="object-cover object-[center_58%] opacity-35"
        />
        <div className="absolute inset-0 bg-[var(--crema)]/72" />
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--crema)]/85 via-[var(--crema)]/75 to-[var(--crema)]/90" />
      </div>

      <div className="section-container !py-16 sm:!py-20">
        <AnimatedSection>
          <div className="flex flex-col gap-6 border-b border-[var(--border-strong)] pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <span className="section-label">
                <Leaf size={16} /> Sostener el trabajo
              </span>
              <h2 className="section-title">Tu apoyo hace crecer el cambio.</h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--gris-calido)] sm:text-lg">
                Cada aporte sostiene programas continuos de educación ambiental, biodiversidad e incidencia climática en Corrientes y el NEA.
              </p>
            </div>
            <Link href="/donaciones" className="action-link shrink-0">
              Ver página de donaciones <ArrowRight size={18} />
            </Link>
          </div>
        </AnimatedSection>

        {featuredProgramas.length > 0 ? (
          <div className="mt-10">
            <div
              className={`grid gap-6 ${
                featuredProgramas.length === 1
                  ? "max-w-2xl"
                  : featuredProgramas.length === 2
                    ? "md:grid-cols-2"
                    : "md:grid-cols-2 lg:grid-cols-3"
              }`}
            >
              {featuredProgramas.map((programa, index) => (
                <AnimatedSection key={programa.id} delay={index * 80} className="h-full">
                  <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-sm transition-shadow duration-300 hover:shadow-md">
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--verde-palido)]">
                      {programa.imagen_url ? (
                        <Image
                          src={programa.imagen_url}
                          alt={programa.titulo}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover transition-transform duration-500 hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[var(--verde-hoja)]">
                          <Heart size={36} />
                        </div>
                      )}
                      <span className="tag absolute left-3 top-3 !bg-white/95 shadow-sm">
                        Programa activo
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="text-xl font-bold leading-snug text-[var(--verde-profundo)]">
                        {programa.titulo}
                      </h3>
                      {programa.descripcion && (
                        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-[var(--gris-calido)]">
                          {programa.descripcion}
                        </p>
                      )}
                      <div className={programa.descripcion ? "mt-6" : "mt-auto pt-6"}>
                        <a
                          href={programa.link_mercadopago}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="action-primary w-full justify-center"
                        >
                          Donar con Mercado Pago <ArrowRight size={18} />
                        </a>
                      </div>
                    </div>
                  </article>
                </AnimatedSection>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6">
              <p className="flex items-center gap-2 text-xs font-semibold text-[var(--gris-medio)] sm:text-sm">
                <ShieldCheck size={18} className="shrink-0 text-[var(--verde-hoja)]" />
                Pago directo y seguro a través del enlace oficial de Mercado Pago de la fundación.
              </p>
              {programas.length > 3 && (
                <Link href="/donaciones" className="action-link text-sm">
                  Ver los {programas.length} programas activos <ArrowRight size={16} />
                </Link>
              )}
            </div>
          </div>
        ) : (
          <AnimatedSection>
            <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)] lg:items-end">
              <div className="rounded-2xl border border-[var(--border)] bg-white/90 p-6 sm:p-8">
                <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[var(--verde-hoja)]">
                  Tu apoyo acompaña
                </p>
                <ul className="mt-4 divide-y divide-[var(--border)]">
                  {ways.map((way) => (
                    <li key={way} className="py-3 font-semibold text-[var(--verde-profundo)]">
                      {way}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Link href="/donaciones" className="action-primary">
                  <Heart size={18} /> Ir a donaciones <ArrowRight size={18} />
                </Link>
                {whatsapp && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    Consultar por WhatsApp
                  </a>
                )}
              </div>
            </div>
          </AnimatedSection>
        )}
      </div>
    </section>
  );
}
