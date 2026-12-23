/**
 * What the registry shows. Every demo imports production's own component; its
 * props, tokens and states are read from the source by scripts/inventory.mjs,
 * so nothing about a component is typed here twice.
 */
import { useState, type ComponentType, type ReactNode } from "react";
import { AomiFrame } from "@/frame/aomi-frame";
import { projectCommitLifecycle, type CommitView } from "@aomi-labs/client";
import { buildTraceItems } from "@aomi-labs/client/trace";
import { SCENARIOS, scenarioParts } from "@/test/trace-fixtures";
import { ActionRow } from "@/ui/aomi/action-row";
import { AllowanceRing } from "@/ui/aomi/allowance-ring";
import { AomiButton } from "@/ui/aomi/button";
import { AomiSheet } from "@/ui/aomi/aomi-sheet";
import { ConfirmDialog } from "@/ui/aomi/confirm-dialog";
import { DetailRow, detailValueClass } from "@/ui/aomi/detail-row";
import { EmptyState } from "@/ui/aomi/empty-state";
import { EntityPicker } from "@/ui/aomi/entity-picker";
import { Fact } from "@/ui/aomi/fact";
import { FormField } from "@/ui/aomi/form-field";
import { ListGroup, ListRow } from "@/ui/aomi/list-group";
import { LoadingPane } from "@/ui/aomi/loading-pane";
import { NavigationTab } from "@/ui/aomi/navigation-tab";
import { PillDropdown } from "@/ui/aomi/pill-dropdown";
import { SearchField } from "@/ui/aomi/search-field";
import { SectionHeader } from "@/ui/aomi/section-header";
import { SectionTabs } from "@/ui/aomi/section-tabs";
import { Segmented } from "@/ui/aomi/segmented";
import { PendingMark, StatusPill, Tag } from "@/ui/aomi/status-pill";
import { Switch } from "@/ui/aomi/switch";
import { ExactAmount } from "@/ui/exact-amount";
import { Input } from "@/ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/ui/tooltip";
import { CreditNotice } from "@/controls/payment-required-gate";
import { ModelSelect } from "@/controls/model-select";
import { NetworkSelect } from "@/controls/network-select";
import { SafetySelect } from "@/controls/safety-select";
import { SettingsModal } from "@/account/settings-modal";
import { ConnectButton } from "@/wallet/connect-button";
import { ReplyChart } from "@/thread/reply-chart";
import { ReplyFlow } from "@/thread/reply-flow";
import { TokenDetail } from "@/thread/reference-preview/identity";
import { WorkingTrace } from "@/thread/working-trace";
import { HistoryRow, ToSignWell, TransactionCard } from "@/sidebar/activity/transactions";
import { TransactionReview } from "@/sidebar/activity/transaction-review";
import type { ActivityTransaction } from "@/sidebar/activity/model";
import { CoinsIcon, CopyIcon, GearSixIcon, PlusIcon, SignOutIcon, WalletIcon, XIcon } from "@/icons/ui-icons";
import { Motif, type MotifState } from "@/ui/aomi/motif";
import { QuoteExpiry } from "@/ui/aomi/quote-expiry";
import { setDetailLevel, useDetailLevel } from "@/ui/aomi/detail-level";
import { backend, Frame } from "../mock/product";
import { review, stage, USDC, type Finding } from "../mock/story";

/** mirror: production as it is. extended: a production component Atlas v2 changes. proposed: new. */
export type Kind = "mirror" | "extended" | "proposed";
export type Entry = { id: string; name: string; source: string; also?: string[]; client?: string; kind: Kind; use: string; motif?: MotifState["name"]; note?: string; tall?: number; states?: string; Demo: ComponentType };
export type Group = { id: string; title: string; intro: string; entries: Entry[] };

const Row = ({ children, label }: { children: ReactNode; label?: string }) => (
  <div className="flex flex-col gap-2">
    {label && <span className="type-meta text-aomi-muted">{label}</span>}
    <div className="flex flex-wrap items-center gap-2.5">{children}</div>
  </div>
);
const Stack = ({ children }: { children: ReactNode }) => <div className="flex flex-col gap-6">{children}</div>;
const Card = ({ children }: { children: ReactNode }) => <div className="border-aomi-border bg-aomi-raised rounded-card overflow-hidden border">{children}</div>;
/** The activity rail's own width and ground, where every review lives. */
const Rail = ({ children, label }: { children: ReactNode; label?: string }) => (
  <figure className="m-0 w-full max-w-[20rem]">
    {label && <figcaption className="type-meta text-aomi-muted mb-2">{label}</figcaption>}
    <div className="border-aomi-border bg-aomi-raised rounded-shell border p-4">{children}</div>
  </figure>
);

