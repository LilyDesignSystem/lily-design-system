# DataFilterForm

A `<form role="search">` for filtering data by criteria. Submission's default is prevented so the consumer can apply filters without a page navigation; the (still-dispatched, bubbling) "submit" event is the framework ports' onsubmit callback's equivalent. Reset is left fully native — no interception — matching the framework ports' onreset pass-through.

- Element: `<lily-data-filter-form>`

## Usage

From the Storybook story, `components/data-filter-form.stories.ts`.

```html
<lily-data-filter-form label="Filter results"
  ><button type="submit">Apply</button><button type="reset">Clear</button></lily-data-filter-form
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the search region, via aria-label.
- `...rest` — spread onto the `<form>`.

## References

- `components/data-filter-form/index.md` (canonical contract)
- ARIA search role: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/search_role
