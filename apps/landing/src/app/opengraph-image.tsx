import { ImageResponse } from "next/og";

export const alt = "SuiteASD: tu pensi alla squadra, al resto l'app";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Colours are literal here: this image is rendered outside the page, where the CSS tokens do not exist.
// They are the platform tokens: brand-500, brand-700, ink-900, ink-600, ink-50, mint-200.
const BRAND = "#3b5bff";
const BRAND_DARK = "#2639c2";
const INK = "#111827";
const INK_MUTED = "#475569";
const CANVAS = "#f6f8fc";
const MINT = "#a7f3d0";

// The app icon of the platform (apps/web icon.svg) as an image, since the renderer has no access to the page assets.
const APP_ICON = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">` +
    `<defs><linearGradient id="g" x1="12" y1="2" x2="52" y2="62" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0" stop-color="${BRAND}"/><stop offset="1" stop-color="${BRAND_DARK}"/></linearGradient></defs>` +
    `<rect width="64" height="64" rx="15" fill="url(#g)"/>` +
    `<g transform="translate(12.8 12.8) scale(1.6)" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
    `<circle cx="12" cy="12" r="10"/><path d="M11 7a16 16 20 0 1 10.98 4.362"/><path d="M12 12a13 13 0 0 1-8.66 5"/>` +
    `<path d="M16.83 13.634a16 16 0 0 1-9.267 7.328"/><path d="M20.66 17A13 13 0 0 0 12 12a13 13 0 0 1 0-10"/>` +
    `<path d="M8.17 15.366a16 16 0 0 1-1.713-11.69"/></g></svg>`,
)}`;

export const dynamic = "force-static";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: CANVAS,
          color: INK,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 44, fontWeight: 800 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/image does not exist inside an image response */}
          <img src={APP_ICON} width={72} height={72} alt="" />
          <div style={{ display: "flex" }}>
            Suite<span style={{ color: BRAND }}>ASD</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", fontSize: 80, fontWeight: 800, lineHeight: 1.08, letterSpacing: -2, flexWrap: "wrap" }}>
            <span style={{ marginRight: 20 }}>Tu pensi alla squadra.</span>
            <span style={{ background: MINT, padding: "0 12px" }}>Al resto, l&apos;app.</span>
          </div>
          <div style={{ fontSize: 36, color: INK_MUTED }}>Il gestionale per le società sportive, di VATO24</div>
        </div>
      </div>
    ),
    size,
  );
}