/* ---------- synthetic reviews and commits, in the host's own shapes ---------- */
const fixture = backend.session("registry-fixtures");
const AAVE = "0xa0c1000000000000000000000000000000000aa7", VAULT = "0xa0c1000000000000000000000000000000000bad";
const supplyLegs = [
  { asset: USDC, symbol: "USDC", name: "USD Coin", value: 1200, direction: "out" as const },
  { asset: "0xa0c1000000000000000000000000000000000002", symbol: "aBasUSDC", name: "Aave Base USDC", value: 1200, direction: "in" as const },
];
const supply = (extra: { expires_at?: number } = {}, options: Parameters<typeof review>[2] = {}) => review([
  { to: USDC, data: "0x095ea7b3", label: "Approve USDC for Aave", kind: "approval", protocol: "aave", ...extra },
  { to: AAVE, data: "0x617ba037", label: "Supply 1,200 USDC to Aave", kind: "supply", protocol: "aave", ...extra },
], supplyLegs, { spends: [{ spender: AAVE, name: "Aave", asset: USDC, symbol: "USDC", value: 1200 }], ...options });
const vault = (mode: string, findings: Finding[]) => review([{ to: VAULT, data: "0xb6b55f25", label: "Deposit 1,200 USDC in unlisted vault", kind: "deposit" }],
  [supplyLegs[0]!], { spends: [{ spender: VAULT, name: "Unlisted vault", asset: USDC, symbol: "USDC" }], coverage: "generic", mode, findings });
const [leg] = stage({ session: fixture, backend } as never, supply());
const base = fixture.commits.get(leg!)!;
const commit = (patch: Partial<CommitView>): CommitView => ({ ...base, batch: null, ...patch });
const attempt = (state: string, extra: object = {}) => ({ attempt_id: "a", state, transport: "sign_and_broadcast", ...extra }) as never;
const HASH = `0x5157${"0".repeat(59)}1`;
const tx = (label: string, stageName: ActivityTransaction["stage"], view?: CommitView): ActivityTransaction => ({
  id: label, turnId: null, family: "evm", label, kind: "supply", chainId: 8453, raw: {}, stage: stageName, ...(view ? { commit: view } : {}),
});
const detail = [{ label: "Spender", chip: { kind: "contract", chain: "eip155:8453", address: AAVE, label: "Aave", icon: "package:aomi/aave" } }] as never;

function Review({ request, id, expires, ...props }: { request: ReturnType<typeof review>; id: string; expires?: boolean } & Partial<Parameters<typeof TransactionReview>[0]>) {
  const [state, setState] = useState<"open" | "sending" | "sent" | "rejected">("open");
  const reset = <AomiButton size="sm" className="mt-3" onClick={() => setState("open")}>Show again</AomiButton>;
  if (state === "sent" || state === "rejected") return <div role="status"><p className="type-row">{state === "sent" ? "Sent to the synthetic wallet." : "Rejected. Nothing was sent."}</p>{reset}</div>;
  return (
    <TransactionReview
      review={{ id, revision: 1, request: request as never, details: detail }} supportedChains={[{ id: 8453, name: "Base" }] as never} submitting={state === "sending"}
      onApprove={() => { setState("sending"); setTimeout(() => setState("sent"), 1800); }} onReject={() => setState("rejected")} {...props}
    />
  );
}

/* ---------- demos ---------- */
const NETWORKS = [{ id: "all", label: "All networks", count: 3 }, { id: "base", label: "Base" }, { id: "mainnet", label: "Ethereum" }];
const text = (id: string) => ({ "asset:usdc": "USDC", "asset:eth": "ETH", "asset:cbbtc": "cbBTC", "package:aomi/uniswap": "Uniswap", "package:aomi/aerodrome": "Aerodrome", "out:q1/in": "ETH", "out:q1/out": "USDC", "eip155:8453": "Base", "chain:eip155:8453": "Base" })[id] ?? id;
const label = (id: string, source?: string) => <>{text(source ?? id)}</>;
const series = Array.from({ length: 721 }, (_, i) => ({ t: Date.now() - (720 - i) * 3_600_000, c: 3300 + 190 * Math.sin(i / 74) + 60 * Math.sin(i / 13) + i * 0.24 }));
const saved: Record<string, unknown> = {
  "asset:usdc": {}, "asset:eth": {}, "asset:cbbtc": {}, "package:aomi/uniswap": {}, "package:aomi/aerodrome": {},
  "out:h1/price": { unit: "series", entity: "asset:eth", points: series },
  "out:q1/in": { entity: "asset:eth", amount: "0.5", chain: "eip155:8453" }, "out:q1/out": { entity: "asset:usdc", amount: "1748.2", chain: "eip155:8453" },
  "out:q1/route": { edges: [{ from: "out:q1/in", to: "out:q1/out", venue: "package:aomi/uniswap", share: "65%" }, { from: "out:q1/in", to: "out:q1/out", venue: "package:aomi/aerodrome", share: "35%" }], minimum: "1739.46 USDC" },
};
const resolve = (id: string) => saved[id];

