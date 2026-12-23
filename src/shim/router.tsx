/** Build's router, standing still: one demo, one path. Links go nowhere. */
import { createContext, useContext, type AnchorHTMLAttributes } from "react";
export const Path = createContext("/");
type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to?: string; search?: unknown; hash?: string; params?: unknown; preload?: unknown; replace?: unknown; resetScroll?: unknown };
export type { LinkProps };
export const linkOptions = (options: object) => options;
export const Link = ({ to, search: _s, hash: _h, params: _p, preload: _l, replace: _r, resetScroll: _t, ...props }: LinkProps) => <a {...props} href={`#${to ?? ""}`} onClick={(event) => { props.onClick?.(event); event.preventDefault(); }} />;
export function useLocation({ select }: { select?: (location: { pathname: string; searchStr: string; hash: string }) => unknown } = {}) {
  const location = { pathname: useContext(Path), searchStr: "", hash: "" };
  return select ? select(location) : location;
}
export const useRouter = () => ({ navigate: () => undefined, preloadRoute: async () => undefined, invalidate: async () => undefined });
export const useNavigate = () => () => undefined;
