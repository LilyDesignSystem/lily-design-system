# TextSizePicker (Angular helper)

A reusable Angular 20 headless **text-size picker**. Renders an icon
button that opens a [WAI-ARIA APG listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)
of text-size slugs and, on every change, sets
`data-text-size="{slug}"` on a target element (default
`document.documentElement`), optionally persisting the choice to
`localStorage`. Same shape as the sibling `theme-picker` and
`locale-picker` helpers. Ships no CSS — the consumer supplies the
listbox positioning and maps each size slug to real typography, e.g.:

```css
:root[data-text-size="small"] {
  font-size: 87.5%;
}
:root[data-text-size="medium"] {
  font-size: 100%;
}
:root[data-text-size="large"] {
  font-size: 112.5%;
}
:root[data-text-size="x-large"] {
  font-size: 125%;
}
```

This supports WCAG 2.2 — 1.4.4 (Resize Text) and 1.4.12 (Text
Spacing) — by letting users pick a comfortable reading size that the
app remembers.

## Usage

```ts
import { Component, signal } from "@angular/core";
import { TextSizePicker } from "@lilydesignsystem/angular-text-size-picker";

@Component({
  standalone: true,
  imports: [TextSizePicker],
  template: `
    <lily-text-size-picker
      label="Text size"
      [sizes]="['small', 'medium', 'large', 'x-large']"
      [(value)]="size"
      storageKey="lily-text-size"
    />
  `,
})
export class SettingsPage {
  size = signal("");
}
```

## Inputs / outputs

| Input / output | Type                    | Required | Description                                                |
| -------------- | ----------------------- | -------- | ---------------------------------------------------------- |
| `label`        | `string`                | yes      | Accessible name (`aria-label`) for the button and listbox. |
| `sizes`        | `string[]`              | yes      | Available size slugs.                                      |
| `value`        | `string`                | no       | Selected slug. Two-way bindable via `[(value)]`.           |
| `defaultValue` | `string`                | no       | Initial slug when nothing else is supplied.                |
| `storageKey`   | `string`                | no       | If set, persist the slug to `localStorage`.                |
| `name`         | `string`                | no       | `name` of the hidden input (default `"text-size"`).        |
| `target`       | `HTMLElement \| null`   | no       | Element to receive `data-text-size`. Default `<html>`.     |
| `sizeLabels`   | `Record<string,string>` | no       | Pretty labels per slug.                                    |
| `className`    | `string`                | no       | Extra CSS class on the root `<div>`.                       |
| `sizeChange`   | `output<string>`        | no       | Emits after a new size is applied.                         |

## Markup

```html
<div class="text-size-picker">
  <input
    type="hidden"
    name="text-size"
    value="medium"
  />
  <button
    type="button"
    class="text-size-picker-button"
    aria-label="Text size"
    aria-haspopup="listbox"
    aria-expanded="false"
    aria-controls="…-list"
  >
    <svg
      class="text-size-picker-icon"
      viewBox="0 0 16 16"
      aria-hidden="true"
    >
      …
    </svg>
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
    id="…-list"
    role="listbox"
    aria-label="Text size"
    tabindex="-1"
    hidden
  >
    <li
      class="text-size-picker-option"
      role="option"
      aria-selected="true"
      data-active
    >
      Medium
    </li>
  </ul>
</div>
```

The icon is a bundled outline "A" SVG, not a Unicode character
(reversed 2026-09-16) — it renders identically on every platform
regardless of the consumer's installed fonts. `data-active` marks the
keyboard cursor; `aria-selected` marks the size in effect. Style both,
differently.

## Custom icon

Project an `<ng-template>` to replace the icon inside the button. It
receives `{ value, open, labelFor }`; it does **not** render options.

```html
<lily-text-size-picker
  label="Text size"
  [sizes]="sizes"
>
  <ng-template
    lilyTextSizePickerIcon
    let-args
  >
    <svg
      width="16"
      height="16"
      aria-hidden="true"
      focusable="false"
    >
      …
    </svg>
  </ng-template>
</lily-text-size-picker>
```

## Behaviour

Initial value resolves from `value` > storage > `defaultValue` >
`"medium"` (if present) > `"normal"` (if present) > the first size that
is not user-chosen (`tiny`, `tinier`, `tiniest` are never the default;
a `defaultValue` among them throws a `RangeError`, tasks.md P96-T40).
All DOM writes happen inside an
`effect()` guarded on `typeof document`, so the component is SSR-safe.

`labelFor(slug)` returns `sizeLabels[slug]` if present, else delegates
to the exported `sizeName(slug)`, which title-cases the slug per
hyphen-word (`x-large` → `X Large`).

There is no OS-preference detection: unlike `prefers-color-scheme`
for themes or `navigator.languages` for locales, no "preferred text
size" media query exists.

## Keyboard

`ArrowDown` / `Enter` / `Space` open the listbox on the selected
option; `ArrowUp` opens on the last. Inside the listbox: arrows move
the cursor and clamp (no wrap), `Home` / `End` jump, `PageUp` /
`PageDown` move by ten (clamped), printable characters typeahead over
the labels with a 500 ms buffer — a single character advances to the
next match and repeats cycle; differing characters refine — `Enter` /
`Space` select and return focus to the button, `Escape` closes
unchanged, `Tab` closes via the button so the default Tab proceeds
from the picker's position. Clicking an option selects it; clicking
outside closes.

## Accessibility

- WCAG 2.2 AAA target; directly supports 1.4.4 (Resize Text) and
  1.4.12 (Text Spacing).
- The button is icon-only, so `aria-label` is its **entire**
  accessible name. Name the setting ("Text size"), not the widget.
- This is a hand-rolled listbox, not a native `<select>` — it has
  weaker assistive-technology support. See
  [docs/accessibility.md](./docs/accessibility.md) for the full
  tradeoffs.
- Default labels title-case the slug.

## Conventions this package follows

- Angular 20 standalone component with `input<T>()` /
  `input.required<T>()`, `model<string>()`, `output<T>()`.
- `ChangeDetectionStrategy.OnPush`.
- `@for` control flow.
- Strict TypeScript on the public surface.
- No runtime dependency beyond `@angular/core` / `@angular/common`.
- No bundled CSS, fonts, icons, or images.
- All user-facing strings come from inputs.

## License

Dual-licensed under MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or
BSD-3-Clause or CECILL-B. Contact joel@joelparkerhenderson.com for other terms.

---

Lily™ and Lily Design System™ are trademarks.
