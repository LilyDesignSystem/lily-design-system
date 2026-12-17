# TextSizePicker — Specification (Solid helper)

Port of the canonical Svelte contract
([`../lily-design-system-svelte-helpers/lily-design-system-svelte-text-size-picker/spec/index.md`](../../lily-design-system-svelte-text-size-picker/spec/index.md)).
The §7 numbering matches the Svelte spec so cross-framework tests line up,
and it matches the sibling `theme-picker` / `locale-picker` specs so all
three helpers can be read side by side.

## 1. Purpose

A headless control that lets a user pick a text size and have the app
remember it. The component owns DOM application + persistence; the
consumer owns the actual typography via CSS keyed on
`[data-text-size="{slug}"]`.

## 2. Scope

In scope: rendering an icon button that opens a listbox of the available
sizes, owning the whole keyboard contract, resolving the initial value,
writing `data-text-size` to a target, persistence, change events.

Out of scope: the CSS that maps a slug to a `font-size`/scale, picking
default sizes, or any visual styling — including positioning the
listbox. There is no themesUrl/extension, no managed `<link>`, and no
locale/lang/dir logic — this helper sets one data attribute only.

There is deliberately **no detection prop**. Unlike `theme-picker`
(`prefers-color-scheme`) and `locale-picker` (`navigator.languages`),
the platform exposes no "preferred text size" signal a component could
read, so first-visit resolution falls straight through to
`defaultValue` / `"medium"`.

## 3. Architectural decisions

- **Button + listbox, not a native `<select>`.** The control is an icon
  button (`aria-haspopup="listbox"`) that toggles a `<ul role="listbox">`,
  following the WAI-ARIA APG listbox pattern. The component therefore
  owns the keyboard contract itself (§6.2) rather than inheriting it
  from the platform. This is the same shape `theme-picker` and
  `locale-picker` use, so a row of Lily preference controls in one
  banner is visually and semantically uniform. A hidden
  `<input type="hidden" name="{name}">` carries the active slug so the
  control still participates in ordinary form submission.
- **The icon is a bundled stroke-drawn "A" SVG.** Reversed 2026-09-16
  from the Unicode glyph U+0041 LATIN CAPITAL LETTER A: a bundled SVG
  is not font-dependent, matching the other four page-header pickers.
  Before that reversal, "A" was chosen over U+1F5DB DECREASE FONT SIZE
  SYMBOL, which has no real glyph in common font stacks — it falls
  back to a crude bitmap shape — and means _decrease_ rather than
  _size_.
- **Ids come from `createUniqueId`.** The listbox id and every option id derive
  from Solid's `createUniqueId`, so they are stable across server and client
  render and survive hydration. No `Math.random`, no `Date.now`.
- **SSR-safe.** All DOM mutations happen inside `createEffect`, which only
  runs on the client.
- **No dependencies beyond `solid-js`, `@solidjs/web` and `@lilydesignsystem/solid-headless`.**
- **Controlled or uncontrolled `value`.**

## 4. Public API

### 4.1 Props

| Prop           | Type                               | Required | Default                                                      | Purpose                                                                                             |
| -------------- | ---------------------------------- | -------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `label`        | `string`                           | yes      | —                                                            | Accessible name for the button and the listbox.                                                     |
| `sizes`        | `string[]`                         | yes      | —                                                            | Available size slugs (e.g. `["small","medium","large","x-large"]`).                                 |
| `value`        | `string`                           | no       | `undefined` (uncontrolled)                                   | Currently selected size slug. When supplied, the component is controlled.                           |
| `defaultValue` | `string`                           | no       | `"medium"`, else `"normal"`, else first non-user-chosen item | Initial size when nothing else is supplied.                                                         |
| `storageKey`   | `string`                           | no       | `undefined`                                                  | If set, persist the selection to `localStorage` under this key.                                     |
| `name`         | `string`                           | no       | `"text-size"`                                                | `name` of the hidden input that carries the value in a form.                                        |
| `target`       | `HTMLElement \| null`              | no       | `document.documentElement`                                   | Element that receives `data-text-size`.                                                             |
| `sizeLabels`   | `Record<string, string>`           | no       | `{}`                                                         | Optional pretty labels per slug.                                                                    |
| `children`     | `(args: ChildArgs) => JSX.Element` | no       | the default "A" icon                                         | Replaces the icon **inside the button**. It does not render the options — the component owns those. |
| `onChange`     | `(size: string) => void`           | no       | `undefined`                                                  | Fires after the control applies a new size.                                                         |
| `class`        | `string`                           | no       | `""`                                                         | Extra CSS class on the root `<div>`.                                                                |
| `...restProps` | any HTML `<div>` attributes        | no       | —                                                            | Spread onto the root `<div>`.                                                                       |

