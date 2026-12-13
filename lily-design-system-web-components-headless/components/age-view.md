# AgeView

`<lily-age-view>`: a person's age in the consumer's words, usually from ageParts() (spec/healthcare-ui item 6). Renders a light-DOM `<span class="age-view">`. Attributes: label, value, duration (ISO 8601 -> data-duration). A change to any of them, or to class, is shown.

- Element: `<lily-age-view>`

## Usage

From the Storybook story, `components/age-view.stories.ts`.

```html
<lily-age-view
  label="Age"
  value="3 weeks 2 days"
  duration="P23D"
></lily-age-view>
```
