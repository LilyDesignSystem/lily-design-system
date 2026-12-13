# NestListItem

One row of a lily-nest-list. Like BreadcrumbListItem it upgrades in place: the host replaces itself with a real `<li>`, so the `<ol>` holds only `<li>` children. It is passive, so nothing needs the host afterwards.

- Element: `<lily-nest-list-item>`

## Usage

From the Storybook story, `components/nest-list-item.stories.ts`.

```html
<lily-nest-list-item><a href="#one">One</a></lily-nest-list-item>
```

## Attributes

- `value` — the row's name in the nav's path; becomes data-value.
- `...rest` — spread onto the `<li>`.
