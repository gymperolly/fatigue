import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  turbopack: { root: process.cwd() },
  images: { unoptimized: true }, // Local assets are already resized and encoded as WebP.
  devIndicators: false,
};
export default config;
