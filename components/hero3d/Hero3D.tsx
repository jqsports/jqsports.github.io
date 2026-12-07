"use client";

import { useEffect, useRef } from "react";
import { HERO_QUERY, canUseWebGL } from "@/lib/motion";

/**
 * The 3D hero gate (spec 0001, M5, AC-5). The flat hero is plain server HTML and always stays.
 * Only on a desktop wider than 1024 px, with motion allowed and WebGL working, does this import()
 * the Three.js scene and draw it into an aria-hidden box behind the hero text. If the media query
 * stops matching it stops the scene; on context loss or any error it stops for good this visit.
 */
export function Hero3D() {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia(HERO_QUERY);
    let stopScene: (() => void) | null = null;
    let attempt = 0; // bumps on every stop, so a slow import() that lands late is thrown away
    let failed = false;
    let unmounted = false;

    const stop = () => {
      attempt += 1;
      stopScene?.();
      stopScene = null;
    };
    const giveUp = () => {
      failed = true;
      stop();
    };

    const start = async () => {
      if (failed || unmounted || stopScene || !query.matches) return;
      if (!canUseWebGL(() => document.createElement("canvas"))) {
        failed = true;
        return;
      }
      const mine = ++attempt;
      try {
        const { startHeroScene } = await import("./scene");
        if (mine !== attempt || failed || unmounted || !query.matches) return;
        stopScene = startHeroScene(box, () => {
          stopScene = null;
          giveUp();
        });
      } catch {
        giveUp(); // blocked chunk, no WebGL after all, or a scene error: the flat hero stays
      }
    };

    const onChange = () => {
      if (query.matches) void start();
      else stop();
    };
    query.addEventListener("change", onChange);
    void start();

    return () => {
      unmounted = true;
      query.removeEventListener("change", onChange);
      stop();
    };
  }, []);

  return (
    <div
      ref={boxRef}
      data-hero-3d
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 min-[1025px]:block"
    />
  );
}
