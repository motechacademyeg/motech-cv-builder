# Mo Tech CV Builder

Fill in your details, watch the CV build itself, and print a clean PDF — in the browser, with no account and no server.

**[Live demo](https://motechacademyeg.github.io/motech-cv-builder/)** — or download the repo and open `index.html`.

---

## The problem

Ready-made CV templates are usually English-first and break Arabic, or they ask you to sign up and subscribe
to download a PDF, or they stamp a watermark. Someone with good experience ends up sending a CV that looks bad.

This tool lets you type your details, see the CV assemble instantly, and print it to A4 PDF.

## What it does

- **Live preview**: every keystroke lands in the sheet immediately.
- **Sections**: summary, experience (with bullet achievements), education, skills, languages.
- **Automatic ordering**: newest role first, and "currently working here" turns the end date into "now".
- **Arabic dates**: `2022-03` renders as "مارس ٢٠٢٢".
- **Completeness meter**: tells you what is missing before you send it.
- **Autosave on your device**: close the page, come back, your data is there.
- **A4 print styles**: margins and type are set, and the editor disappears when printing.

## Usage

1. Open the tool (it starts with sample data — edit it).
2. Fill in your details.
3. Press "Print / download PDF" and choose **Save as PDF**.

## Why print, not a one-click download?

Arabic in a PDF has to be shaped and carry a full Arabic font. The browser does that better than any code I would write here,
so export goes through the print dialog ("Save as PDF"). The result is a real A4 PDF with selectable, searchable text.

## Tests

```bash
node --test
```

14 tests on Node's built-in runner: whitespace cleaning, list splitting, dates to Arabic months and Arabic digits,
the time range (including "now"), model normalization dropping empty rows, splitting a language from its level,
building `tel:`, `mailto:` and `https:` links, HTML escaping, readiness rules, the completeness percentage,
file-name cleaning, and sorting experience newest first.

Beyond the tests: I printed the page myself with Chrome's Print to PDF and opened the output with `pdfinfo`, `pdftotext`,
and a rendered image — one A4 page, Arabic visible and correct, and the text is inside the file.

## Project layout

```
index.html     UI + print styles
app.js         Model, preview, autosave, print
cv.js          Pure logic: normalization, dates, links, completeness
cv.test.js     Tests
```

## Honest notes

- **No one-click PDF download**: export goes through the print dialog ("Save as PDF"). That is deliberate, so Arabic is shaped correctly — and the page says so.
- **One CV design**: one clean layout, not ten templates. Fixed colours and type so the result stays sharp.
- **Data stays in your browser** (localStorage). No server, no backup — clearing browser data loses it.
- No Word export, no multiple templates, no photos.

## License

MIT.

## Contributing

Issues are welcome. Run `node --test` before a pull request.

**All tools in one place:** [Mo Tech tools hub](https://motechacademyeg.github.io/motech-tools/)

---

Part of the [Mo Tech tools program](https://github.com/motechacademyeg) — free, open-source tools for Arabic content.

**العربية:** [README.md](README.md)
