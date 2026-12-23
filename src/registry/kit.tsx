/** How the registry stages a demo: a chat turn, a live question, an open menu, or a plain row. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Display } from "@aomi-labs/client";
import { buildTraceItems } from "@aomi-labs/client/trace";
import { AomiFrame } from "@/frame/aomi-frame";
import { scenarioParts } from "@/test/trace-fixtures";
import { WorkingTrace } from "@/thread/working-trace";
import { ArrowsClockwiseIcon } from "@/icons/ui-icons";
import { AomiButton } from "@/ui/aomi/button";
import { Turn as AgentTurn } from "../mock/backend";
import { backend, Frame } from "../mock/product";

export const Label = ({ children }: { children: ReactNode }) => <span className="type-meta text-aomi-muted">{children}</span>;
export const Row = ({ children, label }: { children: ReactNode; label?: string }) => (
  <div className="flex flex-col gap-2">{label && <Label>{label}</Label>}<div className="flex flex-wrap items-center gap-2.5">{children}</div></div>
);
export const Stack = ({ children }: { children: ReactNode }) => <div className="flex min-w-0 flex-col gap-6">{children}</div>;
export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={`border-aomi-border bg-aomi-raised rounded-card overflow-hidden border ${className}`}>{children}</div>;
export const Pair = ({ children }: { children: ReactNode }) => <div className="grid items-start gap-5 sm:grid-cols-2">{children}</div>;
export const Named = ({ name, children }: { name: string; children: ReactNode }) => <figure className="m-0 flex min-w-0 flex-col gap-2"><figcaption><Label>{name}</Label></figcaption>{children}</figure>;

export const Replay = ({ onClick }: { onClick: () => void }) => <AomiButton size="sm" className="r-replay" onClick={onClick}><ArrowsClockwiseIcon /> Replay</AomiButton>;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** One turn of the chat: what was asked, what Aomi did, then the component. Replay runs it again. */
export function Turn({ ask, steps, before, after, controls, panel, children }: {
  ask: string; steps: Display[]; before?: ReactNode; after?: ReactNode; controls?: ReactNode; panel?: boolean; children: ReactNode;
}) {
  const [run, setRun] = useState(0);
  const [working, setWorking] = useState(false);
  const items = useMemo(() => buildTraceItems(scenarioParts({ name: ask, parts: [{ steps }] }), []), [ask, steps]);
  useEffect(() => {
    if (!run) return;
    setWorking(true);
    const timer = setTimeout(() => setWorking(false), still() ? 0 : 1400);
    return () => clearTimeout(timer);
  }, [run]);
  return (
    <div className="r-turn">
      <p className="r-ask bg-aomi-surface-2 text-aomi-fg rounded-shell type-body">{ask}</p>
      <WorkingTrace key={`${run}-${working}`} viewKey={`${ask}-${run}-${working}`} running={working} items={items} startedAtMs={Date.now() - (working ? 0 : 3000)} />
      {!working && (
        <div key={run} className="r-answer">
          {before && <p className="type-body m-0">{before}</p>}
          {panel && <Label>In the Activity panel, beside the chat</Label>}
          <div className="min-w-0">{children}</div>
          {after && <p className="type-body m-0">{after}</p>}
        </div>
      )}
      <div className="r-controls">{controls}<Replay onClick={() => setRun(run + 1)} /></div>
    </div>
  );
}

