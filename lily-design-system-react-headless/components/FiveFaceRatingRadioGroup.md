# FiveFaceRatingRadioGroup

Group related choices under one question. Put the question in a visible `<legend>` and give each `FiveFaceRatingRadioInput` the same `name`. Only the selected value is submitted.

## Props

- `children` contains the question and labelled choices.
- `label` names the group when there is no visible legend. You can also reference a heading with `aria-labelledby`. A nonblank `aria-label` overrides `label`.
- Other fieldset attributes, including `disabled`, pass through to the group.

## Usage

```tsx
import FiveFaceRatingRadioGroup from "./FiveFaceRatingRadioGroup";
import FiveFaceRatingRadioInput from "./FiveFaceRatingRadioInput";

const options = [
  { value: "1", label: "Very unhappy" },
  { value: "2", label: "Unhappy" },
  { value: "3", label: "Neutral" },
  { value: "4", label: "Happy" },
  { value: "5", label: "Very happy" },
];

export default function FiveFaceRatingRadioGroupExample() {
  return (
    <FiveFaceRatingRadioGroup>
      <legend>How was your visit?</legend>
      {options.map((option) => (
        <label key={option.value}>
          <FiveFaceRatingRadioInput
            name="visit"
            value={option.value}
          />
          {option.label}
        </label>
      ))}
    </FiveFaceRatingRadioGroup>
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
