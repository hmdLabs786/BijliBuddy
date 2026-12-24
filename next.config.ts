import type { NextConfig } from "next";

const isApkBuild = process.env.BUILD_TARGET === "apk";

const nextConfig: NextConfig = {
  ...(isApkBuild
    ? {
        output: "export",
        images: {
          unoptimized: true,
        },
      }
    : {}),
};

export default nextConfig;
