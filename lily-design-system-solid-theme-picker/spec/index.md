# ThemePicker — Specification

Single source of truth for the `@lilydesignsystem/solid-theme-picker`
Solid helper. This file drives implementation, testing, and
documentation in the spec-driven-development style: anything not in
this spec is out of scope; anything in this spec must be exercised by
a test.

Sibling files in this directory:

- `ThemePicker.tsx` — the implementation
- `ThemePicker.test.tsx` — vitest spec exercising every clause in §4–§7
- `index.ts` — re-export barrel
- `index.md` — user-facing readme

The companion headless catalog entry
(`lily-design-system-solid-headless/src/ThemePicker/`) is a pure
container — a native `<select>` + `<option>` children. This helper is
the opinionated, reusable counterpart that owns the dynamic loading
lifecycle and, since the button+listbox migration, its own keyboard
contract.

---

## 1. Goal

Give a Solid 2.0 application a drop-in, headless theme picker that:

1. Renders an accessible icon button that opens a dropdown listbox of
   the available themes, following the WAI-ARIA APG listbox pattern.
2. **Loads themes dynamically at runtime** from a developer-specified
   directory URL (e.g. `/assets/themes/`).
3. Applies the chosen theme by injecting / swapping one
   `<link rel="stylesheet">` in `document.head` and by setting a
   `data-theme="…"` attribute on the document root.
4. Optionally persists the chosen theme to `localStorage` so the choice
   survives reload.
5. Ships zero CSS — the consumer styles every visual aspect via the
   `theme-picker` class hook.

## 2. Non-goals

- Bundling theme CSS files inside the component. Themes are author-owned
  static assets the consumer drops into their `public/` directory.
- Auto-discovering themes via directory listing. Browsers cannot list a
  directory, so the consumer always supplies the list of available theme
  slugs (or fetches a manifest themselves and passes the result in).
- Providing colour, spacing, or typography values. Theme tokens live inside
  each theme CSS file.
