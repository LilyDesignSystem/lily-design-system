# NumericRatingScalePicker

`<lily-numeric-rating-scale-picker>`: a 0 to 10 rating such as a numeric pain rating scale (spec/healthcare-ui item 12). Renders a light-DOM `<fieldset class="numeric-rating-scale-picker">` named by its legend, one native radio per number, the consumer's anchor words linked to the end radios. Attributes: label, min, max, min-label, max-label, value, name, form, required. Fires a bubbling "change" from the chosen radio; the host's value property reads the choice.

- Element: `<lily-numeric-rating-scale-picker>`

## Usage

From the Storybook story, `components/numeric-rating-scale-picker.stories.ts`.

```html
<lily-numeric-rating-scale-picker
  label="How bad is your pain now?"
  min-label="No pain"
  max-label="Worst pain imaginable"
></lily-numeric-rating-scale-picker>
```
