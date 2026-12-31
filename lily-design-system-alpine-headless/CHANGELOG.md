# Changelog

This subproject is a directory of the canonical Lily Design System™ monorepo,
and does not keep a separate change history.

**The canonical changelog is
[CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md).** It records every change to
this subproject, with reasoning, alongside the rest of the system.

Release highlights and project news: [NEWS.md](NEWS.md).

---

Lily™ and Lily Design System™ are trademarks.

## 0.12.0 — 2026-12-31

- **Added:** every snippet runs on `@alpinejs/csp`, Alpine's build for a policy without `'unsafe-eval'`. `range-fieldset` now uses `lilyRangeFieldset()` from the plugin, and `wheel-picker` uses no template literal; the old markup still works (tasks.md P108-T4).

- **Fixed:** `progress-circle` drew as empty at every value in the reference themes. They draw it from `--progress` (0–100), which the snippet now carries; keep it in step with `aria-valuenow`.

- **Fixed:** a themed `dial` looked the same at every value. It now sets `--dial-value` (0–100, its position within the range), which the reference themes draw; a `style` you pass is kept (in Angular, on the host element).

## 0.11.0 — 2026-12-28

- **Fixed:** an `Editable` field with a `name` now sends the value shown, not a cancelled draft, and a reset restores it. A hidden field in a `PinInputDiv` group takes the whole code and is no longer counted as a digit box (tasks.md P103-T8).

## 0.10.1 — 2026-12-27

- **Fixed** nested navigation now skips unavailable controls, returns focus to the current opener after a render and keeps its path when a listener edits the reported values.

## 0.10.0 — 2026-12-27

- **Fixed:** Field descriptions and error state reach the control. Scroller video previews accept localized descriptions and respect the requested preload setting, including `none`. The default remains `auto`.

- **Fixed:** without `showModal()`, a modal inside a shadow root now makes the page around it inert, which it did not.
  A modal nested in another also stays usable when it opened before the one holding it (tasks.md P96-T54).
- **Fixed:** `ContextMenu` lost focus to the page in Firefox after a right-click: the menu is shown again after that
  click's release, and then had nothing to give focus back to on Escape, a chosen item or Tab. With every item disabled, the
  menu itself now takes focus (tasks.md P85-T17).
- **Fixed:** `government-banner`'s header text also has `government-banner-headline`, and `newsletter-signup`'s email field `newsletter-signup-input`, the sub-classes the other catalogs render (tasks.md P96-T76).
- **Fixed:** `search-input`: the snippet now carries `x-lily-search-input`, so Escape clears the text and stops there, and a dialog or popup around the field stays open. WebKit did neither by itself (tasks.md P96-T60).
- **Fixed:** `Expander` renders its stable sub-classes, `expander-trigger` on the button and `expander-content` on the content, so a theme's rules reach them (tasks.md P96-T75).
- **Added:** `x-lily-disabled-focusable`: a button with `aria-disabled="true"`, not the native `disabled`, stays in the tab order and a click, Enter, Space or a form's implicit submission does nothing (tasks.md P85-T15).

## 0.9.0 — 2026-12-24

- **Fixed (accessibility):** `NavigationMenu` in overflow mode: when the row widens and the focused More button goes, the first link it held takes focus. Focus was lost to the page (WCAG 2.4.3; tasks.md P98-T9).
- **Added:** `x-lily-auto-resize` on a `text-area-input`: the field grows and shrinks with its text, never below `rows`. `data-initial-focus="first"` on a `dropdown-menu`'s popup: it opens on its first item though a later one is checked (tasks.md P85-T8, P87-T16).
- **Added:** `data-close-on-backdrop`, off by default, closes a `dialog` or `drawer` on a click on the backdrop, and a text selection dragged out does not. `data-return-focus="id"` names the element focused on closing, instead of the opener (tasks.md P85-T16).
- **Added:** `lilyCharacterCounter` can count what a person sees as one character, so an emoji is 1 (`unit: "grapheme"`; the default still counts as a native `maxlength` does), stay quiet below a `threshold`, and use your own words through `format`, all in a new fourth argument; `textLength` and `measureText` are at `@lilydesignsystem/alpine-headless/text-length` for your validators (tasks.md P85-T31).
- **Fixed (accessibility):** `editable` with no `aria-label` of its own, named by visible text instead, no longer gives its button a name ending in a comma ("Ward 4, ") (WCAG 4.1.2; tasks.md P85-T24).
- **Fixed:** in `DropdownMenu` and `ContextMenu`, Enter or Space on a disabled item (`aria-disabled="true"`) ran its action. It no longer does, and nor does it in `Menu`, `MenuBar` or a tree. The arrow keys skip disabled, hidden and inert items, Tab closes the menu and goes on from what opened it, and a letter moves to the next item that starts with it (tasks.md P87-T16, as Svelte).
- **Changed:** `check-list-item` is the HTML catalog's new markup (a label holding a native checkbox with `name` and `value`, an optional linked description); bind it with `x-model` on the checkbox (tasks.md P96-T43, as Svelte's P96-T30).

