/** Token tables: production, draft PR #1092 and Atlas v2, side by side. */
import { useState } from "react";
import { Segmented } from "@/ui/aomi/segmented";
import tokens from "../../registry/tokens.json";
import contrast from "../../tokens/contrast.json";

type Row = (typeof tokens.palette)[number] & { from?: string };
export const TOKEN_SECTIONS = [{ id: "color", name: "Color" }, { id: "contrast", name: "Contrast" }, { id: "type", name: "Type" }, { id: "shape", name: "Shape, depth, motion" }];
const SETS = [["production", "Production"], ["draft", `Draft #${tokens.draft.pull}`], ["v2", "Atlas v2"]] as const;

function Swatch({ value, strong }: { value: string | null; strong?: boolean }) {
  if (!value) return <span className="text-aomi-muted">–</span>;
  const colour = value.replace("*", "");
  return <span className={`flex items-center gap-2 ${strong ? "font-medium" : "text-aomi-muted"}`}>{colour.startsWith("#") && <span aria-hidden className="ring-aomi-border size-4 shrink-0 rounded-full ring-1" style={{ background: colour }} />}<span>{value}</span></span>;
}
function Table({ rows, theme, caption }: { rows: Row[]; theme: "light" | "dark"; caption: string }) {
  return (
    <div className="border-aomi-border rounded-card max-h-[32rem] overflow-auto border" role="region" aria-label={caption} tabIndex={0}>
      <table className="type-address w-full min-w-[37rem] border-collapse text-left font-mono">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-aomi-bg sticky top-0"><tr className="border-aomi-border border-b">{["Token", ...SETS.map(([, name]) => name)].map((name) => <th key={name} scope="col" className="type-meta text-aomi-muted px-4 py-2.5 font-sans font-normal">{name}</th>)}</tr></thead>
        <tbody>{rows.map((row) => <tr key={row.name} className="border-aomi-border-soft border-b last:border-0"><th scope="row" className="px-4 py-2 font-normal whitespace-nowrap">{row.name}</th>{SETS.map(([set]) => <td key={set} className="px-4 py-2 whitespace-nowrap"><Swatch value={row[theme][set]} strong={set === "v2" && row[theme].v2 !== row[theme].production} /></td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
const TYPE: [string, string, string][] = [
  ["type-display", "What should happen on-chain?", "The welcome question"], ["type-title-page", "Billing", "Window and page titles"], ["type-title", "Review transaction", "Sheet titles"],
  ["type-section", "Wallets and access", "Headings inside a page"], ["type-body", "Nothing moves until you sign.", "Answers"], ["type-row", "Default network", "Rows and values"],
  ["type-control", "Send transaction", "Buttons, menus"], ["type-meta", "Simulation passed · Full coverage", "Secondary lines"], ["type-label", "Active", "Pills"],
];
const DATA: [string, string, string][] = [["type-amount", "1,748.20", "The one big amount"], ["type-row type-figure", "+1,200 USDC", "Amounts in rows (proposed)"], ["type-address", "0x5157…0a01", "Addresses, hashes"]];
const scale = (name: string) => tokens.scales.find((row) => row.name === `--aomi-${name}`)?.light.v2 ?? "";

export function Tokens({ dark }: { dark: boolean }) {
  const theme = dark ? "dark" : "light";
  const [view, setView] = useState<"roles" | "palette" | "scales">("roles");
  const [moved, setMoved] = useState(false);
  const measured = contrast.filter((row) => row.theme === theme);
  const pass = (key: "ratio" | "production") => measured.filter((row) => row[key] >= row.min).length;
  return (
    <section id="tokens" aria-labelledby="tokens-title" className="scroll-mt-16">
      <h2 id="tokens-title" className="type-title-page">Tokens</h2>
      <p className="type-body text-aomi-muted mt-1.5 max-w-[58ch]">Every name stays as it is in production, so the file is a drop-in. Only colors and shadows move.</p>
      <h3 id="color" className="type-section mt-10 mb-3 scroll-mt-20">Color</h3>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <Segmented size="sm" label="Token layer" value={view} onChange={setView} options={[{ value: "roles", label: `Roles ${tokens.roles.length}` }, { value: "palette", label: `Palette ${tokens.palette.length}` }, { value: "scales", label: `Scales ${tokens.scales.length}` }]} />
        <label className="type-meta text-aomi-muted flex items-center gap-2"><input type="checkbox" className="accent-aomi-accent-strong size-4" checked={moved} onChange={(e) => setMoved(e.target.checked)} />Only what v2 changes</label>
      </div>
      <Table caption={`${view}, ${theme} theme`} theme={theme} rows={(tokens[view] as Row[]).filter((row) => !moved || row[theme].v2 !== row[theme].production)} />
      <p className="type-meta text-aomi-muted mt-2.5 max-w-[70ch]">Draft #{tokens.draft.pull} is open and unmerged; it applies an earlier Atlas to the same file. An asterisk marks a tint, shown as it lands on the page color.</p>

      <h3 id="contrast" className="type-section mt-12 mb-1.5 scroll-mt-20">Contrast</h3>
      <p className="type-row text-aomi-muted mb-3 max-w-[62ch]">Text needs 4.5 to 1, marks and focus rings 3 to 1. In {theme}, Atlas v2 passes {pass("ratio")} of {measured.length} pairs and production {pass("production")}.</p>
      <div className="border-aomi-border rounded-card max-h-[26rem] overflow-auto border" role="region" aria-label="Contrast pairs" tabIndex={0}>
        <table className="type-address w-full min-w-[34rem] border-collapse text-left font-mono">
          <thead className="bg-aomi-bg sticky top-0"><tr>{["Where", "Pair", "Needs", "Production", "Atlas v2"].map((name) => <th key={name} scope="col" className="type-meta text-aomi-muted border-aomi-border border-b px-4 py-2.5 font-sans font-normal">{name}</th>)}</tr></thead>
          <tbody>{measured.map((row) => <tr key={`${row.ink}${row.ground}${row.base}${row.label}`} className="border-aomi-border-soft border-b last:border-0"><th scope="row" className="type-meta px-4 py-2 font-sans font-normal">{row.label}</th><td className="text-aomi-muted px-4 py-2">{row.ink} on {row.ground}</td><td className="text-aomi-muted px-4 py-2">{row.min}</td><td className={`px-4 py-2 ${row.production < row.min ? "text-aomi-danger font-medium" : "text-aomi-muted"}`}>{row.production.toFixed(2)}{row.production < row.min ? " fails" : ""}</td><td className="px-4 py-2 font-medium">{row.ratio.toFixed(2)}</td></tr>)}</tbody>
        </table>
      </div>

      <h3 id="type" className="type-section mt-12 mb-1.5 scroll-mt-20">Type</h3>
      <p className="type-row text-aomi-muted mb-4 max-w-[62ch]">Three voices. PT Serif opens a page or a decision. Geist does the work. Geist Mono carries only data: amounts, rates, addresses and hashes.</p>
      {[TYPE, DATA].map((rows, i) => (
        <ul key={i} className="border-aomi-border divide-aomi-border-soft m-0 mb-4 list-none divide-y border-y p-0">{rows.map(([role, sample, use]) => <li key={role} className="grid items-baseline gap-x-6 gap-y-1 py-3 sm:grid-cols-[minmax(0,1fr)_11rem_11rem]"><span className={role}>{sample}</span><span className="type-address text-aomi-muted font-mono">{role}</span><span className="type-meta text-aomi-muted">{use}</span></li>)}</ul>
      ))}

      <h3 id="shape" className="type-section mt-12 mb-4 scroll-mt-20">Shape, depth, motion</h3>
      <div className="grid gap-8 sm:grid-cols-2">
        <ul className="m-0 flex list-none flex-wrap gap-5 p-0">{["check", "chip", "control", "card", "shell"].map((name) => <li key={name}><span aria-hidden className="border-aomi-accent-strong bg-aomi-surface block size-16 border-t border-l" style={{ borderTopLeftRadius: `var(--aomi-radius-${name})` }} /><span className="type-meta mt-2 block">{name}</span><span className="type-address text-aomi-muted font-mono">{scale(`radius-${name}`)}</span></li>)}</ul>
        <ul className="m-0 flex list-none flex-wrap gap-6 p-0">{["lift", "popover", "modal"].map((name) => <li key={name}><span aria-hidden className="bg-aomi-raised rounded-card block size-16" style={{ boxShadow: `var(--aomi-shadow-${name})` }} /><span className="type-meta mt-3 block">{name}</span></li>)}</ul>
      </div>
      <dl className="type-meta border-aomi-border mt-8 grid gap-x-8 gap-y-3 border-t pt-4 sm:grid-cols-3">{[["fast", "Hover, press"], ["base", "Menus, switches"], ["slow", "Sheets, panels"]].map(([name, use]) => <div key={name}><dt>{name} <span className="font-mono">{scale(`duration-${name}`)}</span></dt><dd className="text-aomi-muted m-0">{use}</dd></div>)}</dl>
    </section>
  );
}
