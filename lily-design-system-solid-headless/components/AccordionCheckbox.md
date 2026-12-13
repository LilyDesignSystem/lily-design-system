# AccordionCheckbox

A compound disclosure widget that pairs a checkbox option with a revealable panel. The user sees a checkbox option; checking the box reveals an accordion panel of additional content beneath it. Multiple AccordionCheckbox instances stacked vertically form a list of independent toggleable options.

Unlike Details, which uses a `<summary>` toggle, this component uses a real form control. The `checked` prop is the source of truth.

## Props

- `class` — string, optional. CSS class appended to .accordion-checkbox.
- `label` — string, required. Checkbox label text.
- `checked` — boolean, default false. Whether the checkbox is checked and the panel is revealed; controlled when paired with onChange.
- `id` — string, optional. Base id for the checkbox/panel link; auto-generated if not provided.
- `onChange` — (checked: boolean) => void, optional. Callback when checked changes.
- `children` — JSX.Element, required. Content shown when checked.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<AccordionCheckbox label="Show options">…</AccordionCheckbox>
```

```tsx
<AccordionCheckbox label="I have a follow-up question">
  <textarea aria-label="Your question" />
</AccordionCheckbox>
```

```tsx
<AccordionCheckbox
  label="Subscribe"
  checked={subscribe}
  onChange={setSubscribe}
>
  <p>Choose your topics below.</p>
</AccordionCheckbox>
```

## Keyboard

- Tab: moves focus onto the checkbox
- Space: toggles the checkbox (native), revealing or hiding the panel

## Accessibility

- aria-controls on the checkbox references the panel id
- aria-expanded on the checkbox reflects the checked state
- role="region" + aria-labelledby on the panel
- hidden attribute on the panel when unchecked

## Internationalization

- The label prop accepts any string; consumers provide localized text

## References

- WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
- MDN input type=checkbox: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox
