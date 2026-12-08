# Content

This is the standard for the book in `content/`. The build enforces each rule marked **(build)**: `src/content.config.ts` checks the frontmatter, `src/lib/outline.ts` checks the folders, and `src/lib/interface-text.test.ts`, in `bun run ci`, checks for tashkeel in titles, headings, and table headers.

## The book

`content/index.md` names the book whose outline the site follows **(build)**. The site takes only the outline, never the book's text, and the footer credits it on every page:

```markdown
---
title: النحو الصغير
author: سليمان العيوني
---
```

Both fields are required, and no other field is allowed **(build)**. It has no body.

## Parts and pages

A folder in `content/` is a part (or a chapter, or a section: any level that holds others), and a Markdown file is a page.

- Every name starts with its order, a dash, then its link: `2-al-kalam`, `1-al-mubtada-wa-al-khabar.md` **(build)**. Use Latin digits, and lowercase Latin words joined by dashes, transliterated from the Arabic title.
- Siblings never share a number or a link **(build)**.
- Every folder has an `index.md` with its `title` **(build)**, and holds at least one page **(build)**.
- A folder's `index.md` may have a body. Its page shows the body above the outline of what it holds.
- Every folder and page has a share card in `public/opengraph/`, named by a fingerprint of its title and its place in the book. After you add, rename, move, or reorder one, run `bun run opengraph` and commit the cards it writes **(build)**. It needs Chrome, Brave, or Chromium, or `CHROME` set to one.

A page's frontmatter has a `title` and an optional `description` for search engines, and nothing else **(build)**. Without a `description`, the page's opening paragraph is its description:

```markdown
---
title: كان وأخواتها
---

## أنواعها

...
```

The layout prints the title as the page's heading, so the body starts at `##`.

## What goes in

The book is the map, not the limit. A page explains its topic so a student can understand it and use it.

- Keep the book's structure. A folder is a division the author made, in the author's order. Keep every title, every topic, and the order of the book's sub-topics on a page.
- Keep the author's terms.
- Explain beyond the book. Add what a student needs to use the topic, inside the page's topic: examples, a worked إعراب, a comparison, a common mistake.
- Write in your own words, in clear modern Arabic. Never copy the book's text or a source's text.
- One page is one topic a student can read in a sitting.

### Sources

- Every fact needs two independent sources. A fact is a rule, a definition, a sign, a condition, an exception, a term, or the إعراب of an example. A count ("seven words"), a gloss of a term, a test question, and a framing sentence ("students often get this wrong") are facts too.
- What the book says is a fact too. The book counts as one source, so each fact from it needs a second one.
- Independent means two different works by different authors. These count as one source: the same book on two websites, two pages of one site, a commentary and the text it explains, and a page that copies another.
- A source counts only when you have opened it and read the sentence that states the fact. Never write from memory.
- A fact with one source stays off the page. If that leaves a topic thin, keep it thin.
- Prefer an example that a source gives. Analyze an example of your own only by a rule that two sources state.

### The shape of a page

1. An opening paragraph before the first heading: a plain definition of the topic.
2. The book's sub-topics as `##` headings, in the book's order. Under each: the rule, then examples.
3. A worked إعراب in a table: the word, its role, its sign.
4. Where it helps: a small comparison table, and the mistakes students make.
5. `## خلاصة`: the page in a few lines, as a list. The site shows it as a recap card.
6. `## تدرب`: a few questions, each a `<details>` whose `<summary>` is the question and whose body is the answer. A question applies a rule the page states to an example a source gives, or to your own example by that rule. Its answer adds no fact the page does not already state and source.
7. `## المصادر`: the sources the page used. Each line gives the author, the title as a link to the passage, and the section.

Use the Markdown the reading style covers: `##` and `###` headings, paragraphs, lists, bold, emphasis, block quotes, tables, and the `<details>` questions under `## تدرب`:

```markdown
## تدرب

<details>
<summary>في «صار الماء جليدا»: ما اسم صار، وما خبرها؟</summary>

«الماء» *اسم صار*، مرفوع، وعلامة رفعه الضمة. و«جليدا» *خبرها*، منصوب، وعلامة نصبه الفتحة.

</details>
```

### What the site reads from a page

- A title, a heading, and a table's header row carry no tashkeel: the site sets them in the interface face. Tashkeel belongs in the reading text, the examples, and the table cells. **(build)**
- The three closing headings must read exactly `خلاصة`, `تدرب`, and `المصادر`, at level 2, each followed directly by its list or its questions. The site finds them by that text.
- A table whose last header cell is `إعرابها` is drawn as a worked table.
- The recap is drawn as a card. The sources are drawn closed, under a row that shows their count and opens on a tap.
- A paragraph that starts with `**نحو:**` is drawn as an example. The same lead-in later in a paragraph is drawn as a small label, and the paragraph stays a paragraph.
- Add vowel marks only to the words the lesson is about, so the marks themselves point at them.
- Point with emphasis, `*word*`, which the site highlights in pale yellow, and never with bold. Mark what the reader must take away, and only that: a term in the sentence that defines it, unless a heading already names it; the sign after «علامته» and the ruling after «حكمه»; the clause of a rule or an exception that decides the case; in an example, the word it is about, when the page names it in the next column or the next sentence; and in a practice answer, the verdict, or the reason when the question asks why. Mark nothing in a heading, a question's `<summary>`, the recap, or the sources, and nothing in a list or a column where every item would be marked.
- Keep bold for a label that ends in a colon (`**علامته:**`, `**من ألفاظه:**`), a numbered rule's head (`**١. المطابقة.**`), and `**نحو:**`.
- Never split a word whose letters join: mark the whole word (`*بزيدٍ*`), or start after a letter that does not join the next one (`و*عمرٌو*`).
- Set a rule apart with a block quote (`>`), not by bolding a sentence, so no sentence in the body is as loud as a heading.
- The site prints a reading time from the page's word count. Nothing in the frontmatter sets it.

A table with two columns stays a grid. On a narrow screen a wider table is drawn as stacked rows: the first cell is the row's title, and every other cell carries its column's header, beside its value or, when large text leaves no room, above it. A worked table is drawn word by word, with each sentence as a group heading. Nothing scrolls sideways. Leave a first-column cell empty to continue the group above it.
