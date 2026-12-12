import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // app/global-not-found.tsx: the 404 for unmatched URLs (the only root layout is under [lang]).
  experimental: { globalNotFound: true },
};

export default nextConfig;
