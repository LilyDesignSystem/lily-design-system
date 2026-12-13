# SectionHeading

A styled heading introducing a major content section, with optional eyebrow and subtitle.

- HTML tag: `<header>`
- CSS class: `section-heading`

## Markup

The markup to copy, as the package ships it.

```html
<header class="section-heading">
  <p class="section-heading-eyebrow">
    <!-- Consumer provides eyebrow text (optional) -->
  </p>
  <h2 class="section-heading-heading">
    <!-- Consumer provides heading text. Consumer may swap <h2> for <h3>–<h6>. -->
  </h2>
  <p class="section-heading-subtitle">
    <!-- Consumer provides subtitle text (optional) -->
  </p>
</header>
```

## Keyboard

None (passive element)

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
