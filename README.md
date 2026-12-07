<h1 align="center">Sibawayh <sub dir="rtl">سيبويه</sub></h1>

<p align="center">Arabic grammar as a tree, on the outline of the book النحو الصغير</p>

<p align="center">
  <a href="https://github.com/raaqimorg/sibawayh/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/raaqimorg/sibawayh/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="Code: MIT" src="https://img.shields.io/badge/code-MIT-blue.svg"></a>
</p>

[sibawayh.raaqim.org](https://sibawayh.raaqim.org) is a study site for Arabic grammar. It takes its outline from النحو الصغير by سليمان العيوني, a short book of Arabic grammar. Like most grammar books, the book is a tree: parts hold chapters, and chapters hold sections. The site shows that shape, so a student always sees where a topic sits in the whole.

The book is the map, not the subject. Each page explains its topic beyond the book, with examples and a worked إعراب, and every fact on it is confirmed by two independent sources, which the page lists. It has no accounts and no tracking, and it makes no third-party request. It keeps four values in your browser's local storage: the last lesson you opened, so the book's page can offer to continue, the lessons you marked as finished, so the outline can show your progress, how you marked each practice question, so a lesson can show what you wanted to review, and the theme you picked, if you picked one. None of them leaves your device.

## What it does

- **Gets out of the way.** No landing page: the site opens on the book's contents, under one card that offers the lesson to read now (the first one, the one you stopped at, or the next one). A part's page opens the same way for its own lessons. Nothing is fixed to the edges of the screen: a lesson page links back to the contents from its header, and its sections fold open under its title.
- **Teaches in order.** Each chapter page says where it sits in the book ("الدرس ٦ من ١٦"), lists its sections, ends with a recap and practice questions whose answers open on a tap, and links to the pages before and after it. Under an open answer you can mark the question as answered or as one to review, and the path tags a lesson that holds a question to review. The book's page lists the lessons as one numbered path, part by part, with each lesson's reading time, and a label names the chapter where it changes. A part's page shows the same path for its own lessons. At a lesson's end one button marks it finished: a stamp confirms it, and names the part or the book when that lesson completes one, the next lesson's card takes the lead, and you can undo it. The path shows what you finished and where you are. Under the card, links lead to the lesson before, to the lesson's row in the book's contents, and to the form for reporting a mistake in the lesson. It works with scripts off.
- **Explains every chapter.** Each chapter has a page that explains it and lists its sources, with a link back to its part and links to the pages before and after it.
- **Reads in Arabic.** Every page is right to left, with Arabic-Indic digits. The interface is set in IBM Plex Sans Arabic and follows your device's text size, and the text you read is set in KFGQPC Uthman Taha Naskh. The site serves both fonts itself. It follows your device's light or dark setting, and a button in the header switches between automatic, light, and dark.

## How it works

The book lives in [`content/`](content). Every folder is a part or a chapter, and every Markdown file is a page:

```text
content/
├── index.md                      the outline's source: title, author
├── 1-al-kalimah/
│   ├── index.md                  the part's title
│   ├── 1-anwa-al-kalimah.md      a page
│   └── 2-al-nakirah-wa-al-marifah.md
└── 2-al-kalam/
    ├── index.md
    └── 2-al-jumlah-al-ismiyyah/
        ├── index.md
        └── 1-al-mubtada-wa-al-khabar.md
```

The number before each name sets the order, and the rest becomes the link: `2-al-kalam/2-al-jumlah-al-ismiyyah/` is `/al-kalam/al-jumlah-al-ismiyyah/`. The build refuses a folder with no title, two entries with one number, or a name it cannot turn into a link. [`docs/content.md`](docs/content.md) is the full standard.

Astro builds the site to static HTML and CSS, with six small scripts on top: every page works with scripts off. It has no server.

| Path                                             | What it holds                                                                           |
| ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| [`content/`](content)                            | The book, one folder per part, one Markdown file per page                               |
| [`src/content.config.ts`](src/content.config.ts) | The collections and their frontmatter schemas                                           |
| [`src/lib/outline.ts`](src/lib/outline.ts)       | Builds the outline from the folders, and refuses a malformed one                        |
| [`src/lib/book.ts`](src/lib/book.ts)             | Loads the book and its outline for the pages                                            |
| [`src/lib/site.ts`](src/lib/site.ts)             | The site's name, address, and repository, and the Arabic count labels                   |
| [`src/styles/`](src/styles)                      | The design system: tokens, primitives, lesson text ([`docs/design.md`](docs/design.md)) |
| [`src/lib/tables.ts`](src/lib/tables.ts)         | Picks each table's form (grid, stacked rows, or worked إعراب) at build time             |
| [`src/lib/reading.ts`](src/lib/reading.ts)       | Remembers the last lesson, the finished ones, the practice marks, and the theme         |
| [`src/lib/blocks.ts`](src/lib/blocks.ts)         | Marks the recap, practice, sources, and example blocks at build time                    |
| [`src/lib/icons.ts`](src/lib/icons.ts)           | The site's icons, from Lucide, as build-time data                                       |
| [`src/fonts/`](src/fonts)                        | KFGQPC Naskh, unchanged, under its own license ([`NOTICE`](NOTICE))                     |
| [`src/components/`](src/components)              | The lesson path, the hero card, the lesson's sections, the lesson's end, and so on      |
| [`src/pages/`](src/pages)                        | The home page, a page per part and chapter, `404`, robots, sitemap                      |
| [`scripts/check/`](scripts/check)                | The git guards for the commit email and forbidden terms                                 |

## Develop

You need [Bun](https://bun.sh) 1.4 or later.

```bash
git clone https://github.com/raaqimorg/sibawayh.git
cd sibawayh
bun install      # also turns on the git hooks
bun run dev      # http://localhost:4321
```

## Contributing

Report a mistake on a page (a wrong rule, a missing case, a typo) with the [Content correction](https://github.com/raaqimorg/sibawayh/issues/new?template=content-correction.yml) form, and a problem with the site with the [Bug report](https://github.com/raaqimorg/sibawayh/issues/new?template=bug-report.yml) form. To change the site or a page:

1. Open an issue.
2. Fork the repo, and branch off `main`.
3. Run `bun run ci`.
4. Open a pull request into `main`, with `Closes #<issue>` in its description.

[`CONTRIBUTING.md`](.github/CONTRIBUTING.md) gives the full steps. An AI agent follows [`AGENTS.md`](AGENTS.md), and never writes a page from memory.

<details>
<summary><b>What <code>bun run ci</code> checks</b></summary>
<br>

It runs the format check (oxfmt, and Prettier for `.astro`), the lint (oxlint with type information), the CSS lint (Stylelint, which refuses a raw value outside the tokens), the type check (`astro check`), the unit tests (Vitest), the script tests (Bun), and the build.

The pre-commit hook checks the commit identity, the forbidden terms, and the format. The pre-push hook runs the lint and the tests. GitHub Actions runs `bun run ci` and gitleaks on every push and pull request.

</details>

## Contact

[Raaqim](https://raaqim.org) maintains Sibawayh. Raaqim builds Arabic and Islamic digital projects.

| For                                                             | Use                                                                                                             |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| A mistake on a page                                             | The [Content correction](https://github.com/raaqimorg/sibawayh/issues/new?template=content-correction.yml) form |
| A problem with the site                                         | The [Bug report](https://github.com/raaqimorg/sibawayh/issues/new?template=bug-report.yml) form                 |
| A security report, kept private ([policy](.github/SECURITY.md)) | **Report a vulnerability** on the repository's Security tab                                                     |
| Anything else                                                   | contact@raaqim.org                                                                                              |

## License

The code is [MIT](LICENSE). The book belongs to its author, and the pages here are study notes that follow its outline. The reading font is KFGQPC Uthman Taha Naskh, under its own license, the interface font is IBM Plex Sans Arabic, under the SIL Open Font License, and the icons are from Lucide, under the ISC license ([`NOTICE`](NOTICE)). The code of conduct is in [`.github/CODE_OF_CONDUCT.md`](.github/CODE_OF_CONDUCT.md).
