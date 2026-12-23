import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The social-preview routes read these at request time.
  outputFileTracingIncludes: { "/**": ["./assets/og-fonts/*.ttf", "./public/logo.png"] },
};

export default nextConfig;
