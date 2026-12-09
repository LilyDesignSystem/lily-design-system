# ThemePicker — Specification

Single source of truth for the `@lilydesignsystem/angular-theme-picker`
Angular helper. This file drives implementation, testing, and
documentation in the spec-driven-development style: anything not in
this spec is out of scope; anything in this spec must be exercised by
a test.

Sibling files in this directory:

- `theme-picker.component.ts` — the implementation
- `theme-picker.component.spec.ts` — vitest spec exercising every clause in §4–§7
- `index.ts` — re-export barrel
- `index.md` — user-facing readme

The companion headless catalog entry
(`lily-design-system-angular-headless/components/ThemePicker.ts`) is a
pure container — `<select>` + projected `<option>` content. This
helper is the opinionated, reusable counterpart that owns the dynamic
loading lifecycle.

---

## 1. Goal

Give an Angular 20 application a drop-in, headless theme picker that:

1. Renders an icon button that opens an accessible
   [WAI-ARIA APG listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)
   of the available themes, plus a hidden input so the control still
   participates in a surrounding `<form>`.
2. **Loads themes dynamically at runtime** from a developer-specified
   directory URL (e.g. `/assets/themes/`).
3. Applies the chosen theme by injecting / swapping one
   `<link rel="stylesheet">` in `document.head` and by setting a
   `data-theme="…"` attribute on the document root.
4. Optionally persists the chosen theme to `localStorage` so the
   choice survives reload.
5. Ships zero CSS — the consumer styles every visual aspect via the
   `theme-picker` class hook.

## 2. Non-goals

- Bundling theme CSS files inside the component. Themes are
  author-owned static assets the consumer drops into their `public/`
  / `src/assets/` directory.
- Auto-discovering themes via directory listing. Browsers cannot list
  a directory, so the consumer always supplies the list of available
  theme slugs.
- Providing colour, spacing, or typography values. Theme tokens live
  inside each theme CSS file.
- Angular-specific render targets (SSR-only, Universal-only). The
  component depends on Angular 20 + DOM APIs and runs in any Angular
  20 host (standalone CLI app, Analog, Storybook).
- A `ThemeProvider` wrapper. Theme application happens at the
  document root, not in a wrapping element.

## 3. Architectural decisions

- **Standalone signal-based component.** The component is
  `standalone: true` (Angular 20 default), uses `input<T>()` and
  `input.required<T>()` for inputs, `output<T>()` for events, and
  `model<string>()` for two-way binding.
- **Icon button + custom listbox, not a native `<select>`.** The
  rendered control is a `<button>` that toggles a
  `<ul role="listbox">`. The component therefore owns the roles,
  states, focus moves, and the whole keyboard contract itself
  (§6.2) — none of it comes free from the platform. The tradeoffs
  this buys and costs are stated in `docs/accessibility.md`.
- **A hidden input carries the value.** `<input type="hidden">` keeps
  the control participating in a surrounding `<form>` now that no
  native form control remains.
- **Per-instance ids from a module counter.** `nextThemePickerId()`
  increments a module-level integer, so option and listbox ids are
  stable and unique across instances without `Math.random()` or
  `Date.now()` — both of which would differ between the server and
  client renders and break hydration.
- **`OnPush` change detection** to match the headless library.
- **One `<link>` per select name.** Switching themes mutates `href`
  on a single `<link rel="stylesheet"
data-lily-theme-picker="{name}">`. Multiple pickers can coexist by
  passing distinct `name` inputs.
- **`data-theme` attribute is the activation switch.** Theme CSS
  files scope their `:root[data-theme="slug"]` rules so authors can
  preload multiple themes or rely on the single managed `<link>`.
- **TypeScript strict** on the public surface; types exported from
  `index.ts`.
- **SSR-safe.** DOM side-effects guard on `typeof document !==
"undefined"` and run inside `effect()` which is scheduled in the
  browser.
- **No runtime dependencies** beyond `@angular/core` /
  `@angular/common`.
- **`model<string>()` for two-way bindable `value`.** Consumers use
  `[(value)]="x"` in their templates.
- **Custom icon via a projected `<ng-template>`.** The Svelte
  canonical's `children` snippet maps to a projected
  `<ng-template>`, queried with `contentChild(TemplateRef)` and
  stamped with the `ChildArgs` context. The optional
  `ThemePickerIcon` marker directive (`ng-template[lilyThemePickerIcon]`)
  exists only to give consumers typed `let-` variables; the query
  does not depend on it.
