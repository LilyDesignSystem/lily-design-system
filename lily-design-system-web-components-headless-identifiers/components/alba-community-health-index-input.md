# AlbaCommunityHealthIndexInput

A headless input for entering Scotland's Community Health Index (CHI).

- Element: `<lily-alba-community-health-index-input>`

## Usage

From the Storybook story, `components/alba-community-health-index-input.stories.ts`.

```html
<lily-alba-community-health-index-input
  label="Community Health Index"
></lily-alba-community-health-index-input>
```

## Format

10 digits encoding date of birth (DDMMYY) + two random digits + a sex digit (odd male, even female) + a Modulus-11 check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/alba-community-health-index-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_Health_Service_Central_Register
