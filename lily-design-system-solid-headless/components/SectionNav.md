# SectionNav

Navigation between the sections of a page or document. Renders a `<nav>` with the `section-nav` hook; the links are SectionList and SectionListItem children.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible name, rendered as aria-label on the root.
- `children` — JSX.Element, required. The section list.
- `...restProps` — additional HTML attributes spread onto the root `<nav>`.

## Usage

```tsx
<SectionNav label="…">…</SectionNav>
```

```tsx
<SectionNav label="Sections">
  <SectionList>…</SectionList>
</SectionNav>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- aria-label comes from `label` when given
- The native `<nav>` element supplies the navigation landmark; give it a `label`

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<nav>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav
