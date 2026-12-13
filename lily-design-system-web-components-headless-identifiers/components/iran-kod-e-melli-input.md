# IranKodEMelliInput

A headless input for entering Iran's National Code (Kod-e Melli).

- Element: `<lily-iran-kod-e-melli-input>`

## Usage

From the Storybook story, `components/iran-kod-e-melli-input.stories.ts`.

```html
<lily-iran-kod-e-melli-input label="National Code (Kod-e Melli)"></lily-iran-kod-e-melli-input>
```

## Format

Ten digits whose last digit is a check digit. The first nine digits are multiplied by 10,9,8,7,6,5,4,3,2 and summed; with r the sum's Modulus-11 remainder, the check digit is r when r is less than 2, otherwise 11 minus r. A number whose ten digits are all the same is never valid.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/iran-kod-e-melli-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Iran
