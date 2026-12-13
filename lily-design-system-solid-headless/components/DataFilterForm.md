# DataFilterForm

A headless data filter container that wraps filter controls in a semantic `<form>` with role="search" and accessible labelling. It prevents default form submission, allowing the consumer's onSubmit callback to handle filter application programmatically. Suitable for client-side filtering, AJAX-based search, or any scenario where a full page reload is undesirable.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the filter region via aria-label.
- `onSubmit` — (event: Event) => void, default undefined. Called when the form is submitted.
- `onReset` — (event: Event) => void, default undefined. Called when the form is reset.
- `children` — JSX.Element, required. Filter controls rendered inside the form.
- `...restProps` — additional HTML attributes spread onto the `<form>`.

## Usage

```tsx
<DataFilterForm
  label="Filter results"
  onSubmit={applyFilters}
>
  <button type="submit">Apply</button>
</DataFilterForm>
```

```tsx
<DataFilterForm
  label="Filter results"
  onSubmit={applyFilters}
  onReset={clearFilters}
>
  <label>
    Category <select>...</select>
  </label>
  <button type="submit">Apply</button>
  <button type="reset">Clear</button>
</DataFilterForm>
```

## Keyboard

- None — passive container; keyboard behavior is determined by consumer-provided form controls

## Accessibility

- role="search" identifies the form as a search landmark for assistive technology
- aria-label provides an accessible name for the search region

## Internationalization

- The label prop provides the accessible name; no hardcoded strings
- All filter controls and button text are provided by consumers

## References

- WAI-ARIA Landmark Roles: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/
- ARIA search role: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/search_role
