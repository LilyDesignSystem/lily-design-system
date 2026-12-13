# CheckboxGroup

A `<fieldset role="group">` wrapping consumer-supplied checkboxes. No internal state: selection is handled by native checkbox behaviour: the native fieldset `disabled` attribute propagates to every descendant control for free.

- Element: `<lily-checkbox-group>`

## Usage

From the Storybook story, `components/checkbox-group.stories.ts`.

```html
<lily-checkbox-group label="Notify me by"
  ><label
    ><input
      type="checkbox"
      name="ch"
      value="email"
    />
    Email</label
  ><label
    ><input
      type="checkbox"
      name="ch"
      value="sms"
    />
    SMS</label
  ></lily-checkbox-group
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.
- `disabled` — presence-based boolean; disables every checkbox inside.

## Usage notes

- `<lily-checkbox-group label="Notify me by">` `<label>``<input type="checkbox" name="ch" value="email">` Email`</label>` `<label>``<input type="checkbox" name="ch" value="sms">` SMS`</label>`
- `</lily-checkbox-group>`

## References

- `components/checkbox-group/index.md` (canonical contract)
