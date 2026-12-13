# Sonner

A toast notification region: a `<div role="region" aria-live="polite">` named landmark where the consumer appends individual toast elements. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). No internal state — purely a structural wrapper; the consumer manages toast lifecycle.

- Element: `<lily-sonner>`

## Usage

From the Storybook story, `components/sonner.stories.ts`.

```html
<lily-sonner label="Notifications"><div role="status">File saved successfully.</div></lily-sonner>
```

## Attributes

- `label` — REQUIRED. Accessible name identifying the notification area, via aria-label.

## References

- `components/sonner/index.md` (canonical contract)
- WAI-ARIA Live Regions: https://www.w3.org/TR/wai-aria-1.2/#aria-live
- WAI-ARIA region role: https://www.w3.org/TR/wai-aria-1.2/#region
