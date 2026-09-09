import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactCompiler: true,
  allowedDevOrigins: ["**.*", "127.0.0.1"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.xn--os4bm5dj7a.com" },
      { protocol: "https", hostname: "dev.cdn.xn--os4bm5dj7a.com" },
    ],
  },
  async rewrites() {
    const backendOrigin = process.env.API_BASE_URL ?? "http://127.0.0.1:8080";

    return [
      {
        source: "/api/:path*",
        destination: `${backendOrigin}/api/:path*`,
      },
      {
        source: "/oauth2/:path*",
        destination: `${backendOrigin}/oauth2/:path*`,
      },
    ];
  },
};

export default nextConfig;
