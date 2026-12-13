# SectionListItem

SectionListItem component — "upgrade in place" (see breadcrumb-list-item.ts for the full rationale). A `<ul>` may only contain `<li>` children, so this component builds the real `<li>`, moves the host's attributes/children into it, then replaces itself.

Follows the Svelte reference: `current` is a styling hook (data-current), and no `label`: an aria-label on the `<li>` would replace the link's own name.

- Element: `<lily-section-list-item>`

## Usage

From the Storybook story, `components/section-list-item.stories.ts`.

```html
<ul class="section-list">
  <lily-section-list-item><a href="/section/1">Overview</a></lily-section-list-item>
</ul>
```

## Attributes

- `current` — presence-based boolean; sets an empty data-current on the `<li>`.
- `...rest` — spread onto the `<li>`. Children move into the `<li>` unchanged.

## References

- `components/section-list-item/index.md` (canonical contract)