const primitives: Entry[] = [
  { id: "button", name: "AomiButton", source: "ui/aomi/button.tsx", kind: "mirror", use: "Every action. One primary per view: the thing you came to do.", states: "Tab to a button to see focus; hover to see the fill step.",
    Demo: () => (
      <Stack>
        <Row label="Variants"><AomiButton variant="primary">Send transaction</AomiButton><AomiButton>Add funds</AomiButton><AomiButton variant="ghost">Dismiss</AomiButton><AomiButton variant="danger">Reject</AomiButton><AomiButton variant="danger-fill">Turn on Yolo</AomiButton></Row>
        <Row label="Small, icon"><AomiButton size="sm" variant="primary">Save</AomiButton><AomiButton size="sm">Copy</AomiButton><AomiButton size="icon" aria-label="Add"><PlusIcon /></AomiButton><AomiButton size="icon-sm" variant="ghost" aria-label="Close"><XIcon /></AomiButton></Row>
        <Row label="Disabled"><AomiButton variant="primary" disabled>Send transaction</AomiButton><AomiButton disabled>Add funds</AomiButton><AomiButton variant="danger" disabled>Reject</AomiButton></Row>
      </Stack>
    ) },
  { id: "status", name: "StatusPill, Tag, PendingMark", source: "ui/aomi/status-pill.tsx", kind: "extended", motif: "pearl", use: "A state in one word. Tag is a plain label with no state.", note: "PendingMark becomes a held pearl; production spins a ring.",
    Demo: () => (
      <Stack>
        <Row label="States"><StatusPill>Idle</StatusPill><StatusPill tone="accent">Signing</StatusPill><StatusPill tone="success" dot>Active</StatusPill><StatusPill tone="warning" dot>Needs renewal</StatusPill><StatusPill tone="danger" dot>Failed</StatusPill></Row>
        <Row label="Tags, pending"><Tag>Free plan</Tag><Tag>EVM</Tag><PendingMark label="Activating" /></Row>
      </Stack>
    ) },
  { id: "segmented", name: "Segmented", source: "ui/aomi/segmented.tsx", kind: "extended", use: "One choice of two to four, applied at once. Arrow keys move it.", note: "The choice becomes a dark ink pill. Production marks it with a pale raised tile.",
    Demo: () => { const [value, set] = useState("light"); return <Row><Segmented label="Theme example" value={value} onChange={set} options={[{ value: "dark", label: "Dark" }, { value: "light", label: "Light" }, { value: "system", label: "System" }]} /><Segmented size="sm" label="Range" value="30" onChange={() => undefined} options={[{ value: "1", label: "1D" }, { value: "7", label: "7D" }, { value: "30", label: "30D" }]} /></Row>; } },
  { id: "switch", name: "Switch", source: "ui/aomi/switch.tsx", kind: "mirror", use: "A setting that is on or off, and takes effect immediately.",
    Demo: () => { const [on, set] = useState(true); return <Row><Switch aria-label="Notifications" checked={on} onCheckedChange={set} /><Switch aria-label="Off" checked={!on} onCheckedChange={() => set(!on)} /><Switch aria-label="Disabled" checked disabled onCheckedChange={() => undefined} /></Row>; } },
  { id: "field", name: "FormField, Input", source: "ui/aomi/form-field.tsx", also: ["ui/input.tsx"], kind: "extended", use: "A labeled input with a hint, or the error that replaces it.", note: "Production writes border-sm, which Tailwind doesn’t have, so the field shows no edge and no red edge on error. Atlas v2 draws both.",
    Demo: () => { const [value, set] = useState("Main wal/et"); const bad = /[^\w ]/.test(value); return (
      <div className="bg-aomi-raised border-aomi-border rounded-card grid gap-5 border p-5 sm:grid-cols-2">
        <FormField label="Wallet name" hint="Only you see this" error={bad ? "Use letters, numbers and spaces" : undefined}><Input value={value} aria-invalid={bad} onChange={(e) => set(e.target.value)} /></FormField>
        <FormField label="Network" hint="Set by your wallet"><Input value="Base" disabled readOnly /></FormField>
      </div>
    ); } },
  { id: "search", name: "SearchField", source: "ui/aomi/search-field.tsx", kind: "mirror", use: "Filters a list as you type. Escape clears it.",
    Demo: () => { const [query, set] = useState(""); return <div className="max-w-sm"><SearchField label="Search packages" placeholder="Search packages" query={query} onQueryChange={set} clearOnEscape /></div>; } },
  { id: "menu", name: "PillDropdown", source: "ui/aomi/pill-dropdown.tsx", kind: "mirror", use: "A menu on a pill, for choices that would crowd a segmented control.",
    Demo: () => { const [value, set] = useState("all"); return <Row><PillDropdown label="Network" value={value} options={NETWORKS} onChange={set} /></Row>; } },
  { id: "picker", name: "EntityPicker", source: "ui/aomi/entity-picker.tsx", kind: "mirror", use: "Finds one named thing (a token, a wallet) in a long list.",
    Demo: () => { const [value, set] = useState("usdc"); return <div className="max-w-sm"><EntityPicker label="Token" name="Token" placeholder="Choose a token" icon={<CoinsIcon />} value={value} onChange={set} options={[{ id: "usdc", label: "USDC", detail: "USD Coin" }, { id: "eth", label: "ETH", detail: "Ether" }, { id: "cbbtc", label: "cbBTC", detail: "Coinbase Wrapped BTC" }]} /></div>; } },
  { id: "tooltip", name: "Tooltip", source: "ui/tooltip.tsx", kind: "mirror", use: "Names an icon or explains one word. It never holds something you must read.",
    Demo: () => <TooltipProvider><Row><Tooltip><TooltipTrigger asChild><AomiButton size="icon" variant="ghost" aria-label="Copy address"><CopyIcon /></AomiButton></TooltipTrigger><TooltipContent>Copy address</TooltipContent></Tooltip><span className="type-meta text-aomi-muted">Hover or focus the button</span></Row></TooltipProvider> },
  { id: "amount", name: "ExactAmount", source: "ui/exact-amount.tsx", kind: "mirror", use: "A short amount that still gives the exact one on hover and to a screen reader.",
    Demo: () => <Row><span className="type-row tabular-nums"><ExactAmount shown="1,748" exact="1748.204417" sign="+" /> USDC</span></Row> },
  { id: "tabs", name: "SectionTabs, NavigationTab", source: "ui/aomi/section-tabs.tsx", also: ["ui/aomi/navigation-tab.tsx"], kind: "mirror", use: "Tabs switch the panel below; navigation tabs switch the page.",
    Demo: () => { const [tab, set] = useState<"Overview" | "Usage" | "Payments">("Overview"); return <Stack><SectionTabs label="Billing" items={["Overview", "Usage", "Payments"]} value={tab} onChange={set} /><div className="w-48"><NavigationTab active><GearSixIcon /> General</NavigationTab><NavigationTab active={false}><WalletIcon /> Account</NavigationTab></div></Stack>; } },
];

