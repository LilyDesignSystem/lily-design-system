# TaskList

An ordered list of TaskListItem components — to-dos or action items. role="list" explicitly marks it as a list so screen readers still announce list semantics even if consumer CSS removes native list styling.

- Element: `<lily-task-list>`

## Usage

From the Storybook story, `components/task-list.stories.ts`.

```html
<lily-task-list label="Today's tasks"
  ><li>Review pull requests</li>
  <li>Update documentation</li>
  <li>Deploy to staging</li></lily-task-list
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `...rest` — spread onto the `<ol>`.

## References

- `components/task-list/index.md` (canonical contract)
- WAI-ARIA list role: https://www.w3.org/TR/wai-aria-1.2/#list
