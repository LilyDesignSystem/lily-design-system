# Label

A native `<label>`, optionally associated with a form control by id via `for`. Content is the consumer's light-DOM children (text, or the control itself if the consumer wraps it directly).

- Element: `<lily-label>`

## Usage

From the Storybook story, `components/label.stories.ts`.

```html
<lily-label for="name-input">Name</lily-label>
```

## Attributes

- `for` — optional; the id of the associated form control.
- `...rest` — spread onto the `<label>`.

## References

- `components/label/index.md` (canonical contract)
