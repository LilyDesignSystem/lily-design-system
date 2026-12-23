# SearchInput

A search input is a UI/UX component that provides a text field specifically for search queries. It uses the native HTML `<input type="search">` element, which provides semantic meaning and may trigger search-specific browser behaviors such as a clear button or search icon. The component includes aria-label for accessibility and supports controlled value for two-way data binding, making it easy to integrate with search functionality in any application.

Search inputs are commonly used for site-wide search bars, filtering lists, and any scenario where users need to enter a search query. Mobile browsers may display a search-optimized keyboard layout when this input type is focused.

A blank `aria-label` leaves the supplied label or visible HTML label in place. The input keeps `type="search"` when other attributes are forwarded. Escape leaves the value unchanged during composition, on auto-repeat and inside a disabled fieldset.

## Implementation Notes

- Renders a single `<input type="search">` element for semantic search behavior
- The `value` prop supports controlled component usage with `value + onChange`
- The `aria-label` prop provides an accessible name since there is no visible `<label>` element
- Supports rest props via `...restProps` for extensibility (e.g., `id`, `name`, `placeholder`, `class`)
- The search type may trigger browser-native clear buttons and search-specific behaviors

## Props

- A visible label or `aria-labelledby` can name the control. If neither is available, supply `label`.
- Omit `value` for native editing. Use `defaultValue` for the initial value and form reset. For controlled use, update `value` with the string received by `onChange`.
- `required`: boolean (default: false) -- whether the field must be filled before form submission
- `disabled`: boolean (default: false) -- whether the input is disabled
- `...restProps`: spread onto the `<input>` element

Escape clears an editable search field. A parent can keep the text by preventing the default in `onKeyDown`. Escape during text composition stays with the input method.

## Usage

```tsx
<SearchInput
  label="Search"
  value={value}
  onChange={setValue}
/>
```

```tsx
<SearchInput
  label="Filter products"
  value={query}
  onChange={setQuery}
  required
/>
```

## Keyboard Interactions

- Escape: clears text that is there, in every browser (Firefox does not natively), firing `input` so `onChange` gets `""`, and stops there so a parent dialog or popup stays open; on an empty field it passes through, so a second Escape closes the dialog. Not when disabled or read-only, or when the consumer's `onKeyDown` prevented it (tasks.md P96-T53)
- Enter: submits the containing form (standard input behavior)

Note: keyboard interactions are provided natively by the `<input type="search">` element.

## ARIA

- `aria-label={label}` -- provides the accessible name for the search field since no visible label element is associated

## References

- WAI-ARIA Search Role: https://www.w3.org/WAI/ARIA/apg/patterns/search/
- MDN input type="search": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/search
