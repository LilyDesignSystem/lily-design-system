# RedAmberGreenRadioGroup

A native `<fieldset role="radiogroup">` wrapping consumer-supplied radio buttons (typically `<label>` elements wrapping `<input type="radio">`, or this catalog's RedAmberGreenRadioInput). No internal state: mutual exclusion is native red-amber-green-radio-input behaviour.

- Element: `<lily-red-amber-green-radio-group>`

## Usage

From the Storybook story, `components/red-amber-green-radio-group.stories.ts`.

```html
<lily-red-amber-green-radio-group label="Delivery method"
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
  ></lily-red-amber-green-radio-group
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.
- `...rest` — spread onto the `<fieldset>`.

## References

- `components/red-amber-green-radio-group/index.md` (canonical contract)
