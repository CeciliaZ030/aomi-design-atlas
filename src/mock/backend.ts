/**
 * The synthetic Aomi backend. It lives in the page, answers the production
 * client's own requests, and holds nothing real: no wallet, no chain, no
 * network. The page's CSP (`connect-src 'none'`) enforces that last part.
 */
import type { CommitView, Display, Event } from "@aomi-labs/client";

export const ORIGIN = "https://synthetic.invalid";
export const WALLET = "0x5157000000000000000000000000000000000a01";
export const USER_ID = "user_synthetic";

export type Outcome = "confirm" | "fail" | "expire" | "refuse" | "stall";
type Json = Record<string, unknown>;
type Draft = { type: string } & Json;

export type Session = {
  id: string;
  title: string | null;
  updatedAt: number;
  archived: boolean;
  /** Where it was started, for the mark in the sidebar. */
  origin?: string;
  events: Event[];
  commits: Map<string, CommitView>;
  /** What each transaction of a commit group does once it lands. */
  after: Map<string, () => void>;
  safety: { mode: string; revision: number };
  turn?: string;
  running: boolean;
  timers: Set<ReturnType<typeof setTimeout>>;
  streams: Set<(kind: string, data: unknown) => void>;
  answers: Map<string, (result: Json) => void>;
};

export type Script = (turn: Turn, message: string) => void | Promise<void>;

