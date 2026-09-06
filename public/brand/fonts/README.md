# Futura Medium

The brand face. Futura is a licensed commercial typeface and cannot be
redistributed, so the file is not in this repository.

To install it, put the web build here as:

    public/brand/fonts/futura-medium.woff2   (weight 500)
    public/brand/fonts/futura-book.woff2     (weight 400, optional)

Nothing else needs changing. `src/app/globals.css` already declares the
`@font-face` rules that point at these paths, and each one lists `local()`
first, so a visitor who has Futura installed on their machine uses theirs.

Until the files are present the browser silently falls through to the next
family in the stack — Jost, the geometric sans drawn as a Futura substitute,
which is bundled and self-hosted. The site is typeset correctly either way;
adding the licensed files simply upgrades every visitor to the real face.
