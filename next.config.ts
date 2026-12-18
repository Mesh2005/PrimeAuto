import type { NextConfig } from "next";
const config: NextConfig = {
  transpilePackages: ["three"],
  devIndicators: false,
  // How to Buy is now a section of the home page; old links and bookmarks land on it.
  async redirects() {
    return [{ source: "/how-to-buy", destination: "/#how-to-buy", permanent: true }];
  },
};
export default config;
