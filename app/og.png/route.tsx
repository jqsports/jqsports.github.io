// The site card image (1200 x 630), drawn at export time. An explicit .png name so GitHub Pages
// serves it as image/png (spec 0001, "Open Graph image"). Font: next/og's bundled default, no network.
import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/brand";
import { SITE_TAGLINE } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: BRAND.background,
          color: BRAND.foreground,
        }}
      >
        <div style={{ display: "flex", fontSize: 32, letterSpacing: 8, color: BRAND.accent }}>NBA · NFL</div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 132, lineHeight: 1 }}>
          <span>JQ&nbsp;</span>
          <span style={{ color: BRAND.accent }}>Sports</span>
        </div>
        <div style={{ display: "flex", marginTop: 32, fontSize: 40, color: BRAND.muted, maxWidth: 900 }}>{SITE_TAGLINE}</div>
        <div style={{ display: "flex", marginTop: 56, width: 160, height: 10, borderRadius: 5, background: BRAND.accent }} />
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
