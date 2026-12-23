/** Read-only account, catalog and settings answers for the synthetic user. */
import { USER_ID, WALLET } from "./backend";
import { mark } from "./marks";
import { holdings } from "@/test/holdings";
import { packageRow } from "@/test/package-fixtures";
import type { AomiPackage } from "@aomi-labs/client";
import build from "./build.json";
type Json = Record<string, unknown>;
const at = Math.floor(Date.now() / 1000);
const credits = {
  available_microusd: 17_400_000, balance_microusd: 12_000_000, debt_microusd: 0, reserved_microusd: 0, period_utc_month: new Date().toISOString().slice(0, 7),
  included: { limit_microusd: 10_000_000, remaining_microusd: 5_400_000, used_microusd: 4_600_000 },
};
const wallets = [{ id: "w_synthetic", kind: "browser", family: "evm", address: WALLET, label: "Main wallet", custom_label: "Main wallet", browser_app: "Rabby", provider: null, created_at: at - 9e6, agent_wallet_id: null, maker_agent: null }];
const profile = {
  user: { user_id: USER_ID, username: "synthetic", agents: [], agent_ids: [], tier: "free", verified_email: "user@synthetic.invalid", status: "active", last_seen_at: at, created_at: at - 9e6, updated_at: at },
  auth_providers: [], user_accounts: [], signing_policies: [], delegated_accounts: [], operating_accounts: [], onchain_policy_bindings: [],
};
/** The synthetic registry behind "$" and every token label. */
const native = (chains: number[]) => chains.map((id) => ({ chain: `eip155:${id}`, address: "native", decimals: 18 }));
const on = (address: string, decimals = 6) => [{ chain: "eip155:8453", address, decimals }];
const TOKENS = [
  { symbol: "ETH", name: "Ether", deployments: native([8453, 1, 42161]) },
  { symbol: "USDC", name: "USD Coin", deployments: on("0xa0c1000000000000000000000000000000000001") },
  { symbol: "aBasUSDC", name: "Aave Base USDC", deployments: on("0xa0c1000000000000000000000000000000000002") },
  { symbol: "WETH", name: "Wrapped Ether", deployments: on("0xa0c1000000000000000000000000000000000003", 18) },
  { symbol: "cbBTC", name: "Coinbase Wrapped BTC", deployments: on("0xa0c1000000000000000000000000000000000004", 8) },
].map((row) => ({ ...row, icon: `/icons/tokens/${row.symbol.toLowerCase()}.svg` }));
function tokens(query: URLSearchParams) {
  const q = (query.get("q") ?? "").toLowerCase(), chain = query.get("chain");
  return TOKENS.map((row) => ({ ...row, icon: mark(row.symbol) ?? row.icon, deployments: row.deployments.filter((d) => !chain || d.chain === chain) }))
    .filter((row) => row.deployments.length && (row.symbol.toLowerCase().includes(q) || row.name.toLowerCase().includes(q) || row.deployments.some((d) => d.address === q)));
}
const charge = (model: string, turns: number, each: number) => Array.from({ length: turns }, () => ({
  agent_id: null, provider: model.startsWith("gpt") ? "openai" : "anthropic", model, input_tokens: 8200, output_tokens: 640, funding: { kind: "platform" }, gross: each, included: each, credits: 0,
}));
const charges = [...charge("claude-opus-4-6", 21, 160_000), ...charge("claude-sonnet-4-6", 31, 40_000)];
const connections = [
  { key: "portal", kind: "portal", name: "Aomi", detail: null, telegram: null, agent: null, ask_only: true, wallets: [], last_used_at: at, connected_at: at - 9e6, removable: false },
  { key: "oauth:synthetic", kind: "ai", name: "Desktop assistant", detail: "Aomi MCP", telegram: null, agent: null, ask_only: false, wallets: [], last_used_at: at - 7200, connected_at: at - 6e5, removable: true },
];
/** Sample packages. A real protocol keeps its own icon. The made-up ones have none, so they show the mark drawn from their id. */
const pack = (package_id: number, name: string, description: string, extra: Partial<AomiPackage> = {}) => packageRow({ package_id, id: `aomi/${name.toLowerCase()}`, display_name: name, description, chains: ["ethereum", "base"], prepares: ["evm"], tags: [], skills: [{ id: name.toLowerCase(), description }], ...extra });
export const PACKAGES: AomiPackage[] = [
  pack(1, "Aave", "Lend, borrow and repay on Aave.", { agent_listed: true, reason: "agent_listed" }),
  pack(2, "Uniswap", "Quote and swap tokens on Uniswap."),
  pack(3, "Morpho", "Deposit into lending vaults."),
  pack(4, "Bridge", "Move tokens between networks."),
  pack(5, "Calendar", "Vote dates, unlocks and other deadlines.", { prepares: [], chains: [], enabled: false, reason: "off_by_default" }),
  pack(6, "Vault notes", "Explains a vault’s risk before you deposit.", { id: "sample/vault-notes", verified: false, enabled: false, reason: "off_by_default", prepares: [] }),
  pack(7, "Odds", "Prices and positions in prediction markets.", { id: "sample/odds", chains: ["polygon"], prepares: [], slots: [{ name: "ODDS_KEY", owner: "person", description: "Your own key", required: true, status: "missing" }] }),
].map((row) => (mark(row.id) ? { ...row, icon_url: `/api/packages/${encodeURIComponent(row.id)}/icon` } : row));
/** Production's own test holdings, answered for the synthetic wallet. */
const HOLDINGS = { wallets: [{ ...holdings.wallets[0]!, wallet: WALLET, updated_at: at }] };
export const MODELS = ["claude-opus-4-6", "claude-sonnet-4-6", "gpt-5.4"];
export function routes(method: string, path: string, _body: Json, query: URLSearchParams): unknown {
  if (path === "/api/public/catalog/models" || path === "/api/thread/models") return MODELS;
  if (path === "/api/public/catalog/packages") return { packages: PACKAGES };
  if (path === "/api/public/catalog/agents") return { agents: [] };
  if (path === "/api/thread/catalog") return [];
  if (path === "/api/thread/model") return { success: true, rig: "auto", baml: "synthetic", created: false };
  if (path === "/api/account") return profile;
  if (path === "/v1/account" && method === "GET") return { user: { id: USER_ID, displayName: "Synthetic user", email: "user@synthetic.invalid" }, linkedAccounts: [], wallets: [], session: { carrier: "better_auth", betterAuthUserId: USER_ID, fresh: true } };
  if (path === "/v1/account/credits") return credits;
  if (path === "/v1/account/credits/ledger") return { entries: [], nextCursor: null };
  if (path === "/v1/account/statement") return { entries: Number(query.get("from")) <= at && at < Number(query.get("to")) ? charges : [], next_cursor: null };
  if (path === "/v1/account/connections") return { connections };
  if (path === "/v1/account/agent-wallets") return { pause_all: false, wallets: [] };
  if (path === "/api/account/packages") return { agent: { id: "aomi/main", display_name: "Aomi" }, packages: PACKAGES };
  const choice = /^\/api\/account\/packages\/(\d+)\/choice$/.exec(path), chosen = choice && PACKAGES.find((row) => row.package_id === Number(choice[1]));
  if (chosen) return Object.assign(chosen, { enabled: _body.enabled ?? true, choice: _body.enabled ?? null, reason: _body.enabled ? "chosen_on" : "chosen_off" });
  if (path === "/v1/portfolio") return query.get("revision") ? { unchanged: true, revision: query.get("revision") } : HOLDINGS;
  if (path === "/v1/portfolio/tokens") return { rows: [], total: 0 };
  if (path.startsWith("/api/build/")) return (build as Json)[path];
  if (path === "/api/tokens/search") return { results: tokens(query) };
  if (path === "/v1/account/wallets") return { wallets };
  if (path === "/api/account/scheduled-intents") return { scheduled_threads: [] };
  if (path === "/api/account/workflows") return { workflows: [], runs: [] };
  return undefined;
}