- Framework-only features. The component depends only on Solid 2.0 and DOM APIs, and runs in any Solid app
  (Vite + Solid, Astro Solid islands, Solid's own server rendering).
- A `ThemeProvider` style wrapper / context. Theme application happens
  at the document root, not in a wrapping element.

## 3. Architectural decisions

- **One `<link>` per select name.** Switching themes mutates `href` on a
  single `<link rel="stylesheet" data-lily-theme-picker="{name}">`. Only
  the active theme is fetched; previously-active CSS is unloaded when the
  href changes. Multiple selects can coexist by passing distinct `name`
  props.
- **`data-theme` attribute is the activation switch.** Theme CSS files
  scope their `:root[data-theme="slug"]` rules so that authors can
  preload multiple themes (one `<link>` per theme) and switch between
  them with only the attribute change. The default loading strategy
  ("swap-link") covers the common case; consumers who want to preload
  all themes can drop their own `<link>` tags and rely on the attribute
  change alone — see §6.4.
- **Button + listbox, not a native `<select>`.** The control is an
  icon button (`aria-haspopup="listbox"`) that toggles a `<ul
role="listbox">`. The component therefore owns the keyboard contract
  itself (§6.2) rather than inheriting it from the platform. A hidden
  `<input type="hidden" name="{name}">` carries the active slug so the
  control still participates in ordinary form submission.
- **Ids come from `createUniqueId`.** The listbox id and every option id derive
  from Solid's `createUniqueId`, so they are stable across server and client
  render and survive hydration. No `Math.random`, no `Date.now`.
- **TypeScript everywhere.** Public surface is fully typed via a `Props`
  type exported from `ThemePicker.tsx` and re-exported from `index.ts`.
- **SSR-safe.** The component renders on the server with Solid's own SSR. All DOM mutations happen inside `createEffect`, which only runs on
  the client.
- **No dependencies beyond `solid-js`, `@solidjs/web` and `@lilydesignsystem/solid-headless`.** No localStorage wrappers, no
  fetch wrappers, no UUID library.
- **Controlled or uncontrolled `value`.** Consumers can pass
  `value` + `onChange` (controlled) or omit `value` and let the
  component manage internal state (uncontrolled). The component
  resolves from `defaultValue` or storage when uncontrolled.

## 4. Public API

### 4.1 Props

| Prop               | Type                               | Required | Default                                           | Purpose                                                                                             |
| ------------------ | ---------------------------------- | -------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `label`            | `string`                           | yes      | —                                                 | Accessible name for the button and the listbox.                                                     |
| `themesUrl`        | `string`                           | yes      | —                                                 | Base URL of the themes directory. Trailing `/` is auto-normalised.                                  |
| `themes`           | `string[]`                         | yes      | —                                                 | Available theme slugs (e.g. `["light", "dark", "abyss"]`).                                          |
| `value`            | `string`                           | no       | `undefined` (uncontrolled)                        | Currently selected theme slug. When supplied, the component is controlled.                          |
| `defaultValue`     | `string`                           | no       | `"light"` if present in `themes`, else first item | Initial theme when nothing else is supplied.                                                        |
| `storageKey`       | `string`                           | no       | `undefined`                                       | If set, persist the selection to `localStorage` under this key.                                     |
| `detectFromSystem` | `boolean`                          | no       | `false`                                           | If true and no value/storage entry exists, resolve `prefers-color-scheme` to a supported theme.     |
| `name`             | `string`                           | no       | `"theme"`                                         | Discriminates the managed `<link>`; also the hidden input's `name`.                                 |
| `extension`        | `string`                           | no       | `".css"`                                          | File extension appended to each slug when constructing the URL.                                     |
| `target`           | `HTMLElement \| null`              | no       | `document.documentElement`                        | Element that receives `data-theme`.                                                                 |
| `themeLabels`      | `Record<string, string>`           | no       | `{}`                                              | Optional pretty labels per slug.                                                                    |
| `children`         | `(args: ChildArgs) => JSX.Element` | no       | the default icon                                  | Replaces the icon **inside the button**. It does not render the options — the component owns those. |
| `onChange`         | `(theme: string) => void`          | no       | `undefined`                                       | Fires after the select applies a new theme.                                                         |
| `class`            | `string`                           | no       | `""`                                              | Extra CSS class on the root `<div>`.                                                                |
| `...restProps`     | any HTML `<div>` attributes        | no       | —                                                 | Spread onto the root `<div>`.                                                                       |

`ChildArgs` shape:

```ts
type ChildArgs = {
  /** Currently selected theme slug. */
  value: string;
  /** Is the listbox open? */
  open: boolean;
  /** Resolve a slug to its display label. */
  labelFor: (theme: string) => string;
};
```

The render output replaces the default
`<svg class="theme-picker-icon" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" stroke="none"/></svg>`. It sits
inside the button, whose accessible name always comes from `label` via
`aria-label` — so custom icon content should be `aria-hidden` and must
never be relied on for naming.

### 4.2 DOM contract

The rendered tree is:

```html
<div
  class="theme-picker {class}"
  ...restProps
>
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
    aria-activedescendant="{optionId of active, only while open}"
  >
    <li
      class="theme-picker-option"
      id="{optionId}"
      role="option"
      aria-selected="true|false"
      data-active
    >
      Light
    </li>
  </ul>
</div>
```

**Tooltip.** `.theme-picker-tooltip` is a sibling of the button, always in the DOM, `hidden` at rest, holding the button's `label` text. It is shown while the pointer is over the button or over the tooltip itself (hoverable) and while the button has keyboard focus (`:focus-visible`, falling back to shown where unsupported); `Escape` dismisses it without moving focus, wherever focus is while the tooltip is visible (a `document`-level `keydown` listener, present only while it is shown, so hover alone suffices; WCAG 1.4.13) (until the pointer enters or focus leaves and returns); it is never shown while the listbox is open. It is purely visual: the text duplicates the button's `aria-label`, so it is deliberately **not** linked with `aria-describedby`. Position and appearance are consumer/theme CSS, via the `hidden` attribute. State lives in a small `usePickerTooltip` hook inside the component file; the added `.theme-picker-tooltip` element is the only new API.

- **Root element:** `<div class="theme-picker {class}">`. Rest
  props spread onto this `<div>`.
- **Hidden input.** `<input type="hidden" name="{name}"
value="{value}">` carries the active slug so the control participates
  in ordinary form submission.
- **Button.** `type="button"`, class hook `theme-picker-button`,
  `aria-label="{label}"`, `aria-haspopup="listbox"`, `aria-expanded`
  tracking open state, and `aria-controls` pointing at the listbox id.
- **Icon.** The default button content is
  `<svg class="theme-picker-icon" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" stroke="none"/></svg>` —
  a bundled outline half-circle SVG (reversed 2026-09-16 from the
  Unicode glyph U+25D1 CIRCLE WITH RIGHT HALF BLACK, formerly exported
  as `CIRCLE_WITH_RIGHT_HALF_BLACK`). It is `aria-hidden`, so the
  button's accessible name comes solely from `label` via `aria-label`.
  Supplying `children` replaces the icon.
- **Listbox.** `<ul class="theme-picker-list" role="listbox"
aria-label="{label}" tabindex="-1">`, `hidden` while closed. While
  open it carries `aria-activedescendant` set to the active option's id.
- **Options.** One `<li class="theme-picker-option" role="option">` per
  theme slug, each with a `createUniqueId`-derived `id`, `aria-selected` set to
  whether it is the active theme, and `data-active` present on the
  keyboard-active option only.
- `labelFor(slug)` returns `themeLabels[slug]` when supplied; otherwise
  the slug with each hyphen-separated word title-cased (e.g. `"light"` →
  `"Light"`, `"high-contrast"` → `"High Contrast"`). The component never
  emits the word "default".
- A single managed `<link rel="stylesheet" data-lily-theme-picker="{name}">`
  in `document.head`. Created on first apply, reused thereafter.
- `data-theme="{slug}"` is set on the `target` element on every apply.
- The package ships no CSS, so the listbox has no positioning: consumers
  supply the `position: relative` / `position: absolute` pair (see
  `docs/styling.md`).

### 4.3 Re-exports

`index.ts` exports:

- `ThemePicker` (the component, both default and named export)
- `normalizeThemesUrl` (the pure helper)
- `themeHref` (the pure helper)
- `themeName` (the pure helper; the single implementation of the
  title-casing label rule, mirroring `localeName` in locale-picker)
- `matchSystemTheme` (the pure helper; mirrors `matchNavigatorLanguage`
  in locale-picker)
- `type Props`
- `type ChildArgs`

`ThemePicker.tsx` no longer exports a glyph constant: the default icon
is a bundled SVG, not a swappable character value (reversed
2026-09-16). The former `CIRCLE_WITH_RIGHT_HALF_BLACK` export is gone;
use the `children` render prop to replace the icon instead.

## 5. Behaviour

### 5.1 URL construction

For a theme slug `slug`, the loaded URL is exactly:

```
normalize(themesUrl) + slug + extension
```

`normalize` ensures exactly one trailing `/`. If `themesUrl` ends with
`/`, it is used as-is; otherwise one `/` is appended. The component does
not URL-encode the slug; consumers must pick slugs that are safe URL
path segments (kebab-case ASCII is recommended).

### 5.2 Initial value resolution

On first effect run in the browser, the initial theme is the first
non-empty value of:

1. `value` (if a consumer supplied a non-empty string — controlled mode)
2. `localStorage.getItem(storageKey)` (only if `storageKey` is set and
   the read does not throw)
3. `matchSystemTheme(themes)` (only if `detectFromSystem` is true; the
   OS colour-scheme preference, or `""` when the resulting slug is not
   in `themes` or `matchMedia` is unavailable)
4. `defaultValue`
5. `"light"` (if `"light"` is in `themes`)
6. `themes[0]`
7. `""` (no apply happens — the select waits for user interaction)

This is the same position navigator detection occupies in
locale-picker's order, keeping the two helpers symmetric.

Rationale: `"light"` is the conventional baseline theme for Lily and
for the broader DaisyUI palette this helper draws from. The select
never displays the word "default" — option labels are derived from the
slugs (title-cased) or from `themeLabels`.

When uncontrolled, resolution sets the internal state. When controlled,
the consumer is responsible for updating `value` based on `onChange`.

### 5.3 Applying a theme

Applying a theme `slug` performs, in order:

1. Locate or create the managed `<link>` (matched by
   `data-lily-theme-picker="{name}"`).
2. Set `link.href = normalize(themesUrl) + slug + extension`.
3. Set `data-theme="{slug}"` on the resolved target element. If
   `target` is `null` or `undefined`, use
   `document.documentElement`.
4. If `storageKey` is set, write the slug to `localStorage` inside a
   try/catch (so private-mode / quota errors are silently swallowed).
5. Call `onChange(slug)` if supplied.

Applying is **idempotent**: a theme already applied is a no-op, so none
of the steps above repeat and `onChange` does not re-fire. In controlled
mode `setTheme` applies straight away and the consumer's `onChange`
writes the value back, which re-runs the apply effect — without the
guard every selection fired `onChange` (and rewrote storage) twice.

### 5.3.1 Open / close lifecycle

- Opening sets the active option to the currently-selected theme, or to
  index 0 when nothing matches — except `ArrowUp` on the button, which
  opens with the **last** option active.
- Opening moves focus to the `<ul role="listbox">` (it is `tabindex="-1"`);
  the active option is tracked with `aria-activedescendant`, not with
  roving DOM focus.
- Closing via a selection or `Escape` returns focus to the button.
  Closing via `Tab`, an outside click, or focus leaving the root does
  **not** move focus back.
- Selecting applies the theme through §5.3. `Escape`, an outside click,
  and focus loss all close without changing the value.
- The active option is kept in view with `scrollIntoView({ block:
"nearest" })` as it moves.

### 5.4 Reactivity

A single `createEffect` re-applies the theme whenever the resolved value
changes. Other prop changes (`themesUrl`, `extension`, `target`,
`name`) take effect on the next theme change, not retroactively. This
keeps the effect's dependency graph small and avoids surprise re-fetches
when the consumer mutates labels.

### 5.5 SSR

During server rendering, no effects run and no DOM is touched. The
markup renders with the value supplied by the consumer (if any).
Consumers wanting flicker-free first paint pass a server-resolved
`value` (from a cookie, header, etc.).

## 6. Accessibility

### 6.1 Roles and properties

The control follows the WAI-ARIA APG **listbox** pattern with a button
trigger.

| Element      | Role / property                                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| `<button>`   | `aria-label={label}`, `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls`                                  |
| icon element | `aria-hidden="true"` — never part of the accessible name.                                                          |
| `<ul>`       | `role="listbox"`, `aria-label={label}`, `tabindex="-1"`, `hidden` while closed, `aria-activedescendant` while open |
| `<li>`       | `role="option"`, `aria-selected`, `data-active` on the keyboard-active option                                      |

The icon carries no accessible name, so `label` is load-bearing: it is
the only name the control has. See `docs/accessibility.md` for the
tradeoffs this pattern accepts.

### 6.2 Keyboard contract

The component implements this itself; nothing is inherited from a
native `<select>`.

On the **button**:

| Key                             | Action                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| `Tab` / `Shift+Tab`             | Move focus to / from the button (one tab stop).                                             |
| `ArrowDown` / `Enter` / `Space` | Open, with the currently-selected option active (else index 0). Focus moves to the listbox. |
| `ArrowUp`                       | Open with the **last** option active. Focus moves to the listbox.                           |

On the **listbox**:

| Key                     | Action                                                                                                                                                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ArrowDown` / `ArrowUp` | Move the active option. Clamps at the ends — it does not wrap.                                                                                                                                                                                                      |
| `Home` / `End`          | Jump to the first / last option.                                                                                                                                                                                                                                    |
| `Enter` / `Space`       | Select the active option, apply it, close, and return focus to the button.                                                                                                                                                                                          |
| `Escape`                | Close and return focus to the button **without** changing the value.                                                                                                                                                                                                |
| `PageUp`                | Move the active option up ten. Clamps at the first.                                                                                                                                                                                                                 |
| `PageDown`              | Move the active option down ten. Clamps at the last.                                                                                                                                                                                                                |
| `Tab`                   | Close and move on — focus goes to the button first, without cancelling the key, so the browser's default Tab proceeds from the picker's position. Hiding the focused list first would drop focus to `<body>` and restart Tab from the top of the document.          |
| Printable character     | Typeahead over the option **labels**; the buffer resets after 500 ms of inactivity. A single character advances to the **next** match and repeating it cycles onward; a buffer of differing characters refines the match from the active option. Search wraps once. |

Pointer behaviour: clicking an option selects it, applies it, and closes the listbox — the same close
`Enter` performs; clicking the button
again closes the listbox; clicking outside the root closes it; focus
leaving the root closes it. None of the close-only paths change the
value.

### 6.3 Internationalisation

- `label` and entries of `themeLabels` are passed through verbatim.
- No user-facing strings are hardcoded.
- `dir` and writing direction inherit from the document.

### 6.4 Preloading strategy (consumer choice)

The default ("swap-link") loads exactly one theme at a time. A consumer
who wants instant switching can:

1. Drop their own `<link rel="stylesheet"
href="/assets/themes/{slug}.css">` tags for every theme in the
   document `<head>` (so all theme CSS files are preloaded and parsed).
2. Continue to use this select — the select still updates `data-theme`,
   and because every theme's CSS rule set is scoped to
   `:root[data-theme="{slug}"]`, the active rules switch instantly with
   the attribute.

This is documented in §6.4 of `index.md` for adopters who care about
zero-flicker switching.

## 7. Testing acceptance criteria

`ThemePicker.test.tsx` must assert every numbered item below. Tests run
under vitest + jsdom + `@testing-library/react`.

1. Markup shape:
   1. Renders a `<button type="button">` with `aria-haspopup="listbox"`,
      `aria-expanded="false"`, and an `aria-controls` that resolves to an
      element with `role="listbox"`.
   2. The button holds `<svg class="theme-picker-icon" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" stroke="none"/></svg>` (U+25D1, `◑`).
   3. The root is a `<div>` whose class is `theme-picker` plus the
      consumer's `class`.
2. `aria-label` is the supplied `label` on **both** the button and the
   listbox.
3. Renders exactly one `.theme-picker-option` per entry in `themes`, and
   the hidden input carries the supplied `name` and the resolved slug as
   its `value`.
4. Open state:
   1. The listbox is `hidden` until the button is activated; activating
      it removes `hidden` and flips `aria-expanded` to `"true"`.
   2. Exactly one option has `aria-selected="true"` — the active theme.
5. The rendering shows `themeLabels[slug]` when supplied, or the slug
   with each hyphen-separated word title-cased otherwise (e.g.
   `"light"` → `"Light"`). The word `"default"` never appears.
6. After mount with no consumer-supplied value/storage/`defaultValue`,
   the resolved initial value is `"light"` when present in `themes`,
   otherwise `themes[0]`. It is written to
   `document.documentElement.dataset.theme`.
7. After mount, a `<link rel="stylesheet"
data-lily-theme-picker="{name}">` exists in `document.head` and its
   `href` equals `${normalize(themesUrl)}${initial}${extension}`.
8. Choosing a different option updates the link `href`,
   `document.documentElement.dataset.theme`, and fires `onChange` with
   the new slug.
9. When `storageKey` is set, the active slug is written to
   `localStorage` and read back on a fresh mount.
10. When `value` is supplied as a prop, the initial-value resolution
    skips storage and defaults and uses the supplied value.
11. When `themesUrl` does not end with `/`, the constructed URL still
    has exactly one `/` between the directory and the slug.
12. Extra attributes spread through onto the root `<div>` (e.g.
    `data-testid`).
13. A custom `children` render prop:
    1. Replaces the default icon inside the button (the
       `.theme-picker-icon` svg is absent) and receives `ChildArgs` —
       `value`, `open`, `labelFor`.
    2. Sees `open === true` once the listbox is expanded.
14. Opening from the button:
    1. `ArrowDown`, `Enter`, and `Space` each open the listbox.
    2. `ArrowUp` opens with the last option active.
    3. Opening moves focus to the listbox element.
15. Moving within the listbox:
    1. `ArrowDown` / `ArrowUp` move `aria-activedescendant` and clamp at
       the top rather than wrapping.
    2. `ArrowDown` clamps at the last option.
    3. Exactly one option carries `data-active`, and it is the active one.
    4. `Home` / `End` jump to the first / last option.
16. Committing and dismissing:
    1. `Enter` selects the active option, applies it, and closes
       (`hidden` returns, `aria-expanded` returns to `"false"`).
    2. `Enter` returns focus to the button.
    3. `Space` selects the active option and closes.
    4. `Escape` closes and refocuses the button without changing
       `data-theme`.
    5. `Tab` closes the listbox after parking focus on the button, so the
       browser's default Tab proceeds from the picker's position.
17. Typeahead:
    1. A printable character moves `aria-activedescendant` to the next
       option whose label starts with it.
    2. Differing characters accumulate within the buffer window, refining
       the match anchored on the active option.
    3. The buffer resets after the 500 ms idle window, so the next
       character starts a fresh search.
18. Pointer interaction:
    1. Clicking an option selects and applies it, and closes the listbox.
    2. Clicking outside closes the listbox without changing the theme.
    3. Clicking the button again closes the listbox.

The pure helpers `normalizeThemesUrl`, `themeHref`, `themeName`, and
`matchSystemTheme` are additionally covered by direct unit tests of
§5.1, including `matchSystemTheme` resolving dark, resolving light,
returning `""` for an unsupported slug, and returning `""` when
`matchMedia` is unavailable.

### Accessibility hardening

| Clause | Test asserts                                                                                                              |
| ------ | ------------------------------------------------------------------------------------------------------------------------- |
| §7.21  | `Tab` from the open list puts focus on the button before closing, so the default Tab proceeds from the picker's position. |
| §7.22  | A repeated typeahead character cycles through its matches; a multi-character buffer refines from the active option.       |
| §7.23  | `PageUp` / `PageDown` move the cursor by ten, clamped.                                                                    |
| §7.24  | An empty list opens without `aria-activedescendant`.                                                                      |

### Idempotent apply (mirrors §5.3)

| Clause | Test asserts                                                                                                      |
| ------ | ----------------------------------------------------------------------------------------------------------------- |
| §7.25  | Controlled mode fires `onChange` once per changed value: the consumer writing the value back does not re-fire it. |

### Tooltip

| Clause | Test asserts                                                                                                                                                   |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| §7.26  | Renders `.theme-picker-tooltip` with `role="tooltip"` right after the button, holding `label`, `hidden` at rest, and the button carries no `aria-describedby`. |
| §7.27  | Pointer over the button shows it; leaving hides it.                                                                                                            |
| §7.28  | It stays visible while the pointer is over the tooltip itself.                                                                                                 |
| §7.29  | Keyboard focus on the button (`:focus-visible`) shows it; blur hides it; mouse-induced focus does not.                                                         |
| §7.30  | `Escape` on the button dismisses it without moving focus; re-entering shows it again.                                                                          |
| §7.31  | It is never shown while the listbox is open.                                                                                                                   |
| §7.32  | Pointer hover shows it with focus elsewhere; `Escape` pressed on `document.body` or another element dismisses it without moving focus.                         |
| §7.33  | The `document` `keydown` listener exists only while the tooltip is visible: added once, removed on hide and on unmount.                                        |

## 8. Out-of-scope (future, not implemented here)

- A complementary `ThemeView` helper that displays the active theme. The
  headless `ThemeView` already exists upstream.
- A `prefers-color-scheme` integration that auto-picks light/dark on
  first visit. Easy to add as a follow-up by mapping the media query to
  a slug in the consumer.
- A non-`<link>` loader that injects a `<style>` block (useful for CSP
  contexts that block external stylesheets but allow inline). Could be
  added behind a `loader` prop.
- A `preload` prop that adds `<link rel="preload" as="style">` tags for
  every available theme.

## 9. Tracking

- Package directory: `lily-design-system-solid-theme-picker/` (top-level subproject; until 2026-10-10 inside `lily-design-system-react-helpers/`)
- Spec version: 0.1.0
- Created: 2026-06-05
- License: MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B (or
  contact for other terms)
- Contact: Joel Parker Henderson &lt;joel@joelparkerhenderson.com&gt;

## Open state and disabled (2026-10-16)

`open?: boolean`, `defaultOpen?: boolean`, `onOpenChange?: (open: boolean) => void` and `disabled?: boolean`, ported from the Svelte canonical (its spec section "Open state and disabled"). Idiom: a controlled-or-uncontrolled prop pair instead of a bindable. With `open` given the picker is controlled: a user action calls `onOpenChange(next)` and the parent applies it; otherwise the picker holds the state and calls `onOpenChange` for each change. Mounting open is not a change. `disabled` is passed to the headless `IconButton` and an open popup closes when it becomes true. Tests: "open state and disabled".

## Native select variant (2026-10-30, RFC 3 prototype; ported from Svelte)

`variant?: "listbox" | "select"`, default `"listbox"`. With `"select"` the root is `<div class="theme-picker {class}" data-variant="select">` holding one
`<select class="theme-picker-select" name="{name}" aria-label="{label}" disabled?>` and one
`<option class="theme-picker-option" value="{slug}" selected?>{label for slug}</option>` per theme; no button,
listbox, tooltip or hidden input. Initial value resolution (§5.2) and applying (§5.3) are unchanged. The `<select>` is controlled by the resolved value (Solid marks the matching option `selected` in server-rendered markup); `onChange` on the select calls the same `setTheme` as a listbox choice. Keyboard,
typeahead and the mobile picker are the platform's: the component adds no key handlers. Styling with
`appearance: base-select` belongs in theme CSS behind `@supports (appearance: base-select)` (see the Svelte package's
`docs/styling.md`). Tests: `ThemePicker.test.tsx`, 'variant="select"'.

## Follow this device, kept in a cookie (2026-11-16)

Ported from the Svelte reference ([spec §5.6 and §5.7](../../lily-design-system-svelte-theme-picker/spec/index.md#56-follow-this-device-2026-11-16)). Props: `systemLabel`, `systemThemes` and `cookieName`; `onChange(theme, choice)`.

- With the system label set, the options are `"system"` (`SYSTEM_THEME`) first, then the themes; that option also carries
  `theme-picker-option-system`, the hook the themes draw the line under. The select variant puts
  `<hr class="theme-picker-separator">` after it.
- While `"system"` is chosen the picker applies the light or dark theme from `prefers-color-scheme`, and follows the device
  when it switches. With the label set and nothing kept, the picker starts there.
- The change callback also receives the choice (`"system"` or the slug), so a controlled consumer keeps following the device.
- With a cookie name, the choice (not the theme it applied) is kept in a first-party cookie: `Path=/`, `SameSite=Lax`,
  `Secure` on https, 400 days. It is read before `localStorage`; a value that is not one of the choices is ignored.
- The pure helpers are `theme-choice.ts`, copied from `shared/theme-choice.ts` by `bin/sync-shared-modules`: never edit
  this copy. Tests: `ThemePicker.system.test.tsx`.

## Where the choice is kept (2026-11-16; cookie opt-in 2026-11-24)

Ported from the Svelte reference ([spec §5.8](../../lily-design-system-svelte-theme-picker/spec/index.md#58-where-the-choice-is-kept-2026-11-16-cookie-opt-in-2026-11-24)).
With the `storageKey` / `cookieName` props not given, the choice is kept in `localStorage`, under `lily-{name}` (`lily-theme`), and in no cookie. A first-party cookie is kept only
when the cookie name is given, such as `lily-theme`, for a server-rendered page (2026-11-24, tasks.md P41-T5c). An empty
storage key turns `localStorage` off. Nothing is written on the first load, only when the choice changes.
