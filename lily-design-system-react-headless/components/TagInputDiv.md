# TagInputDiv

A named group holds your tags and a text field. Keep the draft in `value` and update it with `onChange`. Render the accepted tags and any remove buttons as children.

## Usage

```tsx
<TagInputDiv
  label="Add a topic"
  value={draft}
  onChange={setDraft}
  onAdd={addTopic}
  parse={(text) => text.split(",")}
/>
```

Use a functional state update because several tags can arrive in one paste or keypress.

```tsx
import { useState } from "react";
import TagInputDiv from "./TagInputDiv";

export function Topics() {
  const [topics, setTopics] = useState<string[]>([]);
  const [draft, setDraft] = useState("");

  return (
    <TagInputDiv
      label="Add a topic"
      value={draft}
      onChange={setDraft}
      parse={(text) => text.split(",")}
      onAdd={(topic) => {
        setTopics((current) => (current.includes(topic) ? current : [...current, topic]));
      }}
    >
      {topics.map((topic) => (
        <span key={topic}>{topic} </span>
      ))}
    </TagInputDiv>
  );
}
```

## Props

- `label` names the group and field. You can also supply `aria-labelledby` or `aria-label` on the group.
- `value` is the current draft. It defaults to an empty string. `onChange` receives the next draft as a string.
- `onAdd` receives each trimmed tag. Return `false` to keep that tag in the draft for correction. Accepted tags are left out of the next draft.
- `parse` splits text into tags. The component trims the results and drops blank entries. Without this prop, Enter offers the draft as one tag.
- `disabled`, `placeholder`, `name` and `required` apply to the text field.
- `inputAttributes` adds field attributes such as `id`, `autoComplete`, `maxLength`, `readOnly` and `aria-describedby`. The component keeps its text input type, base class, value and event handlers. A disabled fieldset blocks both keyboard and paste actions. Enter during text composition keeps the draft intact.
- Other attributes apply to the outer `<div role="group">`.

## Keyboard and paste

Enter adds nonblank tags and prevents form submission. A blank draft leaves Enter to the form. During input method composition, Enter confirms the composition.

A paste that parses into two or more tags offers them immediately. Rejected text replaces the current selection, with the caret just after it. A single tag uses normal paste behavior. Read-only and disabled fields never submit tags.

## References

- WAI-ARIA textbox role (implicit via input type="text"): https://www.w3.org/TR/wai-aria-1.2/#textbox
