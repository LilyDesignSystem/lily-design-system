# MedicalBannerBoxForAdvice

A `<div role="region">` for routine medical record advice information — contacts, contexts, care plans. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-medical-banner-box-for-advice>`

## Usage

From the Storybook story, `components/medical-banner-box-for-advice.stories.ts`.

```html
<lily-medical-banner-box-for-advice label="Care contacts"
  ><span>GP: Dr Patel</span
  ><span>Care plan: annual review due March</span></lily-medical-banner-box-for-advice
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.

Always carries data-type="advice" for consumer CSS targeting.

## References

- `components/medical-banner-box-for-advice/index.md` (canonical contract)
