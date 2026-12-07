# Sibawayh Agent Guidelines

Sibawayh (سيبويه) is a static Arabic site of Arabic grammar as a tree. Its outline follows the book النحو الصغير, and only the outline: the site uses none of the book's text. It has no landing page: the site opens on the book's page (a headline, one line, a card that offers the lesson to read now, and the book's contents as one flat path of numbered lessons, part by part, with no sidebar), then a page per part and per chapter. A part's page opens the same way for its own lessons. It is built for a phone held in one hand: nothing is fixed to the edges of the screen, the header's «الفهرس» link leads back to the book's page at the lesson's row, and a lesson's sections fold open under its title. The footer is one line: the outline's book and the GitHub link. The book is the map, not the subject: a page explains its topic beyond the book and lists its sources. Astro builds it: no server, no client framework, and six small first-party scripts that every page works without.

## Layout

- `content/`: the book's `index.md`, one folder per part, one Markdown file per page. [`docs/content.md`](docs/content.md) is the standard.
- `src/content.config.ts`: the `book` and `sections` collections and their frontmatter schemas.
- `src/lib/outline.ts`: builds the book's outline from the entries and refuses a malformed folder. `groupTrail` names the chapters between a part and a lesson. `outline.test.ts` covers it.
- `src/lib/book.ts`: loads the collections into the book and its outline, for the pages.
- `src/lib/markdown.ts`: reads a page's Markdown at build time: its opening paragraph (the default description), its reading time, and its count of practice questions. `markdown.test.ts` covers it.
- `src/lib/site.ts`: the site's name, address, and repository, and the theme colors for the `theme-color` metas, and the Arabic number and count labels (`arabicNumber`, `lessonCount`, `lessonPosition`, `minuteCount`, `sectionCount`, `questionCount`). `site.test.ts` covers it.
- `src/lib/blocks.ts` and `src/lib/tables.ts`: build-time plugins that mark a lesson's blocks (the recap as a card, the practice heading with its note and each question under it, the sources as a closed `<details>`, the examples) and pick each table's form, without a change to the Markdown. `tables.ts` draws a table as a grid, as stacked rows (when its columns ask for more than 36 characters), or as a worked إعراب (when its last header is `إعرابها`), gives each row a header cell and each other cell its column's label, and regroups a three-column worked table by sentence; the container rules in `global.css` switch the form by the room the table has, and no table scrolls sideways. Each has its test.
- `src/lib/marks.ts`: a build-time plugin that wraps each word that carries a fatha, damma, kasra, sukun, or tanween in `<span class="marked">`, so the page draws it in vermilion. A lone shadda does not count. It runs last, after `tables` and `blocks`, and the Markdown processor parses raw HTML (`rawHtml`), so the plugins see a `<details>` as an element. `marks.test.ts` covers it.
- `src/lib/reading.ts`: the four values the site keeps in the reader's `localStorage` (the last lesson, the finished lessons, the mark on each practice question, the theme the reader picked), and `resumeLesson`, which picks the lesson to offer from the first two. `reading.test.ts` covers it.
- `src/lib/icons.ts`: the icons, from Lucide, by the site's own names. `Icon.astro` prints one inline.
- `src/components/`, `src/layouts/`, `src/styles/global.css`: the design. The interface uses IBM Plex Sans Arabic (`--font-ui`, weights 400, 600, and 700, then `system-ui`): the `fonts` option in `astro.config.ts` takes its Arabic and Latin files from the `@fontsource/ibm-plex-sans-arabic` package, and `Base.astro` prints them with `<Font>`. KFGQPC Naskh (`--font-reading`) sets the reading text in `.prose`, in weights 400 and 700 only: its files in `src/fonts/` ship as TTF, unchanged, through two `@font-face` rules in `global.css`, because their license forbids modifying them ([`NOTICE`](NOTICE)). Use no other weight in either face, so the browser never synthesizes one. The palette is paper, ink, indigo (yours to tap, and what you have done), and vermilion (look here): the tokens at the top of `global.css` give each color in light, dark, and increased contrast, and a `@supports not` block under them repeats the light and dark values for a browser without `light-dark()`. Type is in `rem` with a pixel cap and follows the iOS text size; spacing is in `px`. The logo is سـ, white on an indigo square (`Emblem.astro`, `public/favicon.svg`). `LessonPath.astro` draws a part's lessons as one flat numbered path, with a label row where the chapter changes, and its script paints what the reader finished and where they are. `HeroCard.astro` is the one filled card on the book's page and on a part's page: it offers the first lesson, and its script changes that to the lesson to continue or the next one, read from the path's rows. `SiteHeader.astro` holds the logo, on every page but the book's page the «الفهرس» link, and the theme switch: a button that cycles تلقائي, فاتح, and داكن, ships `hidden`, and names its state in its `aria-label`. With no stored theme the site follows the system through `light-dark()`. A stored theme sets `data-theme` on `<html>`, which forces `color-scheme`: an inline script in the `<head>` of `Base.astro` sets it before the stylesheet loads, so the page never flashes the other theme, and sets the `theme-color` metas to that theme's page color. `LessonMap.astro` lists a lesson's sections: folded under the title on narrow screens, beside the page from 80rem. `Book.astro` lays out the sidebar (the path in compact rows, from 60rem, on every page but the book's page), the page, and the lesson's sections on wide screens. The breakpoints are in `rem` (36rem, 60rem, 80rem), so a wide screen at a large text size falls back to the phone layout. Motion is short and never loops: a press, an answer's reveal, a question's ring, the stamp, and the cross-fade from page to page (`@view-transition`), each off or reduced under `prefers-reduced-motion`. The print rules at the end of `global.css` set ink on white, hide what only a screen can use, and open the sources. A lesson's numbered step headings, its list markers, and its question numbers come from CSS counters. A practice question is a `<details>` that opens with scripts off; the script in `[...path].astro` adds the two self-check buttons under each answer, keeps the marks, and writes the count, and the path tags a lesson that holds a question to review. `LessonEnd.astro` ends a lesson: the finish button, which its script turns into a stamp row (the seal, a line that names the part or the book when the lesson completes one, and «تراجع»), the next lesson's card (quiet until the lesson is finished, indigo after, and indigo from the start with scripts off), the links to the lesson before and to the lesson's row on the book's page, and the link to the content correction form.
- `src/pages/`: `index.astro` for the book's page, `[...path].astro` for parts and pages, `404.astro`, `robots.txt`, and `sitemap.xml`.
- `scripts/check/`: the git guards for the commit email and the forbidden terms, each with its test beside it.

