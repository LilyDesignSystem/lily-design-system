# SuomiHenkilotunnusInput

A headless input for entering Finland's Henkilötunnus (HETU).

- Element: `<lily-suomi-henkilotunnus-input>`

## Usage

From the Storybook story, `components/suomi-henkilotunnus-input.stories.ts`.

```html
<lily-suomi-henkilotunnus-input label="Henkilötunnus (HETU)"></lily-suomi-henkilotunnus-input>
```

## Format

11 characters in the format DDMMYYCZZZQ: DDMMYY is the date of birth, C is the century sign (+, -, or A), ZZZ is an individual number (odd male, even female), Q is the checksum.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/suomi-henkilotunnus-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Personal_identity_code_(Finland)
