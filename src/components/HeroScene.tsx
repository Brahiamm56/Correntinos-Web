"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, Heart, Leaf } from "reicon-react";
import HeroImageCarousel, { type HeroImage } from "@/components/HeroImageCarousel";
import { gsap, ScrollTrigger, registerGsap } from "@/lib/gsap";

const communityHeroImages: HeroImage[] = [
  {
    src: "/hero-section/imagen-hero1.jpg",
    alt: "Acción ambiental comunitaria en Corrientes",
    caption: "Acción territorial comunitaria · Corrientes",
    position: "50% 50%",
  },
  {
    src: "/hero-section/imagen-hero2.jpg",
    alt: "Cumbre Climática de las Juventudes LCOY",
    caption: "Cumbre Climática de las Juventudes · LCOY",
    position: "50% 50%",
  },
  {
    src: "/hero-section/imagen-hero3.jpeg",
    alt: "Educación ambiental y talleres participativos",
    caption: "Educación ambiental en escuelas · Ñangareko Yvy",
    position: "50% 50%",
  },
  {
    src: "/hero-section/hero-4.jpg",
    alt: "Equipo de Correntinos frente a un mural comunitario",
    caption: "Encuentro y muralismo socioambiental · Corrientes",
    position: "50% 50%",
  },
  {
    src: "/hero-section/imagen-hero4.jpg",
    alt: "Comunidad en defensa del Parque Caraguatá",
    caption: "Defensa del Parque Caraguatá · Corrientes",
    position: "50% 50%",
  },
];

export default function HeroScene({ intro }: { intro?: string }) {
  const heroRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    registerGsap();
    const ctx = gsap.context(() => {
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-hero-reveal]",
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform",
          }
        );
      });

      media.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.to(imageRef.current, {
          yPercent: 10,
          scale: 1.05,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
        });
        gsap.to(contentRef.current, {
          yPercent: -6,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "62% top",
            end: "bottom top",
            scrub: 0.75,
            invalidateOnRefresh: true,
          },
        });
      });
    }, heroRef);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, []);

  const currentCaption = communityHeroImages[activeSlide]?.caption;

  return (
    <section ref={heroRef} id="hero" className="hero-scene relative isolate flex items-center overflow-hidden bg-[#0a2f23]">
      <div ref={imageRef} className="absolute inset-x-[-4%] -top-[10%] -bottom-[10%] will-change-transform">
        <HeroImageCarousel
          images={communityHeroImages}
          sizes="100vw"
          activeIndex={activeSlide}
          onIndexChange={setActiveSlide}
        />
      </div>
      <div className="photo-shade absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#071f17]/85 to-transparent"
      />

      <div ref={contentRef} className="hero-content section-container relative z-10 w-full">
        <div className="max-w-3xl">
          <span data-hero-reveal className="hero-eyebrow">
            <Leaf size={15} aria-hidden /> Fundación socioambiental · Corrientes y NEA
          </span>
          <h1 data-hero-reveal className="!text-white">
            El futuro se cuida en <span className="text-[var(--dorado-suave)]">comunidad.</span>
          </h1>
          <p
            data-hero-reveal
            className="mt-5 max-w-2xl text-base leading-relaxed text-white/88 sm:mt-6 sm:text-lg"
          >
            {intro ??
              "Somos una fundación socioambiental que transforma conocimiento, participación y alianzas en acción climática concreta para Corrientes y el NEA."}
          </p>
          <div data-hero-reveal className="hero-actions">
            <Link href="/donaciones" className="action-primary group">
              <Heart size={18} /> Donar ahora <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link href="#areas-de-impacto" className="hero-secondary-btn group">
              Conocé nuestro trabajo <ArrowDown size={18} className="transition-transform duration-300 group-hover:translate-y-1" />
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4 sm:mt-12">
          <p className="text-xs font-medium tracking-[0.02em] text-white/80" aria-live="polite">
            {currentCaption}
          </p>
          <div className="flex items-center gap-3" role="group" aria-label="Galería de portada">
            <span className="text-xs font-bold tabular-nums text-[var(--dorado-suave)]">
              0{activeSlide + 1} / 0{communityHeroImages.length}
            </span>
            <div className="flex items-center gap-1.5">
              {communityHeroImages.map((slide, index) => {
                const isActive = index === activeSlide;
                return (
                  <button
                    key={slide.src}
                    type="button"
                    onClick={() => setActiveSlide(index)}
                    aria-label={`Ver foto ${index + 1}: ${slide.caption ?? slide.alt}`}
                    aria-pressed={isActive}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isActive ? "w-7 bg-[var(--dorado)]" : "w-2.5 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
