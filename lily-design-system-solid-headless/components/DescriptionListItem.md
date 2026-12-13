# DescriptionListItem

One term-and-description group inside a DescriptionList. A `<div>` is the only element HTML allows to wrap dt/dd pairs in a `<dl>`.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. The `<dt>` and `<dd>` elements.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<DescriptionListItem>…</DescriptionListItem>
```

```tsx
<DescriptionListItem>
  <dt>Name</dt>
  <dd>Sam</dd>
</DescriptionListItem>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<dl>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dl
