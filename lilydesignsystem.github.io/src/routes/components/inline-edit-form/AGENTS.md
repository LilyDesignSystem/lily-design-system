# InlineEditForm

## Metadata

- Component: inline-edit-form
- PascalCase: InlineEditForm
- Description: a form wrapper for inline editing of content
- Purpose: Wraps in-place editing in a form with submit and cancel, so changes are saved only when confirmed.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <form>
- CSS class: .inline-edit-form
- Interactive: yes
- Renamed: from `editable-form` (`EditableForm`) on 2026-12-14 (tasks.md P84-T4), because it is a form for editing in place, beside `editable`, not a form that can itself be edited. There is no alias: rename `EditableForm`, `editable-form`, `lily-editable-form`, `lilyEditableForm` and the `editable-form` Nunjucks macro in your code. `/components/editable-form/` on the site redirects here.

## Key Behaviors

- Conditionally renders a `<form>` only when `editing` is true
- Supports two-way binding on the `editing` prop for two-way state binding
- Calls `event.preventDefault()` on submit to allow consumer-controlled save logic
- Sets `editing` to `false` on both submit and Escape key press (on submit only while `closeOnSubmit` is true)
- Sets `tabindex="-1"` on the form to allow programmatic focus management
- Escape key handler calls the `oncancel` callback

## ARIA

- `aria-label={label}` -- provides an accessible name for the form

## Keyboard

- Enter: submits the form (native form behavior), exits edit mode, calls `onsubmit`
- Escape: cancels editing, exits edit mode, calls `oncancel`; an Escape that a widget inside the form has already handled (`event.defaultPrevented`, such as a combobox hiding its list) leaves the form open

## Props

- `label`: string (required) -- accessible name for the form, applied as `aria-label`
- `editing`: boolean (default: false) -- whether the form is in edit mode, two-way bindable via `editing`
- `onsubmit`: (event: SubmitEvent) => void (default: undefined) -- callback when the form is submitted
- `oncancel`: () => void (default: undefined) -- callback when editing is cancelled
- `closeOnSubmit`: boolean (default: `true`) -- whether a submit leaves edit mode. With `false` the form stays open and `editing` is the caller's to change: inline creation starts a fresh draft in the same field, and a value the caller rejects stays as typed (tasks.md P96-T16). React and Solid: `closeOnSubmit={false}` (no `onChange(false)` on submit); Vue: `:close-on-submit="false"`; Angular: `[closeOnSubmit]="false"`; Web Components: `close-on-submit="false"`; Blazor: `CloseOnSubmit="false"`; HTML: `data-close-on-submit="false"`; Alpine: `lilyInlineEditForm(editing, { closeOnSubmit: false })`. Nunjucks has none: its form posts to the server, which renders it again open or closed (P96-T38).
- `children`: slot (required) -- form content (inputs, buttons, etc.)

## Acceptance Criteria

- [ ] Renders <form> element with class="inline-edit-form"
- [ ] Has aria-label attribute
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .inline-edit-form in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/inline-edit-form.html
- WAI-ARIA Form Role: https://www.w3.org/WAI/ARIA/apd/roles/form/
