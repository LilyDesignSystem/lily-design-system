# AddressInput

An address is several fields, so this is the contract's `<div role="group">`, named by `label`, holding the consumer's labelled inputs (street, town, postal code, country, each with its own autocomplete token). It is the one `-input` component whose root is not an `<input>`. Any postcode lookup or address search is the consumer's.

- Element: `<lily-address-input>`

## Usage

From the Storybook story, `components/address-input.stories.ts`.

```html
<lily-address-input label="Delivery address"
  ><label for="street">Street</label
  ><input
    id="street"
    autocomplete="address-line1" /><label for="postcode">Postal code</label
  ><input
    id="postcode"
    autocomplete="postal-code"
/></lily-address-input>
```

## Attributes

- `label` — REQUIRED. The group's accessible name, via aria-label.
- `...rest` — spread onto the `<div>`. Children move into it unchanged.

## References

- `components/address-input/index.md` (canonical contract)
- HTML autocomplete address tokens: https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill
