# ColorRadioGroup

A native `<fieldset role="radiogroup">` wrapping consumer-supplied radio buttons (typically `<label>` elements wrapping `<input type="radio">`, or this catalog's ColorRadioInput). No internal state: mutual exclusion is native color-radio-input behaviour.

- Element: `<lily-color-radio-group>`

## Usage

From the Storybook story, `components/color-radio-group.stories.ts`.

```html
<lily-color-radio-group label="Delivery method"
  ><label
    ><input
      type="radio"
      name="delivery"
      value="email"
    />
    Email</label
  ><label
    ><input
      type="radio"
      name="delivery"
      value="post"
    />
    Post</label
  ></lily-color-radio-group
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.
- `...rest` — spread onto the `<fieldset>`.

## References

- `components/color-radio-group/index.md` (canonical contract)
