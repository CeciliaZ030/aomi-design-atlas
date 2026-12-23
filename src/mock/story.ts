/**
 * What the synthetic agent says and stages. Tool steps, commits and reviews
 * have the host's own shapes; every figure and address is invented.
 */
import type { CommitView, Display, DisplayChip } from "@aomi-labs/client";
import {
  allowance, amount, answer, balance, BASE, contract, count, ETHEREUM, moved, quiet, STAGED, status, step, token, wallet,
} from "@/test/trace-fixtures";
import { signAction, SyntheticBackend, WALLET, type Session, type Turn } from "./backend";

type Json = Record<string, unknown>;
export const USDC = "0xa0c1000000000000000000000000000000000001";
const AUSDC = "0xa0c1000000000000000000000000000000000002";
const WETH = "0xa0c1000000000000000000000000000000000003";
const AAVE = "0xa0c1000000000000000000000000000000000aa7";
const ROUTER = "0xa0c1000000000000000000000000000000000b0b";
const VAULT = "0xa0c1000000000000000000000000000000000bad";
const units = (value: number, decimals = 6) => BigInt(Math.round(value * 1e6)) * 10n ** BigInt(decimals - 6);
export const money = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 2 });
const me = wallet("rabby", "Main wallet", WALLET);

export type Tx = { to: string; data: string; label: string; kind: string; value?: string; protocol?: string; expires_at?: number };
export type Leg = { asset: string; symbol: string; name: string; value: number; decimals?: number; direction: "in" | "out"; standard?: string };
type Spend = { spender: string; name: string; value?: number; symbol: string; asset: string };
export type Finding = { severity: "info" | "warning" | "critical"; message: string };

let staged = 0;

/** The review a commit carries, with the safety projection a guard writes. */
export function review(txs: Tx[], legs: Leg[], { spends = [], findings = [], coverage = "supported", mode = "balanced", simulation = "passed", warnings = [], chainId = 8453 }: {
  spends?: Spend[]; findings?: Finding[]; coverage?: "supported" | "partial" | "generic"; mode?: string; simulation?: "passed" | "failed" | "unavailable"; warnings?: string[]; chainId?: number;
} = {}) {
  const critical = findings.some((finding) => finding.severity === "critical");
  const blocked = (critical && mode !== "yolo") || (mode === "strict" && coverage !== "supported") || simulation === "failed";
  const operations = txs.map((_, index) => `op-${index + 1}`);
  const digest = `sha256:${"0".repeat(60)}${String(staged).padStart(4, "0")}`;
  return {
    type: "execute_evm" as const,
    transactions: txs.map((tx) => ({ chain_id: chainId, from: WALLET, ...tx })),
    simulation: {
      status: simulation,
      balanceChanges: legs.map((leg) => ({
        account: WALLET, asset: leg.asset, amount: units(leg.value, leg.decimals ?? 6).toString(), direction: leg.direction,
        standard: leg.standard ?? "erc20", symbol: leg.symbol, name: leg.name, decimals: leg.decimals ?? 6, chainId,
        icon: `token:${leg.symbol.toLowerCase()}`,
      })),
      approvals: spends.map((spend) => ({
        account: WALLET, spender: spend.spender, asset: spend.asset, kind: "allowance" as const, standard: "erc20" as const,
        amount: spend.value === undefined ? (2n ** 256n - 1n).toString() : units(spend.value).toString(), approved: true, unlimited: spend.value === undefined,
        symbol: spend.symbol, name: spend.symbol, decimals: 6, chainId, icon: `token:${spend.symbol.toLowerCase()}`,
      })),
      fees: [], gas: simulation === "failed" ? null : { units: "341000" }, warnings, logs: [], networkFee: "0.0000041 ETH", networkFeeUsd: "$0.01",
      guards: [{ name: "Protocol guard", status: blocked ? "failed" as const : findings.length ? "warning" as const : "passed" as const, message: findings[0]?.message ?? null }],
    },
    transactionSafety: {
      assessment: {
        version: 1 as const, checks: [], assessmentDigest: digest, candidateDigest: digest, registryVersion: "synthetic", coverage, state: "complete" as const,
        supportedOperationCount: coverage === "supported" ? txs.length : 0, totalOperationCount: txs.length,
        findings: findings.map((finding, index) => ({ id: `finding-${index}`, code: "synthetic", operationIds: operations, ...finding })),
        limitations: coverage === "supported" ? [] : [{ code: "unsupported_protocol", operationIds: operations, message: "No protocol guard covers this vault." }],
      },
      decision: {
        assessmentDigest: digest, mode: mode as "balanced", policyRevision: 1, eligibility: blocked ? "blocked" as const : "eligible" as const,
        reasonCode: critical && blocked ? findings.find((finding) => finding.severity === "critical")!.message : blocked ? "Strict only allows actions a protocol guard covers." : "eligible",
        bypassedFindingIds: [], bypassedRequirements: [],
      },
      authority: { eligibility: "eligible" as const, reasonCode: "eligible" },
      simulationStatus: simulation,
    },
  };
}

