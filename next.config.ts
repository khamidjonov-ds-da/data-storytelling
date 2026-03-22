import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prevent webpack from bundling the Anthropic SDK — it's server-only (Route Handlers).
  serverExternalPackages: ["@anthropic-ai/sdk"],
};

export default nextConfig;
