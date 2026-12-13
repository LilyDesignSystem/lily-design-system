# FileInput

A native `<input type="file">` for selecting files from the file system. No visible `<label>` is included; consumers can add their own.

- Element: `<lily-file-input>`

## Usage

From the Storybook story, `components/file-input.stories.ts`.

```html
<lily-file-input label="Upload document"></lily-file-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `accept` — comma-separated list of accepted file types (MIME types or extensions).
- `multiple` — presence-based boolean; allows selecting more than one file.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (capture, event handlers, …).

## References

- `components/file-input/index.md` (canonical contract)
- MDN input type="file": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file