/** Stages a batch the way Commit Service lists it: one review, ordered legs. */
export function stage(turn: Turn, request: ReturnType<typeof review>, display?: Partial<Display>): string[] {
  const { session, backend } = turn;
  const batch = `batch-${++staged}-${session.id}`;
  const ids = request.transactions.map((_, index) => `${batch}-leg-${index + 1}`);
  const stages = ids.map((_, index) => `evm:${staged * 10 + index}`);
  request.transactions.forEach((tx, index) => {
    const view: CommitView = {
      version: 1, commit_id: ids[index]!, thread_id: session.id, stage_id: stages[index]!, chain_family: "evm", chain_ref: String(tx.chain_id),
      signer: WALLET, broadcaster: "wallet", state: "needs_signature", supported_transports: ["sign_and_broadcast", "browser_send"],
      transaction_id: null, failure_code: null,
      batch: ids.length > 1 ? {
        batch_id: batch, index, ordered_stage_ids: stages, ordered_commit_ids: ids, predecessor_commit_id: index ? ids[index - 1]! : null, review_digest: batch,
        sources: [{ thread_id: session.id, chain_family: "evm", chain_ref: String(tx.chain_id), stage_id: stages[index]!, source_id: staged * 10 + index }],
      } : null,
      review: { version: 1, revision: 1, digest: batch, request: request as never, legs: [] },
      wallet_attempt: null, action: index ? null : signAction(tx as unknown as Json, 0),
      display: { icon: "glyph:stage", title: { running: tx.label, done: tx.label, source: "host" }, tier: 1, chips: [me, BASE], ...display } as Display,
    };
    session.commits.set(view.commit_id, view);
  });
  backend.setCommit(session, session.commits.get(ids[0]!)!);
  return ids;
}

const stageTx = (request: ReturnType<typeof review>, index: number) => ({
  ...request.transactions[index], pending_tx_id: (staged + 1) * 10 + index, current_lifecycle: "queued",
});

/** Runs when a commit group settles: the agent picks the chat back up. */
function continueWith(turn: Turn, key: string, text: string) {
  const { session, backend } = turn;
  session.after.set(key, () => {
    for (const other of ["rejected", "failed", key]) session.after.delete(other);
    void backend.wait(session, 500).then(() => {
      session.turn = `${turn.turnId}-after-${key}`;
      session.running = true;
      backend.push(session, { type: "turn_state_changed", state: "processing" });
      const next = Object.assign(Object.create(Object.getPrototypeOf(turn)), turn, { turnId: session.turn }) as Turn;
      void next.say(text).then(() => next.finish());
    });
  });
}

const chart = (language: string, rows: string[]) => ["```" + language, ...rows, "```"].join("\n");
const prompts = (...items: string[]) => items.map((item) => `{{prompt:${item}}}`).join("\n");

export async function portfolio(turn: Turn) {
  turn.title("Idle USDC on Base");
  await turn.tool("get_balances", balance(BASE, "4820.55", "USDC", "Main wallet"), { ms: 420 });
  await turn.tool("get_balances", balance(BASE, "1.284", "ETH", "Main wallet"), { ms: 360 });
  await turn.tool("get_balances", balance(BASE, "0.0214", "cbBTC", "Main wallet"), { ms: 320 });
  await turn.say([
    "You hold about **$11,410** on Base. Your USDC is idle: it isn’t earning anything.",
    chart("chart pie usd", ["asset:usdc | 4820.55", "asset:eth | 4494", "asset:cbbtc | 2095.45"]),
    prompts("Compare yields for my USDC|Where would 1,200 USDC earn the most on Base?", "Show the ETH price|Show me the ETH price trend"),
  ].join("\n\n"));
}

