# Mark

An inline highlight marking text as relevant or referenced, such as a search match. Renders the native `<mark>` element with the `mark` hook; the highlight colour is the consumer's CSS.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, optional. The marked text.
- `...restProps` — additional HTML attributes spread onto the root `<mark>`.

## Usage

```tsx
<Mark>…</Mark>
```

```tsx
<p>
  Search results for <Mark>design</Mark> systems.
</p>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- The native `<mark>` element conveys relevance; screen readers do not announce it consistently, so do not rely on the highlight alone

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<mark>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/mark
