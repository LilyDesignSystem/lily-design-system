# EmojiCharacterRadioGroup

Group related choices under one question. Put the question in a visible `<legend>` and give each `EmojiCharacterRadioInput` the same `name`. Only the selected value is submitted.

## Props

- `children` contains the question and labelled choices.
- `label` names the group when there is no visible legend. You can also reference a heading with `aria-labelledby`. A nonblank `aria-label` overrides `label`.
- Other fieldset attributes, including `disabled`, pass through to the group.

## Usage

```tsx
import EmojiCharacterRadioGroup from "./EmojiCharacterRadioGroup";
import EmojiCharacterRadioInput from "./EmojiCharacterRadioInput";

const options = [
  { value: "👍", label: "Thumbs up" },
  { value: "❤️", label: "Heart" },
  { value: "🎉", label: "Celebration" },
];

export default function EmojiCharacterRadioGroupExample() {
  return (
    <EmojiCharacterRadioGroup>
      <legend>Reaction</legend>
      {options.map((option) => (
        <label key={option.value}>
          <EmojiCharacterRadioInput
            name="reaction"
            value={option.value}
          />
          {option.label}
        </label>
      ))}
    </EmojiCharacterRadioGroup>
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
