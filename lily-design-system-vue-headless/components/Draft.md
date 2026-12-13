# Draft

A wrapper marking content as a work-in-progress draft. The optional status prop is exposed as a data-status attribute consumers can hook CSS / JS off of (e.g. "in-progress", "needs-review", "blocked").

## Props

- `label` — string, optional. Accessible label via aria-label.
- `status` — string, optional. Reflected as data-status on the root for consumer styling. default slot — component content.

## Accessibility

- native `<div>` semantics
- aria-label exposes a screen-reader name when label is provided
