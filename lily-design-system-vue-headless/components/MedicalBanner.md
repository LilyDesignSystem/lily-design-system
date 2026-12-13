# MedicalBanner

A headless medical banner for displaying prominent medical information messages at the top of a page. Renders as a `<div role="region">` with aria-live="polite", data-type for variants, and data-context="medical". Supports optional dismiss functionality.

## Props

- `label` — string, required. Accessible name via aria-label.
- `type` — "info" | "success" | "warning" | "error", default "info".
- `dismissible` — boolean, default false.
- `closeLabel` — string, optional. Accessible label for dismiss button.
- `onclose` — () => void, optional. Callback when dismissed.

## Events

- `close` — emitted when the banner is dismissed, after the `onclose` callback. `@close` and `:onclose` both work; bind one of them.

## Usage

```vue
<MedicalBanner label="Patient summary">
  <MedicalBannerBox>
    <strong>Sarah Mitchell</strong> | NHS number:
    <span>943 476 5919</span> | Born:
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

```vue
<MedicalBanner label="Patient alerts">content</MedicalBanner>
```

## Keyboard

- Tab: Focus dismiss button (when dismissible)
- Enter/Space: Dismiss the banner

## Accessibility

- role="region" for landmark identification
- aria-live="polite" for announcing content changes
- data-context="medical" for medical context
