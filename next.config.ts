import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Quote requests carry up to 5 photos, resized in the browser first
    // (Vercel caps a request body at 4.5 MB).
    serverActions: { bodySizeLimit: "4mb" },
  },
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
