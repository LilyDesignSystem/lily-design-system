# BrasilCartaoNacionalDeSaudeInput

A headless input for entering Brazil's Cartão Nacional de Saúde (CNS).

- Element: `<lily-brasil-cartao-nacional-de-saude-input>`

## Usage

From the Storybook story, `components/brasil-cartao-nacional-de-saude-input.stories.ts`.

```html
<lily-brasil-cartao-nacional-de-saude-input
  label="Cartão Nacional de Saúde (CNS)"
></lily-brasil-cartao-nacional-de-saude-input>
```

## Format

Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11 check across all 15 digits.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/brasil-cartao-nacional-de-saude-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/CPF_number
