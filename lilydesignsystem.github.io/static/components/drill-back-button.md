# DrillBackButton

DrillBackButton is a button that moves a drill navigation one level back. Returns to the level above.

**Status:** experimental — added 2026-12-05; not yet exercised with a screen reader.

## Implementation Notes

- Renders a `<button type="button">`, in a row of its own at the start of a deeper level
- Pressing it closes its level and any below, and returns focus to the button that opened it
- `hidden` in the top-level list, which has nothing above it

## Props

- `label`: string (optional) -- accessible name when the visible words do not say where it goes, such as "Back to all departments"
- `children`: slot (required) -- the visible words, usually the name of the level above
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

- Enter / Space: go back (native button)

## ARIA

- `aria-label={label}` when given -- keep the visible words inside it (WCAG 2.5.3)

## When to Use

- Once in every level below the top

## When Not to Use

- To leave the page: use `back-link`

## Known limitations

- Not yet checked with a screen reader.
- Without script (or before it runs) every level is shown and the buttons do nothing.
- A disabled button (the native `disabled` attribute) cannot be pressed or focused; a level whose back button is disabled can only be left by setting `path`.

## Headless

This headless component renders a `<button>`. It ships no CSS and no text: how a level slides in, and which way, is the theme's work, from `data-direction` on `drill-nav`.

## Styles

The consumer provides all CSS styling via the `.drill-back-button` class.

## Testing

- Verify the component renders a `<button>` with class `drill-back-button`
- Verify only the open level can be seen and reached
- Verify focus after going deeper and after going back
- Verify pass-through attributes are applied

## References

- AGENTS/headless.md

---

Lily™ and Lily Design System™ are trademarks.
