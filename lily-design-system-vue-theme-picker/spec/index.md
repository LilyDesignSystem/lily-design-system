# ThemePicker — Specification

Single source of truth for the `@lilydesignsystem/vue-theme-picker`
Vue 3 helper. This file drives implementation, testing, and
documentation in the spec-driven-development style: anything not in
this spec is out of scope; anything in this spec must be exercised by
a test.

Sibling files in this directory:

- `ThemePicker.vue` — the implementation
- `ThemePicker.test.ts` — vitest spec exercising every clause in §4–§7
- `index.ts` — re-export barrel
- `index.md` — user-facing readme

The canonical reference for this helper is the Svelte sibling at
`../../lily-design-system-svelte-helpers/lily-design-system-svelte-theme-picker/`.
This Vue port mirrors the contract and behaviour, swapping in Vue 3
idioms (Composition API, `defineProps`, `defineModel`, `ref`, `watch`,
`onMounted`, slots).

The companion headless catalog entry
(`lily-design-system-vue-headless/components/ThemePicker/`) is a pure
container — a native `<select>` + slot. This helper is the
opinionated, reusable counterpart that owns the dynamic loading
lifecycle.

> **Breaking change (unreleased).** The control is no longer a native
> `<select>`. It is now an icon button (◑, U+25D1 CIRCLE WITH RIGHT
> HALF BLACK) that opens a WAI-ARIA APG listbox. The `placeholder`
> prop is removed — there is no `<select>` left to pin — and the
> default slot now replaces the button glyph rather than the options.
> Everything downstream (managed `<link>` swap, `data-theme`,
> persistence, `change`, initial-value resolution, SSR safety, the
> exported pure helpers) is unchanged.

---

## 1. Goal

Give a Vue 3 application a drop-in, headless theme picker that:

1. Renders an accessible icon button that opens a listbox of available
   themes.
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
  directory.
- Auto-discovering themes via directory listing. Browsers cannot list
  a directory, so the consumer always supplies the list of available
  theme slugs.
- Providing colour, spacing, or typography values. Theme tokens live
  inside each theme CSS file.
- Nuxt-only features. The component only depends on Vue 3 + DOM APIs
  and runs in any Vue 3 host (Nuxt, plain Vite + Vue, Astro, Storybook).
- A `ThemeProvider` style wrapper. Theme application happens at the
  document root, not in a wrapping element.

## 3. Architectural decisions

- **One `<link>` per select name.** Switching themes mutates `href`
  on a single `<link rel="stylesheet"
data-lily-theme-picker="{name}">`. Only the active theme is
  fetched; previously-active CSS is unloaded when the href changes.
  Multiple pickers can coexist by passing distinct `name` props.
- **`data-theme` attribute is the activation switch.** Theme CSS
  files scope their `:root[data-theme="slug"]` rules so authors can
  preload multiple themes (one `<link>` per theme) and switch with
  only the attribute change.
- **TypeScript everywhere.** Public surface is fully typed via a
  `Props` type exported from `ThemePicker.vue` and re-exported from
  `index.ts`.
- **SSR-safe.** All DOM mutations happen inside `onMounted` /
  `watch`, which only run in the browser. The component renders
  cleanly during server-side rendering with no DOM access.
- **No dependencies beyond `vue`.** No localStorage wrappers, no
  fetch wrappers.
- **Two-way bindable `value` via `v-model:value`.** Consumers can
  `v-model:value="theme"` to bind the selected slug. The component is
  fully controlled when `value` is supplied non-empty and uncontrolled
  (resolves from `defaultValue` or storage) otherwise.

## 4. Public API

### 4.1 Props

