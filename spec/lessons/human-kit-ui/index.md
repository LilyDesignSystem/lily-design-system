# Lessons from human-kit UI (planned work)

## Summary

A review on 2026-12-10 of [human-kit/ui](https://github.com/human-kit/ui) (`@human-kit/ui` 1.12.2, MIT, commit
`a8300cb`), about 45 headless, accessible components for Svelte 5 by Agustin Delgado. It is the closest peer Lily has
reviewed: headless, WAI-ARIA APG patterns, `data-*` state, right-to-left arrows, a dev warning for a missing name, a
coverage floor, a benchmark harness with committed baselines. Lily is ahead on reach (674 components, ten catalogs,
native `<dialog>` and Popover API, 64 label packs with no fallback language, 100% coverage, WCAG 2.2 AAA). human-kit is
ahead on how it **tests** the behaviour: every component test runs in a real browser, 42 server-render tests and 17
hydration tests guard SvelteKit, and a written focus-state contract says where focus goes on every way an overlay can close.
Those are the lessons. Nothing here is built yet. The styled companion is reviewed in
[human-kit-design](../human-kit-design/index.md).

## Scope

### In scope

The eight items below, in priority order, each with a check.

### Out of scope

- **Catalog parity.** human-kit's list is mostly in Lily under other names (`number-input`, `pin-input-div`,
  `time-picker-input`, `transfer-list`, `tree-nav`, `toast`, `context-menu`). Do not add components to match it.
- **Its API shape.** Namespaced parts (`Switch.Root`, `Switch.Thumb`) differ from Lily's flat PascalCase names fixed by
  the suffix table in [components.md](../../../AGENTS/components.md).

## What Lily declines, and why

- **Built-in English fallback strings.** `internal/localized-strings.ts` holds labels in six languages and returns
  English when no locale is set. Lily ships no default text ([internationalization.md](../../../AGENTS/internationalization.md));
  its packs never fall back to another language.
- **A scripted modal.** human-kit's Dialog and Drawer are `role="dialog"` elements with `aria-hidden` on the rest of the
  page, a focus trap and a layer stack. Lily's modal overlays open a real `<dialog>` with `showModal()`, which makes the
  page inert natively ([headless.md](../../../AGENTS/headless.md)). Keep native.
- **`@floating-ui/dom` for placement.** Lily's themes place popups with CSS anchor positioning and the components add no
  runtime dependency.
- **`role="application"` on a chart.** human-kit's chart plot is `role="application"` with roving focus over the points.
  That role switches a screen reader out of its reading mode for the whole chart, which the APG advises against for
  content that is mainly read. Lily keeps the graphic as `role="img"` with a sibling data table (the chart pattern in
  components.md). Item 7 looks at point-by-point exploration without that role.
- **`data-focus-visible` set by script.** Lily's themes draw focus with native `:focus-visible`, and logical focus
  (`aria-activedescendant`, grid cells) with `data-active`. A second, script-set focus state is more to keep in step.
  Item 2 takes only the restore rules from the contract, not the attribute.

## The eight items

### 1. Component tests in a real browser (high)

human-kit runs its whole unit suite in Vitest browser mode on Playwright Chromium, one file at a time, with the locale
fixed to `en-US` and the zone to `UTC` (a machine set to en-GB wrote dates day first and failed only there). Lily's
headless suites run in jsdom, where `showModal()`, `showPopover()`, `:focus-visible`, layout and the top layer are
missing or stubbed; the picker that froze at `aria-expanded="true"` was invisible to jsdom and bUnit.

- **Deliverable:** a browser-mode project for the Svelte headless overlays and focus components first (`dialog` family,
  `popover` family, `combobox`, `date-field`, `data-grid`, `tabs`, `menu`), running the real native path, not the
  fallback; then the same for React.
- **Rule:** pin the browser's locale and time zone in the config, and add a second run in a right-to-left locale and a
  non-UTC zone (for example `ar` and `Asia/Kolkata`), so a test that depends on the machine fails everywhere, not only on
  one laptop. Run files serially if focus tests flake across iframes, and say why in the config.
- **Check:** a `bin/ci` job, described in [spec/testing](../../testing/index.md); each test proved to fail with its
  behaviour removed.

### 2. Where focus goes when an overlay closes (high)

human-kit's `FOCUS_STATE_CONTRACT.md` names each close reason and the result: Escape, a close button or a script
returns focus to the trigger; a press outside on a focusable element leaves focus there; a press outside on nothing
focusable, where focus fell to `<body>`, returns it to the trigger, "without it a keyboard user has nowhere to continue
from"; scroll and focus-out leave it.

- **Deliverable:** the same table in [the popover spec](../../../components/popover/spec/index.md) and each popup and overlay `AGENTS.md`, after
  checking in Chrome, Firefox and Safari what the Popover API's light dismiss and `<dialog>` close do with focus in each case.
- **Rule:** fix only the case the platform gets wrong (expected: light dismiss on an empty area leaves focus on `<body>`).
- **Check:** a browser test per reason for `popover`, `dropdown-menu`, `context-menu`, `dialog`.

### 3. Server-render and hydration tests (high)

human-kit renders components on the server (`vitest.ssr.config.ts`, a `renderOnServer` browser command) and hydrates
them in the browser (17 `*hydration*` tests: children that swap, late props, checkable state). Lily's Svelte headless
has none, yet SvelteKit, Next and Nuxt consumers render on the server.

