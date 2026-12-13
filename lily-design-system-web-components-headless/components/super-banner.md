# SuperBanner

A `<div role="alert" aria-live="assertive">` communicating a high-priority state affecting an entire app, experience, process, or system. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-super-banner>`

## Usage

From the Storybook story, `components/super-banner.stories.ts`.

```html
<lily-super-banner
  label="System status"
  dismissable
  >System maintenance is in progress. Some features may be unavailable.</lily-super-banner
>
```

## Attributes

- `label` — optional accessible name, via aria-label.
- `dismissable` — presence-based boolean; renders a dismiss button. (Spelled "dismissable" to match this component's own canonical AGENTS.md.)

Fires a bubbling, composed "lily-close" CustomEvent when dismissed, then sets the `hidden` attribute.

## References

- `components/super-banner/index.md` (canonical contract)
