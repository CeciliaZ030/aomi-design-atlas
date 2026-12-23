import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AomiLogo } from "@/ui/aomi-logo";
import { AomiButton } from "@/ui/aomi/button";
import { SearchField } from "@/ui/aomi/search-field";
import { Segmented } from "@/ui/aomi/segmented";
import { StatusPill, type StatusTone } from "@/ui/aomi/status-pill";
import { Motif, type MotifState } from "@/ui/aomi/motif";
import { WalletPrompt } from "../chat/mock-bar";
import { backend, Synthetic } from "../mock/product";
import { useSyntheticWallet } from "../mock/wallet";
import inventory from "../../registry/inventory.json";
import { GROUPS, type Entry, type Kind } from "./entries";
import { Tokens, TOKEN_SECTIONS } from "./tokens";

declare const __VARIANT__: "v2" | "production";
declare const __TOKENS_CSS__: string;

const KIND: Record<Kind, [string, StatusTone, string]> = {
  mirror: ["Mirrors production", "neutral", "The pinned source, unchanged. Only token values differ."],
  extended: ["Extended", "accent", "The pinned source with a change proposed by this Atlas."],
  proposed: ["Proposed", "warning", "New in this Atlas. Not in production."],
};
type FileRow = (typeof inventory.files)[number];
const files = new Map<string, FileRow>([...inventory.files, ...(inventory.added as unknown as FileRow[])].map((row) => [row.path, row]));
const SHORT = inventory.commit.slice(0, 8);
const sourceUrl = (path: string) => `https://github.com/${inventory.repository}/blob/${inventory.commit}/${inventory.root}/${path}`;
const FIRST: Partial<Record<string, MotifState>> = { pearl: { name: "pearl", state: "held" }, thread: { name: "thread", state: "joined" }, orbit: { name: "orbit" }, veil: { name: "veil" }, ripple: { name: "ripple" }, horizon: { name: "horizon", left: 0.6 } };

class Guard extends Component<{ children: ReactNode }, { error?: string }> {
  state: { error?: string } = {};
  static getDerivedStateFromError(error: Error) { return { error: error.message }; }
  render() { return this.state.error ? <p role="alert" className="type-row text-aomi-danger">This demo stopped: {this.state.error}</p> : this.props.children; }
}
/** Runtime demos start only when they are near the screen. */
function Lazy({ height, children }: { height: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "400px" });
    if (ref.current) watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return <div ref={ref} style={{ height }}>{near ? children : null}</div>;
}