| Prop               | Type                       | Required | Default                                           | Purpose                                                                                                                                   |
| ------------------ | -------------------------- | -------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `label`            | `string`                   | yes      | —                                                 | Accessible name for **both** the button and the listbox. The button is icon-only, so this is its only name.                               |
| `themesUrl`        | `string`                   | yes      | —                                                 | Base URL of the themes directory. Trailing `/` is auto-normalised.                                                                        |
| `themes`           | `string[]`                 | yes      | —                                                 | Available theme slugs.                                                                                                                    |
| `value`            | `string` (`v-model:value`) | no       | `""`                                              | Currently selected theme slug.                                                                                                            |
| `defaultValue`     | `string`                   | no       | `"light"` if present in `themes`, else first item | Initial theme.                                                                                                                            |
| `storageKey`       | `string`                   | no       | `undefined`                                       | If set, persist the selection to `localStorage` under this key.                                                                           |
| `detectFromSystem` | `boolean`                  | no       | `false`                                           | Resolve `prefers-color-scheme` to a supported theme on first visit. Mirrors `detectFromNavigator` on locale-picker.                       |
| `name`             | `string`                   | no       | `"theme"`                                         | `name` of the hidden input that carries the value in a form. **Also** discriminates the managed `<link data-lily-theme-picker="{name}">`. |
| `extension`        | `string`                   | no       | `".css"`                                          | File extension appended to each slug when constructing the URL.                                                                           |
| `target`           | `HTMLElement \| null`      | no       | `document.documentElement`                        | Element that receives `data-theme`.                                                                                                       |
| `themeLabels`      | `Record<string, string>`   | no       | `{}`                                              | Optional pretty labels per slug.                                                                                                          |
| `class`            | `string`                   | no       | `""`                                              | Extra CSS class on the root `<div>`.                                                                                                      |

### 4.2 Events

| Event          | Payload  | Purpose                                        |
| -------------- | -------- | ---------------------------------------------- |
| `update:value` | `string` | Emitted on selection (drives `v-model:value`). |
| `change`       | `string` | Emitted after the picker applies a new theme.  |

### 4.3 Slots

Default slot — when provided, replaces the **button glyph**. It does
not render the options: the listbox, its `<li role="option">`
children, the keyboard contract, and the apply lifecycle are all
component-owned. The slot receives the following scoped props:

```ts
type SlotArgs = {
  /** Currently selected theme slug. */
  value: string;
  /** Is the listbox open? */
  open: boolean;
  /** Resolve a slug to its display label. */
  labelFor: (theme: string) => string;
};
```

`ChildArgs` is exported as an alias of `SlotArgs`, matching the
canonical Svelte helper's type name.

Whatever the slot renders is decorative: the button's accessible name
always comes from `label` via `aria-label`. Slot content should be
`aria-hidden="true"` or text-free so it does not compete with that
name.

### 4.4 DOM contract

```html
<div
  class="theme-picker {class}"
  ...$attrs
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
      {labelFor(slug)}
    </li>
  </ul>
</div>
```

**Tooltip.** `.theme-picker-tooltip` is a sibling right after the icon button, always in the DOM,
`hidden` at rest, holding the button's `label` text. It is shown while the
pointer is over the button or over the tooltip itself (hoverable) and while
the button has keyboard focus (`:focus-visible`); `Escape` dismisses it without moving focus, wherever focus is while it is visible (a document-level listener, present only while shown; until the pointer or focus re-enters);
clicking the button clears the hover; it is never shown while the listbox is
open. It is purely visual: the text duplicates the button's `aria-label`,
so it is deliberately **not** linked with `aria-describedby` (that would
announce the name twice). Position and appearance are consumer/theme CSS,
via the `hidden` attribute.

- Root element: a `<div class="theme-picker {class}">`. `$attrs`
  falls through to it via the default Vue `inheritAttrs` behaviour.
- The button is icon-only. The icon is a bundled SVG (contrast/
  half-circle, `viewBox="0 0 16 16"`), not a Unicode character
  (reversed 2026-09-16 — see §9 Tracking), wrapped in
  `aria-hidden="true"` so it can never become the accessible name.
- The hidden input preserves form participation and carries `name`.
- `aria-expanded` tracks the open state; `aria-controls` points at the
  listbox id.
