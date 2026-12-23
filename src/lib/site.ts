/** The address links and share images are built from. Vercel fills in the production domain by itself. */
export function siteUrl(): URL {
  const own = process.env.SITE_URL?.trim();
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return new URL(own || (vercel ? `https://${vercel}` : 'http://localhost:3000'));
}