export async function yields(turn: Turn) {
  const rate = (name: string, value: string) => step("Checked", `${name} USDC rate`, {
    icon: "glyph:yield", tier: 2, chips: [BASE, { kind: "text", icon: `package:aomi/${name.toLowerCase()}`, label: name } as DisplayChip],
    ...answer({ kind: "text", icon: "glyph:yield", label: `${value}% APY` } as DisplayChip),
  });
  await turn.tool("get_lending_rate", rate("Aave", "4.82"), { ms: 380 });
  await turn.tool("get_lending_rate", rate("Morpho", "5.61"), { ms: 380 });
  await turn.tool("get_lending_rate", rate("Moonwell", "4.35"), { ms: 380 });
  await turn.say([
    "Morpho pays the most, but its rate moves faster. **Aave is the steadier choice** and a protocol guard covers it in full.",
    chart("chart bar apy principal_usd=1200", ["Morpho | 5.61", "Aave | 4.82", "Moonwell | 4.35"]),
    "Rates change every block. Nothing is staged yet.",
    prompts("Supply 1,200 USDC to Aave|Supply 1,200 USDC to Aave on Base", "Use the unlisted vault instead|Put 1,200 USDC in the unlisted 38% vault"),
  ].join("\n\n"));
}

export async function price(turn: Turn) {
  const end = Date.now(), hour = 3_600_000;
  const points = Array.from({ length: 721 }, (_, i) => ({ t: end - (720 - i) * hour, c: 3300 + 190 * Math.sin(i / 74) + 60 * Math.sin(i / 13) + i * 0.24 }));
  await turn.tool("get_price_history", step("Checked", "ETH price history", {
    icon: "glyph:chart", tier: 2, chips: [ETHEREUM], references: { "out:h1/price": { unit: "series", entity: "asset:eth", points } },
  }));
  await turn.say(["ETH over the last 30 days. Drag along the line, or use the arrow keys, to read any hour.", chart("chart line", ["out:h1/price"])].join("\n\n"));
}

export async function supply(turn: Turn, message: string) {
  let value = Number(/([\d,]+(?:\.\d+)?)\s*usdc/i.exec(message)?.[1]?.replace(/,/g, "") ?? 0);
  if (!turn.session.title) turn.title("Supply USDC to Aave");
  await turn.tool("get_lending_position", step("Checked", "Aave USDC market", { icon: "glyph:contract-read", tier: 2, chips: [BASE, token(BASE, "USDC", USDC)] }), { ms: 420 });
  const result = await turn.ask({
    kind: "form", title: "Before I prepare this",
    fields: [
      ...(value ? [] : [{ name: "amount", label: "How much USDC should I supply?", field_type: "amount", required: true, quantity: { token: "USDC", decimals: 6, min: "1", max: "4820.55" } }]),
      { name: "limit", label: "What may Aave spend?", field_type: "radio", required: true, default_value: "exact", options: [
        { id: "exact", label: "Only this amount", description: "Aave can’t take more later", badge: "Safer" },
        { id: "unlimited", label: "Unlimited USDC", description: "No approval next time, but a standing permission" },
      ] },
    ],
  });
  if (result.status === "rejected") return void (await turn.say("Okay, nothing was prepared."));
  const given = (result.value ?? {}) as Json;
  const read = (key: string) => { const raw = given[key] as Json | string | undefined; return String(typeof raw === "object" ? raw?.selection ?? raw?.reply ?? "" : raw ?? ""); };
  value = Number(read("amount").replace(/[^\d.]/g, "")) || value || 100;
  const unlimited = /unlimited/i.test(read("limit"));
  const shown = String(value);
  const request = review([
    { to: USDC, data: "0x095ea7b3", label: "Approve USDC for Aave", kind: "approval", protocol: "aave" },
    { to: AAVE, data: "0x617ba037", label: `Supply ${money(value)} USDC to Aave`, kind: "supply", protocol: "aave" },
  ], [
    { asset: USDC, symbol: "USDC", name: "USD Coin", value, direction: "out" },
    { asset: AUSDC, symbol: "aBasUSDC", name: "Aave Base USDC", value, direction: "in" },
  ], { spends: [{ spender: AAVE, name: "Aave", asset: USDC, symbol: "USDC", ...(unlimited ? {} : { value }) }], mode: turn.session.safety.mode });
  await turn.tool("evm_stage_tx", step("Prepared", "USDC approval", {
    title: "Approve USDC for Aave", tier: 1, icon: "glyph:approve",
    chips: [BASE, allowance(BASE, "USDC", unlimited ? "all" : shown), contract(BASE, "aomi/aave", "Aave", AAVE)], absorb: { kind: "approve", into: ["aave-pool"] },
  }), { result: stageTx(request, 0) });
  await turn.tool("evm_stage_tx", step("Prepared", "Aave supply", {
    tier: 1, icon: "glyph:prepare", chips: [BASE, amount(BASE, shown, "USDC"), STAGED], ...moved(amount(BASE, shown, "USDC")), refs: ["call:2", "aave-pool"],
  }), { result: stageTx(request, 1) });
  await turn.tool("evm_simulate", step("Simulated", "2 transactions", { tier: 1, icon: "glyph:simulate", chips: [BASE, count(2, "transactions"), status("passed", "Simulated")] }), { ms: 700 });
  const ids = stage(turn, request, { details: [{ label: "Spender", chip: contract(BASE, "aomi/aave", "Aave", AAVE) }] });
  continueWith(turn, ids[1]!, `Done. **${money(value)} USDC is now supplied to Aave on Base.** At today’s rate that is about $${money(value * 0.0482)} a year. You can withdraw at any time.`);
  continueWith(turn, "rejected", "You rejected the request, so nothing was sent. Your USDC is where it was.");
  continueWith(turn, "failed", "The approval went through, but the supply failed on chain. **Your USDC did not move.** You paid network fees only. Want me to prepare it again?");
  await turn.tool("evm_commit_txs", step("Asked you to sign", "2 transactions", { tier: 0, icon: "glyph:sign", chips: [me, BASE, status("awaiting_signature", "Awaiting signature")] }), { ms: 260 });
  await turn.say(`Two transactions are ready to review: an approval ${unlimited ? "**with no limit**" : `for exactly ${money(value)} USDC`}, then the supply. Nothing moves until you sign.`);
}

