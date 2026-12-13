# MedicalBannerBoxForAdvice

A headless component for displaying routine medical record advice information such as contacts, contexts, care plans, and other advice-level clinical data. Renders a `<div>` with role="region", aria-label, and data-type="advice".

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `children` — JSX.Element, required. The advice banner box content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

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
