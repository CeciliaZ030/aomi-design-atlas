import aave from "./icons/aave.svg";
import aerodrome from "./icons/aerodrome.svg";
import compound from "./icons/compound.svg";
import curve from "./icons/curve.svg";
import kamino from "./icons/kamino.svg";
import lido from "./icons/lido.svg";
import marinade from "./icons/marinade.svg";
import morpho from "./icons/morpho.svg";
import uniswap from "./icons/uniswap.svg";

/** Token marks are plain stand-ins. Protocols use the icons production serves for them. */
const svg = (body: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${body}</svg>`)}`;
const letter = (text: string) => svg(`<path fill-rule="evenodd" d="M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22Zm0 2a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z"/><text x="12" y="12" dy=".36em" text-anchor="middle" font-family="system-ui" font-weight="700" font-size="11">${text}</text>`);
const ETH = '<path d="M12 1.5 5.4 12.3 12 16.2l6.6-3.9L12 1.5Zm-6.6 12L12 22.5l6.6-9L12 17.4l-6.6-3.9Z"/>';
const MARKS: Record<string, string> = {
  eth: svg(ETH), weth: svg(ETH), usdc: letter("$"), usdt: letter("T"), cbbtc: letter("B"), btc: letter("B"), aero: letter("A"),
  ausdc: letter("$"), abasusdc: letter("$"),
  
  "aomi/moonwell": letter("W"), "aomi/cow": letter("C"),
  ...Object.fromEntries(Object.entries({ aave, aerodrome, compound, curve, kamino, lido, marinade, morpho, uniswap }).map(([name, file]) => [`aomi/${name}`, `data:image/svg+xml,${encodeURIComponent(file)}`])),
};
MARKS["demo/marinade"] = MARKS["aomi/marinade"]!;
export const mark = (id: string): string | null => MARKS[id.toLowerCase()] ?? null;
