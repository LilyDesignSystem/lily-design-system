# SearchInput

A headless search field using the native HTML `<input type="search">` element. Provides semantic search meaning and may trigger browser-specific behaviors such as a clear button, search icon, or search-optimized mobile keyboard. Commonly used for site-wide search bars, filtering lists, and query entry.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `value` — string, default "". Current search text; bindable with value + onChange.
- `required` — boolean, default false. Whether the field must be filled before form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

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

```tsx
<SearchInput
  label="Search articles"
  value={value}
  onChange={setValue}
  placeholder="Type to search..."
  name="q"
/>
```

## Keyboard

- Escape: clears the search field (browser-native behavior for search inputs)
- Enter: submits the containing form (standard input behavior)

## Accessibility

- aria-label provides the accessible name since there is no visible `<label>` element
- Native `<input type="search">` has implicit search semantics

## Internationalization

- The label prop externalizes the accessible name for localization
- Placeholder text should be provided via restProps for localization

## References

- MDN input type="search": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/search
- WAI-ARIA Search Role: https://www.w3.org/WAI/ARIA/apg/patterns/search/
