import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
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
  images: {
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
