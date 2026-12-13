# Character

A headless component for displaying a single character, glyph, symbol, or emoji with proper accessibility semantics. When the character conveys meaning (like a checkmark for success), it uses role="img" with aria-label. When purely decorative, it hides from assistive technologies. Useful for initials, status indicators, rating symbols, and decorative flourishes.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible description of the character for screen readers.
- `decorative` — boolean, default false. When true, hides the character from assistive technology.
- `children` — JSX.Element, required. The character to display.
- `...restProps` — additional HTML attributes spread onto the `<span>`.

## Usage

```tsx
<Character label="Check mark">✓</Character>
```

```tsx
<Character label="Warning symbol">⚠</Character>
```

```tsx
<Character decorative>★</Character>
```

## Keyboard

- None — this component is a passive display element.

## Accessibility

- role="img" when the character is meaningful (decorative is false)
- role="presentation" when decorative is true, removing semantic meaning
- aria-label provides the accessible name for meaningful characters
- aria-hidden="true" when decorative, hiding from the accessibility tree

## Internationalization

- Label text comes through the label prop; no hardcoded strings

## References

- WAI-ARIA img role: https://www.w3.org/TR/wai-aria-1.2/#img
