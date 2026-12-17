# WarningText

A short warning: an optional decorative icon and one bold line of text (the GOV.UK and DHCW warning-text pattern). The icon is the consumer's (Lily bundles none) and is hidden from assistive technology. The visually hidden prefix, such as "Warning", is part of the consumer's children, in the consumer's language; there is no prop or default for it.

## Props

- `class` — string, optional. CSS class name appended to the base class.
- `icon` — JSX.Element, optional. Decorative icon, rendered inside an aria-hidden span.
- `children` — JSX.Element, required. The hidden prefix, then the warning text.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<WarningText icon="!">
  <span class="screen-reader-span">Warning{"\u00a0"}</span>You can be fined if you do not register.
</WarningText>
```
