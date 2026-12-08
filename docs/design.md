# The design system

Every page is built from tokens, primitives, and components. Nothing goes outside them, and `bun run lint:css` (Stylelint, inside `bun run ci`) refuses a raw value.

The look is industrial print: black ink on matte paper, one red, square corners, visible rules between zones, and display type far larger than the text around it.

## Six rules

1. A raw value lives in `src/styles/tokens.css` and nowhere else. Every other file uses `var(--token)`.
2. The palette is paper, ink, and red, in one light theme. Red is the only accent: it points at what you tap, at where you are, and at what a lesson marks for the reader to grasp (a defined term, a sign, a ruling, the word an example is about, an answer), and it carries the structural marks (step numbers, list bullets, a part's numeral, the `///` before a chapter label, the reading bar). A link in lesson text is underlined at 600 and a marked word is not, so the two never look alike. Ink fills what is done (a finished stop) and the slabs (the hero card, a table's head, a question's number). Soft ink sets secondary text.
3. Weight follows rank. 700 belongs to headings, display type, and a card's title, all in IBM Plex. 600 belongs to labels and the place you are. Everything else is 400.
4. Every tappable is a primitive, and the primitive owns its states and its shape. Every corner is square. The hover fill, the pressed fill, the iOS tap highlight, and the focus ring follow the element's box. The ring draws outside the element, `--focus-room` wide, so whatever holds a tappable leaves that room: the header clears the top strip by it, a scroll box (the sidebar) pads by it, and `scroll-padding` on the page and on the sidebar keeps a ring in view when Tab scrolls to it.
5. A component composes primitives and sets layout. It never writes a state: the lint refuses `:hover`, `:active`, `:focus`, and `:focus-visible` in `src/components/`, `src/pages/`, and `src/layouts/`.
6. Interface text, everything set in IBM Plex, carries no tashkeel. Only the reading text, in KFGQPC Naskh, does. `src/lib/interface-text.test.ts` checks every string in `src/` and the titles, headings, and table headers in `content/`.

## The stylesheets

`Base.astro` imports them in this order.

| File             | What it holds                                                                                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens.css`     | The fonts, every color (with increased contrast and print), and every size, space, rule, texture, and motion value                                                              |
| `base.css`       | The reset, the body and its paper grain, headings, the interaction base (the tap highlight on every `a`, `button`, and `summary`), the focus ring, the top strip, the skip link |
| `primitives.css` | The primitives below and all their states                                                                                                                                       |
| `prose.css`      | Lesson text, the three table forms, the recap, practice, and sources                                                                                                            |
| `print.css`      | What print hides and opens                                                                                                                                                      |

## Tokens

- **Color:** `--color-page` (paper), `--color-surface`, `--color-fill` (a quiet band or an empty meter segment), `--color-line` (a rule), `--color-card-edge`, `--color-edge` (a control's outline), `--color-ink`, `--color-ink-soft`, `--color-action` (red text), `--color-action-fill` (red fill), `--color-action-fill-pressed` (ink: a red control turns black under the finger), `--color-on-action`, `--color-action-on-slab` (a lighter red for text on ink), `--color-slab`, `--color-on-slab`, `--color-on-slab-soft`, `--color-done`, `--color-done-fill`, `--color-done-tint`, `--color-on-done`, `--color-press`, `--color-hover`.
- **Type:** a rule sets type with one role, `font: var(--type-…)`: `mega`, `hero`, `numeral`, `display`, `title`, `heading`, `subheading`, `body`, `body-strong`, `small`, `small-strong`, `caption`, `label`, `reading`, `table`. `mega` sets the book's headline, `hero` a page's title, the hero card's title, a part's title, and the figures, and `numeral` a part's number. These three scale with the screen through `clamp()` and stop at both a share of the viewport width and a pixel cap, so a single word always fits its box at the largest iOS text size. Every other role is in `rem` with a pixel cap and follows the iOS text size. Arabic needs room above and below, so no display role sets its line height under 1.2, and no role sets letter spacing. A role resets `font-variant-numeric`, so a rule that needs tabular numbers declares it after `font`.
- **Space:** `--space-1` (4px) to `--space-16` (64px), `--gutter`, and `--flow` for the rhythm of lesson text.
- **Rules:** `--border-hairline` (1px ink) separates rows in a list and cells in a table, `--border-card` and `--border-control` (2px ink) outline a card, a box, or a control, `--border-heavy` (3px ink) closes a page's head and opens each part and each numbered step, and `--border-alert` (3px red) marks the leading edge of an example and a quotation.
- **Radius:** every `--radius-*` token is 0. They stay as names so a primitive states its shape in one place.
- **Texture:** `--texture-noise` lays a faint paper grain over the page, `--stripe-hazard` draws the black and paper stripe above the footer, and the top strip is an ink bar that fills red as you read a lesson.
- **Size:** `--target` (44px, the smallest tappable), `--size-row`, `--size-stop`, `--size-chip`, and the others in `tokens.css`.
- **Motion:** `--motion-press`, `--motion-reveal`, `--motion-pop`, `--motion-stamp`, `--motion-page`, `--ease`. A press changes a background color, never a size. Nothing loops, and `prefers-reduced-motion` turns motion off or down.
- **Elevation:** none. Rules and slabs tell the zones apart; the site has no shadow.

## Labels

A small label names a state or a count in square brackets, `[ أنت هنا ]`, and the brackets come from CSS (`::before` and `::after`), never from the text. An eyebrow joins its items with a red slash. A chapter label in the path opens with a red `///`.

## Primitives

| Primitive     | What it is                                                                                                 | States                                              |
| ------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `.row`        | A full-width link in a list, ruled below: a path row, a section link                                       | hover, pressed, here and current (a red stop), done |
| `.stop`       | A lesson's number in a 2px ink square, inside a row                                                        | here (red), done (ink with a check)                 |
| `.chip`       | A small number or icon in soft ink, with no fill: a section                                                | none                                                |
| `.button`     | A square button. `.filled` is the red primary action, `.outline` the second                                | hover, pressed, focus, `aria-pressed`, disabled     |
| `.card-link`  | A whole card that is one link. `.filled` is an ink slab that turns red on hover; `.quiet` is a 2px outline | hover, pressed, focus                               |
| `.card`       | A 2px box that holds content: a question, the recap                                                        | none                                                |
| `.disclosure` | A `summary` with a chevron: the sections, the sources                                                      | hover, pressed, focus, open                         |
| `.link`       | A standalone link. `.quiet`, `.plain`, `.label`, `.underline`                                              | hover, pressed, focus                               |
| `.eyebrow`    | One line above a title, items joined by a red slash                                                        | none                                                |
| `.meter`      | Square segments of finished lessons in a 2px frame                                                         | done                                                |

The build plugins' markup takes the same states: `primitives.css` lists a practice question's `summary`, the sources' `summary`, and a link in lesson text beside the primitives they behave as.

## Add something

1. Use a primitive. If none fits, add a variant to the closest one in `primitives.css`, with every state.
2. Need a value the tokens lack? Add a token to `tokens.css`, in every block that sets that kind of value (the theme, increased contrast, print).
3. Run `bun run ci`.

The lint does not catch a `calc()` that mixes in a raw number, or a raw size on a property outside its list, such as `inline-size` or a border width. Review catches those.
