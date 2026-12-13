# ConvertIntoDiv

A headless part of ConvertDiv: the target side of a conversion, holding the value and unit to convert into. Contract: a plain wrapper with the base class and children. Renders a `<div class="convert-into-div">` in light DOM and moves the host's children into it. Carries no strings of its own.

- Element: `<lily-convert-into-div>`

## Usage

From the Storybook story, `components/convert-into-div.stories.ts`.

```html
<lily-convert-into-div>100 US dollars</lily-convert-into-div>
```

## Attributes

none. Other attributes (id, data-_, aria-_) are passed through to the `<div>`.

## References

- `components/convert-into-div/index.md` (canonical contract)
