---
name: lily-design-system-blazor-helpers-skill
description: Explains how to install and use Lily Design System's Blazor *-picker helpers — theme-picker, locale-picker, text-size-picker, motion-picker, share-picker, search-picker, link-picker, menu-picker, settings-picker, time-zone-picker, date-time-picker, picker-bar, and the grid-like and editor packages — their NuGet package identities and publish status, and the Blazor-specific implementation pattern (partial-class {Pascal}.razor + {Pascal}.razor.cs, IJSRuntime DOM interop gated on OnAfterRenderAsync for SSR safety, EditorRequired parameters). Use when someone asks how to install or use Lily's Blazor picker helpers, how a helper stays safe under Blazor Server/WebAssembly/static SSR, what the icon-button-plus-listbox contract is, or wants the current NuGet publish status for the helper packages.
license: MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause OR OGL-UK-3.0 OR CC-BY-SA-4.0 OR CECILL-B
---

# Lily Design System™ — Blazor helpers usage

The Blazor helpers are opinionated Blazor components — `theme-picker`,
`locale-picker`, `text-size-picker`, `motion-picker`, `share-picker`,
`date-time-picker` and the rest — each its own top-level subproject
`lily-design-system-blazor-{package}/` with its own test project in `tests/`
since 2026-10-10 (before that, one `lily-design-system-blazor-helpers`
catalog with a shared test project), that sit alongside the
headless [`lily-design-system-blazor-headless`](../lily-design-system-blazor-headless/)
library. Where a headless component is a pure markup container, a helper owns
one complete interaction end to end: selection, applying it to the document,
and (for four of the six) optional persistence. Svelte is the canonical
reference; Blazor is a direct port with framework idioms swapped.

## The first six helpers

| Helper             | Root markup                                                     | Applies                                                                                                                               | Persists                |
| ------------------ | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `theme-picker`     | Icon button (contrast SVG) + listbox                            | Swaps a managed `<link>` href + `data-theme` on the document root                                                                     | Optional `localStorage` |
| `locale-picker`    | Icon button (globe SVG) + listbox                               | Sets `lang` + `dir` on the document root                                                                                              | Optional `localStorage` |
| `text-size-picker` | Icon button ("A" SVG) + listbox                                 | Sets `data-text-size` on the document root                                                                                            | Optional `localStorage` |
| `motion-picker`    | Icon button (pause SVG) + listbox                               | Sets `data-motion` on the document root; defaults to the OS's own `(prefers-reduced-motion: reduce)` signal, checked via `IJSRuntime` | Optional `localStorage` |
| `share-picker`     | Icon button (arrow SVG) + disclosure of real `<a>` links        | Nothing — opens the native share sheet, else lists consumer-supplied destinations + copy-to-clipboard                                 | None                    |
| `date-time-picker` | Text field + icon button (📅) opening an APG date-picker dialog | Nothing — it holds a form value                                                                                                       | None                    |

The first four are a **user preference**: selection, DOM application,
optional persistence. `share-picker` owns an **action** instead (applies and
persists nothing), and `date-time-picker` owns a **form value** (also applies
and persists nothing) — all six are "helpers" because each owns its whole
interaction end to end and ships the same headless contract, not because they
share one lifecycle.

## Install

Each helper is its own NuGet package (Razor class library), independently
versioned:

```sh
dotnet add package LilyDesignSystem.Blazor.ThemePicker
dotnet add package LilyDesignSystem.Blazor.LocalePicker
dotnet add package LilyDesignSystem.Blazor.TextSizePicker
dotnet add package LilyDesignSystem.Blazor.MotionPicker
dotnet add package LilyDesignSystem.Blazor.SharePicker
dotnet add package LilyDesignSystem.Blazor.DateTimePicker
```

Namespace: `LilyDesignSystem.Blazor.Helpers` for every package.

**Publish status.** `ThemePicker`, `LocalePicker`, `TextSizePicker`,
`SharePicker`, and `DateTimePicker` published for real to nuget.org on
2026-09-02 (each package's own version at that point — `DateTimePicker` has
since moved to 0.2.0 in this working tree), via NuGet Trusted Publishing
(OIDC, no long-lived API key). `motion-picker` landed in this catalog on
2026-09-03, after that publish run — check the root `CHANGELOG.md` for
whether it has since been published, rather than assuming parity with its
five siblings. Root spec reference:
[`spec/trusted-publishing/index.md`](../spec/trusted-publishing/index.md).

## The shared contract, and its two exceptions

The four preference helpers (`theme-picker`, `locale-picker`,
`text-size-picker`, `motion-picker`) share one markup shape: a root
`<div class="{helper} {CssClass}">` containing a hidden input for form
participation, a `<button class="{helper}-button" aria-haspopup="listbox" aria-expanded aria-controls>`
whose only content is an `aria-hidden` icon (a bundled inline SVG since 2026-09-16), and a
`<ul class="{helper}-list" role="listbox" hidden>` of
`<li role="option" aria-selected>` — the WAI-ARIA APG listbox keyboard
pattern (ArrowDown/Up open and move, Home/End jump, typeahead, Enter/Space
select-apply-close, Escape cancels, Tab closes and moves on).

Two helpers deliberately don't fit that shape:

- **`share-picker` is a disclosure, not a listbox.** Its destinations are
  navigation, so they render as real `<a>` elements (not `role="menuitem"`,
  which would strip middle-click and open-in-new-tab); copy-to-clipboard is a
  real `<button>`; a `{helper}-status` live region announces the copy
  outcome. It ships no bundled social-network endpoints — the consumer
  supplies `Targets`, each with its own `Href(url, title, text)`.
