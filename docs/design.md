# The design system

Every page is built from tokens, primitives, and components. Nothing goes outside them, and `bun run lint:css` (Stylelint, inside `bun run ci`) refuses a raw value.

## Six rules

1. A raw value lives in `src/styles/tokens.css` and nowhere else. Every other file uses `var(--token)`.
2. Each color has one job. Indigo: yours to tap, and where you are. Green: done or correct. Neutrals: everything else. Red is not in the palette.
3. Weight is a signal, so it is rare. 700 belongs to the page's h1, a card's title, and the author's own emphasis. 600 belongs to headings, labels, and the place you are. Everything else is 400.
4. Every tappable is a primitive, and the primitive owns its states and its shape. The hover fill, the pressed fill, the iOS tap highlight, and the focus ring all follow the element's own radius. The ring draws outside the element, `--focus-room` wide, so whatever holds a tappable leaves that room: the header clears the top strip by it, a scroll box (the sidebar) pads by it, and `scroll-padding` on the page and on the sidebar keeps a ring in view when Tab scrolls to it.
5. A component composes primitives and sets layout. It never writes a state: the lint refuses `:hover`, `:active`, `:focus`, and `:focus-visible` in `src/components/`, `src/pages/`, and `src/layouts/`.
6. Interface text, everything set in IBM Plex, carries no tashkeel. Only the reading text, in KFGQPC Naskh, does. `src/lib/interface-text.test.ts` checks every string in `src/` and the titles, headings, and table headers in `content/`.

## The stylesheets

`Base.astro` imports them in this order.

| File             | What it holds                                                                                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens.css`     | The fonts, every color in light, dark, increased contrast, the fallback without `light-dark()`, and print, and every size, space, radius, and motion value |
| `base.css`       | The reset, the body, headings, the interaction base (a radius and the tap highlight on every `a`, `button`, and `summary`), the focus ring, the skip link  |
| `primitives.css` | The primitives below and all their states                                                                                                                  |
| `prose.css`      | Lesson text, the three table forms, the recap, practice, and sources                                                                                       |
| `print.css`      | What print hides and opens                                                                                                                                 |

## Tokens

- **Color:** `--color-page`, `--color-surface` (a card the reader acts in), `--color-fill` (a quiet band or chip), `--color-line` (a hairline), `--color-edge` (a control's outline), `--color-ink`, `--color-ink-soft`, `--color-action`, `--color-action-fill`, `--color-action-fill-pressed`, `--color-on-action`, `--color-done`, `--color-done-fill`, `--color-done-tint`, `--color-on-done`, `--color-press`, `--color-hover`.
- **Type:** a rule sets type with one role, `font: var(--type-…)`: `display`, `title`, `heading`, `subheading`, `body`, `body-strong`, `small`, `small-strong`, `caption`, `label`, `reading`, `table`. Inline emphasis uses `--weight-medium` or `--weight-bold`. A role resets `font-variant-numeric`, so a rule that needs tabular numbers declares it after `font`.
- **Space:** `--space-1` (4px) to `--space-16` (64px), `--gutter`, and `--flow` for the rhythm of lesson text.
- **Radius:** `--radius-small` (8px, the default for any tappable), `--radius-medium` (12px, a row or a table), `--radius` (16px, a card), `--radius-large` (20px, a filled card), `--radius-full`.
- **Size:** `--target` (44px, the smallest tappable), `--size-row`, `--size-stop`, `--size-chip`, and the others in `tokens.css`.
- **Motion:** `--motion-press`, `--motion-reveal`, `--motion-pop`, `--motion-stamp`, `--motion-page`, `--ease`. A press changes a background color, never a size. Nothing loops, and `prefers-reduced-motion` turns motion off or down.
- **Elevation:** none. Page, fill, and surface tell the layers apart; the site has no shadow.

## Primitives

| Primitive      | What it is                                                     | States                                                  |
| -------------- | -------------------------------------------------------------- | ------------------------------------------------------- |
| `.row`         | A full-width link in a list: a path row, a section link        | hover, pressed, here and current (an indigo stop), done |
| `.stop`        | A lesson's number in a circle, inside a row                    | here (indigo), done (green with a check)                |
| `.chip`        | A small number or icon on a fill: a step, a section            | none                                                    |
| `.button`      | A pill. `.filled` is the primary action, `.outline` the second | hover, pressed, focus, `aria-pressed`, disabled         |
| `.icon-button` | A round button with one icon: the theme switch                 | hover, pressed, focus                                   |
| `.card-link`   | A whole card that is one link. `.filled` or `.quiet`           | hover, pressed, focus                                   |
| `.card`        | A surface that holds content: a question, the recap            | none                                                    |
| `.disclosure`  | A `summary` with a chevron: the sections, the sources          | hover, pressed, focus, open                             |
| `.link`        | A standalone link. `.quiet`, `.plain`, `.label`, `.underline`  | hover, pressed, focus                                   |
| `.eyebrow`     | One line above a title, items joined by a middle dot           | none                                                    |
| `.meter`       | A segmented bar of finished lessons                            | done                                                    |

The build plugins' markup takes the same states: `primitives.css` lists a practice question's `summary`, the sources' `summary`, and a link in lesson text beside the primitives they behave as.

## Add something

1. Use a primitive. If none fits, add a variant to the closest one in `primitives.css`, with every state.
2. Need a value the tokens lack? Add a token to `tokens.css`, in every block that sets that kind of value (light, dark, increased contrast, the fallback, print).
3. Run `bun run ci`.

The lint does not catch a `calc()` that mixes in a raw number, or a raw size on a property outside its list, such as `inline-size` or a border width. Review catches those.
