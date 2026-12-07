"use client";

import { useRef, type ReactNode } from "react";
import { MOTION_OK } from "@/lib/motion";
import { gsap, useGSAP } from "./gsap";

/**
 * The home hero section with its entrance motion (spec 0001, M5): a light clip path reveal and the
 * title word by word. The server HTML is the finished, fully visible hero; GSAP sets a start state
 * only inside gsap.matchMedia(MOTION_OK), so reduced motion (or no JavaScript) shows it as is.
 */
export function HeroMotion({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
        timeline
          .from(ref.current, { clipPath: "inset(0% 0% 10% 0%)", duration: 0.9, clearProps: "clipPath" })
          .from("[data-word]", { yPercent: 60, opacity: 0, duration: 0.7, stagger: 0.12, clearProps: "transform,opacity" }, 0.1);
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} data-hero className={className}>
      {children}
    </section>
  );
}
