# The design system

Every page is built from tokens, primitives, and components. Nothing goes outside them, and `bun run lint:css` (Stylelint, inside `bun run ci`) refuses a raw value.

The look is editorial minimalism, built for a phone first: a warm bone page, white cards with a 1px light line, ink type, generous space, and color used only to mean something. It follows the [minimalist-ui](https://www.skills.sh/leonxlnx/taste-skill/minimalist-ui) skill where that skill fits Arabic and a reading path, and departs from it where it does not (see below). The lesson and the next step carry the page; nothing else competes with them.

## Seven rules

1. A raw value lives in `src/styles/tokens.css` and nowhere else. Every other file uses `var(--token)`.
2. The palette is warm monochrome: page, surface, fill, line, ink, strong ink, and soft ink, in one light theme. Color is scarce and always means something. The primary action is a solid ink button. Pastels mark state and nothing else: blue for where you are («أنت هنا», «ابدأ من هنا»), green for what is done (a finished lesson's check, a right answer, the progress meter), yellow for what to grasp (a marked word in lesson text) and what to review («للمراجعة»). A link in lesson text is underlined and a marked word is highlighted, so the two never look alike.
3. Weight follows rank. 700 belongs to headings, display type, and a card's title. 600 belongs to labels and the place you are. Everything else is 400. Display type (the book's headline, a page's title, a part, a lesson's step headings, the wordmark) is set in KFGQPC Naskh, the editorial serif; the interface is set in IBM Plex Sans Arabic.
4. Every tappable is a primitive, and the primitive owns its states and its shape. Corners follow the radius tokens. The hover fill, the pressed fill, the iOS tap highlight, and the focus ring follow the element's box. The ring draws outside the element, `--focus-room` wide, so whatever holds a tappable leaves that room: the header clears the top of the page by it, a scroll box (the sidebar) pads by it, and `scroll-padding` on the page and on the sidebar keeps a ring in view when Tab scrolls to it.
5. A component composes primitives and sets layout. It never writes a state: the lint refuses `:hover`, `:active`, `:focus`, and `:focus-visible` in `src/components/`, `src/pages/`, and `src/layouts/`.
6. Interface text, everything set in IBM Plex, carries no tashkeel. Only the reading text, in KFGQPC Naskh, does. `src/lib/interface-text.test.ts` checks every string in `src/` and the titles, headings, and table headers in `content/`.
7. Arabic comes first. No role sets letter spacing, and no display role sets its line height under 1.2: joined letters must not be pulled apart, and Arabic needs room above and below. Every text color passes WCAG AA on the surface it sits on.

## Where the site departs from the skill

| The skill says                                | The site does                                                             | Why                                                                            |
| --------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Tight tracking (-0.02em to -0.04em) on titles | No letter spacing anywhere                                                | Tracking breaks the joins of a cursive script (CSS Text 3, cursive tracking)   |
| Hero line height 1.1                          | 1.2 at least                                                              | Arabic ascenders and descenders collide at 1.1 when a title wraps              |
| Secondary text `#787774`                      | `#6b6a66`                                                                 | `#787774` reaches 4.14:1 on the page, under WCAG AA's 4.5:1                    |
| SF Pro or Geist; a Latin serif; a monospace   | IBM Plex Sans Arabic; KFGQPC Naskh as the serif; no monospace             | The skill's faces have no Arabic, and the site shows no code or keystrokes     |
| Uppercase, widely tracked badges              | Pills in the label role, no tracking                                      | Arabic has no case                                                             |
| Scroll entry with `IntersectionObserver`      | CSS scroll-driven animation (`animation-timeline: view()`)                | CSS does it with no script, and a browser without it shows the content at rest |
| Bento feature grids, imagery, window chrome   | One bento grid (the book's page: the lesson offer and the book's figures) | The site is a reading path with no product to show                             |

## The stylesheets

`Base.astro` imports them in this order.

| File             | What it holds                                                                                                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `tokens.css`     | Every color (with increased contrast and print), and every size, space, rule, shadow, glow, icon mask, and motion value (the two font faces and their variables come from `astro.config.ts`)                 |
| `base.css`       | The reset, the body and its warm glow, headings, the interaction base (the tap highlight and `touch-action: manipulation` on every `a`, `button`, and `summary`), the focus ring, the reveals, the skip link |
| `primitives.css` | The primitives below and all their states                                                                                                                                                                    |
| `prose.css`      | Lesson text, the three table forms, the recap, practice, and sources                                                                                                                                         |
| `print.css`      | What print hides and opens                                                                                                                                                                                   |

## Tokens

- **Color:** `--color-page` (warm bone), `--color-surface` (a white card: the hero, a figure, a question's answer, a table, an example, the recap, the next lesson), `--color-fill` (a quiet band: a table's head, a number circle, the current row in the sidebar), `--color-line` (`#eaeaea`: every divider and every card's edge), `--color-edge` (a control's outline, 3:1 on the page), `--color-ink` (charcoal body text), `--color-ink-strong` (near-black headings and the primary button), `--color-ink-soft`, `--color-action`, `--color-action-fill` and `--color-action-fill-pressed` (the ink button and its pressed shade), `--color-on-action`, `--color-done`, `--color-done-fill`, `--color-on-done`, `--color-press`, `--color-hover`, and the pastels `--pastel-red`, `--pastel-blue`, `--pastel-green`, `--pastel-yellow`, each with its `-ink` text color.
- **Type:** a rule sets type with one role, `font: var(--type-…)`: `mega`, `hero`, `display`, `title`, `heading`, `subheading`, `body`, `body-strong`, `small`, `small-strong`, `caption`, `label`, `reading`, `table`. `mega` sets the book's headline and `hero` a page's title; `mega`, `hero`, `display`, and `heading` are set in Naskh. Every role is in `rem` with a pixel cap and follows the iOS text size. A role resets `font-variant-numeric`, so a rule that needs tabular numbers declares it after `font`.
- **Space:** `--space-1` (4px) to `--space-32` (128px), `--gutter`, and `--flow` for the rhythm of lesson text. Space, not rules, separates a page's head, its parts, and a lesson's steps, and the gaps between parts are wide (64px on a phone, 96px from 36rem). On a phone the book's figures sit three in a row and wrap to the next line when a cell can no longer hold its longest word, as at a large text size or on a narrow screen: an Arabic word cannot break, so a cell grows to fit it.
- **Rules:** `--border-hairline` and `--border-card` (1px `--color-line`) separate rows and outline every card, `--border-control` (1px `--color-edge`) outlines a control, and `--border-quote` marks the start of a quotation.
- **Radius:** crisp. `--radius-mark` (4px: a highlighted word), `--radius-control` (6px: a button), `--radius-small` and `--radius-medium` (8px: an example, a disclosure, a tappable's box), `--radius` and `--radius-large` (12px: a card, a table), `--radius-full` (a pill, a number circle, a meter segment).
- **Size:** `--target` (44px, the smallest tappable), `--size-row`, `--size-stop`, `--size-chip`, `--size-toggle` (the plus and minus), and the others in `tokens.css`.
- **Motion:** quiet and short, and nothing loops. A press darkens a background, and a button also settles to `--press-scale` (0.98). A card lifts on hover with `--shadow-lift`, the one shadow in the system, under 0.05 opacity. Lesson blocks and a part's path rise into view as you scroll (`--rise-distance`, scroll-driven), and the book's bento cells rise in on load, `--motion-stagger` (80ms) apart. `prefers-reduced-motion` turns the reveals and the press scale off, and print shows everything at rest.
- **Depth:** a warm radial glow (`--glow-warm`, 6% opacity) sits at the top of every page so the page is never a flat sheet. It is drawn on `body::before`, behind the content, and fades in over its first `--space-24`, so the page's top edge is the flat `--color-page` that Safari tints its bar with. There are no other gradients.

## Labels

A label is plain soft text: a count, a part's ordinal («الجزء الأول»), a chapter label in the path, a figure's name. A state the reader should notice is a pastel pill (`.badge`): «أنت هنا» and «ابدأ من هنا» in blue, «للمراجعة» in yellow. An eyebrow joins its items with a soft `·`. No label carries brackets or slashes.

## Primitives

| Primitive     | What it is                                                                                                 | States                                                      |
| ------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `.row`        | A full-width link in a list, ruled below: a path row, a section link                                       | hover, pressed, here and current (an ink ring), done        |
| `.stop`       | A lesson's number in a soft circle, inside a row                                                           | here (ink ring), done (pastel green with a check)           |
| `.chip`       | A small number or icon in soft ink, with no fill: a section                                                | none                                                        |
| `.badge`      | A small pastel pill for a state: `.blue`, `.green`, `.yellow`, `.red`                                      | none                                                        |
| `.button`     | A crisp button. `.filled` is the ink primary action, `.outline` the second                                 | hover, pressed (and scale), focus, `aria-pressed`, disabled |
| `.card-link`  | A whole white card that is one link. `.filled` is the card to tap next, with more room and a display title | hover (lift), pressed, focus                                |
| `.card`       | A white card that holds content: the recap                                                                 | none                                                        |
| `.disclosure` | A `summary` with a plus that turns to a minus: the sections, the sources                                   | hover, pressed, focus, open                                 |
| `.link`       | A standalone link. `.quiet`, `.plain`, `.label`, `.underline`                                              | hover, pressed, focus                                       |
| `.eyebrow`    | One line above a title, items joined by a soft dot                                                         | none                                                        |
| `.meter`      | Rounded segments, one per lesson                                                                           | done                                                        |

The build plugins' markup takes the same states: `primitives.css` lists a practice question's `summary`, the sources' `summary`, and a link in lesson text beside the primitives they behave as. A practice question has no box: questions are separated by the 1px line alone.

## Icons

The icons are Phosphor, in the Bold weight, read at build time from `@iconify-json/ph` by `src/lib/icons.ts`. The masks in `tokens.css` (`--icon-check`, `--icon-plus`, `--icon-minus`) hold the same Phosphor paths, and `icons.test.ts` checks that they match. The header carries no icon: the wordmark «إبانة» is enough.

## Add something

1. Use a primitive. If none fits, add a variant to the closest one in `primitives.css`, with every state.
2. Need a value the tokens lack? Add a token to `tokens.css`, in every block that sets that kind of value (the theme, increased contrast, print).
3. Run `bun run ci`.

The lint does not catch a `calc()` that mixes in a raw number, or a raw size on a property outside its list, such as `inline-size` or a border width. Review catches those.
