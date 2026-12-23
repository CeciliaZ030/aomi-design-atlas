/** Plain stand-in marks. They are drawn for this mock, not copied from the brands. */
const svg = (body: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${body}</svg>`)}`;
const letter = (text: string) => svg(`<path fill-rule="evenodd" d="M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22Zm0 2a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z"/><text x="12" y="12" dy=".36em" text-anchor="middle" font-family="system-ui" font-weight="700" font-size="11">${text}</text>`);
const ETH = '<path d="M12 1.5 5.4 12.3 12 16.2l6.6-3.9L12 1.5Zm-6.6 12L12 22.5l6.6-9L12 17.4l-6.6-3.9Z"/>';
const MARKS: Record<string, string> = {
  eth: svg(ETH), weth: svg(ETH), usdc: letter("$"), usdt: letter("T"), cbbtc: letter("B"), btc: letter("B"), aero: letter("A"),
  ausdc: letter("$"), abasusdc: letter("$"),
  "aomi/aave": letter("A"), "aomi/morpho": letter("M"), "aomi/uniswap": letter("U"), "aomi/aerodrome": letter("Æ"),
  "aomi/moonwell": letter("W"), "aomi/compound": letter("C"), "aomi/cow": letter("C"),
};
export const mark = (id: string): string | null => MARKS[id.toLowerCase()] ?? null;
