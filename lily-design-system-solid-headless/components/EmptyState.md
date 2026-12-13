# EmptyState

A headless container for "nothing here yet" content. Heading, text and actions are supplied by the consumer as children; no icon is bundled.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. When given: role="group" + aria-label.
- `children` — JSX.Element. Consumer content.
- `...restProps` — spread onto the root `<div>`.

## Accessibility

- not a live region; role="group" only when labelled.
