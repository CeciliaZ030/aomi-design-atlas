import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CaretRightIcon, CheckIcon, CopyIcon } from "@/icons/ui-icons";
import { AomiMark } from "@/ui/aomi-mark";
import { AomiButton } from "@/ui/aomi/button";
import { SearchField } from "@/ui/aomi/search-field";
import { Pills } from "../mock/chrome";
import { WalletPrompt } from "../chat/mock-bar";
import { Runtime, Synthetic } from "../mock/product";
import { setTheme, useDark } from "../mock/theme";
import { useSyntheticWallet } from "../mock/wallet";
import inventory from "../../registry/inventory.json";
import { GROUPS, type Entry, type Kind } from "./entries";
import { TokenTables, TOKEN_SECTIONS } from "./tokens";

declare const __VARIANT__: "v2" | "production";
declare const __TOKENS_CSS__: string;

const KIND: Record<Kind, string> = { mirror: "Production’s component", extended: "Changed in Atlas v2", proposed: "New in Atlas v2" };
type FileRow = (typeof inventory.files)[number];
const files = new Map<string, FileRow>([...inventory.files, ...(inventory.added as unknown as FileRow[])].map((row) => [row.path, row]));
const SHORT = inventory.commit.slice(0, 8);
const sourceUrl = (path: string) => `https://github.com/${inventory.repository}/blob/${inventory.commit}/${path.startsWith("apps/") ? path : `${inventory.root}/${path}`}`;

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
  return <div ref={ref} style={{ minHeight: height }}>{near ? children : null}</div>;
}


function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return <AomiButton size="sm" className="r-copy" onClick={() => void navigator.clipboard.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); }, () => undefined)}>{done ? <CheckIcon /> : <CopyIcon />}{done ? "Copied" : "Copy"}</AomiButton>;
}
const Fold = ({ title, children }: { title: string; children: ReactNode }) => <details className="r-fold"><summary><CaretRightIcon aria-hidden className="size-3.5" />{title}</summary><div>{children}</div></details>;

function Facts({ entry }: { entry: Entry }) {
  const paths = [entry.source, ...(entry.also ?? [])];
  const rows = paths.flatMap((path) => files.get(path) ?? []) as (FileRow & { v2Roles?: string[]; v2Type?: string[] })[];
  const used = [...new Set(rows.flatMap((row) => [...(row.v2Roles ?? row.roles), ...(row.v2Type ?? row.type)]))];
  const components = rows.flatMap((row) => row.components).filter((c) => c.props.length).sort((a, b) => Number(b.name === entry.code) - Number(a.name === entry.code));
  return (
    <>
      {entry.data && <Fold title={entry.data[0]}><Copy text={entry.data[1]} /><pre tabIndex={0}>{entry.data[1]}</pre></Fold>}
      {components.length > 0 && <Fold title="Props">
        {components.map((c) => (
          <section key={c.name} aria-label={`${c.name} props`}>
            <h4>{c.name}</h4>
            <dl>{c.props.map((p) => <div key={p.name}><dt>{p.name}{p.optional ? "" : <span className="text-aomi-danger"> required</span>}</dt><dd><code>{p.type}</code>{p.note && <span>{p.note.slice(0, 140)}</span>}</dd></div>)}</dl>
          </section>
        ))}
      </Fold>}
      <Fold title="Tokens and source">
        {used.length > 0 && <p className="r-used">{used.map((name) => <code key={name}>{name}</code>)}</p>}
        <p className="r-paths">{entry.kind === "proposed" ? <code>overlay/packages/widget/src/{entry.source}</code> : <>{entry.client && <a href={`https://github.com/${inventory.repository}/blob/${inventory.commit}/${entry.client}`} target="_blank" rel="noreferrer">{entry.client}</a>}{paths.map((path) => <a key={path} href={sourceUrl(path)} target="_blank" rel="noreferrer">{path}</a>)}</>}</p>
      </Fold>
    </>
  );
}

