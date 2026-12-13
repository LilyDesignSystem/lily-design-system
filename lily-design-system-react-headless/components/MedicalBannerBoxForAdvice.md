# MedicalBannerBoxForAdvice

A headless component for displaying routine medical record advice information such as contacts, contexts, care plans, and other advice-level clinical data. Renders a `<div>` with role="region", aria-label, and data-type="advice".

## Props

- `className` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `children` — ReactNode, required. The advice banner box content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<MedicalBanner label="Patient summary">
  <MedicalBannerBox>
    <strong>Sarah Mitchell</strong> | NHS: 485 777 3456
  </MedicalBannerBox>
  <MedicalBannerBoxForAdvice label="Care team contacts">
    <p>GP: Dr James Lee</p>
    <p>District Nurse: Nurse Jones</p>
    <p>Next appointment: 22 April 2025</p>
  </MedicalBannerBoxForAdvice>
</MedicalBanner>
```

```tsx
<MedicalBannerBoxForAdvice label="Care contacts">content</MedicalBannerBoxForAdvice>
```

## Keyboard

- None (passive layout element)

## Accessibility

- role="region" for landmark identification
- aria-label provides accessible name
- data-type="advice" for consumer CSS targeting

## Internationalization

- label prop is the only user-facing string; no hardcoded strings
