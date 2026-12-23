/** Entries for the pages around the chat (sidebar, Portfolio, Library) and for Build. Same rules as entries.tsx. */
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { FIXTURE_WALLETS } from "@/test/portfolio";
import { holdings } from "@/test/holdings";
import { AomiFrame } from "@/frame/aomi-frame";
import { useFrameNavigation } from "@/frame/navigation";
import { IdentityMark } from "@/icons/identity-mark";
// Straight from Phosphor: production's catalog does not have the new ones yet.
import { ArrowsLeftRightIcon, BroadcastIcon, ChartBarIcon, CpuIcon, GearSixIcon, HandCoinsIcon, TrayArrowDownIcon, TrayArrowUpIcon, HeartbeatIcon, HouseIcon, KeyIcon, ListDashesIcon, PackageIcon, PenNibIcon, PlanetIcon, TagIcon } from "@phosphor-icons/react";
import { PackagesModal } from "@/library/packages-modal";
import { CatalogRow } from "@/library/catalog-row";
import { portfolioView, positionGroups, positionTitle } from "@/portfolio/model";
import { PositionTile, TokenTile } from "@/portfolio/parts";
import { MarketSheet } from "@/portfolio/position-sheet";
import { ScheduledCard } from "@/scheduled/cards";
import { DEFAULT_SIDEBAR_PRODUCTS, ProductSwitcher } from "@/sidebar/product-switcher";
import { AomiButton } from "@/ui/aomi/button";
import { WidgetScope } from "@/ui/widget-scope";
import { StatusPill } from "@/ui/aomi/status-pill";
import { CommandPalette, openCommandPalette } from "@build/components/control-plane/command-palette";
import { ControlPlaneShell } from "@build/components/control-plane/control-plane-shell";
import { GitHubSessionProvider } from "@build/components/control-plane/github-session-context";
import { Chains } from "@build/features/packages/chains";
import { InventoryView } from "@build/features/packages/inventory-view";
import { OverviewView } from "@build/features/packages/overview-view";
import { AgentMark, Card as BuildCard, Cell, ListHeader, Mono, NameChip, Row as BuildRow } from "@build/features/packages/ui";
import build from "../mock/build.json";
import { backend, Frame } from "../mock/product";
import { PACKAGES } from "../mock/routes";
import { Path } from "../shim/router";
import type { Entry } from "./entries";
import { Card, Label, Named, Reduced, Row, Stack } from "./kit";

const nothing = () => undefined;

