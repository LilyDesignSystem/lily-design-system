# IconList

A list of IconListItem components, each with a leading icon.

- Element: `<lily-icon-list>`

## Usage

From the Storybook story, `components/icon-list.stories.ts`.

```html
<lily-icon-list label="Features"
  ><li>Fast</li>
  <li>Secure</li>
  <li>Accessible</li></lily-icon-list
>
```

## Attributes

- `label` — optional. Accessible name, via aria-label.
- `...rest` — spread onto the `<ul>`.

## References

- `components/icon-list/index.md` (canonical contract)
- US Web Design System Icon List: https://designsystem.digital.gov/components/icon-list/