const now = () => Math.floor(Date.now() / 1000);
const id = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export class SyntheticBackend {
  sessions = new Map<string, Session>();
  outcome: Outcome = "confirm";
  /** 1 plays the script at reading speed; tests set it near 0. */
  pace = 1;
  /** Extra read-only routes (account, catalogs, settings). */
  routes: ((method: string, path: string, body: Json, query: URLSearchParams) => unknown)[] = [];
  requests: string[] = [];
  constructor(readonly script: Script) {}

  session(sessionId: string): Session {
    let found = this.sessions.get(sessionId);
    if (!found) {
      found = {
        id: sessionId, title: null, updatedAt: Date.now(), archived: false, events: [],
        commits: new Map(), after: new Map(), safety: { mode: "balanced", revision: 1 },
        running: false, timers: new Set(), streams: new Set(), answers: new Map(),
      };
      this.sessions.set(sessionId, found);
    }
    return found;
  }

  page(session: Session, cursor?: string | null, extra: Json = {}) {
    const after = Number.parseInt(cursor ?? "0", 10) || 0;
    return {
      session_id: session.id,
      cursor: String(session.events.at(-1)?.sequence ?? 0),
      events: session.events.filter((event) => event.sequence > after),
      has_more: false,
      commits: [...session.commits.values()],
      active_wallet: { evm: WALLET },
      ...extra,
    };
  }

  push(session: Session, draft: Draft, at = now()): Event {
    const sequence = (session.events.at(-1)?.sequence ?? 0) + 1;
    const event = {
      event_id: `${session.id}-${sequence}`, sequence, turn_id: session.turn ?? null, occurred_at: at, ...draft,
    } as unknown as Event;
    session.events.push(event);
    session.updatedAt = at * 1000;
    this.emit(session, "page", { ...this.page(session, String(sequence - 1)) });
    return event;
  }

  /** Revise an event in place (an answered question), as the ledger does. */
  revise(session: Session, event: Event) {
    const sequence = (session.events.at(-1)?.sequence ?? 0) + 1;
    const next = { ...event, sequence, event_id: `${session.id}-${sequence}` } as Event;
    session.events.push(next);
    this.emit(session, "page", this.page(session, String(sequence - 1)));
    return next;
  }

  setCommit(session: Session, view: CommitView) {
    session.commits.set(view.commit_id, view);
    this.emit(session, "page", { ...this.page(session, "999999999"), cursor: String(session.events.at(-1)?.sequence ?? 0) });
  }

  emit(session: Session, kind: string, data: unknown) {
    for (const send of session.streams) send(kind, data);
  }

  wait(session: Session, ms: number) {
    return new Promise<void>((resolve) => {
      const timer = setTimeout(() => { session.timers.delete(timer); resolve(); }, ms * this.pace);
      session.timers.add(timer);
    });
  }

  start(session: Session, message: string) {
    session.turn = id("turn");
    session.running = true;
    this.push(session, { type: "message", message_key: id("user"), sender: "user", content: message });
    this.push(session, { type: "turn_state_changed", state: "processing" });
    const turn = new Turn(this, session, session.turn);
    void Promise.resolve(this.script(turn, message)).then(() => turn.finish());
    return session.turn;
  }

  fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const request = input instanceof Request ? input : new Request(new URL(String(input), ORIGIN), init);
    const url = new URL(request.url);
    const method = request.method;
    const path = url.pathname;
    this.requests.push(`${method} ${path}`);
    const text = method === "GET" ? "" : await request.text().catch(() => "");
    const body = (text ? JSON.parse(text) : {}) as Json;
    const reply = (value: unknown, status = 200) => Response.json(value, { status, headers: { "cache-control": "no-store" } });
    const headerId = request.headers.get("x-session-id") ?? request.headers.get("x-thread-id");
    const parts = path.split("/").filter(Boolean).map(decodeURIComponent);

    if (path === "/v1/agent/sessions")
      return reply({
        sessions: [...this.sessions.values()].filter((s) => s.events.length && !s.archived)
          .sort((a, b) => b.updatedAt - a.updatedAt)
          .map(({ id, title, updatedAt, archived, origin = "portal" }) => ({ id, title, updatedAt, archived: archived || id.startsWith("registry-"), origin })), // the registry's own demos stay out of the chat list
        nextCursor: null,
      });
    if (path.startsWith("/v1/agent/sessions/")) {
      const session = this.sessions.get(parts[3]!);
      if (!session) return reply({ error: { code: "not_found", message: "Not found" } }, 404);
      if (method === "DELETE") { this.sessions.delete(session.id); return new Response(null, { status: 204 }); }
      if (method === "PATCH") Object.assign(session, body);
      return reply({ id: session.id, title: session.title, updatedAt: session.updatedAt, archived: session.archived, origin: "portal" });
    }
    if (path === "/v1/agent/chat" && method === "POST") {
      const session = this.session(String(body.sessionId ?? body.session_id ?? headerId ?? id("thread")));
      const cursor = String(session.events.at(-1)?.sequence ?? 0);
      const started = this.start(session, String(body.message ?? ""));
      return reply(this.page(session, (body.cursor as string) ?? cursor, { started_turn_id: started }));
    }
    if (parts[1] === "agent" && parts[2] === "chat" && parts[3]) {
      const session = this.session(parts[3]);
      if (parts[4] === "stream") return this.stream(session, url.searchParams.get("cursor"), request.signal);
      if (parts[4] === "interrupt") {
        for (const timer of session.timers) clearTimeout(timer);
        session.timers.clear();
        session.running = false;
        const stopped = session.turn;
        this.push(session, { type: "turn_state_changed", state: "interrupted" });
        return reply(this.page(session, null, { stopped_turn_id: stopped }));
      }
      if (parts[4] === "steer") {
        this.push(session, { type: "message", message_key: id("user"), sender: "user", content: String(body.message ?? "") });
        return reply(this.page(session));
      }
      if (parts[4] === "actions") {
        const action = [...session.events].reverse().find((e) => e.type === "action" && e.id === parts[5]);
        const result = body.result as Json;
        const next = { ...action, revision: Number((action as unknown as Json)?.revision ?? 1) + 1, state: result?.status === "rejected" ? "rejected" : "completed", result } as unknown as Event;
        const saved = this.revise(session, next);
        session.answers.get(parts[5]!)?.(result);
        session.answers.delete(parts[5]!);
        return reply({ action: saved });
      }
      return reply(this.page(session, url.searchParams.get("cursor")));
    }
    if (path.startsWith("/api/commits/") || path.startsWith("/v1/commits/")) return this.commit(parts, method, body, reply);
    if (path.startsWith("/v1/account/transaction-safety")) {
      const session = parts[4] ? this.session(parts[4]) : undefined;
      const policy = session?.safety ?? this.defaultSafety;
      if (method === "PUT") { policy.mode = String(body.mode); policy.revision += 1; }
      return reply({ ...policy, scope: session ? "thread" : "account_default", source: policy.revision > 1 ? "user" : "default" });
    }
    for (const route of this.routes) {
      const value = route(method, path, body, url.searchParams);
      if (value !== undefined) return reply(value);
    }
    return reply({ error: { code: "not_in_mock", message: "This part of Aomi is not in the synthetic backend." } }, 404);
  };
  defaultSafety = { mode: "balanced", revision: 1 };

  private stream(session: Session, cursor: string | null, signal: AbortSignal | null) {
    const encoder = new TextEncoder();
    let send: (kind: string, data: unknown) => void;
    const body = new ReadableStream<Uint8Array>({
      start: (controller) => {
        send = (kind, data) => {
          try { controller.enqueue(encoder.encode(`event: ${kind}\ndata: ${JSON.stringify(data)}\n\n`)); } catch { session.streams.delete(send); }
        };
        session.streams.add(send);
        send("page", this.page(session, cursor));
        signal?.addEventListener("abort", () => { session.streams.delete(send); try { controller.close(); } catch { /* closed */ } }, { once: true });
      },
      cancel: () => { session.streams.delete(send); },
    });
    return new Response(body, { headers: { "content-type": "text/event-stream" } });
  }

  private commit(parts: string[], method: string, body: Json, reply: (value: unknown, status?: number) => Response) {
    const commitId = parts[2]!;
    const session = [...this.sessions.values()].find((s) => s.commits.has(commitId));
    const view = session?.commits.get(commitId);
    if (!session || !view) return reply({ error: { code: "commit_not_found", message: "Commit not found" } }, 404);
    if (method === "GET") return reply(view);
    const step = parts[3];
    if (step === "wallet-attempts" && parts[5] === "report") {
      const outcome = (body.outcome ?? body) as Json;
      if (outcome.kind === "transaction") return reply(this.submitted(session, view, String(outcome.transaction_id)));
      return reply(this.reject(session, view, outcome));
    }
    if (step === "wallet-attempts") {
      const attempt = { attempt_id: id("attempt"), transport: "browser_send" as const, state: "awaiting_wallet" as const };
      const payload = view.action && "payload" in view.action ? view.action.payload : null;
      this.setCommit(session, { ...view, version: view.version + 1, action: null, wallet_attempt: { ...attempt, transaction_id: null, failure_code: null } });
      return reply({ ...attempt, commit_id: commitId, request: payload, may_invoke_wallet: true });
    }
    if (step === "manual" && body.kind === "rejected") return reply(this.reject(session, view, {}));
    if (step === "manual" && body.kind === "signed") {
      const next = { ...view, version: view.version + 1, state: "confirmed" as const, action: null, signature: String((body.payloads as string[])[0]) };
      this.setCommit(session, next as CommitView);
      session.after.get(commitId)?.();
      return reply(next);
    }
    return reply({ error: { code: "unsupported", message: "Not in the mock" } }, 400);
  }

  private members(session: Session, view: CommitView) {
    return (view.batch?.ordered_commit_ids ?? [view.commit_id]).map((member) => session.commits.get(member)!);
  }

  reject(session: Session, view: CommitView, outcome: Json) {
    for (const member of this.members(session, view)) {
      if (["confirmed", "failed", "submitted"].includes(member.state)) continue;
      this.setCommit(session, {
        ...member, version: member.version + 1, state: "rejected", action: null,
        failure_code: outcome.kind === "rejected" ? "wallet_rejected" : null,
        wallet_attempt: member.wallet_attempt && outcome.kind === "rejected"
          ? { ...member.wallet_attempt, state: "reported", phase: "transaction_request", provider_code: "4001", reason_category: "user_rejected" }
          : member.wallet_attempt,
      });
    }
    session.after.get("rejected")?.();
    return session.commits.get(view.commit_id)!;
  }

  private submitted(session: Session, view: CommitView, hash: string) {
    const next: CommitView = {
      ...view, version: view.version + 1, state: "submitted", action: null, transaction_id: hash,
      wallet_attempt: view.wallet_attempt && { ...view.wallet_attempt, state: "observing", transaction_id: hash },
    };
    this.setCommit(session, next);
    void this.wait(session, 2400).then(() => this.settle(session, next));
    return next;
  }

  private settle(session: Session, view: CommitView) {
    const last = view.batch ? view.batch.index === view.batch.ordered_commit_ids.length - 1 : true;
    if (this.outcome === "stall") return;
    const failed = this.outcome === "fail" && last;
    this.setCommit(session, { ...view, version: view.version + 1, state: failed ? "failed" : "confirmed", failure_code: failed ? "execution_reverted" : null });
    if (failed) return void session.after.get("failed")?.();
    const following = view.batch && session.commits.get(view.batch.ordered_commit_ids[view.batch.index + 1] ?? "");
    if (following) {
      const review = following.review!;
      const tx = (review.request as unknown as { transactions: Json[] }).transactions[following.batch!.index]!;
      this.setCommit(session, { ...following, version: following.version + 1, action: signAction(tx, following.batch!.index) });
    } else session.after.get(view.commit_id)?.();
  }
}

