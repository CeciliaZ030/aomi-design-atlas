/**
 * What the registry shows, one component per entry. Every demo imports
 * production's own component; props, tokens and states are read from the
 * source by scripts/inventory.mjs, so nothing is typed here twice.
 * scripts/docs.mjs reads the first line of each entry: keep it on one line.
 */
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { projectCommitLifecycle, type CommitView, type Display, type DisplayChip } from "@aomi-labs/client";
import { buildTraceItems } from "@aomi-labs/client/trace";
import { ActionsMenu } from "@/account/account-management/controls";
import { TRANSACTION_SAFETY_LEVELS, YOLO_CONFIRM_BODY, YOLO_CONFIRM_TITLE } from "@/account/policy/transaction-safety-levels";
import { SettingsModal } from "@/account/settings-modal";
import { PaymentsTable } from "@/account/usage/credits/payments-table";
import { ControlMenuCheck, ControlMenuTitle, controlMenuGroupClass, controlMenuIconClass, controlMenuItemClass } from "@/controls/control-menu";
import { AUTO_MODEL_DESCRIPTION, AUTO_MODEL_LABEL, groupModelsByVendor, modelLabel } from "@/controls/model-metadata";
import { getChainIcon } from "@/icons/chain-map";
import { AutoModeIcon } from "@/icons/auto-mode";
import { getVendorIcon } from "@/icons/vendor-map";
import { ModelSelect } from "@/controls/model-select";
import { NetworkSelect } from "@/controls/network-select";
import { CreditNotice } from "@/controls/payment-required-gate";
import { SafetySelect } from "@/controls/safety-select";
import { CoinsIcon, CopyIcon, GearSixIcon, PencilSimpleIcon, PlusIcon, SignOutIcon, StackIcon, TrashIcon, WalletIcon, XIcon, SparkleIcon } from "@/icons/ui-icons";
import type { ActivityTransaction } from "@/sidebar/activity/model";
import { SubagentRow } from "@/sidebar/activity/subagent-row";
import { TransactionReview } from "@/sidebar/activity/transaction-review";
import { HistoryRow, ToSignWell, TransactionCard } from "@/sidebar/activity/transactions";
import { allowance, amount, answer, balance, BASE, contract, count, problem, quiet, SCENARIOS, scenarioParts, STAGED, status, step, token } from "@/test/trace-fixtures";
import { NetworkDetail, TokenDetail } from "@/thread/reference-preview/identity";
import { ReplyChart } from "@/thread/reply-chart";
import { ReplyFlow } from "@/thread/reply-flow";
import { traceIcon } from "@/thread/trace-icons";
import { WorkingTrace } from "@/thread/working-trace";
import { ActionRow } from "@/ui/aomi/action-row";
import { AllowanceRing } from "@/ui/aomi/allowance-ring";
import { AomiSheet } from "@/ui/aomi/aomi-sheet";
import { AomiButton } from "@/ui/aomi/button";
import { ConfirmDialog } from "@/ui/aomi/confirm-dialog";
import { DetailRow, detailValueClass } from "@/ui/aomi/detail-row";
import { EmptyState } from "@/ui/aomi/empty-state";
import { EntityOptions, EntityPicker, type EntityOption } from "@/ui/aomi/entity-picker";
import { Fact } from "@/ui/aomi/fact";
import { FormField } from "@/ui/aomi/form-field";
import { ListGroup, ListRow } from "@/ui/aomi/list-group";
import { LoadingLine, LoadingPane } from "@/ui/aomi/loading-pane";
import { NavigationTab } from "@/ui/aomi/navigation-tab";
import { PillDropdown } from "@/ui/aomi/pill-dropdown";
import { useRenameDialog } from "@/ui/aomi/rename-dialog";
import { SearchField } from "@/ui/aomi/search-field";
import { SectionHeader } from "@/ui/aomi/section-header";
import { SectionTabs } from "@/ui/aomi/section-tabs";
import { Segmented } from "@/ui/aomi/segmented";
import { PendingMark, StatusPill, Tag } from "@/ui/aomi/status-pill";
import { Switch } from "@/ui/aomi/switch";
import { ExactAmount } from "@/ui/exact-amount";
import { Input } from "@/ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/ui/tooltip";
import { ConnectButton } from "@/wallet/connect-button";
import { AomiWalletKitContextProvider } from "@/wallet/context";
import { Motif, type MotifState } from "@/ui/aomi/motif";
import { QuoteExpiry } from "@/ui/aomi/quote-expiry";
import { setDetailLevel, useDetailLevel } from "@/ui/aomi/detail-level";
import { WalletPrompt } from "../chat/mock-bar";
import { Pills } from "../mock/chrome";
import { backend, Runtime } from "../mock/product";
import { review, stage, USDC, type Finding } from "../mock/story";
import { MODELS } from "../mock/routes";
import { useSyntheticWallet } from "../mock/wallet";
import { around, builder, icons } from "./surfaces";
import { Ask, Card, Label, Named, OpenMenu, Pair, Reduced, Replay, Row, Stack, Turn, Window } from "./kit";

/** mirror: production as it is. extended: a production component Atlas v2 changes. proposed: new. */
export type Kind = "mirror" | "extended" | "proposed";
export type Entry = {
  id: string; name: string; code: string; source: string; also?: string[]; client?: string; kind: Kind; who: string; motif?: MotifState["name"]; note?: string;
  /** "Shows up when", then the rules a good one follows. */
  when: string; shape: string[];
  /** What the model or the runtime sends to draw it. */
  data?: [string, string]; tall?: number; Demo: ComponentType;
};
export type Group = { id: string; title: string; intro: string; entries: Entry[] };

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

const STATES: [MotifState, string][][] = [
  [[{ name: "pearl", state: "open" }, "Asked"], [{ name: "pearl", state: "held" }, "Waiting for you"], [{ name: "pearl", state: "set" }, "Done"]],
  [[{ name: "thread", state: "loose" }, "Connecting"], [{ name: "thread", state: "joined" }, "Connected"]],
  [[{ name: "orbit", state: "working" }, "Working"], [{ name: "orbit", state: "still" }, "Route chosen"]],
  [[{ name: "veil", checking: true }, "Checking"], [{ name: "veil", layers: 3 }, "Full coverage"], [{ name: "veil", layers: 2 }, "Limited coverage"], [{ name: "veil", layers: 0 }, "No guard coverage"]],
  [[{ name: "ripple", state: "sending" }, "Sending"], [{ name: "ripple", state: "landed" }, "Confirmed"], [{ name: "ripple", state: "broken" }, "Failed"]],
  [[{ name: "horizon", left: 1 }, "Fresh quote"], [{ name: "horizon", left: 0.35 }, "Expires soon"], [{ name: "horizon", left: 0 }, "Expired"]],
];
/** Color only where the state itself is good, urgent or bad. */
const TONE: Record<string, string> = {
  "Waiting for you": "text-aomi-warning", Done: "text-aomi-success", "Full coverage": "text-aomi-success", "Limited coverage": "text-aomi-warning",
  Confirmed: "text-aomi-success", Failed: "text-aomi-danger", "Expires soon": "text-aomi-warning", Expired: "text-aomi-danger",
};
/** A sun that sets to where the state leaves it, so the time running out can be seen. */
function Sunset({ to, className }: { to: number; className: string }) {
  const [left, setLeft] = useState(to);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = to === 1 ? 1 : Math.min(1, to + 0.5), start = performance.now(), ms = to ? 2400 : 480;
    let frame = 0;
    const tick = (now: number) => { const at = Math.min(1, (now - start) / ms); setLeft(from + (to - from) * at); if (at < 1) frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return <Motif name="horizon" left={left} className={className} />;
}
/** One form and its states. They play when the row comes into view, and again when you point at one. */
function SignalRow({ row, run }: { row: [MotifState, string][]; run: number }) {
  const name = row[0]![0].name;
  const ref = useRef<HTMLLIElement>(null);
  const [seen, setSeen] = useState(0);
  const [again, setAgain] = useState<Record<string, number>>({});
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) setSeen((n) => n + 1); }, { threshold: 0.6 });
    if (ref.current) watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return (
    <li ref={ref} className="flex flex-col gap-3 px-5 py-4">
      <span><span className="type-row font-medium capitalize">{name}</span> <span className="type-meta text-aomi-muted">{MEANING[name][1]}</span></span>
      <span className="flex flex-wrap gap-x-6 gap-y-2">{row.map(([motif, word]) => {
        const key = `${run}-${seen}-${again[word] ?? 0}`, look = `size-5 ${TONE[word] ?? "text-aomi-muted"}`;
        return (
          <span key={word} className="type-meta flex items-center gap-2 whitespace-nowrap" onPointerEnter={() => setAgain((n) => ({ ...n, [word]: (n[word] ?? 0) + 1 }))}>
            {motif.name === "horizon" ? <Sunset key={key} to={motif.left ?? 1} className={look} /> : <Motif key={key} {...motif} className={look} />}{word}
          </span>
        );
      })}</span>
    </li>
  );
}
function Signals() {
  const [run, setRun] = useState(0);
  return (
    <div className="r-turn">
      <ul className="border-aomi-border divide-aomi-border-soft bg-aomi-raised rounded-card m-0 list-none divide-y border p-0">{STATES.map((row) => <SignalRow key={row[0]![0].name} row={row} run={run} />)}</ul>
      <div className="r-controls"><Replay onClick={() => setRun(run + 1)} /></div>
    </div>
  );
}
export const MEANING: Record<MotifState["name"], [string, string]> = {
  pearl: ["Intent", "Something you asked for that has not happened yet. It fills when it is done."],
  thread: ["Connection", "Two things that belong together: a wallet and a chat, one step and the next."],
  orbit: ["Intelligence", "Aomi working something out, or the route it chose."],
  veil: ["Protection", "How much a guard covers. More layers, more covered."],
  ripple: ["Execution", "Something leaving for the chain, and whether it landed."],
  horizon: ["Possibility", "The time an offer has left. The sun sets as it runs out."],
};
const json = (value: unknown) => JSON.stringify(value, null, 2);
/** Small states of one component, one at a time, like the chips under a chat demo. */
function useShown<T extends string>(label: string, options: readonly (readonly [T, string])[], first: T) {
  const [value, set] = useState<T>(first);
  return [value, <Pills key={label} label={label} value={value} onChange={set} options={options.map(([value, label]) => ({ value, label }))} />] as const;
}

