"use client";

import { useRef, type ReactNode } from "react";
import { MOTION_OK, headerHidden } from "@/lib/motion";
import { ScrollTrigger, gsap, useGSAP } from "./gsap";

/**
 * The sticky site header, hidden while reading down the page and back on any scroll up
 * (spec 0001, M5; the idea from the GSAP course navbar). Only with motion allowed: under reduced
 * motion it simply stays put. It always comes back when anything in it gets keyboard focus.
 */
export function HeaderMotion({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const header = ref.current;
      if (!header) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        let hidden = false;
        // One paused tween, played to hide and reversed to show (no new tween per scroll).
        const slide = gsap.to(header, { yPercent: -100, duration: 0.25, ease: "power2.out", paused: true });
        const show = (next: boolean) => {
          if (next === hidden) return;
          hidden = next;
          if (next) slide.play();
          else slide.reverse();
        };
        // Scroll direction straight from the window, with no measured scroll range, so it keeps
        // working after a client navigation to a longer or shorter page.
        const observer = ScrollTrigger.observe({
          target: window,
          type: "scroll",
          onChangeY: (self) =>
            // Never hide while keyboard focus is inside the header (a focused link must stay on screen).
            show(
              headerHidden(hidden, window.scrollY, self.deltaY > 0 ? 1 : self.deltaY < 0 ? -1 : 0) &&
                !header.contains(document.activeElement),
            ),
        });
        const onFocus = () => show(false);
        header.addEventListener("focusin", onFocus);
        return () => {
          header.removeEventListener("focusin", onFocus);
          observer.kill();
          slide.kill();
          gsap.set(header, { clearProps: "transform" });
        };
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <header ref={ref} data-site-header className={className}>
      {children}
    </header>
  );
}
