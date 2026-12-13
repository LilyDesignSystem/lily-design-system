# BulgariaEdinenGrazhdanskiNomerInput

A headless input for entering Bulgaria's Единен граждански номер / Edinen grazhdanski nomer (EGN).

- Element: `<lily-bulgaria-edinen-grazhdanski-nomer-input>`

## Usage

From the Storybook story, `components/bulgaria-edinen-grazhdanski-nomer-input.stories.ts`.

```html
<lily-bulgaria-edinen-grazhdanski-nomer-input
  label="Edinen Grazhdanski Nomer"
></lily-bulgaria-edinen-grazhdanski-nomer-input>
```

## Format

10 digits: the first 6 are the date of birth (YYMMDD), the next 3 encode area and birth order (ninth digit even for boy, odd for girl), and the tenth is a check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/bulgaria-edinen-grazhdanski-nomer-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Unique_citizenship_number