- **`date-time-picker` is a form control**, so its trigger is a text field
  users can type a date directly into, plus the icon-button that opens a
  WAI-ARIA APG Date Picker Dialog. The "one glyph, smallest possible
  page-header footprint" reasoning behind the other five's icon button
  doesn't apply to a field inside a form.

## Blazor-specific implementation pattern

- **Partial-class shape**: every helper is `{Pascal}.razor` (markup) plus
  `{Pascal}.razor.cs` (code-behind), keeping C# tooling first-class rather
  than embedding logic in a single `@code` block.
- **`[Parameter, EditorRequired]`** for required parameters — the IDE flags a
  missing one at compile time. `date-time-picker` takes one `Labels`
  object parameter rather than a dozen flat `*Label` parameters; its six
  structural labels are required with no English default.
- **`EventCallback<T>`** for events; two-way binding follows the
  `{Name}`/`{Name}Changed` convention driving `@bind-{Name}`.
- **`RenderFragment<TContext>`** for custom rendering — each helper exposes a
  strongly-typed `*Context` record passed to the consumer's fragment.
- **`[Parameter(CaptureUnmatchedValues = true)] public Dictionary<string, object>? AdditionalAttributes`**
  for HTML attribute spread onto the root.
- **`IJSRuntime` + `OnAfterRenderAsync` for every DOM write.** `<link>`
  swaps, `data-theme`/`lang`/`dir`/`data-motion`/`data-text-size`, and
  `localStorage` reads/writes all go through injected `IJSRuntime`, gated on
  `OnAfterRenderAsync(firstRender)` — never during render — so components
  stay safe across all four Blazor hosting models: Blazor Server, Blazor
  WebAssembly, Blazor Web App static SSR (prerender-only, no JS interop —
  the picker's trigger renders correctly but can't yet open), and Blazor Web
  App interactive (prerenders, then hydrates and wires up interop).
  **Static SSR is sufficient only for the four preference helpers** — they
  degrade gracefully, rendering correct markup and applying the preference
  once interactivity arrives. `share-picker` and `date-time-picker` need an
  interactive render mode: neither can open without a live circuit
  (`@onclick` doesn't fire during pure prerender), and `date-time-picker`'s
  dialog additionally needs interactivity to trap focus and move its roving
  tabindex.
- **Applying is idempotent** across the four preference helpers: re-applying
  an already-applied value is a no-op — no DOM write, no `localStorage`
  write, no change callback — the same rule the canonical Svelte contract
  enforces, to avoid a re-entrant apply loop.

Also in the catalog, added after the six above (the contracts are in `spec/helpers/index.md`): `search-picker` (an icon button opening a
disclosure that holds a `<form role="search">`; submitting navigates, GET, to `/?<text>`), `link-picker` (a home icon opening a disclosure of
real `<a>` links the app defines), `menu-picker` and `settings-picker` (a hamburger and a cog icon opening a panel that holds whatever the
app provides), and `picker-bar` (link, search, theme, locale, text-size and share pickers in one row, with the 63 themes and the seven
text sizes pre-wired and one required `labels` object). Every picker has a hoverable, dismissable tooltip.

## Packages added since the first six

`bin/list-helper-packages blazor` is the authoritative list (20 packages, each `LilyDesignSystem.Blazor.<Package>` on NuGet). Beyond the pickers named above it holds:

- `time-zone-picker` (2026-10-24): an icon button (clock) opening a listbox of IANA zones labelled `UTC±HH:MM – name`, names from Unicode
  CLDR packs (`zoneNamesFrom(pack)`); sets `data-time-zone` on a target element; a `locale` is required.
- `theme-picker` `variant="select"` (2026-10-30, opt-in): a native `<select class="theme-picker-select">` in place of the button and listbox.
- `picker-bar` renders `time-zone-picker` after `locale-picker` when given `labels.timeZone` and a time-zone locale.
- `markdown-editor` and `org-editor` (2026-10-24): a textarea with a toolbar of buttons that write Markdown or Emacs Org markup.
- `locale-translations`: the 64 label packs and the CLDR zone-name packs, per locale.

## The grid-like helpers and label packs

Beyond the pickers, the Blazor catalog has `data-grid`, `kanban-board`, `gantt-chart`, `calendar` and `filter` (a filter builder whose
output is JSON, SQL, MongoDB, OData or a predicate) as separate packages (LilyDesignSystem.Blazor.DataGrid (NuGet) and so on;
`bin/list-helper-packages blazor` lists them in build order). They follow the Svelte package's contract: where Blazor and Svelte disagree,
Svelte wins.

They take a large `labels` object and ship no English, so do not write it by hand per locale. `shared/label-packs/` holds one JSON
pack for each of 64 locales (English plus 63 **unreviewed machine drafts**; have a native speaker check screen-reader wording).
`LabelPack.FromJson(json).ToDataGridLabels()` (and `ToKanbanLabels()`, `ToCalendarLabels()`, `ToGanttLabels()`, `ToFilterLabels()`) builds the typed `Labels` record. A string a pack lacks leaves the label unset rather than showing another language, and date-dependent labels (weekday names,
period titles) come from `Intl`. Full contract: `spec/label-packs/index.md`.

The Gantt chart can render a critical path (`critical`, `slack`, `labels.criticalLabel`); the optional calculation (`criticalPath()`,
with lag in calendar or working days) ships in this catalog's own Gantt package too, ported from Svelte's.

## When this isn't the right skill

- For the headless component catalog itself (`Button`, `TextInput`,
  `BreadcrumbNav`, and the rest of the 473-component core catalog) use
  [`lily-design-system-blazor-headless-skill`](../lily-design-system-blazor-headless-skill/)
  instead — these helpers are a separate, higher-level catalog that sits
  alongside it.
- For framework-agnostic Lily concepts use
  [`lily-design-system-skill`](../lily-design-system-skill/) instead.
