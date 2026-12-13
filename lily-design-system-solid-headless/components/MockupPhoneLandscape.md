# MockupPhoneLandscape

A device frame that looks like a mobile phone in landscape orientation. Renders a `<div role="img">` with the `mockup-phone-landscape` hook, named by a required label.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. The text alternative, rendered as aria-label.
- `children` — JSX.Element, optional. The framed content.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<MockupPhoneLandscape label="…">…</MockupPhoneLandscape>
```

```tsx
<MockupPhoneLandscape label="The dashboard on a phone">
  <img
    src="screen.png"
    alt=""
  />
</MockupPhoneLandscape>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- role="img" makes the whole frame one image whose name is `label`; its descendants are presentational, so interactive content inside is not reachable by assistive technology

## Internationalization

- No hardcoded user-facing strings

## References

- WAI-ARIA img role: https://www.w3.org/TR/wai-aria-1.2/#img
