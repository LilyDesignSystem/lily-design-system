# MultiSelectWithExtras

A `<div>` wrapper around a native `<select multiple>`, with optional content areas before and after it. Same shape as SelectWithExtras: the custom element stands in for the wrapper div (applySelfClassName), consumer `<option>` children move into the generated `<select>`, and light-DOM children marked slot="before" / slot="after" flank it.

- Element: `<lily-multi-select-with-extras>`

## Usage

From the Storybook story, `components/multi-select-with-extras.stories.ts`.

```html
<lily-multi-select-with-extras label="Tags"
  ><span slot="before">Tags</span>
  <option value="a">A</option>
  <option value="b">B</option></lily-multi-select-with-extras
>
```

## Attributes

- `label` — REQUIRED. Accessible name on the `<select>`, via aria-label.
- `value` — initial selection (JSON array or comma-separated); also a live `value` property of type string[]. See MultiSelect for the deviation.
- `size` — optional number of visible rows.
- `name`, `form` — the inner `<select>`'s submission name and owning form.
- `required`, `disabled` — presence-based booleans (on the `<select>`).
- `...rest` — stays on the wrapper (the host itself).

## Keyboard

native `<select multiple>`.

## References

- `components/multi-select-with-extras/index.md` (canonical contract)
