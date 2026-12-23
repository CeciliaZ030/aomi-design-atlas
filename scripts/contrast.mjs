/** Measures every text/ground role pair in both themes. Exits 1 below AA. */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(join(ROOT, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const block = (css, head) => css.slice(css.indexOf(head)).split("}")[0];
const vars = (text) => Object.fromEntries([...text.matchAll(/--aomi-([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].replace(/\s+/g, " ").replace(/\( /g, "(").replace(/ \)/g, ")").trim()]));
const rolesOf = (path) => { const css = read(path); return vars(css.slice(css.search(/\.light,\s*\.dark \{/)).split("}")[0]); };
const THEME = "packages/widget/src/themes/default.css";
const split = (text) => { const out = [""]; let depth = 0; for (const c of text) { if (c === "(") depth++; if (c === ")") depth--; if (c === "," && !depth) out.push(""); else out[out.length - 1] += c; } return out.map((s) => s.trim()); };
/** Resolves a value to [r, g, b, a] with 0-255 channels. */
export function resolve(value, scope) {
  value = value.trim();
  if (value === "transparent") return [0, 0, 0, 0];
  if (value.startsWith("#")) return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)).concat(1);
  if (value.startsWith("var(--aomi-")) return resolve(scope[value.slice(11, -1)], scope);
  if (value.startsWith("color-mix(in srgb,")) {
    const [, first, second] = split(value.slice(10, -1));
    const [, colour, share] = /^(.*?)\s+([\d.]+)%$/.exec(first);
    const a = resolve(colour, scope), b = resolve(second, scope), p = share / 100;
    const alpha = a[3] * p + b[3] * (1 - p);
    return [0, 1, 2].map((i) => (a[i] * a[3] * p + b[i] * b[3] * (1 - p)) / alpha).concat(alpha);
  }
  throw new Error(`Cannot resolve ${value}`);
}
export const over = (top, base) => [0, 1, 2].map((i) => top[i] * top[3] + base[i] * (1 - top[3])).concat(1);
const lum = (c) => c.slice(0, 3).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
export const hex = (c) => "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
export function scopes(file) {
  const css = read(file), roles = rolesOf(`${file.startsWith("vendor") ? "vendor/aomi" : "overlay"}/${THEME}`), light = { ...vars(block(css, ":root,")), ...roles };
  return { light, dark: { ...light, ...vars(block(css, ".dark {")), ...roles } };
}
// [ink, ground, what it is, minimum, what the ground sits on]
const GROUNDS = ["bg", "raised", "well", "surface"];
export const PAIRS = [
  ...GROUNDS.flatMap((g) => [["fg", g, "Body text", 4.5], ["muted", g, "Secondary text", 4.5]]),
  ...["bg", "raised", "well"].flatMap((g) => [["accent-strong", g, "Links, chosen", 4.5], ["success", g, "Success text", 4.5], ["danger", g, "Danger text", 4.5], ["warning-ink", g, "Warning text", 4.5], ["accent", g, "Progress, motif", 3], ["warning", g, "Warning mark", 3], ["ring", g, "Focus ring", 3]]),
  ["action-ink", "action-primary", "Primary button", 4.5], ["action-ink", "action-primary-hover", "Primary hover", 4.5],
  ["action-tonal-ink", "action-tonal", "Secondary button", 4.5], ["action-tonal-ink", "action-tonal-hover", "Secondary hover", 4.5],
  ["action-danger-fg", "action-danger-bg", "Remove button", 4.5], ["action-danger-fg", "action-danger-hover", "Remove hover", 4.5], ["r3", "raised", "Reject beside Send", 4.5], ["r3", "well", "Reject on well", 4.5], ["on-danger", "danger-strong", "Danger fill", 4.5],
  ["success", "success-tint", "Success pill", 4.5, "raised"], ["warning-ink", "warning-tint", "Warning pill", 4.5, "raised"], ["danger", "danger-tint", "Danger pill", 4.5, "raised"], ["accent-strong", "accent-subtle", "Accent pill", 4.5],
  ["success", "success-tint", "Success pill on well", 4.5, "well"], ["warning-ink", "warning-tint", "Warning pill on well", 4.5, "well"], ["danger", "danger-tint", "Danger pill on well", 4.5, "well"],
  ["tag-ink", "tag", "Tag", 4.5], ["on-segment", "segment", "Selected segment", 4.5], ["tooltip-ink", "tooltip", "Tooltip", 4.5], ["on-band", "b3", "White on band", 4.5], ["fg", "hover", "Hovered row", 4.5], ["muted", "hover", "Hovered row, secondary", 4.5],
];
export function measure(file) {
  return Object.entries(scopes(file)).flatMap(([theme, scope]) => PAIRS.map(([ink, ground, label, min, base]) => {
    let bg = resolve(scope[ground], scope);
    if (bg[3] < 1) bg = over(bg, resolve(scope[base ?? "bg"], scope));
    const fg = over(resolve(scope[ink], scope), bg);
    return { theme, ink, ground, base: base ?? null, label, min, ratio: Math.floor(ratio(fg, bg) * 100) / 100 };
  }));
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const v2 = measure("tokens/design-tokens.css"), prod = measure("vendor/aomi/packages/widget/design-tokens.css");
  const rows = v2.map((row, i) => ({ ...row, production: prod[i].ratio }));
  writeFileSync(join(ROOT, "tokens/contrast.json"), JSON.stringify(rows, null, 1) + "\n");
  const bad = rows.filter((r) => r.ratio < r.min), was = rows.filter((r) => r.production < r.min);
  for (const r of bad) console.log("FAIL", r.theme, r.label, `${r.ink} on ${r.ground}`, r.ratio, `needs ${r.min}`);
  console.log(`${rows.length - bad.length}/${rows.length} v2 pairs pass; production passes ${rows.length - was.length}/${rows.length}`);
  for (const r of was) console.log("  production below", r.theme, r.label, `${r.ink} on ${r.ground}`, r.production);
  process.exitCode = bad.length ? 1 : 0;
}