/* ---------- questions ---------- */
const LOOKED = [balance(BASE, "4820.55", "USDC", "Main wallet"), step("Checked", "Aave USDC market", { icon: "glyph:contract-read", tier: 2, chips: [BASE] })];
const LIMIT = { kind: "form", title: "Spending limit", fields: [{ name: "limit", label: "What may Aave spend?", field_type: "radio", required: true, default_value: "exact", options: [
  { id: "exact", label: "Only this amount", description: "Aave can’t take more later", badge: "Safer" },
  { id: "unlimited", label: "Unlimited USDC", description: "No approval next time, but a standing permission" },
] }] };
const MARKETS = { kind: "form", title: "Markets", fields: [{ name: "markets", label: "Which markets should I compare?", field_type: "multi_select", required: true, options: [
  { id: "aave", label: "Aave", description: "Steady rate, full guard coverage" }, { id: "morpho", label: "Morpho", description: "Highest rate today" }, { id: "moonwell", label: "Moonwell", description: "Smaller market" },
] }] };
const AMOUNT = { kind: "form", title: "Amount", fields: [{ name: "amount", label: "How much USDC should I supply?", field_type: "amount", required: true, quantity: { token: "USDC", decimals: 6, min: "1", max: "4820.55" } }] };
const SPLIT = { kind: "form", title: "Split", fields: [{ name: "split", label: "How should I split 1,200 USDC?", field_type: "split", required: true, quantity: { token: "USDC", decimals: 6, max: "1200" }, options: [{ id: "aave", label: "Aave", description: "4.82% APY" }, { id: "morpho", label: "Morpho", description: "5.61% APY" }] }] };
const WORDS = { kind: "form", title: "Name", fields: [{ name: "name", label: "What should I call this schedule?", field_type: "text", required: true, placeholder: "Weekly ETH buy" }] };
const STEPS = { kind: "form", title: "Before I prepare this", fields: [AMOUNT.fields[0], LIMIT.fields[0], { name: "notify", label: "Tell you when the rate drops?", field_type: "boolean", required: false }] };

const ask: Entry[] = [
  { id: "option-list", name: "Option list", code: "QuestionDock", source: "composer/question/question-dock.tsx", also: ["composer/question/field.tsx"], kind: "extended", who: "Aomi asks: one radio field", note: "The title gets more room above it, the options line up with it, Continue loses its arrow and the chosen dot matches the text.", when: "The request is clear but one choice is missing, and the options are few and known.", tall: 590,
    shape: ["The question is the title. No chat text repeats it.", "Each option is a full row with one line that helps you choose.", "The safer option is marked and already chosen.", "Continue is the only filled button. Skip stays quiet beside it.", "The title has more room above it than beside it, and the options start on its left edge.", "You can always answer in your own words below."],
    data: ["Pending question", json(LIMIT)], Demo: () => <Ask id="options" message="Supply 1,200 USDC to Aave on Base" steps={LOOKED} request={LIMIT} reply="Got it. I’ll prepare the approval and the supply with that limit." height={590} /> },
  { id: "checklist", name: "Checklist", code: "QuestionField", source: "composer/question/field.tsx", kind: "extended", who: "Aomi asks: one multi-select field", note: "The chosen box matches the text. Production uses blue.", when: "More than one answer can be right at the same time.", tall: 640,
    shape: ["Same rows as the option list, so nothing new to learn.", "The footer says how many you may pick.", "Continue stays off until something is picked.", "Three to six options. A longer list should be a search."],
    data: ["Pending question", json(MARKETS)], Demo: () => <Ask id="checklist" message="Compare lending rates for my USDC" steps={LOOKED.slice(0, 1)} request={MARKETS} reply="Thanks. I’ll compare just those." height={640} /> },
  { id: "amount", name: "Amount", code: "QuestionField", source: "composer/question/field.tsx", kind: "extended", who: "Aomi asks: one amount field", note: "The slider matches the text. Production uses blue.", when: "The only thing missing is how much, and the balance is known.", tall: 580,
    shape: ["The number is the largest thing on the card.", "Typing, the slider and the presets all change the same value.", "The most you can use is written at the end of the track.", "What stays in the wallet updates in the footer.", "Too much or too little is explained next to the number, and Continue turns off."],
    data: ["Pending question", json(AMOUNT)], Demo: () => <Ask id="amount" message="Supply USDC to Aave on Base" steps={LOOKED} request={AMOUNT} reply="Thanks. Next I’ll prepare the supply for you to review." height={580} /> },
  { id: "split", name: "Split", code: "QuestionField", source: "composer/question/field.tsx", kind: "extended", who: "Aomi asks: one split field", note: "The slider matches the text. Production uses blue.", when: "One amount goes to exactly two places.", tall: 620,
    shape: ["Both sides are always visible and always add up.", "Each side shows its share and the exact amount.", "Three presets cover the usual answers."],
    data: ["Pending question", json(SPLIT)], Demo: () => <Ask id="split" message="Split 1,200 USDC between Aave and Morpho" steps={LOOKED.slice(0, 1)} request={SPLIT} reply="Good. I’ll prepare both deposits with that split." height={620} /> },
  { id: "written-answer", name: "Written answer", code: "QuestionDock", source: "composer/question/question-dock.tsx", kind: "extended", who: "Aomi asks: one text field", note: "More room above the title. Continue loses its arrow.", when: "Only words will do: a name, a reason, an address.", tall: 430,
    shape: ["You answer in the message box you already use. There is no second input.", "The placeholder is an example answer, not an instruction.", "Continue stays off until you write something."],
    data: ["Pending question", json(WORDS)], Demo: () => <Ask id="words" message="Buy 50 USDC of ETH every Monday" steps={[quiet("Opened", "schedules")]} request={WORDS} reply="Saved under that name." height={430} /> },
  { id: "steps", name: "Several questions", code: "QuestionDock", source: "composer/question/question-dock.tsx", kind: "extended", who: "Aomi asks: two or more fields", note: "More room above the title. Next loses its arrow.", when: "Two or three things are missing and they belong to one action.", tall: 580,
    shape: ["One question at a time, with “1 of 3” in the corner.", "Back keeps what you already answered.", "Next becomes Continue on the last question.", "Skip all drops the whole request, never half of it.", "Optional questions say so."],
    data: ["Pending question", json(STEPS)], Demo: () => <Ask id="steps" message="Supply USDC to Aave on Base" steps={LOOKED} request={STEPS} reply="That’s everything I need. I’ll prepare it for you to review." height={580} /> },
];

