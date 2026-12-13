# SummaryListItem

SummaryListItem component — "upgrade in place" (see breadcrumb-list-item.ts for the full rationale, adapted here for a `<dl>` parent instead of an `<ol>`/`<ul>`). A `<dl>` may only directly contain dt/dd pairs, `<div>` wrappers around dt/dd pairs, `<script>`, or `<template>` — never an arbitrary custom element — so this component builds the real `<div>` (containing a `<dt>` and a `<dd>`), moves the host's attributes/children into it, then replaces itself, exactly as BreadcrumbListItem does for `<ol>`/`<li>`.

- Element: `<lily-summary-list-item>`

## Usage

From the Storybook story, `components/summary-list-item.stories.ts`.

```html
<dl class="summary-list"><lily-summary-list-item term="Product">Widget</lily-summary-list-item></dl>
```

## Attributes

- `term` — REQUIRED. Rendered as the `<dt>` text.
- `...rest` — spread onto the `<div>`. Children move into the `<dd>`.

## References

- `components/summary-list-item/index.md` (canonical contract)
- MDN dl element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dl
- HTML spec div in dl: https://html.spec.whatwg.org/multipage/grouping-content.html#the-dl-element