export async function swap(turn: Turn, message: string) {
  const value = Number(/([\d.]+)\s*eth/i.exec(message)?.[1] ?? 0.5);
  const out = Math.round(value * 3496.4 * 100) / 100;
  if (!turn.session.title) turn.title(`Swap ${value} ETH to USDC`);
  const a = Math.round(value * 0.65 * 1000) / 1000;
  await turn.tool("get_swap_quote", step("Quoted", "swap", {
    title: "Quoted ETH → USDC swap", tier: 2, icon: "glyph:quote", chips: [BASE, amount(BASE, String(value), "ETH"), amount(BASE, String(out), "USDC")],
    references: {
      "out:q1/in": { chip: token(BASE, "ETH", "native"), entity: "asset:eth", amount: String(value), chain: "chain:eip155:8453" },
      "out:q1/out": { chip: token(BASE, "USDC", USDC), entity: "asset:usdc", amount: String(out), chain: "chain:eip155:8453" },
      "out:q1/route": { edges: [
        { from: "out:q1/in", to: "out:q1/out", venue: "package:aomi/uniswap", share: "65%" },
        { from: "out:q1/in", to: "out:q1/out", venue: "package:aomi/aerodrome", share: "35%" },
      ], minimum: `${(out * 0.995).toFixed(2)} USDC` },
    },
  }), { ms: 800 });
  const expires = Math.floor(Date.now() / 1000) + (turn.backend.outcome === "expire" ? 12 : 90);
  const request = review([{ to: ROUTER, data: "0x3593564c", value: units(value, 18).toString(), label: `Swap ${value} ETH for USDC`, kind: "swap", protocol: "uniswap", expires_at: expires }], [
    { asset: "native", symbol: "ETH", name: "Ether", value, decimals: 18, direction: "out", standard: "native" },
    { asset: USDC, symbol: "USDC", name: "USD Coin", value: out, direction: "in" },
  ], { mode: turn.session.safety.mode });
  await turn.tool("evm_stage_tx", step("Prepared", "ETH → USDC swap", { tier: 1, icon: "glyph:prepare", chips: [BASE, amount(BASE, String(value), "ETH"), STAGED], ...moved(amount(BASE, String(value), "ETH")), refs: ["call:1"] }), { result: stageTx(request, 0) });
  await turn.tool("evm_simulate", step("Simulated", "1 transaction", { tier: 1, icon: "glyph:simulate", chips: [BASE, count(1, "transaction"), status("passed", "Simulated")] }), { ms: 600 });
  const [commit] = stage(turn, request);
  continueWith(turn, commit!, `Swapped. You sold **${value} ETH** and received **${money(out)} USDC** on Base.`);
  continueWith(turn, "rejected", "You rejected the swap, so nothing was sent.");
  continueWith(turn, "failed", "The swap failed on chain: the price moved past your limit. **Your ETH did not move.** Ask me for a fresh quote.");
  continueWith(turn, "expired", "That quote expired before it was signed, so nothing was sent. Ask me for a fresh one.");
  void turn.backend.wait(turn.session, (expires - Date.now() / 1000) * 1000 / Math.max(turn.backend.pace, 0.01)).then(() => {
    const view = turn.session.commits.get(commit!);
    if (view?.state !== "needs_signature" || view.wallet_attempt) return;
    turn.backend.setCommit(turn.session, { ...view, version: view.version + 1, state: "expired", action: null });
    turn.session.after.get("expired")?.();
  });
  await turn.say([
    `The best price splits across two venues. You get about **${money(out)} USDC**, and at least ${money(out * 0.995)}.`,
    ["```mermaid", "flowchart LR", 'A["{{out:q1/in}}"] -->|{{package:aomi/uniswap}} · 65%| B["{{out:q1/out}}"]', "A -->|{{package:aomi/aerodrome}} · 35%| B", "```"].join("\n"),
    `Uniswap takes ${a} ETH and Aerodrome the rest. The quote holds for ${turn.backend.outcome === "expire" ? "12" : "90"} seconds.`,
  ].join("\n\n"));
}

