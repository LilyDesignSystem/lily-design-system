# PostalCodeInput

A headless text input for entering postal or ZIP codes with autocomplete="postal-code" for browser autofill support. It renders a native `<input type="text">` (not type="number", since postal codes may contain letters or dashes) with a bindable value for two-way data binding. Commonly used in address forms, checkout flows, shipping calculators, and location-based inputs. Pairs with PostalCodeView for the Input/View pattern.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `value` — string, default "". Current postal code value; bindable with value + onChange.
- `required` — boolean, default false. Whether the field is required.
- `disabled` — boolean, default false. Whether the field is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<PostalCodeInput
  label="Postal code"
  value={value}
  onChange={setValue}
/>
```

```tsx
<PostalCodeInput
  label="ZIP code"
  value={zipCode}
  onChange={setZipCode}
  required
/>
```

```tsx
<PostalCodeInput
  label="Postcode"
  value={postcode}
  onChange={setPostcode}
  placeholder="SW1A 1AA"
/>
```

## Keyboard

- None beyond native input behavior — standard text editing keys (typing, backspace, selection, clipboard-copy-button shortcuts) handled by the browser.

## Accessibility

- aria-label provides an accessible name since no visible `<label>` is included
- autocomplete="postal-code" hints browser autofill for postal code fields

## Internationalization

- The label prop is the only user-facing text; no hardcoded strings
- Consumer can pass pattern, placeholder, and maxlength via restProps for locale-specific formats

## References

- HTML autocomplete attribute: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete
- MDN input type="text": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text