function Specimen({ entry }: { entry: Entry }) {
  const absent = __VARIANT__ === "production" && entry.kind === "proposed";
  const body = <Guard><entry.Demo /></Guard>;
  return (
    <article id={entry.id} aria-labelledby={`${entry.id}-name`} className="r-entry">
      <header><h3 id={`${entry.id}-name`}>{entry.name}</h3><code className="r-tag">{entry.code}</code><span>{entry.who}</span><small className={`is-${entry.kind}`}>{KIND[entry.kind]}</small></header>
      <div className="r-body">
        <div className={`r-demo ${entry.tall ? "is-tall" : ""}`}>{absent ? <p className="type-row text-aomi-muted m-0">Not in production. Switch to Atlas v2 to see it.</p> : entry.tall ? <Lazy height={entry.tall + 44}>{body}</Lazy> : body}</div>
        <div className="r-notes">
          <h4>Shows up when</h4><p>{entry.when}</p>
          <h4>Ideal shape</h4><ul>{entry.shape.map((line) => <li key={line}>{line}</li>)}</ul>
          {entry.note && <><h4>{entry.kind === "mirror" ? "What the new tokens change" : "What Atlas v2 changes"}</h4><p>{entry.note}</p></>}
          <div className="r-folds"><Facts entry={entry} /></div>
        </div>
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
/** Reloads with the other set, and keeps the reader's place. */
function go(key: string, value: string) {
  const url = new URL(location.href);
  url.searchParams.set(key, value);
  url.searchParams.set("theme", document.documentElement.classList.contains("dark") ? "dark" : "light");
  location.href = url.href;
}

/** Which entry the reader is at, for the sidebar. */
function useSpot(ids: string) {
  const [at, setAt] = useState("");
  useEffect(() => {
    const look = () => setAt(ids.split(" ").findLast((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.35) ?? ids.split(" ")[0]!);
    look(); addEventListener("scroll", look, { passive: true });
    return () => removeEventListener("scroll", look);
  }, [ids]);
  return at;
}

/** The five ways a component reaches the screen. Each card opens its group. */
const ROUTES = [["ask", "Aomi asks", "The turn pauses for your answer"], ["sign", "The runtime shows it", "Wallet review, never model-drawn"], ["answers", "Aomi writes it", "Charts, routes and cards in a reply"], ["menus", "You open it", "Everything that opens over the page"], ["controls", "Built from parts", "Buttons, fields, rows and windows"]] as const;
const TOKENS = { id: "tokens", title: "Tokens", intro: "The values under everything above. Every name stays as it is in production, so the file is a drop-in. Colors and shadows move, and nothing else." };

export function RegistryPage() {
  const dark = useDark();
  const [narrow, setNarrow] = useState(false);
  const [query, setQuery] = useState("");
  const { kit, request } = useSyntheticWallet({ connected: true, signedIn: true });
  const side = useRef<HTMLElement>(null);
  const found = query.trim().toLowerCase();
  const groups = useMemo(() => GROUPS.map((group) => ({ ...group, entries: group.entries.filter((e) => !found || `${e.name} ${e.code} ${e.when} ${e.source} ${e.motif ?? ""}`.toLowerCase().includes(found)) })).filter((group) => group.entries.length), [found]);
  const nav = [...groups, ...(found ? [] : [{ ...TOKENS, entries: TOKEN_SECTIONS }])];
  const at = useSpot(nav.flatMap((group) => group.entries.map(({ id }) => id)).join(" "));
  const here = nav.find((group) => group.entries.some(({ id }) => id === at))?.id;
  useEffect(() => {
    for (const link of side.current?.querySelectorAll<HTMLElement>("[aria-current]") ?? []) {
      const box = link.closest<HTMLElement>(".r-scroll");
      if (!box) continue;
      const a = link.getBoundingClientRect(), b = box.getBoundingClientRect();
      if (a.top < b.top || a.bottom > b.bottom) box.scrollTop += a.top - b.top - b.height / 3;
      if (a.left < b.left || a.right > b.right) box.scrollLeft += a.left - b.left - 20;
    }
  }, [at]);
  const total = GROUPS.reduce((sum, group) => sum + group.entries.length, 0);
  return (
    <Synthetic kit={kit}>
      <Runtime thread="registry-controls">
        <a href="#main" className="bg-aomi-panel sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:p-3">Skip to the registry</a>
        <div className="r-shell bg-aomi-bg text-aomi-fg">
          <aside ref={side} className="r-side">
            <a href="#main" className="r-brand"><AomiMark size={22} />Aomi registry</a>
            <div className="r-find"><SearchField compact label="Find a component" placeholder="Find a component" query={query} onQueryChange={setQuery} clearOnEscape shortcut={null} /></div>
            <nav aria-label="Components" className="r-scroll r-list">
              {nav.map((group) => <div key={group.id}><p>{group.title}</p><ul>{group.entries.map(({ id, name }) => <li key={id}><a href={`#${id}`} aria-current={at === id ? "location" : undefined}>{name}</a></li>)}</ul></div>)}
              {!nav.length && <p role="status">Nothing matches “{query}”.</p>}
            </nav>
            <nav aria-label="Groups" className="r-scroll r-groups">{nav.map(({ id, title }) => <a key={id} href={`#${id}`} aria-current={here === id ? "location" : undefined}>{title}</a>)}</nav>
          </aside>
          <main id="main" className={narrow ? "is-narrow" : ""}>
            <div className="r-bar">
              <nav aria-label="Design Atlas"><a href="atlas.html">Atlas</a><a aria-current="page" href="registry.html">Registry</a><a href="chat.html">Chat</a></nav>
              <div>
                <Pills label="Component set" value={__VARIANT__} onChange={(v) => go("set", v)} options={[{ value: "production", label: "Production" }, { value: "v2", label: "Atlas v2" }]} />
                <Pills label="Theme" value={dark ? "dark" as const : "light" as const} onChange={setTheme} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
                <span className="max-lg:hidden"><Pills label="Demo width" value={narrow ? "390" : "full"} onChange={(v) => setNarrow(v === "390")} options={[{ value: "full", label: "Desktop" }, { value: "390", label: "Phone" }]} /></span>
              </div>
            </div>
            <header className="r-head">
              <h1>Every component in Aomi, and when it shows up</h1>
              <p>{total} components, all live. Answer, sign, sort or open them, then press Replay to run the turn again. Nothing here touches a wallet.</p>
              <ul>{ROUTES.map(([id, name, line]) => <li key={id}><a href={`#${id}`}><b>{name}</b>{line}</a></li>)}</ul>
              <small>Sample data throughout. The components are Aomi’s own, from {inventory.repository} at <code>{SHORT}</code>, in light and dark.</small>
              <div className="flex flex-wrap gap-2"><AomiButton onClick={() => download("design-tokens.css", __TOKENS_CSS__, "text/css")}>Download v2 tokens</AomiButton><AomiButton onClick={() => download("aomi-inventory.json", JSON.stringify(inventory, null, 1), "application/json")}>Download inventory</AomiButton></div>
            </header>
            {!nav.length && <p role="status" className="type-body">Nothing here matches “{query}”.</p>}
            {groups.map((group) => <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} className="r-group"><h2 id={`${group.id}-title`}>{group.title}</h2><p>{group.intro}</p>{group.entries.map((entry) => <Specimen key={entry.id} entry={entry} />)}</section>)}
            {!found && <section id="tokens" aria-labelledby="tokens-title" className="r-group"><h2 id="tokens-title">{TOKENS.title}</h2><p>{TOKENS.intro}</p><TokenTables dark={dark} /></section>}
          </main>
        </div>
      </Runtime>
      <WalletPrompt request={request} />
    </Synthetic>
  );
}
