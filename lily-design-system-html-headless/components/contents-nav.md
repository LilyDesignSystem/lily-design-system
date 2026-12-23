# ContentsNav

A navigation landmark for a list of contents.

- HTML tag: `<nav>`
- CSS class: `contents-nav`

## Usage

```html
<nav
  class="contents-nav"
  aria-label="Example"
>
  ...
</nav>
```

## Markup

The markup to copy, as the package ships it.

```html
<nav
  class="contents-nav"
  aria-label=""
>
  <!-- Consumer provides navigation list -->
</nav>
```

## Keyboard

None (passive element)

## Accessibility

Implicit navigation role, aria-label for accessible name

## Scrollspy (optional)

mark the link of the section in view with aria-current and data-active by calling startScrollspy(nav, { offset, root, current, onChange }) from contents-nav-spy.js. The links are your own `<a href="#id">` elements; see contents-nav-spy.js for the rules.

## Tracking changes

A click on a section link marks it while scrolling settles. Modified clicks, downloads and links that open a new window leave the current section unchanged. Changing the link destination releases the mark. Stopping tracking restores the original link attributes.
