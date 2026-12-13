# CheckList

A semantic list container for CheckListItem components — options, tasks, or steps a consumer marks off, typically with a checkbox in each item.

- Element: `<lily-check-list>`

## Usage

From the Storybook story, `components/check-list.stories.ts`.

```html
<lily-check-list label="Onboarding tasks"
  ><li>Create account</li>
  <li>Set up profile</li>
  <li>Invite team members</li></lily-check-list
>
```

## Attributes

- `label` — optional. Accessible name, via aria-label.
- `...rest` — spread onto the `<ol>`.

## References

- `components/check-list/index.md` (canonical contract)
- WAI-ARIA list role: https://www.w3.org/TR/wai-aria-1.2/#list