- **Document-level listeners as host bindings.** Outside-click
  dismissal is a `host: { "(document:click)": … }` binding and
  focus-leave dismissal is a `(focusout)` binding on the root
  `<div>`, so Angular registers and tears both down with the
  component — no manual `addEventListener` / `removeEventListener`
  bookkeeping.

## 4. Public API

### 4.1 Inputs / outputs

| Input / output     | Type                              | Required | Default                               | Purpose                                                                                                                 |
| ------------------ | --------------------------------- | -------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `label`            | `input.required<string>()`        | yes      | —                                     | Accessible name; applied as `aria-label` to **both** the button and the listbox.                                        |
| `themesUrl`        | `input.required<string>()`        | yes      | —                                     | Base URL of the themes directory. Trailing `/` is auto-normalised.                                                      |
| `themes`           | `input.required<string[]>()`      | yes      | —                                     | Available theme slugs.                                                                                                  |
| `value`            | `model<string>()`                 | no       | `""`                                  | Currently selected theme slug. Two-way bindable.                                                                        |
| `defaultValue`     | `input<string>()`                 | no       | `""`                                  | Initial theme when nothing else is supplied.                                                                            |
| `storageKey`       | `input<string>()`                 | no       | `""`                                  | If non-empty, persist the selection to `localStorage` under this key.                                                   |
| `detectFromSystem` | `input<boolean>()`                | no       | `false`                               | Resolve `prefers-color-scheme` to a supported theme on first visit. Mirrors `detectFromNavigator` on locale-picker.     |
| `name`             | `input<string>()`                 | no       | `"theme"`                             | `name` attribute on the hidden input **and** the discriminator on the managed `<link data-lily-theme-picker="{name}">`. |
| `extension`        | `input<string>()`                 | no       | `".css"`                              | File extension appended to each slug when constructing the URL.                                                         |
| `target`           | `input<HTMLElement \| null>()`    | no       | `null` (→ `document.documentElement`) | Element that receives `data-theme`.                                                                                     |
| `themeLabels`      | `input<Record<string, string>>()` | no       | `{}`                                  | Optional pretty labels per slug.                                                                                        |
| `className`        | `input<string>()`                 | no       | `""`                                  | Extra CSS class on the root `<div>`, appended after `theme-picker`.                                                     |
| `themeChange`      | `output<string>()`                | no       | —                                     | Emits after the select applies a new theme.                                                                             |

Content projection: an optional `<ng-template>` projected into
`<lily-theme-picker>` replaces the default icon inside the button.
It receives the `ChildArgs` context described in §4.2.

### 4.2 DOM contract

The rendered markup is:

```html
<div class="theme-picker {className}">
  <input
    type="hidden"
    name="{name}"
    value="{value}"
  />

  <button
    type="button"
    class="theme-picker-button"
    aria-label="{label}"
    aria-haspopup="listbox"
    aria-expanded="false"
    aria-controls="{listId}"
  >
    <svg
      class="theme-picker-icon"
      viewBox="0 0 16 16"
      width="1.05rem"
      height="1.05rem"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <circle
        cx="8"
        cy="8"
        r="6"
      />
      <path
        d="M8 2a6 6 0 0 1 0 12z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  </button>
  <div
    class="theme-picker-tooltip"
    role="tooltip"
    id="{tooltipId}"
    hidden
  >
    {label}
  </div>

  <ul
    class="theme-picker-list"
    id="{listId}"
    role="listbox"
    aria-label="{label}"
    tabindex="-1"
    hidden
  >
    <li
      class="theme-picker-option"
      id="{listId-derived optionId}"
      role="option"
      aria-selected="true"
      data-active
    >
      Light
    </li>
    <li
      class="theme-picker-option"
      id="…"
      role="option"
      aria-selected="false"
    >
      Dark
    </li>
  </ul>
</div>
```

