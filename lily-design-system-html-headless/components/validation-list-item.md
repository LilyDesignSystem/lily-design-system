# ValidationListItem

One validation rule in a validation list with a status of pending, passed, or failed.

- HTML tag: `<li>`
- CSS class: `validation-list-item`

## Usage

```html
<li
  class="validation-list-item"
  data-status="pending"
  aria-label=""
>
  At least 8 characters
</li>
```

## Markup

The markup to copy, as the package ships it.

```html
<li
  class="validation-list-item"
  data-status="pending"
  aria-label=""
>
  <!-- Consumer-provided rule text (e.g. "At least 8 characters") -->
</li>
```

## Keyboard

None (passive list item)

## Accessibility

- data-status conveys the current validation state ("pending" | "passed" | "failed") for consumer styling
- aria-label is optional and overrides the computed accessible name
- When inside a `<ul class="validation-list" aria-live="polite">`, status changes are announced