export const signAction = (tx: Json, nonce: number): CommitView["action"] => ({
  kind: "sign",
  payload: {
    kind: "evm_transaction", chain_id: Number(tx.chain_id), signer: WALLET, nonce: 41 + nonce,
    transaction: { to: String(tx.to), value: String(tx.value ?? "0"), data: String(tx.data), gas_limit: 210_000, max_fee_per_gas: "12000000", max_priority_fee_per_gas: "1000000" },
  },
});

/** One agent turn, written the way the ledger records it. */
export class Turn {
  private calls = 0;
  stopped = false;
  constructor(readonly backend: SyntheticBackend, readonly session: Session, readonly turnId: string) {}
  wait = (ms: number) => this.backend.wait(this.session, ms);
  title(title: string) {
    this.session.title = title;
    this.backend.push(this.session, { type: "title", title });
  }
  /** A tool call: running first, then its result under the same key. */
  async tool(name: string, display: Display, { result = {}, args = {}, ms = 520 }: { result?: Json; args?: Json; ms?: number } = {}) {
    const call = `${this.turnId}-call-${++this.calls}`;
    const base = { type: "message", message_key: call, sender: "agent", content: "", tool_name: name, tool_call_id: call, tool_arguments: args, display };
    this.backend.push(this.session, { ...base, tool_result: null, is_streaming: true });
    await this.wait(ms);
    this.backend.push(this.session, { ...base, tool_result: [name, JSON.stringify(result)] });
  }
  /** Streams a reply, then commits the final text. */
  async say(content: string, { stream = true } = {}) {
    const key = `${this.turnId}-text-${++this.calls}`;
    if (stream && !reduced() && this.backend.pace > 0.2) {
      const chunks = content.match(/[\s\S]{1,24}(?=\s|$)|[\s\S]{1,24}/g) ?? [content];
      let shown = "";
      for (const [revision, chunk] of chunks.entries()) {
        shown += chunk;
        this.backend.emit(this.session, "message", { turn_id: this.turnId, revision, message: { type: "message", event_id: `${key}-live`, sequence: 0, turn_id: this.turnId, occurred_at: now(), message_key: key, sender: "agent", content: shown, is_streaming: true } });
        await this.wait(34);
      }
    }
    this.backend.push(this.session, { type: "message", message_key: key, sender: "agent", content });
  }
  /** Asks the person; resolves with their answer. */
  ask(request: Json): Promise<Json> {
    const action = id("ask");
    this.backend.push(this.session, { type: "action", id: action, revision: 1, state: "pending", request: { type: "user_input", call_id: action, ...request }, result: null, created_at: now(), expires_at: null });
    this.backend.push(this.session, { type: "turn_state_changed", state: "awaiting_action" });
    return new Promise((resolve) => this.session.answers.set(action, (result) => {
      this.backend.push(this.session, { type: "turn_state_changed", state: "processing" });
      resolve(result);
    }));
  }
  finish(state = "complete") {
    if (this.session.turn !== this.turnId || !this.session.running) return;
    this.session.running = false;
    this.backend.push(this.session, { type: "turn_state_changed", state });
  }
}
