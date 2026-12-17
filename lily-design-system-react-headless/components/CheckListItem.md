# CheckListItem

A single item within a CheckList. Renders as an `<li>` containing a checkbox `<input>` and a `<label>` for the item text. `checked` with `onChange` keeps the caller's state in step (the Svelte `bind:checked`, tasks.md P96-T43), `name` and `value` go on the checkbox, and an optional `description` sits after the label and describes the checkbox.

## Props

| Prop         | Type                       | Default  | Description                                                       |
| ------------ | -------------------------- | -------- | ----------------------------------------------------------------- |
| checked      | boolean                    | false    | Whether the checkbox is checked; follows the prop when it changes |
| onChange     | (checked: boolean) => void | —        | Called with the new state on a tick and after a form reset        |
| disabled     | boolean                    | false    | Whether the checkbox is disabled                                  |
| name         | string                     | —        | The checkbox's form field name                                    |
| value        | string                     | —        | The checkbox's form value, sent when ticked                       |
| description  | ReactNode                  | —        | Text after the label, linked to the checkbox as its description   |
| children     | ReactNode                  | required | Label content for this item                                       |
| ...restProps | HTML attributes            | —        | Spread onto the `<li>`                                            |

## Usage

```tsx
<CheckList label="Onboarding tasks">
  <CheckListItem checked>Create account</CheckListItem>
  <CheckListItem>Set up profile</CheckListItem>
  <CheckListItem disabled>Admin only</CheckListItem>
</CheckList>
```

Bound to the caller's state, sent with a form, with a description:

```tsx
import { useState } from "react";
import CheckListItem from "./CheckListItem";

export function RoadmapItem() {
  const [done, setDone] = useState(false);
  return (
    <CheckListItem
      checked={done}
      onChange={setDone}
      name="roadmap"
      value="rm-102"
      description="Owned by the heart team"
    >
      Cardiac care
    </CheckListItem>
  );
}
```

## Accessibility

- Native `<input type="checkbox">` provides built-in keyboard and screen reader support
- `<label>` wraps checkbox and text for a larger click target
- `disabled` attribute prevents interaction when set
- The description is outside the `<label>`, so the checkbox's name stays short; `aria-describedby` reads it after the name

## References

- [MDN checkbox](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox)
