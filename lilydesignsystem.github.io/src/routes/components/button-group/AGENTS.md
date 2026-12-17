# ButtonGroup

## Metadata

- Component: button-group
- PascalCase: ButtonGroup
- Description: a wrapper that groups related buttons together
- Purpose: Keeps related buttons together, such as a primary action and its alternatives, so they read as a set.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .button-group
- Interactive: no

## Key Behaviors

- Renders a `<div>` with `role="group"` and the supplied `aria-label`
- Acts as a passive container — no internal state or behavior
- Children are the related buttons; the component does not enforce count or order
- Pass-through attributes are forwarded to the root `<div>`

## ARIA

- `role="group"` on the root `<div>`
- `aria-label` is required and provides the accessible name of the group

## Keyboard

- Tab: moves focus across child buttons
- All other key handling is delegated to the buttons inside the group

## Joined toggle buttons

When every button in the group carries `aria-pressed`, the reference themes draw the group as one joined control
("Joined buttons" section, tasks.md P96-T66): no gap, square inner corners, one outer edge, and a pressed button in the
primary pair with a bar inside its lower edge, so the state is not shown by colour alone. Labels may wrap and the set may
wrap onto rows; the focused button is raised above its neighbours so its ring is never covered. Each button stays its own
Tab stop, toggled with Space or Enter. For exactly one of a few options moved through with the arrow keys, use
`segment-group` (a radio group) instead. Recipe: `recipes/button-group/joined-pressed-buttons.html`.

## Props

- `label`: string (REQUIRED) -- aria-label for the group
- `children`: slot -- the related buttons
- `...restProps`: any additional HTML attributes

## Acceptance Criteria

- [ ] Renders <div> element with class="button-group"
- [ ] role="group" is set on the root element
- [ ] aria-label is present and equals the label prop
- [ ] Children render inside the group
- [ ] Additional HTML attributes pass through to the root element
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .button-group in css-style-sheet-template.css
- US Web Design System Button Group: https://designsystem.digital.gov/components/button-group/
- WAI-ARIA group role: https://www.w3.org/TR/wai-aria-1.2/#group
