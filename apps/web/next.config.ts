import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@jobboard/shared-types"],
};

export default nextConfig;
