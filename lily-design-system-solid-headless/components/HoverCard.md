# HoverCard

A hover card that displays supplementary content when triggered, typically by a hover or focus interaction on a trigger element. It conditionally renders a container with role="tooltip" when the open prop is true. Useful for user profile previews, link previews, contextual help, or any popover-style content.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the hover card via aria-label.
- `open` — boolean, default false. Whether the hover card is visible; controlled via open + onChange.
- `children` — JSX.Element, required. Content to display inside the hover card.
- `...restProps` — additional HTML attributes spread onto the container div.

## Usage

```tsx
<HoverCard
  label="User info"
  open={open}
  onChange={setOpen}
>
  {children}
</HoverCard>
```

```tsx
<button
  onMouseEnter={() => setOpen(true)}
  onMouseLeave={() => setOpen(false)}
  onFocus={() => setOpen(true)}
  onBlur={() => setOpen(false)}
>Hover me</button>
<HoverCard label="User info" open={open} onChange={setOpen}>
  <p>Profile details here</p>
</HoverCard>
```

## Keyboard

- None at the component level — consumer manages focus-based visibility on the trigger element

## Accessibility

- role="tooltip" identifies the hover card as supplementary descriptive content
- aria-label provides an accessible name describing the hover card content
- Consumer should link the trigger to the tooltip via aria-describedby

## Internationalization

- The label prop allows localized accessible names; no hardcoded user-facing strings
- All content comes through the children prop

## References

- WAI-ARIA tooltip role: https://www.w3.org/TR/wai-aria-1.2/#tooltip
- WAI-ARIA Tooltip Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/
