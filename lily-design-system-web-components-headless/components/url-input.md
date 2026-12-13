# UrlInput

A native `<input type="url">` for entering a URL, with browser-native format validation. Same shape as TextInput/TelInput.

- Element: `<lily-url-input>`

## Usage

From the Storybook story, `components/url-input.stories.ts`.

```html
<lily-url-input label="Website"></lily-url-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (placeholder, pattern, …).

## References

- `components/url-input/index.md` (canonical contract)
- MDN input type="url": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/url
