# TimelineList

An ordered list of TimelineListItem components — chronological events or milestones. Consumers add `<time>` elements with `datetime` attributes within items for machine-readable dates.

- Element: `<lily-timeline-list>`

## Usage

From the Storybook story, `components/timeline-list.stories.ts`.

```html
<lily-timeline-list label="Order history"
  ><li><time datetime="2024-01-15">January 15, 2024</time> Order placed</li>
  <li><time datetime="2024-01-16">January 16, 2024</time> Order shipped</li></lily-timeline-list
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `...rest` — spread onto the `<ol>`.

## References

- `components/timeline-list/index.md` (canonical contract)
- HTML `<time>` element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/time
- WAI-ARIA list role: https://www.w3.org/TR/wai-aria-1.2/#list
