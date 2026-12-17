# CheckListItem

## Metadata

- Component: check-list-item
- PascalCase: CheckListItem
- Description: one check list item component with a checkbox
- Purpose: Holds one tickable item of a checklist.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <li>
- CSS class: .check-list-item
- Interactive: yes

## Key Behaviors

- Uses `<li>` element for proper list semantics within a CheckList
- Contains a checkbox input for toggling completion state
- `aria-checked` reflects the current checked state
- Label text is associated with the checkbox for accessibility

## ARIA

- Implicit `listitem` role from `<li>` element
- `aria-checked` reflects the current state of the checkbox
- Label association via `<label>` element or `aria-label`

## Keyboard

- Tab: Focus the checkbox
- Space: Toggle the checkbox state

## Props

- `checked`: boolean (default: false) -- whether the item is checked; bindable (Svelte `bind:checked`, tasks.md P96-T30; since P96-T43 React and Solid `checked` + `onChange(checked)`, Vue `v-model:checked`, Angular `[(checked)]`, Blazor `@bind-Checked`, Alpine `x-model` on the checkbox; HTML and Nunjucks use the native checkbox's state)
- `disabled`: boolean (default: false) -- whether the checkbox is disabled
- `name`, `value`: string (optional; Svelte since 2026-12-17, every web catalog since P96-T43) -- the checkbox's form name and value
- `description`: slot (optional; Svelte since 2026-12-17, every web catalog since P96-T43: a string in Angular and Nunjucks, `descriptionHtml` too in Nunjucks; the snippet's span in HTML and Alpine) -- text after the label, outside it, in `.check-list-item-description`, linked to the checkbox with `aria-describedby`
- `label`: string (optional) -- accessible label override
- `onchange`: callback (rest prop) -- the checkbox's `change` event bubbles to the `<li>`, so an `onchange` passed through reaches it
- `children`: slot -- item content
- `...restProps`: Any additional HTML attributes

## Acceptance Criteria

- [ ] Renders <li> element with class="check-list-item"
- [ ] Has checkbox input
- [ ] Has aria-checked attribute
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS -- fully headless

## Known limitations

Not in the Web Components catalog, by design. A custom element between an `<ol>` or `<ul>` and its `<li>` breaks the
content model, and the only form that avoids it, a customized built-in element, does not work in Safari. Without a
framework, write the native element with this component's class hook, or use the HTML catalog's markup. See
[the Web Components spec](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-web-components-headless/spec/index.md).

## References

- Documentation: index.md
- CSS class: .check-list-item in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/check-list-item.html
