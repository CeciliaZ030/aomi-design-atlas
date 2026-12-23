/** Writes registry/tokens.json: every design token in production, in draft PR #1092 and in Atlas v2. */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, VENDOR } from "./lib.mjs";
import { hex, over, resolve } from "./contrast.mjs";
const SRC = process.env.AOMI_SRC;
const DRAFT = "origin/design/foundation";
const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const vars = (text) => Object.fromEntries([...text.matchAll(/--aomi-([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].replace(/\s+/g, " ").replace(/\( /g, "(").replace(/ \)/g, ")").trim()]));
const sets = (raw) => { const css = strip(raw); const light = vars(css.slice(css.indexOf(":root,")).split("}")[0]); const dark = vars((css.split(".dark {")[1] ?? "").split("}")[0]); return { light, dark: { ...light, ...dark } }; };
const roles = (raw) => { const css = strip(raw); return vars(css.slice(css.search(/\.light,\s*\.dark \{/)).split("}")[0]); };
const git = (path) => execFileSync("git", ["-C", SRC, "show", `${DRAFT}:packages/widget/${path}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
const themeCss = readFileSync(join(VENDOR, "packages/widget/src/themes/default.css"), "utf8");
const sources = {
  production: [sets(readFileSync(join(VENDOR, "packages/widget/design-tokens.css"), "utf8")), roles(themeCss)],
  draft: [sets(git("design-tokens.css")), roles(git("src/themes/default.css"))],
  v2: [sets(readFileSync(join(ROOT, "tokens/design-tokens.css"), "utf8")), roles(readFileSync(join(ROOT, "overlay/packages/widget/src/themes/default.css"), "utf8"))],
};
const colour = (value) => /^(#|color-mix|var\()/.test(value);
const show = (name, [primitives, map], theme) => {
  const scope = { ...primitives[theme], ...map };
  if (!(name in scope)) return null;
  if (!colour(scope[name])) return scope[name];
  try { const c = resolve(scope[name], scope); return c[3] < 1 ? `${hex(over(c, resolve(scope.bg, scope)))}*` : hex(c); } catch { return scope[name]; }
};
const [prod, map] = sources.production;
const row = (name, from) => ({ name: `--aomi-${name}`, ...(from ? { from } : {}), light: Object.fromEntries(Object.keys(sources).map((s) => [s, show(name, sources[s], "light")])), dark: Object.fromEntries(Object.keys(sources).map((s) => [s, show(name, sources[s], "dark")])) });
const primitives = Object.keys(prod.light), isColour = (n) => /^#/.test(prod.light[n]);
const data = {
  draft: { ref: "design/foundation", pull: 1092, commit: execFileSync("git", ["-C", SRC, "rev-parse", DRAFT], { encoding: "utf8" }).trim() },
  roles: Object.entries(map).map(([n, v]) => row(n, v)), palette: [...primitives.filter(isColour), ...Object.keys(sources.v2[0].light).filter((n) => !(n in prod.light))].map((n) => row(n)), scales: primitives.filter((n) => !isColour(n)).map((n) => row(n)),
};
writeFileSync(join(ROOT, "registry/tokens.json"), JSON.stringify(data, null, 1) + "\n");
console.log(`${data.roles.length} roles, ${data.palette.length} palette, ${data.scales.length} scale tokens; draft ${data.draft.commit.slice(0, 8)}`);
