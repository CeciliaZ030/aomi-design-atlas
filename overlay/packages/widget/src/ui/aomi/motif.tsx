import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

/**
 * Aomi's six motifs as row-height glyphs. Each one means a single thing, and
 * its state always sits beside a word that says the same: a motif never
 * carries information alone, and it is never decoration.
 *
 *   pearl    what you asked for, waiting to happen
 *   thread   two things that are connected
 *   orbit    Aomi working, or choosing a route
 *   veil     what protects this request, and how much of it
 *   ripple   something leaving for the chain, or landed there
 *   horizon  the time an offer has left
 */
export type MotifState =
  | { name: "pearl"; state?: "open" | "held" | "set" }
  | { name: "thread"; state?: "loose" | "joined" }
  | { name: "orbit"; state?: "still" | "working" }
  | { name: "veil"; layers?: 0 | 1 | 2 | 3 }
  | { name: "ripple"; state?: "sending" | "landed" | "broken" }
  | { name: "horizon"; /** 1 is all the time left, 0 is none. */ left?: number };

const ARCS = [
  "M5.2 11.5a2.8 2.8 0 0 1 5.6 0",
  "M3.1 11.5a4.9 4.9 0 0 1 9.8 0",
  "M1 11.5a7 7 0 0 1 14 0",
];

function draw(motif: MotifState): ReactNode {
  switch (motif.name) {
    case "pearl": {
      const { state = "open" } = motif;
      return (
        <>
          <circle cx="8" cy="8" r="5.25" fill={state === "set" ? "currentColor" : "none"} />
          {state === "held" ? <path data-motion="breathe" d="M8 2.75a5.25 5.25 0 0 1 0 10.5Z" fill="currentColor" stroke="none" /> : null}
          {state === "open" ? <path d="M5.6 7.4A2.6 2.6 0 0 1 7.7 5.5" /> : null}
        </>
      );
    }
    case "thread":
      return (
        <>
          <circle cx="2.75" cy="5" r="1.75" fill="currentColor" stroke="none" />
          <circle cx="13.25" cy="5" r="1.75" fill="currentColor" stroke="none" />
          <path d="M2.75 5C3.6 13.4 12.4 13.4 13.25 5" strokeDasharray={motif.state === "loose" ? "2.2 2.6" : undefined} />
        </>
      );
    case "orbit":
      return (
        <>
          <circle cx="8" cy="8" r="1.9" fill="currentColor" stroke="none" />
          <ellipse cx="8" cy="8" rx="6.75" ry="3" transform="rotate(-28 8 8)" opacity=".55" />
          <circle data-motion={motif.state === "working" ? "orbit" : undefined} cx="13.6" cy="4.4" r="1.5" fill="currentColor" stroke="none" />
        </>
      );
    case "veil": {
      const { layers = 3 } = motif;
      return (
        <>
          <circle cx="8" cy="12" r="1.25" fill="currentColor" stroke="none" />
          {ARCS.map((arc, index) => (
            <path key={arc} d={arc} opacity={index < layers ? 1 : 0.28} strokeDasharray={index < layers ? undefined : "1 2"} />
          ))}
        </>
      );
    }
    case "ripple": {
      const { state = "landed" } = motif;
      return (
        <>
          <circle cx="8" cy="8" r="1.6" fill="currentColor" stroke="none" />
          <circle data-motion={state === "sending" ? "ripple" : undefined} cx="8" cy="8" r="4.1" strokeDasharray={state === "broken" ? "8 4.9" : undefined} />
          <circle data-motion={state === "sending" ? "ripple-late" : undefined} cx="8" cy="8" r="6.75" opacity=".5" strokeDasharray={state === "broken" ? "9 12.2" : undefined} />
        </>
      );
    }
    case "horizon": {
      const left = Math.max(0, Math.min(1, motif.left ?? 1));
      // The sun is cut by the horizon: it sinks as the time runs out.
      const top = 11 - 8 * left;
      const r = 3.6;
      const centre = top + r;
      const half = Math.sqrt(Math.max(0, r * r - (11 - centre) ** 2));
      return (
        <>
          <path d="M1 11h14" />
          <path d="M4 13.75h8" opacity=".45" />
          {left > 0 ? (
            centre + r <= 11 ? <circle cx="8" cy={centre} r={r} fill="currentColor" stroke="none" /> : (
              <path d={`M${8 - half} 11A${r} ${r} 0 ${centre < 11 ? 1 : 0} 1 ${8 + half} 11Z`} fill="currentColor" stroke="none" />
            )
          ) : null}
        </>
      );
    }
  }
}

export function Motif({ className, ...motif }: MotifState & { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      aria-hidden="true"
      data-motif={motif.name}
      className={cn("aui-motif size-4 shrink-0", className)}
    >
      {draw(motif)}
    </svg>
  );
}

type IconProps = { className?: string };
/** The guard policies as veils: the lighter the policy, the fewer the layers. */
export const VeilStrict = (props: IconProps) => <Motif name="veil" layers={3} {...props} />;
export const VeilBalanced = (props: IconProps) => <Motif name="veil" layers={2} {...props} />;
export const VeilOpen = (props: IconProps) => <Motif name="veil" layers={0} {...props} />;
