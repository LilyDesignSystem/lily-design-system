# AlImaratRaqmAlHuwiyahView

A headless read-only display of the United Arab Emirates' Emirates ID number.

- Element: `<lily-al-imarat-raqm-al-huwiyah-view>`

## Usage

From the Storybook story, `components/al-imarat-raqm-al-huwiyah-view.stories.ts`.

```html
<lily-al-imarat-raqm-al-huwiyah-view
  label="Emirates ID number"
  value="784-1985-1234567-1"
></lily-al-imarat-raqm-al-huwiyah-view>
```

## Format

Fifteen digits, written 784-YYYY-NNNNNNN-C: 784 (the country's ISO numeric code), four digits that are usually but not always the year of birth, a seven-digit serial and a check digit. Vendors document a Luhn check over the fifteen digits; the issuer does not publish it, so treat a failure as a warning.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/al-imarat-raqm-al-huwiyah-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Emirates_ID