/* ---------- review and sign ---------- */
const PREPARED: Display[] = [
  step("Prepared", "USDC approval", { title: "Approve USDC for Aave", tier: 1, icon: "glyph:approve", chips: [BASE, allowance(BASE, "USDC", "1200"), contract(BASE, "aomi/aave", "Aave", AAVE)] }),
  step("Prepared", "Aave supply", { tier: 1, icon: "glyph:prepare", chips: [BASE, amount(BASE, "1200", "USDC"), STAGED] }),
  step("Simulated", "2 transactions", { tier: 1, icon: "glyph:simulate", chips: [BASE, count(2, "transactions"), status("passed", "Simulated")] }),
];
const ORDER = {
  type: "sign", requestId: "registry-order", chainFamily: "evm", executionKind: "evm_message", signer: base.signer, chainId: 8453, description: "Limit order: buy ETH at $3,200",
  payloads: [{ kind: "evm_typed_data", typed_data: { domain: { name: "Synthetic Orders", chainId: 8453 }, primaryType: "Order", types: { Order: [{ name: "sellAmount", type: "uint256" }] }, message: { sellAmount: "1000000000" } } }],
  messageReview: { kind: "cow_order", expires_at: Math.floor(Date.now() / 1000) + 86_400, rows: [{ kind: "sell", token: USDC, amount: "1000000000" }, { kind: "receive", token: "0xa0c1000000000000000000000000000000000003", amount: "312500000000000000", minimum: true }], tokens: { [USDC]: { symbol: "USDC", decimals: 6 }, "0xa0c1000000000000000000000000000000000003": { symbol: "WETH", decimals: 18 } } },
};
function Review({ request, id, sent = "Sent to the synthetic wallet.", ...props }: { request: unknown; id: string; sent?: string } & Partial<Parameters<typeof TransactionReview>[0]>) {
  const [state, setState] = useState<"open" | "sending" | "sent" | "rejected">("open");
  if (state === "sent" || state === "rejected") return <div role="status" className="r-panel border-aomi-border bg-aomi-raised rounded-card border p-5"><p className="type-row m-0">{state === "sent" ? sent : "Rejected. Nothing was sent."}</p><p className="type-meta text-aomi-muted m-0 mt-1">{state === "sent" ? "Follow it under Past transactions." : "Your balances are where they were."}</p></div>;
  return (
    <div className="r-panel border-aomi-border bg-aomi-raised rounded-card border p-5 [&>section]:mt-0">
      <TransactionReview
        review={{ id, revision: 1, request: request as never, details: detail }} supportedChains={[{ id: 8453, name: "Base" }] as never} submitting={state === "sending"}
        onApprove={() => { setState("sending"); setTimeout(() => setState("sent"), 1800); }} onReject={() => setState("rejected")} {...props}
      />
    </div>
  );
}
const REVIEWS = [["ready", "Ready"], ["warning", "Warning"], ["blocked", "Blocked"], ["failed", "Simulation failed"], ["expired", "Quote expired"]] as const;
function ReviewDemo() {
  const [state, states] = useShown("Review state", REVIEWS, "ready");
  const level = useDetailLevel();
  const [start] = useState(() => Math.floor(Date.now() / 1000));
  const shown = {
    ready: <Review id="ready" request={supply({ expires_at: start + 600 })} />,
    warning: <Review id="warning" request={vault("balanced", [{ severity: "warning", message: "This vault is 2 days old." }])} />,
    blocked: <Review id="blocked" request={vault("balanced", [{ severity: "critical", message: "The vault owner can withdraw every deposit." }])} status="Execution blocked: The vault owner can withdraw every deposit." />,
    failed: <Review id="failed" request={supply({}, { simulation: "failed", warnings: ["The supply reverted in simulation. Aave’s USDC market is paused."] })} />,
    expired: <Review id="expired" request={supply({ expires_at: start - 1 })} status="This quote expired. Ask for a fresh one." />,
  }[state];
  return (
    <Turn ask={state === "warning" || state === "blocked" ? "Put 1,200 USDC in the unlisted vault" : "Supply 1,200 USDC to Aave on Base"} steps={PREPARED} panel after={{ ready: "Nothing moves until you sign.", warning: "This vault is new. Nothing moves until you sign.", blocked: "I wouldn’t do this, and this chat’s guard policy blocks it. Nothing was sent.", failed: "It would fail, so it can’t be sent. Your USDC is where it was.", expired: "The price ran out before you signed. Nothing was sent." }[state]}
      controls={<>{states}<Pills label="Review detail" value={level} onChange={setDetailLevel} options={[{ value: "essential", label: "Essential" }, { value: "pro", label: "Pro" }]} /></>}
    ><div key={state}>{shown}</div></Turn>
  );
}
const CARD = {
  preparing: [tx("Supply 1,200 USDC to Aave", "staged"), false], waiting: [tx("Supply 1,200 USDC to Aave", "committed", commit({})), false],
  failed: [tx("Deposit in unlisted vault", "simulation-failed"), false], signed: [tx("Supply 1,200 USDC to Aave", "committed", commit({ state: "submitted", action: null, transaction_id: HASH })), true],
} as const;
function SignedOut() {
  const { kit, request } = useSyntheticWallet({ connected: false, signedIn: false });
  return <AomiWalletKitContextProvider value={kit}><Runtime thread="registry-signed-out"><ConnectButton /></Runtime><WalletPrompt request={request} /></AomiWalletKitContextProvider>;
}
function Expiries() {
  const [run, set] = useState(0);
  const [start, setStart] = useState(() => Math.floor(Date.now() / 1000));
  return <Stack><Card key={run} className="divide-aomi-border divide-y">{([["Plenty of time", 90], ["Last 15 seconds", 14], ["Over", -1]] as const).map(([name, left]) => <div key={name} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"><span className="type-row">{name}</span><QuoteExpiry expiresAt={start + left} /></div>)}</Card><div><AomiButton size="sm" onClick={() => { setStart(Math.floor(Date.now() / 1000)); set(run + 1); }}>Start again</AomiButton></div></Stack>;
}

const signing: Entry[] = [
  { id: "review", name: "Transaction review", code: "TransactionReview", source: "sidebar/activity/transaction-review.tsx", also: ["sidebar/activity/wallet-impact.tsx"], kind: "extended", motif: "veil", who: "The runtime shows it when a transaction is ready", note: "New: no box of its own inside the panel, labels that are never cut, the coverage mark, the quote’s time left and the contract calls at Pro. Send turns off once a quote expires.", when: "Every time Aomi prepares a transaction. The model can’t skip it or restyle it.",
    shape: ["Amounts are the largest thing on the card. What leaves comes first, then what arrives.", "Then what you allow and to whom, in the same row shape.", "The simulation and the guard’s coverage sit just above the button.", "Send is the one filled button. Reject sits beside it in wine text, only as wide as its word.", "Labels are never cut. In a tight panel the wallet mark goes first, then the words shorten to “Send 2”.", "A block or a failed simulation removes Send. Reject turns solid wine, because it is the only choice.", "Pro adds every check and contract call. Warnings show at both levels."],
    data: ["Pending action", json({ type: "execute_evm", transactions: supply().transactions, simulation: { status: "passed", balanceChanges: supply().simulation.balanceChanges.map(({ symbol, amount, direction }) => ({ symbol, amount, direction })) } })], Demo: ReviewDemo },
  { id: "signature", name: "Signature request", code: "TransactionReview", source: "sidebar/activity/transaction-review.tsx", kind: "extended", who: "The runtime shows it when a message needs signing", note: "New: no box of its own inside the panel, and labels that are never cut.", when: "A signature is enough: an order, a permit or a sign-in. No transaction is sent and there is no network fee.",
    shape: ["Say what the signature allows before showing any raw data.", "The button says Sign, never Send.", "“At least” is written out when an amount is a minimum.", "The full message is one press away and never cut."],
    data: ["Pending action", json({ type: "sign", payloads: ORDER.payloads })], Demo: () => <Turn ask="Buy ETH with 1,000 USDC if it falls to $3,200" steps={[step("Prepared", "limit order", { tier: 1, icon: "glyph:order", chips: [BASE, amount(BASE, "1000", "USDC"), STAGED] })]} panel after="This is a signature, not a transaction. It costs nothing."><Review id="order" request={ORDER} sent="Signed. The order is open." /></Turn> },
  { id: "progress", name: "Transaction progress", code: "TransactionCard", source: "sidebar/activity/transactions.tsx", kind: "extended", motif: "thread", who: "The runtime shows it above the review", note: "Four separate bars become one line with a mark at each finished step.", when: "From the moment a transaction is prepared until it is signed.",
    shape: ["Four steps, always in this order: Stage, Simulate, Commit, Signed.", "The current step is named in words, not only drawn.", "A failure stops the line where it happened.", "A batch keeps its order and moves as one."],
    Demo: () => { const [state, states] = useShown("Progress", [["preparing", "Preparing"], ["waiting", "Waiting for you"], ["failed", "Simulation failed"], ["signed", "Signed"]], "waiting"); const [item, running] = CARD[state]; return <Stack><div className="r-panel" key={state}><ToSignWell><TransactionCard transaction={item} executing={running} current /></ToSignWell></div><div className="r-controls">{states}</div></Stack>; } },
  { id: "quote-timer", name: "Quote timer", code: "QuoteExpiry", source: "ui/aomi/quote-expiry.tsx", kind: "proposed", motif: "horizon", who: "The review shows it under the facts", when: "The transaction carries a price that expires.",
    shape: ["Minutes and seconds, in the data face so the digits don’t jump.", "Amber for the last 15 seconds, red when it ends. The words always say it too.", "Only the end is announced to a screen reader.", "When it ends, Send turns off."], Demo: Expiries },
  { id: "past-transactions", name: "Past transactions", code: "HistoryRow", source: "sidebar/activity/transactions.tsx", kind: "mirror", who: "The runtime shows it once a transaction settles", when: "A transaction is finished, or can no longer finish.",
    shape: ["One line each: what it was, where, and how it ended.", "One that expired says Not sent, because nothing left your wallet.", "Only a failure is red. Rejecting is not an error.", "Pending ones link to the explorer once there is a hash."],
    Demo: () => <Card className="r-panel px-4 py-2"><HistoryRow transaction={tx("Supply 1,200 USDC to Aave", "committed", commit({ state: "confirmed", action: null }))} /><HistoryRow transaction={tx("Swap 0.5 ETH for USDC", "committed", commit({ state: "submitted", action: null, transaction_id: HASH }))} /><HistoryRow transaction={tx("Approve USDC for Aave", "committed", commit({ state: "rejected", action: null }))} /><HistoryRow transaction={tx("Deposit in unlisted vault", "committed", commit({ state: "failed", action: null }))} /><HistoryRow transaction={tx("Swap 1 ETH for USDC", "committed", commit({ state: "expired", action: null }))} /></Card> },
  { id: "status-words", name: "Status words", code: "projectCommitLifecycle", source: "commit/commit-transactions.tsx", client: "packages/client/src/commit-lifecycle.ts", kind: "mirror", who: "Every signing surface reads from this list", when: "Any place names the state of a transaction. Never write a new word for one.",
    shape: ["The same state has the same words in Chat, Settings and the command line.", "Say who acts next: you, your wallet or the network.", "“Unclear” is its own state. Don’t call it failed."],
    Demo: () => <Card><dl className="divide-aomi-border-soft m-0 divide-y">{LIFECYCLE.map(([when, view, phase]) => { const at = projectCommitLifecycle(view, phase); return <div key={when} className="grid grid-cols-[11rem_1fr] gap-3 px-4 py-2.5 max-sm:grid-cols-1 max-sm:gap-0.5"><dt className="type-meta text-aomi-muted">{when}</dt><dd className={`type-row m-0 ${at.phase === "failed" ? "text-aomi-danger" : ""}`}>{at.label}</dd></div>; })}</dl></Card> },
  { id: "connect", name: "Connect a wallet", code: "ConnectButton", source: "wallet/connect-button.tsx", kind: "mirror", who: "The sidebar and any review without a wallet", when: "You are signed out, or a review needs a wallet that isn’t connected.",
    shape: ["Signed out, it says what pressing it does.", "Connected, it says which wallet is in use.", "Nothing is shared until you confirm in the wallet."], Demo: () => <Pair><Named name="Signed out"><div className="flex"><SignedOut /></div></Named><Named name="Connected"><div className="flex"><ConnectButton /></div></Named></Pair> },
];

/* ---------- answers ---------- */
const rate = (name: string, value: string) => step("Checked", `${name} USDC rate`, { icon: "glyph:yield", tier: 2, chips: [BASE, { kind: "text", icon: `package:aomi/${name.toLowerCase()}`, label: name } as DisplayChip], ...answer({ kind: "text", icon: "glyph:yield", label: `${value}% APY` } as DisplayChip) });
const HOLD = [balance(BASE, "4820.55", "USDC", "Main wallet"), balance(BASE, "1.284", "ETH", "Main wallet"), balance(BASE, "0.0214", "cbBTC", "Main wallet")];
const RATES = [rate("Aave", "4.82"), rate("Morpho", "5.61"), rate("Moonwell", "4.35")];
const HISTORY = [step("Checked", "ETH price history", { icon: "glyph:chart", tier: 2, chips: [BASE] })];
const QUOTE = [step("Quoted", "swap", { title: "Quoted ETH → USDC swap", tier: 2, icon: "glyph:quote", chips: [BASE, amount(BASE, "0.5", "ETH"), amount(BASE, "1748.2", "USDC")] })];
const FOUND = [step("Found", "USDC", { icon: "glyph:search", chips: [BASE, token(BASE, "USDC", USDC)] })];
const PIE = "asset:usdc | 4820.55\nasset:eth | 4494\nasset:cbbtc | 2095.45", BARS = "Morpho | 5.61\nAave | 4.82\nMoonwell | 4.35";
const FLOW = 'flowchart LR\nA["{{out:q1/in}}"] -->|{{package:aomi/uniswap}} · 65%| B["{{out:q1/out}}"]\nA -->|{{package:aomi/aerodrome}} · 35%| B';
const fence = (language: string, body: string) => "```" + `${language}\n${body}\n` + "```";
const Peek = ({ children }: { children: ReactNode }) => <div className="border-aomi-border bg-aomi-raised rounded-card shadow-popover type-meta w-[290px] max-w-full border px-4 py-3.5">{children}</div>;
const BROKEN = { name: "failed", parts: [{ steps: [balance(BASE, "4820.55", "USDC", "Main wallet"), step("Simulated", "1 transaction", { tier: 1, icon: "glyph:simulate", title: "Simulation reverted", chips: [BASE, status("failed", "Reverted")], ...problem("Reverted") })] }] };
const run = (label: string, state: string, message?: string) => ({ agentId: `registry-${state}`, label, status: state, message, agent: "research" }) as never;

const answers: Entry[] = [
  { id: "trace", name: "Working steps", code: "WorkingTrace", source: "thread/working-trace.tsx", kind: "extended", motif: "orbit", who: "The runtime shows it on every turn that uses tools", note: "An orbit marks work and a held pearl marks waiting on you. Production shows a shimmer and an amber dot.", when: "Aomi reads, prepares or checks something before it answers.",
    shape: ["One line per step, in plain words, with the amount or the place it touched.", "Open while it works. Folded once the answer starts.", "Waiting for you looks different from working.", "A failed step stays visible and says what failed."],
    Demo: () => { const [state, states] = useShown("Trace state", [["working", "Working"], ["waiting", "Waiting for you"], ["done", "Done"], ["failed", "Failed"]], "working"); return <Stack><div key={state} className="r-tracebox"><WorkingTrace viewKey={`registry-trace-${state}`} running={state === "working"} waiting={state === "waiting"} outcome={state === "working" ? "running" : state === "failed" ? "failed" : "complete"} items={buildTraceItems(scenarioParts(state === "failed" ? BROKEN : SCENARIOS[state === "waiting" ? 0 : 1]!), [])} startedAtMs={Date.now() - 4000} /></div><div className="r-controls">{states}</div></Stack>; } },
  { id: "pie", name: "Share chart", code: "ReplyChart", source: "thread/reply-chart/pie.tsx", also: ["thread/reply-chart/index.tsx"], kind: "extended", who: "Aomi writes it: chart pie", note: "Figures move to the data face.", when: "The question is what makes up a total.",
    shape: ["Two to six parts. More than that is a table.", "Every slice has a row with its name, share and value.", "Point at either one and both light up.", "The answer says the conclusion. The chart shows the proof."],
    data: ["What Aomi writes", fence("chart pie usd", PIE)], Demo: () => <Turn ask="What am I holding on Base?" steps={HOLD} before="You hold about $11,410 on Base. Your USDC isn’t earning anything."><ReplyChart language="chart pie usd" body={PIE} label={(id) => text(id)} resolve={resolve} /></Turn> },
  { id: "bars", name: "Comparison bars", code: "ReplyChart", source: "thread/reply-chart/bars.tsx", kind: "extended", who: "Aomi writes it: chart bar", note: "Figures move to the data face.", when: "A few options are compared on one measure.",
    shape: ["Best first, so the order is already an answer.", "One color. Length does the comparing.", "The value sits at the end of its bar.", "Two measures need a table, not a second color."],
    data: ["What Aomi writes", fence("chart bar apy", BARS)], Demo: () => <Turn ask="Where would 1,200 USDC earn the most?" steps={RATES} before="Morpho pays the most, but its rate moves faster. Aave is the steadier choice."><ReplyChart language="chart bar apy" body={BARS} label={(id) => text(id)} resolve={resolve} /></Turn> },
  { id: "trend", name: "Trend line", code: "ReplyChart", source: "thread/reply-chart/trend.tsx", kind: "extended", who: "Aomi writes it: chart line", note: "The reading moves to the data face.", when: "One value changes over time: a price, a rate, a balance.",
    shape: ["The latest value is written out, not left to the eye.", "Drag, or use the arrow keys, to read any hour.", "One line over a faint grid.", "The points come from the tool result, never from the model."],
    data: ["What Aomi writes", fence("chart line", "out:h1/price")], Demo: () => <Turn ask="Show me the ETH price trend" steps={HISTORY} before="ETH over the last 30 days."><ReplyChart language="chart line" body="out:h1/price" label={(id) => text(id)} resolve={resolve} /></Turn> },
  { id: "flow", name: "Swap route", code: "ReplyFlow", source: "thread/reply-flow/index.tsx", kind: "extended", motif: "orbit", who: "Aomi writes it: a small flowchart", note: "Amounts move to the data face.", when: "A swap or bridge takes more than one path.",
    shape: ["What goes in on one side, what comes out on the other.", "Each venue shows its share.", "The least you can receive is always written.", "One venue needs a sentence, not a diagram."],
    data: ["What Aomi writes", fence("mermaid", FLOW)], Demo: () => <Turn ask="Swap 0.5 ETH to USDC at the best rate" steps={QUOTE} before="The best price splits across two venues."><ReplyFlow body={FLOW} label={label} resolve={resolve} fallback={<p>Route unavailable</p>} /></Turn> },
  { id: "token-card", name: "Token card", code: "TokenDetail", source: "thread/reference-preview/identity.tsx", kind: "mirror", who: "You open it: hover, focus or press a token’s name", when: "An answer names a token and you want to be sure which one.",
    shape: ["The name first, then the network and the address.", "It is small: only what tells two tokens apart.", "An unverified token says so here.", "It opens over the text and never moves it."],
    Demo: () => <Turn ask="Is this the real USDC?" steps={FOUND} before="Yes. This is the USDC deployed on Base."><Peek><TokenDetail symbol="USDC" name="USD Coin" Icon={CoinsIcon} deployment={{ chain: "eip155:8453", address: USDC }} /></Peek></Turn> },
  { id: "network-card", name: "Network card", code: "NetworkDetail", source: "thread/reference-preview/identity.tsx", kind: "mirror", who: "You open it: hover, focus or press a network’s name", when: "An answer names a network you may not know.",
    shape: ["Same frame as the token card.", "It says which coin pays the network fee.", "Three facts at most. The rest is on the explorer."], Demo: () => <Peek><NetworkDetail chain="eip155:8453" name="Base" Icon={traceIcon("chain:eip155:8453")} /></Peek> },
  { id: "background-task", name: "Background task", code: "SubagentRow", source: "sidebar/activity/subagent-row.tsx", kind: "mirror", who: "The runtime shows it when Aomi hands off work", when: "A longer job runs beside the chat.",
    shape: ["One line with the task’s name and state.", "Press it to read what it found, or why it stopped.", "A stalled task says Stalled. It doesn’t keep spinning."],
    Demo: () => <Card className="r-panel divide-aomi-border-soft divide-y px-4 py-1"><SubagentRow agent={run("Compare lending rates", "running")} /><SubagentRow agent={run("Read the vault contract", "completed", "The owner can withdraw every deposit. There is no delay.")} /><SubagentRow agent={run("Check the bridge history", "failed", "The explorer didn’t answer. Try again in a minute.")} /></Card> },
  { id: "low-credit", name: "Out of credit", code: "CreditNotice", source: "controls/payment-required-gate.tsx", kind: "extended", who: "The runtime shows it when a request can’t be paid for", note: "The link is text color with an underline. Production uses blue.", when: "The account has too little credit for this request.",
    shape: ["Say what happened in one sentence, then give the one fix.", "It sits above the message box, so your text is kept.", "Once funds arrive it says you can try again."], Demo: () => <CreditNotice /> },
];

/* ---------- menus ---------- */
const NETWORKS = [{ id: "all", label: "All networks", count: 3 }, { id: "base", label: "Base", count: 2 }, { id: "mainnet", label: "Ethereum", count: 1 }];
const mark = (id: string) => { const Icon = traceIcon(id); return <Icon className="size-5" />; };
const TOKENS: EntityOption[] = [{ id: "usdc", label: "USDC", detail: "USD Coin", leading: mark("token:usdc") }, { id: "eth", label: "ETH", detail: "Ether", leading: mark("token:eth") }, { id: "cbbtc", label: "cbBTC", detail: "Coinbase Wrapped BTC", leading: mark("token:cbbtc") }];
const nothing = () => undefined;
const Options = (props: Partial<Parameters<typeof EntityOptions>[0]>) => <EntityOptions label="tokens" options={TOKENS} value="usdc" onChange={nothing} {...props} />;

const menus: Entry[] = [
  { id: "menu", name: "Short menu", code: "PillDropdown", source: "ui/aomi/pill-dropdown.tsx", kind: "mirror", who: "You open it", when: "One choice from three to eight, on a filter or a toolbar.",
    shape: ["The pill always shows the current choice.", "The panel is one outline, rows inset, no lines between them.", "A check marks the choice. Gray only follows the pointer.", "Counts sit at the end, muted.", "Choosing closes the menu."],
    Demo: () => { const [value, set] = useState("base"); return <Stack><Row label="Press it"><PillDropdown label="Network" value={value} options={NETWORKS} onChange={set} /><PillDropdown label="Status" prefix="Status" value="all" options={[{ id: "all", label: "All" }, { id: "failed", label: "Failed" }]} onChange={nothing} /></Row><Pair><Named name="Open, one row under the pointer"><OpenMenu className="grid gap-0.5 p-[5px]" hover={2}>{NETWORKS.map((o) => <div key={o.id} className="aomi-menu-row type-row flex min-h-9 items-center gap-[9px] px-[11px] py-[7px] font-normal"><span className="flex-1">{o.label}</span><span className="text-aomi-muted type-meta tabular-nums">{o.count}</span><ControlMenuCheck selected={o.id === "base"} /></div>)}</OpenMenu></Named></Pair></Stack>; } },
  { id: "search-menu", name: "Searchable list", code: "EntityOptions", source: "ui/aomi/entity-picker.tsx", kind: "extended", who: "You open it from any picker", note: "Atlas v2 adds a row that can’t be chosen yet and says why.", when: "The list is longer than a screen can hold at a glance: tokens, wallets, packages.",
    shape: ["Search is at the top and ready to type in.", "Each row has a mark, a name and one muted line.", "A check marks the choice. It stays when you search.", "A row you can’t use stays in place and gives the reason.", "No match says what was searched, not “Error”.", "The panel scrolls. The page behind it doesn’t."],
    Demo: () => <Pair>
      <Named name="At rest"><OpenMenu><Options /></OpenMenu></Named>
      <Named name="Under the pointer"><OpenMenu hover={1}><Options /></OpenMenu></Named>
      <Named name="Searched"><OpenMenu type="coin"><Options /></OpenMenu></Named>
      <Named name="No match"><OpenMenu type="doge"><Options /></OpenMenu></Named>
      <Named name="Loading"><OpenMenu><Options options={[]} message="Loading tokens…" /></OpenMenu></Named>
      <Named name="Can’t be chosen (Atlas v2)"><OpenMenu><Options options={TOKENS.map((o) => (o.id === "cbbtc" ? { ...o, unavailable: "Not on this network" } : o))} /></OpenMenu></Named>
    </Pair> },
  { id: "picker", name: "Picker field", code: "EntityPicker", source: "ui/aomi/entity-picker.tsx", kind: "extended", who: "You open it inside a form", note: "Same change as the searchable list.", when: "A form needs one token, wallet or package.",
    shape: ["It looks like a text field, because it fills one.", "Empty, it says what to choose. Filled, it shows the mark and the name.", "The panel is as wide as the field.", "Disabled, it keeps its value readable."],
    Demo: () => { const [value, set] = useState(""); const props = { label: "tokens", name: "Token", placeholder: "Choose a token", icon: <CoinsIcon />, options: TOKENS }; return <Pair><Named name="Empty"><EntityPicker {...props} value={value} onChange={set} /></Named><Named name="Chosen"><EntityPicker {...props} name="Chosen token" value="eth" onChange={nothing} /></Named><Named name="Disabled"><EntityPicker {...props} name="Disabled token" value="usdc" onChange={nothing} disabled /></Named></Pair>; } },
  { id: "guard-menu", name: "Guard menu", code: "SafetySelect", source: "controls/safety-select.tsx", kind: "extended", motif: "veil", who: "You open it under the message box", note: "Strict, Balanced and Yolo are drawn as three, two and no layers.", when: "You want this chat to be more careful, or less.",
    shape: ["Each level says what it does, not only its name.", "The risky level is red and asks once more before it turns on.", "It changes this chat only. The account default is one link away."],
    Demo: () => <Stack><Row label="Press it"><SafetySelect /></Row><Pair>
      <Named name="Open, Balanced chosen"><OpenMenu className="p-2" hover={0}><ControlMenuTitle>Guard policy</ControlMenuTitle>{TRANSACTION_SAFETY_LEVELS.map((item) => <div key={item.id} className={controlMenuItemClass}><span className={`${controlMenuIconClass} ${item.danger ? "text-aomi-danger" : ""}`}><item.Icon className="size-4" /></span><span className="min-w-0 flex-1"><span className={`type-meta block font-medium ${item.danger ? "text-aomi-danger" : ""}`}>{item.label}</span><span className="text-aomi-muted type-label block">{item.description}</span></span><ControlMenuCheck selected={item.id === "balanced"} /></div>)}</OpenMenu></Named>
      <Named name="After choosing Yolo"><OpenMenu className="p-4"><p className="text-aomi-danger type-meta m-0 font-medium">{YOLO_CONFIRM_TITLE}</p><p className="text-aomi-muted type-meta m-0 mt-1">{YOLO_CONFIRM_BODY}</p><div className="mt-3 flex justify-end gap-1.5"><AomiButton variant="ghost" size="sm">Cancel</AomiButton><AomiButton variant="danger-fill" size="sm">Turn on</AomiButton></div></OpenMenu></Named>
    </Pair></Stack> },
  { id: "model-menu", name: "Model menu", code: "ModelSelect", source: "controls/model-select.tsx", kind: "mirror", who: "You open it under the message box", when: "You want a particular model for this chat.",
    shape: ["Auto is first and is the default.", "Models are grouped by who makes them.", "Only the name is shown. Prices belong in Billing."],
    Demo: () => <Stack><Row label="Press it"><ModelSelect /></Row><Pair><Named name="Open, Auto chosen"><OpenMenu className="p-2" hover={1}>
      <div className={controlMenuItemClass}><span className={controlMenuIconClass}><AutoModeIcon className="size-4" /></span><span className="min-w-0 flex-1"><span className="block font-medium">{AUTO_MODEL_LABEL}</span><span className="text-aomi-muted type-label block">{AUTO_MODEL_DESCRIPTION}</span></span><ControlMenuCheck selected /></div>
      {groupModelsByVendor(MODELS).map(({ vendor, models }) => { const Icon = getVendorIcon(vendor.id); return <div key={vendor.id} className={controlMenuGroupClass}><p className="text-aomi-muted type-label m-0 px-2.5 pb-1 pt-2 font-medium uppercase">{vendor.label}</p>{models.map((model) => <div key={model} className={controlMenuItemClass}><span className={controlMenuIconClass}>{Icon ? <Icon className="size-4" /> : vendor.abbr}</span><span className="min-w-0 flex-1 truncate">{modelLabel(model)}</span><ControlMenuCheck selected={false} /></div>)}</div>; })}
    </OpenMenu></Named></Pair></Stack> },
  { id: "networks", name: "Supported networks", code: "NetworkSelect", source: "controls/network-select.tsx", kind: "mirror", who: "You open it under the message box", when: "You want to know where Aomi can act.",
    shape: ["It informs. There is nothing to choose, so nothing has a check.", "Marks first, names second.", "Aomi picks the network from what you ask."], Demo: () => <Stack><Row label="Press it"><NetworkSelect /></Row><Pair><Named name="Open"><OpenMenu>
      <div className="px-4 pb-3 pt-4"><p className="type-meta m-0 flex items-center gap-1.5 font-medium"><SparkleIcon className="size-3.5" />Every network, no switching</p><p className="text-aomi-muted type-label m-0 mt-1">Just say where. Aomi runs each step on the right chain and bridges between them when it needs to.</p></div>
      <ul className="m-0 flex list-none flex-wrap justify-center gap-1.5 px-4 pb-4 pt-0">{([[8453, "Base"], [1, "Ethereum"], [42161, "Arbitrum"]] as const).map(([id, name]) => { const Icon = getChainIcon(id)!; return <li key={id} className="border-aomi-border-soft type-label flex items-center gap-1.5 rounded-full border py-0.5 pl-1 pr-2.5"><span className="text-aomi-muted flex size-5 items-center justify-center"><Icon className="size-4" /></span>{name}</li>; })}</ul>
    </OpenMenu></Named></Pair></Stack> },
  { id: "row-menu", name: "Row actions", code: "ActionsMenu", source: "account/account-management/controls.tsx", kind: "mirror", who: "You open it from a row’s three dots", when: "A row has two or more actions that aren’t its main one.",
    shape: ["Each action has a mark and a verb.", "The one that removes something is last, red, after a line.", "Removing still asks once more.", "Arrow keys move through it. Escape closes it."],
    Demo: () => { const items = [{ label: "Rename", icon: PencilSimpleIcon }, { label: "Copy address", icon: CopyIcon }, { label: "Remove", icon: TrashIcon, danger: true }]; return <Stack><ListGroup><ListRow leading={<WalletIcon className="size-4" />} title="Main wallet" description="0x5157…0a01" descriptionMono trailing={<><StatusPill tone="success">Active</StatusPill><ActionsMenu label="Actions for Main wallet" items={items} /></>} /></ListGroup><Pair><Named name="Open"><OpenMenu className="p-1" hover={0}>{items.map((item) => <div key={item.label}>{item.danger && <div className="bg-aomi-border mx-1 my-1 h-px" />}<div className={`aomi-menu-row type-control flex min-h-[34px] items-center gap-2.5 px-2.5 py-1.5 font-medium ${item.danger ? "text-aomi-danger" : ""}`}><item.icon className={`size-4 ${item.danger ? "" : "text-aomi-muted"}`} />{item.label}</div></div>)}</OpenMenu></Named></Pair></Stack>; } },
];

/* ---------- controls ---------- */
const controls: Entry[] = [
  { id: "button", name: "Button", code: "AomiButton", source: "ui/aomi/button.tsx", kind: "extended", who: "On every surface", note: "The main button is warm charcoal, or ivory in dark. Reject and Remove are wine, and a button that is off is plain gray. Production uses near-black and pale pink.", when: "Pressing it does something. If it only goes somewhere, use a link.",
    shape: ["One filled button per view: the action that commits. It has no arrow.", "Manage, Add and Open are gray.", "Cancel is plain text.", "Solid wine removes, disconnects or refuses when it is the only choice.", "Beside the filled button, Reject is wine text in a thin outline.", "Off is plain gray, whatever the button was. Something near it says why."],
    Demo: () => <Stack>
      <Row label="Commits"><AomiButton variant="primary">Send transaction</AomiButton><AomiButton variant="primary" disabled>Send transaction</AomiButton></Row>
      <Row label="Everything else"><AomiButton>Add funds</AomiButton><AomiButton disabled>Add funds</AomiButton></Row>
      <Row label="Steps back"><AomiButton variant="ghost">Cancel</AomiButton><AomiButton variant="ghost" disabled>Cancel</AomiButton></Row>
      <Row label="Removes, refuses"><AomiButton variant="danger">Remove wallet</AomiButton><AomiButton variant="danger">Reject request</AomiButton><AomiButton variant="danger" disabled>Remove wallet</AomiButton></Row>
      <Row label="Refuses, beside the main button"><AomiButton variant="danger-outline">Reject</AomiButton><AomiButton variant="primary">Send transaction</AomiButton></Row>
      <Row label="Small, for rows"><AomiButton size="sm">Manage</AomiButton><AomiButton size="sm" variant="ghost">Dismiss</AomiButton></Row>
    </Stack> },
  { id: "icon-button", name: "Icon button", code: "AomiButton", source: "ui/aomi/button.tsx", kind: "extended", who: "In toolbars and at the end of rows", note: "Pressed is one step stronger than hover.", when: "Space is tight and the mark is one everyone knows: close, copy, add.",
    shape: ["It always has a name for screen readers, and a tooltip.", "Gray fill when it stands alone, none inside a row.", "If you’d have to explain the mark, use words."],
    Demo: () => <TooltipProvider><Row>{([["Add", PlusIcon, "secondary"], ["Copy address", CopyIcon, "ghost"], ["Close", XIcon, "ghost"]] as const).map(([name, Icon, variant]) => <Tooltip key={name}><TooltipTrigger asChild><AomiButton size="icon" variant={variant} aria-label={name}><Icon /></AomiButton></TooltipTrigger><TooltipContent>{name}</TooltipContent></Tooltip>)}<AomiButton size="icon" disabled aria-label="Add, unavailable"><PlusIcon /></AomiButton></Row></TooltipProvider> },
  { id: "segmented", name: "Segmented control", code: "Segmented", source: "ui/aomi/segmented.tsx", kind: "mirror", who: "In settings and over charts", when: "Two to four choices, all worth seeing, applied at once.",
    shape: ["The choice is a raised tile, stronger than hover.", "It is never a dark fill. That is for actions.", "Labels are one or two words.", "Arrow keys move the choice."],
    Demo: () => { const [value, set] = useState("light"); const [range, setRange] = useState("30"); return <Stack><Row label="Regular"><Segmented label="Theme example" value={value} onChange={set} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }, { value: "system", label: "System" }]} /></Row><Row label="Small"><Segmented size="sm" label="Range" value={range} onChange={setRange} options={[{ value: "1", label: "1D" }, { value: "7", label: "7D" }, { value: "30", label: "30D" }]} /></Row><Row label="One choice off"><Segmented label="Speed" value="normal" onChange={nothing} options={[{ value: "normal", label: "Normal" }, { value: "fast", label: "Fast", disabled: true }]} /></Row></Stack>; } },
  { id: "switch", name: "Switch", code: "Switch", source: "ui/aomi/switch.tsx", kind: "mirror", who: "In settings", note: "On matches the text. Production uses blue.", when: "A setting is on or off and takes effect at once.",
    shape: ["The label says what is on when it’s on.", "No Save button. If it needs one, use a checkbox.", "If turning it off costs something, confirm first."],
    Demo: () => { const [on, set] = useState(true); return <Card className="divide-aomi-border-soft divide-y"><DetailRow label="Notify me" hint="When a transaction confirms or fails"><Switch aria-label="Notify me" checked={on} onCheckedChange={set} /></DetailRow><DetailRow label="Weekly summary" hint="Every Monday"><Switch aria-label="Weekly summary" checked={!on} onCheckedChange={() => set(!on)} /></DetailRow><DetailRow label="Require approval" hint="Set by your wallet policy"><Switch aria-label="Require approval" checked disabled onCheckedChange={nothing} /></DetailRow></Card>; } },
  { id: "tabs", name: "Tabs", code: "SectionTabs", source: "ui/aomi/section-tabs.tsx", kind: "mirror", who: "At the top of a panel", note: "The current tab and its line match the text. Production draws them blue.", when: "One subject has two to five views.",
    shape: ["The current tab is full text color with a line under it. The others are gray.", "Tabs stay on one line. They scroll before they wrap.", "Switching never loses what you typed."],
    Demo: () => { const [tab, set] = useState<"Overview" | "Usage" | "Payments">("Overview"); return <Stack><SectionTabs label="Billing" items={["Overview", "Usage", "Payments"]} value={tab} onChange={set} /><p className="type-row text-aomi-muted m-0">{{ Overview: "$17.40 available", Usage: "$4.60 used in December", Payments: "Two payments" }[tab]}</p></Stack>; } },
  { id: "nav-row", name: "Navigation row", code: "NavigationTab", source: "ui/aomi/navigation-tab.tsx", kind: "mirror", who: "In the settings sidebar", note: "The current page is gray. Production fills it pale blue with blue text.", when: "You move between pages of one window.",
    shape: ["The current page is a soft gray fill with full-strength text. No color: you press these all day.", "Hover is a paler gray, so it never looks chosen.", "Every row has a mark, or none do."],
    Demo: () => { const [at, set] = useState("General"); return <div className="flex w-52 flex-col gap-1">{([["General", GearSixIcon], ["Account", WalletIcon], ["Connections", StackIcon]] as const).map(([name, Icon]) => <NavigationTab key={name} active={at === name} onClick={() => set(name)}><Icon className="size-4" /> {name}</NavigationTab>)}</div>; } },
  { id: "field", name: "Text field", code: "FormField", source: "ui/aomi/form-field.tsx", also: ["ui/input.tsx"], kind: "extended", who: "In forms", note: "Production’s field draws no edge, and no red edge on error. Atlas v2 draws both.", when: "You need a short piece of text.",
    shape: ["The label is always visible. A placeholder is not a label.", "The hint sits under the field. An error takes its place.", "The error says how to fix it.", "Disabled says who set it."],
    Demo: () => { const [value, set] = useState("Main wal/et"); const bad = /[^\w ]/.test(value); return <Pair><FormField label="Name" hint="Only you see this"><Input placeholder="Savings" /></FormField><FormField label="Wallet name" hint="Only you see this" error={bad ? "Use letters, numbers and spaces" : undefined}><Input value={value} aria-invalid={bad} onChange={(e) => set(e.target.value)} /></FormField><FormField label="Network" hint="Set by your wallet"><Input value="Base" disabled readOnly /></FormField></Pair>; } },
  { id: "search", name: "Search field", code: "SearchField", source: "ui/aomi/search-field.tsx", kind: "mirror", who: "Above long lists", when: "A list is too long to scan.",
    shape: ["Results change as you type. There is no Search button.", "Escape clears it.", "Say what it searches: “Search packages”."],
    Demo: () => { const [query, set] = useState(""); return <div className="max-w-sm"><SearchField label="Search packages" placeholder="Search packages" query={query} onQueryChange={set} clearOnEscape /></div>; } },
  { id: "tooltip", name: "Tooltip", code: "Tooltip", source: "ui/tooltip.tsx", kind: "mirror", who: "You hover or focus something small", when: "A mark needs its name, or one word needs a line of help.",
    shape: ["A few words. Never a paragraph, never a link.", "Nothing you must read lives only here.", "It opens on keyboard focus too."],
    Demo: () => <TooltipProvider><Row><Tooltip><TooltipTrigger asChild><AomiButton size="icon" variant="ghost" aria-label="Copy the address"><CopyIcon /></AomiButton></TooltipTrigger><TooltipContent>Copy the address</TooltipContent></Tooltip><Label>Hover or focus the button</Label></Row></TooltipProvider> },
];

