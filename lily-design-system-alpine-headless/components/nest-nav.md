# NestNav

A navigation area that shows one level of a hierarchy at a time, with a way back.

- HTML tag: `<nav>`
- CSS class: `nest-nav`

## Markup

The markup to copy, as the package ships it.

```html
<nav
  class="nest-nav"
  aria-label=""
  x-data="lilyNestNav([])"
>
  <ol class="nest-list">
    <li class="nest-list-item"><a href="#one">One</a></li>
    <li
      class="nest-list-item"
      data-value="two"
    >
      <button
        class="nest-button"
        type="button"
      >
        Two
      </button>
      <ol
        class="nest-list"
        aria-label="Two"
      >
        <li class="nest-list-item">
          <button
            class="nest-back-button"
            type="button"
          >
            Back
          </button>
        </li>
        <li class="nest-list-item"><a href="#two-a">Two A</a></li>
      </ol>
    </li>
  </ol>
</nav>
```

## Keyboard

Tab through the level shown; Enter or Space on a nest-button or nest-back-button

## Accessibility

aria-label; aria-expanded and aria-controls on each nest-button; the other levels are hidden and focus follows the level

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
