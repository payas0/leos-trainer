# Leo's Trainer

A Venn diagram practice app. It generates set-algebra challenges — `A ∪ B`,
`(A ∪ B)′ ∩ C` — and Leo shades the matching regions by clicking them. It
checks the answer, explains the solution step by step, and prints worksheets.

German and English, switchable at any time.

## Opening it

Double-click `index.html`, or:

```bash
open index.html
```

No build step, no server, no dependencies. It runs from disk.

## The three modes

**Practise** — a generated challenge, a clickable diagram, instant checking.
Wrong regions come back pink-hatched, missing ones blue-hatched, so the
mistake is visible rather than just counted. "Show steps" works the solution
inside-out, one diagram per sub-expression.

**Your own formula** — the same challenge, with a formula you wrote. Type an
expression and you get a blank diagram to shade, with the same check, steps
and answer buttons. Nothing is revealed until you ask: no pre-shaded answer,
no step-by-step until you press for it. Solve it or reveal it and any
equivalent formulas appear underneath — this is where De Morgan turns up.

Editing the formula starts a new challenge, but only when the meaning
actually changed, so typing a space does not wipe out what you have shaded.

**Worksheet** — pick a level and a count, print blank diagrams plus a
separate answer key. Only the sheet prints; the controls are left out.

## How to type a formula

Everything is on a normal keyboard. Formulas are shown in this form
throughout the app (the "Tastatur / Keyboard" notation mode), so anything on
screen can be copied out and typed back in.

| Written | Type | Also accepted |
|---|---|---|
| A ∪ B | `A u B` | `\|` `+` `oder` `or` `union` |
| A ∩ B | `A n B` | `&` `und` `and` |
| A̅ (complement) | `A'` | `A^c` `nicht A` `not A` `¬A` `~A` |
| A \ B | `A \ B` | `-` `ohne` `minus` `without` |
| A Δ B | `A xor B` | `Δ` `△` |
| U (universal set) | `U` | between two sets, `u` means union |
| ∅ | `{}` | `0` `∅` |

Spaces are optional — `(AuB)'nC` parses the same as `(A u B)' n C`.

Lowercase `u` between two sets is union; a standalone `U` is the universal
set. The parser decides from position, so both work without ambiguity.

## Notation modes

- **Schule / School** — `∪ ∩ \` with the complement as an overbar (A̅),
  matching what Leo's school uses. The bar does the grouping, so no brackets
  are drawn around what it covers.
- **Tastatur / Keyboard** — the typeable form above.
- **Wörter / Words** — operators spelled out, for when the symbols are still
  the hard part.

## Levels

| | Sets | Examples |
|---|---|---|
| 1 · Basics | 2 | `A ∪ B`, `A ∩ B`, `A̅` |
| 2 · Complements | 2 | `A∪B̅`, `A̅ ∩ B`, `A Δ B` |
| 3 · Three sets | 3 | `(A ∪ B) ∩ C`, `A ∖ (B ∪ C)` |
| 4 · Combined | 3 | `A∪B̅ ∩ C`, `(A Δ B) \ C` |

Within a level, challenges are deduplicated both by how they read and by
which regions they cover — two formulas with the same answer will not appear
on one worksheet. Levels 1 and 2 can repeat on long sheets: two sets only
have 14 non-trivial region combinations in total.

## How it works

The universe is split into regions by set membership — 4 regions for two
sets, 8 for three — and every expression evaluates to a bitfield over those
regions. That single representation gives checking (one comparison), the
step-by-step (each sub-expression is itself a set of regions), generation
(reject anything empty or full), and equivalence detection.

Clicks are resolved by distance-to-centre, so hit detection stays exact
where three circles overlap. Region fills are built from nested SVG masks.

## Files

```
index.html          markup
styles.css          risograph two-ink identity, light + dark, print rules
src/sets.js         AST, evaluation, formatting, parser, steps, equivalences
src/venn.js         SVG renderer and hit testing
src/generate.js     challenge banks and deduplication
src/i18n.js         German and English strings
src/steps-view.js   worked-solution renderer
src/worksheet.js    printable sheet and answer key
src/app.js          wiring
```

`sets.js` and `generate.js` have no DOM dependencies and can be exercised
directly under Node for testing.

## Publishing

The project is plain static files, so any static host serves it as-is —
no build step, no configuration.

### GitHub Pages

Create an empty repository on github.com (it must be **public** — Pages on
private repos needs a paid plan), then:

```bash
git remote add origin https://github.com/YOUR-NAME/leos-trainer.git
git push -u origin main
```

In the repository, go to **Settings → Pages**, set *Source* to "Deploy from
a branch", branch `main`, folder `/ (root)`, and save. The site appears at
`https://YOUR-NAME.github.io/leos-trainer/` within a minute or two. Every
later `git push` redeploys it.

Pages serves `index.html` from the root, which is exactly how the project is
laid out, so nothing needs changing.

### One file instead

```bash
node build.js
```

Writes `dist/leos-trainer.html` — the whole app inlined into a single file
that can be emailed, put on a USB stick, or dropped on any host. Only the
web fonts load from outside; without a connection it falls back to system
fonts and still works.

Printing worksheets needs a real tab, not an embedded frame. Opening the
page normally — locally or on Pages — is fine.
