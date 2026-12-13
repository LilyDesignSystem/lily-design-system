# ConvertFromDiv

A headless part of ConvertDiv: the source side of a conversion, holding the value and unit to convert from. Contract: a plain wrapper with the base class and children. Renders a `<div class="convert-from-div">` in light DOM and moves the host's children into it. Carries no strings of its own.

- Element: `<lily-convert-from-div>`

## Usage

From the Storybook story, `components/convert-from-div.stories.ts`.

```html
<lily-convert-from-div>100 US dollars</lily-convert-from-div>
```

## Attributes

none. Other attributes (id, data-_, aria-_) are passed through to the `<div>`.

## References

- `components/convert-from-div/index.md` (canonical contract)
