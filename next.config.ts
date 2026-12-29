import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The site is fully static, so it can be served from any static host.
  output: "export",
  reactCompiler: true,
  reactStrictMode: true,
};

export default nextConfig;