### 4.2 ChildArgs

```ts
type ChildArgs = {
  /** Currently selected size slug. */
  value: string;
  /** Is the listbox open? */
  open: boolean;
  /** Resolve a slug to its display label. */
  labelFor: (size: string) => string;
};
```

The render output replaces the default
`<span class="text-size-picker-icon" aria-hidden="true">A</span>`. It
sits inside the button, whose accessible name always comes from `label`
via `aria-label` — so custom icon content should be `aria-hidden` and
must never be relied on for naming.

### 4.3 DOM contract

```html
<div
  class="text-size-picker {class}"
  ...restProps
>
  <input
    type="hidden"
    name="{name}"
    value="{value}"
  />
  <button
    type="button"
    class="text-size-picker-button"
    aria-label="{label}"
    aria-haspopup="listbox"
    aria-expanded="false"
    aria-controls="{listId}"
  >
    <span
      class="text-size-picker-icon"
      aria-hidden="true"
      >A</span
    >
  </button>
  <div
    class="text-size-picker-tooltip"
    role="tooltip"
    id="{tooltipId}"
    hidden
  >
    {label}
  </div>
  <ul
    class="text-size-picker-list"
    id="{listId}"
    role="listbox"
    aria-label="{label}"
    tabindex="-1"
    hidden
    aria-activedescendant="{optionId of active, only while open}"
  >
    <li
      class="text-size-picker-option"
      id="{optionId}"
      role="option"
      aria-selected="true|false"
      data-active
    >
      Medium
    </li>
  </ul>
</div>
```

**Tooltip.** `.text-size-picker-tooltip` is a sibling of the button, always in the DOM, `hidden` at rest, holding the button's `label` text. It is shown while the pointer is over the button or over the tooltip itself (hoverable) and while the button has keyboard focus (`:focus-visible`, falling back to shown where unsupported); `Escape` dismisses it without moving focus, wherever focus is while the tooltip is visible (a `document`-level `keydown` listener, present only while it is shown, so hover alone suffices; WCAG 1.4.13) (until the pointer enters or focus leaves and returns); it is never shown while the listbox is open. It is purely visual: the text duplicates the button's `aria-label`, so it is deliberately **not** linked with `aria-describedby`. Position and appearance are consumer/theme CSS, via the `hidden` attribute. State lives in a small `usePickerTooltip` hook inside the component file; the added `.text-size-picker-tooltip` element is the only new API.

- **Root element:** `<div class="text-size-picker {class}">`.
  Rest props spread onto this `<div>`.
- **Hidden input** carries the active slug so the control participates
  in ordinary form submission.
- **Button.** `type="button"`, class hook `text-size-picker-button`,
  `aria-label="{label}"`, `aria-haspopup="listbox"`, `aria-expanded`
  tracking open state, `aria-controls` pointing at the listbox id.
- **Icon.** `<svg class="text-size-picker-icon" viewBox="0 0 16 16" aria-hidden="true">…</svg>`
  — a bundled stroke-drawn "A" SVG (reversed 2026-09-16 from the
  Unicode glyph U+0041, formerly exported as
  `LATIN_CAPITAL_LETTER_A`). It is `aria-hidden`, so the button's
  accessible name comes solely from `label`. Supplying `children`
  replaces the icon.
- **Listbox.** `<ul class="text-size-picker-list" role="listbox"
aria-label="{label}" tabindex="-1">`, `hidden` while closed. While
  open it carries `aria-activedescendant` set to the active option's id.
- **Options.** One `<li class="text-size-picker-option" role="option">`
  per size slug, each with a `createUniqueId`-derived `id`, `aria-selected` set to
  whether it is the active size, and `data-active` present on the
  keyboard-active option only.
- `labelFor(slug)` returns `sizeLabels[slug]` when supplied; otherwise
  `sizeName(slug)`. The component never emits the word "default".
- `data-text-size="{slug}"` is set on the `target` element on every apply.
- The package ships no CSS, so the listbox has no positioning: consumers
  supply the `position: relative` / `position: absolute` pair.

### 4.4 Exports

`index.ts` exports:

- `TextSizePicker` (the component, both default and named export)
- `sizeName` (the pure helper; the single implementation of the
  title-casing label rule, mirroring `themeName` in theme-picker and
  `localeName` in locale-picker)
- `type Props`, `type ChildArgs`

No glyph constant is exported: the default icon is a bundled SVG, not
a swappable character value (reversed 2026-09-16). The former
`LATIN_CAPITAL_LETTER_A` export is gone; use the `children` render
prop to replace the icon instead.

## 5. Behaviour

### 5.1 Initial value resolution

On first effect run in the browser, the initial size is the first
non-empty value of:

1. `value` (controlled mode)
2. `localStorage.getItem(storageKey)` (only if `storageKey` is set and
   the read does not throw)
3. `defaultValue`
4. `"medium"` (if `"medium"` is in `sizes`)
5. `"normal"` (if `"normal"` is in `sizes`)
6. the first size not in `USER_CHOSEN_SIZES`
7. `""` (no apply happens — the browser's own size stays)

The user-chosen steps (`tiny`, `tinier`, `tiniest`, tasks.md P96-T40) are
below `1rem`: a person may choose one, and a stored or bound choice is
kept, but they are never the default. A `defaultValue` among them throws a `RangeError` when the picker is built, which reaches the consumer's `Errored` boundary. `TEXT_SIZE_STEPS` (the ten-step scale, `largest` to `tiniest`), `USER_CHOSEN_SIZES` and `initialSize(sizes, defaultValue)` are exported.

No system-preference step exists; see §2.

### 5.2 Applying a size

Applying a size `slug` performs, in order:

1. Set `data-text-size="{slug}"` on the resolved target element. If
   `target` is `null` or `undefined`, use `document.documentElement`.
2. If `storageKey` is set, write the slug to `localStorage` inside a
   try/catch (so private-mode / quota errors are silently swallowed).
3. Call `onChange(slug)` if supplied.

Applying is **idempotent**: a size already applied is a no-op, so none
of the steps above repeat and `onChange` does not re-fire. In controlled
mode `setSize` applies straight away and the consumer's `onChange`
writes the value back, which re-runs the apply effect — without the
guard every selection fired `onChange` (and rewrote storage) twice.

### 5.3 Open / close lifecycle

- Opening sets the active option to the currently-selected size, or to
  index 0 when nothing matches — except `ArrowUp` on the button, which
  opens with the **last** option active.
- Opening moves focus to the `<ul role="listbox">` (it is `tabindex="-1"`);
  the active option is tracked with `aria-activedescendant`, not with
  roving DOM focus.
- Closing via a selection or `Escape` returns focus to the button.
  Closing via `Tab`, an outside click, or focus leaving the root does
  **not** move focus back.
- Selecting applies the size through §5.2. `Escape`, an outside click,
  and focus loss all close without changing the value.
- The active option is kept in view with `scrollIntoView({ block:
"nearest" })` as it moves.

### 5.4 Labels

`labelFor(slug)` returns `sizeLabels[slug]` if present, else
`sizeName(slug)` — the slug title-cased per hyphen-word (`x-large` →
`X Large`). The word "default" is never emitted.

### 5.5 Reactivity and SSR

A single `createEffect` re-applies the size whenever the resolved value
changes. During server rendering no effects run and no DOM is touched;
the markup renders with the value supplied by the consumer (if any).
Controlled when `value !== undefined`; otherwise uncontrolled with
internal `createSignal`.

## 6. Accessibility

### 6.1 Roles and properties

| Element      | Role / property                                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| `<button>`   | `aria-label={label}`, `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls`                                  |
| icon element | `aria-hidden="true"` — never part of the accessible name.                                                          |
| `<ul>`       | `role="listbox"`, `aria-label={label}`, `tabindex="-1"`, `hidden` while closed, `aria-activedescendant` while open |
| `<li>`       | `role="option"`, `aria-selected`, `data-active` on the keyboard-active option                                      |

WCAG 2.2 AAA target. This helper is the one that most directly serves
**1.4.4 (Resize Text)** and **1.4.12 (Text Spacing)**: it exists so a
user can pick a comfortable reading size the app then remembers.

The icon carries no accessible name, so `label` is load-bearing: it is
the only name the control has. See [`../docs/accessibility.md`](../docs/accessibility.md)
for the tradeoffs this pattern accepts.

### 6.2 Keyboard contract

The component implements this itself; nothing is inherited from a native
`<select>`.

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

- `label` and entries of `sizeLabels` are passed through verbatim.
- No user-facing strings are hardcoded, including the word "default".
- `dir` and writing direction inherit from the document.

## 7. Testing acceptance criteria

`TextSizePicker.test.tsx` must assert every numbered item below. Tests
run under vitest + jsdom + `@testing-library/react`.

1. Markup shape:
   1. Renders a `<button type="button">` with `aria-haspopup="listbox"`,
      `aria-expanded="false"`, and an `aria-controls` that resolves to an
      element with `role="listbox"`.
   2. The button holds the default `<svg class="text-size-picker-icon"
aria-hidden="true">` "A" icon.
   3. The root is a `<div>` whose class is `text-size-picker` plus the
      consumer's `class`.
2. `aria-label` is the supplied `label` on **both** the button and the
   listbox.
3. Renders exactly one `.text-size-picker-option` per entry in `sizes`,
   and the hidden input carries the supplied `name` (default
   `"text-size"`) and the resolved slug as its `value`.
4. Open state:
   1. The listbox is `hidden` until the button is activated; activating
      it removes `hidden` and flips `aria-expanded` to `"true"`.
   2. Exactly one option has `aria-selected="true"` — the active size.
5. The rendering shows `sizeLabels[slug]` when supplied, or the slug
   with each hyphen-separated word title-cased otherwise (e.g.
   `"x-large"` → `"X Large"`). The word `"default"` never appears.
6. After mount with no consumer-supplied value/storage, the resolved
   initial value is `"medium"` when present in `sizes`, otherwise
   `"normal"`, otherwise the first size that is not user-chosen;
   `defaultValue` wins over that fallback, and a user-chosen
   `defaultValue` throws (P96-T40).
7. The resolved size is written as `data-text-size` on
   `document.documentElement`, or on `target` when supplied — in which
   case the document root is left untouched.
8. Choosing a different option updates `data-text-size` and fires
   `onChange` with the new slug.
9. When `storageKey` is set, the active slug is written to
   `localStorage` and read back on a fresh mount.
10. When `value` is supplied as a prop, the initial-value resolution
    skips storage and defaults and uses the supplied value.
11. _(reserved — no URL construction in this helper; the clause number
    is kept so the numbering aligns with theme-picker.)_
12. Extra attributes spread through onto the root `<div>` (e.g.
    `data-testid`).
13. A custom `children` render prop:
    1. Replaces the default icon inside the button (the
       `.text-size-picker-icon` svg is absent) and receives `ChildArgs`
       — `value`, `open`, `labelFor`.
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
       `data-text-size`.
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
    2. Clicking outside closes the listbox without changing the size.
    3. Clicking the button again closes the listbox.

The pure helper `sizeName` is additionally covered by a direct unit test,
plus a test that the component's default option text equals it.

### Accessibility hardening

- §7.14 `Tab` from the open list puts focus on the button before
  closing, so the default Tab proceeds from the picker's position.
- §7.15 A repeated typeahead character cycles through its matches;
  a multi-character buffer refines from the active option.
- §7.16 `PageUp` / `PageDown` move the cursor by ten, clamped.
- §7.17 An empty list opens without `aria-activedescendant`.

### Idempotent apply

- §7.19 Controlled mode fires `onChange` once per changed value:
  the consumer writing the value back does not re-fire it.

### Tooltip

- §7.20 Renders `.text-size-picker-tooltip` with `role="tooltip"` right after the button, holding `label`, `hidden` at rest, and the button carries no `aria-describedby`.
- §7.21 Pointer over the button shows it; leaving hides it.
- §7.22 It stays visible while the pointer is over the tooltip itself.
- §7.23 Keyboard focus on the button (`:focus-visible`) shows it; blur hides it; mouse-induced focus does not.
- §7.24 `Escape` on the button dismisses it without moving focus; re-entering shows it again.
- §7.25 It is never shown while the listbox is open.
- §7.26 Pointer hover shows it with focus elsewhere; `Escape` pressed on `document.body` or another element dismisses it without moving focus.
- §7.27 The `document` `keydown` listener exists only while the tooltip is visible: added once, removed on hide and on unmount.

## 8. Out-of-scope (future, not implemented here)

- A system text-size detection prop. No platform signal exists — see §2.
- A complementary `TextSizeView` helper that displays the active size.
- Shipping the typography scale. The slug → `font-size` mapping is
  consumer CSS, by design.

## 9. Tracking

- Package directory: `lily-design-system-solid-text-size-picker/` (top-level subproject; until 2026-10-10 inside `lily-design-system-react-helpers/`)
- Created: 2026-06-05
- License: MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B (or
  contact for other terms)
- Contact: Joel Parker Henderson &lt;joel@joelparkerhenderson.com&gt;

## Open state and disabled (2026-10-16)

`open?: boolean`, `defaultOpen?: boolean`, `onOpenChange?: (open: boolean) => void` and `disabled?: boolean`, ported from the Svelte canonical (its spec section "Open state and disabled"). Idiom: a controlled-or-uncontrolled prop pair instead of a bindable. With `open` given the picker is controlled: a user action calls `onOpenChange(next)` and the parent applies it; otherwise the picker holds the state and calls `onOpenChange` for each change. Mounting open is not a change. `disabled` is passed to the headless `IconButton` and an open popup closes when it becomes true. Tests: "open state and disabled".

## First visit (tasks.md P48-T14b)

With `storageKey`, nothing is written to `localStorage` until the person chooses: the starting value (stored, detected or default) is
not stored, as the theme picker. A stored choice is still restored.
