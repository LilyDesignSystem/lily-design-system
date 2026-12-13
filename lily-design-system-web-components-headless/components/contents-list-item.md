# ContentsListItem

ContentsListItem component — "upgrade in place" (see breadcrumb-list-item.ts for the full rationale). An `<ol>` may only contain `<li>` children, so this component builds the real `<li>`, moves the host's attributes/children into it, then replaces itself.

No dedicated props: the canonical contract has no `current` prop of its own (unlike BreadcrumbListItem) — a consumer marking the current page sets `aria-current="page"` directly, which passes through as a plain rest attribute.

- Element: `<lily-contents-list-item>`

## Usage

From the Storybook story, `components/contents-list-item.stories.ts`.

```html
<ol class="contents-list">
  <lily-contents-list-item><a href="#introduction">Introduction</a></lily-contents-list-item>
</ol>
```

## Attributes

- `...rest` — spread onto the `<li>` (including a consumer-supplied aria-current). Children move into the `<li>` unchanged.

## References

- `components/contents-list-item/index.md` (canonical contract)
