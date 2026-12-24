"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, registerGsap } from "@/lib/gsap";

export type HeroImage = {
  src: string;
  alt: string;
  caption?: string;
  position?: string;
};

interface HeroImageCarouselProps {
  images: HeroImage[];
  sizes: string;
  activeIndex?: number;
  onIndexChange?: (index: number) => void;
}

const HOLD_MS = 6000;

export default function HeroImageCarousel({
  images,
  sizes,
  activeIndex,
  onIndexChange,
}: HeroImageCarouselProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const currentIndex = activeIndex ?? internalIndex;
  const layerRefs = useRef<Array<HTMLImageElement | null>>([]);
  const prevIndexRef = useRef(0);

  const setSlide = useCallback(
    (next: number) => {
      if (onIndexChange) {
        onIndexChange(next);
      } else {
        setInternalIndex(next);
      }
    },
    [onIndexChange]
  );

  useEffect(() => {
    if (images.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      setSlide((currentIndex + 1) % images.length);
    }, HOLD_MS);
    return () => window.clearInterval(timer);
  }, [currentIndex, images.length, setSlide]);

  useEffect(() => {
    registerGsap();
    const layers = layerRefs.current.filter((layer): layer is HTMLImageElement => Boolean(layer));
    if (!layers.length) return;

    const prevIndex = prevIndexRef.current;
    const currentLayer = layers[currentIndex];
    const prevLayer = layers[prevIndex];

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prevIndex === currentIndex) {
      layers.forEach((layer, idx) => {
        gsap.set(layer, {
          autoAlpha: idx === currentIndex ? 1 : 0,
          scale: idx === currentIndex ? 1 : 1.03,
        });
      });
      return;
    }

    if (reduced) {
      layers.forEach((layer, idx) => {
        gsap.set(layer, { autoAlpha: idx === currentIndex ? 1 : 0, scale: 1 });
      });
    } else {
      if (prevLayer) {
        gsap.to(prevLayer, { autoAlpha: 0, scale: 1.02, duration: 1.1, ease: "power2.inOut" });
      }
      if (currentLayer) {
        gsap.fromTo(
          currentLayer,
          { autoAlpha: 0, scale: 1.045 },
          { autoAlpha: 1, scale: 1, duration: 1.1, ease: "power2.inOut" }
        );
      }
    }

    prevIndexRef.current = currentIndex;
  }, [currentIndex]);

  return (
    <div className="relative h-full w-full">
      {images.map((image, index) => (
        <Image
          key={image.src}
          ref={(node) => {
            layerRefs.current[index] = node;
          }}
          src={image.src}
          alt={image.alt}
          fill
          preload={index === 0}
          loading={index === 0 ? undefined : "lazy"}
          quality={82}
          sizes={sizes}
          aria-hidden={index !== currentIndex}
          className="hero-image-layer object-cover"
          style={{ objectPosition: image.position }}
        />
      ))}
    </div>
  );
}
