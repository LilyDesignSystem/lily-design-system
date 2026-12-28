# SectionLink

A link to a section of the page. Renders an `<a>` with the `section-link` hook; pass the section anchor as `href`.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible name, rendered as aria-label (it replaces the link text as the name; keep the visible text in it).
- `href` — string, default "#top". The link target.
- `children` — JSX.Element, required. The content.
- `...restProps` — additional HTML attributes spread onto the root `<a>`.

## Usage

```tsx
<SectionLink href="…">…</SectionLink>
```

```tsx
<SectionLink href="#methods">Methods</SectionLink>
```

## Keyboard

- Tab: moves focus onto the link
- Enter: follows the link (native browser behaviour)

## Accessibility

- A native `<a>` with an `href`, so it is in the tab order
- aria-label, when given, replaces the visible text as the accessible name and must contain it (WCAG 2.5.3)

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<a>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a
