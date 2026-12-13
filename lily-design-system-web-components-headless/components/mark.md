# Mark

A headless inline wrapper: an inline highlight marking text as relevant or referenced, such as a search match, using the native mark element. Contract: a plain wrapper with the base class and children. Renders a `<mark class="mark">` in light DOM and moves the host's children into it. Carries no strings of its own.

- Element: `<lily-mark>`

## Usage

From the Storybook story, `components/mark.stories.ts`.

```html
<lily-mark label="Mark">Text</lily-mark>
```

## Attributes

none. Other attributes (id, data-_, aria-_) are passed through to the `<mark>`.

## References

- `components/mark/index.md` (canonical contract)
