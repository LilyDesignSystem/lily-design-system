---
name: lily-design-system-angular-helpers-skill
description: Use when someone asks how to install or import Lily Design System's Angular picker helpers (theme-picker, locale-picker, text-size-picker, motion-picker, share-picker, search-picker, link-picker, menu-picker, settings-picker, time-zone-picker, date-time-picker, picker-bar, and the grid-like and editor packages), wants the Angular-specific usage idiom (standalone components, signal inputs/model, `$any($event.target).value` template casts), or needs to know how the helpers differ from plain Angular headless catalog components.
license: MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause OR OGL-UK-3.0 OR CC-BY-SA-4.0 OR CECILL-B
---

# Lily Design System™ — Angular helpers usage

The Angular helpers are opinionated Angular 20 components, each its own
top-level subproject `lily-design-system-angular-{package}/` since
2026-10-10 (before that, one `lily-design-system-angular-helpers` catalog;
`bin/list-helper-packages angular` lists them), that sit alongside
[`@lilydesignsystem/angular-headless`](../lily-design-system-angular-headless-skill/).
Where a headless catalog component is a pure markup primitive with no
lifecycle, each helper owns one complete interaction end to end. Each
helper is its own npm package, named `lily-design-system-angular-<name>`:

```sh
pnpm add @lilydesignsystem/angular-theme-picker
pnpm add @lilydesignsystem/angular-locale-picker
pnpm add @lilydesignsystem/angular-text-size-picker
pnpm add @lilydesignsystem/angular-motion-picker
pnpm add @lilydesignsystem/angular-share-picker
pnpm add @lilydesignsystem/angular-date-time-picker
```

## The first six helpers and their contracts

Most helpers own a **user preference** — selection + DOM application +
optional persistence. `share-picker` owns an **action** instead, and
`date-time-picker` owns a **form value**; neither applies anything to the
document nor persists anything.

| Helper             | Applies                                                                                                                                             | Persists                                                                     |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `theme-picker`     | Swaps a managed `<link>` stylesheet href and sets `data-theme` on the document root.                                                                | Optional `localStorage`.                                                     |
| `locale-picker`    | Sets `lang` (BCP 47) and `dir` on the document root. No translation.                                                                                | Optional `localStorage`; optional `navigator.language` first-visit fallback. |
| `text-size-picker` | Sets `data-text-size` on the document root; consumer CSS maps values to sizing.                                                                     | Optional `localStorage`.                                                     |
| `motion-picker`    | Sets `data-motion` on the document root. Initial value defers to `(prefers-reduced-motion: reduce)` **unconditionally**, not behind an opt-in flag. | Optional `localStorage`.                                                     |
| `share-picker`     | Nothing — opens the native share sheet where available, else a disclosure of consumer-supplied destinations plus copy-to-clipboard.                 | None.                                                                        |
| `date-time-picker` | Nothing — it holds a form value: a typeable text field plus an APG date-picker dialog trigger.                                                      | None.                                                                        |

## Two markup shapes

- **The four preference helpers** (`theme-picker`, `locale-picker`,
  `text-size-picker`, `motion-picker`) share one shape: an icon button that
  opens a WAI-ARIA APG listbox. Root `<div class="{helper} {class}">`
  containing a hidden input for form participation, a
  `<button class="{helper}-button" aria-haspopup="listbox" aria-expanded
aria-controls>` whose only content is an `aria-hidden` icon (a bundled inline SVG since 2026-09-16), and a
  `<ul class="{helper}-list" role="listbox" hidden>` of
  `<li role="option" aria-selected>` options.
- **`share-picker`** is a disclosure of real `<a>` links plus a copy
  `<button>`, not a listbox — its destinations are navigation, so
  `role="menuitem"` would strip middle-click and open-in-new-tab.
- **`date-time-picker`** pairs a typeable text field with its own icon
  button trigger, opening an APG date-picker dialog — the one helper that
  is a form control rather than a page-header control, so the "single
  glyph, smallest footprint" reasoning behind the other five's trigger
  shape doesn't apply to it.

## The Angular-specific idiom

All six helpers follow the same Angular conventions as
`@lilydesignsystem/angular-headless`:

- **Standalone components**, no NgModules.
- **Signal-based inputs/outputs** — `input<T>()`, `input.required<T>()`,
  `output<T>()`, and `model<T>()` for two-way binding.
