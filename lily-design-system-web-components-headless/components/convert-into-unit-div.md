# ConvertIntoUnitDiv

A headless part of ConvertDiv: the unit to convert into, such as a select box of currencies or lengths. Contract: a plain wrapper with the base class and children. Renders a `<div class="convert-into-unit-div">` in light DOM and moves the host's children into it. Carries no strings of its own.

- Element: `<lily-convert-into-unit-div>`

## Usage

From the Storybook story, `components/convert-into-unit-div.stories.ts`.

```html
<lily-convert-into-unit-div>100 US dollars</lily-convert-into-unit-div>
```

## Attributes

none. Other attributes (id, data-_, aria-_) are passed through to the `<div>`.

## References

- `components/convert-into-unit-div/index.md` (canonical contract)
