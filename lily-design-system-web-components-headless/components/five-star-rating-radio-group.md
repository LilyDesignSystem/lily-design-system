# FiveStarRatingRadioGroup

A native `<fieldset role="radiogroup">` wrapping consumer-supplied radio buttons (typically `<label>` elements wrapping `<input type="radio">`, or this catalog's FiveStarRatingRadioInput). No internal state: mutual exclusion is native five-star-rating-radio-input behaviour.

- Element: `<lily-five-star-rating-radio-group>`

## Usage

From the Storybook story, `components/five-star-rating-radio-group.stories.ts`.

```html
<lily-five-star-rating-radio-group label="Delivery method"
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
  ></lily-five-star-rating-radio-group
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.
- `...rest` — spread onto the `<fieldset>`.

## References

- `components/five-star-rating-radio-group/index.md` (canonical contract)
