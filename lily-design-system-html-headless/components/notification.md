# Notification

A brief message about an event or update.

- HTML tag: `<div>`
- CSS class: `notification`

## Usage

```html
<div
  class="notification"
  role="status"
  aria-live="polite"
  aria-label="Example"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="notification"
  aria-live="polite"
  role="status"
  aria-label=""
>
  <!-- Consumer provides content -->
</div>
```

## Keyboard

None (passive element)

## Accessibility

role="status" with aria-live="polite" by default; role="alert" with assertive only when urgent
