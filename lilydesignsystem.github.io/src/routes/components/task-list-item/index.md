# Task List Item

A single item within a TaskList. Renders a semantic `<li>` holding a native checkbox and the task's text, so a person can tick the task off. The `checked` state is bindable and mirrored as `data-checked` for consumer styling.

**Status:** stable — exercised in composed page flows under e2e and axe, beyond the per-component checks.

This component is designed to be placed inside a TaskList `<ul>`. The consumer provides the task text through `label` and binds `checked` to the task's state.

## Implementation Notes

- Renders a semantic `<li>` holding `<label><input type="checkbox"> {label}</label>`, so the visible text names the checkbox
- `checked` is bindable; `data-checked` (`"true"` or `"false"`) mirrors it for consumer CSS
- `disabled` disables the checkbox and sets `data-disabled`
- Spreads `...restProps` onto the `<li>` element for consumer customization

## Props

- `label`: string (required) -- the task's text, which names its checkbox
- `checked`: boolean (default: `false`, bindable) -- whether the task is done
- `disabled`: boolean (default: `false`) -- whether the checkbox is disabled
- `...restProps`: Any additional HTML attributes spread onto the `<li>`

## Usage

```svelte
<TaskList label="Onboarding checklist">
  <TaskListItem
    label="Create account"
    bind:checked={done1}
  />
  <TaskListItem
    label="Set up profile"
    bind:checked={done2}
  />
  <TaskListItem
    label="Invite your team"
    disabled
  />
</TaskList>
```

Consumer CSS example using `data-checked`:

```css
.task-list-item[data-checked="true"] {
  text-decoration: line-through;
}
```

## Keyboard Interactions

- Tab moves to the checkbox; Space ticks or unticks it (native checkbox behaviour)

## ARIA

- Semantic `<li>` provides the implicit `listitem` role
- The native checkbox is named by its `<label>`, the `label` prop's text
- `data-checked` and `data-disabled` are for consumer styling only

## When to Use

- Use inside a TaskList to represent one task with its status and optional hint
- Use with an `href` to link to the task page when the task can be started
- Use when a person ticks tasks off and the page needs each task's state

## When Not to Use

- Do not use outside of a TaskList -- it has no standalone meaning as the `<li>` element requires a list parent
- Do not use for simple checkbox items without linked tasks -- use CheckListItem instead

## Headless

This headless component renders a semantic `<li>` with a native checkbox and `data-checked` for CSS hooks. The consumer provides all visual styling, including how a done task looks.

## Styles

The consumer provides all CSS styling. The component renders with a `.task-list-item` class for targeting. No default styles are included — this is a fully headless component.

## Testing

- Verify the component renders a `<li>` element with class `task-list-item`
- Verify the checkbox is named by `label` and `checked` binds both ways
- Verify `data-checked` and `data-disabled` follow the props
- Verify pass-through attributes are applied

## Advice

- **Designers**: Use visual differentiation (e.g., strikethrough, reduced opacity, or a checkmark) for completed tasks so users can quickly distinguish them from pending items.
- **Developers**: Bind `checked` to your task state and style done tasks with `[data-checked="true"]`. Do not convey done state by colour alone.

## Composition

TaskListItem is designed to be used as a child of TaskList. The TaskList provides the outer `<ul>` container with `role="list"`, and each TaskListItem provides an individual `<li>` with its checkbox.

## Related components

- `task-list` — an ordered list of task list items

## Known limitations

None known.

## References

- MDN li element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/li

---

Lily™ and Lily Design System™ are trademarks.
