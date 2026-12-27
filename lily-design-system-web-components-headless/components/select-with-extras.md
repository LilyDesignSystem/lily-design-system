# SelectWithExtras

A `<div>` wrapper around a native `<select>`, with optional content areas before and after it (e.g. a flag icon, a helper label). The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName) — same "self is the wrapper, but still builds a real nested native element" shape as Banner (which builds a dismiss `<button>` under itself). Consumer `<option>` children are moved into the generated `<select>`; light-DOM children marked slot="before" / slot="after" (the BarChart data-table-slot convention) are moved to flank it instead.

- Element: `<lily-select-with-extras>`

## Usage

From the Storybook story, `components/select-with-extras.stories.ts`.

```html
<lily-select-with-extras
  label="Country"
  value="uk"
  ><option value="us">USA</option>
  <option value="uk">United Kingdom</option>
  <option value="fr">France</option></lily-select-with-extras
>
```

## Attributes

- `label` — REQUIRED. Accessible label for the select, via aria-label.
- `value` — initial value; also a live `value` property that proxies to the inner `<select>`.
- `name`, `form` — the inner `<select>`'s submission name and owning form.
- `required`, `disabled` — presence-based booleans.

## References

- `components/select-with-extras/index.md` (canonical contract)
- HTML `<select>` element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select
