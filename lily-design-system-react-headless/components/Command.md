# Command

A searchable list of actions. The search field keeps focus as the user navigates results. Supply the filtering logic and each option's action. Changing the controlled query clears the highlighted option, even when it still matches.

## Usage

```tsx
import { useState } from "react";
import Command from "./Command";

export default function Actions({ run }: { run: (name: string) => void }) {
  const [query, setQuery] = useState("");
  const actions = ["Open", "Save", "Save a copy"];
  return (
    <Command
      label="Actions"
      value={query}
      onChange={setQuery}
    >
      {actions
        .filter((action) => action.toLowerCase().includes(query.toLowerCase()))
        .map((action) => (
          <div
            key={action}
            role="option"
            aria-selected="false"
            onClick={() => run(action)}
          >
            {action}
          </div>
        ))}
    </Command>
  );
}
```

## Behavior

Use `label` to name the search region, field and listbox. Pass `placeholder` for a hint. Omit `value` for native editing. `onChange` receives the search text in either mode.

Arrow Down and Arrow Up move through available options and wrap. With a highlight, Home and End jump to the ends, Enter invokes the option and Escape clears the highlight. Without a highlight the keys retain their usual behavior. Typing or leaving the field drops the highlight.
