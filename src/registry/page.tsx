import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AomiLogo } from "@/ui/aomi-logo";
import { SearchField } from "@/ui/aomi/search-field";
import { Motif, type MotifState } from "@/ui/aomi/motif";
import { Chapter, layGrain, Mono, Pills } from "../mock/chrome";
import { WalletPrompt } from "../chat/mock-bar";
import { backend, Synthetic } from "../mock/product";
import { useSyntheticWallet } from "../mock/wallet";
import inventory from "../../registry/inventory.json";
import { GROUPS, type Entry, type Kind } from "./entries";
import { TokenTables, TOKEN_SECTIONS } from "./tokens";

declare const __VARIANT__: "v2" | "production";
declare const __TOKENS_CSS__: string;

const KIND: Record<Kind, [string, string]> = {
  mirror: ["Mirrors production", "The pinned source, unchanged. Only token values differ."],
  extended: ["Extended", "The pinned source with a change proposed by this Atlas."],
  proposed: ["Proposed", "New in this Atlas. Not in production."],
};
const GLYPHS: [MotifState, string][] = [
  [{ name: "pearl", state: "held" }, "Pearl"], [{ name: "thread", state: "joined" }, "Thread"], [{ name: "orbit" }, "Orbit"],
  [{ name: "veil" }, "Veil"], [{ name: "ripple" }, "Ripple"], [{ name: "horizon", left: 0.6 }, "Horizon"],
];
type FileRow = (typeof inventory.files)[number];
const files = new Map<string, FileRow>([...inventory.files, ...(inventory.added as unknown as FileRow[])].map((row) => [row.path, row]));
const SHORT = inventory.commit.slice(0, 8);
const sourceUrl = (path: string) => `https://github.com/${inventory.repository}/blob/${inventory.commit}/${inventory.root}/${path}`;
const two = (n: number) => String(n).padStart(2, "0");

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
    <details className="a-facts">
      <summary>Props, tokens and source</summary>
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

