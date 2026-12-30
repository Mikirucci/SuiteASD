import type { NextConfig } from "next";

// LANDING_STATIC=1 writes plain files into out/, for any static host. The headers then live in public/_headers
// (and in the Caddyfile of the image), because there is no Next server to send them.
const isStatic = process.env.LANDING_STATIC === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  output: isStatic ? "export" : undefined,
  images: { formats: ["image/avif", "image/webp"], unoptimized: isStatic },
  headers: isStatic ? undefined : async () => [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ],
};

export default nextConfig;
