# ThemeSelect

A native `<select>` dropdown for choosing a theme. Children are typically ThemeSelectOption elements (or plain `<option>` elements). The component does not apply the theme — the consumer reacts to `value` changes.

Timing note: ThemeSelectOption children upgrade via "upgrade in place" (see theme-select-option.ts) — they are not yet real `<option>` elements at the moment this component's own connectedCallback runs (custom element upgrade reactions for a parent always complete before its not-yet-upgraded children's reactions do, matching the same ordering BreadcrumbList relies on for BreadcrumbListItem). So an initial `value` attribute is applied twice: once synchronously (a no-op unless the children were already-real `<option>` elements) and once more from a queued microtask, by which point every nested ThemeSelectOption has finished replacing itself with a real `<option>` the browser can match.

- Element: `<lily-theme-select>`

## Usage

From the Storybook story, `components/theme-select.stories.ts`.

```html
<lily-theme-select
  label="Theme"
  value="light"
  ><lily-theme-select-option value="light">Light</lily-theme-select-option
  ><lily-theme-select-option value="dark">Dark</lily-theme-select-option
  ><lily-theme-select-option value="high-contrast"
    >High contrast</lily-theme-select-option
  ></lily-theme-select
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial selected theme; also a live `value` property.
- `...rest` — spread onto the `<select>` (no `disabled`/`required` is documented for this component specifically, but either still works if passed through — the `<select>` just receives the attribute as-is since neither name is in HANDLED below).

## References

- `components/theme-select/index.md` (canonical contract)
- `components/theme-select-option.ts` (child upgrade timing)
