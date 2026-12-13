# FiveFaceRatingRadioGroup

A native `<fieldset role="radiogroup">` wrapping consumer-supplied radio buttons (typically `<label>` elements wrapping `<input type="radio">`, or this catalog's FiveFaceRatingRadioInput). No internal state: mutual exclusion is native five-face-rating-radio-input behaviour.

- Element: `<lily-five-face-rating-radio-group>`

## Usage

From the Storybook story, `components/five-face-rating-radio-group.stories.ts`.

```html
<lily-five-face-rating-radio-group label="Delivery method"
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
  ></lily-five-face-rating-radio-group
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.
- `...rest` — spread onto the `<fieldset>`.

## References

- `components/five-face-rating-radio-group/index.md` (canonical contract)
