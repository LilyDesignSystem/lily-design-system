# Avatar

A headless avatar container that displays a user's identity. Renders as a `<span role="img">` with an accessible label. The consumer provides AvatarImage and/or AvatarText children to control the avatar content. Commonly used in user profiles, comment threads, contact lists, and messaging interfaces.

## Props

- `class` — string, optional. CSS class name.
- `alt` — string, required. Accessible description of the person via aria-label.
- `children` — JSX.Element, required. AvatarImage and/or AvatarText elements.
- `...restProps` — additional HTML attributes spread onto the outer `<span>`.

## Usage

```tsx
<Avatar alt="Jane Doe">...</Avatar>
```

```tsx
<Avatar alt="Jane Doe">
  <AvatarImage
    src="/photos/jane.jpg"
    alt="Jane Doe"
  />
</Avatar>
```

```tsx
<Avatar alt="Jane Doe">
  <AvatarText>JD</AvatarText>
</Avatar>
```

```tsx
<Avatar alt="Jane Doe">
  <AvatarImage
    src="/photos/jane.jpg"
    alt="Jane Doe"
  />
  <AvatarText>JD</AvatarText>
</Avatar>
```

## Keyboard

- None — this is a display-only element, not interactive.

## Accessibility

- role="img" on the outer `<span>` for assistive technologies
- aria-label provides the accessible name (the person's name)

## Internationalization

- alt comes through props
- No hardcoded strings

## References

- WAI-ARIA img role: https://www.w3.org/TR/wai-aria-1.2/#img
