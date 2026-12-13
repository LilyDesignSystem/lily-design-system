# ImageFileInput

A native `<input type="file">` pre-configured to accept images.

- Element: `<lily-image-file-input>`

## Usage

From the Storybook story, `components/image-file-input.stories.ts`.

```html
<lily-image-file-input label="Profile photo"></lily-image-file-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `accept` — default "image/*"; narrow to specific MIME types (e.g. "image/png, image/jpeg").
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>`.

## References

- `components/image-file-input/index.md` (canonical contract)
