# TextSizePicker — Specification (Svelte helper)

Canonical contract for `@lilydesignsystem/svelte-text-size-picker`.
The other framework catalogs (react, vue, angular, blazor, html,
nunjucks) port this spec one-to-one.

## 1. Purpose

A headless control that lets a user pick a text size and have the app
remember it. The component owns DOM application + persistence; the
consumer owns the actual typography via CSS keyed on
`[data-text-size="{slug}"]`.

## 2. Scope

In scope: rendering an icon button that opens a WAI-ARIA APG listbox,
resolving the initial value, writing `data-text-size` to a target,
persistence, change events.
Out of scope: the CSS that maps a slug to a `font-size`/scale, picking
default sizes, or any visual styling.

## 3. HTML

`<div class="text-size-picker {class}">` containing a hidden input
(carries `name`), a `<button class="text-size-picker-button"
aria-label="{label}" aria-haspopup="listbox" aria-expanded
aria-controls>` whose only content is the `aria-hidden` default SVG
icon (a stroke-drawn "A", `viewBox="0 0 16 16"`; bundled, not a
Unicode character — reversed 2026-09-16, replaceable via `children`),
a `<div class="text-size-picker-tooltip" role="tooltip" id hidden>` holding `label`,
and a `<ul class="text-size-picker-list"
role="listbox" aria-label="{label}" tabindex="-1" hidden>` of
`<li class="text-size-picker-option" role="option" aria-selected>`
entries, one per slug, with `data-active` mirroring the
`aria-activedescendant` cursor.

**Tooltip.** `.text-size-picker-tooltip` is a sibling right after the button, always in
the DOM, `hidden` at rest, holding the button's `label` text. It is shown
while the pointer is over the button or over the tooltip itself
(hoverable) and while the button has keyboard focus (`:focus-visible`);
`Escape` dismisses it without moving focus, wherever focus is while the
tooltip is visible (a document-level `keydown` listener present only
while it is visible, so hover-only tooltips are dismissable too —
WCAG 1.4.13) (until the pointer or focus re-enters); it is never shown while the listbox is open. It is purely
visual: the text duplicates the button's `aria-label`, so it is
deliberately **not** linked with `aria-describedby` (that would announce
the name twice). Position and appearance are consumer/theme CSS, via the
`hidden` attribute.

## 4. Props

| Prop           | Type                     | Required | Default       |
| -------------- | ------------------------ | -------- | ------------- |
| `label`        | `string`                 | yes      | —             |
| `sizes`        | `string[]`               | yes      | —             |
| `value`        | `string`                 | no       | `""`          |
| `defaultValue` | `string`                 | no       | —             |
| `storageKey`   | `string`                 | no       | —             |
| `name`         | `string`                 | no       | `"text-size"` |
| `target`       | `HTMLElement \| null`    | no       | `<html>`      |
| `sizeLabels`   | `Record<string,string>`  | no       | `{}`          |
| `onChange`     | `(size: string) => void` | no       | —             |
| `class`        | `string`                 | no       | `""`          |

## 5. Behaviour