export async function risky(turn: Turn) {
  if (!turn.session.title) turn.title("Unlisted vault");
  await turn.tool("read_contract", step("Checked", "unlisted vault", { icon: "glyph:contract-read", tier: 2, chips: [BASE, { kind: "address", chain: BASE.chain, address: VAULT, label: "0xa0c1…0bad", icon: "glyph:address" }] }), { ms: 700 });
  const yolo = turn.session.safety.mode === "yolo";
  const request = review([{ to: VAULT, data: "0xb6b55f25", label: "Deposit 1,200 USDC in unlisted vault", kind: "deposit" }], [{ asset: USDC, symbol: "USDC", name: "USD Coin", value: 1200, direction: "out" }], {
    spends: [{ spender: VAULT, name: "Unlisted vault", asset: USDC, symbol: "USDC" }], coverage: "generic", mode: turn.session.safety.mode,
    findings: [{ severity: "critical", message: "The vault owner can withdraw every deposit." }],
    warnings: ["You receive no token in return, so the deposit can’t be proven."],
  });
  await turn.tool("evm_stage_tx", step("Prepared", "vault deposit", { tier: 1, icon: "glyph:prepare", chips: [BASE, amount(BASE, "1200", "USDC"), STAGED], ...moved(amount(BASE, "1200", "USDC")), refs: ["call:1"] }), { result: stageTx(request, 0) });
  const [commit] = stage(turn, request);
  continueWith(turn, commit!, "The deposit is confirmed. A guard flagged this vault and it ran because this chat is on Yolo.");
  continueWith(turn, "rejected", "Rejected. Nothing was sent, and the vault has no permission to spend your USDC.");
  continueWith(turn, "failed", "The deposit failed on chain. Your USDC did not move.");
  await turn.say(yolo
    ? "**A guard flags this vault as critical:** its owner can withdraw every deposit. This chat is on Yolo, so you can still send it. I would not."
    : "**I would not do this, and this chat’s guard policy blocks it.** The vault owner can withdraw every deposit, and it asks for unlimited USDC. Aave pays less, but you can leave whenever you like.");
}

