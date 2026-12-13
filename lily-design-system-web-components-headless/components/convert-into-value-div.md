# ConvertIntoValueDiv

A headless part of ConvertDiv: the converted value, such as a text input showing the number of euros. Contract: a plain wrapper with the base class and children. Renders a `<div class="convert-into-value-div">` in light DOM and moves the host's children into it. Carries no strings of its own.

- Element: `<lily-convert-into-value-div>`

## Usage

From the Storybook story, `components/convert-into-value-div.stories.ts`.

```html
<lily-convert-into-value-div>100 US dollars</lily-convert-into-value-div>
```

## Attributes

none. Other attributes (id, data-_, aria-_) are passed through to the `<div>`.

## References

- `components/convert-into-value-div/index.md` (canonical contract)
