# AvatarImage

The image element within an Avatar. Renders a native `<img>` element for displaying a user's profile photo. Must be used inside an Avatar container.

## Props

- `class` — string, optional. CSS class name.
- `src` — string, required. URL of the avatar image.
- `alt` — string, required. Accessible description for the image.
- `...restProps` — additional HTML attributes spread onto the `<img>`.

## Usage

```tsx
<AvatarImage
  src="/photo.jpg"
  alt="Jane Doe"
/>
```

```tsx
<Avatar alt="Jane Doe">
  <AvatarImage
    src="/photos/jane.jpg"
    alt="Jane Doe"
  />
</Avatar>
```

## Keyboard

- None — display-only element.

## Accessibility

- Native `<img>` with alt text provides image accessibility
- aria-hidden="true" prevents duplicate announcements since the parent Avatar already has aria-label

## Internationalization

- alt text comes through props
- No hardcoded strings

## References

- HTML img element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img
