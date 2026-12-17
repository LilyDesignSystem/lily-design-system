# TaskListItem

## Metadata

- Component: task-list-item
- PascalCase: TaskListItem
- Description: one task item with a checkbox and label
- Purpose: Holds one task of a task list.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <li>
- CSS class: .task-list-item
- Interactive: no

## Composition

- Pattern: List/ListItem
- Parent: task-list

## Key Behaviors

- Renders as a semantic `<li>` element for use within a TaskList `<ul>`
- Sets `data-checked` (`"true"` or `"false"`) and `data-disabled` for consumer CSS hooks
- Renders a native checkbox named by `label`; `checked` is bindable
- All task content is provided through the children slot
- Spreads `...restProps` onto the `<li>` element for consumer customization

## ARIA

- Semantic `<li>` provides the implicit `listitem` role
- The native checkbox is named by its `<label>`, the `label` prop's text
- `data-checked` and `data-disabled` are for consumer styling only

## Keyboard

- Tab moves to the checkbox; Space ticks or unticks it (native checkbox behaviour)

## Props

- `label`: string (required) -- the task's text, which names its checkbox
- `checked`: boolean (default: `false`, bindable) -- whether the task is done
- `disabled`: boolean (default: `false`) -- whether the checkbox is disabled
- `...restProps`: Any additional HTML attributes spread onto the `<li>`

## Acceptance Criteria

- [ ] Renders <li> element with class="task-list-item"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .task-list-item in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/task-list-item.html
- MDN li element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/li