- The listbox carries `hidden` while closed, `tabindex="-1"` so it can
  receive focus on open, and `aria-activedescendant` **only while
  open** — it is removed on close.
- One `<li class="theme-picker-option" role="option">` per slug, with
  a stable per-instance `id`, `aria-selected` reflecting the active
  slug, and `data-active` on the keyboard-active option.
- Option ids come from an incrementing module counter
  (`nextThemePickerId()`), so they are stable and SSR-safe — never
  `Math.random()` or `Date.now()`.
- The selection lives in `value` / `v-model:value`, in the hidden
  input, and in `data-theme` on the target.
- `labelFor(slug)` returns `themeLabels[slug]` when supplied;
  otherwise the slug with its first character upper-cased. The picker
  never emits the word "default".
- A single managed `<link rel="stylesheet"
data-lily-theme-picker="{name}">` in `document.head`. Created on
  first apply, reused thereafter.
- `data-theme="{slug}"` is set on the `target` element on every apply.

### 4.5 Re-exports

`index.ts` exports:

- `default` (the component)
- `ThemePicker` (named alias of the default export)
- `normaliseThemesUrl`, `themeHref`, `themeName`, `matchSystemTheme`
  (pure helpers)
- `nextThemePickerId` (per-instance id generator)
- `type Props`, `type SlotArgs`, `type ChildArgs`

No glyph constant — the default icon is inline SVG markup in the
component, not a separately-exported swappable character value.

## 5. Behaviour

### 5.1 URL construction

For a theme slug `slug`, the loaded URL is exactly:

```
normalise(themesUrl) + slug + extension
```

`normalise` ensures exactly one trailing `/`.

### 5.2 Initial value resolution

On `onMounted` in the browser, the initial theme is the first
non-empty value of:

1. `value` (if a consumer supplied a non-empty string).
2. `localStorage.getItem(storageKey)` (only if `storageKey` is set).
3. `matchSystemTheme(themes)` (only if `detectFromSystem` is `true`).
4. `defaultValue`.
5. `"light"` (if `"light"` is in `themes`).
6. `themes[0]`.
7. `""` (no apply happens — select waits for user interaction).

Step 3 occupies the same position navigator detection occupies in
locale-picker, so the two helpers resolve symmetrically:

```
value > storage > DETECTION > defaultValue > "light" / "en" > first
```

Resolution emits `update:value` so consumers binding via
`v-model:value` see the resolved value.

### 5.3 Applying a theme

Applying a theme `slug` performs, in order:

1. Locate or create the managed `<link>` (matched by
   `data-lily-theme-picker="{name}"`).
2. Set `link.href = normalise(themesUrl) + slug + extension`.
3. Set `data-theme="{slug}"` on the resolved target element. If
   `target` is `null` or `undefined`, use `document.documentElement`.
4. If `storageKey` is set, write the slug to `localStorage` inside a
   try/catch (so private-mode / quota errors are silently swallowed).
5. Emit `change` with the slug.

### 5.4 Reactivity

A single `watch` on `value` re-applies the theme whenever it changes
(including the emit from initial-value resolution). Other prop
changes (`themesUrl`, `extension`, `target`, `name`) take effect on
the next theme change, not retroactively.

### 5.5 SSR

During server rendering, no `onMounted` or `watch` callback fires and
no DOM is touched. The markup renders with the value supplied by the
consumer.

## 6. Accessibility

### 6.1 Roles and properties

- A `<button aria-haspopup="listbox" aria-expanded aria-controls>` is
  the trigger. Because it is icon-only, `aria-label={label}` is its
  **only** accessible name — the glyph is `aria-hidden="true"`.
- A `<ul role="listbox" aria-label={label}>` holds one
  `<li role="option" aria-selected>` per slug.
- The active option is conveyed with `aria-activedescendant` on the
  listbox (focus stays on the `<ul>`), per the APG listbox pattern.
- `data-active` mirrors the active option for consumer CSS;
  `aria-selected` mirrors the committed selection for assistive
  technology.

