# MedicalBannerBoxForDanger

A `<div role="region">` for critical medical record danger information — reactions, warnings, alarms. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-medical-banner-box-for-danger>`

## Usage

From the Storybook story, `components/medical-banner-box-for-danger.stories.ts`.

```html
<lily-medical-banner-box-for-danger label="Allergies"
  ><span>Penicillin: anaphylaxis</span></lily-medical-banner-box-for-danger
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.

Always carries data-type="danger" for consumer CSS targeting.

## References

- `components/medical-banner-box-for-danger/index.md` (canonical contract)
