import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdf-parse"],
  // Ensure knowledge base .md files are included in serverless function bundles
  outputFileTracingIncludes: {
    "/api/analyze": ["./lib/knowledge/**"],
    "/api/chat": ["./lib/knowledge/**"],
    "/api/mcp/[transport]": ["./lib/knowledge/**"],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        stream: false,
        crypto: false,
        buffer: false,
        zlib: false,
      };
    }
    return config;
  },
};

export default nextConfig;
