// Builds registry.html and chat.html: one self-contained file each.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { bundle, OVERLAY, ROOT, SHIM, VENDOR } from "./lib.mjs";

const cache = join(ROOT, ".cache");
mkdirSync(cache, { recursive: true });
const PAGES = {
  registry: { title: "Aomi Registry: tokens and components", description: "Every Aomi token and component, live, with its production source." },
  chat: { title: "Aomi Chat mock", description: "A synthetic Aomi conversation built from the registry. No funds, no backend." },
};
const only = process.argv.slice(2);
const font = (name) => `data:font/woff2;base64,${readFileSync(join(ROOT, name)).toString("base64")}`;

/** Tailwind over the same sources the bundle uses, so no class goes missing. */
function css(page, variant) {
  const theme = variant === "production" ? join(VENDOR, "widget/src/themes/default.css") : join(cache, "v2-theme.css");
  if (variant !== "production") {
    const overlay = join(OVERLAY, "widget/src/themes/default.css");
    const source = existsSync(overlay) ? overlay : join(VENDOR, "widget/src/themes/default.css");
    writeFileSync(theme, readFileSync(source, "utf8").replace('@import "../../design-tokens.css";', `@import "${join(ROOT, "tokens/design-tokens.css")}";`));
  }
  const input = join(cache, `${page}-${variant}.css`), output = join(cache, `${page}-${variant}.out.css`);
  writeFileSync(input, `@import "tailwindcss" source(none);
@import "tw-animate-css";
@import "${theme}";
@source "${VENDOR}/widget/src/**/*.{ts,tsx}";
@source "${OVERLAY}/widget/src/**/*.{ts,tsx}";
@source "${ROOT}/src/**/*.{ts,tsx}";
@import "${ROOT}/src/page.css";
`);
  execFileSync(join(ROOT, "node_modules/.bin/tailwindcss"), ["-i", input, "-o", output, "--minify"], { stdio: ["ignore", "ignore", "pipe"] });
  return readFileSync(output, "utf8");
}

const FACES = `@font-face{font-family:"Geist";src:url(${font("geist-latin.woff2")}) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"Geist Mono";src:url(${font("geist-mono-latin.woff2")}) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"PT Serif";src:url(${font("pt-serif-regular-latin.woff2")}) format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"PT Serif";src:url(${font("pt-serif-bold-latin.woff2")}) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:"Source Serif 4";src:url(${font("source-serif-4-latin.woff2")}) format("woff2");font-weight:200 900;font-display:swap}`;

for (const [page, meta] of Object.entries(PAGES)) {
  if (only.length && !only.includes(page)) continue;
  const parts = {};
  for (const variant of ["v2", "production"]) {
    // Production falls back to the overlay only for the files it does not have.
    const roots = variant === "v2" ? [SHIM, OVERLAY, VENDOR] : [SHIM, VENDOR, OVERLAY];
    const out = await bundle({ entry: join(ROOT, `src/${page}/main.tsx`), roots, define: { __VARIANT__: JSON.stringify(variant), __TOKENS_CSS__: page === "registry" ? JSON.stringify(readFileSync(join(ROOT, "tokens/design-tokens.css"), "utf8")) : '""' } }).catch((error) => {
      console.error(error.errors.map((e) => `${e.location?.file ?? ""}:${e.location?.line ?? ""} ${e.text}`).join("\n"));
      process.exit(1);
    });
    parts[variant] = { js: out.outputFiles.find((f) => f.path.endsWith(".js")).text.replaceAll("</script", "<\\/script"), css: css(page, variant) };
  }
  // Both builds travel inert; the boot script starts the one the address asks for.
  const html = `<!doctype html>
<html lang="en" class="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'">
<meta name="robots" content="noindex">
<meta name="description" content="${meta.description}">
<title>${meta.title}</title>
<style>${FACES}</style>
<script type="text/plain" id="css-v2">${parts.v2.css}</script>
<script type="text/plain" id="css-production">${parts.production.css}</script>
</head>
<body>
<div id="root"></div>
<noscript>This page needs JavaScript to run Aomi’s components.</noscript>
<script type="text/plain" id="js-v2">${parts.v2.js}</script>
<script type="text/plain" id="js-production">${parts.production.js}</script>
<script>(()=>{const q=new URLSearchParams(location.search),v=q.get("set")==="production"?"production":"v2",t=q.get("theme"),h=document.documentElement;
h.dataset.set=v;const d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;h.classList.toggle("dark",d);h.classList.toggle("light",!d);
const s=document.createElement("style");s.textContent=document.getElementById("css-"+v).textContent;document.head.append(s);
const j=document.createElement("script");j.textContent=document.getElementById("js-"+v).textContent;document.body.append(j)})()</script>
</body>
</html>
`;
  writeFileSync(join(ROOT, `${page}.html`), html);
  console.log(`${page}.html ${(html.length / 1e6).toFixed(2)} MB`);
}
