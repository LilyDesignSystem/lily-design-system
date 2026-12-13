# MedicationView

`<lily-medication-view>`: a medicine's name, strength, form, route and frequency, none truncated (spec/healthcare-ui item 3). Renders a light-DOM `<span class="medication-view">`. Tall man letters come from the consumer as marked segments; Lily ships no list.

- Element: `<lily-medication-view>`

## Usage

From the Storybook story, `components/medication-view.stories.ts`.

```html
<lily-medication-view
  name-segments='[{"text":"hydr"},{"text":"ALAZINE","tallMan":true}]'
  strength="25 mg"
  form="tablet"
  route="oral"
  frequency="twice daily"
></lily-medication-view>
```

## Attributes

label, name, name-segments (JSON: [{"text":"hydr"},{"text":"ALAZINE","tallMan":true}]), strength, form, route, frequency, dosage-text (FHIR Dosage.text).
