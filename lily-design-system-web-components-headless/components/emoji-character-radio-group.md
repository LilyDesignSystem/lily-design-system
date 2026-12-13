# EmojiCharacterRadioGroup

A native `<fieldset role="radiogroup">` wrapping consumer-supplied radio buttons (typically `<label>` elements wrapping `<input type="radio">`, or this catalog's EmojiCharacterRadioInput). No internal state: mutual exclusion is native emoji-character-radio-input behaviour.

- Element: `<lily-emoji-character-radio-group>`

## Usage

From the Storybook story, `components/emoji-character-radio-group.stories.ts`.

```html
<lily-emoji-character-radio-group label="Delivery method"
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
  ></lily-emoji-character-radio-group
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.
- `...rest` — spread onto the `<fieldset>`.

## References

- `components/emoji-character-radio-group/index.md` (canonical contract)