const surfaces: Entry[] = [
  { id: "rows", name: "DetailRow", source: "ui/aomi/detail-row.tsx", kind: "mirror", use: "One setting or fact: the label, a hint under it, the value or control at the end.",
    Demo: () => { const [on, set] = useState(false); return <Card><DetailRow label="Default network" hint="New chats start here"><span className={detailValueClass}>Base</span></DetailRow><div className="bg-aomi-border-soft h-px" /><DetailRow label="Notify me" hint="When a transaction confirms or fails"><Switch aria-label="Notify me" checked={on} onCheckedChange={set} /></DetailRow></Card>; } },
  { id: "list", name: "ListGroup, ListRow", source: "ui/aomi/list-group.tsx", kind: "mirror", use: "A bounded set of things of one kind.",
    Demo: () => <ListGroup><ListRow leading={<WalletIcon className="size-4" />} title="Main wallet" description="0x5157…0a01" descriptionMono trailing={<StatusPill tone="success">Active</StatusPill>} /><ListRow leading={<WalletIcon className="size-4" />} title="Savings" description="0x8c2f…71be" descriptionMono trailing={<StatusPill>Offline</StatusPill>} /></ListGroup> },
  { id: "action-row", name: "ActionRow", source: "ui/aomi/action-row.tsx", kind: "mirror", use: "A whole row you press. A caret means it opens another step.",
    Demo: () => <Card><ActionRow icon={WalletIcon} label="Add a wallet" description="Connect one you already use" step onClick={() => undefined} /><ActionRow icon={SignOutIcon} label="Disconnect" danger onClick={() => undefined} /><ActionRow icon={CopyIcon} label="Export history" description="Nothing to export yet" disabled onClick={() => undefined} /></Card> },
  { id: "facts", name: "Fact, AllowanceRing", source: "ui/aomi/fact.tsx", also: ["ui/aomi/allowance-ring.tsx"], kind: "mirror", use: "A figure with its name. The ring turns amber under 20% left.",
    Demo: () => <div className="flex flex-wrap items-center gap-8"><div className="flex flex-wrap gap-x-8 gap-y-2 whitespace-nowrap"><Fact label="Added balance">$12.00</Fact><Fact label="Spent in December">$4.60</Fact></div><Row><AllowanceRing left={0.54} size={44} /><AllowanceRing left={0.12} size={44} /><AllowanceRing left={0} size={44} /></Row></div> },
  { id: "header", name: "SectionHeader", source: "ui/aomi/section-header.tsx", kind: "mirror", use: "Names a group, says how many, explains once behind the question mark.",
    Demo: () => <SectionHeader title="Connections" count={2} help="Sites and assistants that can use this account." action={<AomiButton size="sm">Add</AomiButton>} /> },
  { id: "empty", name: "EmptyState, LoadingPane", source: "ui/aomi/empty-state.tsx", also: ["ui/aomi/loading-pane.tsx"], kind: "mirror", use: "Says what will be here and gives the one way to start.",
    Demo: () => <div className="grid gap-4 sm:grid-cols-2"><EmptyState icon={<WalletIcon />} title="No agent wallets yet" description="Aomi can sign from one, within limits you set." action={<AomiButton size="sm">Create one</AomiButton>} /><LoadingPane label="Loading wallets" /></div> },
  { id: "dialog", name: "ConfirmDialog", source: "ui/aomi/confirm-dialog.tsx", kind: "extended", use: "Asks once before something you can’t undo. The button repeats the verb.", note: "Atlas v2 returns focus to the button that opened it. Production drops focus on the page.",
    Demo: () => { const [open, set] = useState(false); const [done, setDone] = useState(false); return <Row><AomiButton variant="danger" onClick={() => set(true)}>Remove connection</AomiButton><span role="status" className="type-meta text-aomi-muted">{done ? "Removed" : ""}</span><ConfirmDialog open={open} onOpenChange={set} tone="danger" title="Remove Desktop assistant?" description="It can no longer read this account or ask you to sign." confirmLabel="Remove" onConfirm={() => setDone(true)} /></Row>; } },
  { id: "sheet", name: "AomiSheet", source: "ui/aomi/aomi-sheet.tsx", kind: "mirror", use: "A step that holds the page until you finish or close it. Focus returns to what opened it.",
    Demo: () => { const [open, set] = useState(false); return <><AomiButton onClick={() => set(true)}>Open sheet</AomiButton>{open && <AomiSheet onClose={() => set(false)}><div className="p-6"><h3 className="type-title">Add a wallet</h3><p className="type-row text-aomi-muted my-3">Choose how you want to connect. Nothing is shared until you confirm in your wallet.</p><AomiButton variant="primary" onClick={() => set(false)}>Done</AomiButton></div></AomiSheet>}</>; } },
  { id: "settings", name: "SettingsModal, ModalShell", source: "account/settings-modal.tsx", also: ["ui/aomi/modal-shell.tsx", "account/general-settings.tsx"], kind: "extended", use: "General, Account, Connections, Policies, Safety and Billing in one window.", note: "Atlas v2 moves focus into the window and back to its opener. Production leaves focus behind the backdrop. General gains Review detail.",
    Demo: () => { const [open, set] = useState(false); return <><AomiButton onClick={() => set(true)}><GearSixIcon /> Open settings</AomiButton>{open && <div className="fixed inset-0 z-50"><SettingsModal onClose={() => set(false)} /></div>}</>; } },
];

