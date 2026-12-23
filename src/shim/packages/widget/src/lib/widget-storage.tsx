// Mock only: token and package marks come from Aomi's icon route in production.
// This page has no network, so the same hook answers with inline marks instead.
export * from "original:packages/widget/src/lib/widget-storage";
import { mark } from "../../../../../mock/marks";

export function useHostAsset(path?: string | null): string | null | undefined {
  const found = /^\/api\/(?:tokens|packages)\/([^/]+)\/icon$/.exec(path ?? "");
  if (!found) return path?.startsWith("/") ? null : path;
  return mark(decodeURIComponent(found[1]!));
}
