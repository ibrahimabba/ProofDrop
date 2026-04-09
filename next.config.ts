import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Aptos TS-SDK's node transport depends on `got` (a pure-ESM
  // Node-only HTTP client). Mark it as a server external so Node's own
  // import resolves it at runtime instead of being bundled.
  serverExternalPackages: ["got"],

  // Turbopack is the default bundler in Next.js 16+
  turbopack: {
    resolveAlias: {
      // `got` is Node-only; stub it out for client-side bundles
      got: { browser: "./src/lib/empty-module.ts" },
    },
  },
};

export default nextConfig;