## Commands

```bash
bun install      # also turns on the git hooks
bun run dev      # the local site
bun run ci       # the full gate: format, lint, types, tests, script tests, build
```

## Hard rules

- Never push, deploy, or publish unless the user asks for that action in that request.
- Never write content from memory. The book gives the outline. Every fact on a page needs two independent sources, both opened and read; [`docs/content.md`](docs/content.md#sources) defines a fact and independence.
- Never start subagents, workflows, or other multi-agent tooling unless the user asks in that request.
- Code has no comments.
- No em-dashes anywhere: code, docs, commits, or chat. Use a period, a comma, or parentheses.

## Keep it boring

- Write what an experienced Astro developer expects.
- Ship HTML and CSS first: every page, every link, and the way to the next lesson work with scripts off. Add client JavaScript only for what HTML and CSS cannot do, keep each script small and in the file it serves, and say so first. Add a client framework such as React only when a small script cannot do the job, and say so first.
- Unusual code is a warning sign. Before you build it, say it is unusual and why, show the normal way, and wait for the user's decision.

## Agent workflow

- Commits: the hooks refuse any author, committer, or trailer email but `sibawayh.allowedEmail` ([`CONTRIBUTING.md`](.github/CONTRIBUTING.md#keeping-your-email-private)). Add no `Co-authored-by:` trailer.
- Run `bun run ci` before you call a change done, and report each failure from its output.
- Update `README.md`, `docs/`, and this file in the same change as what they describe.
