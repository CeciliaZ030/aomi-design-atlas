# From brand to product

Orbital Romanticism is the brand. Humanist Futurism is the product. The brand can use large pictures, lace, pearls and haze. The product keeps four things from it: near-white paper, one serif voice, six small forms and rounded charcoal buttons.

## Direction

Cecilia chose the Vol. 01 page over the smoother second pass on December 23, 2026. These rules follow from that choice. They hold for the pictures, layout and type of the Atlas page. Its colors now come from the same tokens as the registry and the Chat.

- **Grain.** Every picture has fine film grain. A smooth gradient on its own is not finished.
- **Plate and panel.** A wide picture or specimen joins a white panel that explains it, inside one card with 16 px corners. The title sits on the left and the introduction on the right. A plain caption sits in the corner.
- **One set of tokens.** The page is near-white (`#fdfcfa`), and its cards are white. The warmth comes from the pictures.
- **The registry’s own small parts.** Chapter tabs, segmented controls, buttons, sliders, fields and cards have the component’s own sizes, corners and type. The typewriter capitals, chapter numbers, slashes, arrows and red-brown labels are gone.
- **One loud thing.** The pictures and the large serif titles belong to this page. Everything around them is quiet.
- **Own pictures.** Older Aomi artwork, such as the bubbles, the helmet and the shore, does not set the look.

Inside the product there is no grain and no illustration. Text and numbers stay clean.

## How the registry presents a component

Cecilia chose her earlier Aomi tool UI page as the baseline for clarity, formality and detail on December 23, 2026. The registry follows that layout.

- **One entry per component.** The live component is on the left. The rules are on the right. A list of every component stays in the sidebar.
- **Two questions on every entry.** "Shows up when" says what brings the component on screen. "Ideal shape" says what must stay true.
- **In its own setting.** A component that belongs to a chat turn is shown inside one, with the question that led to it. Replay runs the turn again.
- **Every state is in view.** Menus and windows are drawn open, with the pointer on a row, after a search, with no match, loading and unavailable.
- **One charcoal button per view.** It is the action that commits, and the only filled dark thing in view. It is 28 px tall inside a conversation and has no arrow. Manage, Add and Open are gray. Cancel is plain text.
- **Chosen is stronger than hovered.** A segment is a raised pale tile. A menu row gets a check, and gray only follows the pointer.
- **One card recipe.** One outline, a raised fill, hairlines between rows, and one thin line above the buttons.
- **What we changed is said once.** Each entry says whether it matches production, and what Atlas v2 changes.

## Three voices

| Voice | Face | Where |
| --- | --- | --- |
| Editorial | PT Serif | The welcome question, window titles, sheet titles. Never below 20 px, never bold. |
| Utility | Geist | Everything you read to act or press. Sentence case. |
| Data | Geist Mono | Amounts, rates, addresses, hashes, countdowns. Nothing else. |

Production sets amounts in Geist with tabular figures. Atlas v2 adds one utility class, `type-figure`, and moves them to Geist Mono.

## Color

The seven original colors are unchanged in the Atlas, and the warmer companion set sits beside them. The product uses values from both, adjusted where text needs more contrast. Cecilia then found the cream too yellow and asked to tone it down, first in the product and then on the Atlas page. All three pages now sit on a near-white page (`#fdfcfa`) with white cards and light, barely warm fills (`#f3f1ed`). Coral is for brand moments. In the product, money leaving a wallet and failures use a separate red, so a warning never looks like decoration.

**The more often you touch something, the less color it gets.** Cecilia set this rule on December 23, 2026.

| How often | What | Color |
| --- | --- | --- |
| All day | Sidebar rows, tabs, menus, pickers, fields, switches, options | None. Gray fill and black text mean “you are here”. Hover is a paler gray. |
| Once per task | Continue, Send | Warm charcoal (`#38333a`), ivory (`#eceae4`) in the dark theme |
| Rarely, with consequences | Remove, Disconnect, Revoke, Reject, turning on Yolo | Wine (`#942a3c`) |
| Only read | Amounts, status, charts | Green, red or amber, where the color means something. Charts are blue |

- **Text is black or gray** (ivory or gray in dark). It is never blue. A link in a sentence is the text color with an underline. The keyboard focus ring stays blue.
- **Wine is solid when it is the only choice.** Beside Send, Reject is wine text in a thin outline. A button that is off is plain gray, whatever it was.
- **Amber asks for you.** A dot in the chat list is amber only when something waits on you.
- **Gray text on a gray fill is one step darker.** Table heads, tags and gray pills use `--aomi-muted-strong`.
- **Dark is warm near-black.** The page is `#141413`, panels `#1a1918`, fills `#232321`, hover `#262624`, lines `#31312e`. There is no purple or blue in the grays. Graphs stay blue (`#6f9bd6`), the same hue as in light. Cecilia asked for this on December 23, 2026.
- **Shadows are light.** Windows use 8 px down and 28 px of blur at 8 percent. Menus use 4, 14 and 7. A dark theme keeps its deeper shadow.

## Space

- **Padding is never smaller than the corner.** A question has 20 px at the sides and the bottom and 22 px above its title.
- **One left edge.** A title and the words of its options start at the same place. The gray row reaches past them on both sides.
- **One outline per surface.** The review has no box of its own inside the Activity panel or the sheet.
- **A button label is never cut.** The mark goes first, then the words get shorter. “Send 2 transactions” becomes “Send 2”.

## Six forms

Each form has one meaning. In the product it is a 16 px glyph beside a word that says the same thing, so nobody has to learn the glyphs.

All six move. What is still happening loops slowly, once every two to four seconds. What has ended plays once in under half a second and rests. With reduced motion they hold still, and the resting drawing still reads. Marks are gray unless the state itself is good, urgent or bad.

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
| 16 of 102 measured color pairs miss WCAG AA, 15 of them in the light theme. | `design-tokens.css`. The v2 values pass all 102. |

## Checked against production

In a checkout at the pinned commit, with the patch applied, the type checks for the widget, Portal, Build and Landing pass, and so does lint. The widget suite passes (2,012 tests), and so does the root suite. Two contract tests need more than their five seconds on a busy machine and pass with a longer limit. Several tests changed because they name a class, a glyph or a column width. The 19 production browser tests pass with four new screenshots. The journeys were not run.

## With After Sleep

The game's scenes and these forms share a vocabulary. Rings around a body are Orbit, circles on water are Ripple, woven light is Thread. The Atlas shows three stills from the game. `visuals.html` redraws the game's forms as single elements and carries sixteen of its stills, eight shores by day and by night. Neither project imports code or assets from the other at build time.

## Left out

There is no separate mock of Build. The registry's Build group runs Build's own pages from `apps/build` with sample answers: the frame, the Agents page, a table row, name chips and the command palette.
