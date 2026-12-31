## Responsive design principles rules

Lily is headless: the components ship no CSS, so responsive behaviour is decided in the themes and in the consumer's
CSS. These rules bind the 74 `themes/`, the example apps' stylesheets, and any CSS the maintainers write.
Full topic: [spec/responsive/index.md](../spec/responsive/index.md).

### Rules

- **Mobile first** (for new CSS; the existing themes are desktop-first, see the topic). The base rules are the narrow layout. A query adds width (`min-width`), it does not take it away.
- **Intrinsic sizing before breakpoints.** Reach for `minmax()`, `min()`, `clamp()`, `flex-wrap` and `auto-fit` first. Add
  a breakpoint only when the layout genuinely changes (a sidebar appears, a table becomes a list), not to nudge a size.
- **Breakpoints in `rem`, never `px`**, so they follow the viewer's font size. The themes use `48rem`.
- **Container queries for components, viewport queries for page shells.** A card, summary list or data table cares
  about the space it is given, not the window; `grail-layout` and the page header care about the window.
- **Logical properties** (`inline-size`, `margin-inline`, `padding-block`, `inset-inline-start`) so right-to-left needs no
  second stylesheet.
- **Never `width: 100vw` on `body` or a full-width block.** It includes the scrollbar and adds a horizontal one. Use
  `inline-size: 100%` or no width at all.
- **Reflow.** No horizontal scrolling at 320 CSS pixels wide (WCAG 1.4.10), and text that still works at 400% zoom (1.4.4).
  A wide table or code block scrolls inside its own labelled, focusable region; the page does not.
- **Table headers keep whole words.** The themes give header cells `overflow-wrap: break-word` and data cells
  `anywhere`: `anywhere` also shrinks a cell's minimum width to one letter, so a table that sizes its own columns split
  one-word headers ("Patie/nt"). A table whose whole-word headers are wider than a narrow screen goes in a
  `horizontal-scroller`, the labelled, focusable region the reflow rule asks for; never let the page scroll instead.
- **Clinical values are never split.** A `<time>`, a `<data>` and the clinical view components keep their words and numbers whole in
  a data cell, and inside a `horizontal-scroller` every data cell does. From 48rem every data cell does too; on a narrower screen a
  plain number in a cell outside a scroller can still break, so put a clinical table in a scroller, and its times in `<time>`.
- **The author never sets text below `1rem`; a reader may choose smaller for themselves** (tasks.md P96-T40). No author rule,
  default or density scope puts text under `1rem`, and text is never sized in `vw` alone; fluid values are for spacing, not text.
  A person who wants extreme density chooses a smaller size through the `text-size-picker` (its steps go down to `tiniest`, 50%,
  8px on a 16px browser), and that choice is kept per person, never the default. Clinical values (`<time>`, `<data>` and the
  clinical view components: doses, units, dates, identifiers) have a `0.75rem` (12px) floor whatever size is chosen, set by the
  themes, because a misread dose or decimal point causes harm. Browser zoom must always enlarge text: no `maximum-scale` or
  `user-scalable=no` in a viewport `<meta>`, and no `px` font size on the root (`bin/check-text-zoom`).
- **Text expansion.** Layouts must survive labels 30 percent longer than English (Welsh runs 20 to 30 percent longer); the sweep tests it at 320px.
- **Touch and hover are queries, not guesses.** Use `(hover: none)` and `(pointer: coarse)`, never a viewport width, to
  decide on target size or hover-only affordances. Every `:hover` rule in the themes sits inside `@media (hover: hover)`, its
  `:focus-visible` twin outside, because a tapped control keeps `:hover` and the style would stick; `bin/check-theme`
  rule 21 fails a bare `:hover`. The themes' shared "Coarse pointer targets" section sizes targets by the query: under `(pointer: coarse)` interactive hooks are at least 44 by 44 CSS pixels (WCAG 2.5.5), inline links in text excepted.
- **Target size and density are two attributes** ([spec/responsive](../spec/responsive/index.md#density-and-target-size-2026-12-17-tasksmd-p96-t34)). Hit-area size
  is `data-target-size`: `data-target-size="minimum"` gives every interactive hook WCAG 2.5.8's 24 by 24 and
  `data-target-size="enhanced"` 2.5.5's 44 by 44, whatever the pointer. Spacing density is `data-density`, seven values,
  densest first: `data-density="highest"` (24px targets), `data-density="higher"` (28px), `data-density="high"` (the
  staff editor: 16/24 body, 32/38 h1, 14/20 small, 40px buttons, 32px for a button that itself carries it, a 24px checkbox),
  `data-density="normal"` (the theme's own, also to reset a region inside another), `data-density="low"` (44px, a 40px
  checkbox), `data-density="lower"` (48px) and `data-density="lowest"` (56px, 1rem between targets, WCAG 1.4.12 text
  spacing; for hand mobility, eye and cognitive disorders). Always write a value with its attribute: `data-density="high"`
  is denser, not taller. The nearest value of each attribute wins (`@scope`). Every level keeps the 44px coarse-pointer floor
  except `data-density="highest"`, an adopter's opt-in for a stylus or a mouse on staff tools that gives up AAA 2.5.5 and is
  never below 24px; never use it on public pages. `data-density="compact"` and `data-density="touch"` are deprecated aliases
  of `data-density="high"` and `data-target-size="enhanced"` until 1.0. Dense levels set only the `--lily-button-*`
  variables, never a size (rule 28); rules 22 and 30 keep the floors and bounds.

### Forbidden in the headless layer

Everything above is CSS, so none of it appears in a headless component: no media queries, container queries, `vw`/`vh`
units or breakpoint literals (see [theme.md](theme.md)). A component may expose a prop that the consumer's CSS reads
(for example a `data-*` attribute), never a size.

### Checks

- Each example app's responsive sweep asserts no horizontal overflow at its widths ([spec/testing](../spec/testing/index.md)).
- `bin/test` fails when this file or its topic is missing.
