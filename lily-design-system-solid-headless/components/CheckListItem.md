# CheckListItem

A single item within a CheckList. Renders as an `<li>` containing a checkbox `<input>` and a `<label>` for the item text. Supports checked and disabled states. Designed for use inside a CheckList `<ol>`.

## Props

- `class` — string, optional. CSS class name.
- `checked` — boolean, default false, bindable. Whether the checkbox is checked; with `onChange` it follows the user's ticks back into the caller's state (the Svelte `bind:checked`, tasks.md P96-T43).
- `disabled` — boolean, default false. Whether the checkbox is disabled.
- `name` — string, optional. The checkbox's form field name.
- `value` — string, optional. The checkbox's form value, sent when ticked.
- `description` — JSX.Element, optional. Text after the label, outside it, linked to the checkbox with `aria-describedby`.
- `onChange` — `(checked: boolean) => void`, optional. Called with the new state on a tick and after a form reset.
- `children` — JSX.Element, required. The label content for this item.
- `...restProps` — additional HTML attributes spread onto the `<li>`.

## Usage

```tsx
<CheckListItem>Task one</CheckListItem>
```

```tsx
<CheckListItem checked>Create account</CheckListItem>
```

```tsx
<CheckListItem disabled>Locked step</CheckListItem>
```

```tsx
const [done, setDone] = createSignal(false);

<CheckListItem
  checked={done()}
  onChange={setDone}
  name="roadmap"
  value="rm-102"
  description="Owned by the heart team"
>
  Cardiac care
</CheckListItem>;
```

## Keyboard

- Space: toggles the checkbox when focused
- Tab: moves focus to the next focusable element

## Accessibility

- Native `<input type="checkbox">` provides built-in accessibility
- `<label>` wraps the checkbox and text for a larger click target
- disabled attribute prevents interaction when set
- The description is outside the `<label>`, so the checkbox's name stays short; `aria-describedby` reads it after the name

## Internationalization

- Item text comes through children prop; no hardcoded strings

## References

- MDN checkbox: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox
