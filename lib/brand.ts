// Brand colours for code that cannot read CSS variables: the export time card image (M3)
// and the 3D hero (M5). Keep in step with :root in app/globals.css (a unit test checks it).
// Placeholder until the owner picks colours (owner question 2 in docs/overnight-log.md).
export const BRAND = {
  background: "#0b0f17",
  surface: "#141a26",
  foreground: "#f2f4f8",
  muted: "#a7b0c0",
  accent: "#ff6b1a",
  accentSoft: "#ffb37d",
} as const;
