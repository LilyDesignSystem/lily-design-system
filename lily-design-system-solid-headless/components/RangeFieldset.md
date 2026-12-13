# RangeFieldset

A headless two-thumb range: a `<fieldset>` with a visible `<legend>` and two native `<input type="range">` on one scale, for the minimum and the maximum of a span of values. The thumbs cannot cross: a thumb moved past the other stops where the other is. Each input is its own form field, and a form reset puts both back (tasks.md P34-T1).

The inputs are uncontrolled (defaultValue), so a native form reset restores them; a change to the minimum or maximum prop moves the thumb.

## Keyboard

- native range keys on each thumb; Tab moves from the lower to the upper.

## References

- https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/
