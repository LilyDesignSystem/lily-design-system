# CheckboxInput

## Metadata

- Component: checkbox-input
- PascalCase: CheckboxInput
- Description: a checkbox input for toggling a boolean value <input type="checkbox">
- Purpose: Lets the user switch one yes-or-no choice on or off, such as agreeing to terms, and keeps it in the form. Use a radio group when exactly one of several must be chosen.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <input>
- CSS class: .checkbox-input
- Interactive: yes

## Key Behaviors

- Renders a single `<input type="checkbox">` element with no wrapper
- Uses `aria-label` for accessible naming instead of a wrapping `<label>` element
- Supports two-way binding on the `checked` prop
- Spreads `restProps` onto the input element for consumer extensibility

## ARIA

- `aria-label={label}` -- provides an accessible name for the checkbox since there is no visible `<label>` element

## Keyboard

- Space: Toggles the checkbox checked state (native browser behavior)
- Tab: Moves focus to and from the checkbox (native browser behavior)

## Props

- `checked`: boolean (default: false) -- bindable boolean indicating whether the checkbox is checked
- `label`: string (optional) -- accessible name applied via `aria-label`. Optional when an associated `<label for>`, a wrapping `<label>` or `aria-labelledby` names it; an empty label renders no `aria-label`, so it never overrides visible (for example bilingual) text (tasks.md P85-T6).
- `disabled`: boolean (default: false) -- whether the checkbox is disabled
- `required`: boolean (default: false) -- whether the checkbox is required for form submission
- `name`: string (default: undefined) -- form field name attribute
- `id`: string (default: undefined) -- element id attribute
- `value`: string (default: undefined) -- value attribute for form submission
- `...restProps`: unknown -- additional attributes spread onto the input element

## Styles

The headless component ships no CSS. Every reference theme's shared "Checkbox sizes" section (tasks.md P96-T9) draws the
browser's own checkbox (`appearance: auto`), so its tick shows when checked, when disabled and checked, and under forced
colours, where the system draws it; `accent-color` tints it. The size follows the nearest `data-density` on any
ancestor (tasks.md P96-T34; see [spec/responsive](../../spec/responsive/index.md)):

| Ancestor                                                             | Box                                          | For                                                                          |
| -------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------- |
| none, or `data-density="normal"`                                     | the theme's own (1.125rem in most themes)    | a checkbox whose label is part of its target                                 |
| `data-density="high"` (also `data-density="higher"` and `"highest"`) | 1.5rem (24px), never below 24px              | a dense row, such as a table, where the box is the whole target (WCAG 2.5.8) |
| `data-density="low"`                                                 | 2.5rem (40px)                                | a form choice with a large box                                               |
| `data-density="lower"`                                               | at least 3rem (48px)                         | roomier still                                                                |
| `data-density="lowest"`                                              | at least 3.5rem (56px), 1rem from neighbours | hand mobility, eye and cognitive disorders                                   |
| `data-target-size="minimum"`                                         | at least 24px                                | WCAG 2.5.8 for every box in the region                                       |

`data-density="compact"` is a deprecated alias of `data-density="high"` until 1.0; `data-density="comfortable"` (never
released) is now `data-density="low"`. Under a coarse pointer, or inside `data-target-size="enhanced"` (its deprecated alias
`data-density="touch"`), every box is at least 44px, except inside `data-density="highest"`, where it stays 24px. Recipe:
`recipes/checkbox-input/sizes.html`.

## Acceptance Criteria

- [ ] Renders <input> element with class="checkbox-input"
- [ ] Has aria-label attribute
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .checkbox-input in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/checkbox-input.html
- MDN checkbox input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox
- WAI-ARIA Checkbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/