const conversation: Entry[] = [
  { id: "trace", name: "WorkingTrace", source: "thread/working-trace.tsx", kind: "extended", motif: "orbit", use: "What Aomi is doing, one line per step. It folds when the answer starts.", note: "An orbit marks work; a held pearl marks waiting on you. Production shows a shimmer and an amber dot.",
    Demo: () => <Frame><div className="flex flex-col gap-6 p-5">
      <WorkingTrace running={true} items={buildTraceItems(scenarioParts(SCENARIOS[0]!), [])} startedAtMs={Date.now() - 4000} />
      <WorkingTrace running={false} waiting items={buildTraceItems(scenarioParts(SCENARIOS[0]!), [])} />
      <WorkingTrace running={false} outcome="complete" items={buildTraceItems(scenarioParts(SCENARIOS[1]!), [])} />
    </div></Frame>, tall: 420 },
  { id: "pie", name: "ReplyChart: shares", source: "thread/reply-chart/pie.tsx", also: ["thread/reply-chart/index.tsx"], kind: "extended", use: "Parts of one total. Point at a slice or a row to read it.", note: "Figures move to the data face.",
    Demo: () => <ReplyChart language="chart pie usd" body={"asset:usdc | 4820.55\nasset:eth | 4494\nasset:cbbtc | 2095.45"} label={(id) => text(id)} resolve={resolve} /> },
  { id: "bars", name: "ReplyChart: comparison", source: "thread/reply-chart/bars.tsx", kind: "extended", use: "A few options on one measure, best first.", note: "Figures move to the data face.",
    Demo: () => <ReplyChart language="chart bar apy" body={"Morpho | 5.61\nAave | 4.82\nMoonwell | 4.35"} label={(id) => text(id)} resolve={resolve} /> },
  { id: "trend", name: "ReplyChart: trend", source: "thread/reply-chart/trend.tsx", kind: "extended", use: "One value over time. Drag, or use the arrow keys, to read any hour.", note: "The reading moves to the data face.",
    Demo: () => <ReplyChart language="chart line" body="out:h1/price" label={(id) => text(id)} resolve={resolve} /> },
  { id: "flow", name: "ReplyFlow", source: "thread/reply-flow/index.tsx", kind: "extended", motif: "orbit", use: "A quoted route: what goes in, which venues, what comes out.", note: "Amounts move to the data face.",
    Demo: () => <ReplyFlow body={'flowchart LR\nA["{{out:q1/in}}"] -->|{{package:aomi/uniswap}} · 65%| B["{{out:q1/out}}"]\nA -->|{{package:aomi/aerodrome}} · 35%| B'} label={label} resolve={resolve} fallback={<p>Route unavailable</p>} /> },
  { id: "reference", name: "TokenDetail", source: "thread/reference-preview/identity.tsx", kind: "mirror", use: "The card behind a token’s name: which token, on which network, at which address.",
    Demo: () => <div className="border-aomi-border bg-aomi-raised rounded-card shadow-popover w-72 max-w-full border p-4"><TokenDetail symbol="USDC" name="USD Coin" Icon={CoinsIcon} deployment={{ chain: "eip155:8453", address: USDC }} /></div> },
  { id: "question", name: "QuestionDock", source: "composer/question/question-dock.tsx", kind: "mirror", use: "Aomi asks inside the composer, one question at a time. You can always answer in words.", tall: 520,
    Demo: () => <Frame thread="registry-question"><AomiFrame.Composer /></Frame> },
  { id: "controls", name: "SafetySelect, NetworkSelect, ModelSelect", source: "controls/safety-select.tsx", also: ["controls/network-select.tsx", "controls/model-select.tsx"], kind: "extended", motif: "veil", use: "How far this chat may go, where it looks, and which model answers.", note: "Strict, Balanced and Yolo are drawn as three, two and no layers of veil.", tall: 120,
    Demo: () => <Frame thread="registry-controls"><div className="flex flex-wrap items-center gap-2 p-5"><SafetySelect /><NetworkSelect /><ModelSelect /></div></Frame> },
  { id: "credit", name: "CreditNotice", source: "controls/payment-required-gate.tsx", kind: "mirror", use: "Says plainly that credits ran out and offers the one fix.",
    Demo: () => <CreditNotice /> },
];

