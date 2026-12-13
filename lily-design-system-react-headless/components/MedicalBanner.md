# MedicalBanner

A headless medical banner for displaying prominent medical information messages at the top of a page. Renders as a `<div role="region">` with aria-live="polite", data-type for variants, and data-context="medical". Supports optional dismiss functionality.

## Props

- `className` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `type` — "info" | "success" | "warning" | "error", default "info".
- `dismissible` — boolean, default false.
- `onClose` — () => void, optional. Callback when dismissed.
- `closeLabel` — string, optional. Accessible label for dismiss button.
- `children` — ReactNode, required. The banner content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<MedicalBanner label="Patient summary">
  <MedicalBannerBox>
    <strong>Sarah Mitchell</strong> | NHS number:
    <EnglandNationalHealthServiceNumberView value="9434765919" /> | Born:
    <time datetime="1984-03-15">15 March 1984</time>
  </MedicalBannerBox>
  <MedicalBannerBoxForDanger label="Allergies and reactions">
    Allergies: Penicillin, Latex
  </MedicalBannerBoxForDanger>
  <MedicalBannerBoxForAdvice label="Care team">
    GP: Dr James Lee | Next appointment: 22 April 2025
  </MedicalBannerBoxForAdvice>
</MedicalBanner>
```

```tsx
<MedicalBanner label="Patient alerts">content</MedicalBanner>
```

## Keyboard

- Tab: Focus dismiss button (when dismissible)
- Enter/Space: Dismiss the banner

## Accessibility

- role="region" for landmark identification
- aria-live="polite" for announcing content changes
- data-context="medical" for medical context
