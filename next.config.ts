import type { NextConfig } from "next";

// The live demo is a static export on GitHub Pages, served from
// https://spideyyy-man.github.io/ai-engineering-os/. Only the Pages workflow
// sets GITHUB_PAGES=true, so local dev and other hosts are unaffected.
const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  ...(isGithubPages && {
    output: "export",
    basePath: "/ai-engineering-os",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};

export default nextConfig;
