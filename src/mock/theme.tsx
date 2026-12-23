/**
 * One theme for the whole page. Production keeps the choice in its own
 * settings and applies it below the page root, so a page switch that only
 * touched the root would leave the components on the system theme.
 */
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useSettings, type ColorMode } from "@/account/use-settings";

// A sandboxed frame can refuse storage. Settings would then forget each choice at once.
try { void window.localStorage.length; } catch {
  const kept = new Map<string, string>();
  Object.defineProperty(window, "localStorage", { configurable: true, value: {
    getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, String(value)),
    removeItem: (key: string) => void kept.delete(key), clear: () => kept.clear(), key: (index: number) => [...kept.keys()][index] ?? null, get length() { return kept.size; },
  } });
}

const root = document.documentElement;
const asked = new URLSearchParams(location.search).get("theme");
let choose: (mode: ColorMode) => void = () => undefined;
export const setTheme = (mode: "light" | "dark") => choose(mode);

const watch = (changed: () => void) => {
  const observer = new MutationObserver(changed);
  observer.observe(root, { attributeFilter: ["class"] });
  return () => observer.disconnect();
};
export const useDark = () => useSyncExternalStore(watch, () => root.classList.contains("dark"));

/** Follows production's own Theme setting, starting from the link's `theme` if it has one. */
export function PageTheme() {
  const { settings: { colorMode }, updateSetting, isLoading } = useSettings();
  const started = useRef(false);
  choose = (mode) => updateSetting("colorMode", mode);
  useEffect(() => {
    if (isLoading) return;
    if (!started.current) {
      started.current = true;
      if ((asked === "light" || asked === "dark") && asked !== colorMode) return choose(asked);
    }
    const system = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = colorMode === "auto" ? system.matches : colorMode === "dark";
      root.classList.toggle("dark", dark); root.classList.toggle("light", !dark);
    };
    apply();
    // A reload, the other component set and the other page all keep the choice.
    const carry = (href: string) => { const url = new URL(href); if (colorMode === "auto") url.searchParams.delete("theme"); else url.searchParams.set("theme", colorMode); return url.href; };
    try { history.replaceState(history.state, "", carry(location.href)); } catch { /* Some frames keep their address fixed. */ }
    const follow = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.<HTMLAnchorElement>('a[href^="registry.html"],a[href^="chat.html"],a[href^="atlas.html"]');
      if (link) link.href = carry(link.href);
    };
    document.addEventListener("click", follow, true);
    system.addEventListener("change", apply);
    return () => { document.removeEventListener("click", follow, true); system.removeEventListener("change", apply); };
  }, [colorMode, isLoading]);
  return null;
}
