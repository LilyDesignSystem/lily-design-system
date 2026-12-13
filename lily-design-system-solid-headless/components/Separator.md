# Separator

A headless visual and semantic divider that renders an `<hr>` element with an explicit role="separator". Used between sections of a page, groups of menu items, or distinct areas of a form to organize content into logical groups and improve visual hierarchy.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, default undefined. Optional accessible label describing the separation.
- `...restProps` — additional HTML attributes spread onto the `<hr>`.

## Usage

```tsx
<Separator />
```

```tsx
<Separator label="End of introduction" />
```

```tsx
<Separator
  label="Section break"
  data-section="divider"
/>
```

## Keyboard

- None — the `<hr>` element is not focusable and does not receive keyboard input.

## Accessibility

- role="separator" explicitly identifies the element as a section divider
- aria-label provides optional descriptive context for screen readers

## Internationalization

- The optional label prop externalizes the separator description for localization

## References

- WAI-ARIA Separator Role: https://www.w3.org/TR/wai-aria-1.2/#separator
- MDN hr element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/hr
