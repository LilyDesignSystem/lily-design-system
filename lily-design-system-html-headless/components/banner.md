# Banner

A prominent message bar across the top of a page.

- HTML tag: `<div>`
- CSS class: `banner`

## Usage

```html
<div
  class="banner"
  role="region"
  aria-live="polite"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="banner"
  data-type="info"
  role="region"
  aria-live="polite"
  aria-label=""
>
  <!-- Consumer provides content -->
</div>
```

## Keyboard

None (passive element)

## Accessibility

role="region" with aria-live="polite", so a change is announced without interrupting
