# MedicalBannerBoxForDanger

A headless component for displaying critical medical record danger information such as reactions, warnings, alarms, and other danger-level clinical alerts. Renders a `<div>` with role="region", aria-label, and data-type="danger".

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `children` — JSX.Element, required. The danger banner box content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<MedicalBannerBoxForDanger label="Allergies">content</MedicalBannerBoxForDanger>
```

## Keyboard

- None (passive layout element)

## Accessibility

- role="region" for landmark identification
- aria-label provides accessible name
- data-type="danger" for consumer CSS targeting

## Internationalization

- label prop is the only user-facing string; no hardcoded strings
