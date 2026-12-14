# Banner

A dismissible `<div role="region" aria-live="polite">` landmark. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-banner>`

## Usage

From the Storybook story, `components/banner.stories.ts`.

```html
<lily-banner
  dismissible
  close-label="Dismiss"
  >A new version is available.</lily-banner
>
```

## Attributes

- `live` — "polite" (default), "assertive" or "off", rendered as aria-live; "assertive" interrupts.
- `label` — accessible name for the region, via aria-label; a region with no name is not a landmark.
- `type` — "info" | "success" | "warning" | "error", default "info". Exposed as data-type.
- `dismissible` — presence-based boolean; renders a dismiss button.
- `close-label` — accessible name for the dismiss button, via aria-label.

Fires a bubbling, composed "lily-close" CustomEvent when dismissed, then sets the `hidden` attribute.

## References

- `components/banner/index.md` (canonical contract)
