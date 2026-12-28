import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Going back to a page seen in the last half minute does not ask the server again.
    staleTimes: { dynamic: 30 },
    // Quote requests carry up to 5 photos, resized in the browser first
    // (Vercel caps a request body at 4.5 MB).
    serverActions: { bodySizeLimit: "4mb" },
  },
  // Read from disk by the route that hands it to administrators.
  outputFileTracingIncludes: { "/api/admin/guia": ["./guia/*.pdf"] },
  // Pages that moved: old links and search results still arrive.
  redirects: async () => [
    { source: "/faq", destination: "/sobre#perguntas", permanent: false },
    { source: "/servicos/pecas", destination: "/loja", permanent: false },
  ],
  // Files of the site itself, kept by the browser between visits.
  headers: async () => [
    {
      source: "/:folder(images|servicos|videos)/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    },
  ],
  images: {
    // The resized copies are kept for a month instead of being made again every few hours.
    minimumCacheTTL: 2678400,
    dangerouslyAllowSVG: true,
    contentDispositionType: "inline",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
