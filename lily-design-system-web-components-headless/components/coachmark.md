# Coachmark

A non-blocking `<div role="dialog" aria-modal="false">` pointing out a single piece of UI, with a title, optional description, and a dismiss button. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-coachmark>`

## Usage

From the Storybook story, `components/coachmark.stories.ts`.

```html
<lily-coachmark
  title="New feature"
  description="Try it out."
  dismiss-label="Dismiss"
  open
></lily-coachmark>
```

## Attributes

- `open` — presence-based boolean; the `hidden` attribute reflects !open.
- `title` — REQUIRED. Rendered in `<h2 class="coachmark-title">`.
- `description` — optional. Rendered in `<p class="coachmark-description">`.
- `dismiss-label` — REQUIRED. Accessible name for the dismiss button.

Fires a bubbling, composed "lily-dismiss" CustomEvent when the dismiss button is activated.

## References

- `components/coachmark/index.md` (canonical contract)
