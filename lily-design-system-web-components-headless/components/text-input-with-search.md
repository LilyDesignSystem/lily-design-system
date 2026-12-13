# TextInputWithSearch

A single-line text input field with search capability. Renders a `<div role="search">`; the custom element stands in for that div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element. Builds a real `<input type="text">` and a `<button type="button">` as children.

- Element: `<lily-text-input-with-search>`

## Usage

From the Storybook story, `components/text-input-with-search.stories.ts`.

```html
<lily-text-input-with-search
  label="Site search"
  input-label="Search"
  search-label="Search"
  placeholder="Search the site…"
></lily-text-input-with-search>
```

## Attributes

- `label` — REQUIRED. Accessible name for the search region, via aria-label.
- `input-label` — required. Accessible name for the text input.
- `search-label` — required. Accessible label and visible text for the search button.
- `value` — initial value; also exposed as a live `value` property.
- `placeholder` — optional.
- `required`, `disabled` — presence-based booleans.

Pressing Enter in the input, or activating the button, fires a bubbling, composed "lily-search" CustomEvent<{ value: string }> — matching the framework ports' `onsearch` callback.

## References

- `components/text-input-with-search/index.md` (canonical contract)
- WAI-ARIA search role: https://www.w3.org/TR/wai-aria-1.2/#search
