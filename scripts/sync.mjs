// Refresh vendor/aomi from a read-only checkout of aomi-labs/aomi:
//   AOMI_SRC=/path/to/aomi node scripts/sync.mjs
// Copies only the files the registry and Chat can reach, unchanged, and records
// the commit and every file's hash. Never writes to the checkout.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { bundle, OVERLAY, ROOT, SHIM } from "./lib.mjs";

const src = process.env.AOMI_SRC;
if (!src) throw new Error("Set AOMI_SRC to a checkout of aomi-labs/aomi");
const git = (...args) => execFileSync("git", ["-C", src, ...args], { encoding: "utf8" }).trim();
if (git("status", "--porcelain")) throw new Error("The checkout has local changes; use a clean one");
const commit = git("rev-parse", "HEAD");
const packages = join(src, "packages");

const reached = new Set();
for (const page of ["registry", "chat"]) {
  const out = await bundle({ entry: join(ROOT, `src/${page}/main.tsx`), roots: [SHIM, packages, OVERLAY] });
  for (const input of Object.keys(out.metafile.inputs)) {
    const rel = relative(packages, join(ROOT, input));
    if (!rel.startsWith("..")) reached.add(rel);
  }
}
for (const extra of ["widget/design-tokens.css", "widget/src/themes/default.css", "widget/src/package.css"]) reached.add(extra);

const out = join(ROOT, "vendor/aomi");
rmSync(out, { recursive: true, force: true });
const files = {};
for (const rel of [...reached].sort()) {
  const to = join(out, "packages", rel);
  mkdirSync(dirname(to), { recursive: true });
  cpSync(join(packages, rel), to);
  files[`packages/${rel}`] = createHash("sha256").update(readFileSync(to)).digest("hex");
}
for (const name of ["LICENSE", "packages/widget/LICENSE"])
  if (existsSync(join(src, name))) { cpSync(join(src, name), join(out, "LICENSE")); break; }
writeFileSync(join(out, "manifest.json"), JSON.stringify({ repository: "aomi-labs/aomi", commit, files }, null, 1) + "\n");
console.log(`${Object.keys(files).length} files at ${commit}`);
