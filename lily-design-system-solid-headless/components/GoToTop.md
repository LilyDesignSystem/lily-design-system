# GoToTop

A link back to the top of the page. Renders an `<a>` with the `go-to-top` hook; it links to `#top` unless `href` says otherwise.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name, rendered as aria-label (it replaces the link text as the name; keep the visible text in it).
- `href` — string, default "#top". The link target.
- `children` — JSX.Element, required. The content.
- `...restProps` — additional HTML attributes spread onto the root `<a>`.

## Usage

```tsx
<GoToTop
  href="…"
  label="…"
>
  …
</GoToTop>
```

```tsx
<GoToTop
  href="#top"
  label="Back to top"
>
  Back to top
</GoToTop>
```

## Keyboard

- Tab: moves focus onto the link
- Enter: follows the link (native browser behaviour)

## Accessibility

- A native `<a>`; pass href through restProps
- aria-label, when given, replaces the visible text as the accessible name and must contain it (WCAG 2.5.3)

## Internationalization

- The link text is the consumer's children; no hardcoded text

## References

- MDN `<a>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a
