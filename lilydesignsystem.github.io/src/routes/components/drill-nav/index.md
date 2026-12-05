# DrillNav

DrillNav is a navigation area that shows one level of a hierarchy at a time, with a way back. Takes a person through a deep hierarchy of links one level at a time, such as departments in a drawer, with a way back.

**Status:** experimental — added 2026-12-05; not yet exercised with a screen reader.

## Implementation Notes

- Renders a `<nav>` named by `label`; the levels are `drill-list`s, nested inside the `drill-list-item` that opens them
- `path` holds the `value` of each open row, from the top level down; it is two-way bindable and starts empty
- Only the deepest open level can be seen and reached: the other rows of each level on the way are `hidden`
- Moves focus only after a press: into the opened level (its back button, or its first focusable element), or back to the button that opened it. A change of `path` from outside moves no focus
- Sets `data-depth` (how many levels are open) and, once a button has been pressed, `data-direction` (`forward` or `back`) for the consumer's animation
- Handles no Escape, history or routing: inside a modal `drawer`, Escape closes the drawer; sync `path` with the page's history if Back should go up a level

## Props

- `label`: string (required) -- accessible name of the navigation
- `path`: string[] (default: `[]`) -- the open rows, top level first; bindable
- `children`: slot (required) -- the top-level `drill-list`
- `...restProps`: unknown -- additional attributes spread onto the `<nav>`

## Usage

```html
<DrillNav label="Departments">
  <DrillList>
    <DrillListItem><a href="/gift-cards">Gift cards</a></DrillListItem>
    <DrillListItem value="electronics">
      <DrillButton>Electronics</DrillButton>
      <DrillList label="Electronics">
        <DrillListItem><DrillBackButton>All departments</DrillBackButton></DrillListItem>
        <DrillListItem><a href="/electronics">All electronics</a></DrillListItem>
        <DrillListItem><a href="/electronics/cameras">Cameras</a></DrillListItem>
      </DrillList>
    </DrillListItem>
  </DrillList>
</DrillNav>
```

## Keyboard Interactions

- Tab / Shift+Tab: move through the links and buttons of the level shown
- Enter / Space: press a `drill-button` or `drill-back-button` (native buttons)

## ARIA

- `aria-label={label}` -- names the navigation landmark
- No `role="menu"` and no `role="tree"`: these are ordinary links and disclosure buttons

## When to Use

- A hierarchy of two or three levels with many entries each, in a narrow space such as a drawer or a phone screen

## When Not to Use

- A few short sections: `accordion-nav` shows them without hiding the rest
- Actions rather than pages: `menu`
- A tree that is explored with arrow keys, such as files: `tree-nav`

## Known limitations

- Not yet checked with a screen reader.
- Without script (or before it runs) every level is shown and the buttons do nothing.

## Headless

This headless component renders a `<nav>`. It ships no CSS and no text: how a level slides in, and which way, is the theme's work, from `data-direction` on `drill-nav`.

## Styles

The consumer provides all CSS styling via the `.drill-nav` class.

## Testing

- Verify the component renders a `<nav>` with class `drill-nav`
- Verify only the open level can be seen and reached
- Verify focus after going deeper and after going back
- Verify pass-through attributes are applied

## References

- AGENTS/headless.md

---

Lily™ and Lily Design System™ are trademarks.
