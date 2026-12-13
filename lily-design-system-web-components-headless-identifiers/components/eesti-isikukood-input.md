# EestiIsikukoodInput

A headless input for entering Estonia's Isikukood (IK).

- Element: `<lily-eesti-isikukood-input>`

## Usage

From the Storybook story, `components/eesti-isikukood-input.stories.ts`.

```html
<lily-eesti-isikukood-input label="Isikukood"></lily-eesti-isikukood-input>
```

## Format

11 digits in the form GYYMMDDSSSC: G is sex and century (odd male, even female; 1-2 19th c., 3-4 20th c., 5-6 21st c.), SSS distinguishes persons born the same day, C is a checksum.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/eesti-isikukood-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Estonia
