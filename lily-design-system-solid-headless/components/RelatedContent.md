# RelatedContent

Links and notes related to the main content. Renders an `<aside>` with the `related-content` hook.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible name, rendered as aria-label on the root.
- `children` — JSX.Element, required. The related links or notes.
- `...restProps` — additional HTML attributes spread onto the root `<aside>`.

## Usage

```tsx
<RelatedContent label="…">…</RelatedContent>
```

```tsx
<RelatedContent label="Related content">
  <ul>
    <li>
      <a href="/more">More</a>
    </li>
  </ul>
</RelatedContent>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- aria-label comes from `label` when given
- The native `<aside>` element supplies the complementary landmark

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<aside>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/aside
