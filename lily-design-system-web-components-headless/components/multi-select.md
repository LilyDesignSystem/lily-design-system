# MultiSelect

A native `<select multiple>` containing consumer-provided `<option>` children. Native keyboard and pointer behaviour only.

- Element: `<lily-multi-select>`

## Usage

From the Storybook story, `components/multi-select.stories.ts`.

```html
<lily-multi-select label="Tags"
  ><option value="a">A</option>
  <option value="b">B</option></lily-multi-select
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial selection, a JSON array (`value='["a","b"]'`) or a comma-separated list. Applied after the options are moved in. Also a live `value` property of type string[] (the selected option values). Deviation from Svelte's bindable array: an attribute can only carry text, so the live array is the property, not the attribute.
- `size` — optional number of visible rows.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<select>`.

## Keyboard

native `<select multiple>` (arrows, Shift/Ctrl+click, typeahead).

## References

- `components/multi-select/index.md` (canonical contract)
