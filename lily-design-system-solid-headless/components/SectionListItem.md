# SectionListItem

One item in a SectionList. Renders an `<li>` with the `section-list-item` hook.

## Props

- `class` — string, optional. CSS class name.
- `current` — boolean, default false. Sets an empty `data-current`, for CSS; put `aria-current` on the link.
- `children` — JSX.Element, required. The content.
- `...restProps` — additional HTML attributes spread onto the root `<li>`.

## Usage

```tsx
<SectionListItem current>…</SectionListItem>
```

```tsx
<SectionListItem current>
  <a
    href="#one"
    aria-current="location"
  >
    One
  </a>
</SectionListItem>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- Native `<li>` semantics; the link inside the item carries its own name
- Put aria-current on the link inside the item to mark the current section

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<li>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/li
