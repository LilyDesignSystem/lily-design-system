# ConvertFromUnitDiv

A headless part of ConvertDiv: the unit to convert from, such as a select box of currencies or lengths. Contract: a plain wrapper with the base class and children. Renders a `<div class="convert-from-unit-div">` in light DOM and moves the host's children into it. Carries no strings of its own.

- Element: `<lily-convert-from-unit-div>`

## Usage

From the Storybook story, `components/convert-from-unit-div.stories.ts`.

```html
<lily-convert-from-unit-div>100 US dollars</lily-convert-from-unit-div>
```

## Attributes

none. Other attributes (id, data-_, aria-_) are passed through to the `<div>`.

## References

- `components/convert-from-unit-div/index.md` (canonical contract)
