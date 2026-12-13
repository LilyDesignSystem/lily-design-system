# RedOrangeYellowGreenBlueView

A headless read-only display of a five-level (red/orange/yellow/ green/blue) status. Companion: red-orange-yellow-green-blue-radio-group. - A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label.

- Element: `<lily-red-orange-yellow-green-blue-view>`

## Usage

From the Storybook story, `components/red-orange-yellow-green-blue-view.stories.ts`.

```html
<lily-red-orange-yellow-green-blue-view
  label="Risk level"
  value="yellow"
></lily-red-orange-yellow-green-blue-view>
```

## Attributes

- `label` — REQUIRED. Accessible label for screen readers, via
- A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label.
- `value` — the ROYGB status to display (e.g. "red", "orange", "yellow", "green", "blue"), as text content. Default "".
- `...rest` — spread onto the `<span>`.

## References

- `components/red-orange-yellow-green-blue-view/index.md` (canonical contract)
- Traffic Light Rating System: https://en.wikipedia.org/wiki/Traffic_light_rating_system
