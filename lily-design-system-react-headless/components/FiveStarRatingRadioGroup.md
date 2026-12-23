# FiveStarRatingRadioGroup

Group related choices under one question. Put the question in a visible `<legend>` and give each `FiveStarRatingRadioInput` the same `name`. Only the selected value is submitted.

## Props

- `children` contains the question and labelled choices.
- `label` names the group when there is no visible legend. You can also reference a heading with `aria-labelledby`. A nonblank `aria-label` overrides `label`.
- Other fieldset attributes, including `disabled`, pass through to the group.

## Usage

```tsx
import FiveStarRatingRadioGroup from "./FiveStarRatingRadioGroup";
import FiveStarRatingRadioInput from "./FiveStarRatingRadioInput";

const options = [
  { value: "1", label: "1 star" },
  { value: "2", label: "2 stars" },
  { value: "3", label: "3 stars" },
  { value: "4", label: "4 stars" },
  { value: "5", label: "5 stars" },
];

export default function FiveStarRatingRadioGroupExample() {
  return (
    <FiveStarRatingRadioGroup>
      <legend>Rate the workshop</legend>
      {options.map((option) => (
        <label key={option.value}>
          <FiveStarRatingRadioInput
            name="rating"
            value={option.value}
          />
          {option.label}
        </label>
      ))}
    </FiveStarRatingRadioGroup>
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