On apply: set `data-text-size="{slug}"` on `target`; if `storageKey`,
write to `localStorage`; call `onChange(slug)`. Applying is
**idempotent** — a slug already applied is a no-op, so nothing repeats
and `onChange` does not re-fire; the apply effect can run for reasons
other than a size change, and a consumer whose `onChange` writes
reactive state would otherwise re-enter it until Svelte abandons
updating the component (`effect_update_depth_exceeded`), freezing the
listbox mid-open with a stale `aria-expanded`. Initial value resolves
`value` > storage > `defaultValue` > `"medium"` (if present) >
`"normal"` (if present) > the first size not in `USER_CHOSEN_SIZES` >
none (tasks.md P96-T40). A `defaultValue` in `USER_CHOSEN_SIZES`
(`tiny`, `tinier`, `tiniest`: below `1rem`, the reader's choice only)
throws a `RangeError`; a stored or bound choice of one is kept. SSR-safe (DOM writes guarded / inside effects).

`labelFor(slug)` returns `sizeLabels[slug]` if present, else the slug
title-cased per hyphen-word (`x-large` → `X Large`). The word
"default" is never emitted.

Opening an empty list activates no option, so `aria-activedescendant`
is absent rather than pointing at an id that does not exist.

## 6. Accessibility

WCAG 2.2 AAA target; directly supports 1.4.4 (Resize Text). WAI-ARIA
APG listbox pattern: focus moves to the list, the cursor is
`aria-activedescendant`, arrows clamp, `Home` / `End` jump, `PageUp` /
`PageDown` move by ten (clamped), printable characters typeahead over
the labels (a single character advances to the next match and repeats
cycle; a multi-character buffer refines from the active option),
`Enter` / `Space` select and return focus to the button, `Escape`
closes without changing the value. `Tab` closes — after moving focus
to the button, without cancelling the key, so the browser's default
Tab proceeds from the picker's position instead of restarting from
`<body>` when the focused list is hidden.

## 7. Acceptance criteria

- §7.1 Renders an icon button (`aria-haspopup="listbox"`,
  `aria-expanded`, `aria-controls`) and a `role="listbox"` list.
- §7.2 `aria-label` names both the button and the listbox.
- §7.3 One `role="option"` per size; the hidden input carries `name`.
- §7.4 The selected option is `aria-selected`; the cursor is
  `aria-activedescendant`, mirrored to `data-active`.
- §7.5 Default labels title-case the slug; `sizeLabels` overrides.
- §7.6 Initial value defaults to `"medium"` if present, else `"normal"`,
  else the first size that is not user-chosen (P96-T40).
- P96-T40 `TEXT_SIZE_STEPS` is the ten-step scale, `largest` to `tiniest`;
  `USER_CHOSEN_SIZES` (`tiny`, `tinier`, `tiniest`) are kept per person and
  never the default: a `defaultValue` among them throws a `RangeError`.
- §7.7 Applies `data-text-size` to `document.documentElement`.
- §7.8 Selecting an option with the pointer updates `data-text-size`,
  fires `onChange`, and closes the listbox (`aria-expanded="false"`,
  list `hidden`) — the same close `Enter` performs.
- §7.9 Persists to `localStorage` and re-reads on a fresh mount.
- Stores nothing on a first visit, until a choice: the starting value is not written (tasks.md P48-T14b).
- §7.10 An explicit `value` wins over storage and defaults.
- §7.12 Extra attributes spread onto the root.
- §7.13 Custom `children` rendering receives the size context.
- §7.14 `Tab` from the open list puts focus on the button before
  closing, so the default Tab proceeds from the picker's position.
- §7.15 A repeated typeahead character cycles through its matches;
  a multi-character buffer refines from the active option.
- §7.16 `PageUp` / `PageDown` move the cursor by ten, clamped.
- §7.17 An empty list opens without `aria-activedescendant`.
- §7.18 `onChange` fires once per changed value, not once per effect
  run: a prop change that re-runs the apply effect does not re-fire it.
- §7.19 Every focus move the component makes on its own (opening the
  listbox, returning focus to the button on close/Tab) passes
  `{ preventScroll: true }`, so a listbox rendered partly off-screen
  by unstyled/un-overridden positioning CSS never forces the browser
  to scroll the whole page into view.
- §7.20 Renders `.text-size-picker-tooltip` with `role="tooltip"`, holding `label`, `hidden` at rest, and the button carries no `aria-describedby`.
- §7.21 Pointer over the button shows it; leaving hides it.
- §7.22 It stays visible while the pointer is over the tooltip itself.
- §7.23 Keyboard focus on the button shows it (mouse-induced focus does not); blur hides it.
- §7.24 `Escape` on the button dismisses it; re-entering shows it again.
- §7.25 It is never shown while the listbox is open.
- §7.26 While the tooltip is visible, `Escape` pressed anywhere (e.g. on `document.body` or another element, with the pointer hovering and focus elsewhere) dismisses it without moving focus or preventing default.
- §7.27 The document `keydown` listener exists only while the tooltip is visible: added once on show, never doubled, removed on hide and on unmount.

## Open state and disabled (2026-10-16)

`open?: boolean` (bindable, default `false`), `onOpenChange?: (open: boolean) => void` and `disabled?: boolean` — the same three props `menu-picker` and `settings-picker` already had. `open` is the popup's state: the trigger's click, the keys, Escape, a selection and an outside click all write it, and so can the parent. `onOpenChange` is called once for each change from any source and not for the initial value. `disabled` is passed to the headless `IconButton` (a native `disabled`), so the button leaves the tab order and cannot be clicked, and an open popup is closed when it becomes true. Opening from outside does not move focus; the keys and the pointer still do. Tests: "open state and disabled".
