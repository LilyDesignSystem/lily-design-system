# DrillButton

DrillButton is a button that moves a drill navigation one level deeper. Opens the level below its row.

**Status:** experimental — added 2026-12-05; not yet exercised with a screen reader.

## Implementation Notes

- Renders a `<button type="button">`; its row's `drill-list` is what it opens
- Pressing it adds its row to `path` and moves focus into that list
- `hidden` while its level is open: the way back is the `drill-back-button`

## Props

- `children`: slot (required) -- the visible name, the consumer's words
- `...restProps`: unknown -- additional attributes spread onto the `<button>`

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

- Enter / Space: open the level (native button)

## ARIA

- `aria-expanded` -- whether its list is open
- `aria-controls` -- the id of its list

## When to Use

- A row that leads to more rows

## When Not to Use

- A row that leads to a page: use a link. To offer both, make the first row of the level a link to the whole section ("All electronics")

## Known limitations

- Not yet checked with a screen reader.
- Without script (or before it runs) every level is shown and the buttons do nothing.
- A disabled button (the native `disabled` attribute) cannot be pressed or focused; a level whose back button is disabled can only be left by setting `path`.

## Headless

This headless component renders a `<button>`. It ships no CSS and no text: how a level slides in, and which way, is the theme's work, from `data-direction` on `drill-nav`.

## Styles

The consumer provides all CSS styling via the `.drill-button` class.

## Testing

- Verify the component renders a `<button>` with class `drill-button`
- Verify only the open level can be seen and reached
- Verify focus after going deeper and after going back
- Verify pass-through attributes are applied

## References

- AGENTS/headless.md

---

Lily™ and Lily Design System™ are trademarks.
