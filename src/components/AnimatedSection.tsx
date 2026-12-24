"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, registerGsap } from "@/lib/gsap";

interface AnimatedSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
}

export default function AnimatedSection({ children, className = "", delay = 0, distance = 22 }: AnimatedSectionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGsap();
    const element = ref.current;
    if (!element) return;

    const context = gsap.context(() => {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reducedMotion) {
        gsap.set(element, { clearProps: "all", opacity: 1 });
        return;
      }

      gsap.fromTo(
        element,
        { y: distance, opacity: 0, willChange: "transform, opacity" },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
          delay: delay / 1000,
          ease: "power3.out",
          clearProps: "willChange,opacity,transform",
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            once: true,
          },
        },
      );
    }, ref);

    return () => context.revert();
  }, [delay, distance]);

  return (
    <div ref={ref} className={`motion-item ${className}`}>
      {children}
    </div>
  );
}
