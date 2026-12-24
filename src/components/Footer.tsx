"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  ChatRound,
  CheckCircle,
  Envelope,
  Instagram,
  MapPoint,
} from "reicon-react";

const navigation = [
  { href: "/", label: "Inicio" },
  { href: "/quienes-somos", label: "Quiénes somos" },
  { href: "/noticias", label: "Noticias" },
  { href: "/tienda", label: "Tienda" },
];
const getInvolved = [
  { href: "/donaciones", label: "Donaciones" },
  { href: "/trabaja-con-nosotros", label: "Trabajá con nosotros" },
  { href: "/contacto", label: "Contacto" },
];

export default function Footer({
  email,
  whatsapp,
  location,
}: {
  email: string;
  whatsapp: string;
  location: string;
}) {
  const pathname = usePathname();
  const [subscriberEmail, setSubscriberEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  if (pathname.startsWith("/admin")) return null;
  const whatsappHref = whatsapp.replace(/[^\d]/g, "");

  async function handleSubscribe(event: React.FormEvent) {
    event.preventDefault();
    const cleaned = subscriberEmail.trim();
    if (!cleaned || !cleaned.includes("@")) {
      setStatus("error");
      setFeedback("Ingresá un correo válido.");
      return;
    }

    setStatus("sending");
    setFeedback("");

    try {
      const response = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: email,
          subject: `Nueva suscripción a novedades: ${cleaned}`,
          subscriberEmail: cleaned,
        }),
      });

      if (!response.ok) {
        throw new Error("No pudimos registrar tu suscripción.");
      }

      setStatus("sent");
      setFeedback("¡Gracias! Registramos tu correo para compartir novedades y convocatorias.");
      setSubscriberEmail("");
    } catch {
      setStatus("error");
      setFeedback("No pudimos enviarlo en este momento. Podés escribirnos por WhatsApp.");
    }
  }

  return (
    <footer className="site-footer bg-[#0a2f23] text-white">
      <div className="section-container !pb-8 !pt-16">
        <div className="footer-intro mb-12 border-b border-white/15 pb-12 lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-12">
          <div>
            <p className="section-label !text-[var(--dorado-suave)]">Corrientes, Argentina</p>
            <h2 className="max-w-3xl !text-[2.4rem] !text-white sm:!text-[3.4rem]">
              El cambio también empieza con vos.
            </h2>
          </div>

          <div className="mt-8 rounded-2xl border border-white/15 bg-white/5 p-5 sm:p-6 lg:mt-0">
            <p className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--dorado-suave)]">
              Recibí novedades y convocatorias
            </p>
            <p className="mt-1.5 text-sm text-white/75">
              Enterate de campañas, talleres y jornadas de voluntariado en Corrientes.
            </p>
            {status === "sent" ? (
              <p
                role="status"
                className="mt-4 flex items-center gap-2 text-sm font-semibold text-[var(--dorado-suave)]"
              >
                <CheckCircle size={18} className="shrink-0" />
                {feedback}
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Tu correo electrónico
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  required
                  value={subscriberEmail}
                  onChange={(e) => setSubscriberEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="min-h-12 flex-1 rounded-full border border-white/25 bg-[#071f17]/70 px-4 text-sm text-white placeholder:text-white/50 focus:border-[var(--dorado)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="action-primary shrink-0 !rounded-full"
                >
                  {status === "sending" ? "Enviando..." : "Sumarme"} <ArrowRight size={16} />
                </button>
              </form>
            )}
            {status === "error" && (
              <p role="alert" className="mt-2.5 text-xs text-amber-200">
                {feedback}
              </p>
            )}
          </div>
        </div>

        <div className="footer-grid grid gap-12 md:grid-cols-[minmax(0,1.7fr)_repeat(2,minmax(0,0.7fr))]">
          <div className="footer-brand">
            <Link href="/" className="inline-flex items-center gap-3" aria-label="Ir al inicio">
              <Image
                src="/cccclogo.png"
                alt="Fundación Correntinos Contra el Cambio Climático"
                width={64}
                height={64}
                quality={95}
                className="h-10 w-10 object-contain"
              />
              <span className="text-lg leading-tight text-white" style={{ fontFamily: "var(--font-heading)" }}>
                Fundación Correntinos
                <span className="mt-1 block font-sans text-[10px] font-bold uppercase tracking-[0.1em] text-white/55">
                  Contra el cambio climático
                </span>
              </span>
            </Link>
            <p className="mt-5 text-sm leading-relaxed text-white/65">
              Impulsamos educación ambiental, participación ciudadana e incidencia pública para cuidar los ecosistemas y comunidades del Nordeste argentino.
            </p>
            <div className="mt-7 flex items-center gap-5 text-white/80">
              <a
                href="https://www.instagram.com/correntinosclim/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="icon-button"
              >
                <Instagram size={21} />
              </a>
              <a
                href={`https://wa.me/${whatsappHref}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp"
                className="icon-button"
              >
                <ChatRound size={21} />
              </a>
              <a
                href={`mailto:${email}`}
                aria-label="Correo electrónico"
                title="Correo electrónico"
                className="icon-button"
              >
                <Envelope size={21} />
              </a>
            </div>
          </div>
          <div className="footer-links">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.1em] !text-[var(--dorado-suave)]">
              Navegación
            </h3>
            <ul className="mt-5 space-y-3">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-white/65 transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer-links">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.1em] !text-[var(--dorado-suave)]">
              Involucrate
            </h3>
            <ul className="mt-5 space-y-3">
              {getInvolved.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-white/65 transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/65 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Fundación Correntinos Contra el Cambio Climático.</p>
          <p className="flex items-center gap-1.5">
            <MapPoint size={15} /> {location}
          </p>
        </div>
      </div>
    </footer>
  );
}
