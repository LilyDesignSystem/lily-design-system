# AvatarText

The text/initials fallback within an Avatar. Renders a `<span>` with aria-hidden="true" containing the initials or short text that represents the user when no image is available. Must be used inside an Avatar container.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. Initials or short text (e.g., "JD").
- `...restProps` — additional HTML attributes spread onto the `<span>`.

## Usage

```tsx
<AvatarText>JD</AvatarText>
```

```tsx
<Avatar alt="Jane Doe">
  <AvatarText>JD</AvatarText>
</Avatar>
```

```tsx
<Avatar alt="Jane Doe">
  <AvatarImage
    src="/photo.jpg"
    alt="Jane Doe"
  />
  <AvatarText>JD</AvatarText>
</Avatar>
```

## Keyboard

- None — display-only element.

## Accessibility

- aria-hidden="true" prevents duplicate announcements since the parent Avatar already has aria-label

## Internationalization

- All text comes through the children prop
- No hardcoded strings

## References

- WAI-ARIA img role: https://www.w3.org/TR/wai-aria-1.2/#img