- **`OnPush`** change detection.
- **`@for` control flow** (not `*ngFor`).
- **Template-inline only** — each component's template lives in the
  `template:` field; no `templateUrl`, no `styles`.

One Angular-specific wrinkle worth knowing: reading an event-target value
inside a template expression uses **`$any($event.target).value`**, not the
`($event.target as HTMLInputElement).value` cast idiom common elsewhere —
Angular's template parser rejects parenthesised TypeScript casts inside
method calls.

```ts
@Component({
  standalone: true,
  imports: [ThemePicker],
  template: `<lily-theme-picker
    [themes]="themes"
    [(value)]="theme"
  />`,
})
export class Header {
  themes = ["light", "dark"];
  theme = "light";
}
```

## SSR safety and idempotent apply

Like every catalog, the Angular helpers are SSR-safe: DOM writes (setting
`data-theme`, swapping the stylesheet `<link>`, writing `localStorage`)
happen only inside the component's own effect lifecycle, guarded so they
never run outside the browser. Applying a preference is idempotent — an
already-applied value is a no-op, no repeated DOM write and no repeated
change callback — which matters in Angular because `effect()` re-runs on
every relevant signal change, and a non-idempotent apply that writes back
into the same signal it read would loop.

Also in the catalog, added after the six above (the contracts are in `spec/helpers/index.md`): `search-picker` (an icon button opening a
disclosure that holds a `<form role="search">`; submitting navigates, GET, to `/?<text>`), `link-picker` (a home icon opening a disclosure of
real `<a>` links the app defines), `menu-picker` and `settings-picker` (a hamburger and a cog icon opening a panel that holds whatever the
app provides), and `picker-bar` (link, search, theme, locale, text-size and share pickers in one row, with the 63 themes and the seven
text sizes pre-wired and one required `labels` object). Every picker has a hoverable, dismissable tooltip.

## Packages added since the first six

`bin/list-helper-packages angular` is the authoritative list (20 packages, each `@lilydesignsystem/angular-<package>`). Beyond the pickers named above it holds:

- `time-zone-picker` (2026-10-24): an icon button (clock) opening a listbox of IANA zones labelled `UTC±HH:MM – name`, names from Unicode
  CLDR packs (`zoneNamesFrom(pack)`); sets `data-time-zone` on a target element; a `locale` is required.
- `theme-picker` `variant="select"` (2026-10-30, opt-in): a native `<select class="theme-picker-select">` in place of the button and listbox.
- `picker-bar` renders `time-zone-picker` after `locale-picker` when given `labels.timeZone` and a time-zone locale.
- `markdown-editor` and `org-editor` (2026-10-24): a textarea with a toolbar of buttons that write Markdown or Emacs Org markup.
- `locale-translations`: the 64 label packs and the CLDR zone-name packs, per locale.

## The grid-like helpers and label packs

Beyond the pickers, the Angular catalog has `data-grid`, `kanban-board`, `gantt-chart`, `calendar` and `filter` (a filter builder whose
output is JSON, SQL, MongoDB, OData or a predicate) as separate packages (@lilydesignsystem/angular-data-grid and so on;
`bin/list-helper-packages angular` lists them in build order). They follow the Svelte package's contract: where Angular and Svelte disagree,
Svelte wins.

They take a large `labels` object and ship no English, so do not write it by hand per locale. `shared/label-packs/` holds one JSON
pack for each of 64 locales (English plus 63 **unreviewed machine drafts**; have a native speaker check screen-reader wording).
`labelsFor("data-grid", pack)` gives a drop-in `labels` input. A string a pack lacks leaves the label unset rather than showing another language, and date-dependent labels (weekday names,
period titles) come from `Intl`. Full contract: `spec/label-packs/index.md`.

The Gantt chart can render a critical path (`critical`, `slack`, `labels.criticalLabel`); the optional calculation (`criticalPath()`,
with lag in calendar or working days) ships in this catalog's own Gantt package too, ported from Svelte's.

## When NOT this skill

- For the Angular headless component library itself (the 473-component core
  catalog, the element-selector and tag+attribute-selector conventions) —
  use `lily-design-system-angular-headless-skill` instead.
- For framework-agnostic Lily concepts, terminology, or the shared
  `*-picker` contract that applies across all seven catalogs — use
  `lily-design-system-skill`.
