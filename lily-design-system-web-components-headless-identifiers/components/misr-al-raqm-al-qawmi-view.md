# MisrAlRaqmAlQawmiView

A headless read-only display of Egypt's الرقم القومي (National Number).

- Element: `<lily-misr-al-raqm-al-qawmi-view>`

## Usage

From the Storybook story, `components/misr-al-raqm-al-qawmi-view.stories.ts`.

```html
<lily-misr-al-raqm-al-qawmi-view
  label="الرقم القومي (National Number)"
  value="29001011234567"
></lily-misr-al-raqm-al-qawmi-view>
```

## Format

Fourteen digits: century, date of birth, governorate, serial (sex parity), check digit.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/misr-al-raqm-al-qawmi-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Egypt