/* ---------- icons and marks ---------- */
const AGENTS = ["Harbor", "Ledger Desk", "Yield Scout", "Night Desk", "Sol Runner", "Paymaster", "Trade", "Almanac"], PACKS = ["Swap", "Lend", "Bridge", "Perps", "Payouts", "Vault notes", "Calendar", "Odds"];
const slug = (name: string) => `sample/${name.toLowerCase().replaceAll(" ", "-")}`;
const Marks = ({ names, kind }: { names: string[]; kind: "agent" | "package" }) => <ul className="m-0 grid list-none grid-cols-4 gap-x-3 gap-y-5 p-0">{names.map((name) => <li key={name} className="type-label text-aomi-muted flex min-w-0 flex-col items-center gap-2 text-center"><IdentityMark id={slug(name)} kind={kind} size={48} />{name}</li>)}</ul>;
const ICONS: [string, [ComponentType<{ className?: string }>, string, string][]][] = [
  ["Make", [[HouseIcon, "Overview", "Home"], [PackageIcon, "Packages", "What an agent can do"], [PlanetIcon, "Agents", "Someone people talk to"], [PenNibIcon, "Create with AI", "You describe, Aomi drafts"]]],
  ["Watch", [[TagIcon, "Releases", "A numbered version"], [ArrowsLeftRightIcon, "Transactions", "Money moved"], [HeartbeatIcon, "Health", "Is it well?"], [ChartBarIcon, "Usage", "How much"], [ListDashesIcon, "Logs", "Line by line"]]],
  ["Set up", [[KeyIcon, "Keys", "Lets the CLI in"], [CpuIcon, "Provider", "The model behind it"], [BroadcastIcon, "Channels", "Where people reach it"], [GearSixIcon, "Settings", "Everything else"]]],
  ["Portfolio", [[TrayArrowDownIcon, "Supplied", "You put it in"], [TrayArrowUpIcon, "Borrowed", "You took it out"], [HandCoinsIcon, "Claimable", "Waiting for you"]]],
];
export const icons: Entry[] = [
  { id: "marks", name: "Agent and package marks", code: "IdentityMark", source: "icons/identity-mark.tsx", kind: "proposed", who: "Beside every agent or package name, in Chat and Build", when: "Only when an agent or a package has no icon of its own. Aave, Morpho and the others keep theirs.", note: "Production gives every agent the same blue robot and every package the same box. In a list they say nothing.",
    shape: ["Round shapes are an agent. A square of parts is a package.", "It is drawn from the id, so it is the same everywhere and never changes.", "One color, the text’s own. State stays in the pill at the end of the row.", "One to four plain shapes, never more. It reads the same at 16 px and at 48 px.", "A package that ships its own icon always shows that instead."],
    Demo: () => <Stack><Named name="Agents"><Marks names={AGENTS} kind="agent" /></Named><Named name="Packages"><Marks names={PACKS} kind="package" /></Named><Row label="48, 32, 24 and 16 px">{([48, 32, 24, 16] as const).map((size) => <span key={size} className="mr-4 flex items-center gap-2"><IdentityMark id="sample/harbor" kind="agent" size={size} /><IdentityMark id="sample/swap" kind="package" size={size} /></span>)}</Row></Stack> },
  { id: "icon-meanings", name: "Icons and what they mean", code: "ui-icons", source: "apps/build/src/components/control-plane/control-plane-shell.tsx", also: ["portfolio/parts.tsx"], kind: "extended", who: "In menus, sidebars and sheets", when: "A place or an action is met again and again, so a shape is quicker than its word.", note: "Nine of Build’s icons changed. Sparkles, rockets, robots and gauges are gone, and Keys and Provider no longer share a key.",
    shape: ["One icon, one meaning, everywhere.", "Phosphor Regular, from one catalog. Never drawn by hand, never filled.", "18 px in a sidebar, 16 px in a row, always with its word.", "Muted at rest. It takes the text’s color with its row."],
    Demo: () => <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">{ICONS.map(([title, list]) => <Named key={title} name={title}><ul className="m-0 flex list-none flex-col gap-2.5 p-0">{list.map(([Icon, name, means]) => <li key={name} className="type-row flex items-center gap-3"><Icon className="text-aomi-muted size-[18px] shrink-0" /><span className="w-28 shrink-0">{name}</span><Label>{means}</Label></li>)}</ul></Named>)}</div> },
];

/* ---------- around the chat ---------- */
const view = portfolioView(holdings, FIXTURE_WALLETS, { wallet: "all", chain: "all" });
const names = new Map<string, string>([["demo/marinade", "Marinade"]]);
const groups = positionGroups(view.positions);
const find = (title: string) => groups.find((group) => positionTitle(group.wallets[0]!.position, names) === title) ?? groups[0]!;
const lending = find("Aave");
/** Presses one button in the demo around it, once, so a tab can be shown open. */
function Press({ name }: { name: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => { const timer = setTimeout(() => [...(ref.current?.closest(".r-reduced")?.querySelectorAll("button") ?? [])].findLast((button) => button.textContent === name)?.click(), 50); return () => clearTimeout(timer); }, [name]);
  return <span ref={ref} hidden />;
}
/** Opens one of the frame's own pages. */
function Open({ page }: { page: "portfolio" }) {
  const { page: at, navigate } = useFrameNavigation();
  useEffect(() => { if (at.name !== page) navigate({ name: page }); }, [at.name, page, navigate]);
  return null;
}
const THREADS = [["Supply 1,200 USDC to Aave", 0, "portal"], ["Weekly yield check", 1, "cron"], ["Compare lending rates", 3, "mcp"], ["ETH price", 28, "portal"], ["Bridge 0.5 ETH to Base", 52, "portal"]] as const;
function Threads() {
  useState(() => { for (const [title, hours, origin] of THREADS) { const session = backend.session(`sample-${title}`); if (session.events.length) continue; Object.assign(session, { title, origin }); backend.push(session, { type: "message", message_key: title, sender: "user", content: title }); session.updatedAt = Date.now() - hours * 3_600_000; } });
  // Production slides the list in from the left on a phone, so there is no column to show.
  if (matchMedia("(max-width: 767px)").matches) return <p className="type-row text-aomi-muted m-0">On a phone the list slides in from the left. Open <a className="text-aomi-fg underline" href="chat.html">the mock Chat</a> and press the button at the top left.</p>;
  return <div className="r-frame border-aomi-border rounded-card" style={{ height: 600, maxWidth: 256 }}><div style={{ width: 960, height: 600 }}><Frame sidebar><span /></Frame></div></div>;
}
export const around: Entry[] = [
  { id: "products", name: "Product switcher", code: "ProductSwitcher", source: "sidebar/product-switcher.tsx", kind: "mirror", who: "At the top of the sidebar, in Chat and Build", when: "You move between Aomi’s own products.",
    shape: ["The logo as it is, then one gray tag that says where you are.", "Each product has a name and one line.", "The current one has a check."], Demo: () => <Row label="Press it"><ProductSwitcher products={DEFAULT_SIDEBAR_PRODUCTS} currentProductId="chat" /><span className="w-8" /><ProductSwitcher products={DEFAULT_SIDEBAR_PRODUCTS} currentProductId="build" /></Row> },
  { id: "threads", name: "Chat list", code: "ThreadList", source: "sidebar/thread-list.tsx", also: ["sidebar/thread-list-sidebar.tsx"], kind: "extended", who: "In Chat’s sidebar", when: "You have more than one chat.", note: "The clock and the plug were full black on every row. They’re quiet now and darken with the row. The new-report dot is black, not blue.", tall: 600,
    shape: ["The title is the row. It fades out, never wraps.", "Grouped by day, newest first.", "The open chat has a gray fill and black text. Hover is fainter.", "A small gray mark only when it wasn’t started here: a clock for a schedule, a plug for another app.", "The three dots show on hover, on focus and for touch."], Demo: Threads },
  { id: "position-tile", name: "Position card", code: "PositionTile", source: "portfolio/parts.tsx", kind: "extended", who: "In Portfolio", when: "You have money in a protocol.", note: "Supplied and Borrowed were a stack of coins and a credit card. They’re now a tray with an arrow going in, or coming out.",
    shape: ["Protocol, kind and network at the top. Its value is the largest thing.", "Health is a word and a number, in green, amber or red.", "The parts sit under a hairline: supplied, borrowed, claimable.", "Pressing the card opens the sheet. Ask Aomi starts a chat about it."], Demo: () => <div className="@container"><div className="grid gap-4">{groups.slice(0, 3).map((group) => <PositionTile key={group.wallets[0]!.position.key} group={group} names={names} onOpen={nothing} onAsk={nothing} />)}</div></div> },
  { id: "token-tile", name: "Token card", code: "TokenTile", source: "portfolio/parts.tsx", kind: "extended", who: "In Portfolio", when: "You hold a token.",
    shape: ["Symbol and amount on the left, value and today’s change on the right.", "The same token on several networks is one card.", "Without a price it says so. It never shows zero."], Demo: () => <div className="@container"><div className="grid gap-4">{view.tokens.slice(0, 3).map((group) => <TokenTile key={group.symbol} group={group} manyWallets onOpen={nothing} />)}</div></div> },
  { id: "position-sheet", name: "Position sheet", code: "MarketSheet", source: "portfolio/position-sheet.tsx", kind: "extended", who: "When you open a position card", when: "You want to know what is in a position, and whether it’s safe.", note: "The health bar ran red to green like a game. It’s now a gray track with one danger zone, a line at 1.00 and a dot for you.",
    shape: ["Value first, then what makes it up, then tabs.", "Health says what happens below 1.00 in one plain sentence.", "Red marks only the part where you could be liquidated.", "Ask Aomi is the one filled button. Withdraw and Repay are gray."],
    Demo: () => { const [open, set] = useState(false); return <Stack><Row label="Press it, then open Health"><AomiButton onClick={() => set(true)}>Open Aave position</AomiButton></Row>{open && <MarketSheet group={lending} names={names} onAsk={nothing} onClose={() => set(false)} />}<Named name="Open"><Reduced still width={620} height={780}><WidgetScope><Press name="Health" /><MarketSheet group={lending} names={names} onAsk={nothing} onClose={nothing} /></WidgetScope></Reduced></Named></Stack>; } },
  { id: "portfolio", name: "Portfolio page", code: "PortfolioPage", source: "portfolio/portfolio-page.tsx", kind: "extended", who: "From Portfolio in the sidebar", when: "You want everything you own in one place.", tall: 450,
    shape: ["Net worth is the only large number.", "Tokens, then positions, each with its total.", "Small and unknown tokens wait behind one line."], Demo: () => <Reduced width={1180} height={900}><Frame sidebar><Open page="portfolio" /><AomiFrame.Composer /></Frame></Reduced> },
  { id: "package-row", name: "Package row", code: "CatalogRow", source: "library/catalog-row.tsx", also: ["icons/package-mark.tsx"], kind: "extended", who: "In the Library", when: "You look for something Aomi should be able to do.", note: "A real icon always comes first: Aave shows Aave’s. Only a package without one shows a mark drawn from its id, not the same gray box.",
    shape: ["Mark, name, who made it, one line.", "One gray action at the end: Use, Turn on or Connect.", "The open row has a gray fill and black text, not blue."],
    Demo: () => { const [open, set] = useState(1); return <Card className="p-1.5">{PACKAGES.slice(0, 6).map((row) => <CatalogRow key={row.package_id} row={row} selected={open === row.package_id} busy={false} onSelect={() => set(row.package_id)} {...({ onUse: nothing, onToggle: nothing, onConnect: nothing })} />)}</Card>; } },
  { id: "library", name: "Library", code: "PackagesModal", source: "library/packages-modal.tsx", also: ["library/library-detail-panel.tsx"], kind: "extended", who: "From the top bar", when: "You choose what Aomi can use.", tall: 380,
    shape: ["Sections on the left, the list in the middle, the open package on the right.", "The detail says where it works and what it may ask you to sign.", "Turning it off is one switch, not a danger."], Demo: () => <Reduced still width={1180} height={760}><PackagesModal onClose={nothing} /></Reduced> },
  { id: "schedule", name: "Scheduled task", code: "ScheduledCard", source: "scheduled/cards.tsx", kind: "mirror", who: "The runtime shows it when a schedule is made", when: "Aomi has set something to run later.",
    shape: ["What will run, in your own words.", "One gray button to the schedule."], Demo: () => <ScheduledCard result={{ cron_job_id: "sample", intent: "Every Monday at 9:00, compare lending rates for USDC on Base" }} /> },
];

/* ---------- Build ---------- */
const Build = ({ at, children }: { at: string; children: ReactNode }) => <Path.Provider value={at}><GitHubSessionProvider><ControlPlaneShell>{children}</ControlPlaneShell></GitHubSessionProvider></Path.Provider>;
const publisher = (build as Record<string, never>)["/api/build/publishers/me"];
const COLUMNS = [{ label: "Chains", width: 150 }, { label: "Status", width: 128 }];
const ROWS = [["Harbor", ["base", "ethereum"], "Live"], ["Ledger Desk", ["evm:*", "svm:*"], "Needs a rebuild"], ["Night Desk", ["base"], "Inactive"]] as const;
export const builder: Entry[] = [
  { id: "build-frame", name: "Build overview", code: "ControlPlaneShell", source: "apps/build/src/components/control-plane/control-plane-shell.tsx", also: ["apps/build/src/features/packages/overview-view.tsx"], kind: "extended", who: "Every page in Build", when: "You make agents and packages for other people.", note: "New sidebar icons, and marks for every agent and package. The same tokens as Chat, so the two feel like one product.", tall: 450,
    shape: ["Three groups on the left: make, watch, set up.", "The open page has a gray fill and black text.", "Numbers in one strip, not four cards.", "What needs you comes before what’s fine."], Demo: () => <Reduced width={1180} height={900}><Build at="/"><OverviewView /></Build></Reduced> },
  { id: "build-agents", name: "Agent list", code: "InventoryView", source: "apps/build/src/features/packages/inventory-view.tsx", kind: "extended", who: "On Agents and Packages in Build", when: "You have more than one agent.", note: "Every agent had the same blue robot. Now each has its own mark.", tall: 410,
    shape: ["Search first, then plain gray column names.", "Name over its id. The id is in mono.", "Status is always the last column, in the same place on every page."], Demo: () => <Reduced width={1180} height={820}><Build at="/agents"><InventoryView only="agents" /></Build></Reduced> },
  { id: "build-row", name: "List row with columns", code: "ListHeader", source: "apps/build/src/features/packages/ui.tsx", also: ["apps/build/src/features/packages/chains.tsx"], kind: "extended", who: "In every Build list", when: "Rows have facts people compare, and the row opens something.", note: "“All EVM chains” used to break over four lines. It’s “All EVM” now, with the full name on hover.",
    shape: ["Column names sit over their values at the same width.", "Single networks show as marks. A whole family gets a short word.", "On a phone only the last column stays."],
    Demo: () => <div className="grid min-w-0 grid-cols-[minmax(0,1fr)]"><BuildCard title="Agents" count={3}><ListHeader title="Agent" columns={COLUMNS} />{ROWS.map(([name, chains, state]) => <BuildRow key={name} leading={<AgentMark id={slug(name)} />} label={name} hint={<Mono>{slug(name)}</Mono>}><Cell width={150}><Chains chains={[...chains]} compact /></Cell><Cell width={128}><StatusPill tone={state === "Live" ? "success" : state === "Inactive" ? "neutral" : "warning"} dot={state === "Live"}>{state}</StatusPill></Cell></BuildRow>)}</BuildCard></div> },
  { id: "name-chip", name: "Name chip", code: "NameChip", source: "apps/build/src/features/packages/ui.tsx", kind: "extended", who: "Inside a Build row", when: "A row points to one agent, channel or place.",
    shape: ["The small mark, then the name.", "It isn’t a state and has no color.", "More than one becomes a count: 3 agents."], Demo: () => <Row>{AGENTS.slice(0, 4).map((name) => <NameChip key={name} leading={<AgentMark id={slug(name)} size={16} />}>{name}</NameChip>)}<NameChip>Telegram</NameChip></Row> },
  { id: "palette", name: "Jump to", code: "CommandPalette", source: "apps/build/src/components/control-plane/command-palette.tsx", kind: "extended", who: "From the search icon or Command K", when: "You know where you want to go in Build.",
    shape: ["It opens with every page. Typing adds your own agents and packages.", "The same icons as the sidebar.", "Arrow keys move, Enter opens, Escape closes."],
    Demo: () => <Row label="Press it, or Command K"><AomiButton onClick={openCommandPalette}>Search Build</AomiButton><CommandPalette publisher={publisher} /></Row> },
];
