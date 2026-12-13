# HeroHeadline

A full-bleed hero section with headline overlaid on media.

- HTML tag: `<div>`
- CSS class: `hero-headline`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="hero-headline"
  role="group"
  aria-label=""
>
  <div class="hero-headline-media">
    <!-- Consumer provides background media -->
  </div>
  <div class="hero-headline-content">
    <!-- Consumer provides headline content -->
  </div>
</div>
```

## Keyboard

None (passive element)

## Accessibility

role="group" with aria-label; drop both when the content needs no name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