/* ---------- rows and cards ---------- */
const day = (d: number) => Date.UTC(2026, 11, d) / 1000;
const PAYMENTS = [
  { id: "p1", created_at: day(18), entry_kind: "purchase", amount_microusd: 12_000_000, payment_method: "wallet", metadata: { payment_network: "eip155:8453" } },
  { id: "p2", created_at: day(11), entry_kind: "usage_debit", amount_microusd: -1_840_000, payment_method: null, metadata: {} },
  { id: "p3", created_at: day(3), entry_kind: "purchase", amount_microusd: 5_000_000, payment_method: "card", metadata: {} },
  { id: "p4", created_at: day(2), entry_kind: "refund", amount_microusd: -5_000_000, payment_method: "card", metadata: {} },
] as never;
const cards: Entry[] = [
  { id: "rows", name: "Setting row", code: "DetailRow", source: "ui/aomi/detail-row.tsx", kind: "mirror", who: "In settings", when: "One setting or fact has a name and a value.",
    shape: ["Name and hint on the left, value or control on the right.", "Rows share one card with a hairline between them.", "On a phone the value drops below the name."],
    Demo: () => <Card className="divide-aomi-border-soft divide-y"><DetailRow label="Default network" hint="New chats start here"><span className={detailValueClass}>Base</span></DetailRow><DetailRow label="Review detail" hint="What a review shows before you sign"><span className={detailValueClass}>Essential</span></DetailRow><DetailRow label="Spending limit" hint="Per day, across all chats"><AomiButton size="sm">Change</AomiButton></DetailRow></Card> },
  { id: "list", name: "List card", code: "ListGroup", source: "ui/aomi/list-group.tsx", kind: "mirror", who: "In settings and the Library", when: "You have several things of one kind: wallets, connections, keys.",
    shape: ["One outline around the group, never a box per row.", "Mark, name, one muted line, then the state.", "Rows are at least 56 px, so they’re easy to press.", "At most one gray button per row. More go in the row menu."],
    Demo: () => <ListGroup><ListRow leading={<WalletIcon className="size-4" />} title="Main wallet" description="0x5157…0a01" descriptionMono trailing={<StatusPill tone="success">Active</StatusPill>} /><ListRow leading={<WalletIcon className="size-4" />} title="Savings" description="0x8c2f…71be" descriptionMono trailing={<StatusPill>Offline</StatusPill>} /><ListRow leading={<WalletIcon className="size-4" />} title="Old laptop" description="Last used in March" trailing={<AomiButton size="sm">Reconnect</AomiButton>} /></ListGroup> },
  { id: "action-row", name: "Action row", code: "ActionRow", source: "ui/aomi/action-row.tsx", kind: "mirror", who: "In sheets and account menus", when: "The whole row is the button.",
    shape: ["A caret means it opens another step.", "The one that removes something is red and last.", "Disabled rows stay and say why."],
    Demo: () => <Card><ActionRow icon={WalletIcon} label="Add a wallet" description="Connect one you already use" step onClick={nothing} /><ActionRow icon={CopyIcon} label="Export history" description="Nothing to export yet" disabled onClick={nothing} /><ActionRow icon={SignOutIcon} label="Disconnect" danger onClick={nothing} /></Card> },
  { id: "table", name: "Table", code: "PaymentsTable", source: "account/usage/credits/payments-table.tsx", kind: "extended", note: "Column names are one step stronger, with more room before Status. A screen reader can now read each cell with its column.", who: "In Billing. Other tables share its recipe", when: "Records have the same fields and people compare or look one up.",
    shape: ["A plain gray header, hairlines between rows, no stripes.", "Amounts line up on the right in even digits.", "Muted words for facts, full ink for the amount.", "On a phone each record becomes two lines."], Demo: () => <PaymentsTable entries={PAYMENTS} /> },
  { id: "header", name: "Section header", code: "SectionHeader", source: "ui/aomi/section-header.tsx", kind: "mirror", who: "Above a list or a card", when: "A page has more than one group.",
    shape: ["Name first, then how many.", "Longer help hides behind the question mark.", "One gray action at the far end."], Demo: () => <Stack><SectionHeader title="Connections" count={2} help="Sites and assistants that can use this account." action={<AomiButton size="sm">Add</AomiButton>} /><SectionHeader title="Wallets" detail="Two can sign" /></Stack> },
  { id: "figure", name: "Figure", code: "Fact", source: "ui/aomi/fact.tsx", kind: "mirror", who: "In sheets and summaries", when: "One number or fact needs its name beside it.",
    shape: ["The name is muted. The number is ink.", "Values line up on the right.", "No card around a single figure."], Demo: () => <div className="max-w-xs"><Fact label="Added balance">$12.00</Fact><Fact label="Spent in December">$4.60</Fact><Fact label="Next reset">January 1</Fact></div> },
  { id: "ring", name: "Allowance ring", code: "AllowanceRing", source: "ui/aomi/allowance-ring.tsx", kind: "mirror", who: "In Billing and the account menu", when: "Something is used up over a month.",
    shape: ["It shows what is left, not what is gone.", "It turns amber under 20%.", "The share is written inside it and the amount beside it."], Demo: () => <div className="flex flex-wrap gap-8">{([[0.54, "$5.40 left"], [0.12, "$1.20 left"], [0, "Used up"]] as const).map(([left, word]) => <span key={word} className="type-row flex items-center gap-3"><AllowanceRing left={left} size={44} />{word}</span>)}</div> },
  { id: "status", name: "Status pill", code: "StatusPill", source: "ui/aomi/status-pill.tsx", kind: "extended", motif: "pearl", who: "At the end of a row", note: "The pending mark becomes a held pearl. Production spins a ring.", when: "Something has a state that can change.",
    shape: ["One or two words. The word carries the meaning, not the color.", "Green is done, amber needs you, red failed, gray is neutral.", "It isn’t a button and never looks like one."],
    Demo: () => <Stack><Row label="States"><StatusPill>Idle</StatusPill><StatusPill tone="accent">Signing</StatusPill><StatusPill tone="success">Active</StatusPill><StatusPill tone="warning">Needs renewal</StatusPill><StatusPill tone="danger">Failed</StatusPill></Row><Row label="Live, with a dot"><StatusPill tone="success" dot>Active</StatusPill><StatusPill tone="warning" dot>Needs renewal</StatusPill><StatusPill tone="danger" dot>Failed</StatusPill></Row><Row label="Pending"><PendingMark label="Activating" /><span className="type-row">Activating</span></Row></Stack> },
  { id: "tag", name: "Tag", code: "Tag", source: "ui/aomi/status-pill.tsx", kind: "mirror", who: "Beside a name", note: "The word is one step stronger on its gray fill.", when: "A name needs one fixed fact: a plan, a wallet family.",
    shape: ["It never changes. If it can, it’s a status.", "One per name."], Demo: () => <Row><span className="type-row">Main wallet</span><Tag>EVM</Tag><span className="type-row ml-6">Your plan</span><Tag>Free</Tag></Row> },
  { id: "exact-amount", name: "Exact amount", code: "ExactAmount", source: "ui/exact-amount.tsx", kind: "mirror", who: "Wherever an amount is shortened", when: "The full number is too long for the row.",
    shape: ["Short on screen, exact on hover and to a screen reader.", "A minimum is rounded down and a spending limit up, so neither flatters."], Demo: () => <Row><span className="type-row tabular-nums"><ExactAmount shown="1,748" exact="1748.204417" sign="+" /> USDC</span><Label>Hover the number</Label></Row> },
  { id: "empty", name: "Empty", code: "EmptyState", source: "ui/aomi/empty-state.tsx", kind: "mirror", who: "In place of a list", when: "There is nothing here yet, or nothing matches.",
    shape: ["Say what will be here.", "Give one way to start, as a gray button.", "No illustration."], Demo: () => <Pair><Card><EmptyState icon={<WalletIcon />} title="No agent wallets yet" description="Aomi can sign from one, within limits you set." action={<AomiButton size="sm">Create one</AomiButton>} /></Card><Card><EmptyState compact title="No payments in November" description="Try another month." /></Card></Pair> },
  { id: "loading", name: "Loading", code: "LoadingPane", source: "ui/aomi/loading-pane.tsx", kind: "mirror", who: "In place of a panel or a line", when: "The answer isn’t here yet.",
    shape: ["Fill only the space the content will take.", "A line of text gets a pale bar. A whole panel gets one mark.", "With reduced motion it holds still."], Demo: () => <Pair><Named name="A panel"><Card><LoadingPane label="Loading wallets" /></Card></Named><Named name="A line"><Card><DetailRow label="Available"><LoadingLine /></DetailRow></Card></Named></Pair> },
];

