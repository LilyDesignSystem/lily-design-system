# RedOrangeYellowGreenBlueRadioGroup

A native `<fieldset role="radiogroup">` wrapping consumer-supplied radio buttons (typically `<label>` elements wrapping `<input type="radio">`, or this catalog's RedOrangeYellowGreenBlueRadioInput). No internal state: mutual exclusion is native red-orange-yellow-green-blue-radio-input behaviour.

- Element: `<lily-red-orange-yellow-green-blue-radio-group>`

## Usage

From the Storybook story, `components/red-orange-yellow-green-blue-radio-group.stories.ts`.

```html
<lily-red-orange-yellow-green-blue-radio-group label="Delivery method"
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
  ></lily-red-orange-yellow-green-blue-radio-group
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.
- `...rest` — spread onto the `<fieldset>`.

## References

- `components/red-orange-yellow-green-blue-radio-group/index.md` (canonical contract)
