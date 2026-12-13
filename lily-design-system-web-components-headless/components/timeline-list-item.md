# TimelineListItem

TimelineListItem component — "upgrade in place" (see breadcrumb-list-item.ts for the full rationale). An `<ol>` may only contain `<li>` children, so this component builds the real `<li>`, moves the host's attributes/children into it, then replaces itself.

Deviation from the canonical AGENTS.md Props table (children + restProps only): every real implementation (Svelte, React, Vue) also accepts optional `datetime` + `heading` props that render a machine-readable `<time>` element ahead of the children — followed the real cross-catalog implementation.

- Element: `<lily-timeline-list-item>`

## Usage

From the Storybook story, `components/timeline-list-item.stories.ts`.

```html
<ol class="timeline-list">
  <lily-timeline-list-item
    datetime="2024-01-15"
    heading="January 15, 2024"
    >Order placed</lily-timeline-list-item
  >
</ol>
```

## Attributes

- `datetime` — optional. ISO date/time string for the `<time>` element.
- `heading` — optional. Visible date/time text inside the `<time>` element. The `<time>` renders only when at least one of datetime/heading is set.
- `...rest` — spread onto the `<li>`. Remaining children render after the `<time>`.

## References

- `components/timeline-list-item/index.md` (canonical contract)
- HTML `<time>` element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/time
