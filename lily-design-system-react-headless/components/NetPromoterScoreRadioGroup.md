# NetPromoterScoreRadioGroup

Group related choices under one question. Put the question in a visible `<legend>` and give each `NetPromoterScoreRadioInput` the same `name`. Only the selected value is submitted.

## Props

- `children` contains the question and labelled choices.
- `label` names the group when there is no visible legend. You can also reference a heading with `aria-labelledby`. A nonblank `aria-label` overrides `label`.
- Other fieldset attributes, including `disabled`, pass through to the group.

## Usage

```tsx
import NetPromoterScoreRadioGroup from "./NetPromoterScoreRadioGroup";
import NetPromoterScoreRadioInput from "./NetPromoterScoreRadioInput";

const options = [
  { value: "0", label: "0 — Not at all likely" },
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4", label: "4" },
  { value: "5", label: "5" },
  { value: "6", label: "6" },
  { value: "7", label: "7" },
  { value: "8", label: "8" },
  { value: "9", label: "9" },
  { value: "10", label: "10 — Extremely likely" },
];

export default function NetPromoterScoreRadioGroupExample() {
  return (
    <NetPromoterScoreRadioGroup>
      <legend>How likely are you to recommend us?</legend>
      {options.map((option) => (
        <label key={option.value}>
          <NetPromoterScoreRadioInput
            name="score"
            value={option.value}
          />
          {option.label}
        </label>
      ))}
    </NetPromoterScoreRadioGroup>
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
