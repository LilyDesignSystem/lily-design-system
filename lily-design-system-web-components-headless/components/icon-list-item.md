# IconListItem

IconListItem component — "upgrade in place" (see breadcrumb-list-item.ts for the full rationale). A `<ul>` may only contain `<li>` children, so this component builds the real `<li>`, moves the host's attributes/children into it, then replaces itself.

Since this catalog uses light DOM (no shadow root) there is no real `<slot>`: the optional decorative icon is a light-DOM child marked `slot="icon"`, the same technique feature-photo.ts uses for its caption/credit slots. Everything else moves into a `<span class="icon-list-item-text">`, matching the canonical contract's two-span shape.

- Element: `<lily-icon-list-item>`

## Usage

From the Storybook story, `components/icon-list-item.stories.ts`.

```html
<ul class="icon-list">
  <lily-icon-list-item><span slot="icon">★</span>Fast and reliable</lily-icon-list-item>
</ul>
```

## Attributes

- `...rest` — spread onto the `<li>`.

## Usage notes

- `<lily-icon-list-item>` `<span slot="icon">`★`</span>` Benefit description
- `</lily-icon-list-item>`

## References

- `components/icon-list-item/index.md` (canonical contract)
- US Web Design System Icon List: https://designsystem.digital.gov/components/icon-list/