/** A live question in production's own composer. Answer it, then press Replay to be asked again. */
export function Ask({ id, message, steps, request, reply, height = 440 }: { id: string; message: string; steps: Display[]; request: Record<string, unknown>; reply: string; height?: number }) {
  const [run, setRun] = useState(0);
  const thread = `registry-${id}-${run}`;
  useMemo(() => {
    const session = backend.session(thread);
    if (session.events.length) return;
    session.turn = `turn-${thread}`; session.running = true;
    backend.push(session, { type: "message", message_key: `user-${thread}`, sender: "user", content: message });
    backend.push(session, { type: "turn_state_changed", state: "processing" });
    const turn = new AgentTurn(backend, session, session.turn);
    void (async () => {
      for (const [index, step] of steps.entries()) await turn.tool(`step_${index}`, step, { ms: run ? 520 : 0 });
      const result = await turn.ask(request);
      await turn.say(result.status === "rejected" ? "Okay, I left it there. Nothing was prepared." : reply);
      turn.finish();
    })();
  }, [thread]);
  // A chat opens at its newest line. Here the whole short turn should show, so start at the top.
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const top = () => { for (const el of frame.current?.querySelectorAll<HTMLElement>("*") ?? []) if (el.scrollTop > 0) el.scrollTop = 0; };
    const timers = [300, 700, 1200, 1800, 2600].map((ms) => setTimeout(top, ms));
    return () => timers.forEach(clearTimeout);
  }, [thread]);
  return (
    <div className="r-turn">
      <div ref={frame} className="r-frame border-aomi-border rounded-card" style={{ height }}><Frame key={thread} thread={thread}><AomiFrame.Composer /></Frame></div>
      <div className="r-controls"><Replay onClick={() => setRun(run + 1)} /></div>
    </div>
  );
}

/** A menu panel held open. `hover` fills one row as a pointer would; `type` searches as a person would. */
export function OpenMenu({ children, hover, type, className = "" }: { children: ReactNode; hover?: number; type?: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const input = ref.current?.querySelector("input");
    if (type && input) {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, type);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    if (hover !== undefined) ref.current?.querySelectorAll<HTMLElement>(".aomi-menu-row")[hover]?.style.setProperty("background-color", "var(--aomi-hover)");
  }, [hover, type]);
  return <div ref={ref} className={`aomi-menu-panel min-w-0 overflow-hidden ${className}`}>{children}</div>;
}

/** A small dialog held open in the page, in the frame production gives it. For looking at, not pressing. */
export const Window = ({ title, text, children, footer }: { title: string; text?: string; children?: ReactNode; footer: ReactNode }) => (
  <div inert className="border-aomi-border bg-aomi-raised rounded-shell shadow-modal max-w-[420px] border p-5">
    <p className="type-title m-0">{title}</p>
    {text && <p className="type-control text-aomi-muted m-0 mt-1.5">{text}</p>}
    {children && <div className="mt-4">{children}</div>}
    <div className="mt-5 flex justify-end gap-2">{footer}</div>
  </div>
);

/** A whole window drawn smaller, so it can be seen without opening it. */
export function Reduced({ width, height, still = false, children }: { width: number; height: number; /** An open window: keep its picture and drop its listeners, or it takes Escape and "/" from the page. */ still?: boolean; children: ReactNode }) {
  const [picture, setPicture] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const [space, setSpace] = useState(0);
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setSpace(entry!.contentRect.width));
    if (ref.current) watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!still || !space || picture) return;
    const timer = setTimeout(() => {
      const copy = ref.current!.firstElementChild!.cloneNode(true) as HTMLElement;
      for (const part of copy.querySelectorAll("[role=dialog],[aria-modal]")) { part.removeAttribute("role"); part.removeAttribute("aria-modal"); }
      setPicture(copy.innerHTML);
    }, 1500);
    return () => clearTimeout(timer);
  }, [still, space, picture]);
  // Below 768 px production draws the phone page, which already fits.
  const own = matchMedia("(max-width: 767px)").matches ? space : width, scale = space / own || 1;
  return <div ref={ref} inert className="r-reduced border-aomi-border rounded-card" style={{ height: height * scale }}>{space > 0 && (picture ? <div key="picture" className="r-still" style={{ width: own, height, transform: `scale(${scale})` }} dangerouslySetInnerHTML={{ __html: picture }} /> : <div key="live" style={{ width: own, height, transform: `scale(${scale})` }}>{children}</div>)}</div>;
}