const LIFECYCLE: [string, CommitView, Parameters<typeof projectCommitLifecycle>[1]?][] = [
  ["Your approval first", commit({ state: "awaiting_approval" })],
  ["Ready", commit({})],
  ["Building the request", commit({}), "preparing"],
  ["Wrong network", commit({}), "switching_chain"],
  ["In your wallet", commit({}), "awaiting_wallet"],
  ["Broadcasting", commit({}), "submitting"],
  ["On its way", commit({ state: "submitted", action: null })],
  ["Second in a batch", commit({ action: null, batch: { ...base.batch!, predecessor_commit_id: leg! } })],
  ["Landed", commit({ state: "confirmed", action: null })],
  ["You said no", commit({ state: "rejected", action: null })],
  ["It reverted", commit({ state: "failed", action: null, failure_code: "execution_reverted" })],
  ["The wallet refused", commit({ state: "failed", action: null, failure_code: "wallet_not_submitted" })],
  ["Too late", commit({ state: "expired", action: null })],
  ["Too late, unclear", commit({ state: "expired", action: null, wallet_attempt: attempt("prepared") })],
];

const signing: Entry[] = [
  { id: "card", name: "TransactionCard", source: "sidebar/activity/transactions.tsx", kind: "extended", motif: "thread", use: "Where a transaction is: staged, simulated, committed, signed.", note: "Four separate bars become one thread; each finished step sets a pearl.",
    Demo: () => <div className="grid gap-4 sm:grid-cols-2">{([["Preparing", tx("Supply 1,200 USDC to Aave", "staged"), false], ["Waiting for you", tx("Supply 1,200 USDC to Aave", "committed", commit({})), false], ["Simulation failed", tx("Deposit in unlisted vault", "simulation-failed"), false], ["Signed", tx("Supply 1,200 USDC to Aave", "committed", commit({ state: "submitted", action: null, transaction_id: HASH })), true]] as const).map(([name, item, running]) => <figure key={name} className="m-0"><figcaption className="type-meta text-aomi-muted mb-2">{name}</figcaption><ToSignWell><TransactionCard transaction={item} executing={running} current /></ToSignWell></figure>)}</div> },
  { id: "review", name: "TransactionReview", source: "sidebar/activity/transaction-review.tsx", also: ["sidebar/activity/wallet-impact.tsx"], kind: "extended", motif: "veil", use: "Everything that leaves, arrives or is allowed, before you sign. The veil counts how much a guard covers.", note: "New: the veil, the quote’s time left, and the contract calls at Pro. Send is off once a quote expires.",
    Demo: () => { const level = useDetailLevel(); const [start] = useState(() => Math.floor(Date.now() / 1000)); return (
      <Stack>
        <Row label="Review detail (proposed)"><Segmented label="Review detail" value={level} onChange={setDetailLevel} options={[{ value: "essential", label: "Essential" }, { value: "pro", label: "Pro" }]} /></Row>
        <div className="flex flex-wrap items-start gap-6">
          <Rail label="Full coverage, quote running"><Review id="r1" request={supply({ expires_at: start + 90 })} /></Rail>
          <Rail label="Balanced: allowed with a warning"><Review id="r2" request={vault("balanced", [{ severity: "warning", message: "This vault is 2 days old." }])} /></Rail>
          <Rail label="Balanced: blocked"><Review id="r3" request={vault("balanced", [{ severity: "critical", message: "The vault owner can withdraw every deposit." }])} status="Execution blocked: The vault owner can withdraw every deposit." /></Rail>
          <Rail label="Quote expired"><Review id="r4" request={supply({ expires_at: start - 1 })} /></Rail>
        </div>
      </Stack>
    ); } },
  { id: "history", name: "HistoryRow", source: "sidebar/activity/transactions.tsx", kind: "mirror", use: "How each transaction ended, in one exact word.",
    Demo: () => <Rail><HistoryRow transaction={tx("Supply 1,200 USDC to Aave", "committed", commit({ state: "confirmed", action: null }))} /><HistoryRow transaction={tx("Swap 0.5 ETH for USDC", "committed", commit({ state: "submitted", action: null, transaction_id: HASH }))} /><HistoryRow transaction={tx("Approve USDC for Aave", "committed", commit({ state: "rejected", action: null }))} /><HistoryRow transaction={tx("Deposit in unlisted vault", "committed", commit({ state: "failed", action: null }))} /><HistoryRow transaction={tx("Swap 1 ETH for USDC", "committed", commit({ state: "expired", action: null }))} /></Rail> },
  { id: "labels", name: "projectCommitLifecycle", source: "commit/commit-transactions.tsx", client: "packages/client/src/commit-lifecycle.ts", kind: "mirror", use: "The exact words for every state. Each is computed here by production’s own function, never retyped.",
    Demo: () => <Card><dl className="divide-aomi-border-soft m-0 divide-y">{LIFECYCLE.map(([when, view, phase]) => { const at = projectCommitLifecycle(view, phase); return <div key={when} className="grid grid-cols-[9.5rem_1fr] gap-3 px-4 py-2.5 max-sm:grid-cols-1 max-sm:gap-0.5"><dt className="type-meta text-aomi-muted">{when}</dt><dd className={`type-row m-0 ${at.phase === "failed" ? "text-aomi-danger" : ""}`}>{at.label}</dd></div>; })}</dl></Card> },
  { id: "connect", name: "ConnectButton", source: "wallet/connect-button.tsx", kind: "mirror", use: "Signs you in, then shows which wallet you are using.", tall: 120,
    Demo: () => <Frame thread="registry-controls"><div className="flex items-center p-5"><ConnectButton /></div></Frame> },
];

