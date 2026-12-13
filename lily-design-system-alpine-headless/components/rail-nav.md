# RailNav

A named navigation rail that folds to icons and expands again.

- HTML tag: `<nav>`
- CSS class: `rail-nav`

## Markup

The markup to copy, as the package ships it.

```html
<nav
  class="rail-nav"
  aria-label=""
  x-data="lilyRailNav()"
>
  <button
    type="button"
    class="rail-nav-toggle"
    data-expand-label="Expand navigation"
    data-collapse-label="Collapse navigation"
  >
    <span class="rail-nav-toggle-label"></span>
  </button>
  <div
    class="tooltip rail-nav-tooltip"
    popover="manual"
    aria-hidden="true"
  ></div>
  <ul>
    <li>
      <a
        class="rail-link"
        href="#roadmaps"
        aria-current="page"
        ><span
          class="rail-link-icon"
          aria-hidden="true"
          >Ro</span
        >
        <span class="rail-link-label">Roadmaps</span></a
      >
      <div
        class="tooltip rail-link-tooltip"
        popover="manual"
        aria-hidden="true"
      >
        Roadmaps
      </div>
    </li>
  </ul>
</nav>
```

## Keyboard

Tab to the fold button and each link; Enter or Space folds or expands and keeps focus; Escape hides a label

## Accessibility

aria-label names the nav; data-state is for CSS; the fold button's text is its name in each state

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