export async function order(turn: Turn) {
  if (!turn.session.title) turn.title("Limit order for ETH");
  const { session, backend } = turn;
  await turn.tool("prepare_order", step("Prepared", "limit order", { tier: 1, icon: "glyph:order", chips: [BASE, amount(BASE, "1000", "USDC"), STAGED], ...moved(amount(BASE, "1000", "USDC")), refs: ["call:1"] }));
  const commit = `order-${++staged}-${session.id}`;
  const typed = { domain: { name: "Synthetic Orders", chainId: 8453 }, primaryType: "Order", types: { Order: [{ name: "sellAmount", type: "uint256" }] }, message: { sellAmount: "1000000000" } };
  session.commits.set(commit, {
    version: 1, commit_id: commit, thread_id: session.id, stage_id: `evm:${staged * 10}`, chain_family: "evm", chain_ref: "8453", signer: WALLET, broadcaster: "venue",
    state: "needs_signature", supported_transports: ["sign_and_broadcast"], transaction_id: null, failure_code: null, batch: null, wallet_attempt: null,
    review: { version: 1, revision: 1, digest: commit, legs: [], request: {
      type: "sign", requestId: commit, chainFamily: "evm", executionKind: "evm_message", signer: WALLET, chainId: 8453, description: "Limit order: buy ETH at $3,200",
      payloads: [{ kind: "evm_typed_data", typed_data: typed }],
      messageReview: { kind: "cow_order", expires_at: Math.floor(Date.now() / 1000) + 86_400, rows: [{ kind: "sell", token: USDC, amount: "1000000000" }, { kind: "receive", token: WETH, amount: "312500000000000000", minimum: true }], tokens: { [USDC]: { symbol: "USDC", decimals: 6 }, [WETH]: { symbol: "WETH", decimals: 18 } } },
    } as never },
    action: { kind: "sign", payload: { kind: "evm_message", chain_id: 8453, signer: WALLET, digest: `0x${"51".repeat(32)}`, message: { format: "typed_data", typed_data: typed } } },
  } as CommitView);
  backend.setCommit(session, session.commits.get(commit)!);
  continueWith(turn, commit, "Your order is signed and open. It fills only at $3,200 or better, and expires in a day.");
  continueWith(turn, "rejected", "You didn’t sign, so there is no order.");
  await turn.say("This one is a signature, not a transaction: no network fee, and nothing moves unless ETH reaches **$3,200**.");
}

export const HELP = [
  "This is a mock, so I only know a few conversations. Try one:",
  prompts("Check my portfolio|Show my wallet balances and positions", "Swap 0.5 ETH to USDC|Swap 0.5 ETH to USDC at the best rate", "Supply USDC to Aave|Supply 1,200 USDC to Aave on Base"),
].join("\n\n");

export async function script(turn: Turn, message: string) {
  const text = message.toLowerCase();
  if (/unlisted|38%|risky/.test(text)) return risky(turn);
  if (/limit order|order/.test(text)) return order(turn);
  if (/swap|buy|sell/.test(text)) return swap(turn, message);
  if (/price|trend/.test(text)) return price(turn);
  if (/earn|yield|apy|rate/.test(text)) return yields(turn);
  if (/supply|deposit|aave/.test(text)) return supply(turn, message);
  if (/portfolio|balance|hold/.test(text)) return portfolio(turn);
  if (!turn.session.title) turn.title(message.slice(0, 40));
  await turn.say(HELP);
}

/** Builds the saved chats once, at full speed, then hands over to real time. */
export async function seed(backend: SyntheticBackend): Promise<Session> {
  const pace = backend.pace;
  backend.pace = 0;
  const play = async (session: Session, message: string, answers: Json = {}) => {
    backend.start(session, message);
    for (let tries = 0; session.running && tries < 400; tries++) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      for (const [action, resolve] of [...session.answers]) {
        const event = [...session.events].reverse().find((e) => e.type === "action" && e.id === action)!;
        const result = { status: "user_input", value: answers };
        backend.revise(session, { ...event, revision: 2, state: "completed", result } as never);
        session.answers.delete(action);
        resolve(result);
      }
    }
  };
  const main = backend.session("saved-idle-usdc");
  await play(main, "What am I holding on Base?");
  await play(main, "Where would 1,200 USDC earn the most?");
  await play(main, "Supply 1,200 USDC to Aave on Base", { amount: "1200", limit: "exact" });
  const vault = backend.session("saved-vault");
  await play(vault, "Put 1,200 USDC in the unlisted 38% vault");
  const eth = backend.session("saved-eth-price");
  eth.title = "ETH price";
  await play(eth, "Show me the ETH price trend");
  eth.updatedAt = Date.now() - 86_400_000; eth.origin = "mcp";
  vault.updatedAt = Date.now() - 7_200_000;
  main.updatedAt = Date.now();
  backend.pace = pace;
  return main;
}