const STATES: [MotifState, string][][] = [
  [[{ name: "pearl", state: "open" }, "Asked"], [{ name: "pearl", state: "held" }, "Waiting for you"], [{ name: "pearl", state: "set" }, "Done"]],
  [[{ name: "thread", state: "loose" }, "Not connected"], [{ name: "thread", state: "joined" }, "Connected"]],
  [[{ name: "orbit", state: "still" }, "Route chosen"], [{ name: "orbit", state: "working" }, "Working"]],
  [[{ name: "veil", layers: 0 }, "No guard coverage"], [{ name: "veil", layers: 2 }, "Limited coverage"], [{ name: "veil", layers: 3 }, "Full coverage"]],
  [[{ name: "ripple", state: "sending" }, "Sending"], [{ name: "ripple", state: "landed" }, "Confirmed"], [{ name: "ripple", state: "broken" }, "Failed"]],
  [[{ name: "horizon", left: 1 }, "Fresh quote"], [{ name: "horizon", left: 0.35 }, "Expires soon"], [{ name: "horizon", left: 0 }, "Expired"]],
];
export const MEANING: Record<MotifState["name"], [string, string]> = {
  pearl: ["Intent", "Something you asked for that has not happened yet. It fills when it is done."],
  thread: ["Connection", "Two things that belong together: a wallet and a chat, one step and the next."],
  orbit: ["Intelligence", "Aomi working something out, or the route it chose."],
  veil: ["Protection", "How much a guard covers. More layers, more covered."],
  ripple: ["Execution", "Something leaving for the chain, and whether it landed."],
  horizon: ["Possibility", "The time an offer has left. The sun sets as it runs out."],
};
const motifs: Entry[] = [
  { id: "motif", name: "Motif", source: "ui/aomi/motif.tsx", kind: "proposed", use: "Six glyphs at row height. Each means one thing, and its state always sits beside a word that says the same.",
    Demo: () => <ul className="border-aomi-border divide-aomi-border-soft rounded-card m-0 list-none divide-y border p-0">{STATES.map((row) => { const name = row[0]![0].name; return (
      <li key={name} className="grid items-center gap-x-6 gap-y-2 px-4 py-3.5 sm:grid-cols-[7rem_1fr_auto]">
        <span className="type-section capitalize">{name}</span>
        <span className="type-control text-aomi-muted">{MEANING[name][1]}</span>
        <span className="flex flex-wrap gap-x-5 gap-y-1.5 sm:justify-end">{row.map(([motif, word]) => <span key={word} className="type-meta flex items-center gap-1.5 whitespace-nowrap"><Motif {...motif} className="text-aomi-accent" />{word}</span>)}</span>
      </li>
    ); })}</ul> },
  { id: "expiry", name: "QuoteExpiry", source: "ui/aomi/quote-expiry.tsx", kind: "proposed", motif: "horizon", use: "The time a quote has left. Amber for the last 15 seconds; only the end is announced.",
    Demo: () => { const [run, set] = useState(0); return <Expiries key={run} again={() => set(run + 1)} />; } },
];
function Expiries({ again }: { again: () => void }) {
  const [start] = useState(() => Math.floor(Date.now() / 1000));
  return <Stack><Row><QuoteExpiry expiresAt={start + 90} /></Row><Row><QuoteExpiry expiresAt={start + 20} /></Row><Row><QuoteExpiry expiresAt={start - 1} /></Row><Row><AomiButton size="sm" onClick={again}>Start again</AomiButton></Row></Stack>;
}

export const GROUPS: Group[] = [
  { id: "motifs", title: "Motifs", intro: "Aomi’s romantic side, reduced to a signal. In the product a motif is never decoration.", entries: motifs },
  { id: "primitives", title: "Primitives", intro: "The parts you press, type into and read at a glance.", entries: primitives },
  { id: "surfaces", title: "Rows, layers and settings", intro: "How parts are grouped, and what opens over them.", entries: surfaces },
  { id: "conversation", title: "Conversation", intro: "What Aomi can put inside an answer. The host sends data; these components draw it.", entries: conversation },
  { id: "signing", title: "Signing and outcomes", intro: "From a prepared transaction to the exact word for how it ended.", entries: signing },
];