function Specimen({ entry, fig }: { entry: Entry; fig: string }) {
  const [tag, meaning] = KIND[entry.kind];
  const motif = GLYPHS.find(([, name]) => name.toLowerCase() === entry.motif);
  const absent = __VARIANT__ === "production" && entry.kind === "proposed";
  const body = <Guard><entry.Demo /></Guard>;
  return (
    <article id={entry.id} aria-labelledby={`${entry.id}-name`} className="a-specimen">
      <div className="a-duo">
        <div className={`a-stage bg-aomi-bg text-aomi-fg ${entry.tall && !absent ? "is-tall" : ""}`}>
          <div>{absent ? <p className="type-row text-aomi-muted m-0">Not in production. Switch to Atlas v2 to see it.</p> : entry.tall ? <Lazy height={entry.tall}>{body}</Lazy> : body}</div>
          <Mono>Fig. {fig}</Mono>
        </div>
        <div className="a-side">
          <small className={`a-mono a-kind is-${entry.kind}`} title={meaning}>{tag}</small>
          <h3 id={`${entry.id}-name`} className="a-name">{entry.name}</h3>
          <p>{entry.use}</p>
          {(entry.note || entry.states) && <p>{entry.note}{entry.note && entry.states ? " " : ""}{entry.states}</p>}
          {motif && <span className="a-tag"><Motif {...motif[0]} className="size-4" />{motif[1]}</span>}
        </div>
      </div>
      <Facts entry={entry} />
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

/** Which chapter the reader is in, for the rail. */
function useChapter(ids: string) {
  const [at, setAt] = useState("");
  useEffect(() => {
    const look = () => setAt(ids.split(" ").findLast((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.4) ?? "");
    look(); addEventListener("scroll", look, { passive: true });
    return () => removeEventListener("scroll", look);
  }, [ids]);
  return at;
}

export function RegistryPage() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const [narrow, setNarrow] = useState(false);
  const [query, setQuery] = useState("");
  const { kit, request } = useSyntheticWallet({ connected: true, signedIn: true });
  useEffect(layGrain, []);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); document.documentElement.classList.toggle("light", !dark); }, [dark]);
  useMemo(() => {
    const ask = backend.session("registry-question");
    if (!ask.events.length) { const pace = backend.pace; backend.pace = 0.05; backend.start(ask, "Supply USDC to Aave on Base"); setTimeout(() => { backend.pace = pace; }, 400); }
  }, []);
  const found = query.trim().toLowerCase();
  const groups = GROUPS.map((group) => ({ ...group, entries: group.entries.filter((e) => !found || `${e.name} ${e.use} ${e.source} ${e.motif ?? ""}`.toLowerCase().includes(found)) })).filter((group) => group.entries.length);
  const count = (status: string) => inventory.files.filter((f) => f.status === status).length;
  const exported = inventory.files.reduce((sum, f) => sum + f.components.length, 0);
  const chapters = [{ id: "tokens", title: "Tokens" }, ...GROUPS], of = chapters.length;
  const shown = chapters.filter(({ id }) => (id === "tokens" ? !found : groups.some((group) => group.id === id)));
  const at = useChapter(shown.map(({ id }) => id).join(" "));
  const number = (id: string) => chapters.findIndex((chapter) => chapter.id === id) + 1;
  return (
    <Synthetic kit={kit}>
      <a href="#main" className="bg-aomi-panel sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:p-3">Skip to the registry</a>
      <div className="a-page">
        <header className="a-top">
          <AomiLogo />
          <nav aria-label="Design Atlas"><a href="atlas.html">Atlas</a><a aria-current="page" href="registry.html">Registry</a><a href="chat.html">Chat</a></nav>
          <div className="a-tools">
            <Pills label="Component set" value={__VARIANT__} onChange={(v) => go("set", v)} options={[{ value: "production", label: "Production" }, { value: "v2", label: "Atlas v2" }]} />
            <Pills label="Theme" value={dark ? "dark" : "light"} onChange={(v) => setDark(v === "dark")} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
            <span className="max-lg:hidden"><Pills label="Specimen width" value={narrow ? "390" : "full"} onChange={(v) => setNarrow(v === "390")} options={[{ value: "full", label: "Full" }, { value: "390", label: "390 px" }]} /></span>
          </div>
        </header>
        <main id="main" className={narrow ? "is-narrow" : ""}>
          <div className="a-cover">
            <div className="a-head">
              <div><Mono star>The working half of the Atlas</Mono><h1>Component <em>registry</em></h1></div>
              <p>Aomi’s own components, bundled from {inventory.repository} at <span className="font-mono text-[.9em]">{SHORT}</span> and running on synthetic data. Switch sets to see exactly what the proposal changes.</p>
            </div>
            <div className="a-duo">
              <div className="a-picture">{GLYPHS.map(([glyph, name]) => <figure key={name}><Motif {...glyph} /><figcaption>{name}</figcaption></figure>)}<Mono>Fig. 01 / Six motifs, one meaning each</Mono></div>
              <div className="a-side">
                <h2 className="a-name">Three kinds of entry</h2>
                {(Object.keys(KIND) as Kind[]).map((kind) => <div key={kind}><small className={`a-mono a-kind is-${kind}`}>{KIND[kind][0]}</small><p className="pt-1">{KIND[kind][1]}</p></div>)}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <button type="button" className="a-button is-ink" onClick={() => download("design-tokens.css", __TOKENS_CSS__, "text/css")}>Download v2 tokens</button>
                  <button type="button" className="a-button" onClick={() => download("aomi-inventory.json", JSON.stringify(inventory, null, 1), "application/json")}>Download inventory</button>
                </div>
              </div>
            </div>
            <dl className="a-rules">{[["Exported components", exported], ["Files shown here", count("shown")], ["More running in Chat", count("bundled")], ["Listed only", count("listed")]].map(([name, value]) => <div key={name}><dt><Mono>{name}</Mono></dt><dd>{value}</dd></div>)}</dl>
            <div className="mt-10 max-w-sm"><SearchField label="Find a component" placeholder="Find a component, motif or file" query={query} onQueryChange={setQuery} clearOnEscape shortcut={null} /></div>
            {!shown.length && <p role="status" className="mt-6">Nothing here matches “{query}”.</p>}
          </div>
          {shown.length > 0 && <nav aria-label="Registry chapters" className="a-rail">{shown.map(({ id, title }) => <a key={id} href={`#${id}`} aria-current={at === id ? "location" : undefined}><span>{two(number(id))}</span>{title}</a>)}</nav>}
          {!found && (
            <Chapter id="tokens" no={1} of={of} title="Tokens" intro="Every name stays as it is in production, so the file is a drop-in. Colors and shadows move, and nothing else.">
              <Index entries={TOKEN_SECTIONS} /><TokenTables dark={dark} />
            </Chapter>
          )}
          {groups.map((group) => (
            <Chapter key={group.id} id={group.id} no={number(group.id)} of={of} title={group.title} intro={group.intro}>
              <Index entries={group.entries} />
              {group.entries.map((entry) => <Specimen key={entry.id} entry={entry} fig={`${two(number(group.id))}.${two(GROUPS.find(({ id }) => id === group.id)!.entries.indexOf(entry) + 1)}`} />)}
            </Chapter>
          ))}
        </main>
      </div>
      <WalletPrompt request={request} />
    </Synthetic>
  );
}
const Index = ({ entries }: { entries: { id: string; name: string }[] }) => <ul className="a-index">{entries.map(({ id, name }) => <li key={id}><a href={`#${id}`}>{name}</a></li>)}</ul>;
