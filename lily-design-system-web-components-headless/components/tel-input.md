# TelInput

A native `<input type="tel">` with autocomplete="tel" so browsers and password managers can offer phone-number autofill.

- Element: `<lily-tel-input>`

## Usage

From the Storybook story, `components/tel-input.stories.ts`.

```html
<lily-tel-input label="Phone"></lily-tel-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also a live `value` property.
- `required`, `disabled` — presence-based booleans.

## References

- `components/tel-input/index.md` (canonical contract)
