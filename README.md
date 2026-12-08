<h1 align="center">Ebana <sub dir="rtl">إبانة</sub></h1>

<p align="center" dir="rtl"><b>تعلم النحو العربي</b></p>
<p align="center">Learn Arabic grammar lesson by lesson, on the outline of the book النحو الصغير</p>

<p align="center">
  <a href="https://github.com/raaqimorg/ebana/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/raaqimorg/ebana/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="Code: MIT" src="https://img.shields.io/badge/code-MIT-blue.svg"></a>
</p>

Ebana is a study site for Arabic grammar. It follows the outline of النحو الصغير by سليمان العيوني as one numbered path of 16 lessons, and explains each topic beyond the book, with examples, a worked إعراب, and two independent sources for every fact. Use it at [ebana.raaqim.org](https://ebana.raaqim.org). It has no accounts, no tracking, and no third-party requests.

## What it does

- **Gets out of the way.** No landing page: the site opens on the book's page, a headline, one card that offers the lesson to read now (the first one, the one you stopped at, or the next one) with its reading time, and the book's contents as one numbered path. A part's page opens the same way for its own lessons. Nothing is fixed to the edges of the screen: a lesson links back to its row in the contents from its header, and its sections fold open under its title (on a wide screen they sit beside it).
- **Teaches in order.** Each lesson says where it sits in the book ("الدرس ٦ من ١٦"), lists its sections, explains its topic with examples and a worked إعراب, highlights what to take away (a defined term, a ruling, the word an example is about, an answer), and ends with a recap, practice questions whose answers open on a tap, and its sources. Under an open answer you can mark the question as answered or as one to review, and the path tags a lesson that holds a question to review. At a lesson's end one button marks it finished: a stamp confirms it, and names the part or the book when that lesson completes one, the next lesson's card takes the lead, and you can undo it. The path shows what you finished and where you are. Under the card, links lead to the lesson before and to the lesson's row in the book's contents. It works with scripts off.
- **Reads in Arabic.** Every page is right to left, with Arabic-Indic digits. The interface is set in IBM Plex Sans Arabic and follows your device's text size, and the text you read and the titles are set in KFGQPC Uthman Taha Naskh. The site serves both fonts itself. It reads like a quiet, editorial book on a phone: a warm white page, white cards on one light line, ink type, wide space, and color only where it means something.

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

Astro builds the site to static HTML and CSS, with five small scripts on top: every page works with scripts off. A service worker keeps every page for offline reading, and each deploy replaces what it kept. It has no server: Cloudflare Pages serves the build.

Every page has its own share card, the picture a chat app or a social site shows with a link: the page's title and its place in the book. `bun run opengraph` draws the cards into `public/opengraph/` with a local Chrome, and each file's name carries a fingerprint of what it shows. A page whose card is missing fails `bun run ci`, so a renamed lesson never shares an old title.

| Part                                             | Role                                                                                    |
| ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| [`content/`](content)                            | The book, one folder per part, one Markdown file per page                               |
| [`src/content.config.ts`](src/content.config.ts) | The collections and their frontmatter schemas                                           |
| [`src/lib/outline.ts`](src/lib/outline.ts)       | Builds the outline from the folders, and refuses a malformed one                        |
| [`src/lib/book.ts`](src/lib/book.ts)             | Loads the book and its outline for the pages                                            |
| [`src/lib/site.ts`](src/lib/site.ts)             | The site's name, tagline, address, and repository, and the Arabic count labels          |
| [`src/styles/`](src/styles)                      | The design system: tokens, primitives, lesson text ([`docs/design.md`](docs/design.md)) |
| [`src/lib/tables.ts`](src/lib/tables.ts)         | Picks each table's form (grid, stacked rows, or worked إعراب) at build time             |
| [`src/lib/reading.ts`](src/lib/reading.ts)       | Remembers the last lesson, the finished ones, and the practice marks                    |
| [`src/lib/blocks.ts`](src/lib/blocks.ts)         | Marks the recap, practice, sources, and example blocks at build time                    |
| [`src/lib/icons.ts`](src/lib/icons.ts)           | The site's icons, Phosphor Bold, as build-time data                                     |
| [`src/lib/offline.ts`](src/lib/offline.ts)       | Fingerprints every page and writes the service worker after the build                   |
| [`src/lib/card.ts`](src/lib/card.ts)             | Each page's share card: what it shows, and its fingerprinted file                       |
| [`src/fonts/`](src/fonts)                        | KFGQPC Naskh, unchanged, under its own license ([`NOTICE`](NOTICE))                     |
| [`src/components/`](src/components)              | The lesson path, the hero card, the lesson's sections, the lesson's end, and so on      |
| [`src/pages/`](src/pages)                        | The book's page, a page per part, chapter, and lesson, `404`, robots, sitemap           |
| [`scripts/check/`](scripts/check)                | The git guards for the commit email and forbidden terms                                 |
| [`scripts/opengraph/`](scripts/opengraph)        | Draws the share cards                                                                   |
| [`scripts/urls/`](scripts/urls)                  | Checks, after a deploy, that every page and card answers                                |

## Develop

You need [Bun](https://bun.sh) 1.4 or later.

```bash
git clone https://github.com/raaqimorg/ebana.git
cd ebana
bun install      # also turns on the git hooks
bun run dev      # http://localhost:4321
```

After you add, rename, move, or reorder a page, run `bun run opengraph` and commit the cards it draws. It needs Chrome, Brave, or Chromium, or `CHROME` set to one.

`bun run deploy` runs CI, publishes `dist` to Cloudflare Pages with Wrangler, and checks that every URL answers.

## Contributing

Report a problem or suggest a change with the [issue forms](https://github.com/raaqimorg/ebana/issues/new/choose). To change code:

1. Open an issue.
2. Fork the repo, and branch off `main`.
3. Run `bun run ci`.
4. Open a pull request into `main`, with `Closes #<issue>` in its description.

[`CONTRIBUTING.md`](.github/CONTRIBUTING.md) gives the full steps. [`AGENTS.md`](AGENTS.md) gives the layout and the rules, written for AI agents and useful to anyone.

## Contact

[Raaqim](https://raaqim.org) maintains Ebana.

| For                                                             | Use                                                                     |
| --------------------------------------------------------------- | ----------------------------------------------------------------------- |
| A problem or an idea                                            | The [issue forms](https://github.com/raaqimorg/ebana/issues/new/choose) |
| A security report, kept private ([policy](.github/SECURITY.md)) | **Report a vulnerability** on the repository's Security tab             |
| Anything else                                                   | contact@raaqim.org                                                      |

## License

The code is [MIT](LICENSE). [`NOTICE`](NOTICE) lists any third-party material and its terms. The code of conduct is adapted from the [Contributor Covenant](https://www.contributor-covenant.org) 2.1.

The book النحو الصغير belongs to its author, and the pages here are study notes that follow its outline. The KFGQPC Uthman Taha Naskh font is the King Fahd Glorious Quran Printing Complex's, used unchanged under its license.

<br>

<p align="center" dir="rtl">قَالَ رَسُولُ اللَّهِ ﷺ: «مَنْ يُرِدِ اللَّهُ بِهِ خَيْرًا يُفَقِّهْهُ فِي الدِّينِ»<br><sub>رواه البخاري (٧١)</sub></p>
