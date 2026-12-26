const isProduction = process.env.NODE_ENV === "production";

function absoluteUrl(name: string, value: string | undefined, developmentDefault: string): string {
  const raw = value?.trim();
  if (!raw) {
    // A production build with a localhost canonical URL would poison the sitemap and every canonical tag
    if (isProduction) throw new Error(`${name} is required for a production build (see apps/landing/.env.example)`);
    return developmentDefault;
  }
  const url = new URL(raw);
  if (isProduction && url.protocol !== "https:") throw new Error(`${name} must be an https URL in production`);
  return url.origin;
}

/** Public address of this marketing site: canonical URLs, sitemap, Open Graph. */
export const SITE_URL = absoluteUrl("NEXT_PUBLIC_SITE_URL", process.env.NEXT_PUBLIC_SITE_URL, "http://localhost:3100");

/** Address of the SuiteASD web app: where "Crea la tua società" and "Accedi" lead. */
export const APP_URL = absoluteUrl("NEXT_PUBLIC_APP_URL", process.env.NEXT_PUBLIC_APP_URL, "http://localhost:3000");
