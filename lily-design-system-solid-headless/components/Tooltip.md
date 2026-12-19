# Tooltip

A headless tooltip that displays brief, contextual information when made visible. Uses role="tooltip" for semantic identification and is designed to be linked to a trigger element via aria-describedby, providing supplementary text that screen readers can announce. Tooltips are used to clarify the function or meaning of elements without cluttering the interface.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. The tooltip text content.
- `visible` — boolean, default false. Controls visibility; consumer manages via trigger events.
- `triggerId` — string, default undefined. Id of the trigger: the tooltip then shows on its hover and keyboard focus, and Escape dismisses it.
- `trigger` — HTMLElement, default undefined. The trigger element itself, for one with no id, in a portal or a shadow root; it wins over `triggerId`.
- `id` — string, default undefined. Optional id for aria-describedby linking to trigger element.
- `...restProps` — additional HTML attributes spread onto the tooltip `<div>`.

## Usage

```tsx
<Tooltip
  id="tip"
  label="Additional info"
  visible={showTip}
/>
```

```tsx
<button aria-describedby="tip"
  onMouseEnter={() => setShowTip(true)}
  onMouseLeave={() => setShowTip(false)}>Hover me</button>
<Tooltip id="tip" label="Additional info" visible={showTip} />
```

## Keyboard

- Escape: consumer should hide the tooltip (not built into the component)
- Tooltip itself does not receive focus; it describes another element

## Accessibility

- role="tooltip" identifies the element as a tooltip popup
- id enables aria-describedby linking to the trigger element
- Conditionally rendered: fully removed from DOM when not visible

## Internationalization

- The label prop accepts any translated string
- No hardcoded user-facing strings

## References

- WAI-ARIA Tooltip Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/
- MDN aria-describedby: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-describedby
