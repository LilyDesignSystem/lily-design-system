# ObservationView

`<lily-observation-view>`: a read-only clinical observation or result, with unit, flag and reference range (spec/healthcare-ui item 1). Renders a light-DOM `<span class="observation-view">`. Shows what the consumer decided; computes no flag and no range.

- Element: `<lily-observation-view>`

## Usage

From the Storybook story, `components/observation-view.stories.ts`.

```html
<lily-observation-view
  label="Potassium"
  value="5.9"
  unit="mmol/L"
  interpretation="H"
  flag-label="High"
  range="3.5–5.3"
></lily-observation-view>
```

## Attributes

label, value, unit, interpretation (FHIR v3 code -> data-interpretation), flag-label, range, ranges (a JSON array of { label, text }), previous-value (in a `<del>`) and previous-label, meter-value, meter-min, meter-max (all three draw an aria-hidden `<meter>`), meter-low, meter-high, meter-optimum, status (final | preliminary | amended | corrected | entered-in-error | cancelled | masked | not-recorded | unavailable | not-applicable -> data-status), status-label.
