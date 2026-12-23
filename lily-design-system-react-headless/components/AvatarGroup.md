# AvatarGroup

A group of avatar components.

## Props

- `className`: string (optional) -- CSS class appended to `avatar-group`
- `label`: string (optional) -- accessible label via `aria-label`
- `overflowLabel` adds a final text badge for people omitted from the group. Blank values leave out the badge.
- `children`: ReactNode (required) -- component content
- `...restProps`: unknown -- additional attributes spread onto the `<div>`

## Usage

```tsx
<AvatarGroup>...</AvatarGroup>
```

## References

- HTML div element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div
