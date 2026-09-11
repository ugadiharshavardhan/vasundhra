# Brand fonts

Declared in `src/app/globals.css`. Futura Medium sets titles, headings,
navigation, labels and buttons, and the whole admin portal. Baskerville
sets descriptions, running text and form fields.

| File | What it is | Used for |
| --- | --- | --- |
| `futura-medium.woff2` / `.woff` | Futura Medium BT | Futura at weights 400–500 |
| `futura-bold.woff2` / `.woff` | Futura Bold BT | Futura at 600–700 |
| `futura-book.woff2` / `.woff` | Futura Book BT | not referenced by the app (kept for the book) |
| `baskerville-regular.woff2` / `.woff` | Baskerville Normal | Baskerville at 400–500 |
| `baskerville-italic.woff2` | Baskervville Italic (ANRT) | Baskerville italic |
| `baskerville-bold.woff2` / `.woff` | Baskerville Bold | Baskerville at 600–700 |

Futura is a licensed commercial typeface; keep these files to this site.
Baskervville Italic is under the SIL Open Font License 1.1 — see
`OFL-Baskervville.txt`, which has to stay next to it.

## Before replacing a file

Check that it is what its name says, and that Chrome will accept it:

- `futura-medium.woff2` and `futura-book.woff2` were once both a copy of
  **Jost**, a Futura look-alike. Nothing showed it while the `.woff` was
  listed first; the archival book, which asks for the `.woff2`, drew in
  Jost for anyone without Futura installed.
- `baskerville-italic.woff` was an **upright bold**, not an italic, and its
  character map had `language = 1` on a Windows subtable. Chrome's OpenType
  Sanitizer rejects that ("OTS parsing error: cmap: language id should be
  zero"), so the font never loaded. It was repaired and is
  `baskerville-bold` now.

The sanitizer Chrome uses is available as `pip install opentype-sanitizer`;
`python -m ots <file>` prints nothing when a font is acceptable.

The `@font-face` rules deliberately have no `local()` sources: with them,
a visitor's own "Futura" or "Baskerville Old Face" drew the site instead of
these files, so it looked different on every machine.