**Tooltip.** `.theme-picker-tooltip` is a sibling of the button, always in
the DOM, `hidden` at rest, holding the button's `label` text. It is shown
while the pointer is over the button or over the tooltip itself
(hoverable, WCAG 1.4.13) and while the button has keyboard focus
(`:focus-visible`, read in a `try`/`catch` that falls back to showing);
`Escape` dismisses it without moving focus, wherever focus is while it is visible (so a hover-only tooltip is dismissable too, WCAG 1.4.13; a `document` `keydown` listener exists only while visible) (until the
pointer or focus re-enters); a click on the button clears the hover; it
is never shown while the list is open. It is purely visual: the text
duplicates the button's `aria-label`, so it is deliberately **not**
linked with `aria-describedby` (that would announce the name twice).
Position and appearance are consumer/theme CSS, via the `hidden`
attribute. Angular idiom: four signals (`hoverButton`, `hoverTooltip`,
`focusButton`, `dismissed`) feed one `computed` `tooltipVisible`; the
pointer and focus listeners sit on the `lily-icon-button` host
(`mouseenter`/`mouseleave`/`focusin`/`focusout`), and the tooltip text is
the existing `label` input, so there is no new input and no new English text.

- **Root**: a `<div>` carrying the `theme-picker` class hook plus the
  consumer's `className`. It is not a form control; it is a container.
- **Hidden input**: `<input type="hidden">` carrying `name` and the
  current `value`, so the control still participates in a surrounding
  `<form>`. `name` _also_ discriminates the managed `<link>` (below),
  so two selects on one page need two distinct `name` values.
- **Button**: `type="button"` (never submits), `aria-haspopup="listbox"`,
  `aria-expanded` reflecting open state, and `aria-controls` pointing at
  the listbox `id`. Its accessible name comes entirely from
  `aria-label` — the icon inside is `aria-hidden`.
- **Icon**: `<svg class="theme-picker-icon" aria-hidden="true">`, a
  bundled contrast/half-circle outline icon (not a Unicode character
  — reversed 2026-09-16; see §9). A projected `<ng-template>` replaces
  the whole `<svg>`; see below.
- **Listbox**: `<ul class="theme-picker-list" role="listbox">` with the
  same `aria-label`, `tabindex="-1"` so it can take focus
  programmatically, and the `hidden` attribute while closed. While open
  it carries `aria-activedescendant` naming the active option's `id`;
  while closed the attribute is absent.
- **Options**: one `<li class="theme-picker-option" role="option">` per
  slug, each with a stable per-instance `id`,
  `aria-selected="true|false"` for the selected theme, and a bare
  `data-active` attribute on the option the keyboard is currently
  pointing at. `data-active` is the consumer's styling hook for the
  "highlighted but not yet chosen" state; `aria-selected` is the
  assistive-technology channel for the chosen theme. They are usually
  different options while the user is arrowing around.
- **Ids**: `nextThemePickerId()` returns `theme-picker-{n}` from an
  incrementing module counter. The listbox is `{base}-list` and option
  _i_ is `{base}-option-{i}`. Deterministic, unique per instance, and
  SSR-safe — no `Math.random()`, no `Date.now()`.
- **Custom icon**: a projected `<ng-template>` (queried with
  `contentChild(TemplateRef)`) replaces the default
  `.theme-picker-icon` svg inside the button. Its context is
  `ChildArgs` — `{ $implicit, value, open, labelFor }`, where `value`
  is the selected slug, `open` is the listbox state, and `labelFor`
  resolves a slug to its display label. **The template does not render
  options**; it only replaces the button icon. The listbox is always
  component-owned.
- `labelFor(slug)` returns `themeLabels[slug]` when supplied;
  otherwise it delegates to the exported `themeName(slug)`, which
  title-cases each hyphen-separated word (`"high-contrast"` →
  `"High Contrast"`). `themeName` is the single implementation of that
  rule — consumers building their own affordance import it rather than
  re-deriving it, mirroring `localeName` on locale-picker. The select
  never emits the word "default".
- A single managed `<link rel="stylesheet"
data-lily-theme-picker="{name}">` in `document.head`. Created on
  first apply, reused thereafter.
- `data-theme="{slug}"` is set on the `target` element on every
  apply.
- Positioning the listbox is a consumer-CSS concern; this package
  ships zero CSS. See `docs/styling.md`.

### 4.3 Re-exports

`index.ts` exports:

- `ThemePicker` (the component class)
- `ThemePickerIcon` (the optional icon-template marker directive)
- `nextThemePickerId` (the per-instance id generator)
- `normaliseThemesUrl`, `themeHref` (pure helpers)
- `ChildArgs` (type-only export)

No glyph constant — the default icon is inline SVG markup in the
component template, not a separately-exported swappable character
value.

## 5. Behaviour

### 5.1 URL construction

For a theme slug `slug`, the loaded URL is exactly:

```
normalise(themesUrl) + slug + extension
```

`normalise` ensures exactly one trailing `/`. The component does not
URL-encode the slug; consumers must pick slugs that are safe URL path
segments (kebab-case ASCII is recommended).

### 5.2 Initial value resolution

On first effect run in the browser, the initial theme is the first
non-empty value of:

1. `value()` (if a consumer supplied a non-empty string)
2. `localStorage.getItem(storageKey)` (only if `storageKey` is set
   and the read does not throw)
3. `matchSystemTheme(themes)` (only if `detectFromSystem` is `true`)
4. `defaultValue`
5. `"light"` (if `"light"` is in `themes`)
6. `themes[0]`
7. `""` (no apply happens — the select waits for user interaction)

System detection sits in exactly the position navigator detection
occupies for locale-picker, so the two helpers resolve symmetrically:
`value > storage > detection > defaultValue > "light"/"en" > first`.
It is a _first-visit_ default, never an override — a returning
visitor's stored choice still wins.

Resolution writes back to `value` (via `value.set(...)`) so consumers
observing the two-way binding see the resolved value.

### 5.3 Applying a theme

Applying a theme `slug` performs, in order:

1. Locate or create the managed `<link>` (matched by
   `data-lily-theme-picker="{name}"`).
2. Set `link.href = normalise(themesUrl) + slug + extension`.
3. Set `data-theme="{slug}"` on the resolved target element. If
   `target()` is `null` or `undefined`, use
   `document.documentElement`.
4. If `storageKey` is set, write the slug to `localStorage` inside a
   try/catch.
5. Emit `themeChange.emit(slug)`.

### 5.4 Reactivity

A single `effect()` re-applies the theme whenever `value()` changes
(including the write-back from initial-value resolution). Other input
changes (`themesUrl`, `extension`, `target`, `name`) take effect on
the next theme change, not retroactively.

### 5.5 SSR

During server rendering, the `effect()` runs but the
`document`-guard prevents DOM mutation. The markup renders with the
value supplied by the consumer (if any). Consumers wanting
flicker-free first paint pass a server-resolved `value` (from a
cookie, header, etc.).

## 6. Accessibility

### 6.1 Roles and properties

Nothing here is inherited from the platform. The component is a custom
[APG listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) and
owns every role, state, and focus move itself.

| Element                 | Role / property                                             | Source    |
| ----------------------- | ----------------------------------------------------------- | --------- |
| root `<div>`            | none (container)                                            | —         |
| `<input type="hidden">` | `name`, `value`                                             | Component |
| `<button>`              | implicit `role="button"`                                    | Browser   |
| `<button>`              | `aria-label` — the **only** accessible name it has          | Consumer  |
| `<button>`              | `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls` | Component |
| `.theme-picker-icon`    | `aria-hidden="true"`                                        | Component |
| `<ul>`                  | `role="listbox"`, `aria-label`, `tabindex="-1"`             | Component |
| `<ul>` while open       | `aria-activedescendant="{active option id}"`                | Component |
| `<li>`                  | `role="option"`, `aria-selected`                            | Component |
| `<li>`                  | `data-active` (styling hook, not ARIA)                      | Component |

The button is icon-only, so `aria-label` is its entire accessible
name. A vague or missing label leaves the control unusable to
screen-reader and voice-control users; `label` is `input.required`
for that reason. See `docs/accessibility.md` for the full tradeoff
accounting.

### 6.2 Keyboard contract

Implemented by the component, following the APG listbox pattern.

On the **button**:

| Key                 | Action                                                                |
| ------------------- | --------------------------------------------------------------------- |
| `Enter` / `Space`   | Open the listbox; the active option is the selected one (or index 0). |
| `Arrow Down`        | Same as `Enter` / `Space`.                                            |
| `Arrow Up`          | Open the listbox with the **last** option active.                     |
| `Tab` / `Shift+Tab` | Move focus to / away from the button.                                 |

Opening always moves focus to the `<ul>`; the active option is
conveyed by `aria-activedescendant`, not by focus.

On the **listbox**:

| Key               | Action                                                                                                                                                                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Arrow Down`      | Move the active option down one. **Clamps** at the last option — no wrap.                                                                                                                                                                                  |
| `Arrow Up`        | Move the active option up one. **Clamps** at the first option — no wrap.                                                                                                                                                                                   |
| `Home`            | Make the first option active.                                                                                                                                                                                                                              |
| `End`             | Make the last option active.                                                                                                                                                                                                                               |
| `Enter` / `Space` | Select the active option, apply it, close, and return focus to the button.                                                                                                                                                                                 |
| `Escape`          | Close and return focus to the button **without** changing the value.                                                                                                                                                                                       |
| `PageUp`          | Move the active option up ten. Clamps at the first.                                                                                                                                                                                                        |
| `PageDown`        | Move the active option down ten. Clamps at the last.                                                                                                                                                                                                       |
| `Tab`             | Close and move on — focus goes to the button first, without cancelling the key, so the browser's default Tab proceeds from the picker's position. Hiding the focused list first would drop focus to `<body>` and restart Tab from the top of the document. |
| Printable chars   | Typeahead over the display **labels**; the buffer resets after 500 ms. A single character advances to the **next** match and repeating it cycles onward; a buffer of differing characters refines the match from the active option. Search wraps once.     |

Pointer and focus behaviour alongside the keyboard:

- Clicking an option selects it, applies it, and closes the listbox.
- Clicking anywhere outside the root closes the listbox
  (`host: { "(document:click)": … }`).
- Focus leaving the root closes the listbox (`(focusout)` on the root
  `<div>`, ignoring moves to a descendant).

### 6.3 Internationalisation

- `label` and entries of `themeLabels` are passed through verbatim.
- No user-facing strings are hardcoded.
- `dir` and writing direction inherit from the document.

### 6.4 Preloading strategy (consumer choice)

The default ("swap-link") loads exactly one theme at a time.
Consumers wanting instant switching can drop their own `<link>` tags
for every theme (so all theme CSS is preloaded) and rely on the
attribute change alone — because every theme's CSS rule set is scoped
to `:root[data-theme="{slug}"]`, the active rules switch instantly
with the attribute.

## 7. Testing acceptance criteria

`theme-picker.component.spec.ts` must assert every numbered clause
below, and every test in that file must name the clause it covers
(e.g. `test("§7.6 default initial value …")`). Tests run under vitest

- jsdom + `@angular/core/testing` `TestBed`.

**7.1 — Skeleton.** The root is a `<div class="theme-picker">`
carrying the consumer's `className`. It contains a
`<button type="button" class="theme-picker-button">` with
`aria-haspopup="listbox"`, `aria-expanded="false"`, and an
`aria-controls` matching the `id` of a `<ul class="theme-picker-list"
role="listbox">`. The button's default content is
`<svg class="theme-picker-icon" aria-hidden="true">` — a bundled SVG
icon, not a Unicode glyph.

**7.2 — Accessible name.** `label` is applied as `aria-label` to both
the button and the listbox.

**7.3 — Options and hidden input.** One `<li class="theme-picker-option">`
is rendered per entry in `themes`. A `<input type="hidden">` carries
the supplied `name` and the resolved value. Option ids are non-empty
and unique across two concurrently mounted instances.

**7.4 — Open state.** The listbox carries `hidden` until the button is
activated; activating it removes `hidden` and flips `aria-expanded` to
`"true"`. Exactly one option carries `aria-selected="true"` — the
active theme. Exactly one option carries `data-active` while open.

**7.5 — Labels.** Default labels title-case each hyphen-separated word
of the slug, and the word `"default"` never appears. `themeLabels`
entries override the default label for their slug.

**7.6 — Initial value.** With no consumer-supplied
value / storage / `defaultValue`, the resolved initial value is
`"light"` when present in `themes`, otherwise `themes[0]`, and it is
written to `document.documentElement.dataset.theme`.

**7.7 — Managed link.** After mount a `<link rel="stylesheet"
data-lily-theme-picker="{name}">` exists in `document.head` with
`href` equal to `${normalise(themesUrl)}${initial}${extension}`.

**7.8 — Applying a selection.** Choosing a different option updates
the link `href` and `document.documentElement.dataset.theme`, emits
`themeChange` with the new slug, and updates the hidden input's
`value`. A non-default `name` discriminates the managed `<link>`, so
no `data-lily-theme-picker="theme"` link is created.

**7.9 — Persistence.** With `storageKey` set, the active slug is
written to `localStorage` and read back on a fresh mount.

**7.10 — Value precedence.** A non-empty `value` input wins over both
stored and defaulted values during initial resolution.

**7.11 — URL and target.** A `themesUrl` without a trailing `/` still
yields exactly one `/` before the slug. A supplied `target` receives
`data-theme` and the document root does not.

**7.12 — Class hook.** The consumer's `className` is appended to the
root `<div>`'s class list after `theme-picker`.

**7.13 — Custom icon.** A projected `<ng-template>` replaces the
default `.theme-picker-icon` svg inside the button (the default svg
is then absent) and receives the `ChildArgs` context — `value`,
`open`, and a working `labelFor`.

**7.14 — Opening from the button.** `ArrowDown`, `Enter`, and `Space`
each open the listbox and set `aria-expanded="true"`, with
`aria-activedescendant` on the selected option. `ArrowUp` opens with
the **last** option active. Opening moves focus to the `<ul>`.

**7.15 — Moving the active option.** In the open listbox `ArrowDown` /
`ArrowUp` move `aria-activedescendant` by one and **clamp** at the
last / first option rather than wrapping. `Home` and `End` jump to the
first and last option.

**7.16 — Selecting.** `Enter` and `Space` select the active option,
apply it (`data-theme` updates), close the listbox
(`hidden` returns, `aria-expanded="false"`), and return focus to the
button.

**7.17 — Dismissing.** `Escape` closes the listbox without changing
the applied theme and returns focus to the button. `Tab` closes the
listbox after handing focus to the button — without cancelling the
key — so the browser's default Tab proceeds from the picker's
position (see §7.21).

**7.18 — Typeahead and pointer.** A single printable character moves
`aria-activedescendant` to the **next** option whose **label** starts
with it; a buffer of differing characters refines the match anchored
at the active option; the buffer resets after a 500 ms pause. Clicking
an option selects and applies it and closes the listbox. Clicking
outside the root closes the listbox.

**7.19 — Pure helpers.** `normaliseThemesUrl` and `themeHref` are
exported and behave per §5.1. `themeName` is exported, title-cases
each hyphen-separated word (`"high-contrast"` → `"High Contrast"`),
and is the implementation `labelFor` delegates to — `themeLabels`
entries still override it.

**7.20 — System-preference detection.** `matchSystemTheme(themes)` is
exported and resolves `matchMedia("(prefers-color-scheme: dark)")` to
`"dark"` or `"light"`, returning `""` when that slug is absent from
`themes` **or when `matchMedia` is unavailable** (SSR, and jsdom,
which does not implement it). With `detectFromSystem` set, the
resolved slug becomes the initial theme; storage and an explicit
`value` still win, and detection does not run unless opted in.

### Accessibility hardening

**7.21 — Tab hands focus to the button.** `Tab` from the open list
puts focus on the trigger button **before** closing, without
cancelling the key, so the browser's default Tab proceeds from the
picker's position instead of restarting from `<body>` when the
focused list is hidden first.

**7.22 — APG single-character typeahead.** A repeated typeahead
character cycles through its matches; a multi-character buffer of
differing characters refines the match from the active option.

**7.23 — Paging.** `PageUp` / `PageDown` move the cursor by ten,
clamped at the ends.

**7.24 — Empty list.** Opening with zero options activates no option,
so `aria-activedescendant` is absent rather than pointing at an id
that does not exist.

**7.25 — Tooltip.** Renders `.theme-picker-tooltip` with `role="tooltip"`, holding `label`, `hidden` at rest, and the button carries no `aria-describedby`.

**7.26 — Tooltip.** Pointer over the button shows it; leaving hides it.

**7.27 — Tooltip.** It stays visible while the pointer is over the tooltip itself.

**7.28 — Tooltip.** Keyboard focus on the button shows it (`:focus-visible`); blur hides it; mouse-induced focus (`:focus-visible` false) does not show it.

**7.29 — Tooltip.** `Escape` on the button dismisses it without moving focus; re-entering shows it again.

**7.30 — Tooltip.** It is never shown while the list is open.

**7.31 — Tooltip.** Pointer hover shows the tooltip with focus elsewhere; `Escape` pressed on `document.body` or another element dismisses it, and the document `keydown` listener is added once while visible and removed on hide and on destroy (no leak).

## 8. Out-of-scope (future, not implemented here)

- A complementary `ThemeView` helper that displays the active theme.
- A `prefers-color-scheme` integration that auto-picks light/dark on
  first visit.
- A non-`<link>` loader that injects a `<style>` block (useful for CSP
  contexts that block external stylesheets but allow inline).
- A `preload` input that adds `<link rel="preload" as="style">` tags
  for every available theme.

## 9. Tracking

- Package directory: `lily-design-system-angular-theme-picker/` (top-level subproject; until 2026-10-10 inside `lily-design-system-angular-helpers/`)
- Spec version: 0.1.0
- Created: 2026-06-05
- License: MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B
  (or contact for other terms)
- Contact: Joel Parker Henderson &lt;joel@joelparkerhenderson.com&gt;
- **2026-09-16**: default icon changed from the Unicode glyph U+25D1
  CIRCLE WITH RIGHT HALF BLACK (exported as `CIRCLE_WITH_RIGHT_HALF_BLACK`)
  to a bundled outline SVG. Maintainer-directed, applied to all five
  page-header pickers the same day. The glyph constant was removed, not
  renamed — there is no longer a single swappable character value.

## Open state and disabled (2026-10-16)

`open` (a `model<boolean>`, default `false`, so `[(open)]` and `(openChange)`) and `disabled` (an `input<boolean>`), ported from the Svelte canonical. `openChange` is the Angular form of `onOpenChange`: it fires for every change of the model — the user's, the parent's, or `disabled` closing the popup — and not for the initial value. `disabled` is passed to the headless `lily-icon-button` and an effect closes an open popup when it becomes true. Tests: "open state and disabled".

## Native select variant (2026-10-30, RFC 3 prototype; ported from Svelte)

`variant = input<"listbox" | "select">("listbox")`. With `"select"` the root is `<div class="theme-picker {class}" data-variant="select">` holding one
`<select class="theme-picker-select" name="{name}" aria-label="{label}" disabled?>` and one
`<option class="theme-picker-option" value="{slug}" selected?>{label for slug}</option>` per theme; no button,
listbox, tooltip or hidden input. Initial value resolution (§5.2) and applying (§5.3) are unchanged. Each option carries `[selected]`; a `change` sets the `value` model, which runs the same apply path (`themeChange` once). `open` does not apply. The root view query is now optional, as the select variant renders no `#rootEl`. Keyboard,
typeahead and the mobile picker are the platform's: the component adds no key handlers. Styling with
`appearance: base-select` belongs in theme CSS behind `@supports (appearance: base-select)` (see the Svelte package's
`docs/styling.md`). Tests: `theme-picker.component.spec.ts`, 'variant="select"'.

