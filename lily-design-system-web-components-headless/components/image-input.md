# ImageInput

A native `<input type="image">` — a graphical form-submit button. Unlike most inputs in this catalog, its accessible name comes from `alt` (the native semantics for this input type), not `aria-label`.

- Element: `<lily-image-input>`

## Usage

From the Storybook story, `components/image-input.stories.ts`.

```html
<lily-image-input
  src="https://example.com/submit.png"
  alt="Submit"
></lily-image-input>
```

## Attributes

- `src` — REQUIRED. Image URL to display.
- `alt` — REQUIRED. Alternative text; also the accessible name.
- `width`, `height` — optional; image dimensions in pixels.
- `disabled` — presence-based boolean.
- `...rest` — spread onto the `<input>`.

## References

- `components/image-input/index.md` (canonical contract)
