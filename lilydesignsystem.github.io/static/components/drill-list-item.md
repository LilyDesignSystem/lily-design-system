# DrillListItem

DrillListItem is one row of a drill list, holding a link, or a drill button and the list it opens. Holds one row of a level: a link, a back button, or a button with the list it opens.

**Status:** experimental — added 2026-12-05; not yet exercised with a screen reader.

## Implementation Notes

- Renders an `<li>`
- `value` names the row in `drill-nav`'s `path`; without one an id is generated, which is enough unless the consumer reads or sets `path`
- `data-open` while its list is on the open path; `hidden` while another row of the same list is open

## Props

- `value`: string (optional) -- the row's name in `path`
- `children`: slot (required) -- a link, a `drill-back-button`, or a `drill-button` followed by a `drill-list`
- `...restProps`: unknown -- additional attributes spread onto the `<li>`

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

- None of its own

## When to Use

- Every row of a `drill-list`

## When Not to Use

- Outside a `drill-list`

## Known limitations

- Not yet checked with a screen reader.
- Without script (or before it runs) every level is shown and the buttons do nothing.

## Headless

This headless component renders a `<li>`. It ships no CSS and no text: how a level slides in, and which way, is the theme's work, from `data-direction` on `drill-nav`.

## Styles

The consumer provides all CSS styling via the `.drill-list-item` class.

## Testing

- Verify the component renders a `<li>` with class `drill-list-item`
- Verify only the open level can be seen and reached
- Verify focus after going deeper and after going back
- Verify pass-through attributes are applied

## References

- AGENTS/headless.md

---

Lily™ and Lily Design System™ are trademarks.
