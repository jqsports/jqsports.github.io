// Motion rules (spec 0001, M5, AC-5). Pure and browser free, so node --test can check them.
// The browser pieces are components/hero3d/ (the 3D hero) and components/motion/ (GSAP).

/** GSAP motion runs only for readers who have not asked for reduced motion. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** The 3D hero needs a desktop wider than 1024 px. */
export const HERO_MIN_WIDTH = 1025;
export const DESKTOP = `(min-width: ${HERO_MIN_WIDTH}px)`;

/** One media query for the 3D hero: desktop and motion allowed. A change that stops matching stops it. */
export const HERO_QUERY = `${DESKTOP} and ${MOTION_OK}`;

type ContextLike = { getExtension(name: string): { loseContext(): void } | null } | null;
type CanvasLike = { getContext(kind: string): unknown };

/**
 * Whether the browser can draw WebGL. A throwaway canvas asks for a context (WebGL 2, then 1),
 * and the context is released at once so the test costs nothing. Any error means no.
 */
export function canUseWebGL(createCanvas: () => CanvasLike): boolean {
  try {
    const canvas = createCanvas();
    const gl = (canvas.getContext("webgl2") ?? canvas.getContext("webgl")) as ContextLike;
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Device pixel ratio for the renderer, capped at 2 (sharper costs too much for a decoration). */
export function cappedPixelRatio(devicePixelRatio: number | undefined): number {
  const ratio = typeof devicePixelRatio === "number" && Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  return Math.min(ratio, 2);
}

/** The hero title as words, for word by word motion. Spaces are kept as plain text between them. */
export function titleWords(title: string): string[] {
  return title.split(/\s+/).filter((word) => word !== "");
}

/**
 * Hide on scroll for the sticky header: hide when moving down past `threshold`, show when moving up
 * or near the top. Returns the new hidden state.
 */
export function headerHidden(previous: boolean, scrollY: number, direction: 1 | -1 | 0, threshold = 80): boolean {
  if (scrollY <= threshold) return false;
  if (direction === 1) return true;
  if (direction === -1) return false;
  return previous;
}