function Facts({ entry }: { entry: Entry }) {
  const paths = [entry.source, ...(entry.also ?? [])];
  const rows = paths.flatMap((path) => files.get(path) ?? []) as (FileRow & { v2Roles?: string[]; v2Type?: string[] })[];
  const used = [...new Set(rows.flatMap((row) => [...(row.v2Roles ?? row.roles), ...(row.v2Type ?? row.type)]))];
  return (
    <details className="group border-aomi-border-soft border-t">
      <summary className="type-control text-aomi-muted hover:text-aomi-fg flex cursor-pointer list-none items-center gap-2 px-4 py-3 sm:px-5">
        <span aria-hidden className="inline-block transition-transform duration-fast group-open:rotate-90">›</span>Props, tokens and source
      </summary>
      <div className="flex flex-col gap-5 px-4 pb-5 sm:px-5">
        {rows.flatMap((row) => row.components).filter((c) => c.props.length).map((c) => (
          <div key={c.name}>
            <h4 className="type-control mb-1.5 font-medium">{c.name}</h4>
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${c.name} props`}>
              <table className="type-address w-full border-collapse text-left"><tbody>
                {c.props.map((p) => <tr key={p.name} className="border-aomi-border-soft border-b align-top last:border-0"><th scope="row" className="py-1.5 pr-4 font-medium whitespace-nowrap">{p.name}{p.optional ? "" : <span className="text-aomi-danger" title="Required"> *</span>}</th><td className="text-aomi-muted py-1.5 pr-4 font-mono">{p.type}</td><td className="type-meta text-aomi-muted hidden py-1.5 font-sans sm:table-cell">{p.note.slice(0, 120)}</td></tr>)}
              </tbody></table>
            </div>
          </div>
        ))}
        <div>
          <h4 className="type-control mb-1.5 font-medium">Tokens it uses</h4>
          <p className="type-address text-aomi-muted m-0 font-mono [overflow-wrap:anywhere]">{used.join("  ·  ") || "None directly; it composes other components"}</p>
        </div>
        <p className="type-address text-aomi-muted m-0 font-mono [overflow-wrap:anywhere]">
          {entry.kind === "proposed" ? `overlay/packages/widget/src/${entry.source}` : <>{entry.client && <a className="text-aomi-accent-strong block underline underline-offset-2" href={`https://github.com/${inventory.repository}/blob/${inventory.commit}/${entry.client}`} target="_blank" rel="noreferrer">{entry.client}</a>}{paths.map((path) => <a key={path} className="text-aomi-accent-strong block underline underline-offset-2" href={sourceUrl(path)} target="_blank" rel="noreferrer">{inventory.root}/{path}</a>)}at {SHORT}</>}
        </p>
      </div>
    </details>
  );
}

function Specimen({ entry, narrow }: { entry: Entry; narrow: boolean }) {
  const [tag, tone, meaning] = KIND[entry.kind];
  const motif = entry.motif && FIRST[entry.motif];
  const body = <Guard><entry.Demo /></Guard>;
  return (
    <article id={entry.id} aria-labelledby={`${entry.id}-name`} className="scroll-mt-20">
      <header className="mb-3"><div className="mb-1 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <h3 id={`${entry.id}-name`} className="type-section">{entry.name}</h3>
        <StatusPill tone={tone} title={meaning}>{tag}</StatusPill>
        {motif && <span className="type-meta text-aomi-muted flex items-center gap-1.5 self-center"><Motif {...motif} className="text-aomi-accent size-3.5" /><span className="capitalize">{entry.motif}</span></span>}</div>
        <p className="type-row text-aomi-muted m-0 max-w-[62ch]">{entry.use}</p>
      </header>
      <div className={`border-aomi-border bg-aomi-bg rounded-card overflow-hidden border ${narrow ? "max-w-[390px]" : ""}`}>
        <div className={entry.tall ? "relative" : "p-4 sm:p-5"}>
          {__VARIANT__ === "production" && entry.kind === "proposed" ? <p className="type-row text-aomi-muted m-0 p-1">Not in production. Switch to Atlas v2 to see it.</p> : entry.tall ? <Lazy height={entry.tall}>{body}</Lazy> : body}
        </div>
        {(entry.note || entry.states) && <p className="type-meta text-aomi-muted border-aomi-border-soft m-0 border-t px-4 py-2.5 sm:px-5">{entry.note}{entry.note && entry.states ? " " : ""}{entry.states}</p>}
        <Facts entry={entry} />
      </div>
    </article>
  );
}

/** A hosted copy may only save through its host; a local file saves by itself. */
type Host = { save(file: { filename: string; data: Blob }): Promise<unknown> };
let host: Host | null | undefined;
void (window as { claude?: { use?(name: string): Promise<Host | null> } }).claude?.use?.("downloads").then((found) => { host = found; });
function download(name: string, text: string, type: string) {
  if (host) return void host.save({ filename: name, data: new Blob([text], { type }) }).catch(() => undefined);
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
/** Reloads with the other set or theme, and keeps the reader's place. */
function go(key: string, value: string) {
  const url = new URL(location.href);
  url.searchParams.set(key, value);
  location.href = url.href;
}

export function RegistryPage() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const [narrow, setNarrow] = useState(false);
  const [query, setQuery] = useState("");
  const { kit, request } = useSyntheticWallet({ connected: true, signedIn: true });
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); document.documentElement.classList.toggle("light", !dark); }, [dark]);
  useMemo(() => {
    const ask = backend.session("registry-question");
    if (!ask.events.length) { const pace = backend.pace; backend.pace = 0.05; backend.start(ask, "Supply USDC to Aave on Base"); setTimeout(() => { backend.pace = pace; }, 400); }
  }, []);
  const found = query.trim().toLowerCase();
  const groups = GROUPS.map((group) => ({ ...group, entries: group.entries.filter((e) => !found || `${e.name} ${e.use} ${e.source} ${e.motif ?? ""}`.toLowerCase().includes(found)) })).filter((group) => group.entries.length);
  const count = (status: string) => inventory.files.filter((f) => f.status === status).length;
  const exported = inventory.files.reduce((sum, f) => sum + f.components.length, 0);
  const controls = (
    <>
      <Segmented size="sm" label="Component set" value={__VARIANT__} onChange={(v) => go("set", v)} options={[{ value: "production", label: "Production" }, { value: "v2", label: "Atlas v2" }]} />
      <Segmented size="sm" label="Theme" value={dark ? "dark" : "light"} onChange={(v) => setDark(v === "dark")} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
      <span className="max-md:hidden"><Segmented size="sm" label="Specimen width" value={narrow ? "390" : "full"} onChange={(v) => setNarrow(v === "390")} options={[{ value: "full", label: "Full" }, { value: "390", label: "390 px" }]} /></span>
    </>
  );
  const nav = [{ id: "tokens", title: "Tokens", entries: TOKEN_SECTIONS }, ...groups.map(({ id, title, entries }) => ({ id, title, entries }))];
  return (
    <Synthetic kit={kit}>
      <a href="#main" className="bg-aomi-panel sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:p-3">Skip to the registry</a>
      <div className="bg-aomi-bg text-aomi-fg min-h-dvh">
        <header className="border-aomi-border bg-aomi-bg sticky top-0 z-40 flex flex-wrap items-center gap-x-5 gap-y-2 border-b px-4 py-2.5 sm:px-6">
          <AomiLogo />
          <nav aria-label="Design Atlas" className="type-control flex gap-4"><a className="text-aomi-muted hover:text-aomi-fg" href="atlas.html">Atlas</a><a aria-current="page" className="font-medium" href="registry.html">Registry</a><a className="text-aomi-muted hover:text-aomi-fg" href="chat.html">Chat</a></nav>
          <div className="ml-auto flex flex-wrap items-center gap-2 max-sm:ml-0">{controls}</div>
        </header>
        <div className="mx-auto grid max-w-[80rem] gap-x-12 px-4 sm:px-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
          <aside className="max-lg:hidden">
            <nav aria-label="Registry sections" className="aomi-scroll-hidden sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto py-10">
              {nav.map((group) => (
                <div key={group.id} className="mb-6">
                  <a href={`#${group.id}`} className="type-control mb-1.5 block font-medium hover:underline">{group.title}</a>
                  <ul className="m-0 list-none p-0">{group.entries.map((e) => <li key={e.id}><a href={`#${e.id}`} className="type-meta text-aomi-muted hover:text-aomi-fg block truncate py-1">{e.name}</a></li>)}</ul>
                </div>
              ))}
            </nav>
          </aside>
          <main id="main" className="min-w-0 pb-24">
            <div className="py-12 sm:py-16">
              <h1 className="type-display atlas-display">Component registry</h1>
              <p className="type-body text-aomi-muted mt-4 max-w-[58ch]">
                These are Aomi’s own components, bundled from {inventory.repository} at <span className="font-mono text-[.93em]">{SHORT}</span> and running on synthetic data. Switch between production and Atlas v2 to see exactly what the proposal changes.
              </p>
              <dl className="type-control mt-6 flex flex-wrap gap-x-8 gap-y-3">
                {[["Exported components", exported], ["Files shown here", count("shown")], ["More running in Chat", count("bundled")], ["Listed only", count("listed")]].map(([name, value]) => <div key={name} className="flex flex-col-reverse"><dt className="text-aomi-muted">{name}</dt><dd className="atlas-figure m-0">{value}</dd></div>)}
              </dl>
              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <AomiButton variant="primary" onClick={() => download("design-tokens.css", __TOKENS_CSS__, "text/css")}>Download v2 tokens</AomiButton>
                <AomiButton onClick={() => download("aomi-inventory.json", JSON.stringify(inventory, null, 1), "application/json")}>Download inventory</AomiButton>
              </div>
              <ul className="type-meta text-aomi-muted mt-8 flex list-none flex-col gap-2 p-0">{Object.values(KIND).map(([tag, tone, meaning]) => <li key={tag} className="flex items-center gap-2.5"><span className="w-32 shrink-0"><StatusPill tone={tone}>{tag}</StatusPill></span>{meaning}</li>)}</ul>
            </div>
            {!found && <Tokens dark={dark} />}
            <div className="mt-16 mb-2 max-w-sm"><SearchField label="Find a component" placeholder="Find a component, motif or file" query={query} onQueryChange={setQuery} clearOnEscape shortcut={null} /></div>
            {!groups.length && <p role="status" className="type-row text-aomi-muted py-10">Nothing here matches “{query}”.</p>}
            {groups.map((group) => (
              <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} className="scroll-mt-16 pt-14">
                <h2 id={`${group.id}-title`} className="type-title-page">{group.title}</h2>
                <p className="type-body text-aomi-muted mt-1.5 mb-8 max-w-[58ch]">{group.intro}</p>
                <div className="flex flex-col gap-12">{group.entries.map((entry) => <Specimen key={entry.id} entry={entry} narrow={narrow} />)}</div>
              </section>
            ))}
          </main>
        </div>
      </div>
      <WalletPrompt request={request} />
    </Synthetic>
  );
}
