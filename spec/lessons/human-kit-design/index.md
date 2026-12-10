# Lessons from human-kit design (planned work)

## Summary

A review on 2026-12-10 of [human-kit/design](https://github.com/human-kit/design) (MIT, commit `c36f94f`, created
2026-11-20): 59 styled Svelte 5 components on top of [human-kit UI](../human-kit-ui/index.md), which a CLI copies into
a SvelteKit and Tailwind CSS v4 project (`npx @human-kit/design add button dialog`), shadcn style. It is the styled
layer, so it compares with Lily's 65 themes and the example apps, not with the headless catalogs. Most of its look is a
matter of taste. Four of its rules are not, and Lily's themes miss them: hover styles only where a pointer can hover, a
density that the person or the page can force, a contrast check of translucent colours and of fills that carry a value,
and a test of popups opened inside a modal. Nothing here is built yet.

## Scope

### In scope

The five items below, in priority order, each with a check.

### Out of scope

- **A copy-in CLI and registry.** Lily already serves a machine manifest per component, `/r/{slug}.json`, from
  `bin/generate-api-docs`, and ships versioned npm packages. A shadcn-compatible `add` command is a separate decision, as
  in [coss-ui](../coss-ui/index.md) item 4; nothing new here.
- **Tailwind, `tw-animate-css`, `cn()`.** Lily's themes are plain CSS with no framework ([theme.md](../../../AGENTS/theme.md)).

## What Lily declines, and why

- **A bundled font.** `init` adds the Geist faces through `@fontsource-variable` (about 150 KB) unless `--no-font` is
  passed. Lily names a font stack and never ships the font ([visual-identity.md](../../../AGENTS/visual-identity.md)).
- **`Morph`**, a wrapper that animates layout changes inside it (off under reduced motion). Animation is the example
  layer's choice; at most a recipe in [docs/patterns/motion](../../../docs/patterns/motion/index.md).
- **A focus ring drawn on `data-focus-visible`** instead of `:focus-visible`. It needs the script-set modality of
  human-kit UI; Lily keeps the native pseudo-class (see [human-kit-ui](../human-kit-ui/index.md), declined list).
- **24 px controls under a mouse.** human-kit's compact size meets WCAG 2.5.8 (AA, 24 px) only. Lily targets AAA, so a
  compact density in Lily must still meet 2.5.5's 44 px where the pointer is coarse (item 2).

## The five items

### 1. Contrast of every value-bearing fill and translucent colour (high)

`registry/scripts/check-contrast.ts` holds the theme's colour pairs in light and dark: text at 4.5:1, and at 3:1 the
focus ring, a progress fill on each surface it sits on, a badge's dot on its tint, and an icon that only decorates. A
translucent token, `oklch(L C H / A)`, is blended over each ground it can rest on and judged on the worst. Lily's
`bin/check-theme --contrast --gate` checks text pairs and, among non-text pairs, only the focus ring; `themes/light.css`
holds 44 `rgba()`, alpha or `transparent` values that the check does not blend.

- **Deliverable:** add the non-text pairs that WCAG 1.4.11 needs to identify a control or read a value: a text field's and
  a checkbox's border, a `progress` and `meter` fill and its track, a `switch` thumb on its track, a selected
  `segment-group` item. Blend a translucent value over each surface it can sit on and gate the worst.
- **Rule:** gated in the light and dark themes, reported for the other 63, as today.
- **Check:** `bin/check-theme --contrast --gate` fails a planted 2.5:1 field border.

### 2. A density that the page can force (medium)

human-kit is compact under a mouse and grows for a finger on `(pointer: coarse)`, as Lily's "Coarse pointer targets"
section does. It adds `data-density="compact"` or `data-density="touch"` on `<html>` or on any element, the nearest
one winning, so a laptop with a touch screen, or a person who wants larger targets, can force the touch sizes. Every
height comes from a few variables (`--row-height`, `--control-height`), so a row, a control and a field change together.

- **Deliverable:** the same switch in the themes' shared section: `data-density="touch"` forces the 44 px targets
  anywhere, and `compact` is ignored under a coarse pointer (AAA, see above). A **Density** choice in the settings
  picker is a later, separate task.
- **Check:** `bin/check-theme` pins the shared section in all 65 themes; an example-app test measures a button in each mode.

### 3. Hover only where a pointer can hover (medium)

human-kit's `hovered` variant applies only under `@media (hover: hover)`: on a phone a tap leaves the hover state behind,
"a grey that nothing explains". None of Lily's 65 themes guards hover this way; `themes/light.css` has 25 bare `:hover`
rules.

- **Deliverable:** wrap the themes' `:hover` rules in `@media (hover: hover)`, keeping their `:focus-visible` twin
  outside it, so the hover-and-focus parity rule in [accessibility.md](../../../AGENTS/accessibility.md) still holds.
- **Check:** a `bin/check-theme` rule fails a `:hover` selector outside the query; an example-app test with
  `hasTouch` taps a button and finds no hover style.

### 4. Popups opened inside a modal (medium)

`docs/e2e/overlays-in-modal.e2e.ts` opens a select, a menu and a popover from a field inside a dialog and a drawer, and
checks that their options are not inert and a click on one does not close the modal (a real product met it). Lily's popups
use the Popover API inside a native `<dialog>`, which should be safe in the top layer, but no test proves it.

- **Deliverable:** one composed page per example app with a `dialog` and a `drawer` holding `select`, `combobox`,
  `dropdown-menu`, `popover`, `tooltip` and `date-time-picker`; a Playwright spec that operates each with keyboard and
  pointer and checks the modal stays open and focus returns inside it.
- **Check:** the spec in each app's e2e suite.

### 5. Every part a documented usage needs is present (low)

The CLI test checks that `add` copies every part that an item's documented usage imports. Lily's analogue: a generated
usage example must name only components that exist in that catalog (Web Components covers 639 of 674).

- **Deliverable:** verify `bin/generate-examples` already enforces this; if not, a `--check` that fails on a usage
  example naming a component its framework lacks.

## Smaller notes

- Tokens named for their use (`canvas`, `surface`, `ink`, `line`) on a few fixed OKLCH lightness steps, with dark mode
  redefining the same tokens, match Lily's colour-pair rule. Lily's theme tokens are hex in DTCG; no change.
- A control drawn with a 1 px shadow ring instead of a border keeps every control the same height. Under
  `forced-colors: active` a shadow disappears, so a theme that copies it must keep a transparent border too.
- The code is MIT. Copy nothing without its notice; these items are ideas, written fresh.

## Limits of the review

The repository was read at `c36f94f` (2026-12-10): the README, the theme, the contrast script, the density helper, the
`Morph` component and the three end-to-end tests. The docs site and the CLI were not run.