### 6.2 Keyboard contract

Implemented by the component, following the WAI-ARIA APG listbox
pattern. Focus moves to the `<ul>` on open and returns to the button
on commit or cancel.

On the **button**:

| Key                 | Action                                               |
| ------------------- | ---------------------------------------------------- |
| `ArrowDown`         | Open, active option = the selected one (or index 0). |
| `Enter` / `Space`   | Open, active option = the selected one (or index 0). |
| `ArrowUp`           | Open, active option = the **last** option.           |
| `Tab` / `Shift+Tab` | Move focus away (native).                            |

On the **listbox**:

| Key                  | Action                                                                                                                                                                                                                                                     |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ArrowDown`          | Move the active option down one. **Clamps** — no wrapping.                                                                                                                                                                                                 |
| `ArrowUp`            | Move the active option up one. **Clamps** — no wrapping.                                                                                                                                                                                                   |
| `Home` / `End`       | Jump to the first / last option.                                                                                                                                                                                                                           |
| `Enter` / `Space`    | Select the active option, apply it, close, refocus the button.                                                                                                                                                                                             |
| `Escape`             | Close and refocus the button **without** changing the value.                                                                                                                                                                                               |
| `PageUp`             | Move the active option up ten. Clamps at the first.                                                                                                                                                                                                        |
| `PageDown`           | Move the active option down ten. Clamps at the last.                                                                                                                                                                                                       |
| `Tab`                | Close and move on — focus goes to the button first, without cancelling the key, so the browser's default Tab proceeds from the picker's position. Hiding the focused list first would drop focus to `<body>` and restart Tab from the top of the document. |
| Printable characters | Typeahead over the option **labels**, 500 ms buffer reset. A single character advances to the **next** match and repeating it cycles onward; a buffer of differing characters refines the match from the active option. Search wraps once.                 |

Pointer and focus behaviour: clicking an option selects it, applies it, and closes the listbox
— the same close `Enter` performs; clicking
outside the root closes the listbox; focus leaving the root closes it.

### 6.3 Internationalisation

- `label` and entries of `themeLabels` are passed through verbatim.
- No user-facing strings are hardcoded.
- `dir` and writing direction inherit from the document.

## 7. Testing acceptance criteria

`ThemePicker.test.ts` must assert every numbered item below. Tests
run under vitest + jsdom + `@vue/test-utils`.

1. Renders a `<button type="button">` with `aria-haspopup="listbox"`,
   `aria-expanded="false"`, and an `aria-controls` pointing at an
   element with `role="listbox"`. The root is a `<div>` carrying the
   `theme-picker` class hook plus the consumer's `class`. The button
   renders the default SVG icon inside
   `<svg class="theme-picker-icon" aria-hidden="true">`.
2. `aria-label` is the supplied `label` on **both** the button and the
   listbox.
3. Renders one `<li class="theme-picker-option">` per entry in
   `themes`, and a hidden input carrying the supplied `name` and the
   resolved value.
4. The listbox carries `hidden` until the button is activated; then
   `hidden` is dropped and `aria-expanded` becomes `"true"`. Exactly
   one option carries `aria-selected="true"` — the active theme.
5. The default rendering shows `themeLabels[slug]` when supplied, or
   the title-cased slug otherwise. The word `"default"` never appears.
6. After mount with no consumer-supplied value/storage/`defaultValue`,
   the resolved initial value is `"light"` when present in `themes`,
   otherwise `themes[0]`. It is written to
   `document.documentElement.dataset.theme`.
7. After mount, a `<link rel="stylesheet"
data-lily-theme-picker="{name}">` exists in `document.head` and
   its `href` equals
   `${normalise(themesUrl)}${initial}${extension}`.
8. Clicking a different option updates the link `href`,
   `document.documentElement.dataset.theme`, emits `change` with the
   new slug, and round-trips `v-model:value`.
9. When `storageKey` is set, the active slug is written to
   `localStorage` and read back on a fresh mount.
10. When `value` is supplied as a non-empty prop, the initial-value
    resolution skips storage and defaults and uses the supplied
    value.
11. When `themesUrl` does not end with `/`, the constructed URL still
    has exactly one `/` between the directory and the slug. The
    managed `<link>` is discriminated by `name`, so two pickers with
    different names never share a `<link>`.
12. Extra attributes spread through onto the root `<div>` (e.g.
    `data-testid`).
13. A custom default slot replaces the button glyph — the
    `.theme-picker-icon` span is absent — and receives the `SlotArgs`
    contract (`value`, `open`, `labelFor`). Its `open` flag tracks the
    listbox state.
14. `ArrowDown`, `Enter` and `Space` on the button all open the
    listbox. `ArrowUp` opens with the **last** option active. Opening
    moves focus to the `<ul>`.
15. On the listbox, `ArrowDown` / `ArrowUp` move `aria-activedescendant`
    and clamp at both ends rather than wrapping; `Home` / `End` jump to
    the first / last option; exactly one option carries `data-active`.
16. `Enter` selects the active option, applies it, closes the listbox
    (`hidden` returns, `aria-expanded` becomes `"false"`), and returns
    focus to the button. `Escape` closes without changing the value.
    `Tab` closes after moving focus to the button, without cancelling
    the key (see clause 21). `aria-activedescendant` is removed once
    closed.
17. Printable characters run a typeahead over the option labels.
    Clicking an option selects and applies it. Clicking outside the
    root closes the listbox.
18. `themeName(slug)` title-cases each hyphen-separated word, and
    `labelFor` delegates to it so there is exactly one implementation
    of the rule.
19. `matchSystemTheme(themes)` returns `"dark"` when
    `prefers-color-scheme: dark` matches, `"light"` when it does not,
    and `""` when the resolved slug is absent from `themes` **or**
    when `matchMedia` is unavailable (SSR / jsdom).
20. With `detectFromSystem`, the initial theme resolves from the OS
    preference; storage and an explicit `value` still outrank it, and
    detection does nothing unless the prop is set.

### Accessibility hardening

21. `Tab` from the open list puts focus on the button before closing,
    so the default Tab proceeds from the picker's position.
22. A repeated typeahead character cycles through its matches; a
    multi-character buffer refines from the active option.
23. `PageUp` / `PageDown` move the cursor by ten, clamped.
24. An empty list opens without `aria-activedescendant`.
25. Renders `.theme-picker-tooltip` with `role="tooltip"`, holding `label`, `hidden` at rest, and the button carries no `aria-describedby`.
26. Pointer over the button shows it; leaving hides it.
27. It stays visible while the pointer is over the tooltip itself.
28. Keyboard focus (`:focus-visible`) on the button shows it; blur hides it; mouse-induced focus does not.
29. `Escape` on the button dismisses it without moving focus; re-entering shows it again.
30. It is never shown while the listbox is open.
31. `Escape` pressed anywhere (e.g. on `document.body` or another element, with the tooltip shown by pointer hover alone) dismisses it without moving focus; the document `keydown` listener exists only while the tooltip is visible and is removed on hide and on unmount.

## 8. Out-of-scope (future, not implemented here)

- A complementary `ThemeView` helper that displays the active theme.
- _Tracking_ `prefers-color-scheme` changes after first paint. The
  `detectFromSystem` prop resolves the initial value only; consumers
  who want live tracking add a `matchMedia` `change` listener and
  write to the bound ref (see `examples/system-preference.vue`).
- A non-`<link>` loader that injects a `<style>` block.
- A `preload` prop that adds `<link rel="preload" as="style">` tags
  for every available theme.

## 9. Tracking

- Package directory:
  `lily-design-system-vue-theme-picker/` (top-level subproject; until 2026-10-10 inside `lily-design-system-vue-helpers/`)
- Spec version: 0.3.0
- Created: 2026-06-05
- License: MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B
  (or contact for other terms)
- Contact: Joel Parker Henderson &lt;joel@joelparkerhenderson.com&gt;
- **2026-09-16**: default icon changed from the Unicode glyph U+25D1
  CIRCLE WITH RIGHT HALF BLACK (exported as `CIRCLE_WITH_RIGHT_HALF_BLACK`)
  to a bundled outline SVG. Maintainer-directed, applied to all five
  page-header pickers the same day. The glyph constant was removed,
  not renamed — there is no longer a single swappable character value.

## Open state and disabled (2026-10-16)

`v-model:open` (a `defineModel`, default `false`) and `disabled?: boolean`, ported from the Svelte canonical's `open`, `onOpenChange` and `disabled`. Idiom: `update:open` is the change notification, emitted once for each change the picker makes (the user's, or `disabled` closing it) and not for the initial value; with no `v-model` the picker keeps its own state. `disabled` is passed to the headless `IconButton` and an open popup closes when it becomes true. Tests: "open state and disabled".

## Native select variant (2026-10-30, RFC 3 prototype; ported from Svelte)

`variant?: "listbox" | "select"`, default `"listbox"`. With `"select"` the root is `<div class="theme-picker {class}" data-variant="select">` holding one
`<select class="theme-picker-select" name="{name}" aria-label="{label}" disabled?>` and one
`<option class="theme-picker-option" value="{slug}" selected?>{label for slug}</option>` per theme; no button,
listbox, tooltip or hidden input. Initial value resolution (§5.2) and applying (§5.3) are unchanged. Each option carries `:selected`; a `change` calls the same `setTheme` as a listbox choice (`update:value`, then `change` once). `v-model:open` does not apply. Keyboard,
typeahead and the mobile picker are the platform's: the component adds no key handlers. Styling with
`appearance: base-select` belongs in theme CSS behind `@supports (appearance: base-select)` (see the Svelte package's
`docs/styling.md`). Tests: `ThemePicker.test.ts`, 'variant="select"'.

## Follow this device, kept in a cookie (2026-11-16)

Ported from the Svelte reference ([spec §5.6 and §5.7](../../lily-design-system-svelte-theme-picker/spec/index.md#56-follow-this-device-2026-11-16)). Props: `systemLabel`, `systemThemes` and `cookieName`; the `change` event carries `(theme, choice)` and `v-model:value` holds the choice.

- With the system label set, the options are `"system"` (`SYSTEM_THEME`) first, then the themes; that option also carries
  `theme-picker-option-system`, the hook the themes draw the line under. The select variant puts
  `<hr class="theme-picker-separator">` after it.
- While `"system"` is chosen the picker applies the light or dark theme from `prefers-color-scheme`, and follows the device
  when it switches. With the label set and nothing kept, the picker starts there.
- The change callback also receives the choice (`"system"` or the slug), so a controlled consumer keeps following the device.
- With a cookie name, the choice (not the theme it applied) is kept in a first-party cookie: `Path=/`, `SameSite=Lax`,
  `Secure` on https, 400 days. It is read before `localStorage`; a value that is not one of the choices is ignored.
- The pure helpers are `theme-choice.ts`, copied from `shared/theme-choice.ts` by `bin/sync-shared-modules`: never edit
  this copy. Tests: `ThemePicker.system.test.ts`.

## Where the choice is kept (2026-11-16; cookie opt-in 2026-11-24)

Ported from the Svelte reference ([spec §5.8](../../lily-design-system-svelte-theme-picker/spec/index.md#58-where-the-choice-is-kept-2026-11-16-cookie-opt-in-2026-11-24)).
With the `storageKey` / `cookieName` props not given, the choice is kept in `localStorage`, under `lily-{name}` (`lily-theme`), and in no cookie. A first-party cookie is kept only
when the cookie name is given, such as `lily-theme`, for a server-rendered page (2026-11-24, tasks.md P41-T5c). An empty
storage key turns `localStorage` off. Nothing is written on the first load, only when the choice changes.
