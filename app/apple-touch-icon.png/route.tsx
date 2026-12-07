// The home screen icon (180 x 180 PNG) for Safari and iOS, which do not use the SVG icon.
// A route with an explicit .png name, like og.png, so GitHub Pages serves it as image/png.
// Drawn at export time from the same brand colours as app/icon.svg; linked in app/layout.tsx.
import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/brand";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: BRAND.background,
        }}
      >
        <div
          style={{
            width: 124,
            height: 124,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 62,
            border: `8px solid ${BRAND.accent}`,
            color: BRAND.foreground,
            fontSize: 52,
          }}
        >
          JQ
        </div>
      </div>
    ),
    { width: 180, height: 180 },
  );
}
