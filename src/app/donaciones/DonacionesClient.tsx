"use client";

import Image from "next/image";
import { ArrowRight, Envelope, Leaf, Phone, ShieldCheck } from "reicon-react";
import type { ProgramaDonacion } from "@/types/database";

const destinations = [
  {
    title: "Educación ambiental",
    text: "Talleres, materiales y experiencias para acercar la agenda climática a más comunidades.",
  },
  {
    title: "Acción en territorio",
    text: "Proyectos vinculados con biodiversidad, humedales y fortalecimiento de redes locales.",
  },
  {
    title: "Incidencia y articulación",
    text: "Investigación, alianzas y participación en espacios donde se deciden políticas ambientales.",
  },
];

interface DonacionesClientProps {
  programas: ProgramaDonacion[];
  email: string;
  phone: string;
  whatsapp: string;
}

export default function DonacionesClient({
  programas,
  email,
  phone,
  whatsapp,
}: DonacionesClientProps) {
  const phoneHref = phone.replace(/[^+\d]/g, "");
  const whatsappHref = `https://wa.me/${whatsapp.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
    "Hola, quiero consultar cómo colaborar con la fundación."
  )}`;

  return (
    <div className="min-h-screen bg-[var(--papel)] pt-[4.75rem]">
      <section className="page-hero relative isolate overflow-hidden dark-section">
        <div className="absolute inset-0 -z-10">
          <Image
            src="/donaciones/dona-fondo.jpg"
            alt="Donar para sostener la acción climática"
            fill
            sizes="100vw"
            quality={90}
            loading="eager"
            className="object-cover object-center"
          />
          <div className="photo-shade absolute inset-0" />
        </div>
        <div className="section-container !py-16 sm:!py-24">
          <div className="grid gap-7 lg:grid-cols-[minmax(0,1.05fr)_minmax(20rem,0.95fr)] lg:items-end">
            <div className="max-w-3xl">
              <p className="section-label !text-[var(--dorado-suave)]">Donaciones</p>
              <h1 className="!text-white">Tu aporte se convierte en acción.</h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
                Elegí el programa al que querés apoyar y realizá tu donación de forma directa a través de Mercado Pago.
              </p>
            </div>
            <p className="hidden border-t border-white/20 pt-5 text-sm leading-relaxed text-white/70 lg:block">
              Cada programa refleja una línea de trabajo activa en territorio, educación ambiental e incidencia climática.
            </p>
          </div>
        </div>
      </section>

      <section className="section-container !py-12 sm:!py-16" aria-label="Programas de donación">
        <div className="mb-8 flex flex-col gap-3 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-label">Programas activos</p>
            <h2 className="!text-3xl sm:!text-4xl">Elegí dónde sumar tu aporte.</h2>
          </div>
          <p className="max-w-md text-sm text-[var(--gris-calido)]">
            Al seleccionar un programa serás redirigido directamente al enlace oficial de Mercado Pago.
          </p>
        </div>

        {programas.length === 0 ? (
          <div className="border border-[var(--border)] bg-white p-8 sm:p-12">
            <h3 className="text-xl font-bold text-[var(--verde-profundo)]">
              Próximamente nuevos programas de donación
            </h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--gris-calido)]">
              En este momento no hay campañas publicadas, pero podés escribirnos directamente para coordinar tu aporte o alianza.
            </p>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="action-primary mt-6 w-full sm:w-fit"
            >
              Consultar por WhatsApp <ArrowRight size={18} />
            </a>
          </div>
        ) : (
          <div
            className={`grid gap-8 ${
              programas.length === 1
                ? "max-w-2xl"
                : programas.length === 2
                  ? "md:grid-cols-2"
                  : "md:grid-cols-2 lg:grid-cols-3"
            }`}
          >
            {programas.map((programa) => (
              <article
                key={programa.id}
                className="flex flex-col overflow-hidden border border-[var(--border)] bg-white transition-shadow duration-300 hover:shadow-md"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--crema)]">
                  {programa.imagen_url ? (
                    <Image
                      src={programa.imagen_url}
                      alt={programa.titulo}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[var(--verde-profundo)]/10 text-[var(--verde-hoja)]">
                      <Leaf size={36} />
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-xl font-bold leading-snug text-[var(--verde-profundo)]">
                    {programa.titulo}
                  </h3>
                  {programa.descripcion && (
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--gris-calido)]">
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
            ))}
          </div>
        )}
      </section>

      <section className="dark-section">
        <div className="section-container !py-16 sm:!py-20">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
            <div>
              <p className="section-label !text-[var(--dorado-suave)]">Destino del apoyo</p>
              <h2 className="!text-white">Recursos para sostener trabajo de largo plazo.</h2>
              <p className="mt-5 text-white/80">
                Tu apoyo acompaña nuestros programas en territorio. Si tenés dudas sobre algún destino, podés escribirnos directamente.
              </p>
            </div>
            <div className="divide-y divide-white/20 border-y border-white/20">
              {destinations.map((destination) => (
                <div key={destination.title} className="grid gap-2 py-6 sm:grid-cols-[12rem_minmax(0,1fr)]">
                  <h3 className="!text-lg !text-white">{destination.title}</h3>
                  <p className="text-sm leading-relaxed text-white/68">{destination.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[var(--border)] bg-white">
        <div className="section-container grid gap-10 !py-14 md:grid-cols-3">
          <div>
            <ShieldCheck size={25} className="text-[var(--verde-hoja)]" />
            <h2 className="mt-5 !text-2xl">Pago seguro</h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--gris-calido)]">
              Cada programa enlaza directamente al checkout oficial de Mercado Pago de la fundación.
            </p>
          </div>
          <div>
            <Leaf size={25} className="text-[var(--verde-hoja)]" />
            <h2 className="mt-5 !text-2xl">Otras formas de ayudar</h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--gris-calido)]">
              También podés ofrecer tiempo, conocimiento, difusión o una alianza institucional.
            </p>
          </div>
          <div className="border-t border-[var(--border)] pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0">
            <p className="text-sm font-bold text-[var(--verde-profundo)]">Contacto directo</p>
            <div className="mt-5 space-y-4 text-sm text-[var(--gris-calido)]">
              <a href={`mailto:${email}`} className="action-link">
                <Envelope size={18} /> {email}
              </a>
              <a href={`tel:${phoneHref}`} className="action-link">
                <Phone size={18} /> {phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
