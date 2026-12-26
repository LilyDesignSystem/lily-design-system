# Loading

A loading indicator communicates that content or an action is being processed, using text, an image, or an animation. Loading indicators help users understand that the system is working and they should wait.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

This headless component uses a `<div>` element with `role="status"` and `aria-live="polite"` to announce loading state changes to screen readers.

## Implementation Notes

- Uses `<div>` element with `role="status"` for screen reader announcements
- `aria-live="polite"` announces loading state changes without interrupting
- `aria-label` provides a text description of the loading state
- Content is provided through child elements (text, spinner, animation)

## Props

- `label`: string (optional) -- the accessible name of the region; it has no default, and it does not replace the text inside
- `live`: `"polite"` | `"assertive"` | `"off"` (default: `"polite"`) -- the live region's `aria-live`: `"assertive"` interrupts the screen reader, for a message the user must hear at once; `"off"` announces nothing
- `atomic`: boolean (optional) -- the live region's `aria-atomic`: `true` reads the whole region when it changes, `false` only the part that changed; left out by default
- `children`: slot (optional) -- loading indicator content (text, spinner, etc.)
- `...restProps`: Any additional HTML attributes

## Usage

Page-level loading overlay:

```html
<Loading label="Loading dashboard">
  <span>Loading dashboard...</span>
</Loading>
```

Section loading with a decorative spinner and descriptive text (never a `ProgressSpinner`, which is a status region too):

```html
<Loading label="Uploading file">
  <svg
    aria-hidden="true"
    class="spinner"
    viewBox="0 0 16 16"
  >
    …
  </svg>
  <span>Uploading report.pdf...</span>
</Loading>
```

Simple text-only loading indicator:

```html
<Loading label="Fetching results">Fetching results...</Loading>
```

## Loading rule

- **Say what is loading, in words**: "Loading your appointments", as text inside the region. A screen reader reads a live region's
  content when it changes; an `aria-label` on an empty region may never be read.
- **Say it once.** One status region for one wait. Do not put a live region inside another: `loading` and `progress-spinner` are both
  `role="status"`, so use one of them. Do not change the words on each frame or at each percent.
- **The moving shape is decoration.** A spinner, a morphing shape or a skeleton is `aria-hidden="true"`.
- **It can stop.** Anything that moves for more than five seconds beside other content stops under
  `prefers-reduced-motion: reduce` and `data-motion="reduce"`, or has a way to pause it (WCAG 2.2.2). The words stay.

## With a button

For a button that is working, add this indicator or a changed label next to the text and keep the button focusable with `aria-busy` and `aria-disabled`; see "Pending (async) actions" in `button`. The indicator is not a substitute for the text.

## Keyboard Interactions

- None -- loading indicators are informational, not interactive

## ARIA

- `role="status"` -- creates an ARIA live region for loading announcements
- `aria-live="polite"` -- announces changes without interrupting current speech
- `aria-label` -- describes the loading state

## When to Use

- Use Loading as a page-level or section-level indicator when content is being fetched, computed, or processed.
- Use Loading to provide feedback during asynchronous operations such as API calls or route transitions.
- Use Loading when the loading indicator needs to contain text, images, or animations as children.
- Use Loading to put a decorative spinner beside text for larger content areas.
- Use Loading for full-page overlays while initial data is being retrieved.

## When Not to Use

- Do not use Loading for inline spinners next to a button or field -- use ProgressSpinner instead.
- Do not use Loading for content placeholders that match the layout shape -- use Skeleton instead.
- Do not use Loading for instant operations that complete without noticeable delay.
- Do not use Loading when a progress percentage is available -- use Progress or ProgressCircle instead.

## Headless

This component provides `role="status"` with `aria-live="polite"` for accessible loading announcements, with zero visual styling. The consumer is responsible for all CSS including spinner animation, text styling, overlay, positioning, and size.

## Reduced motion

Reduced motion changes how content appears, never whether it does. Apply it in consumer CSS under `@media (prefers-reduced-motion: reduce)` and under the `motion-picker`'s `[data-motion="reduce"]` on the document root (the 63 reference themes already honour both for the preference hooks they style). For a loading indicator:

- **Suppress:** spinning, bouncing and looping animation. Show a static glyph, or none.
- **Keep:** the visible text (`Loading…` in the reader's language, supplied by the consumer) and `role="status"`, so the busy state is read and seen without any motion.

## Styles

The consumer provides all CSS styling. The component renders with a `.loading` class for targeting. No default styles are included -- this is a fully headless component.

## Testing

- Verify the component renders a `<div>` element with class `loading`
- Verify `role="status"` is present
- Verify `aria-live="polite"` is present
- Verify `aria-label` is applied
- Verify pass-through attributes are applied

## Advice

- **Designers**: Provide clear visual feedback that something is happening. Use consistent loading indicators across the application. Consider skeleton screens for content-heavy pages.
- **Developers**: Use `aria-live="polite"` to avoid interrupting screen reader users. Change the text inside, not only the `label`, when what is loading changes: the text is what is read out.

## Related components

- `skeleton` — a placeholder loading animation for content
- `progress-spinner` — an indeterminate spinning progress indicator
- `progress` — a horizontal progress bar showing completion
- `beach-ball` — a decorative animated beach ball element

## Known limitations

None known.

## References

- [MDN div element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div)

---

Lily™ and Lily Design System™ are trademarks.
