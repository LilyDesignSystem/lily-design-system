# SharePage

A labeled group of share controls — typically email, copy-link, and one or two social platforms — letting readers send the current page to others without leaving it.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

The component is a thin headless wrapper: it renders a `role="group"` container with an accessible label around the share links and buttons the consumer writes. Social platforms are anchors to each platform's share endpoint with the URL and title filled in; copy-link is a `<button>` whose handler calls the Clipboard API and announces success in the consumer's own `aria-live="polite"` region. The consumer chooses which services to offer and in what order.

For mobile-first contexts where the OS share sheet is preferable, prefer the native Web Share API (`navigator.share`) over this component.

## Implementation Notes

- Renders a `<div role="group">` named by `label` around the consumer's share links and buttons
- The consumer chooses the services and writes each share URL or copy handler; the component calls no API (for one share icon with the native share sheet, use the `share-picker` helper)
- Spreads `restProps` onto the root `<div>`

## Props

| Prop           | Type              | Default | Description                                                   |
| -------------- | ----------------- | ------- | ------------------------------------------------------------- |
| `label`        | string (required) | —       | Accessible label for the share group (e.g. "Share this page") |
| `children`     | slot (required)   | —       | The share links and buttons                                   |
| `...restProps` | HTML attributes   | —       | Spread onto the root `<div>`                                  |

## Usage

```svelte
<SharePage label="Share this page">
  <a href={`mailto:?subject=${encodeURIComponent(pageTitle)}&body=${encodeURIComponent(pageUrl)}`}
    >Email</a
  >
  <button
    type="button"
    onclick={() => navigator.clipboard.writeText(pageUrl)}>Copy link</button
  >
</SharePage>
```

## Keyboard Interactions

- Tab cycles through each share control
- Enter or Space activates the focused control (native button behaviour)

## ARIA

- Wrapper has `role="group"` with `aria-label` so the share controls are announced as a related set
- Each share control has its own `aria-label` (e.g. "Share on email")
- The copy-link button announces success via a transient `aria-live="polite"` region

## When to Use

- Allowing users to share an article, service page, or piece of guidance via email or social platforms
- Providing a quick "copy link" button on long-form content

## When Not to Use

- Use the platform's native Web Share API (`navigator.share`) for mobile-first contexts when a unified share sheet is preferable

## Headless

This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.

## Styles

The component renders with `.share-page` as the root class. No default styles are included.

## Related components

- `clipboard-copy-button` — single copy-to-clipboard action
- `button-group` — grouped action buttons

## Known limitations

None known.

## References

- [MDN Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API)
- [MDN Web Share API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Share_API)

---

Lily™ and Lily Design System™ are trademarks.
