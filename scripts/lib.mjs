import { build } from "esbuild";
import { existsSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const VENDOR = join(ROOT, "vendor/aomi");
export const OVERLAY = join(ROOT, "overlay");
/** Mock-only replacements (icon routes). Never part of the proposed patch. */
export const SHIM = join(ROOT, "src/shim");

/** The workspace packages the production components import by name. */
const PACKAGES = {
  "@aomi-labs/client/trace": "packages/client/src/trace/index.ts",
  "@aomi-labs/client/viem": "packages/client/src/viem.ts",
  "@aomi-labs/client": "packages/client/src/index.ts",
  "@aomi-labs/react": "packages/react/src/index.ts",
  // What Build imports. The host entry is a short list, so no wallet SDK comes along.
  "@aomi-labs/widget": "packages/widget/src/lib/cn.ts",
  "@aomi-labs/widget/host-composition": "widget-host.ts",
  "@aomi-labs/widget/controls": "packages/widget/src/ui/controls.ts",
  "@aomi-labs/widget/icons": "packages/widget/src/icons/ui-icons.ts",
  "@aomi-labs/internal/release-format": "packages/internal/src/release-format.ts",
  "@aomi-labs/app-kit/url-search": "packages/app-kit/src/url-search.ts",
  "@tanstack/react-router": "router.tsx",
};
const EXT = ["", ".tsx", ".ts", ".css", "/index.tsx", "/index.ts"];
const file = (path) => existsSync(path) && statSync(path).isFile();

/** Payment and chain SDKs never ship in the mock: they resolve to inert stubs. */
const INERT = `const off=()=>{throw new Error("Not available in the Design Atlas")};class Off{constructor(){off()}}
export const loadStripe=async()=>null,Elements=()=>null,PaymentElement=()=>null,ExpressCheckoutElement=()=>null,useElements=()=>null,useStripe=()=>null;
export class Connection extends Off{} export class Transaction extends Off{} export class VersionedTransaction extends Off{} export class PublicKey extends Off{}`;
const X402 = `export const x402Client=class{};
export const wrapFetchWithPayment=()=>{throw new Error("Payments are stubbed in the Design Atlas")};
export const ExactEvmScheme=class{};export const ExactSvmScheme=class{};
export const SOLANA_DEVNET_CAIP2="",SOLANA_MAINNET_CAIP2="",USDC_DEVNET_ADDRESS="",USDC_MAINNET_ADDRESS="";`;

/**
 * Resolves Aomi's own modules inside one virtual repository. A file in
 * `overlay` replaces the vendored production file at the same path,
 * so the overlay is exactly the change Atlas v2 proposes and nothing else.
 */
export function aomiSource({ roots }) {
  const logical = (path) => {
    for (const root of roots) {
      const rel = relative(root, path);
      if (!rel.startsWith("..")) return rel;
    }
  };
  const find = (rel, from = roots) => {
    for (const root of from)
      for (const ext of EXT) {
        const path = join(root, rel + ext);
        if (file(path)) return path;
      }
  };
  return {
    name: "aomi-source",
    setup(b) {
      b.onResolve({ filter: /^@x402\// }, (a) => ({ path: a.path, namespace: "x402" }));
      b.onLoad({ filter: /.*/, namespace: "x402" }, () => ({ contents: X402 }));
      b.onResolve({ filter: /^@(stripe\/|solana\/web3\.js)/ }, (a) => ({ path: a.path, namespace: "inert" }));
      b.onLoad({ filter: /.*/, namespace: "inert" }, () => ({ contents: INERT }));
      // A shim wraps the file it replaces: `original:<path>` skips the shims.
      b.onResolve({ filter: /^original:/ }, (a) => ({ path: find(a.path.slice(9), roots.filter((root) => root !== SHIM)) }));
      b.onResolve({ filter: /^@(aomi-labs\/|tanstack\/react-router$)/ }, (a) =>
        PACKAGES[a.path] ? { path: find(PACKAGES[a.path]) } : undefined,
      );
      b.onResolve({ filter: /^@build\// }, (a) => ({ path: find(join("apps/build/src", a.path.slice(7))) }));
      b.onResolve({ filter: /^@\// }, (a) => {
        const app = logical(a.importer)?.startsWith("apps/build/") ? "apps/build/src" : "packages/widget/src";
        const path = find(join(app, a.path.slice(2)));
        return path ? { path } : { errors: [{ text: `Not vendored: ${a.path}` }] };
      });
      b.onResolve({ filter: /^\.\.?(\/|$)/ }, (a) => {
        const from = logical(a.importer);
        if (from === undefined) return;
        const path = find(join(dirname(from), a.path));
        return path ? { path } : { errors: [{ text: `Not vendored: ${a.path} from ${from}` }] };
      });
    },
  };
}

export function bundle({ entry, roots, define = {}, sourcemap = false }) {
  return build({
    entryPoints: [entry],
    bundle: true,
    minify: true,
    metafile: true,
    write: false,
    sourcemap,
    format: "iife",
    jsx: "automatic",
    platform: "browser",
    target: "es2022",
    logLevel: "silent",
    outdir: join(ROOT, ".cache/out"),
    nodePaths: [join(ROOT, "node_modules")],
    define: { "process.env.NODE_ENV": '"production"', "process.env": "{}", ...define },
    plugins: [aomiSource({ roots })],
    loader: { ".json": "json", ".svg": "text" },
  });
}