## 0.8.0 — 2026-12-16

- **Changed:** `lilySplitter`'s drag listens on the separator with pointer capture, handles pointercancel, lost capture and right-to-left, and dispatches `lily:commit` once per moving key press and once per drag (tasks.md P85-T9).
- **Added:** `DropdownMenu` opens as the APG menu button does: Enter, Space and ArrowDown on the trigger open it on the checked item or the first, ArrowUp on the last, and a pointer opening focuses the menu itself (tasks.md P85-T8). Its trigger takes custom content, and the trigger and menu carry the `dropdown-menu-trigger` and `dropdown-menu-popup` hooks for anchor positioning.
- **Changed:** a pointer click on a `DropdownMenu` trigger now focuses the menu, not its first item; the arrow keys then move to an item (tasks.md P85-T8).
- **Breaking:** `Badge` is a live region only when asked (tasks.md P85-T5). With `live` it renders `role="status"`; without it, a static badge has no role, or `role="img"` when a `label` names it (`aria-label` is not allowed on a plain `<span>`). A badge whose content changes, such as an unread count, needs `live` to stay announced; a list of static tags is no longer one live region per tag.
- **Fixed:** `lilyDialog` and `lilyModalSurface` ignore a late `close` event that arrives after the dialog was opened again; closing a modal surface beneath another dialog leaves focus in the dialog on top (tasks.md P85-T20).
- **Added:** `lilyDialog(open, dismissible)`: with `dismissible` false, Escape and the native cancel request leave the dialog open.
- **Breaking (renamed):** `editable-form` is now `inline-edit-form` (`EditableForm` → `InlineEditForm`, class `inline-edit-form`), tasks.md P84-T4. There is no alias: rename the old name in your code.
- **Fixed:** `inline-edit-form` no longer cancels on an Escape that a widget inside it has already handled (`event.defaultPrevented`), such as a combobox closing its list.
- **Docs:** `banner.html` shows the `aria-label` that names its region; `collection-list-item.html` says to add `data-lily-item-link` to the heading link for a whole-item link (tasks.md P83-T1).

## 0.7.0 — 2026-12-10 (new components and fixes; published under `next`)

- **Fixed:** `lilyCurrencyInput` removed a decimal comma as it was typed, so "12,50" became 1250. The text now stays as typed; it takes `options.locale`, and marks what it cannot read with `data-amount-invalid` (tasks.md P65-T18).
- **Fixed:** an amount beyond `min` or `max` also sets `data-amount-out-of-range`, and with `options.minError` / `options.maxError` the form does not submit.
- New: nest navigation, `nest-nav`, `nest-list`, `nest-list-item`, `nest-button` and `nest-back-button`: one level of a hierarchy shown at a time, with a way back and focus following the level (experimental; tasks.md Phase 66).

## 0.6.0 — 2026-12-01 (behaviour changes; published under `next`)

- **Fixed:** `lilyTabs`' arrow keys swap in right-to-left, move on Up and Down when `aria-orientation` is vertical, and pass over a disabled tab; the keys come from the shared `attachTabs` (tasks.md P50-T25).

## 0.5.0 — 2026-11-25 (behaviour changes; published under `next`)

- **Behaviour change:** `ageParts` refuses a year, a year and month, a time with no offset, an offset beyond 14:00 and an impossible date, and gives whole days or longer for a date with no time. A value finer than 20 decimal places is refused, not shown as 0. `formatProportion` adds no digits to a percent. No formatter error holds the value it was given.
- **Added:** `precision` on the quantity and range formatters, for a result's recorded precision; durations accept `,` as the decimal sign.
- **Behaviour change:** invalid input throws instead of being clamped or defaulted in `middle-truncation` and `wheel-picker`.
- The licence expression offers CC-BY-SA-4.0 where it offered CC-BY-NC-SA-4.0.

## 0.3.1 — 2026-11-18

- **Fixed:** the plugin could not be imported. `lily-alpine.js` imports `menu-keys.js` and `widget-keys.js`, which the
  package's `files` list left out, so `import lily from "@lilydesignsystem/alpine-headless/plugin"` failed with "Cannot
  find module" in 0.3.0. Both are now shipped, and `bin/smoke-packages` imports the plugin from the packed tarball.
  Published 2026-11-18; 0.3.0 is deprecated on npm with a pointer to 0.3.1.

## 0.3.0 — 2026-11-18 (breaking)

- **Breaking:** the 164 national personal identifier components (an `-input` and a `-view` for each of 82 identifier
  types) move to their own package, `@lilydesignsystem/alpine-headless-identifiers`. They are removed, not re-exported; this package now has the 473 other
  catalog components.
- **Migration:** install `@lilydesignsystem/alpine-headless-identifiers` and import the identifier components from it; their props, class hooks and behaviour
  are unchanged.
