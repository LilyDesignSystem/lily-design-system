# UkrayinaReyestratsiyniyNomerOblikovoyiKartkyPlatnykaPodatkivInput

A headless input for entering Ukraine's Реєстраційний номер облікової картки платника податків (РНОКПП).

- Element: `<lily-ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-input>`

## Usage

From the Storybook story, `components/ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-input.stories.ts`.

```html
<lily-ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-input
  label="Реєстраційний номер облікової картки платника податків (РНОКПП)"
></lily-ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-input>
```

## Format

Ten digits: days since 1 Jan 1900 (birth), sequence number, check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Ukraine