## Follow this device, kept in a cookie (2026-11-16)

Ported from the Svelte reference ([spec §5.6 and §5.7](../../lily-design-system-svelte-theme-picker/spec/index.md#56-follow-this-device-2026-11-16)). Inputs: `systemLabel`, `systemThemes` and `cookieName`; the `[(value)]` model holds the choice and `themeChange` emits the theme applied.

- With the system label set, the options are `"system"` (`SYSTEM_THEME`) first, then the themes; that option also carries
  `theme-picker-option-system`, the hook the themes draw the line under. The select variant puts
  `<hr class="theme-picker-separator">` after it.
- While `"system"` is chosen the picker applies the light or dark theme from `prefers-color-scheme`, and follows the device
  when it switches. With the label set and nothing kept, the picker starts there.
- `themeChange` emits the theme applied (an Angular `output` carries one value); the choice is the `[(value)]` model, so a bound consumer keeps following the device.
- With a cookie name, the choice (not the theme it applied) is kept in a first-party cookie: `Path=/`, `SameSite=Lax`,
  `Secure` on https, 400 days. It is read before `localStorage`; a value that is not one of the choices is ignored.
- The pure helpers are `theme-choice.ts`, copied from `shared/theme-choice.ts` by `bin/sync-shared-modules`: never edit
  this copy. Tests: `theme-picker.system.spec.ts`.

## Where the choice is kept (2026-11-16; cookie opt-in 2026-11-24)

Ported from the Svelte reference ([spec §5.8](../../lily-design-system-svelte-theme-picker/spec/index.md#58-where-the-choice-is-kept-2026-11-16-cookie-opt-in-2026-11-24)).
With the `storageKey` / `cookieName` inputs not given, the choice is kept in `localStorage`, under `lily-{name}` (`lily-theme`), and in no cookie. A first-party cookie is kept only
when the cookie name is given, such as `lily-theme`, for a server-rendered page (2026-11-24, tasks.md P41-T5c). An empty
storage key turns `localStorage` off. Nothing is written on the first load, only when the choice changes.
