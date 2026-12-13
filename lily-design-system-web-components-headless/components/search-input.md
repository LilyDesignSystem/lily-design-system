# SearchInput

A native `<input type="search">` for entering a search query, with role="searchbox" per the canonical contract (documented explicitly, unlike TextInput/EmailInput/TelInput which rely on the implicit role).

- Element: `<lily-search-input>`

## Usage

From the Storybook story, `components/search-input.stories.ts`.

```html
<lily-search-input label="Search"></lily-search-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>`.

## Keyboard

Escape clears the field, Enter submits the containing form — both native `<input type="search">` behaviour.

## References

- `components/search-input/index.md` (canonical contract)
- WAI-ARIA Search Role: https://www.w3.org/WAI/ARIA/apg/patterns/search/
