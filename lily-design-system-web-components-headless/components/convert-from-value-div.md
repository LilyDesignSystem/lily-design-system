# ConvertFromValueDiv

A headless part of ConvertDiv: the value to convert from, such as a text input holding the number of dollars. Contract: a plain wrapper with the base class and children. Renders a `<div class="convert-from-value-div">` in light DOM and moves the host's children into it. Carries no strings of its own.

- Element: `<lily-convert-from-value-div>`

## Usage

From the Storybook story, `components/convert-from-value-div.stories.ts`.

```html
<lily-convert-from-value-div>100 US dollars</lily-convert-from-value-div>
```

## Attributes

none. Other attributes (id, data-_, aria-_) are passed through to the `<div>`.

## References

- `components/convert-from-value-div/index.md` (canonical contract)
