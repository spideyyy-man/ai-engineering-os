import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";
import { cpSync } from "node:fs";
import { compileContent, watchContent } from "./src/lib/content/compile.ts";

// The live demo is a static export on GitHub Pages, served from
// https://spideyyy-man.github.io/ai-engineering-os/. Only the Pages workflow
// sets GITHUB_PAGES=true, so local dev and other hosts are unaffected.
const isGithubPages = process.env.GITHUB_PAGES === "true";

const basePath = isGithubPages ? "/ai-engineering-os" : "";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  ...(isGithubPages && {
    output: "export",
    basePath,
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};

/** The exercises run Python in the browser. It is served from this site, so no other server sees the learner. */
function copyPython() {
  for (const file of ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"]) {
    cpSync(`node_modules/pyodide/${file}`, `public/pyodide/${file}`);
  }
}

export default function config(phase: string) {
  copyPython();
  compileContent();
  if (phase === PHASE_DEVELOPMENT_SERVER) watchContent();
  return nextConfig;
}
