# NederlandBurgerserviceNummerInput

A headless input for entering the Netherlands's Burgerservicenummer (BSN).

- Element: `<lily-nederland-burgerservice-nummer-input>`

## Usage

From the Storybook story, `components/nederland-burgerservice-nummer-input.stories.ts`.

```html
<lily-nederland-burgerservice-nummer-input
  label="Burgerservicenummer (BSN)"
></lily-nederland-burgerservice-nummer-input>
```

## Format

9-digit number issued via the Personal Records Database (BRP); validated with a variant of the eleven-test (Luhn) algorithm.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/nederland-burgerservice-nummer-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Burgerservicenummer
