/**
 * Reads the pinned production checkout and writes registry/inventory.json:
 * every exported component of the widget with its props, the tokens its file
 * uses, its states and whether this Atlas shows, bundles or only lists it.
 *   AOMI_SRC=<checkout> node scripts/inventory.mjs
 */
import ts from "typescript";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { OVERLAY, ROOT, VENDOR } from "./lib.mjs";

const SRC = process.env.AOMI_SRC;
if (!SRC) throw new Error("Set AOMI_SRC to an aomi-labs/aomi checkout.");
const base = join(SRC, "packages/widget/src");
const commit = execFileSync("git", ["-C", SRC, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
/** Widget files are named from the widget's own source folder, everything else from the repository. */
const repoPath = (at) => (at.startsWith("apps/") ? at : `packages/widget/src/${at}`);
const name = (from, path) => relative(from, path).replace(/^packages\/widget\/src\//, "");
const files = [...walk(base), ...walk(join(SRC, "apps/build/src"))].filter((f) => f.endsWith(".tsx") && !/\.(test|spec|stories)\.tsx$|\/test\//.test(f));
const shown = [...["surfaces", "entries"].map((name) => readFileSync(join(ROOT, `src/registry/${name}.tsx`), "utf8")).join("\n").matchAll(/source: "([^"]+)"|also: \[([^\]]+)\]/g)].flatMap((m) => m[1] ?? [...m[2].matchAll(/"([^"]+)"/g)].map((a) => a[1]));
const text = (node, file) => node.getText(file).replace(/\s+/g, " ");
const doc = (node, file) => {
  const ranges = ts.getLeadingCommentRanges(file.text, node.getFullStart()) ?? [];
  const last = ranges.at(-1);
  if (!last) return "";
  const raw = file.text.slice(last.pos, last.end);
  return raw.startsWith("/**") ? raw.replace(/^\/\*\*|\*\/$/g, "").replace(/^\s*\* ?/gm, "").replace(/\s+/g, " ").trim() : "";
};

function members(type, file, types, depth = 0) {
  if (!type || depth > 4) return [];
  if (ts.isTypeLiteralNode(type)) return type.members.filter(ts.isPropertySignature).map((m) => ({ name: m.name.getText(file), type: text(m.type ?? m, file).slice(0, 160), optional: !!m.questionToken, note: doc(m, file) }));
  if (ts.isIntersectionTypeNode(type) || ts.isUnionTypeNode(type)) { const seen = new Map(); for (const part of type.types) for (const m of members(part, file, types, depth + 1)) if (!seen.has(m.name)) seen.set(m.name, m); return [...seen.values()]; }
  if (ts.isParenthesizedTypeNode(type)) return members(type.type, file, types, depth);
  if (ts.isTypeReferenceNode(type)) { const name = type.typeName.getText(file); if (types.has(name)) return members(types.get(name), file, types, depth + 1); return [{ name: `…${text(type, file)}`.slice(0, 120), type: "inherited", optional: true, note: "" }]; }
  return [];
}
export function read(path) {
  const source = readFileSync(path, "utf8"), file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const types = new Map(), out = [];
  file.forEachChild((n) => { if (ts.isTypeAliasDeclaration(n)) types.set(n.name.text, n.type); if (ts.isInterfaceDeclaration(n)) types.set(n.name.text, ts.factory.createTypeLiteralNode(n.members)); });
  const named = new Set();
  file.forEachChild((n) => { if (ts.isExportDeclaration(n) && n.exportClause && !n.moduleSpecifier && ts.isNamedExports(n.exportClause)) for (const e of n.exportClause.elements) named.add((e.propertyName ?? e.name).text); });
  const nameOf = (n) => n.name?.text ?? n.declarationList?.declarations[0]?.name.getText(file);
  const exported = (n) => named.has(nameOf(n)) || n.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
  const add = (name, fn, node) => /^[A-Z][a-z]/.test(name) && fn && out.push({ name, doc: doc(node, file), props: members(fn.parameters?.[0]?.type, file, types) });
  const unwrap = (e) => { while (e && ts.isCallExpression(e)) e = e.arguments.find((a) => ts.isArrowFunction(a) || ts.isFunctionExpression(a) || ts.isCallExpression(a)); return e && (ts.isArrowFunction(e) || ts.isFunctionExpression(e)) ? e : undefined; };
  file.forEachChild((n) => {
    if (ts.isFunctionDeclaration(n) && exported(n) && n.name) add(n.name.text, n, n);
    if (ts.isVariableStatement(n) && exported(n)) for (const d of n.declarationList.declarations) add(d.name.getText(file), unwrap(d.initializer), n);
  });
  const roles = [...new Set([...source.matchAll(/(?:bg|text|border|ring|fill|stroke|from|to|via|outline|divide|shadow|rounded|z|duration|ease)-((?:aomi-[a-z0-9-]+)|card|control|chip|shell|pill|segment|check|lift|popover|modal|window|toast|fast|base|slow|aomi)\b/g)].map((m) => m[0]))].sort();
  const type = [...new Set([...source.matchAll(/\btype-[a-z-]+/g)].map((m) => m[0]))].sort();
  const states = ["hover", "focus-visible", "disabled", "aria-expanded", "aria-invalid", "motion-reduce", "dark", "data-[state"].filter((s) => source.includes(`${s}:`) || source.includes(`${s}=`));
  return { components: out, roles, type, states, sha256: createHash("sha256").update(source).digest("hex").slice(0, 16) };
}
const rows = files.flatMap((path) => {
  const at = name(SRC, path), { components, ...facts } = read(path);
  if (!components.length) return [];
  const overlay = join(OVERLAY, repoPath(at)), changed = existsSync(overlay) ? read(overlay) : null;
  return [{ path: at, ...facts, status: shown.includes(at) ? "shown" : existsSync(join(VENDOR, repoPath(at))) ? "bundled" : "listed", changed: !!changed, ...(changed ? { v2Roles: changed.roles, v2Type: changed.type } : {}), components }];
}).sort((a, b) => a.path.localeCompare(b.path));
const added = walk(OVERLAY).filter((f) => /(?<!\.test)\.tsx?$/.test(f)).map((f) => name(OVERLAY, f)).filter((f) => !existsSync(join(SRC, repoPath(f)))).sort().map((path) => ({ path, ...read(join(OVERLAY, repoPath(path))) }));
mkdirSync(join(ROOT, "registry"), { recursive: true });
const missing = shown.filter((s) => !rows.some((r) => r.path === s) && !added.some((r) => r.path === s));
if (missing.length) { console.error("Entries name files with no component:", missing); process.exitCode = 1; }
writeFileSync(join(ROOT, "registry/inventory.json"), JSON.stringify({ repository: "aomi-labs/aomi", commit, root: "packages/widget/src", files: rows, added }, null, 1) + "\n");
const count = (s) => rows.filter((r) => r.status === s).length;
console.log(`${rows.length} component files, ${rows.reduce((n, r) => n + r.components.length, 0)} exported components: ${count("shown")} files shown, ${count("bundled")} bundled, ${count("listed")} listed; ${rows.filter((r) => r.changed).length} changed, ${added.length} added`);
