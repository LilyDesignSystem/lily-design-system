# Draft

A passive container marking content that is unpublished or in progress. The consumer supplies the draft body as children and optionally a status string describing the stage of the draft, which is reflected as a data-status attribute the consumer's CSS or JS can observe.

## Props

- `className` — string, optional. CSS class name.
- `label` — string, optional. Accessible label via aria-label.
- `status` — string, optional. Stage of the draft, reflected as data-status.
- `children` — ReactNode, required. Component content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Accessibility

- aria-label exposes a screen-reader name when label is provided
