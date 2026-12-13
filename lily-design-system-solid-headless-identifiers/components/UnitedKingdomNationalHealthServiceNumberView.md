# UnitedKingdomNationalHealthServiceNumberView

A headless display component for showing a United Kingdom National Health Service (NHS) number in a read-only format. Renders the number as an inline `<span>` element with an accessible label. Suitable for patient records, summaries, confirmation screens, or any context where an NHS number needs to be displayed but not edited. This is the View counterpart to the Input component in the Input/View pattern.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — string, default "". The NHS number string to display.
- `...restProps` — additional HTML attributes spread onto the `<span>`.

## Usage

```tsx
<UnitedKingdomNationalHealthServiceNumberView
  label="NHS Number"
  value="123 456 7890"
/>
```

```tsx
<UnitedKingdomNationalHealthServiceNumberView
  label="Patient NHS Number"
  value={nhsNumber}
/>
```

## Keyboard

- None -- passive display-only component

## Accessibility

- A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label.
- Screen readers announce the label followed by the text content (the number)

## Internationalization

- The label prop externalizes user-facing text for translation
- No hardcoded strings in the component

## References

- NHS Number: https://www.nhs.uk/using-the-nhs/about-the-nhs/what-is-an-nhs-number/
