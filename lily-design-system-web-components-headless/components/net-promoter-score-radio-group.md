# NetPromoterScoreRadioGroup

A native `<fieldset role="radiogroup">` wrapping consumer-supplied radio buttons (typically `<label>` elements wrapping `<input type="radio">`, or this catalog's NetPromoterScoreRadioInput). No internal state: mutual exclusion is native net-promoter-score-radio-input behaviour.

- Element: `<lily-net-promoter-score-radio-group>`

## Usage

From the Storybook story, `components/net-promoter-score-radio-group.stories.ts`.

```html
<lily-net-promoter-score-radio-group label="Delivery method"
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
  ></lily-net-promoter-score-radio-group
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.
- `...rest` — spread onto the `<fieldset>`.

## References

- `components/net-promoter-score-radio-group/index.md` (canonical contract)
