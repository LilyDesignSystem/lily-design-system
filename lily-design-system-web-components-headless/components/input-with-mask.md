# InputWithMask

A `<div>` wrapper around a decorative format-mask display and a real text `<input>`. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-input-with-mask>`

## Usage

From the Storybook story, `components/input-with-mask.stories.ts`.

```html
<lily-input-with-mask
  label="Phone number"
  mask="(___) ___-____"
></lily-input-with-mask>
```

## Attributes

- `label` — REQUIRED. Accessible name for the input, via aria-label.
- `mask` — REQUIRED. Format mask string (e.g. "(_**) _**-****"), rendered both as data-mask on the wrapper and as the decorative mask-display span's text content.
- `value` — initial input value; also a live `value` property that proxies to the inner `<input>`.
- `placeholder`, `disabled` — forwarded to the inner `<input>`.

The mask display is purely decorative (aria-hidden); the input's aria-label is the accessible name. The native `input` event bubbles through the light DOM, so consumers may listen on this element itself or on the inner `.input-with-mask-control` directly.

## References

- `components/input-with-mask/index.md` (canonical contract)
- US Web Design System Input Mask: https://designsystem.digital.gov/components/input-mask/
- WAI-ARIA aria-hidden: https://www.w3.org/TR/wai-aria-1.2/#aria-hidden
