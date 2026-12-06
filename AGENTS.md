# Sibawayh Agent Guidelines

Sibawayh (سيبويه) is a static Arabic site of Arabic grammar as a tree. Its outline is the book النحو الصغير: a home page with the book's introduction and its outline in four views, and a page per part and per chapter. The book is the map, not the subject: a page explains its topic beyond the book and lists its sources. Astro builds it: no server, no client framework, no client script.

## Layout

- `content/`: the book's `index.md`, one folder per part, one Markdown file per page. [`docs/content.md`](docs/content.md) is the standard.
- `src/content.config.ts`: the `book` and `sections` collections and their frontmatter schemas.
- `src/lib/outline.ts`: builds the book's outline from the entries and refuses a malformed folder. `outline.test.ts` covers it.
- `src/lib/book.ts`: loads the collections into the book and its outline, for the pages.
- `src/lib/site.ts`: the site's name, tagline, address, and repository, and `pageCount`, the Arabic label for a part's page count. `site.test.ts` covers it.
- `src/components/`, `src/layouts/`, `src/styles/global.css`: the design. IBM Plex Sans Arabic (`--font-ui`) sets the interface, and KFGQPC Naskh (`--font-content`) sets the reading text in `.prose`. The Naskh files in `src/fonts/` ship as TTF, unchanged, because their license forbids modifying them ([`NOTICE`](NOTICE)). The design is plain: the نص logo carries the only gradient. `OutlineViews.astro` switches the outline's four views with visually hidden radio inputs and `:has()`.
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
