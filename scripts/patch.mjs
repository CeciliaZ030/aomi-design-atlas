/**
 * Writes the proposal as one patch for the pinned production commit.
 *   AOMI_SRC=<checkout> node scripts/patch.mjs
 */
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { ROOT } from "./lib.mjs";

const SRC = process.env.AOMI_SRC;
if (!SRC) throw new Error("Set AOMI_SRC to an aomi-labs/aomi checkout.");
const commit = execFileSync("git", ["-C", SRC, "rev-parse", "--short=7", "HEAD"], { encoding: "utf8" }).trim();
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const overlay = join(ROOT, "overlay");
const changes = [...walk(overlay).map((path) => [path, relative(overlay, path)]), [join(ROOT, "tokens/design-tokens.css"), "packages/widget/design-tokens.css"]];

const work = mkdtempSync(join(tmpdir(), "atlas-patch-"));
const put = (from, side, path) => { mkdirSync(dirname(join(work, side, path)), { recursive: true }); cpSync(from, join(work, side, path)); };
mkdirSync(join(work, "a"));
for (const [from, path] of changes) { put(from, "b", path); if (existsSync(join(SRC, path))) put(join(SRC, path), "a", path); }
const { stdout, status } = spawnSync("git", ["diff", "--no-index", "--no-prefix", "--no-color", "a", "b"], { cwd: work, encoding: "utf8", maxBuffer: 1 << 26 });
rmSync(work, { recursive: true });
if (status !== 1) throw new Error("No differences found.");
const out = join(ROOT, `proposals/aomi-${commit}-atlas-v2.patch`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, stdout);
execFileSync("git", ["-C", SRC, "apply", "--check", out]);
console.log(`${changes.length} files, applies cleanly to ${commit}`);
