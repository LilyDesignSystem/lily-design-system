# ErrorSummary

A summary of all validation errors on a form.

- HTML tag: `<div>`
- CSS class: `error-summary`

## Usage

```html
<div
  class="error-summary"
  role="alert"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="error-summary"
  role="alert"
  tabindex="-1"
  aria-labelledby="error-summary-title"
>
  <h2 id="error-summary-title"><!-- Consumer provides the title --></h2>
  <!-- Consumer provides the error list -->
</div>
```

## Keyboard

None (passive element)

## Accessibility

aria-label for accessible name
