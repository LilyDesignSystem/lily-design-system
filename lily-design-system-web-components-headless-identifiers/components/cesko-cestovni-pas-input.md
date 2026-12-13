# CeskoCestovniPasInput

A headless input for entering Czech Republic's Cestovní pas.

- Element: `<lily-cesko-cestovni-pas-input>`

## Usage

From the Storybook story, `components/cesko-cestovni-pas-input.stories.ts`.

```html
<lily-cesko-cestovni-pas-input label="Cestovní Pas"></lily-cesko-cestovni-pas-input>
```

## Format

usually 8 digits, sometimes longer, issued by the Ministry of the Interior.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/cesko-cestovni-pas-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Czech_passport
