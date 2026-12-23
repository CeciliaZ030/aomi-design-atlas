// Renders the Motif component to static SVG, so the Atlas and the product share one drawing.
import { build } from "esbuild";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { aomiSource, OVERLAY, ROOT, VENDOR } from "./lib.mjs";
const out = join(ROOT, ".cache/motif.mjs");
await build({ entryPoints: [join(OVERLAY, "widget/src/ui/aomi/motif.tsx")], bundle: true, format: "esm", platform: "node", packages: "external", jsx: "automatic", outfile: out, plugins: [aomiSource({ roots: [OVERLAY, VENDOR] })] });
const { Motif } = await import(out);
const states = { "pearl-open": { name: "pearl" }, "pearl-held": { name: "pearl", state: "held" }, "pearl-set": { name: "pearl", state: "set" }, "thread-loose": { name: "thread", state: "loose" }, "thread-joined": { name: "thread", state: "joined" }, "orbit-still": { name: "orbit" }, "veil-0": { name: "veil", layers: 0 }, "veil-2": { name: "veil", layers: 2 }, "veil-3": { name: "veil", layers: 3 }, "ripple-sending": { name: "ripple", state: "sending" }, "ripple-landed": { name: "ripple", state: "landed" }, "ripple-broken": { name: "ripple", state: "broken" }, "horizon-full": { name: "horizon", left: 1 }, "horizon-low": { name: "horizon", left: 0.35 }, "horizon-gone": { name: "horizon", left: 0 } };
writeFileSync(join(ROOT, "registry/glyphs.json"), JSON.stringify(Object.fromEntries(Object.entries(states).map(([key, props]) => [key, renderToStaticMarkup(createElement(Motif, props)).replace(/ class="[^"]*"/, "").replace(/ data-m[a-z]+="[^"]*"/g, "")])), null, 1) + "\n");
console.log(`${Object.keys(states).length} glyphs`);