- **Deliverable:** a generated test per Svelte component: render with `svelte/server`, hydrate the HTML, and assert no
  hydration mismatch, the same markup, and no browser API touched at module load. Then React with `renderToString` and
  `hydrateRoot`.
- **Check:** joins the coverage gate; a planted `window` read at module top fails it.

### 4. Overflow navigation without a layout shift (medium)

human-kit's `overflow-row` runs a small inline script right after the server's markup, measures before the first paint,
and writes inline `display` values, so the row never shows every item and then folds. Lily's
[shared/overflow-navigation.ts](../../../shared/overflow-navigation.ts) is progressive enhancement: the list wraps, then
the script folds items into "More" after hydration, a visible jump (Cumulative Layout Shift).

- **Deliverable:** measure the shift on the example apps; if it is above 0.1, adopt a pre-paint measure or a CSS-only
  first state (for example one line with `overflow: clip` until measured).
- **Check:** a Playwright test reads the layout-shift entries on first load.

### 5. One shared live region (medium)

human-kit's `primitives/live-announcer.ts` makes one polite `role="status"` region per document, at the end of
`<body>`, on the first announcement, and waits 100 ms before the first message, because a region that appears with its
text is often not read. A region per component put `role="status"` inside `tablist` and `menu` and failed axe
`aria-required-children`.

- **Deliverable:** audit Lily's components that render their own `aria-live` or `role="status"` and can sit inside a
  composite widget (`clipboard-copy-button` in a `tool-bar`, a pending `button` in a `tab-bar`). Where one can, offer a
  shared announcer in `shared/` whose text is always the consumer's.
- **Check:** an axe test with each in a `tool-bar` and a `menu`.

### 6. Focus after a move in `transfer-list` (medium)

human-kit says where focus goes after a move, because the rows the user was on stop existing: it stays on the move button
while that button still has work, else it follows the items. Lily's `components/transfer-list/AGENTS.md` says nothing
about focus after a move.

- **Deliverable:** the rule in its AGENTS.md "Keyboard" section and in every catalog. **Check:** a test per catalog.

### 7. Point-by-point chart exploration, decided (low)

human-kit charts are one tab stop, the arrows move over the points, and each point is named with all its values. Decide
whether Lily offers this as a recipe on top of the data table, without `role="application"` (for example a focusable
`<table>`-backed list of points, or `role="graphics-document"` with focusable `graphics-symbol` points). Record the
decision beside the chart pattern in [compositions.md](../../../AGENTS/compositions.md) with a screen-reader test plan.

**Decided 2026-12-13 (tasks.md P75-T7): a recipe on the data table, no new role.**

- No `role="application"`: it turns off a screen reader's reading mode for the whole chart, for content that is mainly
  read.
- No focusable points inside the graphic: it is `role="img"`, whose descendants are presentational, so a focusable point
  would lose its name and role (axe reports focusable presentational content).
- Not `graphics-document` / `graphics-symbol`: the Graphics ARIA roles are not relied on until screen-reader support is
  checked in the test plan below.
- The chart pattern's sibling data table is the stepping surface. Its rows take a roving tab stop (one Tab into the
  table; Up and Down move a row, Home and End to the first and last), each row read with its column headers, so every
  value of a point is heard together. The focused row sets `data-active` on its point in the graphic, which the
  consumer's CSS highlights, so a sighted keyboard user sees the point too (hover and focus parity).
- Screen-reader test plan, VoiceOver with Safari, NVDA with Firefox and JAWS with Chrome: (1) the graphic is announced
  once, by its label; (2) the table is one tab stop; (3) the arrows move a row and each row is read with its headers;
  (4) the screen reader's own table commands still work, and reading mode stays on for the rest of the page; (5) the
  highlighted point follows the focused row; (6) at 320px and 400% zoom the table scrolls inside its own labelled region.
  Follow-up: P75-T7a builds the recipe and its browser test.

### 8. Benchmarks of scrolling, not only rendering (low)

human-kit's [BENCHMARKS.md](https://github.com/human-kit/ui/blob/main/BENCHMARKS.md) drives a table page with Playwright
and records frame pacing, dropped frames and the blank share of the viewport while scrolling, with CPU profiles and
committed baselines. Lily's benchmarks time pure logic and Svelte rendering in jsdom. Add a scrolling scenario for
`data-grid` with 10,000 rows only when Lily adds row virtualization; until then record the row count at which scrolling
drops frames, in [BENCHMARKS.md](../../../BENCHMARKS.md).

## Smaller notes

- human-kit writes every reader-facing sentence in ASD-STE100 Simplified Technical English (20 words per instruction, no
  synonyms). Lily's plain style is close; no new rule.
- A dev warning for props that a parent part controls (`internal/strict-props.ts`) is a fit for a namespaced API, not for
  Lily's flat one.
- The code is MIT. Copy nothing without its notice; these items are ideas, written fresh.

## Limits of the review

The repository was read at `a8300cb` (2026-12-10): the README, CONTRIBUTING, the focus contract, the RFCs, the test
configs and the primitives listed above. The docs site and the released package were not run, and no claim is made about
their behaviour beyond the source read.
