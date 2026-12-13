# SchweizAhvNummerInput

A headless input for entering Switzerland's AHV-Nummer / Numéro AVS.

- Element: `<lily-schweiz-ahv-nummer-input>`

## Usage

From the Storybook story, `components/schweiz-ahv-nummer-input.stories.ts`.

```html
<lily-schweiz-ahv-nummer-input label="AHV-Nummer / Numéro AVS"></lily-schweiz-ahv-nummer-input>
```

## Format

Thirteen digits, displayed as 756.NNNN.NNNN.NN, always beginning with the country prefix 756. It is a valid EAN-13 barcode number: the final digit is an EAN-13 check digit computed over the twelve preceding digits (alternating-position weights of 1 and 3). Replaced the old 11-digit AHV card number on 1 July 2008.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/schweiz-ahv-nummer-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Data_codes_for_Switzerland