/* ---------- windows ---------- */
const windows: Entry[] = [
  { id: "dialog", name: "Confirm", code: "ConfirmDialog", source: "ui/aomi/confirm-dialog.tsx", kind: "extended", who: "After you press something you can’t undo", note: "Atlas v2 returns focus to the button that opened it. Production drops it.", when: "The next step removes something or can’t be taken back.",
    shape: ["The title is the question. One line says what you lose.", "The button repeats the verb: Remove, not OK.", "Escape and Cancel both leave things as they were.", "Don’t confirm what can be undone."],
    Demo: () => { const [open, set] = useState(false); const [done, setDone] = useState(false); return <Stack><Row label="Press it"><AomiButton variant="danger" onClick={() => set(true)}>Remove connection</AomiButton><span role="status" className="type-meta text-aomi-muted">{done ? "Removed" : ""}</span><ConfirmDialog open={open} onOpenChange={set} tone="danger" title="Remove Desktop assistant?" description="It can no longer read this account or ask you to sign." confirmLabel="Remove" onConfirm={() => setDone(true)} /></Row><Named name="Open"><Window title="Remove Desktop assistant?" text="It can no longer read this account or ask you to sign." footer={<><AomiButton variant="ghost">Cancel</AomiButton><AomiButton variant="danger-fill">Remove</AomiButton></>} /></Named></Stack>; } },
  { id: "rename", name: "Rename", code: "RenameDialogBody", source: "ui/aomi/rename-dialog-body.tsx", kind: "mirror", who: "From a row’s menu", when: "You give a wallet, chat or key a better name.",
    shape: ["The old name is selected, so you can type over it.", "Save stays off until something changed.", "If saving fails, it stays open and says so."],
    Demo: () => { const { rename, dialog } = useRenameDialog(); const [name, set] = useState("Main wallet"); return <Stack><Row label="Press it"><span className="type-row">{name}</span><AomiButton size="sm" onClick={() => rename({ title: "Rename wallet", value: name, onSave: (next) => set(next) })}>Rename</AomiButton>{dialog}</Row>
      <Named name="After a save that failed"><Window title="Rename wallet" footer={<><AomiButton variant="ghost">Cancel</AomiButton><AomiButton variant="primary">Save</AomiButton></>}><div className="flex flex-col gap-1.5"><span className="type-meta font-medium">Name</span><div className="border-aomi-field-ring bg-aomi-bg rounded-control type-control flex h-10 items-center gap-2 border px-3"><span className="flex-1">Savings wallet</span><span className="type-meta text-aomi-muted tabular-nums">14/60</span></div><p className="type-meta text-aomi-danger m-0">Couldn’t save that. Try again.</p></div></Window></Named></Stack>; } },
  { id: "sheet", name: "Sheet", code: "AomiSheet", source: "ui/aomi/aomi-sheet.tsx", kind: "mirror", who: "After you start a short task", note: "A lighter shadow.", when: "A task has a few steps and shouldn’t lose your place.",
    shape: ["One task per sheet, one filled button.", "It holds the page until you finish or close it.", "Focus goes back to what opened it."],
    Demo: () => { const [open, set] = useState(false); const body = <div className="p-6"><h3 className="type-title m-0">Add a wallet</h3><p className="type-row text-aomi-muted my-3">Choose how you want to connect. Nothing is shared until you confirm in your wallet.</p><AomiButton variant="primary" onClick={() => set(false)}>Done</AomiButton></div>; return <Stack><Row label="Press it"><AomiButton onClick={() => set(true)}>Open sheet</AomiButton></Row>{open && <AomiSheet onClose={() => set(false)}>{body}</AomiSheet>}<Named name="Open"><div inert className="border-aomi-border bg-aomi-raised rounded-shell shadow-modal max-w-[422px] border">{body}</div></Named></Stack>; } },
  { id: "settings", name: "Settings window", code: "SettingsModal", source: "account/settings-modal.tsx", also: ["ui/aomi/modal-shell.tsx", "account/general-settings.tsx"], kind: "extended", who: "From the account menu", note: "Atlas v2 moves focus into the window and back. Production leaves it behind the backdrop. General gains Review detail.", when: "You change how Aomi works for you, not for one chat.",
    shape: ["Six pages on the left, one open on the right.", "Changes apply at once. There is no Save for the whole window.", "Dangerous things sit last on their page.", "On a phone it fills the screen."],
    Demo: () => { const [open, set] = useState(false); return <Stack><Row label="Press it"><AomiButton onClick={() => set(true)}><GearSixIcon /> Open settings</AomiButton></Row><Named name="Open"><Reduced width={1000} height={640}><SettingsModal onClose={nothing} /></Reduced></Named>{open && <div className="fixed inset-0 z-50"><SettingsModal onClose={() => set(false)} /></div>}</Stack>; } },
];

