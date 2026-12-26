# Aomi Design Atlas

Four self-contained pages. Open any of them in a browser. They need no network, sign-in or wallet.

| Page | What it is |
| --- | --- |
| `atlas.html` | The brand atlas. Eight chapters, from Philosophy to Applications, with working specimens and downloads. |
| `registry.html` | The component registry. 55 entries, each with the component running live, when it shows up and its ideal shape, in production's design or in Atlas v2. Tokens are at the end. |
| `visuals.html` | The moving pictures. A gallery of full scenes with an hour, glow, grain, speed and line control for each, 14 single elements grown from the Material and Geometry chapters, the cover and After Sleep, and a mock landing page built from both. |
| `chat.html` | A mock Chat built from those same components. All data is synthetic. |

Nothing here moves funds. The pages block every network request, and the payment and chain SDKs are replaced by stubs.

## What is production and what is a proposal

The registry tags each component:

- **Mirrors production.** The file is copied unchanged from `aomi-labs/aomi` at commit `88210e464078de521ac7bfff46dbecfd24bb5635`. A test compares every copied file with its recorded hash.
- **Extended.** The production component with a change proposed here. The changed file is in `overlay/`.
- **Proposed.** New in this Atlas: `Motif`, `QuoteExpiry` and `IdentityMark`.

Draft pull request #1092 on `aomi-labs/aomi` is open and unmerged. It appears only as a comparison column in the token table.

[docs/MAPPING.md](docs/MAPPING.md) explains the design decisions, [docs/COMPONENTS.md](docs/COMPONENTS.md) lists every component, and [docs/TOKENS.md](docs/TOKENS.md) lists every token. Screenshots are in [docs/shots](docs/shots).

## Use the pages

Links accept these parameters:

| Parameter | Pages | Effect |
| --- | --- | --- |
| `?theme=light` or `dark` | registry, chat | Starts in that theme |
| `?set=production` | registry, chat | Shows production's tokens and components |
| `?chat=new` | chat | Starts with an empty conversation |

In the Chat, try "Supply 1,200 USDC to Aave on Base" or "Swap 0.5 ETH to USDC at the best rate". The bar at the top decides how the simulated chain responds: it confirms, fails or lets the quote expire. Rejecting is up to you, in the review or in the simulated wallet.

In the Atlas, use the index, the chapter strip or the left and right arrow keys. Press the sentence on the cover and its pearl goes round the ring, past Check and Sign, then opens that conversation in the mock Chat. Motion starts paused if your system asks for reduced motion, and the sentence then opens the Chat at once.

## Use the design in production

`proposals/aomi-88210e4-atlas-v2.patch` holds the whole proposal: the token values and the changed components. It applies to `aomi-labs/aomi` at the pinned commit with `git apply`. No token is renamed. To try only the colors, replace `packages/widget/design-tokens.css` with `tokens/design-tokens.css`.

## Build

You need Node 24 and Python 3.10 or newer.

```sh
npm install
node scripts/build.mjs        # registry.html and chat.html
python3 build.py              # atlas.html
python3 scripts/visuals.py    # visuals.html, from visuals/
node scripts/stills.mjs visuals/scene-stills evening barrel zip    # redraw named scene stills, then build again
python3 scripts/scenes.py     # brings the scene sketches from .cache/ into visuals/, then builds visuals.html
```

To move to a newer production commit, check it out and regenerate everything:

```sh
export AOMI_SRC=/path/to/aomi
AOMI_WORK=/path/to/aomi-branch sh scripts/overlay.sh  # copies a branch's change into overlay/
node scripts/sync.mjs         # copies the production files the pages use
node scripts/contrast.mjs     # measures every color pair
node scripts/tokens.mjs       # token inventory
node scripts/inventory.mjs    # component inventory
node scripts/build.mjs
python3 scripts/stills.py     # pictures of the two pages, for the Atlas
python3 build.py
node scripts/docs.mjs
node scripts/patch.mjs
```

`stills.py` and the tests need Python Playwright and Chrome or Chromium. Set `CHROME` if it is not on your path.

`python3 scripts/dist.py`, then `python3 scripts/visuals.py`, write `dist/`, a smaller copy for private hosting. Pictures and the production build load only when a page needs them. `python3 scripts/serve.py --bind <private address> --port 8787` serves that folder compressed.

## Test

```sh
python3 tests/atlas.py
python3 tests/registry.py
python3 tests/chat.py
```

Add check names to run only those. Each check opens the built file, and fails on a console error or any request that leaves the page. Screenshots go to `.cache/shots`, or to `ATLAS_SHOTS`. On a busy machine, set `ATLAS_TIMEOUT` to a longer wait in milliseconds.

## Files

`page`, `style`, `app` and `art.js` make the Atlas. `hero.jpg` is the original picture. `scripts/retouch.py` clears the nonsense letters from its pink strip and writes `hero-clean.jpg`, which the page shows (it needs Pillow and NumPy). `src/registry` and `src/chat` hold the two pages, and `src/mock` holds the synthetic backend, wallet and stories they share. `vendor/aomi` is the pinned production source. Don't edit it. Put changes in `overlay/`.

## Assets

The Aomi mark and the PT Serif, Geist and Geist Mono fonts come from Aomi's own landing and design assets. Source Serif 4 is the production wordmark face. Each font's license is included. The Observatory, Pool and Cathedral pictures are stills from After Sleep PHASE.
