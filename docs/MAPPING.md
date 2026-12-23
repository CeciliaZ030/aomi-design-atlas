# From brand to product

Orbital Romanticism is the brand. Humanist Futurism is the product. The brand can use large pictures, lace, pearls and haze. The product keeps four things from it: warm paper, one serif voice, six small forms and dark ink pills.

## Direction

Cecilia chose the Vol. 01 page over the smoother second pass on December 23, 2026. These rules follow from that choice. They hold for the Atlas page. The registry and the product have their own rules below.

- **Grain.** Every picture has fine film grain. A smooth gradient on its own is not finished.
- **Plate and panel.** A wide picture or specimen joins a beige panel that explains it. The title sits on the left and the introduction on the right. A figure number sits in the corner.
- **Warm all over.** The Atlas page is cream (`#faf6ee`) and its panels are beige (`#f1eade`).
- **Print furniture.** Chapters are numbered, labels are set in small typewriter capitals, and buttons are dark ink pills.
- **Own pictures.** Older Aomi artwork, such as the bubbles, the helmet and the shore, does not set the look.

Inside the product there is no grain and no illustration. Text and numbers stay clean.

## How the registry presents a component

Cecilia chose her earlier Aomi tool UI page as the baseline for clarity, formality and detail on December 23, 2026. The registry follows that layout.

- **One entry per component.** The live component is on the left. The rules are on the right. A list of every component stays in the sidebar.
- **Two questions on every entry.** "Shows up when" says what brings the component on screen. "Ideal shape" says what must stay true.
- **In its own setting.** A component that belongs to a chat turn is shown inside one, with the question that led to it. Replay runs the turn again.
- **Every state is in view.** Menus and windows are drawn open, with the pointer on a row, after a search, with no match, loading and unavailable.
- **One ink button per view.** It is the action that commits. Manage, Add and Open are gray. Cancel is plain text. Reject is pale red.
- **Chosen is stronger than hovered.** A segment is a raised pale tile. A menu row gets a check, and gray only follows the pointer.
- **One card recipe.** One outline, a raised fill, hairlines between rows, and a tinted bar at the foot when there is something to press.
- **What we changed is said once.** Each entry says whether it matches production, and what Atlas v2 changes.

## Three voices

| Voice | Face | Where |
| --- | --- | --- |
| Editorial | PT Serif | The welcome question, window titles, sheet titles. Never below 20 px, never bold. |
| Utility | Geist | Everything you read to act or press. Sentence case. |
| Data | Geist Mono | Amounts, rates, addresses, hashes, countdowns. Nothing else. |

Production sets amounts in Geist with tabular figures. Atlas v2 adds one utility class, `type-figure`, and moves them to Geist Mono.

## Color

The seven original colors are unchanged in the Atlas, and the warmer companion set sits beside them. The product uses values from both, adjusted where text needs more contrast. On December 24, 2026 Cecilia found the cream too yellow for the product and asked to tone it down. The product, the registry and the Chat now sit on a near-white page (`#fdfcfa`) with white cards and light, barely warm fills (`#f3f1ed`). The cream stays on the Atlas page. Coral is for brand moments. In the product, money leaving a wallet and failures use a separate red, so a warning never looks like decoration.

The button that commits is ink, not cobalt. Cobalt marks links, selection and progress. The segmented control stays as production has it. In the dark theme the hover fill is lighter than before, because it could not be seen on a menu.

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
| An invalid field uses a red outside the Aomi tokens. | `ui/input.tsx` |
| A signature request marks every token with a question mark, although it knows the symbol. | `sidebar/activity/wallet-impact.tsx` |
| Payment rows have no cell roles, so a screen reader reads an empty table. | `account/usage/credits/payments-table.tsx` |
| Changes in a blocked review are dimmed to half opacity, and their text falls to between 2.2 and 3.2 to 1. | `sidebar/activity/wallet-impact.tsx` |
| With reduced motion, "Working" falls back to a gray outside the Aomi tokens. | `themes/default.css` |
| The message box has `role="textbox"` with `aria-expanded`, which that role does not allow. | The composer. Not fixed. The accessibility tests skip this one rule on registry and Chat. |
| 16 of 98 measured color pairs miss WCAG AA, 15 of them in the light theme. | `design-tokens.css`. The v2 values pass all 98. |

## Checked against production

In a scratch copy at the pinned commit, with the patch applied, `pnpm typecheck` passes and so do 1,996 of the 1,997 widget unit tests. The last one is in `agent-wallets-section.test.tsx`. It waits one second for a window and fails on a busy machine with or without the patch. One line of one test changed. It names the class that colors an unsigned step, and the new thread uses a text color where the old bar used a background. The tooltip keeps production's grey because a test records that choice. The browser and end to end suites were not run.

## With After Sleep

The game's scenes and these forms share a vocabulary. Rings around a body are Orbit, circles on water are Ripple, woven light is Thread. The Atlas shows three stills from the game. Neither project imports code or assets from the other at build time.

## Left out

There is no mock Build page. Chat and the registry came first, and a Build page would need its own production components to be worth looking at.
