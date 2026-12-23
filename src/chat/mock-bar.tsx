import { AomiButton } from "@/ui/aomi/button";
import { DetailRow, detailValueClass } from "@/ui/aomi/detail-row";
import { useEffect, useRef, useState } from "react";
import { Mono, Pills } from "../mock/chrome";
import type { Outcome } from "../mock/backend";
import type { WalletRequest } from "../mock/wallet";

const OUTCOMES: { value: Outcome; label: string }[] = [
  { value: "confirm", label: "Confirms" }, { value: "fail", label: "Fails" }, { value: "expire", label: "Expires" },
];

/** Page chrome, deliberately outside the product: what is fake, and what happens next. */
export function MockBar(props: {
  outcome: Outcome; setOutcome: (value: Outcome) => void; connected: boolean; setConnected: (value: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const controls = (
    <>
      <Pills label="What the chain does" value={props.outcome} onChange={props.setOutcome} options={OUTCOMES} />
      <Pills label="Wallet" value={props.connected ? "on" : "off"} onChange={(value) => props.setConnected(value === "on")} options={[{ value: "on", label: "Wallet on" }, { value: "off", label: "Off" }]} />
    </>
  );
  return (
    <aside aria-label="About this mock" className="a-bar shrink-0">
      <Mono star>Mock</Mono>
      <p><span className="font-medium">Synthetic data.</span> No wallet, no funds, no backend.</p>
      <nav aria-label="Design Atlas" className="flex gap-4 max-sm:hidden"><a className="hover:underline" href="atlas.html">Atlas</a><a className="hover:underline" href="registry.html">Registry</a></nav>
      <div className="flex flex-wrap items-center gap-4 max-lg:hidden">{controls}</div>
      <AomiButton size="sm" className="lg:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Done" : "Scenario"}</AomiButton>
      {open && <div className="flex w-full flex-wrap items-center gap-3 pb-1 lg:hidden">{controls}<span className="flex gap-4 sm:hidden"><a className="hover:underline" href="atlas.html">Atlas</a><a className="hover:underline" href="registry.html">Registry</a></span></div>}
    </aside>
  );
}

/** Stands in for the person's own wallet app, which Aomi never draws. */
export function WalletPrompt({ request }: { request: WalletRequest | null }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (request && !dialog?.open) dialog?.showModal();
    if (!request) dialog?.close();
  }, [request]);
  return (
    <dialog
      ref={ref} aria-labelledby="wallet-title" onCancel={(event) => { event.preventDefault(); request?.reject(); }}
      className="bg-aomi-panel text-aomi-fg border-aomi-border rounded-card shadow-modal m-0 w-[min(21rem,calc(100vw-2rem))] border border-dashed p-5 backdrop:bg-(--aomi-backdrop) fixed top-16 right-4 left-auto"
    >
      {request && (
        <>
          <p className="type-meta text-aomi-muted">Synthetic wallet · not part of Aomi</p>
          <h2 id="wallet-title" className="type-title mt-1">{request.title}</h2>
          <div className="my-4">{request.lines.map(([label, value]) => <DetailRow key={label} label={label} className="flex-row items-center justify-between px-0 py-2 sm:px-0"><span className={detailValueClass}>{value}</span></DetailRow>)}</div>
          <div className="grid grid-cols-2 gap-2">
            <AomiButton onClick={request.reject}>Reject</AomiButton>
            <AomiButton variant="primary" autoFocus onClick={request.approve}>{request.title.startsWith("Confirm") ? "Confirm" : request.title.startsWith("Sign") ? "Sign" : "Connect"}</AomiButton>
          </div>
        </>
      )}
    </dialog>
  );
}
