# DrillList

DrillList is one level of a drill navigation, as an ordered list. Holds the rows of one level of a drill navigation.

**Status:** experimental — added 2026-12-05; not yet exercised with a screen reader.

## Implementation Notes

- Renders an `<ol>`; its children are `drill-list-item`s
- The top-level list is always rendered visible; a list inside a `drill-list-item` is `hidden` until that row is open
- `data-current` marks the one level shown

## Props

- `label`: string (optional) -- accessible name of this level
- `children`: slot (required) -- the rows
- `...restProps`: unknown -- additional attributes spread onto the `<ol>`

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

- None of its own

## ARIA

- `aria-label={label}` when given -- names a deeper level
- `id` -- generated for a nested list, so its `drill-button` can point at it with `aria-controls`

## When to Use

- Inside `drill-nav`, once for the top level and once inside each row that opens another

## When Not to Use

- Outside `drill-nav`: use `section-list` or a plain list

## Known limitations

- Not yet checked with a screen reader.
- Without script (or before it runs) every level is shown and the buttons do nothing.

## Headless

This headless component renders a `<ol>`. It ships no CSS and no text: how a level slides in, and which way, is the theme's work, from `data-direction` on `drill-nav`.

## Styles

The consumer provides all CSS styling via the `.drill-list` class.

## Testing

- Verify the component renders a `<ol>` with class `drill-list`
- Verify only the open level can be seen and reached
- Verify focus after going deeper and after going back
- Verify pass-through attributes are applied

## References

- AGENTS/headless.md

---

Lily™ and Lily Design System™ are trademarks.