const signals: Entry[] = [
  { id: "motif", name: "Six signals", code: "Motif", source: "ui/aomi/motif.tsx", kind: "proposed", who: "Beside a word that says the same", when: "A state is worth recognizing at a glance: waiting, working, protected, sent.",
    shape: ["Each mark means one thing everywhere.", "It always sits next to the word. It never replaces it.", "What is still happening loops slowly. What has ended plays once, in under half a second, then rests.", "Marks are gray. Green, amber and red appear only when the state means it.", "With reduced motion every mark holds still and still reads.", "It is never decoration."],
    Demo: Signals },
];

export const GROUPS: Group[] = [
  { id: "icons", title: "Icons and marks", intro: "Icons name a place or an action, and mean the same thing everywhere. Marks name someone’s agent or package, and no two in a list look alike.", entries: icons },
  { id: "ask", title: "Ask you", intro: "Aomi stops and asks when it can’t continue without a choice. The question takes the place of the message box, and the answer stays in the chat. One component covers every shape below: it picks the control from the field.", entries: ask },
  { id: "sign", title: "Review and sign", intro: "The runtime draws these from the transaction itself. The model can’t write, skip or restyle them, so what you read is what you sign.", entries: signing },
  { id: "answers", title: "Answers", intro: "What Aomi can put inside a reply. It names the data and these components draw it, so a figure in a chart is always the figure the tool returned.", entries: answers },
  { id: "menus", title: "Menus", intro: "Everything that opens over the page. They share one panel: a single outline, inset rows, a check on the choice and gray only under the pointer.", entries: menus },
  { id: "controls", title: "Buttons and controls", intro: "The parts you press and type into. The more often you touch something, the less color it gets.", entries: controls },
  { id: "cards", title: "Rows and cards", intro: "One card recipe: a single outline, 16 px corners, a hairline between rows. The most important thing is the largest, and color is only for state.", entries: cards },
  { id: "around", title: "Around the chat", intro: "What sits beside the conversation: your chats, what you own and what Aomi can use.", entries: around },
  { id: "build", title: "Build", intro: "Where people make agents and packages. It runs on the same tokens and rows as Chat. These are Build’s own pages with sample data, not drawings of them.", entries: builder },
  { id: "windows", title: "Windows", intro: "What takes over the page for a moment. Each one gives focus back to whatever opened it.", entries: windows },
  { id: "signals", title: "Signals", intro: "The brand’s six forms, reduced to small marks for state.", entries: signals },
];
