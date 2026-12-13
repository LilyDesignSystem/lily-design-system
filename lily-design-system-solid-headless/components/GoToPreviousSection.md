# GoToPreviousSection

A link that takes the user to the previous section of the current page. Renders an `<a>` with the `go- to-previous-section` hook whose visible text and accessible name are both `label`.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. The link text, also set as aria-label.
- `href` — string, required. The URL of the previous section, typically #section-id.
- `...restProps` — additional HTML attributes spread onto the root `<a>`.

## Usage

```tsx
<GoToPreviousSection
  href="#…"
  label="…"
/>
```

```tsx
<GoToPreviousSection
  href="#section-id"
  label="…"
/>
```

## Keyboard

- Tab: moves focus onto the link
- Enter: follows the link (native browser behaviour)

## Accessibility

- A native `<a href>` link: the destination and the link text give the role and name
- aria-label repeats the visible text; keep them identical (WCAG 2.5.3)

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<a>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a
