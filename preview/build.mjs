// Builds a single self-contained HTML preview of the prospectus (no backend).
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "fs";
const logo = "data:image/png;base64," + readFileSync("public/brand/accelerate-learning-logo.png").toString("base64");
const founder = "data:image/jpeg;base64," + readFileSync("public/brand/founder-sundeep.jpg").toString("base64");
const teaching = "data:image/jpeg;base64," + readFileSync("public/brand/founder-presenting.jpg").toString("base64");
const resultImgs = Object.fromEntries(readdirSync("public/results").map((f) => ["/results/" + f, "data:image/webp;base64," + readFileSync("public/results/" + f).toString("base64")]));
const r = await build({
  entryPoints: ["preview/entry.tsx"], bundle: true, alias: { "next/link": "./preview/shims/next-link.tsx" }, minify: true, write: false, format: "iife", jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_BOOKING_URL": "undefined", "process.env.NEXT_PUBLIC_PRIVACY_URL": "undefined", "process.env.NEXT_PUBLIC_GA4_ID": "undefined", "process.env.NEXT_PUBLIC_META_PIXEL_ID": "undefined", "process.env.FORMS_PROVIDER": "undefined", LOGO_DATA_URI: JSON.stringify(logo), FOUNDER_DATA_URI: JSON.stringify(founder), TEACHING_DATA_URI: JSON.stringify(teaching), RESULT_DATA_URIS: JSON.stringify(resultImgs) },
});
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const css = ':root{--font-body:"Source Sans 3";--font-display-face:"Bricolage Grotesque"}\n' + readFileSync("src/app/globals.css", "utf8");
const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Accelerate Learning prospectus preview</title>
<meta name="claude:search" content="Interactive preview of a parent-facing digital prospectus for three six-month specialist academic programmes (GCSE Mathematics, A-level Mathematics, A-level Chemistry). Parents explore programmes, an expandable month-by-month learning pathway, the teaching model and weekly pricing, then try a five-step register-your-interest form. Slate and teal brand styling, mobile-first.">
<link rel="icon" href="${logo}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Source+Sans+3:wght@400;600;700&display=swap">
<style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`;
mkdirSync("preview/dist", { recursive: true });
writeFileSync("preview/dist/index.html", html);
console.log("wrote preview/dist/index.html", (html.length / 1024).toFixed(0) + " KB");
