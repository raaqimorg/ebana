# Sibawayh Agent Guidelines

Sibawayh (سيبويه) is a static Arabic site of Arabic grammar as a tree. Its outline follows the book النحو الصغير, and only the outline: the site uses none of the book's text. It has a landing page, and a page per part and per chapter. The landing page, following Apple's HIG, is a headline, one line, one button, and one parsed sentence read from a lesson's own Markdown. The footer is one line: the outline's book and the GitHub link. The book is the map, not the subject: a page explains its topic beyond the book and lists its sources. Astro builds it: no server, no client framework, no client script.

## Layout

- `content/`: the book's `index.md`, one folder per part, one Markdown file per page. [`docs/content.md`](docs/content.md) is the standard.
- `src/content.config.ts`: the `book` and `sections` collections and their frontmatter schemas.
- `src/lib/outline.ts`: builds the book's outline from the entries and refuses a malformed folder. `outline.test.ts` covers it.
- `src/lib/book.ts`: loads the collections into the book and its outline, for the pages.
- `src/lib/markdown.ts`: reads a page's Markdown at build time: its opening paragraph (the default description) and its tables. `markdown.test.ts` covers it.
- `src/lib/site.ts`: the site's name, address, and repository, and the Arabic count labels (`pageCount`, `lessonCount`). `site.test.ts` covers it.
- `src/components/`, `src/layouts/`, `src/styles/global.css`: the design. IBM Plex Sans Arabic (`--font-ui`) sets the interface, and KFGQPC Naskh (`--font-content`) sets the reading text in `.prose`. The Naskh files in `src/fonts/` ship as TTF, unchanged, because their license forbids modifying them ([`NOTICE`](NOTICE)). The design is plain: one rose accent, and the logo carries the only gradient. The logo is سـ, the first letter of سيبويه, on a black square inside a rose gradient square (`Emblem.astro`, `public/favicon.svg`); its letter is an outline from IBM Plex Sans Arabic. The landing page fades its hero in once with CSS, never under reduced motion. `Book.astro` lays out the sidebar, the page, and the page's contents list (`PageContents.astro`) on wide screens, and a `<details>` menu in the header on narrow ones. `global.css` styles each page's `## خلاصة` as a recap box and its `## تدرّب` questions as `<details>` that hide the answer.
- `src/pages/`: `index.astro` for the book, `[...path].astro` for parts and pages, `404.astro`, `robots.txt`, and `sitemap.xml`.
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
- Ship HTML and CSS. Add client JavaScript only when CSS cannot do the job, and say so first.
- Unusual code is a warning sign. Before you build it, say it is unusual and why, show the normal way, and wait for the user's decision.

## Agent workflow

- Commits: the hooks refuse any author, committer, or trailer email but `sibawayh.allowedEmail` ([`CONTRIBUTING.md`](.github/CONTRIBUTING.md#keeping-your-email-private)). Add no `Co-authored-by:` trailer.
- Run `bun run ci` before you call a change done, and report each failure from its output.
- Update `README.md`, `docs/`, and this file in the same change as what they describe.
