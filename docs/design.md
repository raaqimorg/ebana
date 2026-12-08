# The design system

Every page is built from tokens, primitives, and components. Nothing goes outside them, and `bun run lint:css` (Stylelint, inside `bun run ci`) refuses a raw value.

The look is a calm reading app, built for a phone first: a soft white page, light dividers, small rounded corners, soft tinted fills instead of outlines, and one deep green. The lesson and the next step carry the page; nothing else competes with them.

## Six rules

1. A raw value lives in `src/styles/tokens.css` and nowhere else. Every other file uses `var(--token)`.
2. The palette is page, surface, fill, ink, and one green, in one light theme. Green is the only accent, and it does four jobs: it marks what you tap (the primary button, a link), where you are (the current lesson's ring, «أنت هنا», the parent in an eyebrow), what is done (a finished lesson's check, the seal, a done meter segment), and what a lesson marks for the reader to grasp (a defined term, a sign, a ruling, the word an example is about, an answer). Structure stays quiet: step numbers are green, but bullets, list markers, table heads, chapter labels, and counts are soft ink. A link in lesson text is underlined and a marked word is not, so the two never look alike. Soft ink sets secondary text, and a tinted fill (`--color-fill`, or `--color-action-tint` for the card to tap next) sets a zone apart.
3. Weight follows rank. 700 belongs to headings, display type, and a card's title, all in IBM Plex. 600 belongs to labels and the place you are. Everything else is 400.
4. Every tappable is a primitive, and the primitive owns its states and its shape. Corners follow the radius tokens. The hover fill, the pressed fill, the iOS tap highlight, and the focus ring follow the element's box. The ring draws outside the element, `--focus-room` wide, so whatever holds a tappable leaves that room: the header clears the top of the page by it, a scroll box (the sidebar) pads by it, and `scroll-padding` on the page and on the sidebar keeps a ring in view when Tab scrolls to it.
5. A component composes primitives and sets layout. It never writes a state: the lint refuses `:hover`, `:active`, `:focus`, and `:focus-visible` in `src/components/`, `src/pages/`, and `src/layouts/`.
6. Interface text, everything set in IBM Plex, carries no tashkeel. Only the reading text, in KFGQPC Naskh, does. `src/lib/interface-text.test.ts` checks every string in `src/` and the titles, headings, and table headers in `content/`.

## The stylesheets

`Base.astro` imports them in this order.

| File             | What it holds                                                                                                                                                                                  |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens.css`     | The fonts, every color (with increased contrast and print), and every size, space, rule, texture, and motion value                                                                             |
| `base.css`       | The reset, the body, headings, the interaction base (the tap highlight and `touch-action: manipulation` on every `a`, `button`, and `summary`), the focus ring, the reading bar, the skip link |
| `primitives.css` | The primitives below and all their states                                                                                                                                                      |
| `prose.css`      | Lesson text, the three table forms, the recap, practice, and sources                                                                                                                           |
| `print.css`      | What print hides and opens                                                                                                                                                                     |

## Tokens

- **Color:** `--color-page` (the page), `--color-surface` (a card on the page: a question, a table, the next lesson), `--color-fill` (a quiet band: an example, the recap, a table's head, a number circle, the sections box), `--color-line` (a divider and a card's edge), `--color-edge` (a control's outline, 3:1 on the page), `--color-ink`, `--color-ink-soft`, `--color-action` (green text), `--color-action-fill` (green fill), `--color-action-fill-pressed`, `--color-action-tint` (the card to tap next) and `--color-action-tint-pressed`, `--color-on-action`, `--color-done`, `--color-done-fill`, `--color-on-done`, `--color-press`, `--color-hover`.
- **Type:** a rule sets type with one role, `font: var(--type-…)`: `mega`, `hero`, `display`, `title`, `heading`, `subheading`, `body`, `body-strong`, `small`, `small-strong`, `caption`, `label`, `reading`, `table`. `mega` sets the book's headline and `hero` a page's title. Every role is in `rem` with a pixel cap and follows the iOS text size. Arabic needs room above and below, so no display role sets its line height under 1.2, and no role sets letter spacing. A role resets `font-variant-numeric`, so a rule that needs tabular numbers declares it after `font`.
- **Space:** `--space-1` (4px) to `--space-16` (64px), `--gutter`, and `--flow` for the rhythm of lesson text.
- **Rules:** `--border-hairline` (1px `--color-line`) separates rows in a list and cells in a table, `--border-card` (the same 1px line) outlines a card, `--border-control` (1px `--color-edge`) outlines a control, and `--border-quote` (3px line) marks the start of a quotation. Space, not rules, separates a page's head, its parts, and a lesson's steps.
- **Radius:** `--radius-small` (8px: the logo), `--radius-medium` (12px: a button, an example, a disclosure), `--radius` (14px: a card, a table), `--radius-large` (16px: the hero card), `--radius-full` (a number circle, a meter segment, a bullet).
- **Size:** `--target` (44px, the smallest tappable), `--size-row`, `--size-stop`, `--size-chip`, `--size-strip` (the 3px reading bar on a lesson), and the others in `tokens.css`.
- **Motion:** `--motion-press`, `--motion-reveal`, `--motion-pop`, `--motion-stamp`, `--motion-page`, `--ease`. A press changes a background color, never a size. Nothing loops, and `prefers-reduced-motion` turns motion off or down.
- **Elevation:** none. Fills and hairlines tell the zones apart; the site has no shadow and no gradient.

## Labels

A label is plain soft text: a count, a part's ordinal («الجزء الأول»), a chapter label in the path. A state the reader should notice («أنت هنا») is green. An eyebrow joins its items with a soft `·`. No label carries brackets or slashes.

## Primitives

| Primitive     | What it is                                                                                             | States                                                |
| ------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `.row`        | A full-width link in a list, ruled below: a path row, a section link                                   | hover, pressed, here and current (a green ring), done |
| `.stop`       | A lesson's number in a soft circle, inside a row                                                       | here (green ring), done (green with a check)          |
| `.chip`       | A small number or icon in soft ink, with no fill: a section                                            | none                                                  |
| `.button`     | A rounded button. `.filled` is the green primary action, `.outline` the second                         | hover, pressed, focus, `aria-pressed`, disabled       |
| `.card-link`  | A whole card that is one link. `.filled` is the green-tinted card to tap next; `.quiet` a surface card | hover, pressed, focus                                 |
| `.card`       | A rounded surface card that holds content: a question                                                  | none                                                  |
| `.disclosure` | A `summary` with a chevron: the sections, the sources                                                  | hover, pressed, focus, open                           |
| `.link`       | A standalone link. `.quiet`, `.plain`, `.label`, `.underline`                                          | hover, pressed, focus                                 |
| `.eyebrow`    | One line above a title, items joined by a soft dot                                                     | none                                                  |
| `.meter`      | Rounded segments, one per lesson                                                                       | done                                                  |

The build plugins' markup takes the same states: `primitives.css` lists a practice question's `summary`, the sources' `summary`, and a link in lesson text beside the primitives they behave as.

## Add something

1. Use a primitive. If none fits, add a variant to the closest one in `primitives.css`, with every state.
2. Need a value the tokens lack? Add a token to `tokens.css`, in every block that sets that kind of value (the theme, increased contrast, print).
3. Run `bun run ci`.

The lint does not catch a `calc()` that mixes in a raw number, or a raw size on a property outside its list, such as `inline-size` or a border width. Review catches those.
