# From brand to product

Orbital Romanticism is the brand. Humanist Futurism is the product. The brand can use large pictures, lace, pearls and haze. The product keeps four things from it: warm paper, one serif voice, six small forms and dark ink pills.

## Direction

Cecilia chose the Vol. 01 page over the smoother second pass on December 23, 2026. These rules follow from that choice. They hold for all three pages.

- **Grain.** Every picture has fine film grain. A smooth gradient on its own is not finished.
- **Plate and panel.** A wide picture or specimen joins a beige panel that explains it. The title sits on the left and the introduction on the right. A figure number sits in the corner.
- **Warm all over.** Pages are cream (`#faf6ee`) and panels are beige (`#f1eade`). Nothing sits on pure white.
- **Print furniture.** Chapters are numbered, labels are set in small typewriter capitals, and buttons are dark ink pills.
- **Own pictures.** Older Aomi artwork, such as the bubbles, the helmet and the shore, does not set the look.

The registry and the bar above the Chat use this furniture. It has its own colors, so it holds still while the components switch between production and Atlas v2. Inside the product there is no grain and no illustration. Text and numbers stay clean.

## Three voices

| Voice | Face | Where |
| --- | --- | --- |
| Editorial | PT Serif | The welcome question, window titles, sheet titles. Never below 20 px, never bold. |
| Utility | Geist | Everything you read to act or press. Sentence case. |
| Data | Geist Mono | Amounts, rates, addresses, hashes, countdowns. Nothing else. |

Production sets amounts in Geist with tabular figures. Atlas v2 adds one utility class, `type-figure`, and moves them to Geist Mono.

## Color

The seven original colors are unchanged in the Atlas, and the warmer companion set sits beside them. The product uses values from both, adjusted where text needs more contrast. Coral is for brand moments. In the product, money leaving a wallet and failures use a separate red, so a warning never looks like decoration.

Primary buttons and the chosen segment are ink, not cobalt. Cobalt marks links, selection and progress. The segmented control becomes a pill.

## Six forms

Each form has one meaning. In the product it is a 16 px glyph beside a word that says the same thing, so nobody has to learn the glyphs.

| Form | Meaning | In the product |
| --- | --- | --- |
| Pearl | Intent. You asked for it and it has not happened yet. | A pending or signing status, a step waiting on you |
| Thread | Connection. One step leads to the next. | The Stage, Simulate, Commit, Signed line on a transaction |
| Orbit | Intelligence. Aomi is working or choosing a route. | The working trace, a quoted route |
| Veil | Protection. More layers mean more is covered. | Guard coverage in the review, the Strict, Balanced and Yolo choice |
| Ripple | Execution. It is leaving for the chain. | Sending |
| Horizon | Possibility. An offer has time left. | Quote expiry |

Large illustration stays out of the product.

## From retail to pro

Settings, General has one new choice, Review detail. Essential shows what leaves, what arrives, what you allow, the wallet, the fee and the coverage. Pro also opens every check and lists each contract call. Warnings, blocks and expiry always show in both.

## Outcomes

The registry computes each status with production's own `projectCommitLifecycle`. The mock Chat covers confirmed, rejected in Aomi, rejected in the wallet, failed on chain, blocked by a guard and expired quote. A rejected request says that nothing was sent.

## What production does and does not have

At the pinned commit, a reply can contain a trace, charts, a flow, reference cards and questions. They are in `packages/widget/src/thread` and `packages/widget/src/composer`. The standalone `present_ui` registry, the JSON renderer, the artifact iframe and `PlanCard` were retired in `9de502e` (#1036). They are not mirrored here.

Two open drafts are related: `aomi-labs/design` #93 and `aomi-labs/aomi` #1113. Neither is treated as current production.

## Found in production

These are defects at the pinned commit. The patch fixes all of them except the message box.

| Finding | Where |
| --- | --- |
| Opening Settings leaves keyboard focus behind the backdrop, and closing it loses focus. | `ui/aomi/modal-shell.tsx` |
| Closing a confirm dialog opened from state drops focus on the page. | `ui/aomi/confirm-dialog.tsx` |
| Fields use `border-sm`, which Tailwind doesn't have. They have no edge, and no red edge on error. | `ui/input.tsx` |
| Changes in a blocked review are dimmed to half opacity, and their text falls to between 2.2 and 3.2 to 1. | `sidebar/activity/wallet-impact.tsx` |
| With reduced motion, "Working" falls back to a gray outside the Aomi tokens. | `themes/default.css` |
| The message box has `role="textbox"` with `aria-expanded`, which that role does not allow. | The composer. Not fixed. The accessibility tests skip this one rule on registry and Chat. |
| 16 of 98 measured color pairs miss WCAG AA, 15 of them in the light theme. | `design-tokens.css`. The v2 values pass all 98. |

## Checked against production

In a scratch copy at the pinned commit, with the patch applied, `pnpm typecheck` passes and so do all 1,997 widget unit tests. One line of one test changed. It names the class that colors an unsigned step, and the new thread uses a text color where the old bar used a background. The tooltip keeps production's grey because a test records that choice. The browser and end to end suites were not run.

## With After Sleep

The game's scenes and these forms share a vocabulary. Rings around a body are Orbit, circles on water are Ripple, woven light is Thread. The Atlas shows three stills from the game. Neither project imports code or assets from the other at build time.

## Left out

There is no mock Build page. Chat and the registry came first, and a Build page would need its own production components to be worth looking at.
