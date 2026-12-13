# ThemeSelectOption

ThemeSelectOption component — "upgrade in place", not the general pattern 1/2 shape.

DEVIATION FLAG: the canonical HTML tag is `<option>`, which (like `<li>` inside `<ol>`, the P8-T7 BreadcrumbListItem pilot) has a content-model constraint pattern 1 cannot satisfy: a `<select>` only recognises `<option>`/`<optgroup>` DIRECT children for its native dropdown rendering, so wrapping the real `<option>` inside a `<lily-theme-select-option>` host element (pattern 1's usual shape) would put a non-option node between `<select>` and `<option>` — the same class of wrapper-host defect angular-headless 0.3.0 and the breadcrumb pilot both had to solve. This follows the identical fix: on connect, build the real `<option>`, move this host's children/attributes into it, then `this.replaceWith` so no host node ever sits between `<select>` and `<option>`.

The accepted cost is the same one BreadcrumbListItem's file documents: no attributeChangedCallback / live reactivity survives the upgrade. That is acceptable here because — exactly like BreadcrumbListItem's `current` flag — this component's own contract is a one-shot read at upgrade: `value`/`disabled`/content never need to change after mount under the documented Props, and _selection_ is owned by the parent `<select>`'s `value`, not by this element re-rendering itself.

- Element: `<lily-theme-select-option>`

## Usage

From the Storybook story, `components/theme-select-option.stories.ts`.

```html
<select>
  <lily-theme-select-option value="dark">Dark</lily-theme-select-option>
</select>
```

## Attributes

- `value` — submitted when this option is selected, default "".
- `disabled` — presence-based boolean.
- `...rest` — spread onto the `<option>`.

## References

- `components/theme-select-option/index.md` (canonical contract)
- `components/breadcrumb-list-item.ts` (the P8-T7 upgrade-in-place precedent)
