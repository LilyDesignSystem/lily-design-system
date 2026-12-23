# RedAmberGreenRadioGroup

Group related choices under one question. Put the question in a visible `<legend>` and give each `RedAmberGreenRadioInput` the same `name`. Only the selected value is submitted.

## Props

- `children` contains the question and labelled choices.
- `label` names the group when there is no visible legend. You can also reference a heading with `aria-labelledby`. A nonblank `aria-label` overrides `label`.
- Other fieldset attributes, including `disabled`, pass through to the group.

## Usage

```tsx
import RedAmberGreenRadioGroup from "./RedAmberGreenRadioGroup";
import RedAmberGreenRadioInput from "./RedAmberGreenRadioInput";

const options = [
  { value: "red", label: "Blocked" },
  { value: "amber", label: "At risk" },
  { value: "green", label: "On track" },
];

export default function RedAmberGreenRadioGroupExample() {
  return (
    <RedAmberGreenRadioGroup>
      <legend>Project status</legend>
      {options.map((option) => (
        <label key={option.value}>
          <RedAmberGreenRadioInput
            name="status"
            value={option.value}
          />
          {option.label}
        </label>
      ))}
    </RedAmberGreenRadioGroup>
  );
}
```

## Keyboard Interactions

Tab moves into or out of the group. Arrow keys move the selection between enabled options. Space selects the focused option.

## ARIA

The fieldset has `role="radiogroup"`. A legend names the group, and each label names one radio button.

## References

- WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radiobutton/
- WAI-ARIA Authoring Practices - Radio Group: https://www.w3.org/WAI/ARIA/apg/patterns/radio/
