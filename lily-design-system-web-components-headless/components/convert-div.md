# ConvertDiv

A headless part of ConvertDiv: a group that converts a value from one unit into another, such as dollars into euros or miles into kilometres. Contract: a plain wrapper with the base class and children; role="group" named by `label`. Renders a `<div class="convert-div">` in light DOM and moves the host's children into it. Carries no strings of its own.

- Element: `<lily-convert-div>`

## Usage

From the Storybook story, `components/convert-div.stories.ts`.

```html
<lily-convert-div label="Currency converter">100 US dollars</lily-convert-div>
```

## Attributes

`label` (required) becomes aria-label on the group. Other attributes (id, data-_, aria-_) are passed through to the `<div>`.

## References

- `components/convert-div/index.md` (canonical contract)
